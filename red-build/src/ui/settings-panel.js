// src/ui/settings-panel.js — פאנל ההגדרות: פאנלים מהרישום (Z2; הספירה דינמית מ-PANELS), אקורדיון, חיפוש, איפוס, תבניות (REQ-UI-01/07)
'use strict';

/**
 * נבנה מ־bindings.generated.js בלבד (מקור יחיד — הרישום). DOM-agnostic:
 * מקבל doc דמוי־document (האותו חוזה כמו dom-renderer) ולכן נבדק גם ב־Node.
 *
 * **F-06 (כלל ברזל):** אף מאזין של בקרה לא קורא למנוע. שינוי ⇒ onSettingChanged
 * בלבד; המדיניות (קל/כבד) נקבעת ב־app-shell דרך retypeset-policy. סריקת
 * call-graph (callgraph-scan.js) אוכפת זאת סטטית.
 */

const { BINDINGS, PANELS } = require('./bindings.generated');

/** **S6.2:** בוררי העיצובים החיים (מיוזרשים ב-refreshValues — כך הבחירה
 * הפעילה אחרי אתחול/טעינת ערכה מוצגת בבוררים גם כשנבנו מוקדם יותר). */
let imudPickerSelects = []; // [{ pick, sel }]

/** גופני בסיס (לפני טעינת הקטלוג) — preserve-missing-value (IMUD port). */
const KNOWN_FONTS = ['Frank Ruhl Libre', 'David HB', 'David', 'Narkisim', 'Nachlieli', 'Alef', 'Rubin'];
let fontCatalogFamilies = null; // **03.11:** קטלוג 439 הפונטים של IMUD (ברגע שנטען)

/** בניית בקרה אחת לפי סוג ההגדרה. מחזיר את אלמנט הבקרה (בלי שורת התווית). */
function buildControl(doc, b, value, onChange) {
  let el;
  if (b.type === 'bool') {
    el = doc.createElement('input');
    el.setAttribute('type', 'checkbox');
    el.checked = !!value;
    el.addEventListener('change', () => onChange(el.checked));
  } else if (b.type === 'enum') {
    el = doc.createElement('select');
    for (const opt of (b.enum || [])) {
      const o = doc.createElement('option');
      o.setAttribute('value', String(opt));
      o.textContent = String(opt);
      el.appendChild(o);
    }
    el.value = String(value);
    el.addEventListener('change', () => onChange(el.value));
  } else if (b.type === 'number') {
    el = doc.createElement('input');
    el.setAttribute('type', 'number');
    if (b.min != null) el.setAttribute('min', String(b.min));
    if (b.max != null) el.setAttribute('max', String(b.max));
    if (b.step != null) el.setAttribute('step', String(b.step));
    el.value = String(value);
    el.addEventListener('change', () => {
      // **S6.0 (R8-M3):** שדה מרוקן = ביטול (לא 0! — Number('')===0 שלח
      // 0 למנוע ⇒ גופן-0 = ספר ריק "מוצלח"); ערכים מוצמדים לטווח
      // min/max של ההגדרה (בעבר -5 עבר כמו שהוא).
      if (el.value === '') { el.value = String(value); return; }
      let n = Number(el.value);
      if (!Number.isFinite(n)) { el.value = String(value); return; }
      if (b.min != null && n < b.min) { n = b.min; el.value = String(n); }
      if (b.max != null && n > b.max) { n = b.max; el.value = String(n); }
      onChange(n);
    });
  } else if (b.type === 'color') {
    el = doc.createElement('input');
    el.setAttribute('type', 'color');
    el.value = String(value || '#ffffff');
    el.addEventListener('change', () => onChange(el.value));
  } else if (b.type === 'font') {
    // font-picker preserve-missing-value (IMUD port): ערך שאינו ברשימה נשמר כאפשרות.
    // **03.11:** כשקטלוג IMUD נטען — 443 המשפחות המוטמעות בכל בוררי הגופנים.
    // **EXT-14 (05.11):** הקטלוג המורחב (1,315 משפחות המקור) מוצג אף הוא — עם
    // סימון ברור "(קטלוג — לא מוטמע)": בחירתו תדווח במפורש ותיפול לגופן מערכת.
    const raw = fontCatalogFamilies || KNOWN_FONTS;
    const entries = raw.map((f) => (typeof f === 'string' ? { value: f, label: f } : f));
    const values = entries.map((e) => e.value);
    el = doc.createElement('select');
    let opts = values.includes(value) ? entries : [{ value: String(value), label: String(value) }, ...entries];
    // **D-11 (D-119):** הגדרת גופן שברירת המחדל שלה ריקה = ירושה מכוונת. האפשרות
    // הריקה נשארת בבורר תמיד, כדי שאפשר יהיה לחזור לירושה גם אחרי בחירת גופן.
    if (b.def === '') {
      opts = opts.filter((e) => e.value !== '');
      opts.unshift({ value: '', label: '— ירושה (ריק) —' });
    }
    for (const e of opts) {
      const o = doc.createElement('option');
      o.setAttribute('value', e.value);
      o.textContent = e.label || e.value;
      el.appendChild(o);
    }
    el.value = String(value);
    el.addEventListener('change', () => onChange(el.value));
  } else { // string / asset / ornament
    el = doc.createElement('input');
    el.setAttribute('type', 'text');
    el.value = String(value != null ? value : '');
    el.addEventListener('change', () => onChange(el.value));
  }
  el.dataset.key = b.id;
  el.dataset.control = b.control; // מזהה הפקד — חוזה הרישום (three-layer)
  el.setAttribute('aria-label', b.labelHe);
  el.className = 'ctl';
  return el;
}

/**
 * בניית לשונית ההגדרות.
 * @param {object} opts - { getSettings, onSettingChanged(key,value), onResetField(key),
 *   onSaveTemplate(), onLoadTemplate(), onOpenBuilder(), onOpenImports() }
 */
function buildSettingsTab(doc, opts) {
  const getSettings = opts.getSettings;
  const root = doc.createElement('section');
  root.className = 'tab-panel';
  root.setAttribute('role', 'tabpanel');
  root.dataset.tab = 'settings';

  // ---- סרגל עליון: חיפוש + תבניות ----
  const bar = doc.createElement('div');
  bar.className = 'settings-bar';
  const search = doc.createElement('input');
  search.setAttribute('type', 'search');
  search.setAttribute('placeholder', 'חיפוש הגדרה לפי שם עברי, מזהה או פקד…');
  search.setAttribute('aria-label', 'חיפוש הגדרות');
  search.className = 'settings-search';
  const saveBtn = doc.createElement('button');
  saveBtn.type = 'button'; saveBtn.className = 'btn btn--ghost'; saveBtn.textContent = '💾 שמור תבנית';
  saveBtn.setAttribute('aria-label', 'שמור תבנית הגדרות');
  saveBtn.addEventListener('click', () => opts.onSaveTemplate && opts.onSaveTemplate());
  const loadBtn = doc.createElement('button');
  loadBtn.type = 'button'; loadBtn.className = 'btn btn--ghost'; loadBtn.textContent = '📂 טען תבנית';
  loadBtn.setAttribute('aria-label', 'טען תבנית הגדרות');
  loadBtn.addEventListener('click', () => opts.onLoadTemplate && opts.onLoadTemplate());
  bar.appendChild(search); bar.appendChild(saveBtn); bar.appendChild(loadBtn);
  root.appendChild(bar);

  // ---- **D-05 (U-9): גופנים מקומיים** — קובץ מהדיסק / גופני מערכת (queryLocalFonts),
  // שמירה ב-IndexedDB בלבד (לעולם לא לרשת), רישום דו-צדדי (מדידה D-119 + FontFace).
  if (opts.localFonts) {
    const lf = doc.createElement('details');
    lf.className = 'acc-panel local-fonts-panel';
    lf.setAttribute('dir', 'rtl');
    const lfHead = doc.createElement('summary');
    lfHead.className = 'acc-header';
    lfHead.textContent = '📁 גופנים מקומיים (דיסק / מערכת — נשמרים בדפדפן, לא עולים לרשת)';
    lf.appendChild(lfHead);
    const lfBody = doc.createElement('div');
    lfBody.className = 'acc-body local-fonts-body';

    // פעולות
    const actions = doc.createElement('div');
    actions.className = 'local-fonts-actions';
    const fileInput = doc.createElement('input');
    fileInput.setAttribute('type', 'file');
    fileInput.setAttribute('accept', '.ttf,.otf');
    fileInput.style.display = 'none';
    const fileBtn = doc.createElement('button');
    fileBtn.type = 'button'; fileBtn.className = 'btn btn--ghost';
    fileBtn.textContent = '📁 בחר קובץ גופן (TTF)…';
    fileBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files && fileInput.files[0];
      fileInput.value = '';
      if (f) { await opts.localFonts.addFromFile(f); renderList(); }
    });
    actions.appendChild(fileBtn); actions.appendChild(fileInput);

    // גופני מערכת — Local Font Access API (בהרשאת המשתמש)
    let systemFontData = new Map(); // family → FontData
    const sysBtn = doc.createElement('button');
    sysBtn.type = 'button'; sysBtn.className = 'btn btn--ghost';
    sysBtn.textContent = '🖥 גופני מערכת…';
    const sysSelect = doc.createElement('select');
    sysSelect.className = 'ctl';
    sysSelect.style.display = 'none';
    const sysAdd = doc.createElement('button');
    sysAdd.type = 'button'; sysAdd.className = 'btn btn--ghost';
    sysAdd.textContent = 'הוסף את הנבחר';
    sysAdd.style.display = 'none';
    sysBtn.addEventListener('click', async () => {
      sysBtn.disabled = true; sysBtn.textContent = '🖥 מאתר גופני מערכת…';
      const r = await opts.localFonts.querySystemFonts();
      sysBtn.disabled = false; sysBtn.textContent = '🖥 גופני מערכת…';
      if (!r || !r.ok) {
        const note = doc.createElement('div');
        note.className = 'field-note';
        note.textContent = (r && r.message) || 'איתור גופני המערכת נכשל.';
        lfBody.querySelector('.local-fonts-note').textContent = note.textContent;
        return;
      }
      systemFontData = new Map(r.fonts.map(fd => [fd.family, fd]));
      sysSelect.innerHTML = '';
      for (const fd of r.fonts) {
        const o = doc.createElement('option');
        o.setAttribute('value', fd.family);
        o.textContent = fd.family + (fd.style ? ' (' + fd.style + ')' : '');
        sysSelect.appendChild(o);
      }
      sysSelect.style.display = ''; sysAdd.style.display = '';
    });
    sysAdd.addEventListener('click', async () => {
      const fam = sysSelect.value;
      const fd = systemFontData.get(fam);
      if (fd) { await opts.localFonts.addSystemFont(fd); renderList(); }
    });
    if (opts.localFonts.canQuerySystem) {
      actions.appendChild(sysBtn); actions.appendChild(sysSelect); actions.appendChild(sysAdd);
    }

    // רשימת הגופנים המקומיים
    const listBox = doc.createElement('div');
    listBox.className = 'local-fonts-list';
    function renderList() {
      listBox.innerHTML = '';
      const items = opts.localFonts.list();
      if (!items.length) {
        listBox.appendChild(Object.assign(doc.createElement('div'), {
          className: 'field-note',
          textContent: 'אין גופנים מקומיים. גופן שייקלט יופיע בכל בוררי הגופנים (בסימון «מקומי»), יימדד במדידת אמת ויוטמע בייצוא ה-PDF.'
        }));
        return;
      }
      for (const it of items) {
        const row = doc.createElement('div');
        row.className = 'local-font-row';
        const name = doc.createElement('span');
        name.textContent = `${it.family}${it.subfamily ? ' ' + it.subfamily : ''} (${(it.sizeBytes / 1024).toFixed(0)} ק״ב, fsType ${it.fsType})`;
        const del = doc.createElement('button');
        del.type = 'button'; del.className = 'btn btn--icon';
        del.textContent = '✕';
        del.title = 'הסר את «' + it.family + '» מהרשימה המקומית';
        del.addEventListener('click', async () => { await opts.localFonts.remove(it.family); renderList(); });
        row.appendChild(name); row.appendChild(del);
        listBox.appendChild(row);
      }
    }
    renderList();

    const lfNote = doc.createElement('div');
    lfNote.className = 'field-note local-fonts-note';
    lfNote.textContent = 'הגופנים נשמרים ב-IndexedDB של הדפדפן בלבד, שורדים רענון, ולעולם לא נשלחים לרשת. פרויקט ZIP שומר הפניה בשם המשפחה בלבד (לא את הקובץ); ייצוא HTML עצמאי אינו מטמיע גופן מקומי (מגבלה מתועדת).';
    lfBody.appendChild(actions);
    lfBody.appendChild(listBox);
    lfBody.appendChild(lfNote);
    lf.appendChild(lfBody);
    root.appendChild(lf);
  }

  // ---- אקורדיון הפאנלים (מ-PANELS; לא מספר קבוע — S0) ----
  const accordion = doc.createElement('div');
  accordion.className = 'accordion';
  const fieldRows = []; // לסינון חיפוש: {row, label, id, control, panelBody, header}
  let panelForm = 'accordion'; // **D-185:** accordion | tabs | window (מוגדר ממנהל המראה)
  const panelSections = []; // סדר המדורים לניווט הכרטיסיות ולפתיחה הבלעדית (D-185)

  const byPanel = new Map();
  for (const b of BINDINGS) {
    if (!byPanel.has(b.panel)) byPanel.set(b.panel, []);
    byPanel.get(b.panel).push(b);
  }

  for (const p of PANELS) {
    const section = doc.createElement('div');
    section.className = 'acc-panel';
    section.dataset.panelKey = p.key;

    const header = doc.createElement('button');
    header.type = 'button';
    header.className = 'acc-header';
    header.setAttribute('aria-expanded', 'false');
    const items = p.kind === 'settings' ? (byPanel.get(p.label) || []) : [];
    const title = doc.createElement('span');
    title.className = 'acc-title';
    title.textContent = `${p.label}${items.length ? ` (${items.length})` : ''}`;
    const chev = doc.createElement('span');
    chev.className = 'acc-chevron'; chev.textContent = '▾';
    header.appendChild(title); header.appendChild(chev);

    const body = doc.createElement('div');
    body.className = 'acc-body';
    body.setAttribute('role', 'group');
    body.setAttribute('aria-label', p.label);

    if (p.kind === 'action') {
      // פאנלי־פעולה (Z2): בורר עיצובים (BUILDER) / ייבוא תוספים (IMPORTS)
      // **03.11 (EXT-14):** הבורר פונקציונלי — עיצובי שערים ועיטורים מספריית IMUD
      // + כפתור ברירות המחדל המקוריות (default_settings.json מלא 264 מפתחות).
      const info = doc.createElement('p');
      info.className = 'action-info';
      info.textContent = p.key === 'BUILDER'
        ? 'ספריית הפרויקט המקורי: 32 שערים ראשיים, 27 משנה, 27 אחוריים, 302 עיטורי למעלה-למטה, 302 עיטורי צד, 323 מפרידים וערכות סגנון (תלמוד/פרשנות/קונטרס). הגופנים (427 משפחות מוטמעות) נגישים בבוררי הגופנים בפאנלים "טיפוגרפיה" ו"כותרות 0–7". הבחירה נשמרת כהפניית imud: ומופעלת בעימוד.'
        : 'ייבוא תוספים — עמודים מותאמים, סגנונות טקסט ותמונות (JSON). מנוע ההרחבות המלא נבנה ב־S11; הכניסה נעולה בהתאם.';
      body.appendChild(info);
      if (p.key === 'BUILDER' && opts.imudLibrary) {
        body.appendChild(buildImudPicker(doc, opts));
      } else {
        const act = doc.createElement('button');
        act.type = 'button'; act.className = 'btn';
        act.textContent = p.key === 'BUILDER' ? '🛠 פתח את הבונה' : '📦 פתח את הייבוא';
        act.disabled = p.key === 'IMPORTS' || p.key === 'BUILDER'; // בורר IMUD חי לעיל; ייבוא — מוזרק חיצונית
        act.setAttribute('aria-label', p.label);
        act.addEventListener('click', () => {
          if (p.key === 'BUILDER' && opts.onOpenBuilder) opts.onOpenBuilder();
          if (p.key === 'IMPORTS' && opts.onOpenImports) opts.onOpenImports();
        });
        body.appendChild(act);
      }
    } else {
      for (const b of items) {
        const settings = getSettings();
        const value = settings[b.id];
        const row = doc.createElement('div');
        row.className = 'field-row';
        row.dataset.key = b.id;
        const lbl = doc.createElement('label');
        lbl.className = 'field-label';
        lbl.textContent = b.labelHe;
        lbl.setAttribute('for', `ctl-${b.control}`);
        const ctl = buildControl(doc, b, value, (v) => opts.onSettingChanged(b.id, v));
        ctl.setAttribute('id', `ctl-${b.control}`);
        const reset = doc.createElement('button');
        reset.type = 'button';
        reset.className = 'btn btn--icon field-reset';
        reset.textContent = '↺';
        reset.title = `אפס לברירת המחדל (${b.def})`;
        reset.setAttribute('aria-label', `אפס ${b.labelHe} לברירת המחדל`);
        reset.addEventListener('click', () => opts.onResetField && opts.onResetField(b.id));
        row.appendChild(lbl); row.appendChild(ctl); row.appendChild(reset);
        if (b.note) {
          const note = doc.createElement('div');
          note.className = 'field-note';
          note.textContent = b.note;
          row.appendChild(note);
        }
        body.appendChild(row);
        fieldRows.push({ row, label: b.labelHe, id: b.id, control: b.control, body, header, section });
      }
    }

    header.addEventListener('click', () => {
      // **D-185 (panelForm="tabs"):** מצב כרטיסיות — פתיחה בלעדית: לחיצה על
      // כותרת מדור פותחת אותו וסוגרת את השאר (כותרות המדורים עצמן נשארות
      // גלויות תמיד — שום פאנל לא מוסתר; אין שינוי בחוזה החיפוש/בפקדים).
      if (panelForm === 'tabs') { openPanelExclusive(section); return; }
      const open = section.classList.toggle('open');
      header.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    section.appendChild(header);
    section.appendChild(body);
    accordion.appendChild(section);
    panelSections.push(section);
  }
  root.appendChild(accordion);

  // ---- **D-185 (panelForm):** סרגל כרטיסיות ניווט מהיר למדורי ההגדרות ----
  // נבנה תמיד (מוצג ב-CSS רק במצב data-ui-panel-form="tabs"); לחיצה פותחת
  // את המדור המבוקש בלעדי. אין כאן role=tablist — הלשוניות הראשיות של
  // האפליקציה כבר משתמשות בתפקיד הזה; זהו סרגל ניווט פנימי (toolbar).
  const tabsStrip = doc.createElement('nav');
  tabsStrip.className = 'settings-tabs';
  tabsStrip.setAttribute('aria-label', 'מדורי ההגדרות — ניווט מהיר');
  const tabStripBtns = new Map();
  for (const p of PANELS) {
    const tb = doc.createElement('button');
    tb.type = 'button';
    tb.className = 'settings-tab';
    tb.textContent = p.label;
    tb.setAttribute('aria-pressed', 'false');
    tb.addEventListener('click', () => {
      const sec = panelSections.find((s) => s.dataset.panelKey === p.key);
      if (sec) openPanelExclusive(sec, true);
    });
    tabsStrip.appendChild(tb);
    tabStripBtns.set(p.key, tb);
  }
  root.insertBefore(tabsStrip, accordion);

  /** פתיחת מדור אחד בלעדית + סנכרון סרגל הכרטיסיות (D-185). */
  function openPanelExclusive(target, scrollIntoView) {
    for (const sec of panelSections) {
      const on = sec === target;
      sec.classList.toggle('open', on);
      const h = sec.querySelector('.acc-header');
      if (h) h.setAttribute('aria-expanded', on ? 'true' : 'false');
    }
    for (const [key, tb] of tabStripBtns) {
      const on = target && target.dataset.panelKey === key;
      tb.classList.toggle('active', on);
      tb.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (scrollIntoView && target && typeof target.scrollIntoView === 'function') {
      try { target.scrollIntoView({ block: 'start' }); } catch (e) { /* Node shim */ }
    }
  }

  /** **D-185:** החלפת צורת הלוח ממנהל המראה (accordion | tabs | window). */
  function setPanelForm(mode) {
    const prev = panelForm;
    panelForm = (mode === 'tabs' || mode === 'window') ? mode : 'accordion';
    if (panelForm === 'tabs' && prev !== 'tabs') {
      // כניסה למצב כרטיסיות: פותחים את המדור הראשון כדי שהמצב ייראה מיידי
      const firstOpen = panelSections.find((s) => s.classList.contains('open')) || panelSections[0];
      if (firstOpen) openPanelExclusive(firstOpen);
    } else if (panelForm !== 'tabs' && prev === 'tabs') {
      // יציאה ממצב כרטיסיות: מנקים את הסימון בסרגל; מצב המדורים נשאר כפי שהוא
      for (const tb of tabStripBtns.values()) {
        tb.classList.remove('active');
        tb.setAttribute('aria-pressed', 'false');
      }
    }
  }

  let panelsDefaultLast = null;
  function applyPanelsDefault() {
    const v = String(getSettings()['ui-panels-default'] || 'collapsed');
    if (v === panelsDefaultLast) return; // לא השתנה — לא נוגעים במצב הידני של המשתמש
    panelsDefaultLast = v;
    const open = v === 'open';
    for (const sec of accordion.querySelectorAll('.acc-panel')) {
      sec.classList.toggle('open', open);
      const h = sec.querySelector('.acc-header');
      if (h) h.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  }

  // **D-10 / X-19:** מצב הפאנלים בעלייה — collapsed (ברירת המחדל, כמו היום:
  // .acc-body{display:none}) או open. מופעל בעלייה וכשהערך משתנה בלבד —
  // ריענון שגרת שינוי הגדרה אינו סוגר פאנלים שהמשתמש פתח בעצמו.
  applyPanelsDefault();

  // ---- חיפוש: לפי תווית עברית / מזהה / פקד; פותח את הפאנלים הרלוונטיים ----
  let searchHits = 0;
  search.addEventListener('input', () => {
    const q = (search.value || '').trim().toLowerCase();
    searchHits = 0;
    const openedPanels = new Set();
    for (const fr of fieldRows) {
      const hit = !q || fr.label.toLowerCase().includes(q) || fr.id.toLowerCase().includes(q) || fr.control.toLowerCase().includes(q);
      fr.row.classList.toggle('hidden', !hit);
      if (hit && q) { searchHits++; openedPanels.add(fr.section); }
    }
    // פתיחת פאנלים עם תוצאות (כשמחפשים); סגירה כשהחיפוש מתרוקן
    for (const sec of Array.from(accordion.children)) {
      const isHit = openedPanels.has(sec);
      if (q) {
        sec.classList.toggle('open', isHit);
        const h = sec.children[0];
        if (h && h.setAttribute) h.setAttribute('aria-expanded', isHit ? 'true' : 'false');
        sec.classList.toggle('dimmed', !isHit);
      } else {
        sec.classList.remove('dimmed');
      }
    }
  });

  /** ריענון ערכי הבקרות אחרי שינוי חיצוני (טעינת תבנית/איפוס). */
  function refreshValues() {
    const settings = getSettings();
    applyPanelsDefault(); // **D-10 / X-19:** ערך חדש (למשל שוחזר מהסשן) — יושם פעם אחת
    for (const fr of fieldRows) {
      const ctl = fr.row.querySelector('.ctl');
      if (!ctl) continue;
      const b = BINDINGS.find(x => x.id === fr.id);
      const v = settings[fr.id];
      if (b.type === 'bool') ctl.checked = !!v;
      else ctl.value = String(v != null ? v : '');
    }
    // **S6.2:** סנכרון בוררי העיצובים — ההפניה הפעילה (imud:<collection>:<id>)
    // מוצגת בבורר המתאים; מזהה לא מוכר (למשל "" = ללא) מחזיר "— ללא —".
    for (const { pick, sel } of imudPickerSelects) {
      const ref = String(settings[pick.setting] || '');
      const id = ref.startsWith(`imud:${pick.collection}:`) ? ref.split(':')[2] : '';
      const known = Array.from(sel.options).some((o) => o.getAttribute('value') === id);
      sel.value = known ? id : '';
    }
  }

  /** **03.11 (EXT-14):** עדכון קטלוג הפונטים (439 משפחות IMUD) — בוררי הגופנים
   * נבנים מחדש עם הקטלוג המלא, בשימור הערך הנוכחי. */
  function refreshFontCatalog(families) {
    if (!Array.isArray(families) || !families.length) return;
    fontCatalogFamilies = families.slice();
    const settings = getSettings();
    for (const fr of fieldRows) {
      const b = BINDINGS.find(x => x.id === fr.id);
      if (!b || b.type !== 'font') continue;
      const old = fr.row.querySelector('.ctl');
      if (!old) continue;
      const fresh = buildControl(doc, b, settings[fr.id], (v) => opts.onSettingChanged(b.id, v));
      fresh.setAttribute('id', `ctl-${b.control}`);
      old.parentNode.replaceChild(fresh, old);
    }
  }

  root.appendChild(Object.assign(doc.createElement('div'), { className: 'settings-count', textContent: `${BINDINGS.length} הגדרות ב־${PANELS.length} פאנלים` }));

  // ---- **T8.3 (30.11 — AC-U4):** פאנל מגבלות ידועות — מוצג בממשק לפני כל
  // השמטה/נפילה (מסמך המטרה §8: מגבלה מותרת רק אם מוצגת ומתועדת). מקור
  // הרשימה: ISSUE_REGISTRY (שורות מגבלה מתועדות) — עדכון הרשימה מחייב עדכון
  // הרישום באותו קומיט (כלל הגבולות §0).
  const lim = doc.createElement('details');
  lim.className = 'acc-panel limitations-panel';
  lim.setAttribute('dir', 'rtl');
  const limHead = doc.createElement('summary');
  limHead.className = 'acc-header';
  limHead.textContent = 'ℹ מגבלות ידועות (מוצהרות — שום דבר לא נופל בשקט)';
  lim.appendChild(limHead);
  const limBody = doc.createElement('div');
  limBody.className = 'acc-body limitations-list';
  const LIMITATIONS = [
    ['גופני CFF/OTF (sfnt OTTO)', 'המדידה והעיצוב (shaping) עובדים; ציור הקווים בתצוגה/HTML והטמעה ב-PDF אינם נתמכים — נפילה מאובחנת גלויה (לא ציור שקוי).'],
    ['גופני WOFF2', 'תצוגה בלבד (FontFace של הדפדפן); המדידה נופלת בשקיפות לטבלה המכוילת.'],
    ['גופנים מקומיים בפרויקט/ב-HTML (D-05)', 'גופן מקומי (TTF, fsType מתיר) נמדד ומוטמע ב-PDF; אך פרויקט ZIP שומר הפניה בשם המשפחה בלבד (לא את הקובץ), וייצוא HTML עצמאי אינו מטמיע אותו. גופן מוגבל (fsType) נדחה בקליטה בהודעה גלויה.'],
    ['סמן הערה ככתב-עילי + סוג/גודל מספר', 'לא מומש בגרסה זו (מספור ההערות נפרד נתמך במלואו — D-02).'],
    ['גרירת תיבות שער בעכבר', 'לא מומשה בגרסה זו; הגיאומטריה נקבעת מערכת הנושא/ההגדרות.'],
    ['תצוגה דו-עמודית (spread)', 'לא מומשה בגרסה זו; התצוגה חד-עמודית עם התאמה לרוחב (A4 מדויק).'],
    ['גלישה דו-צדדית (.bNN) חוצת עמודים', 'שורות ה-band שומרות את תיבותיהן גם בהמשך עמוד; דחיקת ה-band השלם לעמוד הבא — עתידית.'],
    ['תו שאף גופן רשום אינו מכסה', 'מוצג כטקסט גלוי בתצוגה/HTML + ממצא בדוח; בנתיב הטקסט של ה-PDF התו מושמט (מתועד עם ממצא — לא בשקט).'],
    ['תמונות בהערות-צד/סיום', 'מחוץ לתחולת D-107ג — סמן התמונה נשאר טקסט; הערות שוליים תחתונות נתמכות.'],
    ['SVG כתמונת מסמך', 'רקעי SVG של העמוד נתמכים (דרך רסטר); קובץ SVG כתמונה inline אינו נתמך.'],
    ['תמונות DOCX חריגות', 'EMF/תמונות חיצוניות/הערות-וורד — אזהרה מפורשת לפני ההשמטה (לעולם לא השמטה שקטה).']
  ];
  for (const [title, body] of LIMITATIONS) {
    const row = doc.createElement('div');
    row.className = 'limitation-row';
    const t = doc.createElement('strong');
    t.textContent = title + ' — ';
    row.appendChild(t);
    row.appendChild(doc.createTextNode(body));
    limBody.appendChild(row);
  }
  lim.appendChild(limBody);
  root.appendChild(lim);

  return { root, refreshValues, refreshFontCatalog, searchInput: search, getSearchHits: () => searchHits, setPanelForm };
}

/** **03.11 (EXT-14):** בורר עיצובי IMUD — שערים/עיטורים/מפרידים + ברירות המקור.
 * בחירה ⇒ רישום העיצוב בשני הצדדים (UI+Worker) ואז onSettingChanged עם ההפניה
 * המלאה. הפעלת מצב תמונה לעיטורים אוטומטית (h2-orn-*=image). */
function buildImudPicker(doc, opts) {
  const wrap = doc.createElement('div');
  wrap.className = 'imud-picker';
  const note = doc.createElement('div');
  note.className = 'action-info';
  note.textContent = 'טוען את רשימות העיצוב מהספרייה המוטמעת…';
  wrap.appendChild(note);

  const PICKS = [
    { label: 'שער ראשי', collection: 'shaar-main', setting: 'imud-shaar-main' },
    { label: 'שער משנה', collection: 'shaar-sub', setting: 'imud-shaar-sub' },
    { label: 'שער אחורי', collection: 'shaar-back', setting: 'imud-shaar-back' },
    { label: 'עיטור עליון (H2)', collection: 'orn-ud', setting: 'imud-orn-top', imageMode: 'h2-orn-top' },
    { label: 'עיטור תחתון (H2)', collection: 'orn-ud', setting: 'imud-orn-bottom', imageMode: 'h2-orn-bottom' },
    { label: 'עיטור צדדי', collection: 'orn-lr', setting: 'imud-orn-side' },
    { label: 'עיטור סיום פרק', collection: 'orn-ud', setting: 'imud-chapter-end', imageMode: 'chapter-end-ornament' },
    { label: 'מפריד מעוצב', collection: 'divider', setting: 'imud-divider' }
  ];

  const selects = [];
  imudPickerSelects = selects; // **S6.2:** חשיפה ל-refreshValues (אותו מערך — פריטים מתווספים בהמשך)
  for (const pick of PICKS) {
    const row = doc.createElement('div');
    row.className = 'field-row';
    const lbl = doc.createElement('label');
    lbl.className = 'field-label';
    lbl.textContent = pick.label;
    const sel = doc.createElement('select');
    sel.className = 'ctl';
    sel.setAttribute('aria-label', pick.label);
    sel.appendChild(Object.assign(doc.createElement('option'), { textContent: '— ללא —', value: '' }));
    sel.addEventListener('change', async () => {
      const id = sel.value;
      if (!id) { opts.onSettingChanged(pick.setting, ''); return; }
      try {
        const ref = await opts.imudLibrary.ensureDesign(pick.collection, id);
        if (!ref) throw new Error('העיצוב לא נמצא בספרייה');
        if (pick.imageMode) opts.onSettingChanged(pick.imageMode, 'image');
        opts.onSettingChanged(pick.setting, ref);
      } catch (e) {
        sel.value = '';
        if (opts.onNotice) opts.onNotice('בחירת העיצוב נכשלה: ' + (e && e.message ? e.message : e));
      }
    });
    row.appendChild(lbl); row.appendChild(sel);
    wrap.appendChild(row);
    selects.push({ pick, sel });
  }

  // בורר סגנון-ספר מהמקור (setting_sets/) — **EXT-14:** תלמוד/פרשנות/קונטרס,
  // תצורות מלאות (249 מפתחות) שהמקור החליף ביניהן דרך הדרופדאון style-set-select.
  // אותה טבלת disposition כמו ברירות המחדל — אין מסלול מיוחד; ההחלפה מעמדת
  // את ההגדרות וטוענת את הגופנים שהערכה דורשת (onApplyLegacyDefaults — נתיב יחיד).
  const setsWrap = doc.createElement('div');
  setsWrap.className = 'row';
  const setsLbl = doc.createElement('label');
  setsLbl.textContent = 'סגנון ספר (מהמקור):';
  setsWrap.appendChild(setsLbl);
  const setsSel = doc.createElement('select');
  setsSel.className = 'ctl';
  setsSel.setAttribute('aria-label', 'בחירת ערכת סגנון ספר מהמקור');
  setsSel.appendChild(Object.assign(doc.createElement('option'), { textContent: '— ברירת המחדל המלאה —', value: '' }));
  setsSel.addEventListener('change', async () => {
    const name = setsSel.value;
    if (!name) return; // ברירת המחדל המלאה — דרך הכפתור הייעודי למעלה
    try {
      const { settings, report } = await opts.imudLibrary.loadSettingSet(name);
      // **F-07:** ההחלה עשויה להיבטל באישור (הגדרות של המשתמש שיוחלפו) — ההודעה רק אם הוחלה
      const r = opts.onApplyLegacyDefaults ? await opts.onApplyLegacyDefaults(settings) : null;
      if (r && r.applied === false) { setsSel.value = ''; return; }
      if (opts.onNotice) opts.onNotice(`ערכת «${name}» הוחלה — ${report.mapped} הגדרות מופו, ${report.uiState} ערכי UI נשמרו.`);
    } catch (e) {
      setsSel.value = '';
      if (opts.onNotice) opts.onNotice('טעינת הערכה נכשלה: ' + (e && e.message ? e.message : e));
    }
  });
  setsWrap.appendChild(setsSel);
  wrap.appendChild(setsWrap);

  // כפתור ברירות המחדל המקוריות — ייבוא 264 המפתחות דרך טבלת ה-disposition
  const defaultsBtn = doc.createElement('button');
  defaultsBtn.type = 'button'; defaultsBtn.className = 'btn';
  defaultsBtn.textContent = '📖 החל ברירות מחדל מקוריות (IMUD)';
  defaultsBtn.setAttribute('aria-label', 'החלת ברירות המחדל של הפרויקט המקורי');
  defaultsBtn.addEventListener('click', async () => {
    try {
      const { settings, report } = await opts.imudLibrary.loadLegacyDefaults();
      const r = opts.onApplyLegacyDefaults ? await opts.onApplyLegacyDefaults(settings) : null; // **F-07**
      if (r && r.applied === false) return;
      if (opts.onNotice) opts.onNotice(`ברירות המקור הוחלו — ${report.mapped} הגדרות מופו, ${report.merged} אוחדו, ${report.removed} במעקב מתועד.`);
    } catch (e) {
      if (opts.onNotice) opts.onNotice('טעינת ברירות המקור נכשלה: ' + (e && e.message ? e.message : e));
    }
  });
  wrap.appendChild(defaultsBtn);

  // טעינת רשימות העיצובים (עצלה — לפי אוסף) + אוכלוס ערכות הסגנון
  // **S6.2:** גם סינכרון הערך הנוכחי מההגדרות — אחרי האתחול (ערכת הנושא
  // של המקור נטענת אוטומטית) הבוררים מציגים את העיצוב הפעיל במקום "— ללא —"
  // (בלי זה המשתמש רואה בורר ריק וסבור שאין אפשרות לבחור עיצובים).
  (async () => {
    try {
      const settingsNow = opts.getSettings ? opts.getSettings() : {};
      // ערכות סגנון-ספר (setting_sets) — אוכלוס הבורר
      try {
        for (const name of opts.imudLibrary.listSettingSets()) {
          setsSel.appendChild(Object.assign(doc.createElement('option'), { textContent: name, value: name }));
        }
      } catch (e) { /* אין ספריית ערכות — הבורר נשאר עם ברירת המחדל */ }
      const byCollection = new Map();
      for (const { pick, sel } of selects) {
        if (!byCollection.has(pick.collection)) {
          byCollection.set(pick.collection, await opts.imudLibrary.listDesigns(pick.collection));
        }
        const items = byCollection.get(pick.collection);
        for (const it of items) {
          const o = doc.createElement('option');
          o.setAttribute('value', it.id);
          o.textContent = `${it.name} (${it.id})`;
          sel.appendChild(o);
        }
        // **S6.2:** הצגת הערך הפעיל — ההגדרה מחזיקה הפניה מלאה imud:<collection>:<id>
        const activeRef = String(settingsNow[pick.setting] || '');
        const activeId = activeRef.startsWith(`imud:${pick.collection}:`) ? activeRef.split(':')[2] : '';
        if (activeId && items.some((it) => it.id === activeId)) sel.value = activeId;
      }
      note.textContent = `${selects.length} בוררי עיצוב מהספרייה המוטמעת.`;
    } catch (e) {
      note.textContent = 'ספריית העיצובים לא נטענה: ' + (e && e.message ? e.message : e);
    }
  })();

  return wrap;
}

module.exports = { buildSettingsTab, BINDINGS, PANELS };
