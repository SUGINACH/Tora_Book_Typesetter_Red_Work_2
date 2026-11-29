// scripts/d118-verify.js — אימות מוצר ידני ל-D-118..D-121 (ללא הרצת בדיקות; הרצת מנוע ישירה)
// שימוש: node scripts/d118-verify.js [--mode A|B]
//   A = עץ נוכחי (עם השינויים) · B = git stash (לפני) — משווים hash/עמודים.
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const RED = path.join(ROOT, 'red-build');
const { typeset } = require(path.join(RED, 'src/engine/core/pipeline'));
const { generateTestDocument } = require(path.join(RED, 'src/ui/test-doc-generator'));
const { getDefaultSettings } = require(path.join(RED, 'src/engine/core/settings-registry'));
const { importImudSettings } = require(path.join(RED, 'src/engine/core/legacy-settings-map'));

const mode = process.argv.includes('--mode') ? process.argv[process.argv.indexOf('--mode') + 1] : 'A';
const settings = { ...getDefaultSettings() };
// הגדרות המקור כמו ה-boot של האפליקציה (default_settings.json גולמי ← importImudSettings):
try {
  const raw = JSON.parse(require('fs').readFileSync(path.join(RED, 'ui/assets/imud/default_settings.json'), 'utf8'));
  const imported = importImudSettings(raw);
  Object.assign(settings, imported.settings || imported, imported._imudRaw ? { _imudRaw: imported._imudRaw } : {});
} catch (e) { /* בלי נכסי IMUD — ברירות הרישום */ }

const doc = generateTestDocument({ mode: 'fixed', scale: 'full' }); // מחרוזת המסמך
const t0 = Date.now();
const r = typeset(doc, settings);
const ms = Date.now() - t0;
const pm = r.pageModel;
console.log(JSON.stringify({
  mode,
  pages: pm.pages.length,
  geometryHash: pm.geometryHash,
  contentHash: pm.contentHash || null,
  contentPreserved: r.contentPreserved != null ? r.contentPreserved : null,
  ms,
  images: pm.pages.reduce((s, p) => s + ((p.images || []).length), 0)
}, null, 1));
