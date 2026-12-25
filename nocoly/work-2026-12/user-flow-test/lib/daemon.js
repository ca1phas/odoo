// Keeps one browser open for one tag and runs small JS snippets sent to it.  node daemon.js <tag> <port>
const http = require('http'); const fs = require('fs'); const path = require('path');
const tag = process.argv[2], port = +process.argv[3];
let ems, L, api, busy = null;
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
function load() {                                                                  // the helper files can be edited while the browser stays open
  for (const f of ['ems.js', 'more.js', 'api.js']) { const p = path.join(__dirname, f); if (fs.existsSync(p)) delete require.cache[require.resolve(p)]; }
  L = require('./ems.js'); if (fs.existsSync(path.join(__dirname, 'more.js'))) require('./more.js')(L);
  api = require('./api.js')(() => ems, L);
}
(async () => {
  load(); ems = await L.Ems.launch(tag);
  http.createServer(async (req, res) => {
    let body = ''; for await (const c of req) body += c;
    const out = []; const log = (...a) => out.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x, null, 1)).join(' '));
    const send = o => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(o)); };
    if (req.url === '/quit') { send({ ok: true }); await ems.browser.close().catch(() => {}); process.exit(0); }
    if (busy) { const w = await Promise.race([busy.then(() => 'free').catch(() => 'free'), new Promise(r => setTimeout(() => r('busy'), 60000))]); if (w === 'busy') return send({ error: 'The earlier call is still running. Wait, or restart with ./e --restart ' + tag, out }); }
    const limit = +(req.headers['x-limit'] || 100) * 1000;
    try {
      if (req.url === '/reload') { const old = ems; load(); Object.setPrototypeOf(old, L.Ems.prototype); return send({ ok: 'helper reloaded' }); }
      const fn = new AsyncFunction('ems', 'page', 'api', 'log', 'L', 'sleep', body);
      busy = fn(ems, ems.page, api, log, L, L.sleep);
      const r = await Promise.race([busy.then(v => ({ v })), new Promise(x => setTimeout(() => x({ late: true }), limit))]);
      if (r.late) return send({ error: `Not finished after ${limit / 1000} s; it is still running in the browser. Ask again in a moment.`, out });
      busy = null; send({ result: r.v, out });
    } catch (e) {
      busy = null; let shot = '';
      try { shot = path.join(ems.dir, 'error-' + Date.now() + '.jpg'); await ems.page.screenshot({ path: shot, type: 'jpeg', quality: 60 }); } catch (_) {}
      send({ error: String(e && e.message || e).split('\n').slice(0, 6).join('\n'), at: String(e && e.stack || '').split('\n').filter(l => /ems\.js|more\.js|api\.js|anonymous/.test(l)).slice(0, 3).join('\n'), out, shot });
    }
  }).listen(port, '127.0.0.1', () => console.log('ready', tag, port));
})().catch(e => { console.error('start failed', e); process.exit(1); });
