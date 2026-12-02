// src/ui/welcome-guide.js — מסמך ההסבר בפתיחה (מדריך שימוש מלא, עברית, RTL)
'use strict';

/**
 * **תוסף אוצריא (2026-12-02):** מדריך שימוש שמוצג בתוך חלונית התצוגה המקדימה
 * עד להפעלת העימוד הראשון (וחוזר בניקוי מסמך, ונפתח חזרה דרך כפתור «❓ מדריך»).
 *
 * **כללי ברזל:**
 * - השורש הוא <article class="welcome-guide" dir="rtl"> — **לעולם לא** המחלקה
 *   .preview-page (בידוד מספירת עמודים/זום/תצוגה כפולה של עמודי הספר).
 * - DOM-agnostic: כל אלמנט נוצר דרך doc.createElement עם textContent (לא innerHTML
 *   עם קלט לא מהימן). מילת קוד מונוספייס נבנית כ-span.wg-code נקי.
 * - **F-06:** אין בקובץ זה שום אזכור של כלי בדיקת תוכנה או מסמכי דוגמה שהוסרו
 *   ממצב התוסף; אין כל גישה למנוע העימוד.
 * - התוכן: חלקי התוכנה, תחבית הסימונים וכל 13 פאנלי לוח ההגדרות — עברית ברורה
 *   ולא-טכנית, צבעי var(--ui-*) שמסתגלים לבהיר/כהה.
 */

function buildWelcomeGuide(doc, opts) {
  opts = opts || {};
  const root = doc.createElement('article');
  root.className = 'welcome-guide';
  root.setAttribute('dir', 'rtl');
  root.setAttribute('aria-label', 'מדריך שימוש ל-Imudify');
  root.setAttribute('lang', 'he');

  function el(tag, cls, text) {
    const n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function h2(text) { return el('h2', null, text); }
  function h3(text) { return el('h3', null, text); }
  function p(text) { return el('p', null, text); }
  function code(text) { return el('span', 'wg-code', text); }
  function li(parts) {
    const n = doc.createElement('li');
    for (const part of (Array.isArray(parts) ? parts : [parts])) {
      if (typeof part === 'string') n.appendChild(doc.createTextNode(part));
      else n.appendChild(part);
    }
    return n;
  }
  function ul(items) {
    const n = doc.createElement('ul');
    for (const it of items) n.appendChild(li(it));
    return n;
  }
  function card(title, body) {
    const c = el('div', 'wg-card');
    c.appendChild(el('h4', null, title));
    if (typeof body === 'string') c.appendChild(el('p', null, body));
    else if (Array.isArray(body)) {
      const n = doc.createElement('ul');
      for (const b of body) n.appendChild(li(b));
      c.appendChild(n);
    } else c.appendChild(body);
    return c;
  }
  function row2(cells) {
    const r = doc.createElement('div');
    for (const c of cells) {
      const d = el('div', 'wg-card');
      d.appendChild(el('h4', null, c[0]));
      d.appendChild(el('p', null, c[1]));
      r.appendChild(d);
    }
    r.className = 'wg-grid';
    return r;
  }
  function syntaxTable(rows) {
    const t = doc.createElement('table');
    t.className = 'wg-table';
    const thead = doc.createElement('thead');
    const hr = doc.createElement('tr');
    for (const h of ['תחביר בטקסט', 'משמעות']) {
      const th = doc.createElement('th');
      th.textContent = h;
      hr.appendChild(th);
    }
    thead.appendChild(hr);
    t.appendChild(thead);
    const tbody = doc.createElement('tbody');
    for (const [syn, meaning] of rows) {
      const tr = doc.createElement('tr');
      const tdSyn = doc.createElement('td');
      tdSyn.appendChild(code(syn));
      const tdMean = doc.createElement('td');
      tdMean.textContent = meaning;
      tr.appendChild(tdSyn);
      tr.appendChild(tdMean);
      tbody.appendChild(tr);
    }
    t.appendChild(tbody);
    return t;
  }

  // ================= כותרת + התחלה מהירה =================
  const h1 = el('h1', null, 'ברוכים הבאים ל-Imudify — עימוד תורני לאוצריא');
  root.appendChild(h1);
  root.appendChild(el('p', 'wg-sub',
    'מדריך זה מוצג בתצוגת המסמך עד להפעלת העימוד הראשון. ניתן לפתוח אותו שוב בכל עת מכפתור «❓ מדריך» בסרגל התצוגה.'));

  const steps = el('div', 'wg-steps');
  const mkStep = (title, body) => {
    const s = el('div', 'wg-step');
    s.appendChild(el('div', 'wg-step-title', title));
    s.appendChild(el('p', null, body));
    return s;
  };
  steps.appendChild(mkStep('שלב 1 — טעינת גופן מקומי (TTF)',
    'טוענים קובץ גופן TTF מהמחשב או מגופני המערכת (בהגדרות ← גופנים מקומיים) לקבלת מדידה מדויקת וייצוא PDF מלא. הגופנים נשמרים מקומית בלבד.'));
  steps.appendChild(mkStep('שלב 2 — הזנת או ייבוא טקסט',
    'מדביקים טקסט בעורך, מייבאים TXT / DOCX / פרויקט ZIP, או מייבאים ישירות מספרים והערות באוצריא (או קליק ימני בקורא אוצריא ← «שלח לעימוד ב-Imudify»).'));
  steps.appendChild(mkStep('שלב 3 — עימוד וייצוא',
    'לוחצים «⚡ עדכן ועמד מחדש» בסרגל העליון, סוקרים את העמודים ובודקים ממצאים בלשונית «בדיקת מסמך», ומייצאים ל-PDF, HTML עצמאי או חבילת פרויקט ZIP.'));
  root.appendChild(steps);

  if (typeof opts.onOpenLocalFonts === 'function' || typeof opts.onOpenOtzariaImport === 'function') {
    const actions = el('div', 'wg-actions');
    if (typeof opts.onOpenLocalFonts === 'function') {
      const b1 = doc.createElement('button');
      b1.type = 'button';
      b1.className = 'btn';
      b1.textContent = '📁 טען גופן TTF מקומי';
      b1.setAttribute('aria-label', 'פתיחת לוח הגופנים המקומיים בהגדרות');
      b1.addEventListener('click', () => opts.onOpenLocalFonts());
      actions.appendChild(b1);
    }
    if (typeof opts.onOpenOtzariaImport === 'function') {
      const b2 = doc.createElement('button');
      b2.type = 'button';
      b2.className = 'btn btn--ghost';
      b2.textContent = '📚 ייבוא מאוצריא';
      b2.setAttribute('aria-label', 'פתיחת חלונית הייבוא מספריית אוצריא');
      b2.addEventListener('click', () => opts.onOpenOtzariaImport());
      actions.appendChild(b2);
    }
    root.appendChild(actions);
  }

  // ================= חלק א׳ — חלקי התוכנה =================
  root.appendChild(h2('חלק א׳ — חלקי התוכנה'));

  root.appendChild(h3('הסרגל העליון'));
  root.appendChild(ul([
    ['הכפתור ', el('strong', null, '«⚡ עדכן ועמד מחדש»'), ' — מריץ עימוד מלא של המסמך. שינויים קלים (כמו צבע ורקע) מתעדכנים בתצוגה אוטומטית; שינויים כבדים (גופן, מספר טורים, גודל עמוד) מסומנים בהבהוב של «⚡» וממתינים ללחיצה — כדי לשמור על מהירות עבודה.'],
    ['הכפתור ', el('strong', null, '«⏹ בטל»'), ' — קוטע עימוד שרץ (למשל במסמך ענק) ומחזיר את המנוע למצב פנוי.'],
    'מחווני מצב: מצב המנוע והתקדמות העימוד («עמוד X מתוך Y»), שינויים ממתינים, מצב גופנים ומספר העמודים שהופקו.',
    ['הכפתור ', el('strong', null, '«מראה»'), ' — התאמת ממשק אישית (32 אפשרויות). בתוך אוצריא הערכה «ערכת אוצריא» מסונכרנת אוטומטית עם צבעי האפליקציה ועם מצב בהיר/כהה.']
  ]));

  root.appendChild(h3('לשונית «עורך» — הטקסט שלך'));
  root.appendChild(ul([
    'כפתורי ייבוא: «📚 ייבוא מאוצריא» (ספרים, פרקים והערות אישיות מהספרייה), «📄 ייבוא TXT», «📝 ייבוא DOCX», «🖼 הוסף תמונה» ו-«📦 פתח פרויקט» (חבילת ZIP שיוצאה מהאפליקציה). «🗑 נקה» מרוקן את המסמך.',
    'מונים חיים: תווים, מילים, שורות ופסקאות.',
    'מפת שבירות עמודים: תגי «⏎» ליד כל שבירת עמוד בטקסט — לתצוגה בלבד; הם אינם חלק מהטקסט ואינם מיוצאים לעולם. לחיצה על שבירה מקפיצה לעמוד בתצוגה.',
    'סנכרון דו-כיווני: מיקום הסמן בעורך מדגיש את העמוד בתצוגה, ולחיצה על עמוד ממקמת את הסמן בעורך.'
  ]));

  root.appendChild(h3('תחביר הסימונים בטקסט'));
  root.appendChild(p('המסמך הוא טקסט פשוט עם סימונים קצרים. אלו כל הכללים:'));
  root.appendChild(syntaxTable([
    ['כותרת 0 - הקדמה', 'פתיחה או הקדמה לספר.'],
    ['כותרת 1 - חלק א׳', 'חלק / שער משנה בספר.'],
    ['כותרת 2 - פרק א׳', 'פרק או סימן ראשי.'],
    ['כותרת 3 - … עד כותרת 6 - …', 'תתי-כותרות ברמות שונות.'],
    ['כותרת 7 - …', 'הערות צד / כותרות שוליים.'],
    ['[תוכן ההערה]', 'הערת שוליים בתוך הטקסט, בסוגריים מרובעים — הערה בטור הצד בעמוד שבו היא מופיעה.'],
    ['הערת סיום - תוכן ההערה', 'הערת סיום — מרוכזת בסוף הפרק או הספר.'],
    ['#images/שם.c50#', 'שילוב תמונה: .l שמאל / .c מרכז / .r ימין, והמספר הוא אחוז מרוחב הטור. ניתן להוסיף תמונה גם דרך כפתור «🖼 הוסף תמונה» בעורך.']
  ]));
  root.appendChild(p('שורה ריקה מפרידה בין פסקאות. כל השאר — טקסט רגיל.'));

  root.appendChild(h3('חלונית «תצוגה מקדימה» (צד שמאל)'));
  root.appendChild(ul([
    'מצבי תצוגה: אנכית, אופקית וכפולה — ספר פתוח בכריכה עברית (עמודים אי-זוגיים משמאל), כמו ספר מודפס.',
    'זום בכפתורים, ב-«התאם לרוחב» וב-Ctrl+גלגלת העכבר.',
    'קפיצה לעמוד לפי מספר בגימטריה («א», «כ״ב») או בספרות — לפי הגיליון המוצג בפועל.',
    'עורך תיבות שער: בעמודי שער מעוצבים אפשר לגרור את התיבות ולשנות את גודלן בעכבר (8 ידיות לכל תיבה) — המיקומים נשמרים עם המסמך.',
    ['ייצוא: ', el('strong', null, 'PDF'), ' (עם טקסט נבחר, סימניות וקישורי תוכן), ', el('strong', null, 'HTML עצמאי'), ' (קובץ אחד שנפתח בכל דפדפן ללא חיבור) ו-', el('strong', null, 'חבילת פרויקט ZIP'), ' (מסמך + הגדרות + הרחבות + תמונות — לפתיחה חוזרת).']
  ]));

  root.appendChild(h3('לשונית «בדיקת מסמך»'));
  root.appendChild(ul([
    'טבלת ממצאי עימוד — אלמנות ויתומים, שורות שדון, טור ריק, אי-איזון טורים, הערות וסוגריים: לחיצה על ממצא קופצת לעמוד ומדגישה אותו בתצוגה. אפשר לסנן לפי סוג, לחפש ולמיין — ולייצא את הדוח כקובץ HTML.',
    'מעקב לפי פרק — עמודי הפתיחה של כל פרק וכמות הממצאים בו; לחיצה קופצת לתחילת הפרק.',
    'סיכום בדיקת המסמך — סה״כ עמודים, עמודי גוף שנבדקו, עמודים מבניים (שער/תוכן/הערות), עמודים נקיים מממצאים, ממצאים וחומרתם ושלמות הטקסט.',
    'המלצות עריכה — תיקוני ריווח ואיזון שהוכחו בעימוד חוזר (לפני/אחרי) וניתנים להחלה על המקור בלחיצה אחת («✔ החל עריכה במקור»).'
  ]));

  // ================= חלק ב׳ — לוח ההגדרות =================
  root.appendChild(h2('חלק ב׳ — מדריך לוח ההגדרות (לשונית «הגדרות»)'));
  root.appendChild(p('לוח ההגדרות מרוכז באקורדיון של 13 פאנלים. בראש הלוח:'));
  root.appendChild(ul([
    ['חיפוש חופשי — ', 'הקלידו שם הגדרה בעברית, מזהה או שם פקד; הפאנלים הרלוונטיים נפתחים אוטומטית.'],
    ['שמור תבנית / טען תבנית — ', 'שמירת כל עיצוב הספר לקובץ JSON וטעינתו בספרים אחרים או במחשב אחר.'],
    ['כפתור «↺» לצד כל הגדרה — ', 'איפוס אותה הגדרה לברירת המחדל בנפרד.'],
    ['לוח «גופנים מקומיים» — ', 'טעינת קובצי TTF מהמחשב או גרירה מגופני המערכת; הגופנים נשמרים בדפדפן בלבד ולעולם לא עולים לרשת. גופן שנטען מופיע בכל בוררי הגופנים, נמדד במדידת אמת ומוטמע בייצוא ה-PDF.']
  ]));

  const panelsGrid = el('div', 'wg-panels');
  const addPanel = (name, desc) => {
    const c = el('div', 'wg-card');
    c.appendChild(el('h4', null, name));
    const d = el('div');
    if (typeof desc === 'string') {
      d.appendChild(el('p', null, desc));
    } else {
      const u = doc.createElement('ul');
      for (const b of desc) u.appendChild(li(b));
      d.appendChild(u);
    }
    c.appendChild(d);
    panelsGrid.appendChild(c);
  };
  addPanel('1. ערכות נושא, שערים ורקעים', [
    'פרטי הספר: שם הספר, המחבר, כותרת משנה ושנה — מוצגים בשער ובכותרות העליונות.',
    'הפעלת שער ראשי, שער משנה ושער אחורי.',
    'רקעים ל-6 תפקידי עמוד (רגיל, פתיחת פרק, שער ראשי/משנה/אחורי, הערות סיום) — צבע או עיצוב מעוצב מהספרייה.',
    'מתג עורך תיבות שער בעכבר (עריכת התיבות בתצוגה).'
  ]);
  addPanel('2. ספריית העיצובים של המקור', 'בחירה מהירה מתוך עשרות שערים מעוצבים, מאות עיטורי כותרת וסוף פרק, מפרידים וערכות סגנון מוכנות (תלמוד / פרשנות / קונטרס) — כולם מהפרויקט המקורי של Imudify.');
  addPanel('3. ייבוא תוספים', 'הרחבות מסמך מותאמות: עמודים מיוחדים, סגנונות טקסט ותמונות — קובץ JSON שנטען ללוח ומוזרק למסמך.');
  addPanel('4. הערות שוליים וסיום', [
    'מצב תצוגה: שוליים / סיום / משולב.',
    'סגנון מספור ואיפוס המונה (לפי פרק או ספר).',
    'מספר טורים לפסת ההערות ופריסה רציפה או בלוקים.',
    'קו מפריד מעל ההערות והערות צד (כותרת 7).'
  ]);
  addPanel('5. איכות עימוד', 'מניעת אלמנות ויתומים, מניעת שורות שדון, איזון טורים ואיזון סוף פרק — ופרופילי איכות מוכנים.');
  addPanel('6. טיפוגרפיה וגוף הטקסט', 'גופן הגוף, גודל וגובה שורה, מילה ראשונה / מילת חלון, דיבור המתחיל, עיצוב סוגריים, יישור השורה האחרונה וכניסת פסקה.');
  addPanel('7. כותרות 0–7', 'עיצוב נפרד לכל רמת כותרת: גופן, גודל, צבע, יישור, מרווחים, «סימן» אוטומטי לפי מספר הפרק ופתיחת פרק בעמוד אי-זוגי.');
  addPanel('8. עיטורים וגרפיקה', 'עיטורים מעל ומתחת לכותרות, עיטורי סוף פרק, מפרידים ומסגרות — מהספרייה או כברירת מחדל.');
  addPanel('9. כותרות עליונות', 'כותרות לעמוד ימני, לעמוד שמאלי ולעמוד פתיחת פרק — תבניות אוטומטיות (שם הספר / הפרק) וקו מפריד.');
  addPanel('10. תוכן העניינים', 'הפעלת תוכן כללי ו/או מפורט, עומק רמות הכותרות, נקודות מובילות ומספור עמודים.');
  addPanel('11. רשת העמוד ומספור', 'גודל עמוד, מספר טורים ורוחב הרווח ביניהם, שוליים ושולי תפירה (כריכה), ופורמט ומיקום מספור העמודים — גימטריה / דף / ספרות.');
  addPanel('12. ייצוא (HTML/PDF/ZIP) ומדידה', 'כללי עמוד בייצוא HTML העצמאי (רקע, זום פתיחה וכריכה) והגדרות מדידה לייצוא.');
  addPanel('13. מתקדם/מנוע', 'זמן השהיה לעדכון קל, אופן החלת שינויים (ידני / חי), פתיחת הפאנלים כברירת מחדל, וסימני חיתוך ובליד לדפוס ב-PDF.');
  root.appendChild(panelsGrid);

  root.appendChild(el('p', 'wg-sub', 'שינויים קלים מופיעים מיד בתצוגה; שינויים כבדים ממתינים ללחיצה על «⚡ עדכן ועמד מחדש». המדריך נסגר אוטומטית כשמתחיל העימוד הראשון.'));

  return root;
}

module.exports = { buildWelcomeGuide };
