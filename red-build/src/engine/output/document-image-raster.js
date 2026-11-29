// src/engine/output/document-image-raster.js — תמונות מסמך → JPEG להטמעה ב-PDF (D-121)
'use strict';

/**
 * **D-121 (30.11 — הכרעת משתמש #4 "להוסיף תמיכה לתמונות"):** עד כאן תמונות
 * המסמך (פריטי inline מהדקדוק `#path/to/img.png.c50#`) הוצהרו, נמדדו
 * והוצבו ב-PageModel — אך **לא הוטמעו ב-PDF כלל** (רק עיטורי רקע/שערים
 * עברו דרך מנגנון ה-raster של W-8). מודול זה ממיר בתים של נכס-תמונה
 * לרשומת JPEG להטמעה (DCTDecode) בכותב ה-PDF:
 *  - **JPEG (jpg/jpeg):** מעבר ישיר של הבתים המקוריים (ללא קידוד-מחדש —
 *    ללא איבוד איכות) + קריאת הממדים מסמני SOF.
 *  - **PNG/GIF/BMP/WebP:** פענוח וקידוד-מחדש JPEG דרך createImageBitmap +
 *    OffscreenCanvas (אותו מנגנון שהוכח ב-Worker ב-W-8) — איכות 0.92.
 *  - **SVG:** אינו נתמך כאן (נכסי עיצוב SVG עוברים דרך svg-raster).
 * סביבה ללא OffscreenCanvas/createImageBitmap (Node) ⇒ null מתועד —
 * הפריט אינו מוטמע ואין נפילה שקטה (הפרוטוקול מדווח missing).
 */

/** קריאת ממדי JPEG מסמני SOF0..SOF15 (אין decode מלא — מעבר ישיר). */
function jpegDimensions(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (u8.length < 4 || u8[0] !== 0xFF || u8[1] !== 0xD8) return null;
  let i = 2;
  while (i + 9 < u8.length) {
    if (u8[i] !== 0xFF) { i++; continue; }
    const marker = u8[i + 1];
    if (marker === 0xD8 || marker === 0x01 || (marker >= 0xD0 && marker <= 0xD7)) { i += 2; continue; }
    if (marker === 0xC0 || (marker >= 0xC1 && marker <= 0xCF && marker !== 0xC4 && marker !== 0xC8 && marker !== 0xCC)) {
      const h = (u8[i + 5] << 8) | u8[i + 6];
      const w = (u8[i + 7] << 8) | u8[i + 8];
      if (h > 0 && w > 0) return { w, h };
      return null;
    }
    const segLen = (u8[i + 2] << 8) | u8[i + 3];
    if (segLen < 2) return null;
    i += 2 + segLen;
  }
  return null;
}

/** פורמט נכס לפי סיומת/קסם. */
function imageFormatOf(bytes, resourcePath) {
  const m = /\.([a-z0-9]+)$/i.exec(String(resourcePath || ''));
  const ext = m ? m[1].toLowerCase() : '';
  const u8 = bytes instanceof Uint8Array ? bytes : (bytes && bytes.buffer ? new Uint8Array(bytes) : null);
  if (u8 && u8.length >= 8 && u8[0] === 0xFF && u8[1] === 0xD8) return 'jpeg';
  if (u8 && u8.length >= 8 && u8[0] === 0x89 && u8[1] === 0x50 && u8[2] === 0x4E && u8[3] === 0x47) return 'png';
  if (ext === 'png') return 'png';
  if (ext === 'jpg' || ext === 'jpeg') return 'jpeg';
  if (ext === 'gif') return 'gif';
  if (ext === 'bmp') return 'bmp';
  if (ext === 'webp') return 'webp';
  return null;
}

/** רסטוריזציה/הכנת נכס-תמונה אחד להטמעה. @returns {Promise<{jpeg:Uint8Array,w:number,h:number}|null>} */
async function documentImageToJpeg(bytes, resourcePath) {
  try {
    const fmt = imageFormatOf(bytes, resourcePath);
    if (!fmt) return null;
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (fmt === 'jpeg') {
      const dims = jpegDimensions(u8);
      if (dims) return { jpeg: u8, w: dims.w, h: dims.h };
      // SOF לא נמצא (JPEG חריג) — נפילה לפענוח מלא למטה
    }
    if (typeof createImageBitmap !== 'function' || typeof OffscreenCanvas === 'undefined') return null;
    const blob = new Blob([u8], { type: fmt === 'png' ? 'image/png' : fmt === 'jpeg' ? 'image/jpeg' : 'application/octet-stream' });
    const bmp = await createImageBitmap(blob);
    try {
      const canvas = new OffscreenCanvas(bmp.width, bmp.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(bmp, 0, 0);
      const outBlob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.92 });
      const buf = new Uint8Array(await outBlob.arrayBuffer());
      return { jpeg: buf, w: bmp.width, h: bmp.height };
    } finally {
      if (bmp && typeof bmp.close === 'function') bmp.close();
    }
  } catch (e) {
    return null; // נכס פגום — מדווח בחוץ (missing), לא קריסת ייצוא
  }
}

/**
 * בניית מפת הרסטרים לכל תמונות המסמך ב-PageModel (לפי assetId — מנופה).
 * @param {object} pageModel — PageModel (pages[].images עם assetId)
 * @param {object} assetResolver — AssetResolver של הריצה (bytes לפי resourcePath)
 * @returns {Promise<Map<string,{jpeg:Uint8Array,w:number,h:number}>>} assetId → raster
 */
async function buildDocumentImageRasters(pageModel, assetResolver) {
  const out = new Map();
  try {
    if (!pageModel || !Array.isArray(pageModel.pages)) return out;
    if (!assetResolver || typeof assetResolver.resolve !== 'function') return out;
    const seen = new Set();
    for (const pg of pageModel.pages) {
      for (const im of (pg.images || [])) {
        if (!im || im.assetId == null || seen.has(im.assetId)) continue;
        seen.add(im.assetId);
        const res = assetResolver.resolve(im.resourcePath);
        // חוזה resolve: {ok, asset} — הבתים ב-asset.bytes
        const bytes = res && res.ok && res.asset && res.asset.bytes ? res.asset.bytes : null;
        if (!bytes) continue;
        const raster = await documentImageToJpeg(bytes, im.resourcePath);
        if (raster) out.set(String(im.assetId), raster);
      }
    }
  } catch (e) { /* מפה חלקית — החסרים מדווחים כ-missing בפרוטוקול */ }
  return out;
}

module.exports = { documentImageToJpeg, buildDocumentImageRasters, jpegDimensions, imageFormatOf };
