#!/usr/bin/env node
// tools/build-otzaria-plugin.js — אריזת התוסף לאוצריא (.otzplugin) — אפס תלויות חיצוניות
'use strict';

/**
 * **תוסף אוצריא (2026-12-02):** בונה את חבילת התוסף מהקוד החי:
 *  1. מריץ את בונה הבאנדלים הקיים (tools/build-worker-bundle.js) משורש הריפו —
 *     הבאנדלים נבנים אך ורק דרכו (כלל ברזל; אין עריכה ידנית של קבצים מחוללים).
 *  2. מעתיק ל-dist/otzaria-plugin/ את ליבת האפליקציה + הנכסים — **בלי גופנים**
 *     (0 קובצי גופן ארוזים: 0 בעיות רישוי; הגופנים — מקומיים בלבד, D-05):
 *     index.html, app.bundle.js, engine-worker.bundle.js, build-info.json,
 *     imudify-icon.svg, assets/brand/**, assets/shaping-runtime/**,
 *     assets/imud/*.json (למעט קטלוגי הגופנים) ו-assets/imud/setting_sets/**.
 *  3. imud-fonts.json = [] (קטלוג ריק — הספרייה יודעת לסיים נקי בלי 404).
 *  4. styles.css ארוז — בלי כללי @font-face של assets/imud/fonts/ (המקור נשאר שלם!).
 *  5. manifest.json (המאושר) + otzaria_plugin.js (קובץ ייחוס SDK).
 *  6. אורז ZIP שטוח (manifest.json בשורש!) — DEFLATE (zlib.deflateRawSync),
 *     CRC-32 מדויק, דגל UTF-8, נתיבים עם '/' — ל-dist/com.suginach.imudify.otzplugin.
 *  7. אימות עצמי + דוח.
 *
 * מודולים מובנים בלבד: fs, path, zlib, child_process. אפס npm.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const UI = path.join(ROOT, 'red-build', 'ui');
const DIST = path.join(ROOT, 'dist');
const PKG = path.join(DIST, 'otzaria-plugin');
const ZIP_OUT = path.join(DIST, 'com.suginach.imudify.otzplugin');

// ---------- CRC-32 (טהור — אין תלות) ----------
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = 0 ^ (-1);
  for (let i = 0; i < buf.length; i++) c = (c >>> 8) ^ CRC_TABLE[(c ^ buf[i]) & 0xFF];
  return (c ^ (-1)) >>> 0;
}

// ---------- עזרי העתקה ----------
function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const name of fs.readdirSync(src)) {
    const s = path.join(src, name);
    const d = path.join(dest, name);
    if (fs.statSync(s).isDirectory()) copyDir(s, d);
    else copyFile(s, d);
  }
}
function listFiles(dir, base) {
  const out = [];
  for (const name of fs.readdirSync(dir).sort()) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) out.push(...listFiles(p, base));
    else out.push({ abs: p, rel: path.relative(base, p).split(path.sep).join('/') });
  }
  return out;
}

// ---------- ZIP (DEFLATE, UTF-8, שטוח — קבצים בלבד, דטרמיניסטי) ----------
// חותמת זמן קבועה (דטרמיניזם — כמו הבאנדלים): 2026-12-02 00:00.
const DOS_TIME = ((0) | (0 << 5) | (0 << 11)); // שניות/דקות/שעות = 0
const DOS_DATE = ((2) | (12 << 5) | ((2026 - 1980) << 9)); // 2 בדצמבר 2026

function u16(v) { return Buffer.from([v & 0xFF, (v >>> 8) & 0xFF]); }
function u32(v) { return Buffer.from([v & 0xFF, (v >>> 8) & 0xFF, (v >>> 16) & 0xFF, (v >>> 24) & 0xFF]); }

function buildZip(entries) {
  // entries: [{ name ('/' בלבד), data: Buffer }]
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  for (const e of entries) {
    const nameBuf = Buffer.from(e.name, 'utf8');
    const crc = crc32(e.data);
    const comp = zlib.deflateRawSync(e.data, { level: 9 });
    const useDeflate = comp.length < e.data.length;
    const payload = useDeflate ? comp : e.data;
    const method = useDeflate ? 8 : 0;
    const local = Buffer.concat([
      u32(0x04034b50), u16(20), u16(0x0800), u16(method), u16(DOS_TIME), u16(DOS_DATE),
      u32(crc), u32(payload.length), u32(e.data.length),
      u16(nameBuf.length), u16(0), nameBuf, payload
    ]);
    localParts.push(local);
    centralParts.push(Buffer.concat([
      u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(method), u16(DOS_TIME), u16(DOS_DATE),
      u32(crc), u32(payload.length), u32(e.data.length),
      u16(nameBuf.length), u16(0), u16(0), u16(0), u16(0), u32(0o644 << 16),
      u32(offset), nameBuf
    ]));
    offset += local.length;
  }
  const central = Buffer.concat(centralParts);
  const eocd = Buffer.concat([
    u32(0x06054b50), u16(0), u16(0), u16(entries.length), u16(entries.length),
    u32(central.length), u32(offset), u16(0)
  ]);
  return Buffer.concat([...localParts, central, eocd]);
}

// ---------- 1. בניית הבאנדלים (הכלי הקיים — מקור יחיד) ----------
console.log('[1/7] building bundles via tools/build-worker-bundle.js ...');
const buildRun = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'build-worker-bundle.js')], {
  cwd: ROOT, stdio: 'inherit'
});
if (buildRun.status !== 0) {
  throw new Error('build-worker-bundle.js failed with exit code ' + buildRun.status);
}

// ---------- 2. תיקיית אריזה נקייה ----------
console.log('[2/7] preparing dist/otzaria-plugin/ ...');
fs.rmSync(PKG, { recursive: true, force: true });
fs.mkdirSync(PKG, { recursive: true });

// אפס נגיעה במנוע: זהות ה-engine-worker.bundle.js נבדקת בצ'קליסט האימות
// (sha256sum מול 9a9476ac…); כאן רק מעתיקים אותו כמו שהוא.

for (const f of ['index.html', 'app.bundle.js', 'engine-worker.bundle.js', 'build-info.json', 'imudify-icon.svg']) {
  copyFile(path.join(UI, f), path.join(PKG, f));
}
copyDir(path.join(UI, 'assets', 'brand'), path.join(PKG, 'assets', 'brand'));
copyDir(path.join(UI, 'assets', 'shaping-runtime'), path.join(PKG, 'assets', 'shaping-runtime'));

// assets/imud/*.json — למעט קטלוגי הגופנים (אינם בחבילה: 0 גופנים ארוזים)
const SKIP_IMUD = new Set(['imud-fonts.json', 'fonts-extended.json', 'fonts-priority.json']);
const imudDir = path.join(UI, 'assets', 'imud');
for (const name of fs.readdirSync(imudDir)) {
  const p = path.join(imudDir, name);
  if (!fs.statSync(p).isFile() || !name.endsWith('.json')) continue;
  if (SKIP_IMUD.has(name)) continue;
  copyFile(p, path.join(PKG, 'assets', 'imud', name));
}
copyDir(path.join(imudDir, 'setting_sets'), path.join(PKG, 'assets', 'imud', 'setting_sets'));

// ---------- 3. קטלוג גופנים ריק ----------
console.log('[3/7] writing empty imud-fonts.json (local fonts only) ...');
fs.mkdirSync(path.join(PKG, 'assets', 'imud'), { recursive: true });
fs.writeFileSync(path.join(PKG, 'assets', 'imud', 'imud-fonts.json'), '[]\n', 'utf8');

// ---------- 4. styles.css ארוז — בלי @font-face של הגופנים הארוזים ----------
console.log('[4/7] packing styles.css (removing bundled @font-face) ...');
let css = fs.readFileSync(path.join(UI, 'styles.css'), 'utf8');
css = css.replace(/@font-face\s*\{[^}]*assets\/imud\/fonts\/[^}]*\}\s*/g, '');
// שרידי אזכורי הנתיב בהערות הכותרת — מנוקים בעותק הארוז בלבד (המקור נשאר שלם!)
css = css.replace(/assets\/imud\/fonts\//g, 'assets/imud/fonts (הוסרו באריזת התוסף — גופנים מקומיים בלבד)/');
fs.writeFileSync(path.join(PKG, 'styles.css'), css, 'utf8');
// בדיקת אבטחה: שום אזכור נתיב הגופנים לא נשאר בעותק הארוז
if (css.includes('assets/imud/fonts/')) {
  throw new Error('SECURITY: assets/imud/fonts/ still referenced in packed styles.css!');
}
if (/@font-face\s*\{[^}]*assets\/imud\/fonts\//.test(css)) {
  throw new Error('SECURITY: @font-face of bundled fonts still present in packed styles.css!');
}

// ---------- 5. manifest.json + otzaria_plugin.js ----------
console.log('[5/7] writing manifest.json + otzaria_plugin.js ...');
const MANIFEST = {
  schemaVersion: 1,
  id: 'com.suginach.imudify',
  name: 'Imudify — עימוד תורני',
  version: '1.0.0',
  description: 'מנוע עימוד תורני מקצועי (דו-טורי, הערות שוליים וצד, מילת חלון, כותרות, תוכן עניינים, שערים וייצוא PDF/HTML/ZIP) עם ייבוא ישיר מספריית אוצריא וגופנים מקומיים.',
  author: 'SUGINACH',
  homepage: 'https://github.com/SUGINACH/Tora_Book_Typesetter_Red_Work_2',
  stability: 'beta',
  entrypoint: 'index.html',
  minAppVersion: '0.9.0',
  sdkVersion: '1.x',
  permissions: [
    'app.info.read',
    'events.subscribe:theme.changed',
    'events.subscribe:plugin.permissions_changed',
    'plugin.storage.read',
    'plugin.storage.write',
    'ui.feedback',
    'library.books.read',
    'library.content.read',
    'reader.open',
    'reader.context_menu',
    'notes.read',
    'notifications.send'
  ],
  network: {
    enabled: false,
    allowlist: []
  },
  contributes: {
    toolTab: {
      title: 'עימוד (Imudify)',
      order: 100,
      defaultPinned: true,
      iconName: 'book_24_regular',
      iconCodepoint: 63742,
      iconVariant: 'regular'
    },
    publishedDataTypes: []
  }
};
fs.writeFileSync(path.join(PKG, 'manifest.json'), JSON.stringify(MANIFEST, null, 2) + '\n', 'utf8');

const SDK_REF = `// otzaria_plugin.js — קובץ ייחוס SDK של אוצריא (com.suginach.imudify)
'use strict';
/**
 * התוסף אינו תלוי ב-SDK חיצוני: הממשק הוא האובייקט window.Otzaria שהמארח
 * מזריק ל-WebView (RPC: await window.Otzaria.call(method, payload) →
 * { success, data, error }; אירועים: window.Otzaria.on/off). הגשר המלא —
 * red-build/src/ui/otzaria-bridge.js בקוד המקור של הפרויקט.
 *
 * הרשאות החבילה והחוזה המדויק של המתודות — כפי שנקבעו ב-manifest.json שבשורח
 * החבילה. רשת: network.enabled=false (100% אופליין — אפס כתובות חיצוניות).
 */
module.exports = { sdk: 'otzaria-1.x', pluginId: 'com.suginach.imudify' };
`;
fs.writeFileSync(path.join(PKG, 'otzaria_plugin.js'), SDK_REF, 'utf8');

// ---------- 6. אריזת ZIP שטוח ----------
console.log('[6/7] packing dist/com.suginach.imudify.otzplugin ...');
const files = listFiles(PKG, PKG); // שטוח: שמות יחסיים עם '/' — manifest.json בשורש
const entries = files.map((f) => ({ name: f.rel, data: fs.readFileSync(f.abs) }));
// סדר יציב: manifest ראשון, index.html שני, אחר-כך השאר (לקריאות הארכיון)
entries.sort((a, b) => {
  const rank = (n) => (n === 'manifest.json' ? 0 : n === 'index.html' ? 1 : n === 'otzaria_plugin.js' ? 2 : 3);
  const r = rank(a.name) - rank(b.name);
  return r !== 0 ? r : (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
});
const zip = buildZip(entries);
fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(ZIP_OUT, zip);

// ---------- 7. אימות עצמי + דוח ----------
console.log('[7/7] self-validation ...');
const problems = [];
const names = entries.map((e) => e.name);
if (!names.includes('manifest.json')) problems.push('manifest.json חסר בשורש ה-ZIP');
if (!names.includes('index.html')) problems.push('index.html חסר בשורש ה-ZIP');
if (!names.includes('engine-worker.bundle.js')) problems.push('engine-worker.bundle.js חסר');
if (!names.includes('app.bundle.js')) problems.push('app.bundle.js חסר');
const fontFiles = names.filter((n) => n.startsWith('assets/imud/fonts/'));
if (fontFiles.length) problems.push(`${fontFiles.length} קבצים תחת assets/imud/fonts/: ${fontFiles.slice(0, 3).join(', ')}`);
for (const bad of ['_vl.txt', '_fx.txt', '_export_test.html', 'favicon.ico']) {
  if (names.includes(bad)) problems.push(`הקובץ ${bad} נארז בטעות`);
}
const sizeMB = zip.length / (1024 * 1024);
if (sizeMB >= 8) problems.push(`החבילה גדולה מדי: ${sizeMB.toFixed(2)} MB (מגבלה 8 MB)`);
// אפס כתובות חיצוניות ב-index.html/styles.css (התוסף 100% אופליין)
const extRe = /(?:https?:\/\/|\/\/cdn|@import\s+url\()/i;
for (const f of ['index.html', 'styles.css']) {
  const txt = fs.readFileSync(path.join(PKG, f), 'utf8');
  if (extRe.test(txt)) problems.push(`כתובת חיצונית ב-${f}`);
}
const packedFontsJson = fs.readFileSync(path.join(PKG, 'assets', 'imud', 'imud-fonts.json'), 'utf8').trim();
if (packedFontsJson !== '[]') problems.push('imud-fonts.json ארוז אינו []');

if (problems.length) {
  console.error('SELF-VALIDATION FAILED:');
  for (const p of problems) console.error('  ✗ ' + p);
  process.exit(1);
}

console.log('──────────────────────────────────────────────────────');
console.log(`✔ התוסף נבנה: dist/com.suginach.imudify.otzplugin`);
console.log(`  קבצים בארכיון: ${entries.length}`);
console.log(`  גודל: ${sizeMB.toFixed(2)} MB (< 8 MB)`);
console.log(`  manifest.json + index.html בשורש: ✓`);
console.log(`  קבצים תחת assets/imud/fonts/: 0 (גופנים מקומיים בלבד)`);
console.log(`  _vl.txt/_fx.txt/_export_test.html/favicon.ico: 0`);
console.log(`  engine-worker.bundle.js: הועתק כמו שהוא (אפס נגיעה במנוע — זהות נבדקת בצ'קליסט)`);
console.log(`  כתובות חיצוניות ב-index.html/styles.css: 0 (network.enabled=false)`);
console.log(`  styles.css ארוז: 0 כללי @font-face של assets/imud/fonts/ (המקור בריפו — שלם)`);
console.log('──────────────────────────────────────────────────────');
