// src/ui/appearance-manager.js — מנהל הגדרות מראה ועיצוב הממשק (אופליין מלא, ללא תלויות, אפס הפעלת מנוע)
'use strict';

/**
 * מודול עצמאי לניהול 32 אפשרויות עיצוב ומראה הממשק בזמן אמת דרך תכונות data-ui-*
 * על אלמנט השורש (.app). השינויים חזותיים בלבד (CSS), נשמרים ב-localStorage
 * בלבד ואינם נוגעים בהגדרות העימוד או במנוע (תאימות מלאה לכלל F-06).
 * DOM-agnostic: מקבל doc כפרמטר ופועל גם בסביבת בדיקות Node.
 */

const APPEARANCE_STORAGE_KEY = 'imudify-ui-appearance-v1';

const DEFAULT_APPEARANCE = {
  // 1. שפה חזותית, אווירה ופלטת צבעים
  vibe: 'editorial',          // editorial | linear | indesign | hybrid
  brand: 'full',              // full | restrained | cool
  mode: 'light',              // light | dark
  surface: 'layered',         // flat | layered | elevated
  radius: 'balanced',         // sharp | balanced | soft
  // 2. טיפוגרפיה, אייקונים וצפיפות
  uiFont: 'assistant',        // assistant | heebo | rubik | noto | mixed
  editorFont: 'frank',        // frank | david | sans
  density: 'balanced',        // compact | balanced | spacious
  icons: 'thin',              // thin | medium | duotone
  // 3. הפס העליון ופס המצב
  headerLayout: 'single-scroll', // single-scroll | two-tier | wrap
  logoStyle: 'compact',       // full | compact | icon-text
  boltStyle: 'brand-gold',    // brand-gold | quiet-wake | hero-cta
  chipStyle: 'minimal',       // minimal | badges | ide
  // 4. מבנה המסך, לשוניות ומפריד
  tabsStyle: 'folder',        // underline | segmented | folder
  tabIcons: 'show',           // show | hide
  resizerStyle: 'handle',     // subtle | handle
  splitContrast: 'dark-preview', // dark-preview | soft-both
  // 5. לשונית העורך
  editorFrame: 'card',        // card | edge
  editorToolbar: 'slim',      // slim | card
  breakBadges: 'subtle',      // subtle | bold
  // 6. פאנל ההגדרות
  settingsStyle: 'cards',     // cards | inspector
  stickySearch: 'on',         // on | off
  checkboxStyle: 'toggle',    // toggle | square
  fieldLayout: 'inline',      // inline | stacked
  resetBtnStyle: 'muted',     // muted | hover | framed
  imudPickerStyle: 'featured', // featured | compact
  subpanelsStyle: 'distinct', // distinct | unified
  // 7. תצוגה מקדימה ועורך תיבות שער
  previewBarStyle: 'grouped', // grouped | floating-zoom | clean-row
  canvasBg: 'studio-gray',    // studio-gray | warm-dots | navy-lightbox | soft-light
  pageShadow: 'realistic',    // realistic | minimal
  placeholderStyle: 'shimmer', // shimmer | quiet
  highlightStyle: 'pulse',    // pulse | sharp
  shaarEditorStyle: 'cad',    // cad | brand-gold
  // 8. לשונית הבדיקה והמלצות
  tableStyle: 'airy',         // airy | dense-zebra
  severityStyle: 'pastel',    // pastel | dot | solid
  diffLayout: 'side-by-side', // side-by-side | stacked
  // 9. אנימציות
  motion: 'snappy'            // snappy | smooth | minimal
};

const ATTR_MAP = {
  vibe: 'data-ui-vibe',
  brand: 'data-ui-brand',
  mode: 'data-ui-mode',
  surface: 'data-ui-surface',
  radius: 'data-ui-radius',
  uiFont: 'data-ui-font',
  editorFont: 'data-ui-editor-font',
  density: 'data-ui-density',
  icons: 'data-ui-icons',
  headerLayout: 'data-ui-header',
  logoStyle: 'data-ui-logo',
  boltStyle: 'data-ui-bolt',
  chipStyle: 'data-ui-chips',
  tabsStyle: 'data-ui-tabs',
  tabIcons: 'data-ui-tab-icons',
  resizerStyle: 'data-ui-resizer',
  splitContrast: 'data-ui-split-contrast',
  editorFrame: 'data-ui-editor-frame',
  editorToolbar: 'data-ui-editor-toolbar',
  breakBadges: 'data-ui-break-badges',
  settingsStyle: 'data-ui-settings-style',
  stickySearch: 'data-ui-sticky-search',
  checkboxStyle: 'data-ui-checkbox',
  fieldLayout: 'data-ui-field-layout',
  resetBtnStyle: 'data-ui-reset-btn',
  imudPickerStyle: 'data-ui-imud-picker',
  subpanelsStyle: 'data-ui-subpanels',
  previewBarStyle: 'data-ui-preview-bar',
  canvasBg: 'data-ui-canvas-bg',
  pageShadow: 'data-ui-page-shadow',
  placeholderStyle: 'data-ui-placeholder',
  highlightStyle: 'data-ui-highlight',
  shaarEditorStyle: 'data-ui-shaar-editor',
  tableStyle: 'data-ui-table',
  severityStyle: 'data-ui-severity',
  diffLayout: 'data-ui-diff',
  motion: 'data-ui-motion'
};

/** **תוסף אוצריא (2026-12-02):** פריסט הסנכרון — צבעי M3 ומצב בהיר/כהה
 * מסונכרנים אוטומטית מאוצריא (plugin.boot + theme.changed). מוצג בראש המגירה
 * רק במצב תוסף (otzariaMode) — מחוץ לאוצריא הרשימה נשארת כמו שהיא. */
const OTZARIA_SYNC_PRESET = {
  id: 'otzaria-sync',
  label: 'ערכת אוצריא',
  desc: 'צבעים ומצב בהיר/כהה מסונכרנים אוטומטית מאוצריא',
  swatch: ['var(--otz-surface, #FFFBFE)', 'var(--otz-primary, #6750A4)', 'var(--otz-secondary, #625B71)'],
  values: { ...DEFAULT_APPEARANCE, vibe: 'otzaria', mode: 'light' }
};

const APPEARANCE_PRESETS = [
  {
    id: 'editorial-warm',
    label: 'הוצאה תורנית',
    desc: 'שמנת, כחול-דיו וזהב בהרמוניה עם הלוגו',
    swatch: ['#FAF8F3', '#1B2A41', '#C5A467'],
    values: { ...DEFAULT_APPEARANCE }
  },
  {
    id: 'studio-clean',
    label: 'סטודיו הייטקי',
    desc: 'נקי, חד, מונוכרומטי עם הדגשת מותג ממוקדת',
    swatch: ['#FFFFFF', '#1B2A41', '#E2E8F0'],
    values: {
      ...DEFAULT_APPEARANCE,
      vibe: 'linear', brand: 'restrained', mode: 'light', surface: 'flat', radius: 'balanced',
      uiFont: 'heebo', tabsStyle: 'segmented', chipStyle: 'minimal', settingsStyle: 'inspector',
      previewBarStyle: 'floating-zoom', canvasBg: 'soft-light', splitContrast: 'soft-both',
      resetBtnStyle: 'hover', pageShadow: 'minimal'
    }
  },
  {
    id: 'print-pro',
    label: 'תחנת דפוס',
    desc: 'קומפקטי, ניטרלי ותכליתי לעבודה ממושכת',
    swatch: ['#F1F3F5', '#2B3A4E', '#64748B'],
    values: {
      ...DEFAULT_APPEARANCE,
      vibe: 'indesign', brand: 'cool', mode: 'light', surface: 'flat', radius: 'sharp',
      uiFont: 'assistant', density: 'compact', headerLayout: 'two-tier', chipStyle: 'ide',
      tabsStyle: 'underline', settingsStyle: 'inspector', checkboxStyle: 'square',
      tableStyle: 'dense-zebra', canvasBg: 'studio-gray', motion: 'minimal'
    }
  },
  {
    id: 'dark-lightbox',
    label: 'שולחן אור כהה',
    desc: 'ממשק נייבי-פחם שמבליט את עמודי הספר הלבנים',
    swatch: ['#0F172A', '#1E293B', '#D4B373'],
    values: {
      ...DEFAULT_APPEARANCE,
      vibe: 'editorial', brand: 'full', mode: 'dark', surface: 'layered', radius: 'balanced',
      uiFont: 'assistant', boltStyle: 'brand-gold', canvasBg: 'navy-lightbox',
      splitContrast: 'dark-preview', shaarEditorStyle: 'brand-gold'
    }
  }
];

const SCHEMA_SECTIONS = [
  {
    id: 'palette',
    title: '1. שפה חזותית, אווירה וצבעים',
    open: true,
    controls: [
      { key: 'vibe', label: '1. אופי כללי', type: 'select', options: [
        ['editorial', 'הוצאה תורנית מודרנית (חמים)'],
        ['linear', 'סטודיו הייטקי מדויק (נקי)'],
        ['indesign', 'תחנת עבודה לדפוס (ניטרלי)'],
        ['hybrid', 'שילוב (בר מותג חמים + פאנלים נקיים)'],
        ['otzaria', 'ערכת אוצריא (מסונכרן אוטומטית)']
      ]},
      { key: 'brand', label: '2. חיבור לצבעי הלוגו', type: 'segmented', options: [
        ['full', 'מלא והרמוני'],
        ['restrained', 'מאופק'],
        ['cool', 'קר-מודרני']
      ]},
      { key: 'mode', label: '3. מצב תאורה', type: 'segmented', options: [
        ['light', 'בהיר'],
        ['dark', 'כהה']
      ]},
      { key: 'surface', label: '4. סגנון משטחים ועומק', type: 'segmented', options: [
        ['flat', 'שטוח וחד'],
        ['layered', 'שכבות רכות'],
        ['elevated', 'כרטיסים בולטים']
      ]},
      { key: 'radius', label: '5. עיגול פינות', type: 'segmented', options: [
        ['sharp', 'חד (3px)'],
        ['balanced', 'מאוזן (7px)'],
        ['soft', 'רך (11px)']
      ]}
    ]
  },
  {
    id: 'typography',
    title: '2. טיפוגרפיה, אייקונים וצפיפות',
    controls: [
      { key: 'uiFont', label: '6. גופן ממשק (מקומי)', type: 'select', options: [
        ['assistant', 'Assistant — נקי וחסכוני'],
        ['heebo', 'Heebo — גיאומטרי יציב'],
        ['rubik', 'Rubik — מעוגל וחם'],
        ['noto', 'Noto Sans Hebrew — קלאסי'],
        ['mixed', 'שילוב (Heebo כותרות + Assistant שדות)']
      ]},
      { key: 'editorFont', label: '7. גופן עורך הטקסט', type: 'segmented', options: [
        ['frank', 'Frank Ruhl'],
        ['david', 'David Libre'],
        ['sans', 'גופן ממשק']
      ]},
      { key: 'density', label: '8. צפיפות מידע וריווח', type: 'segmented', options: [
        ['compact', 'קומפקטי'],
        ['balanced', 'מאוזן'],
        ['spacious', 'מרווח']
      ]},
      { key: 'icons', label: '9. סגנון אייקוני SVG', type: 'segmented', options: [
        ['thin', 'קו דק'],
        ['medium', 'קו בינוני'],
        ['duotone', 'דו-גווני']
      ]}
    ]
  },
  {
    id: 'header',
    title: '3. פס עליון ופס מצב',
    controls: [
      { key: 'headerLayout', label: '10. פריסת הבר העליון', type: 'select', options: [
        ['single-scroll', 'שורה אחת היררכית (גלילת צ׳יפים חלקה)'],
        ['two-tier', '2 קומות דקות (מיתוג מעל פס טלמטריה)'],
        ['wrap', 'שורה מתרחבת (flex-wrap ללא חיתוך)']
      ]},
      { key: 'logoStyle', label: '11. תצוגת הלוגו', type: 'segmented', options: [
        ['full', 'מלא נוכח'],
        ['compact', 'קומפקטי'],
        ['icon-text', 'אייקון + שם']
      ]},
      { key: 'boltStyle', label: '12. כפתור עימוד ⚡', type: 'select', options: [
        ['brand-gold', 'כחול-מותג רגיל / זהב פועם בהמתנה'],
        ['quiet-wake', 'שקט רגיל / מתעורר בצבע חד בהמתנה'],
        ['hero-cta', 'CTA מובלט תמיד + מסגרת פועמת']
      ]},
      { key: 'chipStyle', label: '13. סגנון הצ׳יפים', type: 'segmented', options: [
        ['minimal', 'שקטים'],
        ['badges', 'תגיות פסטל'],
        ['ide', 'פס IDE']
      ]}
    ]
  },
  {
    id: 'workspace',
    title: '4. לשוניות, מפריד וחלוקת מסך',
    controls: [
      { key: 'tabsStyle', label: '14. סגנון סרגל הלשוניות', type: 'segmented', options: [
        ['underline', 'קו תחתון'],
        ['segmented', 'מקוטע'],
        ['folder', 'תיקייה']
      ]},
      { key: 'tabIcons', label: '14ד. אייקונים בלשוניות', type: 'segmented', options: [
        ['show', 'מוצגים'],
        ['hide', 'טקסט בלבד']
      ]},
      { key: 'resizerStyle', label: '15. מפריד הגרירה', type: 'segmented', options: [
        ['subtle', 'קו דקיק'],
        ['handle', 'פס + ידית אחיזה']
      ]},
      { key: 'splitContrast', label: '16. הבחנה עבודה ↔ תצוגה', type: 'segmented', options: [
        ['dark-preview', 'תצוגה כהה'],
        ['soft-both', 'שני הצדדים בהירים']
      ]}
    ]
  },
  {
    id: 'editor',
    title: '5. לשונית העורך',
    controls: [
      { key: 'editorFrame', label: '17. שטח הכתיבה', type: 'segmented', options: [
        ['card', 'דף ממוסגר'],
        ['edge', 'שטח מלא']
      ]},
      { key: 'editorToolbar', label: '18. סרגל כלי העורך', type: 'segmented', options: [
        ['slim', 'פס כלים דק'],
        ['card', 'כרטיס מובחן']
      ]},
      { key: 'breakBadges', label: '19. תגי שבירות עמוד ⏎', type: 'segmented', options: [
        ['subtle', 'עדינים'],
        ['bold', 'בולטים וחדים']
      ]}
    ]
  },
  {
    id: 'settings',
    title: '6. פאנל ההגדרות (328 פקדים)',
    controls: [
      { key: 'settingsStyle', label: '20. מבנה האקורדיון', type: 'segmented', options: [
        ['cards', 'כרטיסים נפרדים'],
        ['inspector', 'רשימת Inspector']
      ]},
      { key: 'stickySearch', label: '20ג. שורת חיפוש דבוקה', type: 'segmented', options: [
        ['on', 'דבוקה לראש'],
        ['off', 'נגללת']
      ]},
      { key: 'checkboxStyle', label: '21. סגנון תיבות סימון', type: 'segmented', options: [
        ['toggle', 'מתג החלקה'],
        ['square', 'ריבוע V חד']
      ]},
      { key: 'fieldLayout', label: '21ג. פריסת שורת הגדרה', type: 'segmented', options: [
        ['inline', 'שורה אחת'],
        ['stacked', 'תווית מעל פקד']
      ]},
      { key: 'resetBtnStyle', label: '22. כפתור איפוס ↺', type: 'segmented', options: [
        ['muted', 'שקט תמיד'],
        ['hover', 'במעבר עכבר'],
        ['framed', 'מסגרת ברורה']
      ]},
      { key: 'imudPickerStyle', label: '23. בורר IMUD וסגנונות', type: 'segmented', options: [
        ['featured', 'כרטיס בולט'],
        ['compact', 'פס קומפקטי']
      ]},
      { key: 'subpanelsStyle', label: '24. הרחבות, גופנים ומגבלות', type: 'segmented', options: [
        ['distinct', 'כרטיסים מובחנים'],
        ['unified', 'אחיד עם האקורדיון']
      ]}
    ]
  },
  {
    id: 'preview',
    title: '7. התצוגה המקדימה ותיבות השער',
    controls: [
      { key: 'previewBarStyle', label: '25. סרגל התצוגה', type: 'select', options: [
        ['grouped', '3 קבוצות מופרדות (תצוגה | ניווט | ייצוא)'],
        ['floating-zoom', 'סרגל כמוסות צף (Floating Dock)'],
        ['clean-row', 'שורה אחת אוורירית']
      ]},
      { key: 'canvasBg', label: '26. רקע שולחן העמודים', type: 'select', options: [
        ['studio-gray', 'אפור-סטודיו חלק'],
        ['warm-dots', 'אפור-אבן חם + נקודות עדינות'],
        ['navy-lightbox', 'נייבי-פחם עמוק (שולחן אור)'],
        ['soft-light', 'אפור בהיר מאוד']
      ]},
      { key: 'pageShadow', label: '27. צל עמודי הספר', type: 'segmented', options: [
        ['realistic', 'צל נייר עשיר'],
        ['minimal', 'צל נקי מינימלי']
      ]},
      { key: 'placeholderStyle', label: '27ג. עמודי טעינה וירטואליים', type: 'segmented', options: [
        ['shimmer', 'הנצנצות עדינה'],
        ['quiet', 'מסגרת שקטה']
      ]},
      { key: 'highlightStyle', label: '27ד. הדגשות איתור/סמן', type: 'segmented', options: [
        ['pulse', 'פעימה עדינה'],
        ['sharp', 'הדגשה חדה']
      ]},
      { key: 'shaarEditorStyle', label: '28. עורך תיבות שער', type: 'segmented', options: [
        ['cad', 'כחול CAD + ריבוע'],
        ['brand-gold', 'זהב מותג + עגול']
      ]}
    ]
  },
  {
    id: 'testing-motion',
    title: '8. לשונית הבדיקה ואנימציות',
    controls: [
      { key: 'tableStyle', label: '29. טבלאות ממצאים ופרקים', type: 'segmented', options: [
        ['airy', 'אוורירית + דבוקה'],
        ['dense-zebra', 'דחוסה + פסי זברה']
      ]},
      { key: 'severityStyle', label: '30. תגי חומרה', type: 'segmented', options: [
        ['pastel', 'פסטל רך'],
        ['dot', 'נקודה + טקסט'],
        ['solid', 'מלא ובולט']
      ]},
      { key: 'diffLayout', label: '31. תצוגת Diff בהמלצות', type: 'segmented', options: [
        ['side-by-side', 'צד-לצד'],
        ['stacked', 'לפני מעל אחרי']
      ]},
      { key: 'motion', label: '32. קצב אנימציות', type: 'segmented', options: [
        ['snappy', 'זריז (120ms)'],
        ['smooth', 'חלק (200ms)'],
        ['minimal', 'מינימלי']
      ]}
    ]
  }
];

// ---- אייקוני SVG מקומיים בלבד (HTML5 inline SVG ללא URL חיצוני — K-9 / F-03) ----
const ICON_PATHS = {
  palette: '<circle cx="12" cy="12" r="9" class="ico-fill"/><circle cx="8.5" cy="10" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="7.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="10" r="1.2" fill="currentColor" stroke="none"/><path d="M12 21a9 9 0 1 1 9-9c0 1.8-1.2 3-3 3h-1.8a1.7 1.7 0 0 0-1.2 2.9c.7.7.3 2.1-1 2.6-.6.3-1.3.5-2 .5Z"/>',
  editor: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" class="ico-fill"/>',
  settings: '<circle cx="12" cy="12" r="3" class="ico-fill"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
  testing: '<circle cx="11" cy="11" r="7" class="ico-fill"/><path d="m21 21-4.3-4.3"/><path d="m8.5 11 1.7 1.7 3.3-3.4"/>',
  sun: '<circle cx="12" cy="12" r="4" class="ico-fill"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" class="ico-fill"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  scrollV: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',
  scrollH: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
  spread: '<path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v18H4.5A2.5 2.5 0 0 1 2 18.5Z" class="ico-fill"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v18h7.5a2.5 2.5 0 0 0 2.5-2.5Z" class="ico-fill"/>',
  singlePage: '<rect x="5" y="3" width="14" height="18" rx="2" class="ico-fill"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  zoomIn: '<circle cx="11" cy="11" r="7" class="ico-fill"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>',
  zoomOut: '<circle cx="11" cy="11" r="7" class="ico-fill"/><path d="m21 21-4.3-4.3M8 11h6"/>',
  fitWidth: '<path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4M3 5v14M21 5v14"/>',
  jump: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  html: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16"/>',
  pdf: '<path d="M6 2h8l5 5v15H6Z" class="ico-fill"/><path d="M14 2v5h5M9 13h6M9 17h4"/>',
  zip: '<rect x="4" y="4" width="16" height="16" rx="2" class="ico-fill"/><path d="M12 4v16M10 8h4M10 12h4M10 16h4"/>'
};

/** יוצר אלמנט span עם אייקון SVG מקומי (תואם גם Node DOM-shim). */
function createUiIcon(doc, name, size) {
  const span = doc.createElement('span');
  span.className = `ui-ico ui-ico--${name}`;
  span.setAttribute('aria-hidden', 'true');
  const px = size || 15;
  const inner = ICON_PATHS[name] || '';
  if (inner && 'innerHTML' in span) {
    span.innerHTML = `<svg viewBox="0 0 24 24" width="${px}" height="${px}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  }
  return span;
}

const VALID_VALUES = {};
for (const sec of SCHEMA_SECTIONS) {
  for (const ctl of sec.controls) {
    VALID_VALUES[ctl.key] = new Set(ctl.options.map((o) => o[0]));
  }
}

function sanitizeConfig(raw) {
  const out = { ...DEFAULT_APPEARANCE };
  if (!raw || typeof raw !== 'object') return out;
  for (const key of Object.keys(DEFAULT_APPEARANCE)) {
    const val = raw[key];
    if (typeof val === 'string' && VALID_VALUES[key] && VALID_VALUES[key].has(val)) {
      out[key] = val;
    }
  }
  return out;
}

function loadSavedConfig() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return { ...DEFAULT_APPEARANCE };
    const raw = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APPEARANCE };
    return sanitizeConfig(JSON.parse(raw));
  } catch (e) {
    return { ...DEFAULT_APPEARANCE };
  }
}

/** **תוסף אוצריא:** האם יש העדפת מראה שמורה אצל המשתמש (localStorage) —
 * אתחול ראשון בתוסף (אין ערך שמור) ⇒ ברירת המחדל היא ערכת אוצריא. */
function hasSavedConfig() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(APPEARANCE_STORAGE_KEY) != null;
  } catch (e) { return false; }
}

function saveConfig(cfg) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(cfg));
    }
  } catch (e) { /* אחסון חסום — המראה נשמר לסשן הנוכחי */ }
}

/**
 * יצירת מנהל המראה (לחצן עליון + מגירה צדדית עם כל 32 האפשרויות, פריסטים, איפוס וייצוא/ייבוא JSON).
 * @param {Document} doc
 * @param {{ appRoot: HTMLElement, onChange?: (key: string|null, cfg: object) => void }} opts
 */
function createAppearanceManager(doc, opts = {}) {
  const appRoot = opts.appRoot;
  const onChange = typeof opts.onChange === 'function' ? opts.onChange : null;
  // **תוסף אוצריא:** otzariaMode — הפריסט וברירת המחדל של אוצריא בראש הרשימה;
  // מחוץ לאוצריא (!otzariaMode) הכל זהה לחלוטין לקודם (editorial).
  const otzariaMode = !!opts.otzariaMode;
  const storageAdapter = (opts.storageAdapter && typeof opts.storageAdapter.save === 'function') ? opts.storageAdapter : null;
  let config = loadSavedConfig();
  if (otzariaMode && !hasSavedConfig()) {
    config = { ...config, vibe: 'otzaria' }; // אתחול ראשון בתוסף — ערכת אוצריא
  }
  const presetsList = otzariaMode
    ? [{ ...OTZARIA_SYNC_PRESET, values: { ...DEFAULT_APPEARANCE, vibe: 'otzaria', mode: config.mode } }, ...APPEARANCE_PRESETS]
    : APPEARANCE_PRESETS;
  let isOpen = false;

  /** שמירה: localStorage + (במצב אוצריא) גם אחסון התוסף דרך המתאם. */
  const persistCfg = (cfg) => {
    saveConfig(cfg);
    if (storageAdapter) {
      try { storageAdapter.save(cfg); } catch (e) { /* אחסון התוסף חסום — המראה נשמר מקומית */ }
    }
  };

  // מפת בקרי המגירה לסנכרון דו-כיווני (פריסט / איפוס / ייבוא)
  const controlSyncers = new Map();
  let modeQuickBtn = null;

  function applyToDom() {
    if (!appRoot || !appRoot.setAttribute) return;
    for (const [key, attr] of Object.entries(ATTR_MAP)) {
      appRoot.setAttribute(attr, config[key]);
    }
    try {
      if (doc && doc.documentElement && doc.documentElement.setAttribute) {
        doc.documentElement.setAttribute('data-ui-mode', config.mode);
      }
    } catch (e) { /* Node shim */ }
  }

  function syncControls() {
    for (const [key, fn] of controlSyncers) fn(config[key]);
    if (modeQuickBtn) {
      const dark = config.mode === 'dark';
      modeQuickBtn.setAttribute('aria-label', dark ? 'מעבר למצב בהיר' : 'מעבר למצב כהה');
      modeQuickBtn.title = dark ? 'מעבר למצב בהיר' : 'מעבר למצב כהה';
      modeQuickBtn.textContent = '';
      modeQuickBtn.appendChild(createUiIcon(doc, dark ? 'sun' : 'moon', 15));
      const lbl = doc.createElement('span');
      lbl.className = 'btn-label';
      lbl.textContent = dark ? 'בהיר' : 'כהה';
      modeQuickBtn.appendChild(lbl);
    }
  }

  function setOption(key, value) {
    if (!VALID_VALUES[key] || !VALID_VALUES[key].has(value)) return false;
    if (config[key] === value) return true;
    config = { ...config, [key]: value };
    applyToDom();
    persistCfg(config);
    syncControls();
    if (onChange) onChange(key, { ...config });
    return true;
  }

  function applyPreset(presetId) {
    const p = presetsList.find((x) => x.id === presetId);
    if (!p) return false;
    config = sanitizeConfig(p.values);
    applyToDom();
    persistCfg(config);
    syncControls();
    if (onChange) onChange(null, { ...config });
    return true;
  }

  function reset() {
    config = { ...DEFAULT_APPEARANCE, ...(otzariaMode ? { vibe: 'otzaria' } : {}) };
    applyToDom();
    persistCfg(config);
    syncControls();
    if (onChange) onChange(null, { ...config });
    return true;
  }

  function exportJson() {
    return JSON.stringify({ format: 'imudify-ui-appearance', version: 1, appearance: config }, null, 2);
  }

  function importJson(jsonText) {
    const parsed = typeof jsonText === 'string' ? JSON.parse(jsonText) : jsonText;
    const raw = (parsed && parsed.appearance && typeof parsed.appearance === 'object') ? parsed.appearance : parsed;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      throw new Error('מבנה JSON לא תקין');
    }
    config = sanitizeConfig(raw);
    applyToDom();
    persistCfg(config);
    syncControls();
    if (onChange) onChange(null, { ...config });
    return { ...config };
  }

  /** **תוסף אוצריא:** החלת ערכים שנטענו א-סינכרונית מאחסון התוסף (storage.get)
   * — דרך sanitizeConfig (הגנה מקלט לא תקין). החלה טהורה; לא כותבת חזרה. */
  function hydrateConfig(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    config = sanitizeConfig(raw);
    applyToDom();
    syncControls();
    if (onChange) onChange(null, { ...config });
    return true;
  }

  /** **תוסף אוצריא:** סנכרון מצב בהיר/כהה מהמארח — רק כשה-vibe הוא 'otzaria'
   * (בחירה ידנית של המשתמש במצב אחר נשמרת ואינה נדרסת). */
  function syncHostTheme(theme) {
    if (!theme || config.vibe !== 'otzaria') return false;
    const nextMode = theme.mode === 'dark' ? 'dark' : 'light';
    if (config.mode === nextMode) return true;
    return setOption('mode', nextMode);
  }

  // ---- לחצן הפתיחה בבר העליון ----
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'btn btn--appearance';
  button.dataset.action = 'open-appearance';
  button.setAttribute('aria-label', 'הגדרות מראה ועיצוב הממשק');
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-expanded', 'false');
  button.title = 'התאמת מראה הממשק (צבעים, גופנים, צפיפות, פריסה ועוד)';
  button.appendChild(createUiIcon(doc, 'palette', 15));
  const btnLbl = doc.createElement('span');
  btnLbl.className = 'btn-label';
  btnLbl.textContent = 'מראה';
  button.appendChild(btnLbl);

  // ---- רקע הצללה + מגירה צדדית ----
  const backdrop = doc.createElement('div');
  backdrop.className = 'appearance-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');

  const drawer = doc.createElement('aside');
  drawer.className = 'appearance-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-label', 'הגדרות מראה ועיצוב הממשק');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.dir = 'rtl';

  // כותרת המגירה
  const head = doc.createElement('div');
  head.className = 'appearance-head';
  const headTitleWrap = doc.createElement('div');
  headTitleWrap.className = 'appearance-title-wrap';
  const headTitle = doc.createElement('h2');
  headTitle.className = 'appearance-title';
  headTitle.textContent = 'הגדרות מראה הממשק';
  const headSub = doc.createElement('div');
  headSub.className = 'appearance-sub';
  headSub.textContent = 'כל 32 האפשרויות בזמן אמת · נשמר אוטומטית בדפדפן (לא משנה עימוד)';
  headTitleWrap.appendChild(headTitle);
  headTitleWrap.appendChild(headSub);

  const headActions = doc.createElement('div');
  headActions.className = 'appearance-head-actions';

  modeQuickBtn = doc.createElement('button');
  modeQuickBtn.type = 'button';
  modeQuickBtn.className = 'btn btn--ghost appearance-quick-mode';
  modeQuickBtn.addEventListener('click', () => setOption('mode', config.mode === 'dark' ? 'light' : 'dark'));

  const resetBtn = doc.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'btn btn--ghost btn--icon';
  resetBtn.setAttribute('aria-label', 'איפוס מראה לברירת המחדל');
  resetBtn.title = 'איפוס כל הגדרות המראה לברירת המחדל';
  resetBtn.appendChild(createUiIcon(doc, 'reset', 15));
  resetBtn.addEventListener('click', () => {
    reset();
    setDrawerStatus('כל הגדרות המראה אופסו לברירת המחדל.');
  });

  const closeBtn = doc.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn btn--ghost btn--icon';
  closeBtn.setAttribute('aria-label', 'סגור הגדרות מראה');
  closeBtn.title = 'סגירה (Escape)';
  closeBtn.appendChild(createUiIcon(doc, 'close', 15));
  closeBtn.addEventListener('click', () => close());

  headActions.appendChild(modeQuickBtn);
  headActions.appendChild(resetBtn);
  headActions.appendChild(closeBtn);
  head.appendChild(headTitleWrap);
  head.appendChild(headActions);
  drawer.appendChild(head);

  // גוף גליל של המגירה
  const body = doc.createElement('div');
  body.className = 'appearance-body';

  // ---- פריסטים מהירים ----
  const presetsWrap = doc.createElement('div');
  presetsWrap.className = 'appearance-presets-wrap';
  const presetsLabel = doc.createElement('div');
  presetsLabel.className = 'appearance-section-label';
  presetsLabel.textContent = 'ערכות עיצוב מוכנות (לחיצה אחת)';
  presetsWrap.appendChild(presetsLabel);

  const presetsGrid = doc.createElement('div');
  presetsGrid.className = 'appearance-presets';
  for (const p of presetsList) {
    const card = doc.createElement('button');
    card.type = 'button';
    card.className = 'appearance-preset';
    card.dataset.preset = p.id;
    card.setAttribute('aria-label', `החל ערכת מראה: ${p.label} — ${p.desc}`);
    const dots = doc.createElement('span');
    dots.className = 'appearance-swatches';
    dots.setAttribute('aria-hidden', 'true');
    for (const hex of p.swatch) {
      const dot = doc.createElement('span');
      dot.className = 'appearance-swatch';
      if (dot.style) dot.style.background = hex;
      dots.appendChild(dot);
    }
    const name = doc.createElement('span');
    name.className = 'appearance-preset-name';
    name.textContent = p.label;
    const desc = doc.createElement('span');
    desc.className = 'appearance-preset-desc';
    desc.textContent = p.desc;
    card.appendChild(dots);
    card.appendChild(name);
    card.appendChild(desc);
    card.addEventListener('click', () => {
      applyPreset(p.id);
      setDrawerStatus(`הוחלה ערכת «${p.label}».`);
    });
    presetsGrid.appendChild(card);
  }
  presetsWrap.appendChild(presetsGrid);
  body.appendChild(presetsWrap);

  // ---- 8 קבוצות האפשרויות (כל 32 סעיפי השאלון) ----
  const groupsWrap = doc.createElement('div');
  groupsWrap.className = 'appearance-groups';

  for (const sec of SCHEMA_SECTIONS) {
    const det = doc.createElement('details');
    det.className = 'appearance-group';
    if (sec.open) det.open = true;
    const sum = doc.createElement('summary');
    sum.className = 'appearance-group-head';
    sum.textContent = sec.title;
    det.appendChild(sum);

    const list = doc.createElement('div');
    list.className = 'appearance-group-body';

    for (const ctl of sec.controls) {
      const row = doc.createElement('div');
      row.className = 'appearance-field';

      const lbl = doc.createElement('label');
      lbl.className = 'appearance-field-label';
      lbl.textContent = ctl.label;
      const inputId = `ui-opt-${ctl.key}`;

      if (ctl.type === 'select') {
        lbl.setAttribute('for', inputId);
        row.appendChild(lbl);
        const sel = doc.createElement('select');
        sel.className = 'appearance-select';
        sel.setAttribute('id', inputId);
        sel.setAttribute('aria-label', ctl.label);
        for (const [val, txt] of ctl.options) {
          const o = doc.createElement('option');
          o.setAttribute('value', val);
          o.textContent = txt;
          sel.appendChild(o);
        }
        sel.value = config[ctl.key];
        sel.addEventListener('change', () => setOption(ctl.key, sel.value));
        row.appendChild(sel);
        controlSyncers.set(ctl.key, (v) => { sel.value = v; });
      } else {
        row.appendChild(lbl);
        const seg = doc.createElement('div');
        seg.className = 'appearance-seg';
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', ctl.label);
        const segBtns = [];
        for (const [val, txt] of ctl.options) {
          const b = doc.createElement('button');
          b.type = 'button';
          b.className = 'appearance-seg-btn';
          b.dataset.value = val;
          b.textContent = txt;
          b.setAttribute('aria-label', `${ctl.label}: ${txt}`);
          b.setAttribute('aria-pressed', config[ctl.key] === val ? 'true' : 'false');
          b.addEventListener('click', () => setOption(ctl.key, val));
          seg.appendChild(b);
          segBtns.push(b);
        }
        row.appendChild(seg);
        controlSyncers.set(ctl.key, (v) => {
          for (const b of segBtns) {
            const on = b.dataset.value === v;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          }
        });
      }

      list.appendChild(row);
    }

    det.appendChild(list);
    groupsWrap.appendChild(det);
  }
  body.appendChild(groupsWrap);

  // ---- ייצוא / ייבוא JSON של הגדרות מראה (אופליין מלא) ----
  const ioDet = doc.createElement('details');
  ioDet.className = 'appearance-group appearance-io';
  const ioSum = doc.createElement('summary');
  ioSum.className = 'appearance-group-head';
  ioSum.textContent = 'העתקה / העברה בין מחשבים (JSON)';
  ioDet.appendChild(ioSum);

  const ioBody = doc.createElement('div');
  ioBody.className = 'appearance-group-body';
  const ioArea = doc.createElement('textarea');
  ioArea.className = 'appearance-json';
  ioArea.setAttribute('aria-label', 'הגדרות מראה בפורמט JSON');
  ioArea.setAttribute('placeholder', 'לחץ «ייצא נוכחי» כדי להציג JSON, או הדבק כאן JSON ולחץ «החל»');
  ioArea.dir = 'ltr';

  const ioBar = doc.createElement('div');
  ioBar.className = 'appearance-io-bar';
  const btnDump = doc.createElement('button');
  btnDump.type = 'button';
  btnDump.className = 'btn btn--ghost';
  btnDump.textContent = 'ייצא נוכחי';
  btnDump.setAttribute('aria-label', 'הצג והעתק JSON של הגדרות המראה הנוכחיות');
  btnDump.addEventListener('click', () => {
    const json = exportJson();
    ioArea.value = json;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(json).catch(() => {});
      }
    } catch (e) { /* clipboard אופציונלי */ }
    setDrawerStatus('הגדרות המראה יוצאו לתיבה (והועתקו אם הדפדפן מתיר).');
  });

  const btnApplyJson = doc.createElement('button');
  btnApplyJson.type = 'button';
  btnApplyJson.className = 'btn';
  btnApplyJson.textContent = 'החל JSON';
  btnApplyJson.setAttribute('aria-label', 'החל הגדרות מראה מה-JSON שבתיבה');
  btnApplyJson.addEventListener('click', () => {
    try {
      importJson(ioArea.value);
      setDrawerStatus('הגדרות המראה מה-JSON הוחלו ונשמרו.');
    } catch (e) {
      setDrawerStatus('ייבוא JSON נכשל: ' + (e && e.message ? e.message : 'טקסט לא תקין'));
    }
  });

  ioBar.appendChild(btnDump);
  ioBar.appendChild(btnApplyJson);
  ioBody.appendChild(ioArea);
  ioBody.appendChild(ioBar);
  ioDet.appendChild(ioBody);
  body.appendChild(ioDet);

  drawer.appendChild(body);

  // סטטוס בתחתית המגירה
  const drawerStatus = doc.createElement('div');
  drawerStatus.className = 'appearance-status';
  drawerStatus.setAttribute('role', 'status');
  drawerStatus.setAttribute('aria-live', 'polite');
  drawer.appendChild(drawerStatus);

  function setDrawerStatus(msg) {
    drawerStatus.textContent = String(msg || '');
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    drawer.classList.add('open');
    backdrop.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    button.setAttribute('aria-expanded', 'true');
    if (closeBtn && typeof closeBtn.focus === 'function') closeBtn.focus();
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    button.setAttribute('aria-expanded', 'false');
    if (button && typeof button.focus === 'function') button.focus();
  }

  function toggle() {
    if (isOpen) close(); else open();
  }

  button.addEventListener('click', toggle);
  backdrop.addEventListener('click', close);
  if (typeof doc !== 'undefined' && typeof doc.addEventListener === 'function') {
    doc.addEventListener('keydown', (ev) => {
      if (isOpen && ev && ev.key === 'Escape') {
        if (ev.preventDefault) ev.preventDefault();
        close();
      }
    });
  }

  // החלה ראשונית
  applyToDom();
  syncControls();

  return {
    button,
    drawer,
    backdrop,
    open,
    close,
    toggle,
    isOpen: () => isOpen,
    getConfig: () => ({ ...config }),
    setOption,
    applyPreset,
    reset,
    exportJson,
    importJson,
    hydrateConfig,
    syncHostTheme
  };
}

module.exports = {
  createAppearanceManager,
  createUiIcon,
  DEFAULT_APPEARANCE,
  APPEARANCE_PRESETS,
  APPEARANCE_STORAGE_KEY
};
