#!/usr/bin/env node
// tools/build-desktop.js — בונה את עץ ה-Desktop מ-red-build/ui בלי שום קובץ גופן (M6, 13.12)
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'red-build', 'ui');
const DEST = path.join(ROOT, 'desktop', 'app');
const FONT_EXT = /\.(ttf|otf|ttc|woff2?|eot)$/i;

function isFont(p) {
  const rel = path.relative(SRC, p).split(path.sep).join('/');
  if (rel === 'assets/imud/fonts' || rel.startsWith('assets/imud/fonts/')) return true;
  return FONT_EXT.test(p);
}

fs.rmSync(DEST, { recursive: true, force: true });
fs.cpSync(SRC, DEST, {
  recursive: true,
  filter: (p) => !isFont(p)
});

// אימות: 0 קובצי גופן בעץ
const bad = [];
(function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(fp);
    else if (FONT_EXT.test(ent.name)) bad.push(path.relative(DEST, fp));
  }
})(DEST);
if (bad.length) {
  console.error('FONT FILES FOUND IN DESKTOP TREE:', bad);
  process.exit(1);
}
const count = (function countFiles(dir) {
  let n = 0;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.isDirectory()) n += countFiles(path.join(dir, ent.name)); else n++;
  }
  return n;
})(DEST);
console.log('desktop/app built:', count, 'files; 0 font files');
