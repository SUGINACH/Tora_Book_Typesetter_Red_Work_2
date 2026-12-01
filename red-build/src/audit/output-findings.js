// src/audit/output-findings.js — ממצאי פלט עצמאיים (E-02, U-7: «הבדיקה הגאומטרית שמחליפה בדיקה חזותית»)
'use strict';

/**
 * **E-02 (01.12):** ניתוח עצמאי של הפלט הסופי — בלי להסתמך על ה-ledger — באותם
 * כללים גיאומטריים כמו גלאי האימות החיצוניים (widows.js, segs2.js, seqcheck.js,
 * escort.js, gate.js — מחוץ לריפו): שורה בודדת של פסקה בתחילת/סוף טור, טור ריק
 * בפלח בין פסי H3, שבירת סדר קריאה, כותרת בלי ליווי בתחתית טור, וסוגריים
 * מרובעים «[]» שנותרו. עמודי הפלט כאן הם האינדקסים הסופיים (אחרי הכנסת שערים
 * ותוכן-עניינים) — בניגוד לעמודי ה-ledger שהם אינדקסי מתכנן.
 *
 * דטרמיניזם: סדר מעברים קבוע, אין Date/Math.random. קלט: נתונים טהורים
 * (planner pages + PageModel pages כפי שהם עוברים ב-Worker) — אין תלות במנוע.
 */

const { GEOM_KIND_NAMES, severityOf, SEVERITY_HE } = require('./report-schema');

const isBand = (l) => l && (l.h3Band || l.h3BandShadow || l.h3BandTail);
const tokOf = (l) => (l.meta && l.meta.tokenId != null) ? l.meta.tokenId : l.tokenId;

/** פיצול טור לפלחים לפי רשומות פס H3 (כמו segs2.js/seqcheck.js החיצוניים). */
function splitAtBands(col) {
  const out = [[]];
  let prevBand = false;
  for (const l of col) {
    if (isBand(l)) {
      if (!prevBand) out.push([]);
      prevBand = true;
      continue;
    }
    prevBand = false;
    out[out.length - 1].push(l);
  }
  return out;
}

/**
 * @param {Array} plannerPages — עמודי התוצאה עם columns (result.pages; אינדקסים סופיים)
 * @param {Array} pmPages — עמודי ה-PageModel (pageModel.pages) — לגלאי השורות והסוגריים
 * @returns {Array} ממצאי פלט: {id, kind, kindHe, severity, severityHe, page, target, evidence, source:'output'}
 */
function analyzeOutputFindings(plannerPages, pmPages) {
  const findings = [];
  let n = 0;
  const add = (kind, page, target, evidence) => {
    const sev = severityOf(kind);
    findings.push({
      id: `out:${kind}@${target || ('p' + page)}#${++n}`,
      kind, kindHe: GEOM_KIND_NAMES[kind] || kind,
      severity: sev, severityHe: SEVERITY_HE[sev] || sev,
      page: page != null ? page : null, target: target || null,
      evidence: evidence || null, source: 'output'
    });
  };

  // ---- 1. שורה בודדת של פסקה בתחילת/סוף טור (כמו widows.js) — על ה-PageModel ----
  const all = [];
  for (const p of (pmPages || [])) {
    for (const ln of (p.lines || [])) {
      if (ln.area !== 'column' || ln.kind !== 'paragraph' || !ln.sourceTokenId) continue;
      all.push({ p: p.index, col: ln.col, y: ln.y, tok: ln.sourceTokenId, isLast: !!ln.isLast, text: (ln.words || []).map(w => w.text).join(' ') });
    }
  }
  all.sort((a, b) => (a.p - b.p) || (a.col - b.col) || (a.y - b.y));
  for (let i = 0; i < all.length; i++) {
    all[i].prevTok = i > 0 ? all[i - 1].tok : null;
    all[i].nextTok = i + 1 < all.length ? all[i + 1].tok : null;
  }
  const byCol = new Map();
  for (const l of all) { const k = l.p + ':' + l.col; if (!byCol.has(k)) byCol.set(k, []); byCol.get(k).push(l); }
  for (const [k, ls] of byCol) {
    const first = ls[0], last = ls[ls.length - 1];
    if (first.isLast && first.prevTok === first.tok) {
      add('widow-top', first.p, `p${first.p}c${first.col}`, { colLines: ls.length, text: first.text.slice(0, 40) });
    }
    const prevInCol = ls.length > 1 ? ls[ls.length - 2] : null;
    if (!last.isLast && last.nextTok === last.tok && (!prevInCol || prevInCol.tok !== last.tok) && last.prevTok !== last.tok) {
      add('orphan-bottom', last.p, `p${last.p}c${last.col}`, { colLines: ls.length, text: last.text.slice(0, 40) });
    }
  }

  // ---- 2–4. פלחים, סדר קריאה וליווי כותרות (כמו segs2.js/seqcheck.js/escort.js) — על עמודי המתכנן ----
  for (const p of (plannerPages || [])) {
    if (!p.columns || p.columns.length !== 2) continue;
    const s0 = splitAtBands(p.columns[0]);
    const s1 = splitAtBands(p.columns[1]);
    const nSeg = Math.max(s0.length, s1.length);
    // 2. טור ריק בפלח
    for (let k = 0; k < nSeg; k++) {
      const a = (s0[k] || []).length, b = (s1[k] || []).length;
      if ((a === 0) !== (b === 0) && nSeg > 1) {
        add('empty-column-seg', p.index, `p${p.index}:seg${k}`, { seg: k, of: nSeg, col0: a, col1: b });
      }
    }
    // 3. סדר קריאה (seq מונוטוני בתוך פלח, טור 0 ואז 1)
    let prev = -1;
    for (let k = 0; k < nSeg; k++) {
      for (const c of [0, 1]) {
        for (const l of ((c === 0 ? s0 : s1)[k] || [])) {
          if (l.seq == null) continue;
          if (l.seq < prev) add('reading-order-break', p.index, `p${p.index}@seq${l.seq}`, { seg: k, col: c, seq: l.seq, prev });
          prev = Math.max(prev, l.seq);
        }
      }
    }
    // 4. כותרת בלי ליווי בתחתית טור
    for (let c = 0; c < 2; c++) {
      const col = p.columns[c].filter(l => !isBand(l));
      if (!col.length) continue;
      const last = col[col.length - 1];
      if (last.kind === 'heading') {
        add('heading-escort', p.index, `p${p.index}c${c}`, { what: 'heading-at-bottom', text: (last.words || []).join(' ').slice(0, 40) });
      } else if (col.length >= 2 && col[col.length - 2].kind === 'heading' && !last.isLast) {
        add('heading-escort', p.index, `p${p.index}c${c}`, { what: 'heading+1line', text: (col[col.length - 2].words || []).join(' ').slice(0, 40) });
      }
    }
  }

  // ---- 5. סוגריים מרובעים שנותרו (כמו gate.js) — על טקסט המודל הסופי ----
  for (const p of (pmPages || [])) {
    let txt = '';
    for (const ln of (p.lines || [])) txt += (ln.words || []).map(w => w.text).join(' ') + '\n';
    const empty = (txt.match(/\[\s*\]/g) || []).length;
    const marker = (txt.match(/\[סמן/g) || []).length;
    if (empty) add('leftover-brackets', p.index, `p${p.index}:empty`, { empty: empty });
    if (marker) add('leftover-brackets', p.index, `p${p.index}:marker`, { markerPlaceholder: marker });
  }

  return findings;
}

module.exports = { analyzeOutputFindings };
