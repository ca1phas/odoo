// ═══ part 1
const OWN = process.mainModule.require(path.join(L.ROOT, 'tests/mrp/_own.js'));
await OWN.make({T, S, ems, api, sleep, log}, '03');
const B = OWN.of(T, S), G = B.names, MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
S.names = S.names || {parts: T.name('parts for order C'), orderC: T.name('order C'), orderD: T.name('order D')}; const N = S.names, goods = {top: B.topV, leg: B.legV, screw: B.screwV, varnish: B.varnishV, offcut: B.offcutV, table: B.tableV};
const parts = n => [[G.top, n], [G.leg, 4 * n], [G.screw, 16 * n], [G.varnish, 250 * n, 'ml']];
// what stands in a place of the goods: {top: {on, held, free}, …}; goods = {key: id of the variant}
const stock = async (at = /WH\/Stock/) => { const o = {}; await Promise.all(Object.entries(goods).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => at.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// waits until the stock has moved by the wanted figures since `was`
const moved = async (c, label, was, field, want, secs = 90) => { let d = {}; await poll(async () => { const now = await stock(); d = {}; for (const k of Object.keys(want)) d[k] = Math.round((now[k][field] - was[k][field]) * 1e4) / 1e4; return Object.keys(want).every(k => Math.abs(d[k] - want[k]) < 0.0051); }, v => v === true, secs); for (const k of Object.keys(want)) c.eq(`${label}: ${k}`, d[k], want[k]); };
// Inventory › Transfers › New, Shah Alam: Receipts, into WH/Stock, then Mark as To Do and Validate; lines = [[name, quantity], …]
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.rec(TR, T.need(key), {'Operation Type': 'Shah Alam: Receipts', 'Destination Location': 'WH/Stock', 'Source Document': source}); await c.lines(TR, S[key], 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(4000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// a new manufacturing order: typed, saved, its components waited for, confirmed when `go`
const order = async (c, key, product, quantity, source, parts, {go = true, more = {}} = {}) => {
  if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': product, 'Quantity To Produce': quantity, 'Source': source, ...more}); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; }
  await c.lines(MO, T.need(key), 'Components', parts.map(([p, q, u]) => ({'Product': p, 'To Consume': q, 'Unit': u || 'Units'})), {exact: true, secs: 90}); const o = await api.get(MO, S[key], ['State', 'Reference']); S[key + 'No'] = o.Reference;
  if (go && o.State === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); }
};
// the parts of the components transfer of an order: what is reserved
const reserved = async (c, id, parts) => { const t = await born(MO, id, 'Components Transfer'); await c.lines(TR, t, 'Operations', parts.map(([p, q, u, got]) => ({'Product': p, 'Demand': q, 'Quantity': got === undefined ? q : got ? got : zero, ...(u ? {'Unit': u} : {})})), {exact: true, secs: 60}); return t; };
const workOrders = async (c, id, want, secs = 60) => c.lines(MO, id, 'Work Orders', want, {exact: true, secs});
await T.step(1, async c => { if (!S.stock0) S.stock0 = await stock(); await receive(c, 'receipt', N.parts, [[G.top, 13], [G.leg, 52], [G.screw, 208], [G.varnish, 3.25]]); await moved(c, 'On Hand', S.stock0, 'on', {top: 13, leg: 52, screw: 208, varnish: 3.25}); }, {limit: 300});
await T.step(2, async c => {
  await order(c, 'first', G.table, 10, N.orderC, parts(10), {more: {'Deadline': T.day(7) + ' 17:00'}}); await c.until(MO, S.first, {'State': 'Confirmed', 'MO Readiness': 'Ready', 'Bill of Material': new RegExp(G.bom)}, 120); await reserved(c, S.first, parts(10));
  await workOrders(c, S.first, [{'Work Order': G.cutOp, 'Expected Duration': 165}, {'Work Order': G.asmOp, 'Expected Duration': 310}]);
}, {limit: 300});
await T.step(3, async c => {
  await ems.open(MO, T.need('first')); if (num(await state(MO, S.first, 'Quantity Producing')) !== 6) c.saved('6 typed in Quantity Producing', await ems.edit(MO, S.first, {'Quantity Producing': 6}, MO)); await c.rec(MO, S.first, {'Quantity Producing': 6}); S.before3 = await stock(); await ems.open(MO, S.first); const p = await ems.press('Produce All'); c.saw(`Produce All answered: ${JSON.stringify({ok: p.ok, msgs: p.msgs, errors: p.errors, window: (p.window || '').slice(0, 120)}).slice(0, 300)}`);
  await sleep(25000); await c.rec(MO, S.first, {'State': 'Confirmed', 'Quantity Producing': 6}); await moved(c, 'nothing leaves the stock', S.before3, 'on', {top: 0, leg: 0, screw: 0, varnish: 0, table: 0, offcut: 0}, 5);
}, {limit: 200});
await T.step(4, async c => {
  if (await state(MO, T.need('first'), 'State') !== 'Done') { await sleep(5000); S.before4 = await stock(); await ems.open(MO, S.first); await press(c, 'Produce'); } await c.until(MO, S.first, {'State': 'Done', 'Quantity Producing': 6}, 150); await moved(c, 'On Hand', T.need('before4'), 'on', {table: 6, offcut: 6, top: -6, leg: -24, screw: -96, varnish: -1.5});
  await workOrders(c, S.first, [{'Work Order': G.cutOp, 'Status': 'Finished', 'Real Duration': 105}, {'Work Order': G.asmOp, 'Status': 'Finished', 'Real Duration': 190}], 90);
}, {limit: 300});

// ═══ part 2
const OWN = process.mainModule.require(path.join(L.ROOT, 'tests/mrp/_own.js'));
const B = OWN.of(T, S), G = B.names, MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
S.names = S.names || {parts: T.name('parts for order C'), orderC: T.name('order C'), orderD: T.name('order D')}; const N = S.names, goods = {top: B.topV, leg: B.legV, screw: B.screwV, varnish: B.varnishV, offcut: B.offcutV, table: B.tableV};
const parts = n => [[G.top, n], [G.leg, 4 * n], [G.screw, 16 * n], [G.varnish, 250 * n, 'ml']];
// what stands in a place of the goods: {top: {on, held, free}, …}; goods = {key: id of the variant}
const stock = async (at = /WH\/Stock/) => { const o = {}; await Promise.all(Object.entries(goods).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => at.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// waits until the stock has moved by the wanted figures since `was`
const moved = async (c, label, was, field, want, secs = 90) => { let d = {}; await poll(async () => { const now = await stock(); d = {}; for (const k of Object.keys(want)) d[k] = Math.round((now[k][field] - was[k][field]) * 1e4) / 1e4; return Object.keys(want).every(k => Math.abs(d[k] - want[k]) < 0.0051); }, v => v === true, secs); for (const k of Object.keys(want)) c.eq(`${label}: ${k}`, d[k], want[k]); };
// Inventory › Transfers › New, Shah Alam: Receipts, into WH/Stock, then Mark as To Do and Validate; lines = [[name, quantity], …]
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.rec(TR, T.need(key), {'Operation Type': 'Shah Alam: Receipts', 'Destination Location': 'WH/Stock', 'Source Document': source}); await c.lines(TR, S[key], 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(4000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// a new manufacturing order: typed, saved, its components waited for, confirmed when `go`
const order = async (c, key, product, quantity, source, parts, {go = true, more = {}} = {}) => {
  if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': product, 'Quantity To Produce': quantity, 'Source': source, ...more}); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; }
  await c.lines(MO, T.need(key), 'Components', parts.map(([p, q, u]) => ({'Product': p, 'To Consume': q, 'Unit': u || 'Units'})), {exact: true, secs: 90}); const o = await api.get(MO, S[key], ['State', 'Reference']); S[key + 'No'] = o.Reference;
  if (go && o.State === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); }
};
// the parts of the components transfer of an order: what is reserved
const reserved = async (c, id, parts) => { const t = await born(MO, id, 'Components Transfer'); await c.lines(TR, t, 'Operations', parts.map(([p, q, u, got]) => ({'Product': p, 'Demand': q, 'Quantity': got === undefined ? q : got ? got : zero, ...(u ? {'Unit': u} : {})})), {exact: true, secs: 60}); return t; };
const workOrders = async (c, id, want, secs = 60) => c.lines(MO, id, 'Work Orders', want, {exact: true, secs});
const closed = async (f, secs) => { const { loc } = await ems.item(f); return await loc.locator('.customFormControlUser').count() ? !(await loc.locator('.controlAddButton, .tagDel').count()) : Till.fixed(f, secs); };
// the order that was made for the rest of another one
const rest = async id => ((await poll(() => api.find(MO, '', ['Reference', 'Quantity To Produce'], {where: {'Backorder of': id}}), v => v && v.length, 120)) || [])[0]?._rowid;
await T.step(5, async c => {
  S.second = S.second || await rest(T.need('first')); const f = await api.get(MO, S.first, ['Reference', 'Deadline', 'Bill of Material']); await c.until(MO, T.need('second'), {'State': 'Confirmed', 'MO Readiness': 'Ready', 'Quantity To Produce': 4, 'Backorder of': f.Reference, 'Bill of Material': f['Bill of Material'], 'Source': N.orderC, 'Deadline': f.Deadline, 'Responsible': ME}, 120); S.secondNo = await state(MO, S.second, 'Reference');
  await c.lines(MO, S.second, 'Components', parts(4).map(([p, q, u]) => ({'Product': p, 'To Consume': q, 'Unit': u || 'Units'})), {exact: true, secs: 60}); await reserved(c, S.second, parts(4)); await workOrders(c, S.second, [{'Work Order': G.cutOp, 'Expected Duration': 75}, {'Work Order': G.asmOp, 'Expected Duration': 130}]);
  const l = await c.lines(MO, S.second, 'By-Products', [{'By-product': G.offcut}], {exact: true, secs: 60}); if (l[0]) await c.until('By-products', l[0]._rowid, {'To Produce': 4}, 40);
  await ems.list(MO, 'Backorders'); const r = (await ems.listRows(S.secondNo)) || []; c.ok('it stands in the view Backorders', r.some(x => Object.values(x).includes(S.secondNo)), JSON.stringify(r).slice(0, 200)); await ems.open(MO, S.second); c.eq('Responsible is closed on the open order', await closed('Responsible'), false);
}, {limit: 300});
await T.step(6, async c => {
  if (await state(MO, T.need('second'), 'State') !== 'Done') { c.saved('1 typed in Quantity Producing', await ems.edit(MO, S.second, {'Quantity Producing': 1}, MO)); S.before6 = await stock(); await sleep(4000); await ems.open(MO, S.second); await press(c, 'Produce'); } await c.until(MO, S.second, {'State': 'Done', 'Quantity Producing': 1}, 150);
  await moved(c, 'On Hand', T.need('before6'), 'on', {table: 1, offcut: 1, top: -1, leg: -4, screw: -16, varnish: -0.25}); await workOrders(c, S.second, [{'Work Order': G.cutOp, 'Status': 'Finished', 'Real Duration': 30}, {'Work Order': G.asmOp, 'Status': 'Finished', 'Real Duration': 40}], 90);
  S.third = S.third || await rest(S.second); await c.until(MO, T.need('third'), {'State': 'Confirmed', 'MO Readiness': 'Ready', 'Quantity To Produce': 3, 'Backorder of': S.secondNo, 'Source': N.orderC}, 120); await reserved(c, S.third, parts(3));
}, {limit: 300});
await T.step(7, async c => {
  if (await state(MO, T.need('third'), 'State') !== 'Cancelled') { S.before7 = await stock(); await ems.open(MO, S.third); const w = await ems.press('Cancel', {confirm: false}); c.has('the question', w.window || '', 'Are you sure you want to cancel this manufacturing order?'); await ems.open(MO, S.third); await press(c, 'Cancel'); }
  await c.until(MO, S.third, {'State': 'Cancelled'}, 120); for (const t of ['Components Transfer', 'Finished Products Transfer']) { const id = await born(MO, S.third, t); await c.until(TR, id, {'Status': 'Cancelled'}, 90); } const by = await api.related(MO, S.third, 'By-Products Transfer', ['Status']); c.ok('its by-products transfer is cancelled, if there is one', by.every(x => x.Status === 'Cancelled'), JSON.stringify(by));
  await workOrders(c, S.third, [{'Work Order': G.cutOp, 'Status': 'Cancelled'}, {'Work Order': G.asmOp, 'Status': 'Cancelled'}], 90); await moved(c, 'free again', T.need('before7'), 'free', {top: 3, leg: 12, screw: 48, varnish: 0.75});
}, {limit: 300});
await T.step(8, async c => {
  await order(c, 'fourth', G.table, 4, N.orderD, parts(4)); await c.until(MO, S.fourth, {'State': /Confirmed|Done/}, 120);
  if (await state(MO, S.fourth, 'State') === 'Confirmed') {
    const r = await ems.edit(MO, S.fourth, {'Quantity Producing': -2}, MO); c.refused('-2 in Quantity Producing', r, /Please enter a number greater than or equal to 0/i); await ems.discard(); await c.rec(MO, S.fourth, {'Quantity Producing': zero});
    if (num(await state(MO, S.fourth, 'Quantity To Produce')) === 4) { await ems.open(MO, S.fourth); await press(c, 'Change Quantity', {fill: {'New Quantity': 3}}); } await c.until(MO, S.fourth, {'Quantity To Produce': 3, 'State': 'Confirmed'}, 120);
    await c.lines(MO, S.fourth, 'Components', parts(3).map(([p, q, u]) => ({'Product': p, 'To Consume': q, 'Unit': u || 'Units'})), {exact: true, secs: 90}); await workOrders(c, S.fourth, [{'Work Order': G.cutOp, 'Expected Duration': 60}, {'Work Order': G.asmOp, 'Expected Duration': 100}], 90);
    if (await state(MO, S.fourth, 'MO Readiness') !== 'Ready') { c.saw('the order waited for the fourth table; Check availability after the change'); await sleep(5000); await ems.open(MO, S.fourth); await press(c, 'Check availability'); } await c.until(MO, S.fourth, {'MO Readiness': 'Ready'}, 90); S.before8 = await stock(); await sleep(5000); await ems.open(MO, S.fourth); await press(c, 'Produce All');
  }
  await c.until(MO, S.fourth, {'State': 'Done', 'Quantity Producing': 3}, 150); await moved(c, 'On Hand', T.need('before8'), 'on', {table: 3, offcut: 3, top: -3, leg: -12, screw: -48, varnish: -0.75}); await sleep(15000); c.eq('orders made for a rest of it', (await api.find(MO, '', ['Reference'], {where: {'Backorder of': S.fourth}})).length, 0);
}, {limit: 420});
await T.step(9, async c => { const w = T.need('stock0'); await moved(c, 'On Hand since step 1', w, 'on', {table: 10, offcut: 10, top: 3, leg: 12, screw: 48, varnish: 0.75}, 30); await moved(c, 'Reserved since step 1', w, 'held', {table: 0, offcut: 0, top: 0, leg: 0, screw: 0, varnish: 0}, 30); }, {limit: 150});
