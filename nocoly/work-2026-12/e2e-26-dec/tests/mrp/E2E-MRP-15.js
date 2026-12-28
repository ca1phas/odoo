// ═══ part 1
const OWN = process.mainModule.require(path.join(L.ROOT, 'tests/mrp/_own.js'));
await OWN.make({T, S, ems, api, sleep, log}, '15');
const MO = 'Manufacturing Orders', TR = 'Transfers', UB = 'Unbuild Orders', BM = 'Bills of Materials', SM = 'Stock Moves', UNBUILD = '6b2a005de4b29d3f7d1f9b31', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const G = T ? OWN.of(T, S).names : {}, B = T ? OWN.of(T, S) : {};
const goods = {table: B.tableV, offcut: B.offcutV, top: B.topV, leg: B.legV, screw: B.screwV, varnish: B.varnishV};
const stock = async () => { const o = {}; await Promise.all(Object.entries(goods).map(async ([k, id]) => { o[k] = Math.round((await api.find('Stock', '', ['Location', 'On Hand'], {where: {'Product': id}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)).reduce((a, r) => a + num(r['On Hand']), 0) * 1e4) / 1e4; })); return o; };
const moved = async (c, label, was, want, secs = 90) => { let d = {}; await poll(async () => { const s = await stock(); d = {}; for (const k in want) d[k] = Math.round((s[k] - was[k]) * 1e4) / 1e4; return Object.keys(want).every(k => Math.abs(d[k] - want[k]) < 0.0051); }, v => v === true, secs); for (const k in want) c.eq(`${label}: ${k}`, d[k], want[k]); };
const one = {table: -1, offcut: -1, top: 1, leg: 4, screw: 16, varnish: 0.25};
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
S.names = S.names || {parts: T.name('parts to take apart'), order: T.name('order T')}; const N = S.names;
await T.step(1, async c => {
  if (!S.w0) S.w0 = await stock();
  if (!S.receipt) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.parts}); await ems.idle(500, 4000); for (const [p, q] of [[G.top, 4], [G.leg, 16], [G.screw, 64], [G.varnish, 1]]) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S.receipt = r.rowId; }
  if (await state(TR, S.receipt) === 'Draft') { await ems.open(TR, S.receipt); await press(c, 'Mark as To Do'); } await c.until(TR, S.receipt, {'Status': /Ready|Done/}, 90); if (await state(TR, S.receipt) !== 'Done') { await sleep(5000); await ems.open(TR, S.receipt); await press(c, 'Validate'); } await c.until(TR, S.receipt, {'Status': 'Done'}, 120);
  await moved(c, 'received', S.w0, {top: 4, leg: 16, screw: 64, varnish: 1});
  if (!S.mo) { await ems.startNew(MO, MO); await ems.fill({'Product': G.table, 'Quantity To Produce': 4, 'Source': N.order}); await poll(() => ems.value('Unit'), v => !!v, 20); await ems.idle(500, 4000); const r = await ems.submit(); c.saved('order', r); S.mo = r.rowId; }
  if (await state(MO, S.mo, 'State') === 'Draft') { await sleep(6000); await ems.open(MO, S.mo); await press(c, 'Confirm'); } await c.until(MO, S.mo, {'MO Readiness': /Ready|^$/, 'State': /Confirmed|Progress|Done/}, 120);
  if (await state(MO, S.mo, 'State') !== 'Done') { if (!S.w1) S.w1 = await stock(); await sleep(6000); await ems.open(MO, S.mo); await press(c, 'Produce All'); } await c.until(MO, S.mo, {'State': 'Done'}, 150);
  await moved(c, 'produced', S.w1, {table: 4, offcut: 4}); await c.until(MO, S.mo, {'Real Cost of Components': 354.4}, 60); S.moNo = await state(MO, S.mo, 'Reference'); c.saw('on hand after the order ' + JSON.stringify(await stock()));
}, {limit: 600});
await T.step(2, async c => {
  await ems.startNew(UB, UB); const offered = await Till.offers('Manufacturing Order', ''); const nos = offered.map(x => (String(x).match(/WH\/MO\/\d+/) || [])[0]).filter(Boolean); c.saw('offers ' + nos.slice(0, 12).join(' '));
  const states = []; for (const n of nos.slice(0, 12)) { const r = (await api.find(MO, n, ['Reference', 'State'])).find(x => x.Reference === n); states.push(n + ' ' + r?.State); } c.ok('only done orders are offered', nos.length && states.every(x => / Done$/.test(x)), states.join(', '));
  await ems.fill({'Manufacturing Order': S.moNo}); await poll(() => ems.value('Product'), v => !!v, 30); await sleep(2000);
  for (const [f, w] of [['Product', G.table], ['Bill of Material', G.bom], ['Unit', 'Units'], ['Quantity', '4'], ['Source Location', 'WH/Stock'], ['Destination Location', 'WH/Stock']]) { const v = await ems.value(f); c.ok(`${f} shows ${w}`, f === 'Quantity' ? num(v) === 4 : String(v).includes(w), v); }
  for (const f of ['Product', 'Bill of Material', 'Unit']) c.eq(`${f} is closed`, await Till.fixed(f, 3), true);
}, {limit: 300});
await T.step(3, async c => {
  if (!S.ub) { if (!(await ems.value('Manufacturing Order').catch(() => ''))) { await ems.startNew(UB, UB); await ems.fill({'Manufacturing Order': S.moNo}); await poll(() => ems.value('Product'), v => !!v, 30); } await ems.fill({'Quantity': 1}); await ems.idle(800, 6000); const r = await ems.submit(); c.saved('unbuild order', r); S.ub = r.rowId; }
  if (await state(UB, S.ub) !== 'Done') { if (!S.w2) S.w2 = await stock(); await sleep(6000); await ems.open(UB, S.ub); await press(c, 'Unbuild'); } await c.until(UB, S.ub, {'Status': 'Done', 'Quantity': 1}, 150); S.ubNo = await state(UB, S.ub, 'Reference');
  for (const t of ['Product Transfer', 'Components Transfer']) { const id = await born(UB, S.ub, t); await c.until(TR, id, {'Status': 'Done'}, 90); if (t === 'Components Transfer') S.ct = id; }
  await moved(c, 'unbuilt', S.w2, one);
}, {limit: 500});
await T.step(4, async c => {
  const ops = await api.related(TR, T.need('ct'), 'Operations', ['Product', 'Demand', 'Status']); const got = [];
  for (const [p, v] of [[G.top, 50], [G.leg, 32], [G.screw, 1.6], [G.varnish, 5]]) { const o = ops.find(x => x.Product === p); c.ok('a move for ' + p, !!o, JSON.stringify(ops).slice(0, 200)); if (o) { const m = await c.until(SM, o._rowid, {'Value': v}, 90); got.push(num((await api.get(SM, o._rowid, ['Value'])).Value)); } }
  c.eq('together', Math.round(got.reduce((a, b) => a + b, 0) * 100) / 100, 88.6);
}, {limit: 500});
await T.step(5, async c => {
  await ems.open(MO, T.need('mo')); await ems.tab('Unbuilds').catch(() => {}); const rows = await poll(() => ems.rows('Unbuilds'), v => v && v.length, 40) || [];      // a query table: only the screen applies its filter
  c.ok('one unbuild order is listed with reference, quantity 1, Units, Done', rows.length === 1 && rows[0].Reference === S.ubNo && num(rows[0].Quantity) === 1 && /Units/.test(rows[0].Unit) && /Done/.test(rows[0].Status), JSON.stringify(rows).slice(0, 300));
}, {limit: 300});

// ═══ part 2
const OWN = process.mainModule.require(path.join(L.ROOT, 'tests/mrp/_own.js'));
const MO = 'Manufacturing Orders', TR = 'Transfers', UB = 'Unbuild Orders', BM = 'Bills of Materials', SM = 'Stock Moves', UNBUILD = '6b2a005de4b29d3f7d1f9b31', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const G = T ? OWN.of(T, S).names : {}, B = T ? OWN.of(T, S) : {};
const goods = {table: B.tableV, offcut: B.offcutV, top: B.topV, leg: B.legV, screw: B.screwV, varnish: B.varnishV};
const stock = async () => { const o = {}; await Promise.all(Object.entries(goods).map(async ([k, id]) => { o[k] = Math.round((await api.find('Stock', '', ['Location', 'On Hand'], {where: {'Product': id}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)).reduce((a, r) => a + num(r['On Hand']), 0) * 1e4) / 1e4; })); return o; };
const moved = async (c, label, was, want, secs = 90) => { let d = {}; await poll(async () => { const s = await stock(); d = {}; for (const k in want) d[k] = Math.round((s[k] - was[k]) * 1e4) / 1e4; return Object.keys(want).every(k => Math.abs(d[k] - want[k]) < 0.0051); }, v => v === true, secs); for (const k in want) c.eq(`${label}: ${k}`, d[k], want[k]); };
const one = {table: -1, offcut: -1, top: 1, leg: 4, screw: 16, varnish: 0.25};
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
S.names = S.names || {parts: T.name('parts to take apart'), order: T.name('order T')}; const N = S.names;
await T.step(6, async c => {
  if (!S.ub2) { if (!S.w6) S.w6 = await stock(); await ems.startNew(UB, UB); await ems.fill({'Product': G.table, 'Quantity': 1}); await poll(() => ems.value('Unit'), v => !!v, 25); await sleep(3000);
    for (const [f, w] of [['Unit', 'Units'], ['Source Location', 'WH/Stock'], ['Destination Location', 'WH/Stock']]) c.ok(`${f} is ${w}`, String(await ems.value(f)).includes(w), await ems.value(f));
    c.saw('bill after choosing the product: "' + await ems.value('Bill of Material') + '"');
    const r = await ems.submit(); if (r.ok) { S.ub2 = r.rowId; c.saw('saved without a bill'); } else { c.refused('without a bill', r, /Please fill in Bill of Material/i); await ems.fill({'Bill of Material': G.bom}); const r2 = await ems.submit(); c.saved('with the bill', r2); S.ub2 = r2.rowId; } }
  if (!(await state(UB, S.ub2, 'Bill of Material'))) { const t = now(); await sleep(6000); await ems.open(UB, S.ub2); const p = await ems.press('Unbuild'); const said = JSON.stringify(p) + await told(UNBUILD, t, ['Bill of Material'], 60); c.ok('without a bill: Please fill in Bill of Material', /Please fill in Bill of Material/i.test(said), said.slice(-400)); await c.rec(UB, S.ub2, {'Status': 'Draft'}); await ems.open(UB, S.ub2); c.saved('bill chosen', await ems.edit(UB, S.ub2, {'Bill of Material': G.bom})); }
  if (await state(UB, S.ub2) !== 'Done') { await sleep(6000); await ems.open(UB, S.ub2); await press(c, 'Unbuild'); } await c.until(UB, S.ub2, {'Status': 'Done'}, 150); await moved(c, 'unbuilt without order', S.w6, one);
}, {limit: 600});
await T.step(7, async c => {
  if (!S.w7) S.w7 = await stock();
  if (!S.ub3) for (const q of [0, -1]) { await ems.startNew(UB, UB); await ems.fill({'Product': G.table, 'Bill of Material': G.bom, 'Quantity': q}); await ems.idle(800, 6000); const r = await ems.submit(); c.refused('quantity ' + q, r, /The quantity to unbuild must be positive/i); if (!r.ok) await ems.cancelNew(); else c.saw(`quantity ${q} was saved`); }
  if (!S.ub3) { await ems.startNew(UB, UB); await ems.fill({'Product': G.table, 'Bill of Material': G.bom, 'Quantity': 500}); await ems.idle(800, 6000); const r = await ems.submit(); c.saved('order for 500', r); S.ub3 = r.rowId; }
  const t = now(); await sleep(6000); await ems.open(UB, S.ub3); const p = await ems.press('Unbuild'); const said = JSON.stringify(p) + await told(UNBUILD, t, ['Insufficient'], 90); c.ok('notice Insufficient Quantity To Unbuild', /Insufficient Quantity To Unbuild/i.test(said), said.slice(-400));
  await sleep(20000); await c.rec(UB, S.ub3, {'Status': 'Draft'}); const tr = []; for (const k of ['Product Transfer', 'Components Transfer']) for (const x of await api.related(UB, S.ub3, k, [])) tr.push([k, (await api.get(TR, x._rowid, ['Status'])).Status]); c.ok('no transfer stays open', tr.every(x => /Cancelled/.test(x[1])), JSON.stringify(tr)); await moved(c, 'nothing moved', S.w7, {table: 0, offcut: 0, top: 0, leg: 0, screw: 0, varnish: 0}, 15);
}, {limit: 600});
await T.step(8, async c => {
  await ems.open(UB, T.need('ub')); for (const f of ['Product', 'Quantity', 'Source Location']) c.eq(`${f} does not open`, await Till.fixed(f, 3), true);
  const names = (await ems.buttons()).filter(b => b.enabled).map(b => b.name); c.ok('no button Unbuild', !names.includes('Unbuild'), names.join(', '));
  await ems.page.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); const menu = (await ems.page.locator('.hap-dropdown:visible, .hap-popover:visible, .Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts()).join(' | ').replace(/\s+/g, ' '); await ems.page.mouse.click(700, 12); await sleep(500); c.ok('the menu was read, without Delete', menu.length > 3 && !/Delete/.test(menu), menu);
  for (const [view, n] of [['Done', 1], ['Draft', 0]]) { await ems.list(UB, view); const r = await ems.listRows(S.ubNo); c.eq(`rows in view ${view}`, (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(S.ubNo)).length, n); }
}, {limit: 400});
