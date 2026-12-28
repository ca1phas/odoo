// ═══ part 1
const B = T.from('E2E-MRP-01'), G = B.names, MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
S.names = S.names || {body: T.name('Cabinet Body'), board: T.name('Drawer Board'), drawer: T.name('Drawer'), cabinet: T.name('Cabinet'), bomDrawer: T.name('BOM-DRAWER'), bomCabinet: T.name('BOM-CABINET'), shop: T.name('Kitchen Shop'), parts: T.name('cabinet parts'), reference: T.name('cabinets')}; const N = S.names;
const goods = {body: S.bodyV, board: S.boardV, drawer: S.drawerV, cabinet: S.cabinetV}, SO = 'Orders', MTO = 'Replenish on Order (MTO)';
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
// the numbers of manufacturing orders that a field of the open form shows, as a person reads them
const numbers = async (field, n = 1) => { const read = async () => { const { loc } = await ems.item(field); await loc.scrollIntoViewIfNeeded().catch(() => {}); return [...new Set(((await loc.innerText()).match(/WH\/MO\/\d+/g)) || [])].sort(); }; return ((await poll(read, v => v && v.length >= n, 40)) || []).join(', '); };
await T.step(1, async c => {
  await product(c, 'body', {'Cost': 120, 'Purchase': 'on'}); await product(c, 'board', {'Cost': 15, 'Purchase': 'on'}); await product(c, 'drawer', {}); await product(c, 'cabinet', {'Sales Price': 480, 'Routes': [MTO]}); Object.assign(goods, {body: S.bodyV, board: S.boardV, drawer: S.drawerV, cabinet: S.cabinetV});
  await c.rec('Products', S.cabinet, {'Routes': MTO, 'Sales Price': 480, 'Sales Taxes': ''}); await bill(c, 'bomDrawer', N.drawer, N.bomDrawer, [[N.board, 1]]); await bill(c, 'bomCabinet', N.cabinet, N.bomCabinet, [[N.body, 1], [N.drawer, 2]]);
}, {limit: 420});
await T.step(2, async c => { await receive(c, 'receipt', N.parts, [[N.body, 3], [N.board, 6]]); const s = await poll(stock, v => v && v.body.on === 3 && v.board.on === 6, 90); c.eq('On Hand of the bodies', s.body.on, 3); c.eq('On Hand of the boards', s.board.on, 6); }, {limit: 240});
await T.step(3, async c => {
  if (!S.rule) { await ems.startNew('Reordering Rules', 'Reordering Rules'); await ems.fill({'Product': N.drawer, 'Warehouse': 'Shah Alam', 'Location': 'WH/Stock', 'Min': 0, 'Max': 0, 'Trigger': 'Auto'}); c.eq('Route before saving', await Till.chosen('Route') || '', ''); const r = await ems.submit(); c.saved('reordering rule', r); S.rule = r.rowId; }
  await c.until('Reordering Rules', T.need('rule'), {'Route': /^Manufacture/, 'Location': 'WH/Stock', 'Min': 0, 'Max': 0, 'Trigger': 'Auto'}, 90);
}, {limit: 200});
await T.step(4, async c => {
  if (!S.shop) { const r = await ems.create('Contacts', {'Name': N.shop, 'Street': '21 Jalan Dapur', 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Shah Alam', 'ZIP': '40100'}, 'Contacts'); c.saved('customer', r); S.shop = r.rowId; }
  if (!S.order) { await ems.startNew(SO, 'Quotations & Orders'); await ems.fill({'Customer': N.shop, 'Customer Reference': N.reference}); await ems.addRow('Order Lines', {'Product': N.cabinet, 'Quantity': 3}); const r = await ems.submit(); c.saved('sales order', r); S.order = r.rowId; }
  await c.until(SO, T.need('order'), {'Untaxed Amount': 1440, 'Tax': zero, 'Total': 1440}, 60); await c.lines(SO, S.order, 'Order Lines', [{'Product': N.cabinet, 'Quantity': 3, 'Unit Price': 480, 'Subtotal': 1440}], {secs: 30}); S.number = await state(SO, S.order, 'Number');
  if (await state(SO, S.order) === 'Quotation') { await ems.open(SO, S.order); await press(c, 'Confirm'); } await c.until(SO, S.order, {'Status': 'Sales Order'}, 90); S.delivery = S.delivery || await born(SO, S.order, 'Deliveries'); await c.until(TR, T.need('delivery'), {'Status': /^Waiting/, 'Source Document': S.number}, 90);
  const mine = () => api.find(MO, '', ['Reference', 'Source', 'State', 'Quantity To Produce'], {where: {'Product': S.cabinetV}}); const l = await poll(mine, undefined, 120); S.mo = S.mo || l?.[0]?._rowid; await c.until(MO, T.need('mo'), {'State': 'Confirmed', 'Quantity To Produce': 3, 'Source': new RegExp(S.number), 'Bill of Material': new RegExp(N.bomCabinet)}, 120); S.moNo = await state(MO, S.mo, 'Reference'); await sleep(15000); c.eq('manufacturing orders for cabinets', (await mine()).length, 1);
}, {limit: 420});
await T.step(5, async c => {
  await ems.open(SO, T.need('order')); await ems.tab('Other Info'); c.has('the sales order lists', await numbers('Manufacturing Orders'), S.moNo); await c.until(MO, S.mo, {'Sales Order': S.number}, 60); await ems.open(MO, S.mo); await c.form({'Sales Order': S.number});
}, {limit: 150});

// ═══ part 2
const B = T.from('E2E-MRP-01'), G = B.names, MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
S.names = S.names || {body: T.name('Cabinet Body'), board: T.name('Drawer Board'), drawer: T.name('Drawer'), cabinet: T.name('Cabinet'), bomDrawer: T.name('BOM-DRAWER'), bomCabinet: T.name('BOM-CABINET'), shop: T.name('Kitchen Shop'), parts: T.name('cabinet parts'), reference: T.name('cabinets')}; const N = S.names;
const goods = {body: S.bodyV, board: S.boardV, drawer: S.drawerV, cabinet: S.cabinetV}, SO = 'Orders', MTO = 'Replenish on Order (MTO)';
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
const rest = async id => ((await poll(() => api.find(MO, '', ['Reference', 'Quantity To Produce'], {where: {'Backorder of': id}}), v => v && v.length, 120)) || [])[0]?._rowid;
// the manufacturing orders the sales order shows on its form
// the numbers of manufacturing orders that a field of the open form shows, as a person reads them
const numbers = async (field, n = 1) => { const read = async () => { const { loc } = await ems.item(field); await loc.scrollIntoViewIfNeeded().catch(() => {}); return [...new Set(((await loc.innerText()).match(/WH\/MO\/\d+/g)) || [])].sort(); }; return ((await poll(read, v => v && v.length >= n, 40)) || []).join(', '); };
const listed = async n => { await ems.open(SO, T.need('order')); await ems.tab('Other Info'); return numbers('Manufacturing Orders', n); }; // S.subNo may stand there too
await T.step(6, async c => {
  if (await state(MO, T.need('mo'), 'State') !== 'Done') await c.lines(MO, S.mo, 'Components', [{'Product': N.body, 'To Consume': 3}, {'Product': N.drawer, 'To Consume': 6}], {exact: true, secs: 60});
  const of = () => api.find(MO, '', ['Reference', 'Quantity To Produce'], {where: {'Product': S.drawerV}}); const l = await poll(of, undefined, 180); S.sub = S.sub || l?.[0]?._rowid; await c.until(MO, T.need('sub'), {'State': /Confirmed|Done/, 'Quantity To Produce': 6, 'Made For': S.moNo}, 90); S.subNo = await state(MO, S.sub, 'Reference');
  if (await state(MO, S.sub, 'State') !== 'Done') { await reserved(c, S.mo, [[N.body, 3], [N.drawer, 6, '', 0]]); await c.rec(MO, S.mo, {'MO Readiness': /^Waiting/}); } c.eq('orders for drawers', (await of()).length, 1);
  await ems.open(MO, S.mo); const l2 = await poll(() => ems.rows('Sub-Assemblies'), undefined, 40) || []; c.eq('lines in Sub-Assemblies', l2.length, 1); c.eq('its product', l2[0]?.Product, N.drawer); c.eq('its quantity', l2[0]?.['Quantity To Produce'], 6);
}, {limit: 360});
await T.step(7, async c => {
  if (await state(MO, T.need('sub'), 'State') !== 'Done') { S.before7 = await stock(); await ems.open(MO, S.sub); await press(c, 'Produce All'); } await c.until(MO, S.sub, {'State': 'Done', 'Quantity Producing': 6}, 150); await moved(c, 'On Hand', T.need('before7'), 'on', {drawer: 6, board: -6});
  await c.until(MO, S.mo, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120); await reserved(c, S.mo, [[N.body, 3], [N.drawer, 6]]);
}, {limit: 300});
await T.step(8, async c => {
  if (await state(MO, T.need('mo'), 'State') !== 'Done') { c.saved('2 typed in Quantity Producing', await ems.edit(MO, S.mo, {'Quantity Producing': 2}, MO)); await sleep(5000); await ems.open(MO, S.mo); await press(c, 'Produce'); } await c.until(MO, S.mo, {'State': 'Done', 'Quantity Producing': 2}, 300); /* a part and the backorder: 65 s, 179 s when the app was busy (28 Dec, 12:02) */
  if (await state(TR, T.need('delivery')) !== 'Done') await c.lines(TR, S.delivery, 'Operations', [{'Product': N.cabinet, 'Demand': 3, 'Quantity': 2}], {exact: true, secs: 90}); S.back = S.back || await rest(S.mo); await c.until(MO, T.need('back'), {'State': /Confirmed|Done/, 'MO Readiness': 'Ready', 'Quantity To Produce': 1, 'Backorder of': S.moNo, 'Source': new RegExp(S.number)}, 120); await c.until(MO, S.back, {'Sales Order': S.number}, 30); S.backNo = await state(MO, S.back, 'Reference');
  const seen = await listed(2); c.has('the sales order lists the first order', seen, S.moNo); c.has('the sales order lists the backorder', seen, S.backNo); if (seen.includes(S.subNo)) c.saw('it lists the order for the drawers too; Odoo shows only orders of the first level (sale_mrp/models/sale_order.py)'); await ems.list(MO, 'Backorders'); const r = (await ems.listRows(S.backNo)) || []; c.ok('it stands in the view Backorders', r.some(x => Object.values(x).includes(S.backNo)), JSON.stringify(r).slice(0, 200));
}, {limit: 560});
await T.step(9, async c => {
  if (await state(MO, T.need('back'), 'State') !== 'Done') { await sleep(5000); await ems.open(MO, S.back); await press(c, 'Produce All'); } await c.until(MO, S.back, {'State': 'Done', 'Quantity Producing': 1}, 150);
  if (await state(TR, S.delivery) !== 'Done') { await c.until(TR, S.delivery, {'Status': 'Ready'}, 90); await c.lines(TR, S.delivery, 'Operations', [{'Product': N.cabinet, 'Demand': 3, 'Quantity': 3}], {exact: true, secs: 60}); await ems.open(TR, S.delivery); await press(c, 'Validate'); } await c.until(TR, S.delivery, {'Status': 'Done'}, 120);
  await c.until(SO, S.order, {'Delivery Status': 'Fully Delivered'}, 120); const l = await api.related(SO, S.order, 'Order Lines', ['Product']); await c.until('Order Lines', l[0]._rowid, {'Quantity Delivered': 3}, 60); const s = await poll(stock, v => v && Object.values(v).every(x => x.on === 0), 60); for (const k of Object.keys(goods)) c.eq(`On Hand of ${k}`, s[k].on, 0);
}, {limit: 420});
await T.step(10, async c => {
  await c.until(MO, T.need('mo'), {'Real Cost of Components': 300, 'Real Cost': 300}, 90); await c.until(MO, T.need('back'), {'Real Cost of Components': 150, 'Real Cost': 150}, 90); await ems.open(MO, S.mo); await c.form({'Real Cost': 300}); await c.until('Products', S.cabinet, {'Cost': 150}, 60);
  const m = await api.related(TR, S.delivery, 'Operations', ['Product']); await c.until('Stock Moves', m[0]._rowid, {'Value': x => Math.abs(Math.abs(num(x)) - 450) < 0.006}, 90);
}, {limit: 200});
