// ═══ part 1


// ═══ part 2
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
// the records at this moment: open = confirmed, in progress, to close; late = open with a deadline before today, as the card counts (Odoo's overview counts by the day too: count_mo_late in mrp/models/stock_picking.py)
const truth = async () => { const l = await api.find(MO, '', ['State', 'Deadline'], {pageSize: 1000}), now = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), open = l.filter(r => /Confirmed|In Progress|To Close/.test(r.State)); return {done: l.filter(r => r.State === 'Done').length, open: open.length, late: open.filter(r => r.Deadline && String(r.Deadline).slice(0, 10) < now.slice(0, 10)).length}; };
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
  if (await state(MO, T.need('order'), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S.order); await press(c, 'Confirm'); await c.until(MO, S.order, {'State': 'Confirmed'}, 240); }
  const w = await c.lines(MO, S.order, 'Work Orders', [{'Work Order': N.op}], {exact: true, secs: 90}); S.wo = w[0]?._rowid; await c.until(WO, T.need('wo'), {'Expected Duration': 70}, 60); S.no = await state(MO, S.order, 'Reference'); await sleep(8000);
  const {f, t} = await both('s20-2'); show(f); agrees(c, f, t); S.f2 = keep(f); const o = T.need('f1').cards;
  for (const k of ['Orders open', 'Orders late']) { c.ok(`${k} is higher than in step 1`, f.cards[k] >= o[k] + 1, `${o[k]} → ${f.cards[k]}`); if (f.cards[k] !== o[k] + 1) c.saw(`${k}: ${o[k]} → ${f.cards[k]}, others moved it; page and records agree`); }
}, {limit: 540});

// ═══ part 3
// ═══ part 2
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
// the records at this moment: open = confirmed, in progress, to close; late = open with a deadline before today, as the card counts (Odoo's overview counts by the day too: count_mo_late in mrp/models/stock_picking.py)
const truth = async () => { const l = await api.find(MO, '', ['State', 'Deadline'], {pageSize: 1000}), now = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), open = l.filter(r => /Confirmed|In Progress|To Close/.test(r.State)); return {done: l.filter(r => r.State === 'Done').length, open: open.length, late: open.filter(r => r.Deadline && String(r.Deadline).slice(0, 10) < now.slice(0, 10)).length}; };
// the page and the records read together, again when somebody else moved them in between
const both = async (shot) => { let f, t; for (let i = 0; i < 3; i++) { f = await figures(null, shot); t = await truth(); if (f.cards['Orders done'] === t.done && f.cards['Orders open'] === t.open && f.cards['Orders late'] === t.late) break; log('page and records differ', JSON.stringify(f.cards), JSON.stringify(t)); await sleep(5000); } return {f, t}; };
const agrees = (c, f, t) => { c.eq('Orders done on the page = done orders', f.cards['Orders done'], t.done); c.eq('Orders open on the page = open orders', f.cards['Orders open'], t.open); c.eq('Orders late on the page = late orders', f.cards['Orders late'], t.late); };
const keep = f => ({cards: f.cards, months: f.months, mine: mine(f)});
const show = f => log(JSON.stringify(f.cards), JSON.stringify(f.months), JSON.stringify(mine(f)));
const near = (c, label, got, want) => c.ok(label, Math.abs(got - want) < 0.011, `${got}, wanted ${want}`);
await T.step(3, async c => {
  if (await state(MO, T.need('order'), 'State') !== 'Done') { await ems.open(MO, S.order); await press(c, 'Produce All'); } await c.until(MO, S.order, {'State': 'Done', 'Quantity Producing': 4}, 300); await c.until(WO, T.need('wo'), {'Status': 'Finished', 'Real Duration': 70}, 90); const mv = await poll(async () => (await api.find('Stock Moves', '', ['Value', 'Production Order for finished products'], {where: {'Product': A.panelV}, pageSize: 50})).find(r => r['Production Order for finished products'] === S.no), v => v && num(v.Value) === 98, 150); c.eq('value of the finished goods', mv?.Value, 98); await sleep(5000);
  const {f, t} = await both('s20-3'); show(f); agrees(c, f, t); S.f3 = keep(f); const a = T.need('f2').cards, m = mine(f), o = T.need('f1').mine;
  for (const [k, d] of [['Orders open', -1], ['Orders late', -1], ['Orders done', 1], ['Minutes recorded', 70]]) { const got = r2(f.cards[k] - a[k]); if (Math.abs(got - d) > 0.011) c.saw(`${k} moved by ${got}, not ${d}: others work at the same time; the order itself is judged below`); c.ok(`${k} moved the right way`, d > 0 ? got >= d - 0.011 : f.cards[k] === t[k === 'Orders open' ? 'open' : 'late'], `${a[k]} → ${f.cards[k]}`); }
  near(c, 'Produced Panel +4', m.made.Quantity, o.made.Quantity + 4); near(c, 'Produced cost +98', m.made.Cost, o.made.Cost + 98); near(c, 'Sheets used +4', m.used.Quantity, o.used.Quantity + 4); near(c, 'Sheet cost +28', m.used.Cost, o.used.Cost + 28);
}, {limit: 620});
await T.step(4, async c => {
  const {f} = await both(); const m = mine(f), o = T.need('f1').mine; const month = T.day(0).slice(5, 7) + '/' + T.day(0).slice(0, 4);
  near(c, 'Orders by product, Panel +1', total(m.orders), total(o.orders) + 1); c.eq('Panel has 4 done orders (first run on the data of flow 18)', total(m.orders), total(o.orders) + 1); c.ok('this month has at least one more', f.months[month] >= T.need('f1').months[month] + 1, `${S.f1.months[month]} → ${f.months[month]}`);
  for (const k of ['byProduct', 'byCenter']) { near(c, k + ' work orders +1', m[k]['Work orders'], o[k]['Work orders'] + 1); near(c, k + ' expected +70', m[k]['Expected minutes'], o[k]['Expected minutes'] + 70); near(c, k + ' real +70', m[k]['Real minutes'], o[k]['Real minutes'] + 70); }
  near(c, 'Use of work centers, Press +70', total(m.use), total(o.use) + 70); c.ok('the 70 are productive minutes', Object.entries(m.use).some(([k, v]) => Math.abs(v - (o.use[k] || 0) - 70) < 0.011), JSON.stringify(m.use)); S.f4 = keep(f);
}, {limit: 300});
await T.step(5, async c => {
  const pick = async () => { await ems.page.locator('.hap-select:visible').filter({hasText: 'Please select'}).first().click(); await sleep(900); await ems.page.getByText('Last Month', {exact: true}).last().click(); await sleep(6000); };
  const f = await figures(pick, 's20-5'); log('filtered', JSON.stringify(f.cards), f.charts.join()); c.ok('the tables came again', DASH.every(n => f.charts.includes(n)), f.charts.join());
  const has = []; for (const n of DASH) for (const k of Object.keys(f.tables[n] || {})) if ([N.panel, N.sheet, N.press].includes(k.split(' | ')[0])) has.push(n + ': ' + k); c.eq('rows of Panel, Steel Sheet or Press with Last Month', has.join('; '), '');
  const g = await figures(); const m = mine(g), o = T.need('f4').mine; for (const k of ['made', 'used', 'orders', 'byProduct', 'byCenter', 'use', 'lost']) c.eq(`cleared, ${k} as in step 4`, JSON.stringify(m[k]), JSON.stringify(o[k]));
}, {limit: 300});
await T.step(6, async c => {
  await ems.list(MO, 'By State'); await ems.listRows(S.no).catch(() => {}); await sleep(3000);
  const col = ems.page.locator('.boardDataRecordListWrap').filter({has: ems.page.locator('.boardTitle', {hasText: /^\s*Done\s*$/})}).first(); await col.scrollIntoViewIfNeeded().catch(() => {}); await sleep(1500); const cards = (await col.innerText().catch(() => '')).replace(/\s+/g, ' '); await ems.shot('s20-board'); c.ok('the order stands in the column Done', cards.includes(T.need('no')), cards.slice(0, 200));
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2b88fd0463b3f6b07ef846', false).catch(() => {}); await ems.list(MO, 'Manufacturing Orders'); await sleep(2000);
  const inView = async l => { for (let i = 0; i < await l.count(); i++) { const b = await l.nth(i).boundingBox(); if (b && b.x > 0 && b.y > 0 && b.x < 1600) return l.nth(i); } return null; };
  await (await inView(ems.page.getByText('Done', {exact: true}))).click(); await sleep(1500); const ex = await inView(ems.page.getByText('Expand', {exact: true})); if (ex) await ex.click(); await sleep(1000);
  await (await inView(ems.page.locator('.hap-select:visible').filter({hasText: 'Please select'}))).click(); await sleep(800); await ems.page.keyboard.type(N.panel, {delay: 30}); await sleep(3000); await ems.page.getByText(N.panel, {exact: true}).last().click(); await sleep(1000); await ems.page.keyboard.press('Escape'); await sleep(4000); await ems.shot('s20-list');
  const rows = await ems.listRows(); log(JSON.stringify(rows).slice(0, 700)); c.eq('rows', rows.length, 4); c.eq('quantities', rows.map(r => num(r['Quantity To Produce'])).sort().join(), '1,2,3,4');
}, {limit: 300});

// ═══ part 4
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
// the records at this moment: open = confirmed, in progress, to close; late = open with a deadline before today, as the card counts (Odoo's overview counts by the day too: count_mo_late in mrp/models/stock_picking.py)
const truth = async () => { const l = await api.find(MO, '', ['State', 'Deadline'], {pageSize: 1000}), now = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), open = l.filter(r => /Confirmed|In Progress|To Close/.test(r.State)); return {done: l.filter(r => r.State === 'Done').length, open: open.length, late: open.filter(r => r.Deadline && String(r.Deadline).slice(0, 10) < now.slice(0, 10)).length}; };
// the page and the records read together, again when somebody else moved them in between
const both = async (shot) => { let f, t; for (let i = 0; i < 3; i++) { f = await figures(null, shot); t = await truth(); if (f.cards['Orders done'] === t.done && f.cards['Orders open'] === t.open && f.cards['Orders late'] === t.late) break; log('page and records differ', JSON.stringify(f.cards), JSON.stringify(t)); await sleep(5000); } return {f, t}; };
const agrees = (c, f, t) => { c.eq('Orders done on the page = done orders', f.cards['Orders done'], t.done); c.eq('Orders open on the page = open orders', f.cards['Orders open'], t.open); c.eq('Orders late on the page = late orders', f.cards['Orders late'], t.late); };
const keep = f => ({cards: f.cards, months: f.months, mine: mine(f)});
const show = f => log(JSON.stringify(f.cards), JSON.stringify(f.months), JSON.stringify(mine(f)));
const near = (c, label, got, want) => c.ok(label, Math.abs(got - want) < 0.011, `${got}, wanted ${want}`);
await T.step(3, async c => {
  if (await state(MO, T.need('order'), 'State') !== 'Done') { await ems.open(MO, S.order); await press(c, 'Produce All'); } await c.until(MO, S.order, {'State': 'Done', 'Quantity Producing': 4}, 300); await c.until(WO, T.need('wo'), {'Status': 'Finished', 'Real Duration': 70}, 90); await sleep(15000);
  const {f, t} = await both('s20-3'); show(f); agrees(c, f, t); S.f3 = keep(f); const a = T.need('f2').cards, m = mine(f), o = T.need('f1').mine;
  for (const [k, d] of [['Orders open', -1], ['Orders late', -1], ['Orders done', 1], ['Minutes recorded', 70]]) { const got = r2(f.cards[k] - a[k]); if (Math.abs(got - d) > 0.011) c.saw(`${k} moved by ${got}, not ${d}: others work at the same time; the order itself is judged below`); c.ok(`${k} moved the right way`, d > 0 ? got >= d - 0.011 : f.cards[k] === t[k === 'Orders open' ? 'open' : 'late'], `${a[k]} → ${f.cards[k]}`); }
  near(c, 'Produced Panel +4', m.made.Quantity, o.made.Quantity + 4); near(c, 'Produced cost +98', m.made.Cost, o.made.Cost + 98); near(c, 'Sheets used +4', m.used.Quantity, o.used.Quantity + 4); near(c, 'Sheet cost +28', m.used.Cost, o.used.Cost + 28);
}, {limit: 620});
await T.step(4, async c => {
  const {f} = await both(); const m = mine(f), o = T.need('f1').mine; const month = T.day(0).slice(5, 7) + '/' + T.day(0).slice(0, 4);
  near(c, 'Orders by product, Panel +1', total(m.orders), total(o.orders) + 1); c.eq('Panel has 4 done orders (first run on the data of flow 18)', total(m.orders), total(o.orders) + 1); c.ok('this month has at least one more', f.months[month] >= T.need('f1').months[month] + 1, `${S.f1.months[month]} → ${f.months[month]}`);
  for (const k of ['byProduct', 'byCenter']) { near(c, k + ' work orders +1', m[k]['Work orders'], o[k]['Work orders'] + 1); near(c, k + ' expected +70', m[k]['Expected minutes'], o[k]['Expected minutes'] + 70); near(c, k + ' real +70', m[k]['Real minutes'], o[k]['Real minutes'] + 70); }
  near(c, 'Use of work centers, Press +70', total(m.use), total(o.use) + 70); c.ok('the 70 are productive minutes', Object.entries(m.use).some(([k, v]) => Math.abs(v - (o.use[k] || 0) - 70) < 0.011), JSON.stringify(m.use)); S.f4 = keep(f);
}, {limit: 300});
await T.step(5, async c => {
  const pick = async () => { await ems.page.locator('.hap-select:visible').filter({hasText: 'Please select'}).first().click(); await sleep(900); await ems.page.getByText('Last Month', {exact: true}).last().click(); await sleep(6000); };
  const f = await figures(pick, 's20-5'); log('filtered', JSON.stringify(f.cards), f.charts.join()); c.ok('the tables came again', DASH.every(n => f.charts.includes(n)), f.charts.join());
  const has = []; for (const n of DASH) for (const k of Object.keys(f.tables[n] || {})) if ([N.panel, N.sheet, N.press].includes(k.split(' | ')[0])) has.push(n + ': ' + k); c.eq('rows of Panel, Steel Sheet or Press with Last Month', has.join('; '), '');
  const g = await figures(); const m = mine(g), o = T.need('f4').mine; for (const k of ['made', 'used', 'orders', 'byProduct', 'byCenter', 'use', 'lost']) c.eq(`cleared, ${k} as in step 4`, JSON.stringify(m[k]), JSON.stringify(o[k]));
}, {limit: 300});
await T.step(6, async c => {
  await ems.list(MO, 'By State'); await ems.listRows(S.no).catch(() => {}); await sleep(3000);
  const col = ems.page.locator('.boardDataRecordListWrap').filter({has: ems.page.locator('.boardTitle', {hasText: /^\s*Done\s*$/})}).first(); await col.scrollIntoViewIfNeeded().catch(() => {}); await sleep(1500); const cards = (await col.innerText().catch(() => '')).replace(/\s+/g, ' '); await ems.shot('s20-board'); c.ok('the order stands in the column Done', cards.includes(T.need('no')), cards.slice(0, 200));
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2b88fd0463b3f6b07ef846', false).catch(() => {}); await ems.list(MO, 'Manufacturing Orders'); await sleep(2000);
  const inView = async l => { for (let i = 0; i < await l.count(); i++) { const b = await l.nth(i).boundingBox(); if (b && b.x > 0 && b.y > 0 && b.x < 1600) return l.nth(i); } return null; };
  await (await inView(ems.page.getByText('Done', {exact: true}))).click(); await sleep(1500); const ex = await inView(ems.page.getByText('Expand', {exact: true})); if (ex) await ex.click(); await sleep(1000);
  await (await inView(ems.page.locator('.hap-select:visible').filter({hasText: 'Please select'}))).click(); await sleep(800); await ems.page.keyboard.type(N.panel, {delay: 30}); await sleep(3000); await ems.page.getByText(N.panel, {exact: true}).last().click(); await sleep(1000); await ems.page.keyboard.press('Escape'); await sleep(4000); await ems.shot('s20-list');
  const rows = await ems.listRows(); log(JSON.stringify(rows).slice(0, 700)); c.eq('rows', rows.length, 4); c.eq('quantities', rows.map(r => num(r['Quantity To Produce'])).sort().join(), '1,2,3,4');
}, {limit: 300});
