// red-build/src/engine/typography/shaping-provider.js
// TYP-SHAPING-01 — Stage C (חלקי): shaping לפני שבירת השורות.
// הגשר בין ה-runtime הנעול (Unicode 18 + HarfBuzz) לבין מסלול העימוד
// החי: itemization+shaping ברמת הפריט (לפני splitTextItem), ואז פרוסות
// advance קומפקטיות לכל fragment של מילה — measureItem הוא הצרכן הקנוני
// (מקור מדידה אחד; אין מדידה שנייה אחרי ה-shaping).
//
// חוזה: כשmeasure-impl='shaped' הרוחב לשבירה הוא סכום התקדמויות הגליפים
// (unitsPerEm של הגופן שפענח את ה-cluster). שלבים D–F (re-shape שפת שורה,
// גליפים ב-PageModel, הקרנות GID) עדיין פתוחים ומתועדים ב-ISSUE_REGISTRY.
'use strict';

const { createTextItemShapingPlan } = require('./text-item-shaping-plan');
const fontResolver = require('./font-resolver');

const SHAPED_REF_IMPL = 'shaped-v1';

/** מדיניות שפה/פיצ'רים מפורשת לכל כתב (חוזה התוכנית: אין ניחוש; כתב
 * שאין לו מדיניות נכשל במפורש ב-createTextItemShapingPlan). עברית ולטינית
 * מכסות את קורפוס המוצר; כתב נוסף ייכשל עם missing-script-language מאובחן. */
const DEFAULT_LANGUAGE_BY_SCRIPT = Object.freeze({ Hebr: 'he', Latn: 'en' });
const DEFAULT_FEATURES_BY_SCRIPT = Object.freeze({
  Hebr: Object.freeze([
    Object.freeze({ tag: 'kern', value: 1 }),
    Object.freeze({ tag: 'mark', value: 1 }),
    Object.freeze({ tag: 'mkmk', value: 1 }),
    Object.freeze({ tag: 'rlig', value: 1 })
  ]),
  Latn: Object.freeze([
    Object.freeze({ tag: 'kern', value: 1 }),
    Object.freeze({ tag: 'liga', value: 1 }),
    Object.freeze({ tag: 'clig', value: 1 })
  ])
});

function fail(code, message) {
  const error = new Error(message);
  error.code = code;
  throw error;
}

/** גבול חוקי לפרוסת fragment: אסור שיחתוך EGC (בסיס+ניקוד). גבול חוקי =
 * לא בתוך אף גרפמה באופן מחמיר (ראשית גרפמה, סוף גרפמה, או מחוץ לטווח). */
function boundarySplitsGrapheme(boundary, graphemeStartsSorted, graphemesByStart) {
  // הגרפמה האחרונה שמתחילה בגבול או לפניו: אם היא מסתיימת אחריו — הגבול חותך אותה.
  let lo = 0, hi = graphemeStartsSorted.length - 1, idx = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (graphemeStartsSorted[mid] <= boundary) { idx = mid; lo = mid + 1; }
    else hi = mid - 1;
  }
  if (idx < 0) return false; // לפני הגרפמה הראשונה — חוקי (רווחים מובילים וכד')
  const g = graphemesByStart.get(graphemeStartsSorted[idx]);
  return boundary > g.start && boundary < g.end;
}

/**
 * createShapingProvider — יוצר ספק shaping לפריטי טקסט.
 * @param {object} options
 *   runtime      — פלט loadProductionTypographyRuntime (חובה; נעול ומאומת)
 *   direction    — 'rtl' | 'ltr' (בסיס הפסקה; ברירת מחדל 'rtl' — המוצר)
 *   defaultFamily — משפחת ברירת המחדל לריצות ללא fontFamily (גוף הטקסט)
 *   languageByScript / featuresByScript / variationAxesByFontId — מדיניות מפורשת
 */
function createShapingProvider(options = {}) {
  const runtime = options.runtime;
  if (!runtime || !runtime.unicode || typeof runtime.unicode.resolve !== 'function' ||
      typeof runtime.createShaper !== 'function') {
    fail('invalid-shaping-runtime', 'A pinned, verified typography runtime is required to create a shaping provider');
  }
  const direction = options.direction === 'ltr' ? 'ltr' : 'rtl';
  if (options.direction != null && options.direction !== 'ltr' && options.direction !== 'rtl') {
    fail('invalid-base-direction', 'Base direction must be ltr or rtl');
  }
  const defaultFamily = options.defaultFamily == null ? null : String(options.defaultFamily);
  const languageByScript = options.languageByScript || DEFAULT_LANGUAGE_BY_SCRIPT;
  const featuresByScript = options.featuresByScript || DEFAULT_FEATURES_BY_SCRIPT;
  // צירי וריאציה: ברירת המחדל הדטרמיניסטית לכל גופן היא "אין צירים מופעלים"
  // (האינסטנס הסטטי/ברירת המחדל של הפנים). החוזה של התוכנית דורש מערך מפורש
  // לכל fontId — ה-Proxy מספק אותו בלי למנות רישומים; מי שמפעיל וריאציות
  // יספק מפה מפורשת (עדכניות הצירים תיבדק מול getAxisInfos בחוזה).
  const variationAxesByFontId = options.variationAxesByFontId || new Proxy(Object.create(null), {
    get(target, key) {
      return key in target ? target[key] : [];
    }
  });

  const shaper = runtime.createShaper(fontResolver);
  if (!shaper || typeof shaper.shapeTextItemPlan !== 'function') {
    fail('invalid-shaper', 'runtime.createShaper did not return a usable shaper');
  }

  const stats = {
    items: 0, scriptRuns: 0, glyphs: 0, fragments: 0,
    fragmentGlyphs: 0, fragmentAdvanceUnits: 0,
    // **שלב D:** סטטיסטיקת עיצוב-מחדש שפת-שורה (מדווח ב-pipeline)
    linesShaped: 0, runsReshaped: 0, linesRebroken: 0, wordsAdjusted: 0
  };
  const shapedByItem = new Map();
  const shapedById = new Map();

  /** מעצב פריט טקסט שלם (לפני הפיצול למילים) ומחזיר רשומה קפואה לשימוש
   *  boxItemFor. כישלון — exception עם קוד (אין פילבק שקט; הפריט לא נמדד
   *  במקור אחר). styleHints.familyOverride — כותרות (familyOverridesRuns):
   *  כל הגרפמות נפענחות בגופן הרמה, כמו המדידה והתצוגה (S4.26). */
  function shapeTextItem(item, styleHints = {}) {
    if (!item || item.kind !== 'text' || !item.payload || !Array.isArray(item.payload.runs) ||
        !item.payload.runs.length) {
      fail('shaping-item-invalid', 'shapeTextItem accepts a non-empty canonical TextItem');
    }
    const cached = shapedByItem.get(item);
    if (cached) return cached;

    const familyOverride = styleHints.familyOverride == null
      ? null : String(styleHints.familyOverride);
    const plan = createTextItemShapingPlan(item, {
      bidiRuntime: runtime.unicode,
      fontResolver,
      direction,
      defaultFamily: styleHints.defaultFamily || defaultFamily || null,
      familyOverride,
      languageByScript,
      featuresByScript,
      variationAxesByFontId
    });
    const shaped = shaper.shapeTextItemPlan(plan);

    // אינדקס גרפמות לבדיקת חוקיות גבולות פרוסות (איסור חיתוך EGC).
    const graphemesByStart = new Map();
    for (const run of shaped.shapedRuns) {
      for (const g of run.graphemes) {
        if (!graphemesByStart.has(g.start)) graphemesByStart.set(g.start, { start: g.start, end: g.end });
      }
    }
    const graphemeStartsSorted = Array.from(graphemesByStart.keys()).sort((a, b) => a - b);

    let glyphTotal = 0;
    for (const run of shaped.shapedRuns) glyphTotal += run.glyphs.length;
    stats.items++;
    stats.scriptRuns += shaped.shapedRuns.length;
    stats.glyphs += glyphTotal;

    const record = Object.freeze({
      shaped,
      graphemeStartsSorted: Object.freeze(graphemeStartsSorted),
      graphemesByStart
    });
    shapedByItem.set(item, record);
    shapedById.set(item.id, record);
    return record;
  }

  /** פרוסות advance לכל fragment של מילה: רוחב הגליפים שה-cluster שלהם בטווח
   *  ה-doc של ה-fragment. הפלט קומפקטי בכוונה (מספרים + זהויות גופן) —
   *  הוא נכנס ל-payload של פריט-המילה ולכן למפתח מטמון המדידה. */
  function shapedRefForFragments(record, fragments) {
    if (!record || !record.shaped || !Array.isArray(fragments) || !fragments.length) {
      fail('shaped-ref-input-invalid', 'A shaped item record and a non-empty fragment list are required');
    }
    const runsOut = new Array(fragments.length);
    for (let k = 0; k < fragments.length; k++) {
      const f = fragments[k];
      if (!Number.isFinite(f.docStart) || !Number.isFinite(f.docEnd) || f.docEnd < f.docStart) {
        fail('shaped-fragment-range-invalid', 'Fragment document range is invalid');
      }
      // חוקיות: אף גבול אינו חותך גרפמה (base/mark נשארים יחד באותה פרוסה).
      if (boundarySplitsGrapheme(f.docStart, record.graphemeStartsSorted, record.graphemesByStart) ||
          boundarySplitsGrapheme(f.docEnd, record.graphemeStartsSorted, record.graphemesByStart)) {
        fail('shaped-fragment-splits-grapheme',
          'Fragment boundary [' + f.docStart + ',' + f.docEnd + ') splits an extended grapheme cluster');
      }
      let advanceUnits = 0;
      let glyphCount = 0;
      let font = null;
      for (const run of record.shaped.shapedRuns) {
        for (const glyph of run.glyphs) {
          if (glyph.cluster >= f.docStart && glyph.cluster < f.docEnd) {
            advanceUnits += glyph.xAdvance;
            glyphCount++;
            if (font === null) font = run.font;
            else if (font.fontId !== run.font.fontId || font.sourceHash !== run.font.sourceHash) {
              fail('shaped-fragment-font-mixed',
                'Fragment [' + f.docStart + ',' + f.docEnd + ') mixes shaped fonts (' +
                font.fontId + ' + ' + run.font.fontId + ') — per-glyph font fallback is not implemented');
            }
          }
        }
      }
      runsOut[k] = {
        fontId: font ? font.fontId : null,
        sourceHash: font ? font.sourceHash : null,
        unitsPerEm: font ? font.unitsPerEm : null,
        advanceUnits,
        glyphCount
      };
      stats.fragmentGlyphs += glyphCount;
      stats.fragmentAdvanceUnits += advanceUnits;
    }
    stats.fragments += fragments.length;
    return { impl: SHAPED_REF_IMPL, runs: runsOut };
  }

  /** רשומת ה-shaping שכבר חושבה לפריט (null אם לא עוצב) — לשימוש boxItemFor. */
  function shapedRecordFor(item) {
    return shapedByItem.get(item) || null;
  }

  /** **שלב D:** רשומת ה-shaping לפי מזהה פריט (מסלול מנוע השורות — לפי
   * sourceItemId שעל השורות; אין אחיזת אובייקט-פריט שם). */
  function shapedRecordById(itemId) {
    return shapedById.get(String(itemId)) || null;
  }

  /** **שלב D:** עיצוב מחדש של פרוסת ריצה בהקשר שורה (BOT/EOT של השורה). */
  function reshapeRun(run, opts) {
    const out = shaper.reshapeRun(run, opts);
    stats.runsReshaped++;
    return out;
  }

  /** **שלב D:** מוני מעבר השורות (מדווחים באירוע הסיכום של ה-pipeline). */
  function noteLineShaped() { stats.linesShaped++; }
  function noteWordAdjusted() { stats.wordsAdjusted++; }
  function noteLinesRebroken(n) { stats.linesRebroken += n; }

  return Object.freeze({
    SHAPED_REF_IMPL,
    shapeTextItem,
    shapedRecordFor,
    shapedRecordById,
    shapedRefForFragments,
    reshapeRun,
    noteLineShaped,
    noteWordAdjusted,
    noteLinesRebroken,
    stats: () => Object.freeze({ ...stats })
  });
}

module.exports = {
  SHAPED_REF_IMPL,
  DEFAULT_LANGUAGE_BY_SCRIPT,
  DEFAULT_FEATURES_BY_SCRIPT,
  createShapingProvider
};
