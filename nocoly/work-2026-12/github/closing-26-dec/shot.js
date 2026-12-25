// node shot.js : the result page on a computer and on a phone, and what its text says
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const R = '/tmp/claude-0/s/904649822862/scratchpad/report/site'; const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(b); } }); }).listen(0);
  const u = 'http://127.0.0.1:' + s.address().port + '/'; const b = await chromium.launch(); const err = [];
  for (const [n, w, h] of [['pc', 1360, 900], ['phone', 390, 844]]) { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => err.push(String(e))); p.on('console', m => m.type() === 'error' && err.push(m.text())); await p.goto(u); await p.waitForTimeout(1500); await p.screenshot({ path: `/tmp/claude-0/s/904649822862/scratchpad/pr3/page-${n}.jpg`, type: 'jpeg', quality: 70 });
    if (n === 'pc') { console.log(await p.locator('header').innerText()); await p.goto(u + '#flows'); await p.waitForTimeout(800); console.log('---', (await p.locator('#cf').innerText()).replace(/\n/g, ' ')); console.log('wide?', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)); } else console.log('phone wide?', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)); }
  console.log('errors', err); await b.close(); s.close();
})();
