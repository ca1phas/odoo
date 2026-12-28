// ═══ part 1
const MO = 'Manufacturing Orders', WO = 'Work Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), r2 = x => Math.round(x * 100) / 100;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const A = T.from('E2E-MRP-18'), N = A.names; S.names = S.names || {late: T.name('late panels')};
// the Production Dashboard as the page itself gets it: {cards:{name:number}, months:{'12/2026':n}, tables:{name:{'row | row':{field or field@column:number}}}}
const figures = async (start, shot) => {
  const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; ems.page.on('response', h);
  const load = async () => { await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e399012653931378f9c83/6b2b88fd0463b3f6b07ef846', true); for (let i = 0; i < 60 && Object.keys(got).length < 6; i++) await sleep(500); };
  const all = async () => { await ems.page.mouse.move(800, 600); for (let i = 0; i < 14; i++) { await ems.page.mouse.wheel(0, 700); await sleep(700); } for (let i = 0; i < 30 && Object.keys(got).length < 13; i++) await sleep(500); await sleep(2000); await ems.page.mouse.wheel(0, -20000); await sleep(800); };
  await load(); if (start) { for (const k of Object.keys(got)) delete got[k]; await start(); } await all(); ems.page.off('response', h); if (shot) await ems.shot(shot);
  const out = {cards: {}, tables: {}, months: null, charts: Object.keys(got)};
  for (const [n, d] of Object.entries(got)) {
    if (d.map) { const names = Object.assign({}, ...Object.values(d.valueMap || {})), o = {}; for (const g of d.map) for (const v of g.value || []) o[names[v.x] || v.x || 'all'] = (o[names[v.x] || v.x || 'all'] || 0) + Number(v.v || 0); if (n === 'Orders by month') out.months = o; else out.cards[n] = o.all || 0; continue; }
    if (!d.data || !d.data.data) continue; const vm = {}; for (const m of Object.values(d.valueMap || {})) Object.assign(vm, m); const field = Object.fromEntries((d.yaxisList || []).map(y => [y.controlId, y.rename || y.controlName]));
    const dims = d.data.x || [], len = dims.length ? Object.values(dims[0])[0].length : 0, t = out.tables[n] = {};
    for (let i = 0; i < len; i++) { const row = dims.map(dm => { const k = Object.values(dm)[0][i]; return vm[k] || k; }).join(' | '), o = t[row] = t[row] || {}; for (const s of d.data.data) { if (s.summary_col) continue; const col = (s.y || []).filter(Boolean).join('+'); const key = (field[s.t_id] || s.t_id) + (col ? '@' + col : ''); o[key] = Number(s.data[i] || 0); } }
  }
  return out;
};
const DASH = ['Produced', 'Components used', 'Orders by product', 'Time by product', 'Time by work center', 'Use of work centers', 'Time lost by reason'];
// the rows of the four records of this flow: panel, sheet, press, power cut
const mine = f => { const row = (t, ...w) => { const e = Object.entries(f.tables[t] || {}).filter(([k]) => w.some(x => k.split(' | ')[0] === x)); if (!e.length) return null; const o = {}; for (const [, v] of e) for (const [k, n] of Object.entries(v)) o[k] = r2((o[k] || 0) + n); return o; };
  return {made: row('Produced', N.panel), used: row('Components used', N.sheet), orders: row('Orders by product', N.panel), byProduct: row('Time by product', N.panel), byCenter: row('Time by work center', N.press), use: row('Use of work centers', N.press), lost: row('Time lost by reason', N.power)}; };
const total = o => r2(Object.values(o || {}).reduce((a, b) => a + b, 0));
// the records at this moment: open = confirmed, in progress, to close; late = open with a deadline that has passed
const truth = async () => { const l = await api.find(MO, '', ['State', 'Deadline'], {pageSize: 1000}), now = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), open = l.filter(r => /Confirmed|In Progress|To Close/.test(r.State)); return {done: l.filter(r => r.State === 'Done').length, open: open.length, late: open.filter(r => r.Deadline && r.Deadline < now).length}; };
// the page and the records read together, again when somebody else moved them in between
const both = async (shot) => { let f, t; for (let i = 0; i < 3; i++) { f = await figures(null, shot); t = await truth(); if (f.cards['Orders done'] === t.done && f.cards['Orders open'] === t.open && f.cards['Orders late'] === t.late) break; log('page and records differ', JSON.stringify(f.cards), JSON.stringify(t)); await sleep(5000); } return {f, t}; };
const agrees = (c, f, t) => { c.eq('Orders done on the page = done orders', f.cards['Orders done'], t.done); c.eq('Orders open on the page = open orders', f.cards['Orders open'], t.open); c.eq('Orders late on the page = late orders', f.cards['Orders late'], t.late); };
const keep = f => ({cards: f.cards, months: f.months, mine: mine(f)});
const show = f => log(JSON.stringify(f.cards), JSON.stringify(f.months), JSON.stringify(mine(f)));
await T.step(1, async c => {
  const {f, t} = await both('s20-1'); show(f); c.ok('all the tables of the page came', DASH.every(n => f.tables[n]), f.charts.join()); agrees(c, f, t); const m = mine(f); S.f1 = keep(f);
  c.eq('Produced Panel', m.made?.Quantity, 6); c.eq('Sheets used', m.used?.Quantity, 6); c.eq('Sheet cost', m.used?.Cost, 42); c.eq('Orders for Panel', total(m.orders), 3); c.eq('Power cut times', m.lost?.Times, 1);
  const l = await api.find('Work Center Time', '', ['Loss Reason', 'Duration'], {where: {'Work Center': A.wc}, pageSize: 50}); const d = num(l.find(r => r['Loss Reason'] === N.power)?.Duration); c.ok('Power cut minutes = its line in Work Center Time', d > 0 && Math.abs(m.lost?.Minutes - d) < 0.011, `${m.lost?.Minutes} and ${d}`);
}, {limit: 300});
await T.step(2, async c => {
  if (!S.order) { await ems.startNew(MO, MO); await ems.fill({'Product': N.panel, 'Quantity To Produce': 4, 'Source': S.names.late, 'Deadline': T.day(-1) + ' 17:00'}); await sleep(2500); const r = await ems.submit(); c.saved('order', r); S.order = r.rowId; await c.lines(MO, S.order, 'Components', [{'Product': N.sheet, 'To Consume': 4}], {exact: true, secs: 90}); }
  if (await state(MO, T.need('order'), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S.order); await press(c, 'Confirm'); await c.until(MO, S.order, {'State': 'Confirmed'}, 120); }
  const w = await c.lines(MO, S.order, 'Work Orders', [{'Work Order': N.op}], {exact: true, secs: 90}); S.wo = w[0]?._rowid; await c.until(WO, T.need('wo'), {'Expected Duration': 70}, 60); S.no = await state(MO, S.order, 'Reference'); await sleep(8000);
  const {f, t} = await both('s20-2'); show(f); agrees(c, f, t); S.f2 = keep(f); const o = T.need('f1').cards;
  for (const k of ['Orders open', 'Orders late']) { c.ok(`${k} is higher than in step 1`, f.cards[k] >= o[k] + 1, `${o[k]} → ${f.cards[k]}`); if (f.cards[k] !== o[k] + 1) c.saw(`${k}: ${o[k]} → ${f.cards[k]}, others moved it; page and records agree`); }
}, {limit: 400});
