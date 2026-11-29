// src/engine/output/svg-raster.js — ריסטוריזציית עיצובי SVG עשירים לייצוא PDF (תיקון DOM≠PDF בשערים)
'use strict';

/**
 * **שורש התקלה (דיווח משתמש: "השערים ב-DOM שחורים, ב-PDF אפורים"):**
 * עיצובי השערים המקוריים (shaar_main/sub/back) בנויים מ-<use>/<defs>/
 * <pattern>/strokes/#-transformים מקוננים — הרחק מעבר לתת-הקבוצה שמפענח
 * הנתיב הווקטורי (ornament-ink: מילוי בלבד, ללא use/defs). הדיו הכהה של
 * השערים חי בעיקר ב-strokes (#333/#222) ובהגדרות-defs — שניהם נשמטים
 * בפענוח הווקטורי, וב-PDF נותרים רק המילויים האפורים הבהירים. הדפדפן
 * (DOM) מציג את ה-SVG במלואו — מכאן הפער השיטתי.
 *
 * **הפתרון — מקור יחיד, בלי מנוע SVG שני:** את אותו ה-SVG בדיוק שה-DOM
 * מציג (ink.svg מהמודל) מרסטרים פעם אחת בזמן הייצוא — באמצעות מרכיבי
 * הדפדפן המובנים ב-Worker (OffscreenCanvas + createImageBitmap — אותו
 * מנוע רינדור שה-DOM משתמש בו) — ומטמיעים את התוצאה ב-PDF כתמונת
 * JPEG (XObject). DOM ו-PDF מציגים את אותו דיו — זהות חזותית מלאה.
 *
 * דטרמיניזם: אותו SVG + אותו יעד ⇒ אותם בתים (ריסטוריזציית canvas
 * דטרמיניסטית בגרסת דפדפן נתונה). בסביבה ללא OffscreenCanvas (Node) —
 * מפה ריקה והנתיב הווקטורי הקיים נשאר כמו שהו (מתועד; אין נפילה שקטה
 * למנגנון אחר — העיטור פשוט ממשיך להיות מוקרן וקטורית כמו קודם).
 */

/** האם ל-SVG יש רכיבים מעבר לתת-הקבוצה הווקטורית הנתמכת.
 * שימת לב: זיהוי שמרני — רק כשברור שהפענוח הווקטורי חלקי. */
function svgNeedsRaster(svg) {
  const s = String(svg || '');
  if (!s) return false;
  if (/<use[\s>]/i.test(s)) return true;          // הפניות defs — לא נתמכות
  if (/<pattern[\s>]/i.test(s)) return true;      // מילויי דפוס — לא נתמכים
  // stroke אמיתי על אלמנט צורה (לא stroke="none") — נשמט בפענוח המילוי-בלבד
  if (/<(?:path|rect|circle|ellipse|polyline|polygon|g)\b[^>]*\bstroke\s*=\s*"(?!none)[^"]*"/i.test(s)) return true;
  return false;
}

/** ריסטוריזציה של SVG ל-JPEG בגודל היעד (יחס היעד = תיבת העיטור בעמוד).
 * meet (contain) במרכז, רקע לבן — בדיוק כמו ה-DOM (background-size:contain
 * על עמוד לבן; שוליים שקופים ב-DOM נראים לבנים על העמוד — כאן נצבעים לבן).
 * @returns {Promise<{jpeg:Uint8Array,w:number,h:number}|null} */
async function rasterSvgToJpeg(svg, outW, outH) {
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap !== 'function') return null;
  const W = Math.max(1, Math.round(outW)), H = Math.max(1, Math.round(outH));
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  let bmp = null;
  try {
    bmp = await createImageBitmap(blob);
  } catch (e) {
    return null; // SVG שהדפדפן אינו מפענח — נשאר הנתיב הווקטורי (מתועד)
  }
  try {
    const canvas = new OffscreenCanvas(W, H);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    // meet: סקייל אחיד מרבי שנכנס, ממורכז — זהה ל-svgToPdfOps ול-DOM
    const s = Math.min(W / bmp.width, H / bmp.height);
    const dw = bmp.width * s, dh = bmp.height * s;
    ctx.drawImage(bmp, (W - dw) / 2, (H - dh) / 2, dw, dh);
    const outBlob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.92 });
    if (!outBlob) return null;
    const buf = await outBlob.arrayBuffer();
    return { jpeg: new Uint8Array(buf), w: W, h: H };
  } catch (e) {
    return null;
  } finally {
    if (bmp && typeof bmp.close === 'function') bmp.close();
  }
}

/** ריסטוריזציה של מקור תמונה (Blob) ל-JPEG בגודל היעד — **מתיחה מלאה**
 * (stretch) — כמו background-size:100% 100% ב-DOM וה-cm המתוח ב-PDF.
 * רקע לבן מתחת לתמונה — שקיפות ב-DOM נראית לבנה על העמוד.
 * @returns {Promise<{jpeg:Uint8Array,w:number,h:number}|null>} */
async function rasterImageSourceToJpeg(blob, outW, outH) {
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap !== 'function') return null;
  let bmp = null;
  try {
    bmp = await createImageBitmap(blob);
  } catch (e) {
    return null; // תמונה שהדפדפן אינו מפענח — מתועד; אין נפילה שקטה למנגנון אחר
  }
  try {
    const W = Math.max(1, Math.round(outW)), H = Math.max(1, Math.round(outH));
    const canvas = new OffscreenCanvas(W, H);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(bmp, 0, 0, W, H); // מתיחה למלוא תיבת העיטור — כמו ה-DOM
    const outBlob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.92 });
    if (!outBlob) return null;
    const buf = await outBlob.arrayBuffer();
    return { jpeg: new Uint8Array(buf), w: W, h: H };
  } catch (e) {
    return null;
  } finally {
    if (bmp && typeof bmp.close === 'function') bmp.close();
  }
}

/** פענוח טקסט SVG מ-data-URI (percent-encoding או base64). */
function decodeDataUriSvgText(uri) {
  const comma = uri.indexOf(',');
  if (comma < 0) return null;
  const meta = uri.slice(0, comma);
  const payload = uri.slice(comma + 1);
  try {
    if (/;base64/i.test(meta)) {
      if (typeof atob !== 'function') return null;
      return atob(payload);
    }
    return decodeURIComponent(payload);
  } catch (e) {
    return null;
  }
}

/** **W-8 (29.11) — רקעי עמודים ב-PDF:** ריסטוריזציה של URI תמונה (data: של
 * רסטר או SVG, או כתובת http(s) שה-Worker מצליח למשוך) ל-JPEG במתיחה מלאה
 * לתיבת העיטור. כשל משיכה/פענוח ⇒ null — העיטור אינו מוטמע ב-PDF (מתועד;
 * ה-DOM ממשיך להציגו — אותו גבול כמו תמונות שער חיצוניות).
 * @returns {Promise<{jpeg:Uint8Array,w:number,h:number}|null>} */
async function imageUriToJpeg(uri, outW, outH) {
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap !== 'function') return null;
  if (!uri || typeof uri !== 'string') return null;
  // SVG כ-data-URI → פענוח למקור וריסטוריזציה (אותם מנועי דפדפן כמו ה-DOM)
  if (/^data:image\/svg\+xml/i.test(uri)) {
    const svg = decodeDataUriSvgText(uri);
    if (!svg) return null;
    return rasterImageSourceToJpeg(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), outW, outH);
  }
  // רסטר (data: או http(s) שה-Worker מצליח למשוך — כולל CORS)
  if (/^data:image\//i.test(uri) || /^https?:\/\//i.test(uri)) {
    try {
      const res = await fetch(uri);
      if (!res || !res.ok) return null;
      return rasterImageSourceToJpeg(await res.blob(), outW, outH);
    } catch (e) {
      return null;
    }
  }
  return null;
}

/** עבור כל עיטורי ה-SVG העשירים במודל — ריסטוריזציה לפי תיבת העיטור.
 * מפתח: `p<pageIndex>#<decorationIndex>` — יציב בין המיפוי ב-export לציור.
 * **W-8:** גם דיו-תמונה (ink.type='image' — רקעי עמודים, תמונות רסטר)
 * עובר ריסטוריזציה לגיאומטריית העיטור — ה-PDF מקבל את אותו דיו כמו ה-DOM.
 * @param {object} model — PageModel (לקריאה בלבד; אין שינוי — המודל קפוא)
 * @param {{scale?:number}} opts — scale: רזולוציית יתר (ברירת מחדל 2 — חדות רטינה)
 * @returns {Promise<Map<string,{jpeg:Uint8Array,w:number,h:number}>>} */
async function rasterizeModelDecorations(model, opts = {}) {
  const scale = Number(opts.scale) > 0 ? Number(opts.scale) : 2;
  const out = new Map();
  if (!model || !Array.isArray(model.pages)) return out;
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap !== 'function') return out;
  // **W-8 (דה-דופליקציה):** רקע מלא-ספר חוזר על אותם ממדים בכל עמודי המחלקה —
  // אותו URI + אותה תיבה ⇒ רסטר אחד משותף (JPEG זהה בבתים; הקנבס דטרמיניסטי).
  // בלי המטמון הוטמעו N עותקים של אותה תמונה ב-PDF (נמדד: 404 עותקים ⇒ ‏+21MB).
  // מטמון מקומי לריצה זו בלבד — אין מצב גלובלי בין ייצואים.
  const rasterCache = new Map();
  for (const page of model.pages) {
    const decos = (page && Array.isArray(page.decorations)) ? page.decorations : [];
    for (let i = 0; i < decos.length; i++) {
      const d = decos[i];
      const ink = d && d.ink;
      if (!ink) continue;
      // תיבת היעד: ה-rect של העיטור בעמוד (px) — כפי שה-DOM מציב אותו
      const w = Number(d.w), h = Number(d.h);
      if (!(w > 0) || !(h > 0)) continue;
      if (ink.type === 'svg' && ink.svg) {
        if (!svgNeedsRaster(ink.svg)) continue;
        const key = 'svg|' + w + 'x' + h + '|' + ink.svg.length + '|' + simpleHash(ink.svg);
        let r = rasterCache.get(key);
        if (r === undefined) { r = await rasterSvgToJpeg(ink.svg, w * scale, h * scale); rasterCache.set(key, r); }
        if (r) out.set(`p${page.index}#${i}`, r);
      } else if (ink.type === 'image' && ink.uri) {
        // **W-8:** תמונת רקע/רסטר — מתיחה מלאה לתיבה (כמו background-size:100% 100%)
        const key = 'img|' + w + 'x' + h + '|' + simpleHash(ink.uri);
        let r = rasterCache.get(key);
        if (r === undefined) { r = await imageUriToJpeg(ink.uri, w * scale, h * scale); rasterCache.set(key, r); }
        if (r) out.set(`p${page.index}#${i}`, r);
      }
    }
  }
  return out;
}

/** גיבוב זריז למפתח מטמון (אינו קריפטוגרפי — זיהוי זהות בלבד). */
function simpleHash(s) {
  let h = 0;
  const str = String(s);
  for (let i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) | 0; }
  return h + '_' + str.length;
}

/**
 * **W-8 (29.11) — ריסטוריזציית רקעי-SVG בתהליך הראשי בלבד:** ב-Chromium,
 * ‏createImageBitmap אינו מפענח Blob של SVG (כשל מתועד: "The source image
 * could not be decoded" — נכון גם לריסטוריזציית השערים הקיימת; שם הנפילה
 * לווקטור שקטה ומתועדת כאן כממצא פתוח). בתהליך הראשי קיים HTMLImageElement
 * שכן מפענח SVG — לכן רקעי עמודים מסוג SVG מרוסטרים כאן ומועברים ל-Worker
 * בתור בקשת הייצוא (מיזוג ב-engine-worker-main). היקף: סלוטי page-background/
 * page-texture בלבד — שערי הספר אינם בהיקף W-8 (שינוי דיו-ברירתי דורש הכרעה
 * נפרדת).
 * @param {object} model — PageModel (המודל המוסע לתהליך הראשי)
 * @param {{scale?:number}} opts
 * @returns {Promise<Object<string,{jpeg:Uint8Array,w:number,h:number}>>} מפת 'p<page>#<deco>' — ערכי העברה ל-Worker
 */
async function rasterizeSvgBackgroundInks(model, opts = {}) {
  const scale = Number(opts.scale) > 0 ? Number(opts.scale) : 2;
  const out = {};
  if (!model || !Array.isArray(model.pages)) return out;
  if (typeof Image === 'undefined' || typeof document === 'undefined') return out; // תהליך ראשי בלבד
  const cache = new Map();
  for (const page of model.pages) {
    const decos = (page && Array.isArray(page.decorations)) ? page.decorations : [];
    for (let i = 0; i < decos.length; i++) {
      const d = decos[i];
      if (!d) continue;
      const ink = d.ink;
      const w = Number(d.w), h = Number(d.h);
      if (!(w > 0) || !(h > 0)) continue;
      // **W-8:** רקעי עמודים — תמונת data-URI (SVG) בסלוטי page-background/texture
      if ((d.slot === 'page-background' || d.slot === 'page-texture') &&
          ink && ink.type === 'image' && typeof ink.uri === 'string' &&
          /^data:image\/svg\+xml/i.test(ink.uri)) {
        const key = ink.uri.length + '|' + simpleHash(ink.uri) + '|' + w + 'x' + h;
        let r = cache.get(key);
        if (r === undefined) { r = await svgUriToJpegViaImage(ink.uri, w * scale, h * scale); cache.set(key, r); }
        if (r) out[`p${page.index}#${i}`] = r;
        continue;
      }
      // **SHAAR-RASTER-01 (29.11 — הכרעה מבוצעת):** עיצובי שערים (וכל עיטור
      // אחר) עם דיו SVG שהפענוח הווקטורי אינו מסוגל לו (use/pattern/stroke —
      // svgNeedsRaster) מרוסטרים כאן, בתהליך הראשי, דרך HTMLImageElement —
      // אותו דיו בדיוק כמו ה-DOM. עד כאן הריסטוריזציה שלהם ניסתה OffscreenCanvas
      // ב-Worker (createImageBitmap אינו מפענח SVG ב-Chromium) ונכשלה בשקט
      // בכל ההיסטוריה ⇒ כל ייצואי ה-PDF ציירו שערים וקטורית-חלקית ("שחורים
      // ב-DOM, אפורים ב-PDF"). SVG שאינו זקוק לרסטר נשאר וקטורי (איכות מלאה,
      // נייטרליות לעיצובים הפשוטים). הרסטר מועבר במפת ההעברה p<page>#<deco>
      // וממוזג ב-Worker — מנגנון W-8 כמו שהוא.
      if (ink && ink.type === 'svg' && typeof ink.svg === 'string' && ink.svg &&
          svgNeedsRaster(ink.svg)) {
        const key = 'shaar|' + w + 'x' + h + '|' + ink.svg.length + '|' + simpleHash(ink.svg);
        let r = cache.get(key);
        if (r === undefined) {
          const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ink.svg);
          r = await svgUriToJpegViaImage(uri, w * scale, h * scale);
          cache.set(key, r);
        }
        if (r) out[`p${page.index}#${i}`] = r;
      }
    }
  }
  return out;
}

/** SVG (data-URI או טקסט) → JPEG במתיחה מלאה — דרך HTMLImageElement (תהליך ראשי). */
async function svgUriToJpegViaImage(uri, outW, outH) {
  let url = null;
  try {
    const svg = decodeDataUriSvgText(uri);
    if (!svg) return null;
    url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.decoding = 'async';
    await new Promise((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('svg-image-decode-failed'));
      img.src = url;
    });
    const W = Math.max(1, Math.round(outW)), H = Math.max(1, Math.round(outH));
    const canvas = new OffscreenCanvas(W, H);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(img, 0, 0, W, H); // מתיחה — כמו background-size:100% 100% וה-cm ב-PDF
    const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.92 });
    if (!blob) return null;
    const buf = await blob.arrayBuffer();
    return { jpeg: new Uint8Array(buf), w: W, h: H };
  } catch (e) {
    return null; // מתועד — אין נפילה שקטה למנגנון אחר; הרקע פשוט לא יוטמע ב-PDF
  } finally {
    if (url) URL.revokeObjectURL(url);
  }
}

module.exports = { svgNeedsRaster, rasterSvgToJpeg, rasterImageSourceToJpeg, imageUriToJpeg, decodeDataUriSvgText, rasterizeModelDecorations, rasterizeSvgBackgroundInks };
