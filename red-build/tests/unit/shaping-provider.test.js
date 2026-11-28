// red-build/tests/unit/shaping-provider.test.js
// TYP-SHAPING-01 — Stage C (shaping before line-break; measure-impl='shaped'):
// ספק ה-shaping, צריכת shapedRef ב-measureItem (מקור מדידה אחד), שומרים,
// דטרמיניזם, והרצת typeset מלאה במצב shaped מול ברירת המחדל.
'use strict';

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { describe, it, assert, assertEq, report } = require('../harness');
const { loadProductionTypographyRuntime } = require('../../src/engine/typography/production-typography-runtime');
const { createShapingProvider, SHAPED_REF_IMPL } = require('../../src/engine/typography/shaping-provider');
const { measureItem } = require('../../src/engine/typography/measure-api');
const { getSettingDefs, getDefaultSettings } = require('../../src/engine/core/settings-registry');
const fontResolver = require('../../src/engine/typography/font-resolver');
const { buildDocumentModel } = require('../../src/engine/model/document-model');
const { typeset } = require('../../src/engine/core/pipeline');
const { ptToPx } = require('../../src/engine/typography/units');

const RED_BUILD = path.join(__dirname, '..', '..');
const ASSET_ROOT = path.join(RED_BUILD, 'ui', 'assets', 'shaping-runtime');
const BASE_URL = 'https://red-runtime.test/ui/assets/shaping-runtime/';

function assetBytes(relativePath) {
  return fs.readFileSync(path.join(ASSET_ROOT, relativePath));
}

function createFetch() {
  return async (url) => {
    const parsed = new URL(String(url));
    const marker = '/ui/assets/shaping-runtime/';
    const index = parsed.indexOf ? -1 : parsed.pathname.indexOf(marker);
    const i = parsed.pathname.indexOf(marker);
    if (i < 0) return { ok: false, status: 404 };
    const relativePath = decodeURIComponent(parsed.pathname.slice(i + marker.length));
    const data = Buffer.from(assetBytes(relativePath));
    return {
      ok: true,
      status: 200,
      arrayBuffer: async () => data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)
    };
  };
}

function createImportModule() {
  return async (specifier) => {
    assert(specifier === BASE_URL + 'harfbuzzjs/dist/index.mjs', 'only the pinned local HarfBuzz entry may be imported');
    return import(pathToFileURL(path.join(ASSET_ROOT, 'harfbuzzjs', 'dist', 'index.mjs')).href);
  };
}

async function loadRuntime() {
  return loadProductionTypographyRuntime({ baseUrl: BASE_URL, fetchImpl: createFetch(), importModule: createImportModule() });
}

function registerCatalogFonts() {
  fontResolver.clearFontResolver();
  const david = fontResolver.registerFont('David Libre', fs.readFileSync(path.join(RED_BUILD, 'ui/assets/imud/fonts/DavidLibre-Regular.ttf')), { source: 'shaping-provider-test' });
  const frank = fontResolver.registerFont('Frank Ruhl Libre', fs.readFileSync(path.join(RED_BUILD, 'ui/assets/imud/fonts/FrankRuhlLibre-Regular.ttf')), { source: 'shaping-provider-test' });
  assert(david.ok && frank.ok, 'both repository fonts must register in the canonical resolver');
  return { david, frank };
}

describe('TYP-SHAPING-01 Stage C — shaping provider + shaped measurement', () => {
  it('registry exposes the opt-in shaped impl with unchanged default', () => {
    const def = getSettingDefs().find((d) => d.id === 'measure-impl');
    assert(def, 'measure-impl must stay registered');
    assertEq(JSON.stringify(def.enum), JSON.stringify(['table', 'font-metrics', 'shaped']));
    assertEq(def.default, 'table');
    assertEq(getDefaultSettings()['measure-impl'], 'table');
  });

  it('shapes a real nikud+inline-font item and feeds measureItem through shapedRef (single source)', async () => {
    const fonts = registerCatalogFonts();
    try {
      const runtime = await loadRuntime();
      const raw = 'ש<Frank Ruhl Libre>לום</> עולם — וְהָיָה עֵקֶב תִּשְׁמְעוּן אֵת הַמִּשְׁפָּטִים הָאֵלֶּה הַיּוֹם.\n';
      const model = buildDocumentModel(raw, { inlineOptions: { knownFamilies: ['David Libre', 'Frank Ruhl Libre'] } });
      const para = model.blocks.find((b) => b.kind === 'paragraph');
      const item = para.items.find((e) => e.kind === 'text');
      assert(item && item.payload.runs.length >= 2, 'DocumentModel must produce the inline-font TextItem');

      const provider = createShapingProvider({ runtime, direction: 'rtl', defaultFamily: 'David Libre' });
      const rec = provider.shapeTextItem(item, { defaultFamily: 'David Libre' });
      const rec2 = provider.shapeTextItem(item, { defaultFamily: 'David Libre' });
      assert(rec === rec2, 'shapeTextItem caches per item (one shape per paragraph)');
      assert(rec.shaped.shapedRuns.length >= 2, 'inline font boundary must keep shaping runs separate');

      // fragment = המילה המנוקדת "הַמִּשְׁפָּטִים" בריצת הגוף (David)
      const run = item.payload.runs.find((r) => r.text.includes('הַמִּשְׁפָּטִים'));
      const text = String(run.text);
      const word = 'הַמִּשְׁפָּטִים';
      const start = text.indexOf(word);
      const end = start + word.length;
      const absRun = item.sourceRange.start + (Number.isFinite(run.sourceStart) ? run.sourceStart : 0);
      const fragments = [{ runIndex: item.payload.runs.indexOf(run), text: word, start, end, docStart: absRun + start, docEnd: absRun + end, fontFamily: null }];
      const ref = provider.shapedRefForFragments(rec, fragments);
      assertEq(ref.impl, SHAPED_REF_IMPL);
      assert(ref.runs[0].glyphCount > 5, 'the nikud word must yield base+mark glyphs');
      assert(ref.runs[0].fontId === fonts.david.fontId, 'the body-run word shapes in the body font');

      const style = { sizePt: 12, lineHeight: 1.34, family: 'David Libre', fontIds: [fonts.david.fontId] };
      const mShaped = measureItem(
        { id: 't#shaped', kind: 'text', payload: { runs: [{ text: word, fontFamily: null }], shapedRef: ref } },
        style, { direction: 'rtl', language: 'he', measure: { impl: 'shaped' } }
      );
      assert(mShaped.ok, 'shaped measurement must succeed: ' + JSON.stringify(mShaped));
      assertEq(mShaped.segments[0].source, 'shaped');
      assertEq(mShaped.shaped.impl, 'shaped-v1');
      assertEq(mShaped.shaped.glyphs, ref.runs[0].glyphCount);
      // הנוסחה הקנונית: advanceUnits × (px ליחידת גופן) — מקור מדידה אחד
      const expected = ref.runs[0].advanceUnits * (ptToPx(12) / ref.runs[0].unitsPerEm);
      assertEq(mShaped.advance, expected);
      // שקילות עם font-metrics לגופן סטטי זה (שבירה זהה — D-72; ניקוד בשני הנתיבים באפס)
      const mFm = measureItem(
        { id: 't#fm', kind: 'text', payload: { runs: [{ text: word, fontFamily: null }] } },
        style, { direction: 'rtl', language: 'he', measure: { impl: 'font-metrics' } }
      );
      assert(mFm.ok && Math.abs(mFm.advance - mShaped.advance) < 1e-9,
        'static-catalog break equivalence: fm=' + mFm.advance + ' shaped=' + mShaped.advance);
    } finally {
      fontResolver.clearFontResolver();
    }
  });

  it('guards: shapedRef under a non-shaped impl, grapheme-split fragment, mixed-font fragment', async () => {
    const fonts = registerCatalogFonts();
    try {
      const runtime = await loadRuntime();
      const raw = 'ש<Frank Ruhl Libre>לום</> עולם וְהָיָה הַיּוֹם.\n';
      const model = buildDocumentModel(raw, { inlineOptions: { knownFamilies: ['David Libre', 'Frank Ruhl Libre'] } });
      const para = model.blocks.find((b) => b.kind === 'paragraph');
      const item = para.items.find((e) => e.kind === 'text');
      const provider = createShapingProvider({ runtime, direction: 'rtl', defaultFamily: 'David Libre' });
      const rec = provider.shapeTextItem(item, { defaultFamily: 'David Libre' });

      const run0 = item.payload.runs[0]; // 'ש' בגוף (David)
      const abs0 = item.sourceRange.start;
      // (א) shapedRef תחת impl שאינו shaped — כשל מפורש (אין מקור מדידה כפול)
      const ref = provider.shapedRefForFragments(rec, [
        { runIndex: 0, text: String(run0.text), start: 0, end: String(run0.text).length, docStart: abs0, docEnd: abs0 + String(run0.text).length, fontFamily: null }
      ]);
      const mBad = measureItem(
        { id: 'g#1', kind: 'text', payload: { runs: [{ text: String(run0.text) }], shapedRef: ref } },
        { sizePt: 12 }, { direction: 'rtl', language: 'he', measure: { impl: 'table' } }
      );
      assert(!mBad.ok && mBad.code === 'shaped-ref-requires-shaped-impl', 'code=' + mBad.code);

      // (ב) גבול החותך גרפמה (בסיס+ניקוד) — כשל מפורש
      const marked = item.payload.runs.find((r) => /[\u05B0-\u05BD]/.test(String(r.text))) || item.payload.runs[item.payload.runs.length - 1];
      const mt = String(marked.text);
      const niqIdx = mt.split('').findIndex((ch) => /[\u05B0-\u05BD]/.test(ch));
      if (niqIdx > 0) {
        const absMarked = abs0 + (Number.isFinite(marked.sourceStart) ? marked.sourceStart : 0);
        const midBase = absMarked + niqIdx - 1; // בתוך הגרפמה (בסיס+ניקוד)
        let splitErr = null;
        try {
          provider.shapedRefForFragments(rec, [
            { runIndex: 0, text: 'x', start: 0, end: 1, docStart: midBase, docEnd: midBase + 1, fontFamily: null }
          ]);
        } catch (e) { splitErr = e; }
        assert(splitErr && splitErr.code === 'shaped-fragment-splits-grapheme', 'expected split guard, got ' + (splitErr && splitErr.code));
      }

      // (ג) פרוסה המערבבת שני גופנים (עברית ב-David + ריצת Frank) — כשל מפורש
      const absEnd = item.sourceRange.end;
      let mixedErr = null;
      try {
        provider.shapedRefForFragments(rec, [
          { runIndex: 0, text: 'מעורב', start: 0, end: 3, docStart: abs0, docEnd: absEnd, fontFamily: null }
        ]);
      } catch (e) { mixedErr = e; }
      assert(mixedErr && mixedErr.code === 'shaped-fragment-font-mixed', 'expected mixed-font guard, got ' + (mixedErr && mixedErr.code));
    } finally {
      fontResolver.clearFontResolver();
    }
  });

  it('full typeset: shaped mode is deterministic, opt-in, and requires the runtime', async () => {
    const fonts = registerCatalogFonts();
    try {
      const runtime = await loadRuntime();
      const raw = 'כותרת 1 - חלק\n'
        + 'וְהָיָה עֵקֶב תִּשְׁמְעוּן אֵת הַמִּשְׁפָּטִים הָאֵלֶּה וְשָׁמַרְתֶּם וַעֲשִׂיתֶם אֹתָם.\n'.repeat(4)
        + 'ש<Frank Ruhl Libre>לום</> עולם בְּמִלָּה אחת.\n'
        + 'הערה [הערת שוליים ראשונה לבדיקה] והמשך הפסקה.\n'.repeat(3)
        + '2026 שנה טובה לכל העם.\n'.repeat(2);
      const shapedSettings = { 'measure-impl': 'shaped', 'body-font': 'David Libre' };

      const r1 = typeset(raw, shapedSettings, { typographyRuntime: runtime });
      const r2 = typeset(raw, shapedSettings, { typographyRuntime: runtime });
      assert(r1.pages.length > 0 && r2.pages.length > 0, 'shaped typeset must produce pages');
      assertEq(r1.layoutHash, r2.layoutHash, 'shaped mode must be deterministic (layoutHash)');
      const summary = r1.events.events.filter((e) => e.label === 'shaped-measurement-summary');
      assert(summary.length === 1, 'exactly one shaped summary event');
      assert(summary[0].payload.items > 0 && summary[0].payload.glyphs > 0 && summary[0].payload.fragments > 0,
        'shaping actually ran: ' + JSON.stringify(summary[0].payload));
      const active = r1.events.events.filter((e) => e.label === 'shaped-measurement-active');
      assert(active.length === 1, 'the active mode is logged explicitly (no silent lie)');

      // ברירת המחדל אינה דורשת runtime ואינה מושפעת
      const rDefault = typeset(raw, { 'body-font': 'David Libre' }, {});
      assert(rDefault.pages.length > 0, 'default table run must not require the runtime');
      assert(rDefault.events.events.every((e) => e.label !== 'shaped-measurement-active'),
        'default mode must not activate shaping');

      // shaped בלי runtime — כשל מפורש (לא פילבק שקט)
      let err = null;
      try { typeset(raw, shapedSettings, {}); } catch (e) { err = e; }
      assert(err && err.code === 'typography-runtime-not-initialized', 'code=' + (err && err.code));
    } finally {
      fontResolver.clearFontResolver();
    }
  });
});

report('shaping-provider');
