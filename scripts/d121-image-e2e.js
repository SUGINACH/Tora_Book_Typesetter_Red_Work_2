// scripts/d121-image-e2e.js — אימות ידני מקצה-לקצה של תמונות מסמך (D-121; הרצת מנוע ישירה, לא בדיקות)
// זרימה: JPEG בדיקה ← AssetResolver ← typeset עם #images/test.jpg.c50# ← PageModel.images
//        ← buildDocumentImageRasters ← exportPdfFromModel ← PDF (מנותח בחוץ ב-PyMuPDF)
'use strict';
const path = require('path');
const fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const RED = path.join(ROOT, 'red-build');
const { typeset } = require(path.join(RED, 'src/engine/core/pipeline'));
const { getDefaultSettings } = require(path.join(RED, 'src/engine/core/settings-registry'));
const { AssetResolver } = require(path.join(RED, 'src/engine/assets/asset-resolver'));
const { buildDocumentImageRasters } = require(path.join(RED, 'src/engine/output/document-image-raster'));
const { exportPdfFromModel, exportHtmlFromModel } = require(path.join(RED, 'src/engine/output/export-api'));


// תמונת בדיקה מוטמעת (300×200 JPEG, עצמאי — אין תלות בקבצים חיצוניים):
const TEST_JPEG_B64 = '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';
const jpeg = Uint8Array.from(atob(TEST_JPEG_B64), c => c.charCodeAt(0));
const resolver = new AssetResolver();
const addRes = resolver.addBytes('images/test.jpg', jpeg);
if (!addRes.ok) { console.error('addBytes failed', addRes); process.exit(1); }

const settings = { ...getDefaultSettings() };
const text = [
  'כותרת 1 - פרק ראשון',
  'זוהי פסקת הפתיחה של המסמך עם מילים רבות כדי למלא שורות אחדות בטור הימני ולתת למנוע לעמד את הטקסט נכון סביב התמונה שתופיע בהמשך.',
  '#images/test.jpg.c50#',
  'פסקה שאחרי התמונה כדי לוודא שהטקסט ממשיך לזרום אחרי התמונה בלי חפיפה ובלי איבוד תוכן, עם עוד כמה מילים למילוי הטור.',
  'כותרת 2 - פרק שני',
  'פסקה נוספת כדי שיהיו לפחות שני פרקים וכמה עמודונים בספר הקטן הזה, עם טקסט מספיק כדי לוודא שהכול זורם.'
].join('\n');

const r = typeset(text, settings, { assets: resolver });
const pm = r.pageModel;
const imgPages = pm.pages.filter(p => (p.images || []).length > 0);
console.log('pages:', pm.pages.length);
console.log('images in model:', pm.pages.reduce((s, p) => s + ((p.images || []).length), 0));
for (const p of imgPages) {
  for (const im of p.images) {
    console.log('image:', JSON.stringify({ page: p.index, placement: im.placement, assetId: im.assetId, resolved: im.resolved, x: im.x, y: im.y, w: im.w, h: im.h, natural: im.natural }));
  }
}
// רסטרים (JPEG מעבר ישיר — עובד גם ב-Node):
buildDocumentImageRasters(pm, resolver).then(docImages => {
  console.log('docImages rasters:', docImages.size);
  // פונט ייצוא (TTF אמיתי מהקטלוג):
  const fontBytes = new Uint8Array(fs.readFileSync(path.join(RED, 'ui/assets/imud/fonts/FrankRuhlLibre-Regular.ttf')));
  const res = exportPdfFromModel(pm, settings, fontBytes, 'Frank Ruhl Libre', { docImages });
  if (!res.ok) { console.error('export failed:', res.error); process.exit(1); }
  fs.writeFileSync('/tmp/d121_image_e2e.pdf', Buffer.from(res.bytes));
  console.log('PDF exported:', res.bytes.length, 'bytes →', '/tmp/d121_image_e2e.pdf');
  // DOM renderer עם פותר נכסים (אותו מקרין של התצוגה וה-HTML המיוצא):
  const { renderModelPage } = require(path.join(RED, 'src/engine/output/pagemodel-dom-renderer'));
  const mk = (t) => ({ tagName: t, style: {}, dataset: {}, className: '', children: [], attrs: {},
    setAttribute(k, v) { this.attrs[k] = v; }, appendChild(c) { this.children.push(c); return c; } });
  const fdoc = { createElement: (t) => mk(t), createTextNode: (t) => ({ text: t }) };
  const imgPage = pm.pages.find(p => (p.images || []).length);
  const el = renderModelPage(imgPage, settings, fdoc, {
    resolveDocumentAsset: (ref) => ref === 'images/test.jpg' ? 'data:image/jpeg;base64,FAKE' : null
  });
  const findImg = (n) => { if (n.className && String(n.className).includes('pmr-img')) return n; for (const c of (n.children || [])) { const f = findImg(c); if (f) return f; } return null; };
  const imgEl = findImg(el);
  console.log('DOM pmr-img data-URI:', imgEl && String(imgEl.style.backgroundImage || '').includes('data:image/jpeg;base64,FAKE'));
  console.log('DOM asset-missing marker absent:', imgEl && imgEl.dataset.assetMissing === undefined);
  process.exit(0);
});
