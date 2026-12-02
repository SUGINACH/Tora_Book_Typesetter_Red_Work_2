// src/ui/browser-entry.js — כניסת הדפדפן (מרוכז ל־ui/app.bundle.js ע"י הבונה)
'use strict';

/**
 * מריץ את createApp עם Worker אמיתי (engine-worker.bundle.js) ומחבר את
 * יכולות הדפדפן בלבד: קובץ־פתוח לייבוא TXT/תבנית, הורדות Blob, מצב גופנים.
 * המנוע עצמו לא נטען כאן — רק ב־Worker (בלי לחסום את ה־UI — REQ-UI-03).
 */

const { createApp } = require('./app-shell');
const { workerTransport } = require('./worker-client');
const { WorkerEngineClient } = require('./worker-client');
const { createImudLibrary } = require('./imud-library');
const { createSettingsPersistence } = require('./settings-persistence'); // **S6.1 (פער 2):** SRS §17.1
const { BASE_CSS } = require('../engine/output/html-export');
const { getDefaultSettings } = require('../engine/core/settings-registry'); // **C-09 / D-131:** ערכת השערים בעלייה
// **תוסף אוצריא (2026-12-02):** זיהוי המארח (window.Otzaria) והגשר — RPC,
// אירועים, אחסון, דיאלוגים, ספרייה ותפריט קליק-ימני. מחוץ לאוצריא — null
// וכל ההתנהגות זהה לחלוטין לקודם.
const { isOtzariaHost, createOtzariaBridge } = require('./otzaria-bridge');

// הפניות מודול לשיתוף בין ההורדות המודוליות לבין הגשר/האפליקציה שנוצרים ב-boot.
let otzariaRef = null;
let appRef = null;

/** **03.11(ג) תיקון קטסטרופת התצוגה:** הזרקת BASE_CSS — מקור הכללים של העמודים
 * (טורים/שורות/פסים/עיטורים/שערים) המשמש את הייצוא העצמאי — גם לתצוגה החיה.
 * בעבר התצוגה הסתמכה על styles.css שהכיל רק חלק מהכללים: בלי .column{position:absolute}
 * הטורים התמסדרו כבלוקים בזרימה (RTL) — הטקסט נדחק לימין ושכבות חפפו.
 * כללי הגלובל (html,body,.book) של המסמך העצמאי מוסרים — הם שייכים לקובץ המיוצא בלבד. */
function injectPageBaseCss() {
  const scoped = BASE_CSS
    .replace(/^html,body\{[^}]*\}\s*/m, '')
    .replace(/^\.book\{[^}]*\}\s*/m, '');
  const st = document.createElement('style');
  st.textContent = scoped;
  document.head.appendChild(st);
}

function downloadJson(name, json) {
  return downloadText(name, json, 'application/json');
}

/** הורדת פלט בינארי (PDF/ZIP) מהייצוא ב-Worker.
 * **תוסף אוצריא:** שמירה דרך הגשר — דיאלוג שמירה ילידי (showSaveFilePicker)
 * או הורדת ה-WebView; מחוץ לאוצריא — הורדת Blob כמו קודם בדיוק. */
async function downloadBytes(name, bytes, mime) {
  if (otzariaRef) {
    const r = await otzariaRef.saveFile(name, bytes, mime);
    if (!r.ok && !r.cancelled) reportSaveFailure(name, r);
    return;
  }
  const blob = new Blob([bytes], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/** דיווח שגיאת שמירה — הודעה בסטטוס + דיאלוג המארח (בלי לקרוס). */
function reportSaveFailure(name, r) {
  const msg = 'שמירת הקובץ נכשלה' + (name ? ` («${name}»)` : '') + (r && r.error && r.error.message ? `: ${r.error.message}` : '');
  try { if (appRef && appRef.status && appRef.status.setNotice) appRef.status.setNotice(msg); } catch (e) { /* best-effort */ }
  try { if (otzariaRef) otzariaRef.showError(msg); } catch (e) { /* best-effort */ }
}

function pickFile(accept, cb) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = accept;
  inp.addEventListener('change', () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => cb(String(r.result));
    r.readAsText(f, 'utf-8');
  });
  inp.click();
}

/** קובץ בינארי (DOCX) — קריאה כ־ArrayBuffer → Uint8Array (S11). */
function pickBinaryFile(accept, cb) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = accept;
  inp.addEventListener('change', () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => cb(new Uint8Array(r.result), f.name);
    r.readAsArrayBuffer(f);
  });
  inp.click();
}

// **ענף preview לצורך parity (engine/legacy-parity-preview-20261119):**
// הענף מריץ את המנוע המאוחד בנתיב הַחַן של הַאַפַּלִיקָצִיה בלבד — אותן הגדרות מיובאות (IMUD),
// אותם גופנים, אותן תבניות הערכה 40 — אך במנוע המאוחד. זהו צד הַהַשְוואה של המיילסטון — לא cutover.
// בַּאַתְרורִית: האתר הציבורי ממשיך לעבוד עם המנוע המורשת; הענף הזה אינו מוזג לאחר שערי parity יוכחו.
const BRANCH_ENGINE_PROFILE = 'unified';

/** מידע בריאה עבור צ'יפ הפרופיל: build-info.json נכתב על ידי הַוּוַרְקְפְלוֹ (commit SHA + חותמת זמן). נתיב יחסי — עובד גם מתוך subpath של Pages. */
async function fetchBuildInfo() {
  try {
    const r = await fetch('build-info.json');
    if (!r.ok) return null;
    const j = await r.json();
    return (j && typeof j === 'object') ? j : null;
  } catch (e) { return null; }
}

function boot() {
  const mount = document.getElementById('app');
  if (!mount) return;
  injectPageBaseCss();
  // **תוסף אוצריא:** זיהוי המארח ויצירת הגשר — אך ורק כש-window.Otzaria קיים
  // עם החוזה המלא (call+on). מחוץ לאוצריא — null: האתר הרגיל, בלי שינוי.
  const otzaria = isOtzariaHost() ? createOtzariaBridge(document) : null;
  otzariaRef = otzaria;
  const ASSET_VERSION = '2026-12-02-d20'; // cache-busting: מנע גרסה מיושנת מהמטמון אחרי פריסה
  // **S5.2:** התעבורה מקבלת מפעל () => new Worker(url) במקום מופע קיים —
  // cancel/קריסה (terminate) נטרלו בעבר את המנוע לצמיתות; עכשיו הפוסט הבא
  // בונה מופע חדש מאותו URL (כולל ?v=). בלי זה כל בקשה אחרי ביטול הוחברה
  // ל-Worker מת והאפליקציה נתקעה ב"מנוע: עמל…".
  const engine = new WorkerEngineClient(workerTransport(() => new Worker(`engine-worker.bundle.js?v=${ASSET_VERSION}`)));
  const imud = createImudLibrary(engine);
  // **S6.1 (פער 2 — SRS §17.1):** השתמרות הגדרות ב-localStorage — מוגש רק כשיש
  // אחסון אמיתי (בדפדפן). בסביבות בלי אחסון המנגנון כבוי לגמרי (null).
  // **תוסף אוצריא:** עטיפה כפולה — כל שמירה נכתבת גם לאחסון התוסף
  // (storage.set תחת 'imudify.settingsDiff'); השחזור ב-boot של אוצריה (להלן)
  // רק כשאין פרויקט פתוח (BOOT-RACE-01) ואין ערך מקומי.
  const basePersistence = (typeof window !== 'undefined' && window.localStorage)
    ? createSettingsPersistence(window.localStorage)
    : null;
  const settingsPersistence = otzaria
    ? {
        save(diff) {
          const res = basePersistence ? basePersistence.save(diff) : { ok: true, keys: Object.keys(diff || {}).length };
          otzaria.storageSet('imudify.settingsDiff', diff).catch(() => { /* אחסון התוסף חסום — המקומי נשמר */ });
          return res;
        },
        load() { return basePersistence ? basePersistence.load() : null; },
        clear() {
          const r = basePersistence ? basePersistence.clear() : false;
          otzaria.storageRemove('imudify.settingsDiff').catch(() => {});
          return r;
        },
        lastWriteError: basePersistence ? basePersistence.lastWriteError.bind(basePersistence) : null
      }
    : basePersistence;
  const buildInfoPromise = fetchBuildInfo();
  // **D-05 (השלמת השער — תצוגה = PDF):** גישה מאוחרת למנהל הגופנים המקומיים
  // (נקשר אחרי יצירת האפליקציה — המנהל חוזר ב-API שלה). דרוש לייצוא PDF:
  // גופן גוף מקומי חייב להיות מוטמע בבתים שלו ולא ליפול לברירת המחדל.
  let localFontsApi = null;
  const app = createApp(document, {
    engineClient: engine,
    engineVersion: ASSET_VERSION,
    // **תוסף אוצריא:** בתוסף אין פרופיל ענף (צ'יפ הפיתוח מוסתר); מחוץ לאוצריא —
    // unified בנתיב החן כמו קודם.
    branchEngineProfile: otzaria ? null : BRANCH_ENGINE_PROFILE,
    branchBuildInfoPromise: buildInfoPromise, // **S1-ה/U-2:** מזהה גרסת הנכסים (שתי החבילות נבנות יחד) — מוצג במידע הריצה
    settingsPersistence, // **S6.1 (פער 2):** השתמרות הגדרות (SRS §17.1)
    // **F-07 (AC-X8):** אישור לפני החלפת ערכה שתדרוס הגדרות שהמשתמש שינה בעצמו.
    // **תוסף אוצריא:** דיאלוג ילידי של המארח (ui.showConfirm) עם נפילה ל-window.confirm.
    confirmAction: otzaria
      ? (msg) => otzaria.confirm('אישור החלפת הגדרות', msg)
      : (msg) => (typeof window !== 'undefined' && typeof window.confirm === 'function') ? window.confirm(msg) : true,
    // **תוסף אוצריא:** מצב התוסף ל-app-shell (הסרת כלי פיתוח, מדריך פתיחה, ייבוא)
    // + הגשר עצמו + הורדת דוח הבדיקה דרך שמירת הגשר + מתאם אחסון המראה.
    pluginMode: !!otzaria,
    otzariaBridge: otzaria,
    onDownloadReportHtml: otzaria ? (name, html) => downloadText(name, html, 'text/html;charset=utf-8') : null,
    appearanceStorageAdapter: otzaria
      ? { save: (cfg) => { otzaria.storageSet('imudify.appearance', cfg).catch(() => {}); } }
      : null,
    fontStatus: (typeof document !== 'undefined' && document.fonts) ? 'loading' : 'ready',
    // **03.11:** ייצוא PDF/ZIP במנוע ה־Worker + הורדה בפועל בדפדפן
    remoteExport: true,
    onExportFile: (kind, data, name) => {
      if (kind === 'html') downloadText(name || 'book.html', data, 'text/html');
      else if (kind === 'pdf') downloadBytes(name || 'book.pdf', data, 'application/pdf');
      else if (kind === 'zip') downloadBytes(name || 'book-project.zip', data, 'application/zip');
    },
    getExportFont: async (family) => {
      // **D-05 (השלמת השער):** גופן מקומי (IndexedDB) — הבתים מהמנהל המקומי
      // ולא מהספרייה המוטמעת; המדידה (Worker) וההטמעה בייצוא באותה משפחה —
      // תצוגה = PDF. בלי זה גוף הטקסט בגופן מקומי נמדד במנוע נכון אך ה-PDF
      // מוטמע בגופן ברירת המחדל (נמצא בבדיקה החיה של d9).
      if (localFontsApi && typeof localFontsApi.has === 'function' && localFontsApi.has(family)) {
        const bytes = await localFontsApi.ensureRegistered(family);
        if (bytes && bytes.byteLength) return { name: family, bytes };
      }
      // **03.11(ג):** הגוף המבוקש לא בספרייה (למשל שם אנגלי כשהקטלוג בעברית) —
      // נפילה מפורשת לגופן יציב מהסט המוטמע (ברירות מחדל בעברית של IMUD),
      // כך שייצוא PDF עובד מהקופסה גם בלי בחירת גופן מהספרייה. ההודעה מדווחת.
      // **S5.2:** מחסנית גופן ("David Libre, serif") — loadFont היה נכשל בשקט
      // לפני שהיה בקטלוג; loadFontStack פותר את המחסנית למשפחה המוטמעת
      // הראשונה, והשם שמוחזר הוא המשפחה שפועלה בפועל (מדידה/ייצוא עקביים).
      const buf = await imud.loadFontStack(family);
      if (buf) {
        const resolved = (typeof imud.resolveFamily === 'function' && imud.resolveFamily(family)) || String(family).split(',')[0].trim();
        return { name: resolved, bytes: buf };
      }
      const fb = await imud.loadDefaultExportFont();
      if (fb) return { name: fb.family, bytes: fb.bytes, fallbackFor: family };
      // **תוסף אוצריא — נפילת גיבוי לגופנים מקומיים בלבד:** התוסף ארוז ללא גופנים
      // (0 בעיות רישוי); כשאין ספרייה מוטמעת כלל — הגופן המקומי הראשון שנרשם
      // משמש לייצוא ה-PDF (מדידה והטמעה באותה משפחה).
      if (localFontsApi && typeof localFontsApi.list === 'function' && localFontsApi.list().length > 0) {
        const first = localFontsApi.list()[0];
        if (first && first.family) {
          const bytes = await localFontsApi.ensureRegistered(first.family);
          if (bytes && bytes.byteLength) return { name: first.family, bytes, fallbackFor: family };
        }
      }
      return null;
    },
    getExportFontCss: () => imud.exportFontCss(),
    // **03.11:** ספריית העיצובים — לפיקרים בפאנל הבורר
    imudLibrary: imud,
    onRequestTxtImport: () => pickFile('.txt,text/plain', (text) => app.onDocumentAction('import-txt', text)),
    onRequestDocxImport: () => pickBinaryFile('.docx', (bytes, name) => app.importDocxFile(bytes, name)), // **S11**
    // **29.11 (השלמת D-121 — §7.4.1):** פתיחת פרויקט ZIP — חבילה מלאה כולל
    // תמונות המסמך; הפענוח ב-Worker, ההחלה ב-app-shell.
    onRequestProjectImport: () => pickBinaryFile('.zip,application/zip', (bytes, name) => app.openProjectZipFile(bytes, name)),
    onRequestExtensionsImport: () => pickFile('.json,application/json', (json) => app.extensions.importFromText(json, 'הרחבות.json')), // **S11**
    onSaveExtensions: (json) => downloadJson('tora-extensions.json', json), // **S11**
    onSaveTemplate: (json) => downloadJson('settings-template.json', json),
    onLoadTemplate: () => pickFile('.json,application/json', (json) => {
      try {
        app.loadTemplateJson(json);
      } catch (e) {
        // **תוסף אוצריא:** בלי alert — הודעה בסטטוס + דיאלוג המארח כשקיים;
        // מחוץ לאוצריא נשמר alert כמו קודם.
        const errMsg = 'טעינת התבנית נכשלה: ' + (e && e.message ? e.message : e);
        if (otzaria) {
          app.status.setNotice(errMsg);
          otzaria.showError(errMsg);
        } else {
          alert(errMsg);
        }
      }
    }),
    // **D-117-ב:** הקובץ הגדול — הורדת _vl.txt מהאתר (לצד הבאנדלים; cache-buster
    // כמו כל נכסי הגרסה). כשל רשת/404 נדחה בהודעה עברית ברורה ב-app-shell.
    // **תוסף אוצריא:** הכפתור כלל אינו מוצג (מסמכי דוגמה) — null מספיק.
    fetchVeryLongDocument: otzaria ? null : async () => {
      const r = await fetch(`_vl.txt?v=${ASSET_VERSION}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.text();
    },
    onDebugDownload: (json, pageIndex) => downloadJson(`page-debug-${pageIndex + 1}.json`, JSON.stringify(json, null, 2)),
    onOpenBuilder: () => { /* הבורר חי בפאנל ההגדרות (settings-panel) מאז 03.11 */ }
  });
  localFontsApi = app.localFonts || null; // **D-05:** לייצוא PDF בגופן גוף מקומי
  appRef = app;
  mount.appendChild(app.root);
  // **תוסף אוצריא:** הפעלת הגשר — רישום האזנות האירועים (plugin.boot/theme.changed/
  // permissions/context_menu) אחרי הרכבת האפליקציה; וכן שחזור ההגדרות/המראה
  // מאחסון התוסף ב-boot (רק כשאין פרויקט פתוח — BOOT-RACE-01 — ואין ערך מקומי).
  if (otzaria) {
    otzaria.init();
    otzaria.onBoot(async () => {
      try {
        if (typeof app.hasOpenedProject === 'function' && app.hasOpenedProject()) return; // **BOOT-RACE-01**
        const stored = await otzaria.storageGet('imudify.settingsDiff');
        if (stored && typeof stored === 'object' && !Array.isArray(stored) && Object.keys(stored).length) {
          const local = basePersistence ? basePersistence.load() : null;
          const hasLocal = !!(local && Object.keys(local).length);
          if (!hasLocal && basePersistence) {
            // שחזור: כתיבה ל-localStorage (אותו פורמט) ואז המנגנון הקיים של האפליקציה
            basePersistence.save(stored);
            app.restorePersistedSettings && app.restorePersistedSettings();
          }
        }
        const savedAppearance = await otzaria.storageGet('imudify.appearance');
        if (savedAppearance && typeof savedAppearance === 'object'
          && app.appearance && typeof app.appearance.hydrateConfig === 'function') {
          app.appearance.hydrateConfig(savedAppearance);
        }
      } catch (e) { /* best-effort — אחסון התוסף לא זמין */ }
    });
  }
  // **S5.2:** נתיב כשל טעינה של ה-Worker — בעבר לא היה כלל: הסטטוס היה תקוע
  // ב"עמל…" לנצח בלי הודעה. הלקוח כבר דחה את ההבטחות שבטיסה (reject in-flight);
  // כאן נדווח למשתמש בעברית בפס המצב. ה-respawn מאחורי הקלעים: הפוסט הבא יבנה מופע חדש.
  engine.onError(() => {
    app.status.setEngineState('error', {
      message: 'טעינת מנוע העימוד נכשלה — תבוצע הפעלה מחדש בפעולה הבאה. אם הבעיה חוזרת, רעננו את הדף (F5).'
    });
  });
  // **S5.2 (4):** עימוד האתחול אחרי החלת ברירות המחדל — לא לדרוס עימוד פעיל
  // של המשתמש (הדבקה במהלך האתחול): נמתין לפנוי, ואז נעמוד עם ההגדרות הטריות.
  // חסם עליון (~10 שניות) — אחריו ממשיכים בכל זאת; ה-single-flight בטוח מ-S5.2.
  function retypesetWhenIdle(attempt = 0) {
    if (engine.busy && attempt < 200) { setTimeout(() => retypesetWhenIdle(attempt + 1), 50); return; }
    app.onExplicitRetypeset();
  }
  // אחרי ההרכבה: קטלוג הפונטים מתעדכן בפיקרים ברגע שהספרייה נטענת (TDZ-safe)
  imud.loadFontCatalog().then((families) => {
    app.refreshFontCatalog && app.refreshFontCatalog(families);
  }).catch(() => { /* ספרייה לא זמינה (למשל מקומי בלי assets) — ממשק בסיסי */ });
  // **03.11(ד) — "שום דבר מהגדרות ברירת המחדל אינו קיים" (דיווח משתמש 3):**
  // האפליקציה עולה עם ברירות המחדל הגנריות של RED. ברירות המחדל של הפרויקט
  // המקורי (264 מפתחות: גופני עיצוב, שערים, כותרות עליונות, יישורים) מוטמעות
  // בנכסים — ועתה מוחלות אוטומטית בעלייה, כך שספר חדש נראה כמו המקור מהשנייה
  // הראשונה (David Libre/Frank Ruhl Libre/Bellefair, שער ראשי+אחורי+משנה,
  // כותרות עליונות בכל עמוד). כשל טעינה (למשל פתיחה מקומית בלי assets) —
  // נשארות ברירות RED, האפליקציה עובדת; ההודעה מתועדת במצב.
  // **פרוסה 3 (§7 בהוראה — ביקורת מסלול unified לפני שלב 9):** דגל ביקורת
  // מפורש ?engine=unified — מדלג על יישום ברירות המחדל של IMUD בעלייה ומריץ
  // את האפליקציה בפרופיל המאוחד (PageModel renderer). זהו מתג ביקורת בלבד:
  // ברירת המחדל של המשתמש אינה משתנה (עמוד רגיל = legacy, כמו קודם).
  const auditUnified = /[?&]engine=unified\b/.test(String((typeof location !== 'undefined' && location && location.search) || ''));
  // **C-09 / D-131 (שכבת ברירות מחדל אחת):** בעלייה אין עוד ייבוא IMUD — ברירות
  // המחדל הן הרישום (settings-registry), זהות לערכי האתר. נטענים רק הגופנים
  // (קטלוג, גופן החלון, גופן הכותרות) וערכת השערים שברישום (imud-theme-set =
  // ערכה 40 של המקור — S6.2: שערים עם רקע מעוצב). ייבוא IMUD נשאר כמייבא
  // לקבצי הגדרות ישנים ולכפתור «ברירות המקור» בלוח בלבד.
  const bootDefaults = !auditUnified && imud.loadFontCatalog().then(() => imud.loadBootFonts());
  (auditUnified ? Promise.resolve() : bootDefaults).then(async () => {
    const imported = {};
    try {
      // **F-07b:** ערכת השערים שהמשתמש בחר (נשמרה) — לא תמיד ברירת המחדל 40.
      // הבסיס (ברירות העלייה) נלכד עם שערי הערכה שנבחרה, וההפרש השמור יושב מעליו.
      const persistedTheme = (() => {
        try { const d = settingsPersistence && settingsPersistence.load(); return d && d['imud-theme-set'] != null ? Number(d['imud-theme-set']) : null; }
        catch (e) { return null; }
      })();
      const setNo = auditUnified ? 0 : (Number.isFinite(persistedTheme) ? persistedTheme : Number(getDefaultSettings()['imud-theme-set']));
      if (setNo > 0 && typeof imud.ensureThemeSet === 'function') {
        const refs = await imud.ensureThemeSet(setNo);
        if (refs && Object.keys(refs).length) Object.assign(imported, refs);
      }
    } catch (e) { /* ספריית השערים לא זמינה — שערים טקסטואליים, מתועד */ }
    return app.applyLegacyDefaults(imported, { source: 'boot', retypeset: false })
      .then((res) => {
        if (res && res.applied === false && res.reason === 'project-already-opened') return;
        // אישור גלוי שהאתחול הושלם (S6.2 תיקון D).
        app.status.setNotice('ברירות המחדל הוחלו — גופנים, שערים וכותרות.');
      });
  }).then(() => {
    // **D-176 (BOOT-RACE-01):** אם המשתמש כבר פתח פרויקט ZIP לפני סיום העלייה,
    // אין לדרוס את הגדרות הפרויקט בשחזור localStorage או בעימוד כפול.
    if (typeof app.hasOpenedProject === 'function' && app.hasOpenedProject()) return;
    // **S6.1 (פער 2 — SRS §17.1):** אחרי החלת ברירות המחדל (הבסיס) — שחזור
    // ההפרש השמור של המשתמש (אם קיים) לפני עימוד האתחול. כך ברירות המחדל
    // מוחלות תמיד (כלל הברזל) ובחירות המשתמש שורדות ריענון (SRS §17.1).
    const restored = app.restorePersistedSettings();
    if (restored && restored.restored > 0) {
      app.status.setNotice(`הוחלו ${restored.restored} הגדרות שמורות מהסשן הקודם.`);
    }
  }).then(() => {
    if (typeof app.hasOpenedProject === 'function' && app.hasOpenedProject()) return;
    // **D-10 / X-20:** פתיחת העורך — empty (ברירת המחדל, כמו היום) או sample:
    // מסמך הבדיקה הקבוע נטען ומתעמד מיד בעלייה (פעולת מסמך מפורשת — נתיב F-06).
    // **תוסף אוצריא:** מסמכי דוגמה אינם מוזרקים בתוסף — המדריך מוצג עד לעימוד
    // הראשון של טקסט אמת (וגם ערך ההגדרה אינו מוצג בלוח — סונן).
    if (!otzaria && String(app.getSettings()['editor-startup']) === 'sample' && !(app.getText() || '').trim()) {
      app.onGenerateTestDocument('fixed');
      return;
    }
    // עימוד מפורש רק אם כבר יש טקסט בעורך (עלייה עם מסמך שמור)
    if (app.getText && app.getText().trim()) retypesetWhenIdle();
  }).catch(() => { /* נכסים לא זמינים — ברירות RED, מתועד */ });
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => app.status.setFonts('ready'));
  }
  if (typeof window !== 'undefined') window.__toraApp = app; // לניפוי ידני
}

function downloadText(name, text, mime) {
  // **תוסף אוצריא:** שמירה דרך הגשר (דיאלוג ילידי/הורדת WebView) — בטקסט
  // וגם בבינארי; מחוץ לאוצריא — הורדת Blob כמו קודם בדיוק.
  if (otzariaRef) {
    const p = otzariaRef.saveFile(name, text, mime || 'text/plain');
    p.then((r) => { if (!r.ok && !r.cancelled) reportSaveFailure(name, r); }).catch(() => {});
    return;
  }
  const blob = new Blob([text], { type: mime || 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}

module.exports = { createApp, workerTransport };
