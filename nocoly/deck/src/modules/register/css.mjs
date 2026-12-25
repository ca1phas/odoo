// node css.mjs : writes till.css again after a class in index.js changed. Needs tailwindcss 3.4 (npm i --no-save tailwindcss@3.4.17); the register itself does not.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';

const here = dirname(fileURLToPath(import.meta.url)), W = '.pos-till';
const OWN = `
.pos-till { height: 100%; font-size: 16px; line-height: 1.5; text-align: left; --tw-translate-x: 0; --tw-translate-y: 0; --tw-rotate: 0; --tw-skew-x: 0; --tw-skew-y: 0; --tw-scale-x: 1; --tw-scale-y: 1; }
.pos-till *, .pos-till ::before, .pos-till ::after { box-sizing: border-box; border: 0 solid #e5e7eb; }
.pos-till button, .pos-till input, .pos-till select, .pos-till textarea { margin: 0; padding: 0; font: inherit; letter-spacing: inherit; color: inherit; }
.pos-till button { background: transparent none; text-align: center; cursor: pointer; }
.pos-till button:disabled { cursor: default; }
.pos-till textarea { resize: vertical; }
.pos-till input::placeholder, .pos-till textarea::placeholder { opacity: 1; color: #9ca3af; }
`;
const PAPER = `
@media screen { .pos-till-paper { display: none; } }
@media print {
  .pos-till-prints, .pos-till-prints body { height: auto !important; overflow: visible !important; }
  .pos-till-prints body > :not(.pos-till-paper) { display: none !important; }
  .pos-till-paper.pos-till-paper.pos-till-paper { height: auto; }
  .pos-till-paper #pos-receipt#pos-receipt { box-shadow: none; }
}
`;
// twice the wrapper, so that these rules win over those of the page around; sizes in px, whatever the page's own font size is
const scope = (root) => root.walkRules((r) => { if (r.parent.type === 'atrule' && r.parent.name !== 'media') return;
  r.selectors = r.selectors.map((s) => (s.startsWith(W) ? s.replace(W, W + W) : `${W}${W} ${s}`)); });
const px = (root) => root.walkDecls((d) => { d.value = d.value.replace(/(-?[\d.]+)rem\b/g, (_, n) => `${+(n * 16).toFixed(3)}px`); });
const { css } = await postcss([tailwindcss({ content: [{ raw: readFileSync(join(here, 'index.js'), 'utf8'), extension: 'js' }], corePlugins: { preflight: false } })]).process('@tailwind utilities;', { from: undefined });
const own = postcss.parse(OWN), used = postcss.parse(css);
scope(own); scope(used); px(used);
writeFileSync(join(here, 'till.css'), '/* The look of the register. Made by css.mjs out of the classes in index.js: change it there, not here. */\n' + own.toString().trim() + '\n' + used.toString().trim() + '\n' + PAPER.trim() + '\n');
