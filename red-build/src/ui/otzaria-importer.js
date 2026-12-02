// src/ui/otzaria-importer.js — חלונית ייבוא טקסט מאוצריא (ספרים, פרקים, הערות, קטע מהקורא)
'use strict';

/**
 * **תוסף אוצריא (2026-12-02):** חלונית ייבוא טקסט מספריית אוצריא לעורך של Imudify.
 * שלוש לשוניות: (1) קטע מסומן מהקורא הפעיל; (2) חיפוש ספרים + טעינת TOC + בחירת
 * פרקים/ספר שלם/טווח תווים בדפדוף של 5,000 תווים לקריאה (מגבלת ה-API); (3) הערות
 * אישיות (notes.list) כפסקאות או כתחביר הערות שוליים של Imudify.
 *
 * **F-06 (כלל ברזל):** הייבוא מועבר לעורך אך ורק דרך callback — opts.onImportText
 * (ממומש ב-app-shell על ידי onDocumentAction('open') / editor.insertAtCursor).
 * אין בקובץ זה שום גישה למנוע העימוד.
 *
 * **DOM-agnostic:** כל אלמנט נוצר דרך doc.createElement (לא innerHTML עם קלט
 * לא מהימן); מיקוד מוחזר לכפתור שפתח; נגישות — role=dialog + aria-modal +
 * Escape + visibility/pointer-events במצב סגור (מניעת מלכודת מיקוד).
 */

const CHUNK_LIMIT = 5000;   // מגבלת ה-API: library.getBookContent עד 5,000 תווים לקריאה
const MAX_CHUNKS = 400;     // תקרת בטיחות: 2,000,000 תווים

function createOtzariaImporter(doc, opts) {
  const bridge = opts && opts.bridge;
  const onImportText = (opts && typeof opts.onImportText === 'function') ? opts.onImportText : null;
  const onNotice = (opts && typeof opts.onNotice === 'function') ? opts.onNotice : (() => {});
  if (!bridge) throw new Error('otzaria-importer: bridge is required');

  let openBtn = null;            // כפתור שפתח — החזרת מיקוד בסגירה
  let activeTab = 'reader';
  let loading = false;
  let cancelled = false;

  // ---- מצב לשונית הספרים ----
  let selectedBook = null;       // { bookId, title }
  let toc = [];                  // [{ text, index, level }]
  let selectedChapters = new Set();
  let importMode = 'whole';      // whole | chapters | range
  let loadMode = 'replace';      // replace | append
  let convertToc = true;

  // ---- מצב לשונית ההערות ----
  let notesBooks = [];
  let selectedNotesBook = null;  // { bookId, title }
  let notesListArr = [];         // רשימת ההערות של הספר שנבחר
  let notesMode = 'plain';       // plain | brackets

  // ================= שלד החלונית =================
  const backdrop = doc.createElement('div');
  backdrop.className = 'otzaria-import-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');

  const modal = doc.createElement('div');
  modal.className = 'otzaria-import-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'ייבוא טקסט מאוצריא');
  modal.setAttribute('aria-hidden', 'true');
  modal.dir = 'rtl';

  const head = doc.createElement('div');
  head.className = 'otz-imp-head';
  const title = doc.createElement('h3');
  title.className = 'otz-imp-title';
  title.textContent = '📚 ייבוא טקסט מאוצריא';
  head.appendChild(title);
  const closeBtn = doc.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn btn--ghost';
  closeBtn.textContent = '✕ סגור';
  closeBtn.setAttribute('aria-label', 'סגירת חלונית הייבוא');
  closeBtn.addEventListener('click', () => close());
  head.appendChild(closeBtn);
  modal.appendChild(head);

  const tabs = doc.createElement('div');
  tabs.className = 'otz-imp-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'מקורות ייבוא');
  const TAB_DEFS = [
    ['reader', 'מהקורא הפעיל'],
    ['books', 'ספרים ופרקים'],
    ['notes', 'הערות אישיות']
  ];
  const tabBtns = new Map();
  for (const [id, label] of TAB_DEFS) {
    const b = doc.createElement('button');
    b.type = 'button';
    b.className = 'otz-imp-tab';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', 'false');
    b.textContent = label;
    b.addEventListener('click', () => switchTab(id));
    tabs.appendChild(b);
    tabBtns.set(id, b);
  }
  modal.appendChild(tabs);

  const body = doc.createElement('div');
  body.className = 'otz-imp-body';
  modal.appendChild(body);

  function el(tag, cls, text) {
    const n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function describeError(r) {
    const code = r && r.error && r.error.code ? String(r.error.code) : '';
    const message = r && r.error && r.error.message ? String(r.error.message) : '';
    if (code === 'permission_denied' || /permission/i.test(code) || /הרשאה/.test(message)) {
      return 'הפעולה נדחתה — ההרשאה הדרושה לא ניתנה לתוסף באוצריא. ניתן לאשר אותה בהגדרות האפליקציה ולנסות שוב.';
    }
    return 'הפעולה מול אוצריא נכשלה' + (message ? `: ${message}` : '.');
  }

  // ================= לשונית 1: מהקורא הפעיל =================
  const readerPanel = el('div', 'otz-imp-panel');
  const readerStatus = el('div', 'otz-imp-note', 'בודק את הקורא של אוצריא…');
  readerPanel.appendChild(readerStatus);
  const readerPreview = el('div', 'otz-imp-preview');
  readerPreview.style.display = 'none';
  readerPanel.appendChild(readerPreview);
  const readerRef = el('div', 'otz-imp-note');
  readerPanel.appendChild(readerRef);
  const readerActions = el('div', 'otz-imp-actions');
  const btnSelReplace = doc.createElement('button');
  btnSelReplace.type = 'button';
  btnSelReplace.className = 'btn';
  btnSelReplace.textContent = 'החלף בעורך';
  btnSelReplace.title = 'פתיחת הקטע המסומן כמסמך חדש בעורך';
  btnSelReplace.addEventListener('click', () => emitSelection('replace'));
  const btnSelAppend = doc.createElement('button');
  btnSelAppend.type = 'button';
  btnSelAppend.className = 'btn btn--ghost';
  btnSelAppend.textContent = 'הוסף במקום הסמן';
  btnSelAppend.title = 'הזרקת הקטע המסומן במקום הסמן בעורך';
  btnSelAppend.addEventListener('click', () => emitSelection('append'));
  readerActions.appendChild(btnSelReplace);
  readerActions.appendChild(btnSelAppend);
  const btnToBooks = doc.createElement('button');
  btnToBooks.type = 'button';
  btnToBooks.className = 'btn btn--ghost';
  btnToBooks.textContent = 'פתח בבורר הספרים';
  btnToBooks.title = 'מעבר ללשונית הספרים עם הספר הפתוח';
  btnToBooks.addEventListener('click', () => {
    if (selectedReaderBook && selectedReaderBook.bookId) {
      switchTab('books');
      void selectBook(selectedReaderBook.bookId, selectedReaderBook.title || selectedReaderBook.book);
    } else {
      switchTab('books');
    }
  });
  readerActions.appendChild(btnToBooks);
  readerPanel.appendChild(readerActions);
  body.appendChild(readerPanel);

  let currentSelection = null;     // { text, currentRef, currentBook, currentBookId }
  let selectedReaderBook = null;

  async function refreshReaderTab() {
    readerStatus.textContent = 'בודק את הקורא של אוצריא…';
    readerPreview.style.display = 'none';
    readerPreview.textContent = '';
    readerRef.textContent = '';
    btnSelReplace.disabled = true;
    btnSelAppend.disabled = true;
    btnToBooks.disabled = true;
    currentSelection = null;
    selectedReaderBook = null;
    const sel = await bridge.getReaderSelection();
    const state = await bridge.getCurrentReaderState();
    if (sel && sel.ok && sel.data && typeof sel.data.text === 'string' && sel.data.text.trim() !== '') {
      currentSelection = sel.data;
      const t = String(sel.data.text);
      readerPreview.style.display = '';
      readerPreview.textContent = t.length > 800 ? t.slice(0, 800) + '…' : t;
      const ref = sel.data.currentRef ? `מקום: ${sel.data.currentRef}` : '';
      readerRef.textContent = ref || 'קטע מסומן מהקורא.';
      btnSelReplace.disabled = false;
      btnSelAppend.disabled = false;
      readerStatus.textContent = 'יש טקסט מסומן בקורא של אוצריא — ניתן להעביר אותו לעורך:';
    } else if (sel && !sel.ok && sel.error && sel.error.code === 'permission_denied') {
      readerStatus.textContent = describeError(sel);
      return;
    } else if (state && state.ok && state.data && state.data.currentBookId) {
      selectedReaderBook = state.data;
      readerStatus.textContent = 'אין טקסט מסומן בקורא. הספר הפתוח:';
      readerRef.textContent = `${state.data.currentBook || state.data.currentBookId}`;
      btnToBooks.disabled = false;
    } else {
      readerStatus.textContent = 'אין ספר פתוח ואין טקסט מסומן בקורא של אוצריא. ניתן לייבא מהספרייה בלשונית «ספרים ופרקים».';
    }
    if (state && state.ok && state.data && state.data.currentBookId) {
      selectedReaderBook = state.data;
      btnToBooks.disabled = false;
    }
  }

  function emitSelection(mode) {
    if (!currentSelection || !onImportText) return;
    let snippet = String(currentSelection.text || '');
    const ref = currentSelection.currentRef ? String(currentSelection.currentRef).trim() : '';
    if (ref) snippet = `כותרת 2 - ${ref}\n${snippet}`;
    onImportText(snippet, mode);
    onNotice(mode === 'append'
      ? 'הקטע מהקורא הוזרק במקום הסמן — לחצו ⚡ לעימוד.'
      : 'הקטע מהקורא נפתח בעורך — מתבצע עימוד.');
    close();
  }

  // ================= לשונית 2: ספרים ופרקים =================
  const booksPanel = el('div', 'otz-imp-panel');
  const searchRow = el('div', 'otz-imp-search');
  const searchInput = doc.createElement('input');
  searchInput.setAttribute('type', 'search');
  searchInput.setAttribute('placeholder', 'חיפוש ספר בספריית אוצריא…');
  searchInput.setAttribute('aria-label', 'חיפוש ספרים');
  const searchBtn = doc.createElement('button');
  searchBtn.type = 'button';
  searchBtn.className = 'btn';
  searchBtn.textContent = 'חפש';
  searchBtn.setAttribute('aria-label', 'הרצת החיפוש');
  searchBtn.addEventListener('click', () => runSearch());
  searchInput.addEventListener('keydown', (ev) => { if (ev && ev.key === 'Enter') { ev.preventDefault(); runSearch(); } });
  searchRow.appendChild(searchInput);
  searchRow.appendChild(searchBtn);
  booksPanel.appendChild(searchRow);

  const booksList = el('div', 'otz-imp-list');
  booksList.setAttribute('role', 'listbox');
  booksList.setAttribute('aria-label', 'תוצאות חיפוש וספרים אחרונים');
  booksPanel.appendChild(booksList);
  const booksNote = el('div', 'otz-imp-note', 'בחרו ספר כדי לטעון את תוכן העניינים שלו.');
  booksPanel.appendChild(booksNote);

  // --- בחירת טווח ---
  const rangeBox = el('div', 'otz-imp-actions');
  const rangeLegend = el('div', 'otz-imp-note', 'טעינה: ספר שלם / פרקים נבחרים מתוכן העניינים / טווח תווים מתחילת הספר.');
  booksPanel.appendChild(rangeLegend);
  const radioWhole = mkRadio('imp-range', 'whole', 'ספר שלם', true);
  const radioChapters = mkRadio('imp-range', 'chapters', 'פרקים נבחרים', false);
  const radioRange = mkRadio('imp-range', 'range', 'טווח תווים', false);
  rangeBox.appendChild(radioWhole.wrap);
  rangeBox.appendChild(radioChapters.wrap);
  rangeBox.appendChild(radioRange.wrap);
  booksPanel.appendChild(rangeBox);

  const rangeInputs = el('div', 'otz-imp-actions');
  rangeInputs.style.display = 'none';
  const startLbl = el('label', null, 'התחלה (תו) ');
  const startInput = doc.createElement('input');
  startInput.setAttribute('type', 'number');
  startInput.setAttribute('min', '0');
  startInput.setAttribute('value', '0');
  startInput.style.width = '90px';
  startInput.setAttribute('aria-label', 'תו התחלה');
  startLbl.appendChild(startInput);
  const maxLbl = el('label', null, ' מקסימום תווים (ריק = בלי הגבלה) ');
  const maxInput = doc.createElement('input');
  maxInput.setAttribute('type', 'number');
  maxInput.setAttribute('min', '1');
  maxInput.style.width = '110px';
  maxInput.setAttribute('aria-label', 'מקסימום תווים');
  maxLbl.appendChild(maxInput);
  rangeInputs.appendChild(startLbl);
  rangeInputs.appendChild(maxLbl);
  booksPanel.appendChild(rangeInputs);

  function mkRadio(group, value, label, checked) {
    const wrap = doc.createElement('label');
    const r = doc.createElement('input');
    r.setAttribute('type', 'radio');
    r.setAttribute('name', group);
    r.setAttribute('value', value);
    if (checked) r.checked = true;
    r.addEventListener('change', () => {
      if (!r.checked) return;
      importMode = value;
      rangeInputs.style.display = value === 'range' ? '' : 'none';
      tocBoxWrap.style.display = value === 'chapters' ? '' : 'none';
    });
    wrap.appendChild(r);
    wrap.appendChild(doc.createTextNode(' ' + label));
    return { wrap, input: r };
  }

  const tocBoxWrap = el('div');
  tocBoxWrap.style.display = 'none';
  const tocTitle = el('div', 'otz-imp-note', 'תוכן העניינים — סמנו פרקים לטעינה:');
  tocBoxWrap.appendChild(tocTitle);
  const tocBox = el('div', 'otz-imp-toc');
  tocBoxWrap.appendChild(tocBox);
  booksPanel.appendChild(tocBoxWrap);

  // --- אפשרויות טעינה ---
  const optsBox = el('div', 'otz-imp-actions');
  const convertLbl = doc.createElement('label');
  const convertChk = doc.createElement('input');
  convertChk.setAttribute('type', 'checkbox');
  convertChk.checked = true;
  convertLbl.appendChild(convertChk);
  convertLbl.appendChild(doc.createTextNode(' המרת כותרות תוכן-העניינים לתחביר Imudify (כותרת N - …)'));
  convertChk.addEventListener('change', () => { convertToc = !!convertChk.checked; });
  optsBox.appendChild(convertLbl);
  const modeReplace = mkRadio('imp-load', 'replace', 'מסמך חדש', true);
  const modeAppend = mkRadio('imp-load', 'append', 'הוספה בסמן', false);
  modeReplace.input.addEventListener('change', () => { if (modeReplace.input.checked) loadMode = 'replace'; });
  modeAppend.input.addEventListener('change', () => { if (modeAppend.input.checked) loadMode = 'append'; });
  optsBox.appendChild(el('span', 'otz-imp-note', 'אופן טעינה:'));
  optsBox.appendChild(modeReplace.wrap);
  optsBox.appendChild(modeAppend.wrap);
  booksPanel.appendChild(optsBox);

  // --- התקדמות + כפתורי פעולה ---
  const progressRow = el('div', 'otz-imp-progress');
  progressRow.style.display = 'none';
  const progressBar = doc.createElement('progress');
  progressBar.setAttribute('max', '100');
  progressBar.style.display = 'none';
  const progressText = el('span', null, '');
  progressRow.appendChild(progressBar);
  progressRow.appendChild(progressText);
  booksPanel.appendChild(progressRow);

  const foot = el('div', 'otz-imp-foot');
  const cancelBtn = doc.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'btn btn--cancel';
  cancelBtn.textContent = '⏹ בטל טעינה';
  cancelBtn.style.display = 'none';
  cancelBtn.addEventListener('click', () => { cancelled = true; });
  const importBtn = doc.createElement('button');
  importBtn.type = 'button';
  importBtn.className = 'btn btn--export-primary';
  importBtn.textContent = '⬇ טען טקסט לעורך';
  importBtn.setAttribute('aria-label', 'טעינת הטקסט הנבחר לעורך של Imudify');
  importBtn.addEventListener('click', () => void runBookImport());
  foot.appendChild(cancelBtn);
  foot.appendChild(importBtn);
  booksPanel.appendChild(foot);
  body.appendChild(booksPanel);

  function updateProgress(text, ratio) {
    if (!text) {
      progressRow.style.display = 'none';
      progressBar.style.display = 'none';
      progressText.textContent = '';
      return;
    }
    progressRow.style.display = '';
    if (ratio != null && Number.isFinite(ratio)) {
      progressBar.style.display = '';
      progressBar.value = Math.max(0, Math.min(100, Math.round(ratio * 100)));
    } else {
      progressBar.style.display = 'none';
    }
    progressText.textContent = text;
  }

  function bookRow(b, isRecent) {
    const row = doc.createElement('button');
    row.type = 'button';
    row.className = 'otz-imp-item';
    row.setAttribute('role', 'option');
    const bookId = b && b.bookId != null ? String(b.bookId) : '';
    row.setAttribute('aria-selected', selectedBook && selectedBook.bookId === bookId ? 'true' : 'false');
    const name = el('span', null, (b && b.title) ? String(b.title) : bookId || '(ללא שם)');
    row.appendChild(name);
    const meta = el('span', 'otz-imp-item-meta', isRecent ? 'אחרון' : (b && b.topics && b.topics.length ? String(b.topics.join(', ')) : ''));
    row.appendChild(meta);
    row.addEventListener('click', () => {
      void selectBook(bookId, (b && b.title) ? String(b.title) : bookId);
    });
    return row;
  }

  async function refreshRecentBooks() {
    booksList.textContent = '';
    const r = await bridge.listRecentBooks();
    if (r && r.ok && Array.isArray(r.data) && r.data.length) {
      for (const b of r.data.slice(0, 12)) booksList.appendChild(bookRow(b, true));
      booksNote.textContent = 'ספרים אחרונים באוצריא — או חפשו ספר.';
    } else {
      booksNote.textContent = (r && !r.ok && r.error)
        ? describeError(r)
        : 'אין ספרים אחרונים — השתמשו בחיפוש.';
    }
  }

  async function runSearch() {
    const q = (searchInput.value || '').trim();
    if (!q) return;
    booksList.textContent = '';
    booksNote.textContent = 'מחפש…';
    const r = await bridge.findBooks(q, 20);
    if (r && r.ok && Array.isArray(r.data)) {
      booksList.textContent = '';
      if (!r.data.length) {
        booksNote.textContent = `לא נמצאו ספרים עבור «${q}».`;
        return;
      }
      for (const b of r.data) booksList.appendChild(bookRow(b, false));
      booksNote.textContent = `${r.data.length} תוצאות עבור «${q}» — בחרו ספר.`;
    } else {
      booksNote.textContent = describeError(r);
    }
  }

  async function selectBook(bookId, titleText) {
    selectedBook = { bookId: String(bookId), title: titleText || String(bookId) };
    selectedChapters = new Set();
    toc = [];
    tocBox.textContent = '';
    booksNote.textContent = `טוען תוכן עניינים עבור «${selectedBook.title}»…`;
    const r = await bridge.getBookToc(selectedBook.bookId);
    if (r && r.ok && Array.isArray(r.data)) {
      toc = r.data.slice(0, 400);
      tocBox.textContent = '';
      if (!toc.length) {
        tocTitle.textContent = 'לספר אין תוכן עניינים — ניתן לטעון ספר שלם או טווח תווים.';
      } else {
        tocTitle.textContent = `תוכן העניינים של «${selectedBook.title}» — סמנו פרקים לטעינה:`;
        for (const entry of toc) {
          const wrap = doc.createElement('label');
          const chk = doc.createElement('input');
          chk.setAttribute('type', 'checkbox');
          chk.dataset.tocIndex = String(entry.index);
          chk.addEventListener('change', () => {
            if (chk.checked) selectedChapters.add(entry.index);
            else selectedChapters.delete(entry.index);
          });
          wrap.appendChild(chk);
          const indent = '   '.repeat(Math.max(0, Math.min(4, (Number(entry.level) || 1) - 1)));
          wrap.appendChild(doc.createTextNode(`${indent}${entry.text || ('פרק ' + entry.index)}`));
          tocBox.appendChild(wrap);
        }
        if (importMode !== 'chapters') {
          radioWhole.input.checked = false;
          radioRange.input.checked = false;
          radioChapters.input.checked = true;
        }
        importMode = 'chapters';
        tocBoxWrap.style.display = '';
        rangeInputs.style.display = 'none';
      }
      booksNote.textContent = `נבחר: «${selectedBook.title}».`;
    } else {
      selectedBook = null;
      booksNote.textContent = describeError(r);
    }
  }

  /**
   * משיכת טקסט בדפדוף של 5,000 תווים (מגבלת ה-API לקריאה). תקרת בטיחות
   * MAX_CHUNKS. null = בוטל/נכשל (ההודעה כבר הוצגה).
   */
  async function pullBookText(bookId, startOffset, maxChars, section) {
    let offset = Number(startOffset) || 0;
    let totalLen = 0;
    const parts = [];
    for (let i = 0; i < MAX_CHUNKS; i++) {
      if (cancelled) return null;
      const want = maxChars != null ? Math.min(CHUNK_LIMIT, maxChars - totalLen) : CHUNK_LIMIT;
      if (want <= 0) break;
      const r = await bridge.getBookContent(bookId, offset, want, section || '');
      if (!r.ok) {
        updateProgress('');
        booksNote.textContent = describeError(r);
        return null;
      }
      const chunk = typeof r.data === 'string' ? r.data : '';
      if (!chunk.length) break;
      parts.push(chunk);
      totalLen += chunk.length;
      offset += chunk.length;
      updateProgress(`נטענו ${totalLen.toLocaleString('he-IL')} תווים…`, maxChars != null ? totalLen / maxChars : null);
      if (chunk.length < want) break;
    }
    return parts.join('');
  }

  async function runBookImport() {
    if (loading) return;
    if (!selectedBook) {
      booksNote.textContent = 'בחרו ספר מהרשימה לפני הטעינה.';
      return;
    }
    if (!onImportText) {
      booksNote.textContent = 'העורך אינו זמין.';
      return;
    }
    loading = true;
    cancelled = false;
    importBtn.disabled = true;
    cancelBtn.style.display = '';
    try {
      let text = null;
      if (importMode === 'chapters') {
        const chosen = toc.filter((entry) => selectedChapters.has(entry.index));
        if (!chosen.length) {
          booksNote.textContent = 'סמנו לפחות פרק אחד מתוכן העניינים (או בחרו «ספר שלם»).';
          return;
        }
        const parts = [];
        for (const entry of chosen) {
          if (cancelled) return;
          const chunk = await pullBookText(selectedBook.bookId, 0, null, String(entry.index));
          if (chunk == null) return;
          if (convertToc) {
            const lvl = Math.min(6, Math.max(1, Number(entry.level) || 1));
            parts.push(`כותרת ${lvl} - ${entry.text || ('פרק ' + entry.index)}\n${chunk}`);
          } else {
            parts.push(chunk);
          }
        }
        text = parts.join('\n\n');
      } else if (importMode === 'range') {
        const start = Math.max(0, Number(startInput.value) || 0);
        const rawMax = (maxInput.value || '').trim();
        const max = rawMax === '' ? null : Math.max(1, Number(rawMax) || 1);
        text = await pullBookText(selectedBook.bookId, start, max, '');
      } else {
        text = await pullBookText(selectedBook.bookId, 0, null, '');
      }
      if (cancelled) return;
      if (text == null) return;
      if (!String(text).trim()) {
        booksNote.textContent = 'לא נטען טקסט מהספר (הפרק/הטווח ריקים?).';
        return;
      }
      onImportText(String(text), loadMode);
      onNotice(loadMode === 'append'
        ? `«${selectedBook.title}» הוזרק במקום הסמן — לחצו ⚡ לעימוד.`
        : `«${selectedBook.title}» נפתח בעורך — מתבצע עימוד.`);
      close();
    } finally {
      loading = false;
      cancelled = false;
      importBtn.disabled = false;
      cancelBtn.style.display = 'none';
      updateProgress('');
    }
  }

  // ================= לשונית 3: הערות אישיות =================
  const notesPanel = el('div', 'otz-imp-panel');
  const notesStatus = el('div', 'otz-imp-note', 'בודק הערות אישיות באוצריא…');
  notesPanel.appendChild(notesStatus);
  const notesList = el('div', 'otz-imp-list');
  notesList.setAttribute('role', 'listbox');
  notesList.setAttribute('aria-label', 'ספרים עם הערות אישיות');
  notesPanel.appendChild(notesList);
  const notesPreview = el('div', 'otz-imp-preview');
  notesPreview.style.display = 'none';
  notesPanel.appendChild(notesPreview);
  const notesOpts = el('div', 'otz-imp-actions');
  const notePlain = mkRadio('imp-notes', 'plain', 'פסקאות רגילות', true);
  const noteBrackets = mkRadio('imp-notes', 'brackets', 'הערות שוליים [בסוגריים מרובעים]', false);
  notePlain.input.addEventListener('change', () => { if (notePlain.input.checked) notesMode = 'plain'; });
  noteBrackets.input.addEventListener('change', () => { if (noteBrackets.input.checked) notesMode = 'brackets'; });
  notesOpts.appendChild(notePlain.wrap);
  notesOpts.appendChild(noteBrackets.wrap);
  notesPanel.appendChild(notesOpts);
  const notesFoot = el('div', 'otz-imp-foot');
  const importNotesBtn = doc.createElement('button');
  importNotesBtn.type = 'button';
  importNotesBtn.className = 'btn btn--export-primary';
  importNotesBtn.textContent = '⬇ טען הערות לעורך';
  importNotesBtn.disabled = true;
  importNotesBtn.addEventListener('click', () => void runNotesImport());
  notesFoot.appendChild(importNotesBtn);
  notesPanel.appendChild(notesFoot);
  body.appendChild(notesPanel);

  async function refreshNotesTab() {
    notesList.textContent = '';
    notesPreview.style.display = 'none';
    notesPreview.textContent = '';
    importNotesBtn.disabled = true;
    selectedNotesBook = null;
    notesListArr = [];
    const r = await bridge.getNotesSummary();
    if (r && r.ok && Array.isArray(r.data)) {
      notesBooks = r.data.slice(0, 40);
      if (!notesBooks.length) {
        notesStatus.textContent = 'אין הערות אישיות בספריית אוצריא.';
        return;
      }
      notesStatus.textContent = `${notesBooks.length} ספרים עם הערות אישיות — בחרו ספר:`;
      for (const b of notesBooks) {
        const row = doc.createElement('button');
        row.type = 'button';
        row.className = 'otz-imp-item';
        row.setAttribute('role', 'option');
        const bookId = b && b.bookId != null ? String(b.bookId) : '';
        row.setAttribute('aria-selected', 'false');
        const name = el('span', null, (b && b.title) ? String(b.title) : bookId);
        row.appendChild(name);
        const meta = el('span', 'otz-imp-item-meta', b && b.noteCount != null ? `${b.noteCount} הערות` : '');
        row.appendChild(meta);
        row.addEventListener('click', () => void selectNotesBook(bookId, (b && b.title) ? String(b.title) : bookId));
        notesList.appendChild(row);
      }
    } else {
      notesStatus.textContent = describeError(r);
    }
  }

  async function selectNotesBook(bookId, titleText) {
    selectedNotesBook = { bookId: String(bookId), title: titleText };
    notesStatus.textContent = `טוען הערות עבור «${titleText}»…`;
    const r = await bridge.listBookNotes(bookId);
    if (r && r.ok && Array.isArray(r.data)) {
      notesListArr = r.data.slice(0, 500);
      const shown = notesListArr.slice(0, 30).map((n) => {
        const c = (n && (n.contentPlain || n.content)) ? String(n.contentPlain || n.content) : '';
        return c.length > 160 ? c.slice(0, 160) + '…' : c;
      }).join('\n———\n');
      notesPreview.style.display = '';
      notesPreview.textContent = shown || '(הערות ריקות)';
      notesStatus.textContent = `נטענו ${notesListArr.length} הערות מתוך «${titleText}».`;
      importNotesBtn.disabled = !notesListArr.length;
    } else {
      notesListArr = [];
      importNotesBtn.disabled = true;
      notesStatus.textContent = describeError(r);
    }
  }

  async function runNotesImport() {
    if (!onImportText || !notesListArr.length || !selectedNotesBook) return;
    const bookTitle = selectedNotesBook.title || '';
    const contentOf = (n) => String((n && (n.contentPlain != null ? n.contentPlain : n.content)) || '');
    const lines = notesListArr.map((n) => (notesMode === 'brackets' ? `[${contentOf(n)}]` : contentOf(n)));
    const text = `כותרת 2 - הערות אישיות${bookTitle ? ` — ${bookTitle}` : ''}\n\n${lines.join('\n\n')}`;
    onImportText(text, loadMode);
    onNotice(`ההערות מ«${bookTitle}» הועברו לעורך (${notesListArr.length} הערות).`);
    close();
  }

  // ================= ניהול חלונית =================
  const panels = new Map([
    ['reader', readerPanel], ['books', booksPanel], ['notes', notesPanel]
  ]);

  function switchTab(id) {
    if (!panels.has(id)) return;
    activeTab = id;
    for (const [pid, panel] of panels) panel.classList.toggle('active', pid === id);
    for (const [bid, b] of tabBtns) b.setAttribute('aria-selected', bid === id ? 'true' : 'false');
    if (id === 'reader') void refreshReaderTab();
    if (id === 'books') void refreshRecentBooks();
    if (id === 'notes') void refreshNotesTab();
  }

  function open(fromBtn) {
    openBtn = fromBtn || openBtn || null;
    backdrop.classList.add('open');
    modal.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    modal.setAttribute('aria-hidden', 'false');
    switchTab(activeTab);
    if (closeBtn && typeof closeBtn.focus === 'function') {
      try { closeBtn.focus(); } catch (e) { /* shim */ }
    }
  }

  function close() {
    cancelled = true; // עצירת טעינה רצה אם יש
    backdrop.classList.remove('open');
    modal.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    modal.setAttribute('aria-hidden', 'true');
    if (openBtn && typeof openBtn.focus === 'function') {
      try { openBtn.focus(); } catch (e) { /* shim */ }
    }
  }

  function isOpen() {
    return modal.classList.contains('open');
  }

  backdrop.addEventListener('click', () => close());
  if (typeof doc !== 'undefined' && typeof doc.addEventListener === 'function') {
    doc.addEventListener('keydown', (ev) => {
      if (isOpen() && ev && ev.key === 'Escape') {
        if (ev.preventDefault) ev.preventDefault();
        close();
      }
    });
  }

  return { backdrop, modal, open, close, isOpen, switchTab };
}

module.exports = { createOtzariaImporter };
