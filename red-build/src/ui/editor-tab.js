// src/ui/editor-tab.js — לשונית העורך (REQ-UI-04: הדבקה, מונים, ⏎ לא מיוצא, ייבוא, ניקוי)
'use strict';

/**
 * F-01 (שיעור היצוא): סמני שבירת־עמוד וסמני סוג־הטקסט הם אלמנטים חיצוניים
 * ל־textarea — לעולם לא חלק מהטקסט. getText() מחזיר את תוכן ה־textarea כמו
 * שהוא; הבדיקה מוכיחה שזהה־בתים למקור שהודבק (proof: markers never exported).
 *
 * **D-188 (04.12 — בקשת משתמש):**
 * 1. שבירת עמוד בתוך הטקסט המודבק מסומנת **פס מפריד לכל רוחב הטקסט** בין
 *    עמוד לעמוד (במקום תג ⏎ קטן). מספר העמוד על הפס ובמפת השבירות הוא
 *    **המספור הסופי** — מחושב בסוף העימוד אחרי הכנסת שערים/תוכן־עניינים/
 *    עמודים רקים (folioDisplay/pageNumber מה-PageModel — assignNumbers בסוף
 *    הצינור). ראה app-shell: applyResultToViews.
 * 2. סימון **סוג הטקסט** במרקר צבעוני (צבע נפרד לכל סוג): שער ראשי / שער
 *    אחורי / שער משנה / כותרת N / הערת שוליים / הערת סיום. הסיווג לפי אותם
 *    כללי המנוע (dfa-lexer + תחביר הסוגריים) — תצוגה בלבד, F-01 שמור.
 *
 * DOCX: מנוע הייבוא נבנה ב־S11 — הכפתור קיים ופעיל (§9.4: בלי חלונות שגיאה
 * אוטומטיים — הודעה עברית ברורה בלבד).
 */

const { toHebrewNumber } = require('../engine/decoration/folio');
// **D-188:** סיווג סוג־הטקסט לפי כללי המנוע (dfa-lexer) — טהור, ללא הפעלת מנוע (F-06).
const { lexDocument, HEADING_RE } = require('../engine/parser/dfa-lexer');

// ---- **D-188:** מפת סוגי הטקסט — מפתחות הפתיח שמזינים כל שער ----
// שער ראשי (shaar-content.js): כותרת/נושא/תיאור/מהדורה/מחבר/מקום-ושנה.
const SHAAR_MAIN_KEYS = ['שם הספר', 'ספר', 'title', 'נושא', 'נושא מפורט', 'פרטי מהדורא', 'מהדורא', 'שם המחבר', 'מחבר', 'מקום ושנת הוצאה', 'מקום', 'שנה', 'מהדורה', 'editors'];
// שער אחורי (shaar-content.js): זכויות/הוצאה/קשר/נוספים.
const SHAAR_BACK_KEYS = ['שמירת זכויות', 'פרטי הוצאה לאור', 'פרטי קשר', 'פרטים נוספים'];

/** תוויות סוג־טקסט (לטוליפ ולמקרא) — צבע נפרד לכל סוג (CSS: .tmark--*). */
const TYPE_LABELS = {
  'shaar-main': 'שער ראשי — טקסט הפתיח שמזין את שער הספר',
  'shaar-back': 'שער אחורי — טקסט הפתיח שמזין את השער האחורי',
  'shaar-sub': 'שער משנה — כותרת שמוגדרת sub-shaar ופותחת עמוד שער',
  'heading': 'כותרת N — כותרת ברמה 0–7',
  'fn': 'הערת שוליים — טקסט בסוגריים מרובעים',
  'endnote': 'הערת סיום — שורת «הערת סיום»'
};

/** **D-188:** סיוון שורות המקור → סוגי טקסט. מחזיר מערך רשומות:
 *  {type, level, start, end} — תווי טווח בטקסט הגולמי (start<=end), כאשר
 *  fn (הערת שוליים) מסומן על טווחי הסוגריים בלבד; שאר הסוגים — שורה שלמה.
 *  hints = {subShaarLevels:[N], fnOpen, fnClose, endnotePrefix} (מ-app-shell,
 *  מההגדרות החיות; ברירות מחדל = תחביר המקור). טהור — ללא מנוע (F-06). */
function classifyTextTypes(rawText, hints) {
  const h = hints || {};
  const fnOpen = h.fnOpen || '[';
  const fnClose = h.fnClose || ']';
  const subShaar = new Set(Array.isArray(h.subShaarLevels) ? h.subShaarLevels : []);
  const out = [];
  const { metadata, metadataLines, bodyLines, bodyLineStart } = lexDocument(String(rawText || ''));
  const starts = [0];
  const text = String(rawText || '');
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
  const lineEnd = (li) => (li + 1 < starts.length ? starts[li + 1] - 1 : text.length);
  // פתיח — לפי מפתח המטא שזיהה הלקסר (אותו כלל סדור בדיוק)
  for (const ml of metadataLines) {
    const key = String(ml.key || '').toLowerCase();
    const type = SHAAR_BACK_KEYS.some((k) => k.toLowerCase() === key) ? 'shaar-back'
      : SHAAR_MAIN_KEYS.some((k) => k.toLowerCase() === key) ? 'shaar-main' : null;
    if (!type) continue;
    out.push({ type, level: null, start: starts[ml.lineIndex], end: lineEnd(ml.lineIndex) });
  }
  // גוף — כותרות (כולל שער-משנה לפי מצב ההגדרה), הערות סיום, הערות שוליים
  for (let i = 0; i < bodyLines.length; i++) {
    const rawLine = bodyLines[i];
    const trimmed = rawLine.trim();
    if (trimmed === '') continue;
    const li = bodyLineStart + i;
    const start = starts[li]; const end = lineEnd(li);
    const hm = HEADING_RE.exec(trimmed);
    if (hm) {
      // HEADING_RE: קבוצה 2 = רמת הכותרת (כותרת N); חלק/הקדמה — כותרת ללא רמה
      const level = hm[2] != null ? Number(hm[2]) : null;
      const type = (level != null && subShaar.has(level)) ? 'shaar-sub' : 'heading';
      out.push({ type, level, start, end });
      continue;
    }
    // הערת סיום — קידומת «הערת סיום» עם מקף/מספר (כלל הלקסר)
    if (/^הער(?:ת|ות)\s*סיום(?=\s*(?:[-–—]|\d))/.test(trimmed)) {
      out.push({ type: 'endnote', level: null, start, end });
      continue;
    }
    // הערות שוליים — טווחי הסוגריים בשורה (inline; אין סימון שורה שלמה)
    let idx = 0;
    while (true) {
      const o = rawLine.indexOf(fnOpen, idx);
      if (o < 0) break;
      const c = rawLine.indexOf(fnClose, o + 1);
      if (c < 0) break;
      out.push({ type: 'fn', level: null, start: start + o, end: start + c + 1 });
      idx = c + 1;
    }
  }
  return out;
}

function buildEditorTab(doc, opts) {
  const root = doc.createElement('section');
  root.className = 'tab-panel';
  root.setAttribute('role', 'tabpanel');
  root.dataset.tab = 'editor';

  // **D-186 (04.12 — בקשת משתמש):** סרגל מסמכי הבדיקה (🧪 קבוע / 🎲 רנדומלי /
  // 📚 הקובץ הגדול) הוסר מהממשק כליל. הפונקציות נותרו ב-app-shell — מסמך
  // הבדיקה הקבוע עדיין נטען בעלייה כש-editor-startup=sample (browser-entry),
  // ונתיב onDocumentAction('open') לא נפגע.

  // ---- אזור ההדבקה ----
  const area = doc.createElement('textarea');
  area.className = 'editor-area';
  area.setAttribute('aria-label', 'אזור הדבקת טקסט פשוט');
  area.setAttribute('placeholder', 'הדבק כאן טקסט פשוט… (כותרת N - טקסט, [הערות בסוגריים], הערת סיום - טקסט)');
  root.appendChild(area);

  // ---- סרגל פעולות ----
  const bar = doc.createElement('div');
  bar.className = 'editor-bar';
  // **D-186:** כפתורי הפעולות — אייקון בלבד; הכיתוב עבר לטוליפ (title) ול-aria-label.
  const btnTxt = doc.createElement('button');
  btnTxt.type = 'button'; btnTxt.className = 'btn btn--icon'; btnTxt.textContent = '📄';
  btnTxt.title = 'ייבוא TXT — פתיחת קובץ טקסט לעורך';
  btnTxt.setAttribute('aria-label', 'ייבוא קובץ טקסט');
  btnTxt.addEventListener('click', () => opts.onImportTxt && opts.onImportTxt());
  const btnDocx = doc.createElement('button');
  btnDocx.type = 'button'; btnDocx.className = 'btn btn--icon'; btnDocx.textContent = '📝';
  btnDocx.title = 'ייבוא DOCX: כותרות וורד → כותרות המנוע; הערות וורד → הערות סוגריים; פסקאות → טקסט';
  btnDocx.setAttribute('aria-label', 'ייבוא מסמך וורד');
  btnDocx.addEventListener('click', () => opts.onImportDocx && opts.onImportDocx()); // **S11:** נפתח — המנוע נבנה
  // **D-121 (הכרעה #5 — יכולת הוספת תמונות למסמך):** כפתור בחירת תמונה
  // (PNG/JPG/JPEG). F-06: הכפתור קורא ל-callback בלבד; הלוגיקה — קריאת
  // הבתים, נתיב בטוח, רישום נכס והזרקת התחביר `#images/<name>.c50#` — ב-app-shell.
  const btnImg = doc.createElement('button');
  btnImg.type = 'button'; btnImg.className = 'btn btn--icon'; btnImg.textContent = '🖼';
  btnImg.title = 'הוסף תמונה — הוספת תמונה למסמך (PNG/JPG) במקום הסמן: ממורכזת ברוחב 50% מרוחב הטור. תחביר ידני: #images/שם.r80# (צד ימין, 80%), .l/.c/.r = שמאל/מרכז/ימין';
  btnImg.setAttribute('aria-label', 'הוספת תמונה למסמך');
  const fileImg = doc.createElement('input');
  fileImg.type = 'file'; fileImg.accept = 'image/png,image/jpeg';
  fileImg.style.display = 'none';
  fileImg.addEventListener('change', () => {
    const f = fileImg.files && fileImg.files[0] ? fileImg.files[0] : null;
    if (f && opts.onRequestImageImport) opts.onRequestImageImport(f);
    fileImg.value = ''; // איפוס — בחירת אותו קובץ שוב תירשם שוב
  });
  btnImg.addEventListener('click', () => fileImg.click());
  btnImg.appendChild(fileImg);
  // **29.11 (השלמת D-121 — §7.4.1):** פתיחת פרויקט ZIP — חבילה מלאה
  // (מסמך+הגדרות+הרחבות+ערכה+תמונות המסמך). F-06: הכפתור קורא callback
  // בלבד; בחירת הקובץ ב-boot, הפענוח ב-Worker וההחלה ב-app-shell.
  const btnProj = doc.createElement('button');
  btnProj.type = 'button'; btnProj.className = 'btn btn--icon'; btnProj.textContent = '📦';
  btnProj.title = 'פתח פרויקט — פתיחת חבילת ZIP שיוצאה מהאפליקציה: משוחזרים המסמך, ההגדרות, ההרחבות, הערכה ותמונות המסמך';
  btnProj.setAttribute('aria-label', 'פתיחת פרויקט ZIP');
  btnProj.addEventListener('click', () => opts.onImportProject && opts.onImportProject());
  const btnClear = doc.createElement('button');
  btnClear.type = 'button'; btnClear.className = 'btn btn--ghost btn--icon'; btnClear.textContent = '🗑';
  btnClear.title = 'נקה — ניקוי העורך';
  btnClear.setAttribute('aria-label', 'ניקוי העורך');
  btnClear.addEventListener('click', () => opts.onClearDocument && opts.onClearDocument());
  bar.appendChild(btnTxt); bar.appendChild(btnDocx); bar.appendChild(btnImg); bar.appendChild(btnProj); bar.appendChild(btnClear);
  root.appendChild(bar);

  // ---- מונים (תווים/מילים/שורות/פסקאות) — חי ----
  const counters = doc.createElement('div');
  counters.className = 'editor-counters';
  counters.setAttribute('aria-live', 'polite');
  root.appendChild(counters);

  function updateCounters() {
    const t = area.value || '';
    const words = t.split(/\s+/).filter(Boolean).length;
    const lines = t === '' ? 0 : t.split('\n').length;
    const paras = t.split(/\n\s*\n/).filter(p => p.trim() !== '').length;
    counters.textContent = `תווים: ${t.length} · מילים: ${words} · שורות: ${lines} · פסקאות: ${paras}`;
  }

  // ---- סמני שבירת עמודים (⏎) — תצוגה בלבד, מחוץ לטקסט (F-01) ----
  // **D-188:** המפה מציגה את המספור הסופי (folioDisplay מסוף העימוד) ואת
  // סוג העמוד לעמודים מבניים (שער/תוכן/ריק) שאין להם טוקן מקור.
  const markers = doc.createElement('div');
  markers.className = 'editor-markers';
  markers.setAttribute('aria-label', 'מפת שבירת עמודים');
  const markersTitle = doc.createElement('div');
  markersTitle.className = 'editor-markers-title';
  markersTitle.textContent = 'מפת שבירות עמודים (⏎ — לתצוגה בלבד, לעולם לא מיוצא; המספרים — המספור הסופי מסוף העימוד)';
  markers.appendChild(markersTitle);
  const markersList = doc.createElement('ul');
  markersList.className = 'editor-markers-list';
  markers.appendChild(markersList);
  // **D-188:** מקרא סוגי הטקסט — צבע נפרד לכל סוג (מרקר צבעוני בעורך)
  const legend = doc.createElement('div');
  legend.className = 'type-legend';
  legend.setAttribute('aria-label', 'מקרא סימון סוגי הטקסט');
  const LEGEND_ITEMS = [
    ['shaar-main', 'שער ראשי'],
    ['shaar-back', 'שער אחורי'],
    ['shaar-sub', 'שער משנה'],
    ['heading', 'כותרת N'],
    ['fn', 'הערת שוליים'],
    ['endnote', 'הערת סיום']
  ];
  for (const [type, label] of LEGEND_ITEMS) {
    const it = doc.createElement('span');
    it.className = 'type-legend-item';
    const sw = doc.createElement('span');
    sw.className = 'type-legend-swatch tmark--' + type;
    sw.setAttribute('aria-hidden', 'true');
    const lb = doc.createElement('span');
    lb.className = 'type-legend-label';
    lb.textContent = label;
    it.title = TYPE_LABELS[type] || label;
    it.appendChild(sw); it.appendChild(lb);
    legend.appendChild(it);
  }
  markers.appendChild(legend);
  root.appendChild(markers);

  let lastBreaks = [];

  // ---- AC-X7 / T8.6 (30.11): שכבת-על מוטמעת של מיקומי השבירה בתוך הטקסט ----
  // מראה שקופה (אותו גופן/רוחב/ריווח/white-space כמו ה-textarea ⇒ אותן נקודות
  // שבירת-גלילה) + **D-188:** פסי שבירה לכל הרוחב + מרקרי סוג-טקסט צבעוניים.
  // F-01 מובטח פיזית: pointer-events:none על השכבות (פרט לתג מספר העמוד
  // הקליקביל), הטקסט במראה שקוף, ו-getText() מחזיר תמיד את ערך ה-textarea
  // המקורי — הבייטים לעולם אינם משתנים.
  const overlay = doc.createElement('div');
  overlay.className = 'editor-break-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  const overlayInner = doc.createElement('div');
  overlayInner.className = 'editor-break-inner';
  const mirror = doc.createElement('div');
  mirror.className = 'editor-break-mirror';
  const badgeLayer = doc.createElement('div');
  badgeLayer.className = 'editor-break-badges';
  // **D-188:** שכבת מרקרי סוג-הטקסט (מתחת לפסי השבירה)
  const typeLayer = doc.createElement('div');
  typeLayer.className = 'editor-type-layer';
  overlayInner.appendChild(mirror);
  overlayInner.appendChild(typeLayer);
  overlayInner.appendChild(badgeLayer);
  overlay.appendChild(overlayInner);
  // מסגרת: ה-textarea והשכבה באותו תא גלישה ממוצע (wrap)
  const areaPositioned = (typeof getComputedStyle === 'function')
    ? getComputedStyle(area).position !== 'static'
    : false;
  if (areaPositioned) {
    // ה-textarea כבר ממוקם — השכבה נצמדת אליו ישירות
    area.insertAdjacentElement('afterend', overlay);
  } else {
    // עוטף יחסי חדש סביב ה-textarea; הרוחב נשמר (block)
    const host = doc.createElement('div');
    host.className = 'editor-area-host';
    area.parentElement.replaceChild(host, area);
    host.appendChild(area);
    host.appendChild(overlay);
  }

  /** תמיכת Range בסביבת ה-bd — בדיקה אחת לכל הרינדורים (Node-shim בטוח). */
  function rangeRects(startOff, endOff) {
    if (typeof doc.createRange !== 'function') return null;
    const node = mirror.firstChild;
    if (!node || node.nodeType !== 3) return null;
    const len = node.length || 0;
    const s = Math.max(0, Math.min(Number(startOff), len));
    const e = Math.max(s, Math.min(Number(endOff), len));
    try {
      const r = doc.createRange();
      r.setStart(node, s); r.setEnd(node, e);
      const base = mirror.getBoundingClientRect();
      if (!base || (base.top === 0 && base.left === 0 && base.width === 0)) {
        // בסיס לא מדיד (סביבת בדיקה) — מלבן אפס; הפסים לא יצוירו
        return null;
      }
      const rects = [];
      const cl = (typeof r.getClientRects === 'function') ? r.getClientRects() : null;
      if (cl && cl.length) {
        for (let i = 0; i < cl.length; i++) {
          const cr = cl[i];
          if (cr && (cr.width || cr.height)) rects.push({ left: cr.left, top: cr.top, right: cr.right, bottom: cr.bottom });
        }
      }
      if (!rects.length) {
        const br = r.getBoundingClientRect();
        if (br) rects.push({ left: br.left, top: br.top, right: br.right, bottom: br.bottom });
      }
      return rects.length ? { base, rects } : null;
    } catch (e) { return null; }
  }

  /** **D-188:** רינדור מרקרי סוג-הטקסט — מלבני גוון לכל שורה מסווגת + פס
   *  צבעוני בפתחת השורה (inline-start); הערות שוליים — גוון על טווח הסוגריים. */
  function renderTypeMarkers() {
    typeLayer.textContent = '';
    const text = area.value || '';
    if (!text.length) return;
    const hints = opts.getTypeHints ? opts.getTypeHints() : {};
    const types = classifyTextTypes(text, hints);
    for (const t of types) {
      const info = rangeRects(t.start, t.end);
      if (!info) continue;
      for (let i = 0; i < info.rects.length; i++) {
        const rc = info.rects[i];
        const m = doc.createElement('div');
        // fn — גוון על הטווח בלבד; שאר הסוגים — גוון שורה + פס פתיחה בשורה הראשונה
        m.className = 'tmark tmark--' + t.type + (t.type !== 'fn' && i === 0 ? ' tmark--linehead' : '');
        m.style.left = Math.round(rc.left - info.base.left) + 'px';
        m.style.top = Math.round(rc.top - info.base.top) + 'px';
        m.style.width = Math.max(4, Math.round(rc.right - rc.left)) + 'px';
        m.style.height = Math.max(4, Math.round(rc.bottom - rc.top)) + 'px';
        const label = TYPE_LABELS[t.type] || t.type;
        m.title = t.level != null ? `${label} (רמה ${t.level})` : label;
        typeLayer.appendChild(m);
      }
    }
  }

  /** **D-188:** רינדור פסי שבירת-העמוד — פס מפריד לכל רוחב הטקסט בין עמוד
   *  לעמוד + תג מספר-עמוד סופי (קליקביל — קפיצה לעמוד). */
  function renderBreakOverlay() {
    const text = area.value || '';
    mirror.textContent = text;
    badgeLayer.textContent = '';
    const node = mirror.firstChild;
    if (!node || node.nodeType !== 3 || !text.length) return;
    for (const b of lastBreaks) {
      if (b == null || b.caret == null) continue;
      const info = rangeRects(b.caret, b.caret);
      if (!info || !info.rects.length) continue;
      const rc = info.rects[0];
      // הפס — בגובה פתיחת השורה הראשונה של העמוד החדש (בין עמוד לעמוד),
      // לכל רוחב הטקסט (left:0; right:0 — CSS)
      const rule = doc.createElement('div');
      rule.className = 'brk-rule';
      rule.style.top = Math.round(rc.top - info.base.top - 2) + 'px';
      const tip = `שבירת עמוד — עמוד ${b.label || toHebrewNumber(b.pageIndex + 1)} במספור הסופי (מחושב בסוף העימוד, אחרי שערים/תוכן-עניינים/עמודים ריקים). לתצוגה בלבד — לא חלק מהטקסט (F-01)`;
      rule.title = tip;
      if (b.label) {
        const lbl = doc.createElement('span');
        lbl.className = 'brk-rule-label';
        lbl.textContent = '⏎ ' + b.label;
        lbl.title = tip;
        lbl.setAttribute('role', 'button');
        lbl.setAttribute('aria-label', `קפיצה לעמוד ${b.label}`);
        lbl.addEventListener('click', () => opts.onJumpToPage && opts.onJumpToPage(b.pageIndex));
        rule.appendChild(lbl);
      }
      badgeLayer.appendChild(rule);
    }
  }

  // סנכרון גלילה — השכבה עוקבת אחרי ה-textarea (בלי להאט: transform בלבד)
  area.addEventListener('scroll', () => {
    overlayInner.style.transform = `translateY(${-area.scrollTop}px)`;
  });
  // שינוי טקסט ⇒ הפסים פגי-תוקף עד עימוד חדש (אין סימון מטעה); מרקרי
  // הסוג מתרנדרים מיד (הסיווג תחבירי — אינו תלוי בעימוד)
  area.addEventListener('input', () => { badgeLayer.textContent = ''; scheduleTypeRender(); });
  let overlayResizeTimer = null;
  let typeRenderTimer = null;
  const scheduleTypeRender = () => {
    if (typeRenderTimer != null) clearTimeout(typeRenderTimer);
    typeRenderTimer = setTimeout(() => { typeRenderTimer = null; renderTypeMarkers(); }, 120);
  };
  const scheduleOverlayRender = () => {
    if (overlayResizeTimer != null) clearTimeout(overlayResizeTimer);
    overlayResizeTimer = setTimeout(() => { overlayResizeTimer = null; renderBreakOverlay(); renderTypeMarkers(); }, 200);
  };
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(scheduleOverlayRender);
    ro.observe(area);
  } else if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('resize', scheduleOverlayRender);
  }

  /** עדכון מפת השבירות מתוצאת העימוד: [{tokenIndex, pageIndex, firstWord, caret, label, kindLabel}]
   *  **D-188:** label = המספור הסופי (folioDisplay/pageNumber — מסוף העימוד);
   *  kindLabel = שם עברי לעמודים מבניים (שער/תוכן/ריק) שאין להם טוקן מקור. */
  function setPageBreaks(breaks) {
    lastBreaks = breaks || [];
    markersList.textContent = '';
    for (const b of lastBreaks) {
      const li = doc.createElement('li');
      li.className = 'marker-item' + (b.caret == null ? ' marker-item--structural' : '');
      li.dataset.pageIndex = String(b.pageIndex);
      // עמוד מבני (שער/תוכן/ריק) — שם הסוג; עמוד תוכן — תג ⏎ + מספור סופי + מילה ראשונה
      if (b.caret == null && b.kindLabel) {
        li.textContent = `${b.kindLabel}${b.label ? ` · עמוד ${b.label}` : ''}`;
      } else if (b.label) {
        li.textContent = `⏎ → עמוד ${b.label}${b.kindLabel ? ` · ${b.kindLabel}` : ''}${b.firstWord ? ` — «${b.firstWord}»` : ''}`;
      } else {
        // **D-188:** עמוד בלי גיליון (לא נספר/מוסתר) — אין מספר מדומה:
        // סימון השבירה בלבד (האינדקס הפיזי אינו מוצג — המספור הסופי בלבד)
        li.textContent = `⏎ — שבירת עמוד${b.kindLabel ? ` · ${b.kindLabel}` : ''}${b.firstWord ? ` — «${b.firstWord}»` : ''}`;
      }
      li.addEventListener('click', () => opts.onJumpToPage && opts.onJumpToPage(b.pageIndex));
      markersList.appendChild(li);
    }
    // AC-X7: השכבה המוטמעת — מיקומי השבירה בתוך הטקסט (פריסה אחרי צבירת ה-DOM)
    const paint = () => { renderBreakOverlay(); renderTypeMarkers(); };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(paint);
    else paint();
  }

  // ---- אירועי טקסט ----
  // הקלדה ⇒ סימון המתנה בלבד (⚡ יהבהב) — אין עימוד אוטומטי (F-06).
  area.addEventListener('input', () => {
    updateCounters();
    opts.onTextChange && opts.onTextChange(area.value);
  });
  // הדבקה = פעולת מסמך מפורשת ⇒ נתיב מיידי (REQ-UI-03: progress מוצג)
  area.addEventListener('paste', (ev) => {
    const data = ev && ev.clipboardData && typeof ev.clipboardData.getData === 'function'
      ? ev.clipboardData.getData('text/plain')
      : (ev && ev.text != null ? ev.text : null);
    // **S5.2 (11):** הדבקה ריקה (רווחים בלבד) עברה את השומה data != null ומחקה
    // את המסמך כולו ללא אישור. פעולת ניקוי מכוונת קיימת (🗑) — הדבקה ריקה אינה נכשלת בשקט.
    if (data != null && String(data).trim() !== '') {
      if (ev && ev.preventDefault) ev.preventDefault();
      opts.onDocumentAction && opts.onDocumentAction('paste', String(data));
    }
  });
  // מעקב סמן — כיוון א׳ של הסנכרון (REQ-UI-05)
  const fireCaret = () => opts.onCaretMove && opts.onCaretMove(area.selectionStart != null ? area.selectionStart : 0);
  area.addEventListener('click', fireCaret);
  area.addEventListener('keyup', fireCaret);
  area.addEventListener('select', fireCaret);

  /** כיוון ב׳ של הסנכרון: מיקום הסמן מהעמוד שנלחץ (בלי החלפת טאב) */
  function setCaret(charIndex) {
    if (area.setSelectionRange) area.setSelectionRange(charIndex, charIndex);
    else area.selectionStart = area.selectionEnd = charIndex;
    fireCaret();
  }

  function setText(text) {
    area.value = String(text != null ? text : '');
    updateCounters();
    scheduleTypeRender();
  }
  function getText() { return area.value; } // מקור נקי — סמנים אינם חלק ממנו (F-01)

  /** **D-121 (הכרעה #5):** הזרקת טקסט במקום הסמן (תמונות) — בסוף אם אין סמן.
   *  מדלג על בחירה קיימת (החלפה תמורת הוספה) ומקפיץ את הסמן אחרי הטקסט
   *  המוזרק; מדליק את אירועי הטקסט (onTextChange) — העורך נשאר מקור-אמת. */
  function insertAtCursor(insertText) {
    const t = String(insertText == null ? '' : insertText);
    if (!t) return;
    const start = Number.isFinite(area.selectionStart) ? area.selectionStart : (area.value || '').length;
    const end = Number.isFinite(area.selectionEnd) ? area.selectionEnd : start;
    const before = (area.value || '').slice(0, start);
    const after = (area.value || '').slice(end);
    // הזרקה בשורה משלה כשהסמן באמצע שורה — מקום בטוח לתחביר התמונה
    const needsNlBefore = before !== '' && !/\n$/.test(before);
    const body = (needsNlBefore ? '\n' : '') + t + '\n';
    area.value = before + body + after;
    const caret = (before + body).length;
    try { area.setSelectionRange(caret, caret); } catch (e) { area.selectionStart = area.selectionEnd = caret; }
    updateCounters();
    opts.onTextChange && opts.onTextChange(area.value);
    fireCaret();
  }

  setText('');
  return { root, setText, getText, setPageBreaks, updateCounters, setCaret, insertAtCursor, refreshBreakOverlay: scheduleOverlayRender, refreshTypeMarkers: renderTypeMarkers, classifyTextTypes, textarea: area, docxButton: btnDocx }; // **D-186:** generateFixed/RandomButton הוסרו עם סרגל מסמכי הבדיקה
}

module.exports = { buildEditorTab, classifyTextTypes, TYPE_LABELS };
