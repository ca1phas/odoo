// The two fonts of the brand guide stand inside the plug-in: nothing is loaded from elsewhere, and every computer shows the same.
import { INTER, MATERIAL_SYMBOLS } from '../gen/fonts.js';

export const INTER_FACE = `@font-face{font-family:"Inter";src:url("${INTER}") format("woff2");font-style:normal;font-weight:100 900;font-display:block}`;
export function addFonts() {
  const s = document.createElement('style'); s.textContent = `${INTER_FACE}@font-face{font-family:"Material Symbols Outlined";src:url("${MATERIAL_SYMBOLS}") format("woff2");font-style:normal;font-weight:400;font-display:block}`; document.head.appendChild(s);
}
