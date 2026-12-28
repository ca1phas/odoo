#!/usr/bin/env node
// Reads the source and lists what the NOCOLY brand guide does not allow: another colour, weight, odd or loose font size, shadow, gradient, emoji.
//   node tools/brand.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const files = fs.readdirSync(path.join(root, 'src'), { recursive: true }).map((f) => path.join('src', f)).filter((f) => /\.(js|css)$/.test(f) && !/src.gen|till\.css$/.test(f)); // till.css is made out of register/index.js
const allowed = new Set([...read('src/styles/tokens.css').matchAll(/#[0-9a-f]{6}\b/gi)].map((m) => m[0].toUpperCase()).concat('#FFF', '#000')); const sizes = new Set(['10', '12', '14', '16', '20', '28']);
const RULES = [
  [/#[0-9a-f]{3,8}\b/gi, (m) => allowed.has(m[0].toUpperCase()), 'colour'],
  [/\brgba?\([^)]*\)/g, (m) => m[0] === 'rgba(21, 26, 33, .5)' || /^rgba\(255, 255, 255/.test(m[0]), 'colour'], // the veil behind a window; white on a dark button
  [/font-weight:\s*(\d+)(?!\d| 900)/g, (m) => ['400', '500', '700'].includes(m[1]), 'weight'], [/\bfont-(semibold|light|thin|extrabold|black)\b/g, () => false, 'weight'],
  [/font-size:\s*([\d.]+)px/g, (m) => sizes.has(m[1]), 'font size'],
  [/(?:box|text)-shadow:\s*([^;}]+)/g, (m) => /^(inset|none|0 0 0 )/.test(m[1]), 'shadow'], [/['" ](?:hover:)?shadow(?:-(?:sm|md|lg|xl))?['" ]/g, () => false, 'shadow'],
  [/(?<!repeating-)linear-gradient|radial-gradient/g, () => false, 'gradient'], // a repeating one draws lines: hours, days that wait
  [/\b(?:bg|text|border)-(?:slate|gray|zinc|purple|violet|teal|blue|amber|rose|emerald|red|green|yellow)-\d+/g, () => false, 'colour'],
  [/[\u{1F000}-\u{1FAFF}\u2190-\u21FF\u2300-\u23FF\u2600-\u27BF]/gu, () => false, 'sign instead of an icon'],
];
let bad = 0;
for (const f of files) read(f).split('\n').forEach((l, i) => RULES.forEach(([re, ok, what]) => { for (const m of l.matchAll(re)) if (!ok(m)) { bad += 1; console.log(`${f}:${i + 1}  ${what}: ${m[0].trim()}`); } }));
console.log(`${files.length} files, ${bad} against the brand guide.`); process.exitCode = bad ? 1 : 0;
