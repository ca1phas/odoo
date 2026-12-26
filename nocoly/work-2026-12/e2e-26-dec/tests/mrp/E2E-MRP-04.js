// ═══ part 1
const B = T.from('E2E-MRP-01'), G = B.names, MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
S.names = S.names || {seat: T.name('Stool Seat'), leg: T.name('Stool Leg'), stool: T.name('Stool'), bom: T.name('BOM-STOOL'), glue: T.name('Glue the stool'), parts1: T.name('stool parts 1'), parts2: T.name('stool parts 2'), orderA: T.name('order A'), orderB: T.name('order B urgent'), orderK: T.name('order Kuantan')}; const N = S.names;
const goods = {seat: S.seatV, leg: S.legV, stool: S.stoolV}, parts = n => [[N.seat, n], [N.leg, 3 * n]];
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
// a product of this flow in the category Workshop; its variant is waited for
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': N[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
// a bill of materials: head, components [[name, quantity], …], operations [{…}, …]
const bill = async (c, key, name, ref, components, operations = []) => {
  if (!S[key]) { await ems.startNew('Bills of Materials', 'Bills of Materials'); await ems.fill({'Product': name, 'Reference': ref}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); const r = await ems.submit(); c.saved(`bill ${ref}`, r); S[key] = r.rowId; }
  const have = (await api.related('Bills of Materials', T.need(key), 'Components', ['Component'])).map(r => r.Component), ops = (await api.related('Bills of Materials', S[key], 'Operations', ['Operation'])).map(r => r.Operation); await ems.open('Bills of Materials', S[key]);
  for (const [p, q] of components) if (!have.includes(p)) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) if (!ops.includes(o.Operation)) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o));
  await c.rec('Bills of Materials', S[key], {'Product': name, 'Reference': ref, 'Quantity': 1, 'Unit': 'Units', 'Active': 'on', 'BoM Type': 'Manufacture this product'}); await c.lines('Bills of Materials', S[key], 'Components', components.map(([p, q]) => ({'Component': p, 'Quantity': q, 'Unit': 'Units'})), {exact: true, secs: 40});
};
// On Hand of the goods, waited for
const onHand = async (c, want, secs = 90) => { const s = await poll(stock, v => v && Object.keys(want).every(k => Math.abs(v[k].on - want[k]) < 0.0051), secs); for (const k of Object.keys(want)) c.eq(`On Hand of ${k}`, s[k].on, want[k]); };
// the components of an order as they stand on its form: product, needed, reserved, status
const components = async (c, id, want) => { let l = []; const good = v => v && v.length === want.length && want.every(([p, q, got, st]) => v.some(r => r.Product === p && num(r['To Consume']) === q && num(r.Quantity) === got && st.test(r.Status || ''))); for (const t0 = Date.now(); ; await sleep(4000)) { await ems.open(MO, id); l = await poll(() => ems.rows('Components'), undefined, 20); if (good(l) || Date.now() - t0 > 60000) break; } c.ok('components on the form', good(l), JSON.stringify((l || []).map(r => [r.Product, r['To Consume'], r.Quantity, r.Status].join('/'))).slice(0, 300)); };
await T.step(1, async c => {
  await product(c, 'seat', {'Cost': 20, 'Purchase': 'on'}); await product(c, 'leg', {'Cost': 4, 'Purchase': 'on'}); await product(c, 'stool', {'Sales Price': 65}); Object.assign(goods, {seat: S.seatV, leg: S.legV, stool: S.stoolV});
  await bill(c, 'bom', N.stool, N.bom, [[N.seat, 1], [N.leg, 3]], [{'Operation': N.glue, 'Work Center': G.assembly, 'Manual Duration': 6}]); const o = await c.lines('Bills of Materials', S.bom, 'Operations', [{'Operation': N.glue, 'Work Center': G.assembly}], {exact: true, secs: 30}); if (o[0]) await c.until('Operations', o[0]._rowid, {'Duration': 6}, 30);
}, {limit: 360});
await T.step(2, async c => { await receive(c, 'receipt1', N.parts1, [[N.seat, 8], [N.leg, 36]]); await onHand(c, {seat: 8, leg: 36}); }, {limit: 240});
await T.step(3, async c => { await order(c, 'a', N.stool, 10, N.orderA, parts(10)); await c.until(MO, S.a, {'State': 'Confirmed', 'MO Readiness': /^Waiting$/}, 120); await reserved(c, S.a, [[N.seat, 10, '', 8], [N.leg, 30]]); await components(c, S.a, [[N.seat, 10, 8, /^Partially Available$/], [N.leg, 30, 30, /^Ready$/]]); }, {limit: 300});
await T.step(4, async c => {
  await ems.open(MO, T.need('a')); const p = await ems.press('Produce All'); c.saw(`Produce All answered: ${JSON.stringify({ok: p.ok, msgs: p.msgs, errors: p.errors}).slice(0, 200)}`); await sleep(25000); await c.rec(MO, S.a, {'State': 'Confirmed', 'MO Readiness': /^Waiting$/, 'Quantity Producing': zero}); await onHand(c, {seat: 8, leg: 36, stool: 0}, 10);
  for (const t of ['Components Transfer', 'Finished Products Transfer']) c.not(`${t} is not done`, await state(TR, await born(MO, S.a, t)), 'Done');
}, {limit: 200});
await T.step(5, async c => { await order(c, 'b', N.stool, 2, N.orderB, parts(2)); await c.until(MO, S.b, {'State': 'Confirmed', 'MO Readiness': /^Waiting$/}, 120); await reserved(c, S.b, [[N.seat, 2, '', 0], [N.leg, 6]]); }, {limit: 300});

// ═══ part 2
const B = T.from('E2E-MRP-01'), G = B.names, MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
S.names = S.names || {seat: T.name('Stool Seat'), leg: T.name('Stool Leg'), stool: T.name('Stool'), bom: T.name('BOM-STOOL'), glue: T.name('Glue the stool'), parts1: T.name('stool parts 1'), parts2: T.name('stool parts 2'), orderA: T.name('order A'), orderB: T.name('order B urgent'), orderK: T.name('order Kuantan')}; const N = S.names;
const goods = {seat: S.seatV, leg: S.legV, stool: S.stoolV}, parts = n => [[N.seat, n], [N.leg, 3 * n]];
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
// a product of this flow in the category Workshop; its variant is waited for
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': N[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
// a bill of materials: head, components [[name, quantity], …], operations [{…}, …]
const bill = async (c, key, name, ref, components, operations = []) => {
  if (!S[key]) { await ems.startNew('Bills of Materials', 'Bills of Materials'); await ems.fill({'Product': name, 'Reference': ref}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); const r = await ems.submit(); c.saved(`bill ${ref}`, r); S[key] = r.rowId; }
  const have = (await api.related('Bills of Materials', T.need(key), 'Components', ['Component'])).map(r => r.Component), ops = (await api.related('Bills of Materials', S[key], 'Operations', ['Operation'])).map(r => r.Operation); await ems.open('Bills of Materials', S[key]);
  for (const [p, q] of components) if (!have.includes(p)) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) if (!ops.includes(o.Operation)) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o));
  await c.rec('Bills of Materials', S[key], {'Product': name, 'Reference': ref, 'Quantity': 1, 'Unit': 'Units', 'Active': 'on', 'BoM Type': 'Manufacture this product'}); await c.lines('Bills of Materials', S[key], 'Components', components.map(([p, q]) => ({'Component': p, 'Quantity': q, 'Unit': 'Units'})), {exact: true, secs: 40});
};
// On Hand of the goods, waited for
const onHand = async (c, want, secs = 90) => { const s = await poll(stock, v => v && Object.keys(want).every(k => Math.abs(v[k].on - want[k]) < 0.0051), secs); for (const k of Object.keys(want)) c.eq(`On Hand of ${k}`, s[k].on, want[k]); };
// the components of an order as they stand on its form: product, needed, reserved, status
const components = async (c, id, want) => { let l = []; const good = v => v && v.length === want.length && want.every(([p, q, got, st]) => v.some(r => r.Product === p && num(r['To Consume']) === q && num(r.Quantity) === got && st.test(r.Status || ''))); for (const t0 = Date.now(); ; await sleep(4000)) { await ems.open(MO, id); l = await poll(() => ems.rows('Components'), undefined, 20); if (good(l) || Date.now() - t0 > 60000) break; } c.ok('components on the form', good(l), JSON.stringify((l || []).map(r => [r.Product, r['To Consume'], r.Quantity, r.Status].join('/'))).slice(0, 300)); };
// with many buttons the page puts some into More › Undo or Stop; on a wide screen the group stands in the row, where the helper finds it
const wide = async fn => { const v = ems.page.viewportSize(); await ems.page.setViewportSize({width: 2400, height: v.height}); try { return await fn(); } finally { await ems.page.setViewportSize(v); } };
await T.step(6, async c => {
  const a = await born(MO, T.need('a'), 'Components Transfer'); if (await state(MO, T.need('b'), 'MO Readiness') !== 'Ready') { await wide(async () => { await ems.open(TR, a); await press(c, 'Unreserve'); }); await reserved(c, S.a, [[N.seat, 10, '', 0], [N.leg, 30, '', 0]]); await c.until(MO, S.a, {'State': 'Confirmed', 'MO Readiness': /^Waiting$/}, 60); await sleep(5000); await ems.open(MO, S.b); await press(c, 'Check availability'); }
  await c.until(MO, S.b, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 90); await reserved(c, S.b, parts(2)); await reserved(c, S.a, [[N.seat, 10, '', 0], [N.leg, 30, '', 0]]); await c.rec(MO, S.a, {'MO Readiness': /^Waiting$/}); S.freed = 1;
}, {limit: 300});
await T.step(7, async c => {
  T.need('freed'); if (await state(MO, T.need('b'), 'State') !== 'Done') { await sleep(5000); await ems.open(MO, S.b); await press(c, 'Produce All'); } await c.until(MO, S.b, {'State': 'Done', 'Quantity Producing': 2}, 150); await onHand(c, {stool: 2, seat: 6, leg: 30}); await workOrders(c, S.b, [{'Work Order': N.glue, 'Status': 'Finished', 'Real Duration': 22}], 90); S.bMade = 1;
}, {limit: 240});
await T.step(8, async c => {
  T.need('bMade'); await receive(c, 'receipt2', N.parts2, [[N.seat, 5], [N.leg, 3]]); await onHand(c, {seat: 11, leg: 33}); await sleep(5000); c.saw(`order A before the press: ${await state(MO, S.a, 'MO Readiness')}`); await ems.open(MO, S.a); await press(c, 'Check availability'); await c.until(MO, S.a, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 90); await reserved(c, S.a, parts(10)); S.aReady = 1;
}, {limit: 300});
await T.step(9, async c => {
  T.need('aReady'); const was = await stock(); if (!S.k) { await ems.startNew(MO, MO); await ems.fill({'Product': N.stool, 'Quantity To Produce': 1, 'Source': N.orderK, 'Operation Type': 'Kuantan Warehouse: Manufacturing'}); for (const f of ['Components Location', 'Finished Products Location']) c.eq(`${f} on the form`, await poll(() => ems.value(f), v => v === 'KUA/Stock', 20), 'KUA/Stock'); const r = await ems.submit(); c.saved('order for Kuantan', r); S.k = r.rowId; }
  await order(c, 'k', N.stool, 1, N.orderK, parts(1)); await c.until(MO, S.k, {'State': /Confirmed|Cancelled/, 'Operation Type': 'Kuantan Warehouse: Manufacturing', 'Components Location': 'KUA/Stock', 'Finished Products Location': 'KUA/Stock'}, 120);
  if (await state(MO, S.k, 'State') === 'Confirmed') { await c.until(MO, S.k, {'MO Readiness': /^Waiting$/}, 60); await reserved(c, S.k, [[N.seat, 1, '', 0], [N.leg, 3, '', 0]]); c.eq('seats free in Shah Alam', was.seat.free, 1); c.eq('legs free in Shah Alam', was.leg.free, 3); await sleep(5000); await ems.open(MO, S.k); await press(c, 'Cancel'); }
  await c.until(MO, S.k, {'State': 'Cancelled'}, 120); for (const t of ['Components Transfer', 'Finished Products Transfer']) await c.until(TR, await born(MO, S.k, t), {'Status': 'Cancelled'}, 90);
}, {limit: 300});
await T.step(10, async c => {
  T.need('aReady'); if (await state(MO, T.need('a'), 'State') !== 'Done') { await sleep(5000); await ems.open(MO, S.a); await press(c, 'Produce All'); } await c.until(MO, S.a, {'State': 'Done', 'Quantity Producing': 10}, 150); const w = await workOrders(c, S.a, [{'Work Order': N.glue, 'Status': 'Finished', 'Real Duration': 70}], 90);
  const t = await poll(() => api.related(WO, w[0]._rowid, 'Time', ['Duration', 'Loss Reason', 'Work Center']), undefined, 60) || []; c.eq('lines in Work Center Time', t.length, 1); c.eq('minutes of the line', t[0]?.Duration, 70); await c.until(MO, S.a, {'Real Cost of Components': 320, 'Real Cost of Operations': 70, 'Real Cost': 390}, 90); await onHand(c, {stool: 12, seat: 1, leg: 3}); const s = await stock(); c.eq('nothing is reserved', s.seat.held + s.leg.held + s.stool.held, 0);
}, {limit: 300});
