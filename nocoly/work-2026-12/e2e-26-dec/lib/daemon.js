// Keeps one browser open for one tag and runs the scripts sent to it as jobs.  node daemon.js <tag> <port>
const http = require('http'), fs = require('fs'), path = require('path');
const tag = process.argv[2], port = +process.argv[3], R = path.join(__dirname, '..');
let ems, L, api, kit, job = null;
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
function load() {
  const v = process.env.EMS_NEXT ? '.next' : '';                                  // EMS_NEXT=1 ./t dev …  tries lib/ems.next.js and lib/kit.next.js without touching the testers' version
  for (const f of [`ems${v}.js`, 'api.js', `kit${v}.js`]) delete require.cache[require.resolve(path.join(__dirname, f))];
  L = require(`./ems${v}.js`); api = require('./api.js')(() => ems, L); kit = require(`./kit${v}.js`)(L, () => api);
}
const text = a => a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ');
async function run(o, j) {
  const log = (...a) => { let t = text(a); if (t.length > 2600) t = t.slice(0, 2600) + ` … (${t.length} characters; print less)`; j.out.push(t); };
  let T = null;
  try {
    if (o.flow && !o.look) { const mb = await ems.page.evaluate(() => performance.memory ? performance.memory.totalJSHeapSize / 1e6 : 0).catch(() => 999); if (mb > 300) { await ems.newPage(); ems.hops = 0; } }      // a page used for long holds a gigabyte: a new one gives it back
    if (o.flow) { T = new kit.Flow(tag, o.flow, o.run, ems, log, o.round || 0); T.upto = o.upto || 0; if (o.look) T.step = async () => { throw new Error('--look does not log steps'); }; }
    ems.onWrite = (rec, body) => {
      const d = rec.json && rec.json.data; if (rec.call !== 'AddWorksheetRow' || !d || !d.data || !d.data.rowid) return; let ws = ''; try { ws = JSON.parse(body).worksheetId; } catch (e) {}
      fs.appendFileSync(path.join(R, 'made', tag + '.jsonl'), JSON.stringify({ at: new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19), flow: o.flow || '', ws, rowId: d.data.rowid }) + '\n');
    };
    const fn = new AsyncFunction('ems', 'page', 'api', 'log', 'L', 'sleep', 'T', 'S', 'path', o.code); const r = await fn(ems, ems.page, api, log, L, L.sleep, T, T && T.S, path); if (r !== undefined) log(r);
  } catch (e) {
    let shot = ''; if (!e.stop) try { shot = path.basename(await ems.shot('error-' + Date.now())); } catch (_) {}
    j.out.push('ERROR outside a step: ' + String(e && e.message || e).split('\n').slice(0, 4).join(' ').slice(0, 700) + ' ' + String(e && e.stack || '').split('\n').filter(l => /ems\.js|kit\.js|api\.js|anonymous/.test(l)).slice(0, 2).join(' ').replace(/\s+/g, ' ').slice(0, 260) + (shot ? ` | shots/${tag}/${shot}` : ''));
  }
  if (T && !o.look) j.out.push(T.summary());
}
process.on('unhandledRejection', e => console.error('not caught:', String(e).slice(0, 200)));      // a forgotten waitForEvent must not take the browser down
(async () => {
  load(); ems = await L.Ems.launch(tag);
  http.createServer(async (req, res) => {
    let body = ''; for await (const c of req) body += c;
    const send = o => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(o)); }; const u = new URL(req.url, 'http://x');
    if (u.pathname === '/up') return send({ ok: true, busy: !!(job && !job.done) });
    if (u.pathname === '/quit') { send({ ok: true }); await ems.browser.close().catch(() => {}); process.exit(0); }
    if (u.pathname === '/reload') { const old = ems; load(); Object.setPrototypeOf(old, L.Ems.prototype); return send({ ok: 'helper reloaded' }); }
    if (u.pathname === '/start') {
      if (job && !job.done) return send({ error: `A part is still running (${Math.round((Date.now() - job.t) / 1000)} s). ./t ${tag} --wait` });
      const j = job = { out: [], done: false, t: Date.now(), read: 0 }; run(JSON.parse(body), j).catch(e => j.out.push('ERROR ' + e)).finally(() => { j.done = true; j.secs = Math.round((Date.now() - j.t) / 1000); }); return send({ ok: true });
    }
    if (u.pathname === '/poll') {                                                   // answers when there is something new, or after 5 s
      if (!job) return send({ lines: [], done: true, none: true }); const t0 = Date.now();
      while (job.read >= job.out.length && !job.done && Date.now() - t0 < 5000) await L.sleep(150);
      const lines = job.out.slice(job.read); job.read = job.out.length; return send({ lines, done: job.done && job.read >= job.out.length, secs: Math.round((Date.now() - job.t) / 1000) });
    }
    send({ error: 'unknown call' });
  }).listen(port, '127.0.0.1', () => console.log('ready', tag, port));
})().catch(e => { console.error('start failed', e); process.exit(1); });
