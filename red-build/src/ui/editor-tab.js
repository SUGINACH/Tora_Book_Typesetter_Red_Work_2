// src/ui/editor-tab.js — לשונית העורך (REQ-UI-04: הדבקה, מונים, ⏎ לא מיוצא, ייבוא, ניקוי)
'use strict';

/**
 * F-01 (שיעור היצוא): סמני שבירת־עמוד ⏎ הם אלמנטים חיצוניים ל־textarea —
 * לעולם לא חלק מהטקסט. getText() מחזיר את תוכן ה־textarea כמו שהוא; הבדיקה
 * מוכיחה שזהה־בתים למקור שהודבק (proof: markers never exported).
 *
 * DOCX: מנוע הייבוא נבנה ב־S11 — הכפתור קיים אך נעול (UI stub guarded, §9.4:
 * בלי חלונות שגיאה אוטומטיים — הודעה עברית ברורה בלבד).
 */

const { toHebrewNumber } = require('../engine/decoration/folio');

function buildEditorTab(doc, opts) {
  const root = doc.createElement('section');
  root.className = 'tab-panel';
  root.setAttribute('role', 'tabpanel');
  root.dataset.tab = 'editor';

  // ---- סרגל מסמכי בדיקה (פער 1 — נושא 16 ב"סיכום בקשות מAI": "לחצן בחלק
  // העליון של אזור הדבקת הטקסט מעל לחצני העידכון ועימוד ולחצן הייבוא";
  // פוצל לשניים: "מסמך בדיקה קבוע" + "מסמך בדיקה רנדומלי") ----
  // F-06: הכפתורים קוראים ל-callback בלבד — ההזרקה והעימוד ב-app-shell
  // (onGenerateTestDocument → onDocumentAction('open') — נתיב מפורש).
  const genBar = doc.createElement('div');
  genBar.className = 'editor-bar editor-genbar';
  genBar.setAttribute('role', 'group');
  genBar.setAttribute('aria-label', 'מסמכי בדיקה');
  const btnGenFixed = doc.createElement('button');
  btnGenFixed.type = 'button'; btnGenFixed.className = 'btn'; btnGenFixed.textContent = '🧪 מסמך בדיקה קבוע';
  btnGenFixed.title = 'הזרקת מסמך בדיקה דטרמיניסטי מלא (~300+ עמודים, חמשת צירי העקה) — אותו מסמך בדיוק בכל לחיצה';
  btnGenFixed.setAttribute('aria-label', 'הזרקת מסמך בדיקה קבוע (דטרמיניסטי)');
  btnGenFixed.addEventListener('click', () => opts.onGenerateTestDocument && opts.onGenerateTestDocument('fixed'));
  const btnGenRandom = doc.createElement('button');
  btnGenRandom.type = 'button'; btnGenRandom.className = 'btn'; btnGenRandom.textContent = '🎲 מסמך בדיקה רנדומלי';
  btnGenRandom.title = 'הזרקת מסמך בדיקה חדש (~300+ עמודים) — טקסט שונה בכל לחיצה';
  btnGenRandom.setAttribute('aria-label', 'הזרקת מסמך בדיקה רנדומלי');
  btnGenRandom.addEventListener('click', () => opts.onGenerateTestDocument && opts.onGenerateTestDocument('random'));
  // **D-117-ב (29.11 — "העמד את הקובץ הגדול מאוד", בקשת משתמש):** טעינת
  // הקורפוס הראשי (very_long — "מקום בינה", ~363K מילים, D-98) בלחיצה אחת —
  // הקובץ מוגש מהאתר (_vl.txt לצד הבאנדלים); ההורדה והפתיחה ב-app-shell.
  const btnVl = doc.createElement('button');
  btnVl.type = 'button'; btnVl.className = 'btn btn--ghost'; btnVl.textContent = '📚 הקובץ הגדול (מקום בינה)';
  btnVl.title = 'טעינת הקורפוס הראשי — הספר המלא "מקום בינה" (~363 אלף מילים, עימוד של מאות עמודים)';
  btnVl.setAttribute('aria-label', 'טעינת הקובץ הגדול — הספר המלא מקום בינה');
  btnVl.addEventListener('click', () => opts.onOpenVeryLongDocument && opts.onOpenVeryLongDocument());
  genBar.appendChild(btnGenFixed); genBar.appendChild(btnGenRandom); genBar.appendChild(btnVl);
  root.appendChild(genBar);

  // ---- אזור ההדבקה ----
  const area = doc.createElement('textarea');
  area.className = 'editor-area';
  area.setAttribute('aria-label', 'אזור הדבקת טקסט פשוט');
  area.setAttribute('placeholder', 'הדבק כאן טקסט פשוט… (כותרת N - טקסט, [הערות בסוגריים], הערת סיום - טקסט)');
  root.appendChild(area);

  // ---- סרגל פעולות ----
  const bar = doc.createElement('div');
  bar.className = 'editor-bar';
  const btnTxt = doc.createElement('button');
  btnTxt.type = 'button'; btnTxt.className = 'btn'; btnTxt.textContent = '📄 ייבוא TXT';
  btnTxt.setAttribute('aria-label', 'ייבוא קובץ טקסט');
  btnTxt.addEventListener('click', () => opts.onImportTxt && opts.onImportTxt());
  const btnDocx = doc.createElement('button');
  btnDocx.type = 'button'; btnDocx.className = 'btn'; btnDocx.textContent = '📝 ייבוא DOCX';
  btnDocx.setAttribute('aria-label', 'ייבוא מסמך וורד');
  btnDocx.title = 'ייבוא DOCX: כותרות וורד → כותרות המנוע; הערות וורד → הערות סוגריים; פסקאות → טקסט';
  btnDocx.addEventListener('click', () => opts.onImportDocx && opts.onImportDocx()); // **S11:** נפתח — המנוע נבנה
  // **D-121 (הכרעה #5 — יכולת הוספת תמונות למסמך):** כפתור בחירת תמונה
  // (PNG/JPG/JPEG). F-06: הכפתור קורא ל-callback בלבד; הלוגיקה — קריאת
  // הבתים, נתיב בטוח, רישום נכס והזרקת התחביר `#images/<name>.c50#` — ב-app-shell.
  const btnImg = doc.createElement('button');
  btnImg.type = 'button'; btnImg.className = 'btn'; btnImg.textContent = '🖼 הוסף תמונה';
  btnImg.title = 'הוספת תמונה למסמך (PNG/JPG) — מוזרקת במקום הסמן: ממורכזת ברוחב 50% מרוחב הטור. תחביר ידני: #images/שם.r80# (צד ימין, 80%), .l/.c/.r = שמאל/מרכז/ימין';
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
  btnProj.type = 'button'; btnProj.className = 'btn'; btnProj.textContent = '📦 פתח פרויקט';
  btnProj.title = 'פתיחת חבילת פרויקט ZIP שיוצאה מהאפליקציה — משוחזרים המסמך, ההגדרות, ההרחבות, הערכה ותמונות המסמך';
  btnProj.setAttribute('aria-label', 'פתיחת פרויקט ZIP');
  btnProj.addEventListener('click', () => opts.onImportProject && opts.onImportProject());
  const btnClear = doc.createElement('button');
  btnClear.type = 'button'; btnClear.className = 'btn btn--ghost'; btnClear.textContent = '🗑 נקה';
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
  const markers = doc.createElement('div');
  markers.className = 'editor-markers';
  markers.setAttribute('aria-label', 'מפת שבירת עמודים');
  const markersTitle = doc.createElement('div');
  markersTitle.className = 'editor-markers-title';
  markersTitle.textContent = 'מפת שבירות עמודים (⏎ — לתצוגה בלבד, לעולם לא מיוצא)';
  markers.appendChild(markersTitle);
  const markersList = doc.createElement('ul');
  markersList.className = 'editor-markers-list';
  markers.appendChild(markersList);
  root.appendChild(markers);

  let lastBreaks = [];

  /** עדכון מפת השבירות מתוצאת העימוד: [{tokenIndex, pageIndex, firstWord}] */
  function setPageBreaks(breaks) {
    lastBreaks = breaks || [];
    markersList.textContent = '';
    for (const b of lastBreaks) {
      const li = doc.createElement('li');
      li.className = 'marker-item';
      li.dataset.pageIndex = String(b.pageIndex);
      li.textContent = `⏎ → עמוד ${toHebrewNumber(b.pageIndex + 1)}${b.firstWord ? ` — «${b.firstWord}»` : ''}`;
      li.addEventListener('click', () => opts.onJumpToPage && opts.onJumpToPage(b.pageIndex));
      markersList.appendChild(li);
    }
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
  return { root, setText, getText, setPageBreaks, updateCounters, setCaret, insertAtCursor, textarea: area, docxButton: btnDocx,
    generateFixedButton: btnGenFixed, generateRandomButton: btnGenRandom };
}

module.exports = { buildEditorTab };
