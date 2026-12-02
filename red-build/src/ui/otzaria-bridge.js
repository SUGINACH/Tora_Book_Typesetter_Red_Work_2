// src/ui/otzaria-bridge.js — גשר אוצריא (window.Otzaria): RPC, אירועים, נושא M3, אחסון, דיאלוגים
'use strict';

/**
 * **תוסף אוצריא (2026-12-02):** שכבת הגשר המנותקת בין ה-UI לבין המארח של אוצריא.
 * המארח מזריק את `window.Otzaria` ל-WebView; כשהאובייקט אינו קיים (דפדפן רגיל /
 * GitHub Pages) הגשר אינו נוצר כלל והאפליקציה פועלת כמו תמיד.
 *
 * **F-06 (כלל ברזל):** מודול זה אינו נוגע במנוע העימוד — ייבוא טקסט מאוצריא
 * מועבר לעורך אך ורק דרך callback (onDocumentAction('open') / editor.insertAtCursor)
 * שמסופקים על ידי app-shell.
 *
 * **בידוד מנוע הספר:** הגשר אינו מציב כלום על html/body — אך ורק משתני CSS
 * `--otz-*` על אלמנט השורש של האפליקציה. עמודי הספר (.preview-page) מבודדים
 * ונשארים לבנים בדיוק כמו ב-PDF.
 *
 * DOM-agnostic: מקבל doc כפרמטר (רק ליצירת <a> בהורדת קבצים בזמן ריצה).
 */

const CONTEXT_MENU_ITEM_ID = 'imudify-send-to-typeset';

/** זיהוי מארח אוצריא: אמת רק כשהחוזה המלא קיים (call + on). */
function isOtzariaHost() {
  try {
    return typeof window !== 'undefined'
      && !!window.Otzaria
      && typeof window.Otzaria.call === 'function'
      && typeof window.Otzaria.on === 'function'
      && typeof window.Otzaria.off === 'function';
  } catch (e) { return false; }
}

/**
 * המרת #rrggbb (וגם #rgb באורך 4 תווים — מורחב ל-6 ספרות; וגם #rrggbbaa) ל-rgba().
 * קלט לא תקין ⇒ null (לא קורס).
 * @param {string} hex
 * @param {number} [alpha] 0..1 (מוחלף בערך המובנה ב-hex כשקיים)
 * @returns {string|null}
 */
function hexToRgba(hex, alpha) {
  if (typeof hex !== 'string') return null;
  let h = hex.trim();
  if (h.charAt(0) === '#') h = h.slice(1);
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
  if (h.length !== 6 && h.length !== 8) return null;
  if (!/^[0-9a-fA-F]+$/.test(h)) return null;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  let a = Number(alpha);
  if (!(a >= 0 && a <= 1)) a = (h.length === 8) ? parseInt(h.slice(6, 8), 16) / 255 : 1;
  return `rgba(${r}, ${g}, ${b}, ${Math.round(a * 10000) / 10000})`;
}

/**
 * יצירת הגשר. אין לקרוא לחוזה ה-API משום מקום אחר — כל שמות המתודות והפרמטרים
 * מרוכזים כאן (סעיף 1 בחוזה ה-API המאושר).
 * @param {Document} doc
 */
function createOtzariaBridge(doc) {
  let booted = false;
  let theme = null;
  let permissions = new Set();
  const themeListeners = [];
  const contextMenuListeners = [];
  const bootListeners = [];
  let inited = false;

  /** קריאת RPC יחידה עטופה ב-try/catch — תוצאה תמיד { ok, data, error }. */
  async function safeCall(method, payload) {
    try {
      const res = await window.Otzaria.call(method, payload || {});
      return { ok: !!(res && res.success), data: res ? res.data : null, error: res ? res.error : null };
    } catch (e) {
      return { ok: false, data: null, error: { code: 'call-failed', message: String(e && e.message ? e.message : e) } };
    }
  }

  /** הרשאה: לפני ה-boot אופטימי (המארח עדיין לא דיווח), אחריו — מדויק. */
  function hasPermission(perm) {
    if (permissions.size === 0) return true;
    return permissions.has(perm);
  }

  function notifyTheme(t) {
    theme = (t && typeof t === 'object') ? t : null;
    for (const cb of themeListeners) {
      try { cb(theme); } catch (e) { /* מאזין חיצוני — לא מפיל */ }
    }
  }

  /** רישום פריט התפריט — נרשם מחדש בכל plugin.boot (דרישת החוזה). */
  function registerContextMenu() {
    if (!hasPermission('reader.context_menu')) return;
    safeCall('reader.addContextMenuItem', {
      id: CONTEXT_MENU_ITEM_ID,
      label: 'שלח לעימוד ב-Imudify',
      icon: 'book_24_regular'
    });
  }

  function handleBoot(payload) {
    booted = true;
    permissions = new Set(Array.isArray(payload && payload.permissions) ? payload.permissions : []);
    if (payload && payload.theme) notifyTheme(payload.theme);
    registerContextMenu();
    for (const cb of bootListeners) {
      try { cb(payload || {}); } catch (e) { /* מאזין חיצוני — לא מפיל */ }
    }
  }

  /**
   * רישום האזנות האירועים — פעם אחת. מבצעים אותו בסוף העלייה (browser-entry)
   * אחרי שהאפליקציה הורכבה; גם אם plugin.boot כבר נורה לפני הרישום, init משלים
   * את המצב באופן יזום (getTheme + getGrantedPermissions — מתודות מאושרות).
   */
  function init() {
    if (inited) return;
    inited = true;
    const reg = (name, cb) => {
      try { window.Otzaria.on(name, cb); } catch (e) { /* המארח אינו תומך — מתועד */ }
    };
    reg('plugin.boot', handleBoot);
    reg('theme.changed', (t) => { notifyTheme(t); });
    reg('plugin.permissions_changed', (p) => {
      permissions = new Set(Array.isArray(p && p.permissions) ? p.permissions : []);
    });
    reg('reader.context_menu_item_clicked', (data) => {
      if (data && data.itemId === CONTEXT_MENU_ITEM_ID) {
        for (const cb of contextMenuListeners) {
          try { cb(data); } catch (e) { /* מאזין חיצוני — לא מפיל */ }
        }
      }
    });
    // השלמה יזומה למקרה שה-boot נורה בטרם הרישום: רק אם עדיין לא התקבל boot.
    if (!booted) {
      (async () => {
        try {
          const granted = await safeCall('app.getGrantedPermissions', {});
          if (granted.ok && granted.data && Array.isArray(granted.data.permissions) && !booted) {
            permissions = new Set(granted.data.permissions);
            registerContextMenu();
          }
        } catch (e) { /* best-effort */ }
        try {
          if (!theme) {
            const t = await safeCall('app.getTheme', {});
            if (t.ok && t.data && !theme) notifyTheme(t.data);
          }
        } catch (e) { /* best-effort */ }
      })();
    }
  }

  // ---------- נושא M3 ----------
  /**
   * הצבת משתני ה-CSS `--otz-*` על appRoot — **אך ורק** עליו (לעולם לא על
   * html/body ולעולם לא fontSize/lineHeight של המארח — שמירת בידוד עמודי הספר).
   * @returns {{ mode: 'light'|'dark' }}
   */
  function applyThemeVars(t, appRoot) {
    if (!t || !appRoot || !appRoot.style || typeof appRoot.style.setProperty !== 'function') {
      return { mode: 'light' };
    }
    const cs = (t.colorScheme && typeof t.colorScheme === 'object') ? t.colorScheme : {};
    const set = (name, v) => { if (v != null && String(v) !== '') appRoot.style.setProperty(name, String(v)); };
    set('--otz-primary', cs.primary);
    set('--otz-on-primary', cs.onPrimary);
    set('--otz-secondary', cs.secondary);
    set('--otz-on-secondary', cs.onSecondary);
    set('--otz-surface', cs.surface);
    set('--otz-on-surface', cs.onSurface);
    set('--otz-surface-high', cs.surfaceContainerHighest != null ? cs.surfaceContainerHighest : cs.surface);
    set('--otz-error', cs.error);
    set('--otz-on-error', cs.onError);
    set('--otz-outline', cs.outline);
    const soft = (name, hex, alpha, fallback) => {
      const rgba = (hex != null && String(hex) !== '') ? hexToRgba(String(hex), alpha) : null;
      appRoot.style.setProperty(name, rgba || fallback);
    };
    soft('--otz-primary-subtle', cs.primary, 0.12, 'rgba(103, 80, 164, 0.12)');
    soft('--otz-secondary-subtle', cs.secondary, 0.12, 'rgba(98, 91, 113, 0.12)');
    soft('--otz-error-subtle', cs.error, 0.14, 'rgba(179, 38, 30, 0.14)');
    soft('--otz-outline-soft', cs.outline, 0.45, 'rgba(121, 116, 126, 0.45)');
    if (t.typography && t.typography.fontFamily && String(t.typography.fontFamily).trim() !== '') {
      const fam = String(t.typography.fontFamily).trim().replace(/'/g, '');
      appRoot.style.setProperty('--otz-font-family', `'${fam}', system-ui, sans-serif`);
    }
    return { mode: t.mode === 'dark' ? 'dark' : 'light' };
  }

  /** הנושא הנוכחי (מטופל מהאירועים); אם אין — משיכה מ-explicitly getTheme. */
  async function getTheme() {
    if (theme) return theme;
    const r = await safeCall('app.getTheme', {});
    if (r.ok && r.data) { theme = r.data; }
    return theme;
  }

  // ---------- אחסון ----------
  async function storageGet(key) {
    const r = await safeCall('storage.get', { key });
    if (!r.ok) return null;
    return (r.data === undefined) ? null : r.data;
  }
  async function storageSet(key, value) {
    const r = await safeCall('storage.set', { key, value });
    return !!r.ok;
  }
  async function storageRemove(key) {
    const r = await safeCall('storage.remove', { key });
    return !!r.ok;
  }

  // ---------- דיאלוגים ----------
  async function confirm(title, content) {
    const r = await safeCall('ui.showConfirm', { title, content });
    if (r.ok && r.data && typeof r.data.confirmed === 'boolean') return r.data.confirmed;
    // כישלון/הרשאה — נפילה לדיאלוג הדפדפן (לא אישור שקט!)
    try {
      if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
        return window.confirm(content || title);
      }
    } catch (e) { /* סביבה בלי confirm */ }
    return true;
  }
  async function showSuccess(message) { return (await safeCall('ui.showSuccess', { message })).ok; }
  async function showError(message) { return (await safeCall('ui.showError', { message })).ok; }
  async function showMessage(message) { return (await safeCall('ui.showMessage', { message })).ok; }
  async function notifyInApp(message, type) {
    const t = (type === 'success' || type === 'error') ? type : 'info';
    return (await safeCall('notifications.showInApp', { message, type: t })).ok;
  }

  // ---------- ספרייה (ייבוא) ----------
  function findBooks(query, limit) { return safeCall('library.findBooks', { query, limit: limit || 20 }); }
  function listRecentBooks() { return safeCall('library.listRecentBooks', {}); }
  function getBookToc(bookId) { return safeCall('library.getBookToc', { bookId }); }
  function getBookContent(bookId, offset, limit, section) {
    return safeCall('library.getBookContent', { bookId, offset: offset || 0, limit: limit || 5000, section: section || '' });
  }
  function getCurrentReaderState() { return safeCall('reader.getCurrentState', {}); }
  function getReaderSelection() { return safeCall('reader.getSelection', {}); }
  function getNotesSummary() { return safeCall('notes.getBookNotesSummary', {}); }
  function listBookNotes(bookId) { return safeCall('notes.list', { bookId }); }

  // ---------- שמירת קבצים ----------
  /**
   * שמירת קובץ: File System Access API מקומי (showSaveFilePicker) כשקיים;
   * ביטול (AbortError) ⇒ { ok: false, cancelled: true }. אחרת — הורדת Blob
   * רגילה (ה-WebView של אוצריא תופס את ההורדה). טקסט וגם בתים.
   */
  async function saveFile(name, data, mime) {
    const safeMime = mime || 'application/octet-stream';
    if (typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function') {
      try {
        const handle = await window.showSaveFilePicker({ suggestedName: name });
        const w = await handle.createWritable();
        await w.write(data);
        await w.close();
        return { ok: true };
      } catch (e) {
        if (e && e.name === 'AbortError') return { ok: false, cancelled: true };
        // שגיאה שאינה ביטול — נפילה להורדת ה-Blob שלהלן
      }
    }
    try {
      const blob = new Blob([data], { type: safeMime });
      const url = URL.createObjectURL(blob);
      const d = doc || (typeof document !== 'undefined' ? document : null);
      if (!d || !d.createElement) return { ok: false, error: 'no-document' };
      const a = d.createElement('a');
      a.href = url;
      a.download = name;
      a.style.display = 'none';
      if (d.body && d.body.appendChild) d.body.appendChild(a);
      a.click();
      setTimeout(() => {
        try { if (a.remove) a.remove(); } catch (e) { /* best-effort */ }
        try { URL.revokeObjectURL(url); } catch (e) { /* best-effort */ }
      }, 5000);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: String(e && e.message ? e.message : e) };
    }
  }

  // ---------- מאזינים ----------
  function onTheme(cb) {
    if (typeof cb !== 'function') return () => {};
    themeListeners.push(cb);
    return () => {
      const i = themeListeners.indexOf(cb);
      if (i >= 0) themeListeners.splice(i, 1);
    };
  }
  function onContextMenu(cb) {
    if (typeof cb !== 'function') return () => {};
    contextMenuListeners.push(cb);
    return () => {
      const i = contextMenuListeners.indexOf(cb);
      if (i >= 0) contextMenuListeners.splice(i, 1);
    };
  }
  function onBoot(cb) {
    if (typeof cb !== 'function') return () => {};
    bootListeners.push(cb);
    return () => {
      const i = bootListeners.indexOf(cb);
      if (i >= 0) bootListeners.splice(i, 1);
    };
  }

  return {
    isOtzaria: true,
    init,
    // נושא
    getTheme, applyThemeVars, onTheme,
    // אירועים נוספים
    onContextMenu, onBoot,
    // הרשאות
    hasPermission,
    // אחסון
    storageGet, storageSet, storageRemove,
    // דיאלוגים
    confirm, showSuccess, showError, showMessage, notifyInApp,
    // ספרייה
    findBooks, listRecentBooks, getBookToc, getBookContent,
    getCurrentReaderState, getReaderSelection, getNotesSummary, listBookNotes,
    // קבצים
    saveFile,
    // מצב
    isBooted: () => booted
  };
}

module.exports = { isOtzariaHost, createOtzariaBridge, hexToRgba };
