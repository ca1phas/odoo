#!/bin/bash
# drive.sh <seconds> : a snippet from stdin with the pilot's helpers (load, go, F, quiet, txt, errs, size) on my own bundle
S=/tmp/claude-0/s/904649822862/scratchpad; T=${1:-90}
node $S/deck/tmpwa/serve.mjs $S/deck/wa/dist/bundle.js 3977 $((T+15)) & P=$!
(cat $S/deck/tmp/h.js; echo "const bundle = async () => { await page.goto('https://www.nocoly.com/favicon.ico').catch(() => {}); await page.evaluate(() => localStorage.setItem('customViewDebugUrl_6b2dfcac4c38d63d3e83cdae', 'http://localhost:3977/bundle.js')); };
const shot = (n) => page.screenshot({ path: '$S/deck/tmpwa/shots/' + n + '.jpg', type: 'jpeg', quality: 80 });
const pics = async (list, dir) => { const out = []; for (const x of list) { const [ref, v] = x.split('/'); await go(ref); if (v === 'form') { await F().evaluate(() => { const e = document.querySelector('.dk-row, .dk-card:not(.ghost)'); if (e) (e.querySelector('.dk-card-h, td.first') || e).click(); }); await sleep(300); await quiet(); await sleep(400); } else if (v) { await F().evaluate((t) => { const b = document.querySelector('.dk-switch button[title=\"' + t + '\"]'); if (b) b.click(); }, v[0].toUpperCase() + v.slice(1)); await sleep(200); await quiet(); } const n = dir + '/' + x.replace('/', '-'); await shot(n); out.push(x); } return out.length; };
const click = async (sel, i = 0) => { await F().evaluate(([s, n]) => document.querySelectorAll(s)[n].click(), [sel, i]); return quiet(); };"; cat) | (cd $S/uat && ./e -t $T gc); kill $P 2>/dev/null
