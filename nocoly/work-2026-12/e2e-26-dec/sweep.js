// Opens every view, page, new-record form and one record of every worksheet of EMS and writes down errors and loading times. Changes nothing, starts no workflow.
//   node sweep.js <worker> <workers> <round> [view,page,form,record] [module]      → sweep/<round>/<worker>.jsonl
const L = require('./lib/ems.js'), fs = require('fs'), path = require('path');
const [w, n, round, kinds = 'view,page,form,record', only = ''] = process.argv.slice(2); const K = kinds.split(',');
const R = __dirname, D = path.join(R, 'sweep', String(round)); fs.mkdirSync(path.join(D, 'shots'), { recursive: true }); const OUT = path.join(D, w + '.jsonl');
const M = JSON.parse(fs.readFileSync(R + '/modules.json')).modules, menu = JSON.parse(fs.readFileSync(R + '/snap/menu.json')), id = {}; menu.filter(r => r.type === 0).forEach(r => id[r.name] = r.id); const pid = {}; menu.filter(r => r.type !== 0).forEach(r => pid[r.name] = r.id);
const SEC = JSON.parse(fs.readFileSync(R + '/snap/pagesection.json')); const BASE = 'https://www.nocoly.com', APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
let jobs = [];
for (const [k, m] of Object.entries(M)) { if (only && k !== only) continue;
  for (const x of m.worksheets) { const d = JSON.parse(fs.readFileSync(`${R}/snap/ws/${id[x]}.json`)), vs = d.info.views || [];
    if (K.includes('view')) vs.forEach(v => jobs.push({ kind: 'view', mod: k, ws: x, wsId: id[x], view: v.name, viewId: v.viewId, type: v.viewType }));
    if (vs.length && (K.includes('form') || K.includes('record'))) jobs.push({ kind: 'form', mod: k, ws: x, wsId: id[x], view: vs[0].name, viewId: vs[0].viewId, type: vs[0].viewType, add: d.info.allowAdd !== false }); }
  if (K.includes('page')) for (const p of m.pages) jobs.push({ kind: 'page', mod: k, ws: p, wsId: pid[p] }); }
const done = new Set(); if (fs.existsSync(OUT)) for (const l of fs.readFileSync(OUT, 'utf8').split('\n')) if (l) { const r = JSON.parse(l); done.add([r.kind, r.wsId, r.viewId].join()); }
if (process.env.WS) jobs = jobs.filter(j => process.env.WS.split(',').includes(j.ws));
jobs = jobs.filter((_, i) => i % +n === +w).filter(j => !done.has([j.kind, j.wsId, j.viewId].join()));
const BAD = /has been deleted|been deleted or|no permission|not have permission|don.t have permission|does not exist|failed to load|loading failed|load failed|network error|request failed|service (error|exception)|abnormal|component error|something went wrong|已被?删除|无权限|加载失败|请求失败|不存在|configuration error|not configured|please set|Invalid Date|\bNaN\b|\bundefined\b|\[object Object\]/i;
(async () => {
  const ems = await L.Ems.launch('sweep' + w); let page = ems.page, api = [], errs = [];
  const watch = p => { p.on('response', async r => { const u = r.url(); if (!/nocoly\.com/.test(u) || /\.(js|css|png|jpg|svg|woff2?|gif|ico|webp)(\?|$)/.test(u)) return; if (r.status() >= 400) { api.push(`${r.status()} ${u.replace(/\?.*/, '').slice(-60)}`); return; }
      if (!/json/.test(r.headers()['content-type'] || '')) return; let j; try { j = await r.json(); } catch (e) { return; } if (j && (j.state === 0 || j.exception || (j.status === 0 && j.msg))) api.push(`${u.replace(/\?.*/, '').split('/').slice(-2).join('/')}: ${String(j.exception || j.msg || j.message || 'state 0').slice(0, 120)}`); });
    p.on('pageerror', e => errs.push(String(e).slice(0, 160))); };
  watch(page);
  const look = async () => page.evaluate(() => { const t = document.body.innerText || ''; return { t: t.slice(0, 60000), rows: document.querySelectorAll('.row-placeholder, .ming-table .row, [class*=cell][class*=col-0], .worksheetListItem, .boardDataRecordListItem, [class*=recordItem]').length, form: document.querySelectorAll('.workSheetNewRecord .customFormItem').length, rec: document.querySelectorAll('.customFormItem').length }; }).catch(() => ({ t: '', rows: 0, form: 0, rec: 0 }));
  const save = o => fs.appendFileSync(OUT, JSON.stringify({ at: new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19), ...o }) + '\n');
  let c = 0;
  for (const j of jobs) {
    if (fs.existsSync(R + '/STOP')) { console.log('STOP'); break; }
    if (++c % 60 === 0) { page = await ems.newPage(); watch(page); }
    api = []; errs = []; const t0 = Date.now(); let note = '', extra = {};
    try {
      await page.goto(j.kind === 'page' ? `${BASE}/app/${APP}/${SEC[j.wsId]}/${j.wsId}` : `${BASE}/worksheet/${j.wsId}/view/${j.viewId}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await ems.idle(j.kind === 'page' ? 1500 : 600, j.kind === 'page' ? 40000 : 25000); extra.ms = Date.now() - t0 - (j.kind === 'page' ? 1500 : 600);
      if (j.kind === 'page') { const cards = () => page.evaluate(() => document.querySelectorAll('.react-grid-item, [class*=widgetContent]').length).catch(() => 0); while (!(await cards()) && Date.now() - t0 < 45000) await L.sleep(400); if (Date.now() - t0 >= 45000) note = 'text: the page stayed empty for 45 s'; else { await ems.idle(1500, 30000); extra.ms = Date.now() - t0 - 1500; } }
      let s = await look();
      if (j.kind !== 'page' && !s.rows && !/No data|No record|暂无|empty|no eligible/i.test(s.t)) { await L.sleep(2500); s = await look(); }
      extra.rows = s.rows; const m = s.t.match(new RegExp('.{0,50}(' + BAD.source + ').{0,60}', 'i')); if (m) note = 'text: ' + L.norm(m[0]);
      if (j.kind === 'form') {
        if (K.includes('form')) {
          const b = page.locator('.addRecord, .addRecordBtn, .addNewRecord, [class*=addRecord]').first();
          if (await b.isVisible().catch(() => false)) { const t1 = Date.now(); await b.click(); await page.waitForSelector('.workSheetNewRecord .customFormItem', { timeout: 15000 }); await ems.idle(500, 9000); extra.formMs = Date.now() - t1 - 500; s = await look(); extra.fields = s.form;
            const box = await page.locator('.workSheetNewRecord').last().innerText().catch(() => ''); const q = box.match(new RegExp('.{0,50}(' + BAD.source + ').{0,60}', 'i')); if (q) note += ' form: ' + L.norm(q[0]);
            if (!s.form) note += ' the new form shows no field'; await ems.cancelNew().catch(() => {}); } else extra.fields = -1;
        }
        if (K.includes('record')) {
          const hit = await page.evaluate(async a => { try { const r = await fetch('/wwwapi/Worksheet/GetFilterRows', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ worksheetId: a.ws, appId: a.app, viewId: a.v, pageIndex: 1, pageSize: 1, searchType: 1, status: 1, filterControls: [] }) }); const d = await r.json(); return ((d.data || {}).data || [])[0] || null; } catch (e) { return null; } }, { ws: j.wsId, app: APP, v: j.viewId });
          if (hit && hit.rowid) { api = api.filter(() => true); const t2 = Date.now(); await page.goto(`${BASE}/app/${APP}/${j.wsId}/${j.viewId}/row/${hit.rowid}`, { waitUntil: 'domcontentloaded', timeout: 45000 }); await page.waitForSelector('.customFormItem, .recordInfoCon', { timeout: 25000 }); await ems.idle(600, 15000); extra.recMs = Date.now() - t2 - 600; s = await look(); extra.recFields = s.rec; const q = s.t.match(new RegExp('.{0,50}(' + BAD.source + ').{0,60}', 'i')); if (q) note += ' record: ' + L.norm(q[0]); if (!s.rec) note += ' the record shows no field'; }
        }
      }
    } catch (e) { const t = String(e.message || e).split('\n')[0]; if (/browser has been closed|Target closed|crashed/.test(t)) { console.log('the browser was closed at', j.ws, t.slice(0, 80)); process.exit(2); } note += ' ERROR ' + t.slice(0, 200); }
    const bad = !!(note || api.length || errs.length); let shot = ''; if (j.kind === 'page') extra.charts = await page.evaluate(() => ({ cards: document.querySelectorAll('.react-grid-item, [class*=widgetContent]').length, drawn: document.querySelectorAll('canvas, .antv-g2, [class*=chart] svg').length, tables: document.querySelectorAll('.pivotTable, [class*=pivot] table').length })).catch(() => null); if (bad || j.kind === 'page') { shot = `${j.kind}-${j.wsId}-${j.viewId || ''}.jpg`; await page.screenshot({ path: path.join(D, 'shots', shot), type: 'jpeg', quality: 55 }).catch(() => {}); }
    save({ ...j, ...extra, secs: Math.round((Date.now() - t0) / 100) / 10, bad, note: note.trim(), api: [...new Set(api)].slice(0, 6), errs: [...new Set(errs)].slice(0, 4), shot });
  }
  await ems.browser.close(); console.log('end of worker', w, c);
})().catch(e => { console.error('sweep failed', e); process.exit(1); });
