// desktop/font-scanner.js — סריקת גופני מערכת Windows וקריאת טבלת השמות (M6, 13.12)
'use strict';

const fs = require('fs');
const path = require('path');

/** פענוח טבלת name של SFNT (TTF/OTF) — משפחה ותת-משפחה. */
function readNameTable(buf, base) {
  if (!buf || buf.length < base + 12) return null;
  const sig = buf.readUInt32BE(base);
  if (sig !== 0x00010000 && sig !== 0x4f54544f && sig !== 0x74727565) return null;
  const numTables = buf.readUInt16BE(base + 4);
  let nameOff = null;
  for (let i = 0; i < numTables; i++) {
    const rec = base + 12 + i * 16;
    if (rec + 16 > buf.length) break;
    const tag = buf.toString('latin1', rec, rec + 4);
    if (tag === 'name') { nameOff = buf.readUInt32BE(rec + 8); break; }
  }
  if (nameOff == null || nameOff + 6 > buf.length) return null;
  const count = buf.readUInt16BE(nameOff + 2);
  const strOff = buf.readUInt16BE(nameOff + 4);
  const names = new Map();
  for (let i = 0; i < count; i++) {
    const rec = nameOff + 6 + i * 12;
    if (rec + 12 > buf.length) break;
    const platformID = buf.readUInt16BE(rec);
    const nameID = buf.readUInt16BE(rec + 6);
    const len = buf.readUInt16BE(rec + 8);
    const off = buf.readUInt16BE(rec + 10);
    if (nameID !== 1 && nameID !== 2 && nameID !== 16 && nameID !== 17) continue;
    const start = nameOff + strOff + off;
    if (start + len > buf.length) continue;
    let val;
    if (platformID === 3 || platformID === 0) {
      val = buf.toString('utf16le', start, start + len).replace(/\u0000+$/g, '');
      // UTF-16BE → היפוך בתים ידני (Buffer.toString utf16le הוא LE; ה-SFNT הוא BE)
      const be = Buffer.alloc(len);
      for (let k = 0; k + 1 < len; k += 2) { be[k] = buf[start + k + 1]; be[k + 1] = buf[start + k]; }
      val = be.toString('utf16le').replace(/\u0000+$/g, '');
    } else if (platformID === 1) {
      val = buf.toString('latin1', start, start + len);
    } else continue;
    if (!names.has(nameID)) names.set(nameID, val);
  }
  const family = names.get(16) || names.get(1) || null;
  const subfamily = names.get(17) || names.get(2) || 'Regular';
  return family ? { family, subfamily } : null;
}

/** קריאת גופן אחד (TTF/OTF) או כל הפנים ב-TTC. */
function readFontMeta(filePath) {
  let buf;
  try { buf = fs.readFileSync(filePath); } catch (e) { return []; }
  if (buf.length < 12) return [];
  const tag = buf.toString('latin1', 0, 4);
  if (tag === 'ttcf') {
    const num = buf.readUInt32BE(8);
    const out = [];
    for (let i = 0; i < num && i < 64; i++) {
      const off = buf.readUInt32BE(12 + i * 4);
      const meta = readNameTable(buf, off);
      if (meta) out.push({ ...meta, path: filePath, faceIndex: i });
    }
    return out;
  }
  const meta = readNameTable(buf, 0);
  return meta ? [{ ...meta, path: filePath, faceIndex: 0 }] : [];
}

/** סריקת תיקיות הגופנים של Windows; מטמון לפי mtime. */
function scanSystemFonts(opts = {}) {
  const dirs = [];
  const windir = process.env.WINDIR || process.env.SystemRoot || 'C:\\Windows';
  const local = process.env.LOCALAPPDATA || '';
  dirs.push(path.join(windir, 'Fonts'));
  if (local) dirs.push(path.join(local, 'Microsoft', 'Windows', 'Fonts'));
  const cache = opts.cache instanceof Map ? opts.cache : new Map();
  const fonts = [];
  const seen = new Set();
  for (const dir of dirs) {
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { continue; }
    for (const ent of entries) {
      if (!ent.isFile()) continue;
      const ext = path.extname(ent.name).toLowerCase();
      if (!['.ttf', '.otf', '.ttc'].includes(ext)) continue;
      const fp = path.join(dir, ent.name);
      let st;
      try { st = fs.statSync(fp); } catch (e) { continue; }
      const key = fp + '|' + st.mtimeMs + '|' + st.size;
      if (cache.has(key)) {
        for (const m of cache.get(key)) { if (!seen.has(m.family + '|' + m.subfamily)) { seen.add(m.family + '|' + m.subfamily); fonts.push(m); } }
        continue;
      }
      const metas = readFontMeta(fp);
      cache.set(key, metas);
      for (const m of metas) { if (!seen.has(m.family + '|' + m.subfamily)) { seen.add(m.family + '|' + m.subfamily); fonts.push(m); } }
    }
  }
  return fonts;
}

/** בחירת מועמד מותקן לפי טבלת ההחלפה — המועמד הראשון שמשפחתו מותקנת. */
function resolveReplacements(installed, table) {
  const byFamily = new Map();
  for (const f of installed) {
    if (!byFamily.has(f.family)) byFamily.set(f.family, []);
    byFamily.get(f.family).push(f);
  }
  const out = {};
  const missing = [];
  const repo = (table && table.repoFamilies) || {};
  for (const [repoFamily, candidates] of Object.entries(repo)) {
    const hit = (candidates || []).find((c) => byFamily.has(c.family));
    if (hit) out[repoFamily] = { family: hit.family, source: hit.source };
    else missing.push(repoFamily);
  }
  return { map: out, missing };
}

module.exports = { readNameTable, readFontMeta, scanSystemFonts, resolveReplacements };
