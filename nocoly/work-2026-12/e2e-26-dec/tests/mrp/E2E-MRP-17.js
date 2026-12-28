// ═══ part 1
const MO = 'Manufacturing Orders', TR = 'Transfers', BM = 'Bills of Materials', PV = 'Product Variants', RR = 'Reordering Rules', SO = 'Orders', REPL = '6b2bcd97f628c04aa3ab1f55', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const G = T ? T.from('E2E-MRP-01').names : {};
const stockOf = async id => Math.round((await api.find('Stock', '', ['Location', 'On Hand'], {where: {'Product': id}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)).reduce((a, r) => a + num(r['On Hand']), 0) * 1e4) / 1e4;
const has = async (c, label, id, on, secs = 90) => { const v = await poll(() => stockOf(id), x => x === on, secs); c.eq(`On Hand of ${label}`, v, on); };
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const orders = async () => (await api.find(MO, '', ['Reference', 'State', 'Quantity To Produce', 'Deadline', 'Reordering Rule', 'MO Readiness', 'Creation Time'], {where: {'Product': S.boardV}, pageSize: 100}));
const newOrder = async (had, secs = 150) => (await poll(async () => (await orders()).filter(r => !had.includes(r._rowid)), v => v && v.length, secs) || []);
const produce = async (c, id) => { if (await state(MO, id, 'State') !== 'Done') { await c.until(MO, id, {'MO Readiness': 'Ready'}, 120); await sleep(6000); await ems.open(MO, id); await press(c, 'Produce All'); } await c.until(MO, id, {'State': 'Done'}, 150); };
S.names = S.names || {raw: T.name('Raw Board'), board: T.name('Stock Shelf Board'), bom: T.name('BOM-BOARD'), r1: T.name('raw boards 1'), r2: T.name('raw boards 2'), shop: T.name('Board Shop'), ref: T.name('boards')}; if (!S.board && S.names.board === T.name('Shelf Board')) { S.names = {...S.names, board: T.name('Stock Shelf Board')}; S.rule = undefined; } const N = S.names;
const clear = async (c, key, v) => { if (!S[key]) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N[key], 'Category': G.category, 'Track Inventory': 'on', ...v}); await sleep(2000); for (const f of ['Sales Taxes', 'Purchase Taxes']) if (await ems.visible(f) && await (await ems.item(f)).loc.locator('.hap-select-clear, .tagDel').count()) await ems.fill({[f]: ''}); const r = await ems.submit(); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; const p = await api.get('Products', S[key], ['Sales Taxes', 'Purchase Taxes']); c.ok('no taxes on ' + key, !p['Sales Taxes'] && !p['Purchase Taxes'], JSON.stringify(p)); };
await T.step(1, async c => {
  await clear(c, 'raw', {'Cost': 10}); await clear(c, 'board', {'Sales': 'on', 'Sales Price': 29});
  if (!S.bomId) { await ems.startNew(BM, BM); await ems.fill({'Product': N.board, 'Reference': N.bom}); await poll(() => ems.value('Unit'), v => !!v, 25); c.saved('component', await ems.addRow('Components', {'Component': N.raw, 'Quantity': 1})); const r = await ems.submit(); c.saved('bill', r); S.bomId = r.rowId; }
  await receive(c, 'receipt', N.r1, [[N.raw, 10]]); await has(c, 'raw boards', S.rawV, 10);
}, {limit: 500});
await T.step(2, async c => {
  if (!S.mo1) { const had = (await orders()).map(r => r._rowid); S.name = (await api.get(PV, S.boardV, ['Display Name']))['Display Name']; await ems.open(PV, S.boardV); S.since = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '); await press(c, 'Replenish', {fill: {'Replenish: Quantity': 4, 'Replenish: Warehouse': 'Shah Alam Warehouse', 'Replenish: Scheduled Date': T.day(3)}}); const n = await newOrder(had); c.eq('new manufacturing orders', n.length, 1); S.mo1 = n[0]?._rowid; }
  const o = await c.until(MO, T.need('mo1'), {'State': 'Confirmed', 'Quantity To Produce': 4, 'Deadline': new RegExp('^' + T.day(3))}, 90); S.mo1No = await state(MO, S.mo1, 'Reference');
  const said = await poll(async () => { const t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', REPL, '--since', S.since, '--steps'], {maxBuffer: 2e7}).toString(); return t; }, t => t && t.includes(S.mo1No), 90) || ''; c.ok('a message names the order', said.includes(S.mo1No), said.slice(-500));
}, {limit: 500});
await T.step(3, async c => {
  if (!S.rule) { await ems.startNew(RR, RR); await ems.fill({'Product': N.board, 'Warehouse': 'Shah Alam Warehouse', 'Trigger': 'Manual', 'Min': 5, 'Max': 10}); await poll(() => ems.value('Location'), v => !!v, 20); if (!/WH\/Stock/.test(await ems.value('Location'))) await ems.fill({'Location': 'WH/Stock'}); const r = await ems.submit(); c.saved('rule', r); S.rule = r.rowId; }
  await c.until(RR, S.rule, {'Route': /Manufacture/, 'Location': /WH\/Stock/, 'Forecast': 4, 'To Order': 6}, 120);
}, {limit: 400});
await T.step(4, async c => {
  if (!S.mo2) { const had = (await orders()).map(r => r._rowid); await ems.open(RR, T.need('rule')); await press(c, 'Order'); const n = await newOrder(had); c.eq('new manufacturing orders', n.length, 1); S.mo2 = n[0]?._rowid; }
  await c.until(MO, T.need('mo2'), {'Quantity To Produce': 6, 'Reordering Rule': /./}, 90); const o = await api.get(MO, S.mo2, ['Reordering Rule']), name = (await api.get(RR, S.rule, ['Name'])).Name; c.ok('the order names this rule', o['Reordering Rule'] === name || o['Reordering Rule'].includes(name), o['Reordering Rule'] + ' / ' + name);
  const r = await c.until(RR, S.rule, {'Forecast': 10, 'To Order': zero, 'Replenishment Result': /6(\.0+)? Units/}, 120); c.saw('the rule says: ' + (await state(RR, S.rule, 'Replenishment Result')));
  await ems.open(RR, S.rule); const b = (await ems.buttons()).map(x => x.name); c.ok('Order is no longer offered', !b.includes('Order'), b.join(', ')); c.eq('orders of the board', (await orders()).length, 2);
}, {limit: 500});

// ═══ part 2
const MO = 'Manufacturing Orders', TR = 'Transfers', BM = 'Bills of Materials', PV = 'Product Variants', RR = 'Reordering Rules', SO = 'Orders', REPL = '6b2bcd97f628c04aa3ab1f55', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const G = T ? T.from('E2E-MRP-01').names : {};
const stockOf = async id => Math.round((await api.find('Stock', '', ['Location', 'On Hand'], {where: {'Product': id}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)).reduce((a, r) => a + num(r['On Hand']), 0) * 1e4) / 1e4;
const has = async (c, label, id, on, secs = 90) => { const v = await poll(() => stockOf(id), x => x === on, secs); c.eq(`On Hand of ${label}`, v, on); };
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const orders = async () => (await api.find(MO, '', ['Reference', 'State', 'Quantity To Produce', 'Deadline', 'Reordering Rule', 'MO Readiness', 'Creation Time'], {where: {'Product': S.boardV}, pageSize: 100}));
const newOrder = async (had, secs = 150) => (await poll(async () => (await orders()).filter(r => !had.includes(r._rowid)), v => v && v.length, secs) || []);
const produce = async (c, id) => { if (await state(MO, id, 'State') !== 'Done') { await c.until(MO, id, {'MO Readiness': 'Ready'}, 120); await sleep(6000); await ems.open(MO, id); await press(c, 'Produce All'); } await c.until(MO, id, {'State': 'Done'}, 150); };
S.names = S.names || {raw: T.name('Raw Board'), board: T.name('Stock Shelf Board'), bom: T.name('BOM-BOARD'), r1: T.name('raw boards 1'), r2: T.name('raw boards 2'), shop: T.name('Board Shop'), ref: T.name('boards')}; if (!S.board && S.names.board === T.name('Shelf Board')) { S.names = {...S.names, board: T.name('Stock Shelf Board')}; S.rule = undefined; } const N = S.names;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
await T.step(5, async c => {
  await produce(c, T.need('mo1')); await produce(c, T.need('mo2'));
  await has(c, 'shelf boards', S.boardV, 10); await has(c, 'raw boards', S.rawV, 0); await c.until(PV, S.boardV, {'Cost': 10}, 90);
}, {limit: 500});
await T.step(6, async c => {
  if (!S.shopId) { const r = await ems.create('Contacts', {'Name': N.shop, 'Country': 'Malaysia'}, 'Contacts'); c.saved('customer', r); S.shopId = r.rowId; }
  if (!S.order) { await ems.startNew(SO, 'Quotations & Orders'); await ems.fill({'Customer': N.shop, 'Customer Reference': N.ref}); await ems.addRow('Order Lines', {'Product': N.board, 'Quantity': 7}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
  await c.until(SO, S.order, {'Total': 203, 'Tax': zero}, 60); await c.lines(SO, S.order, 'Order Lines', [{'Product': N.board, 'Quantity': 7, 'Unit Price': 29, 'Taxes': ''}], {secs: 30});
  if (await state(SO, S.order) !== 'Sales Order') { await sleep(6000); await ems.open(SO, S.order); await press(c, 'Confirm'); } await c.until(SO, S.order, {'Status': 'Sales Order'}, 90);
  S.del = S.del || await born(SO, S.order, 'Deliveries'); await c.until(TR, T.need('del'), {'Status': /Ready|Done/}, 120); if (await state(TR, S.del) !== 'Done') { await sleep(6000); await ems.open(TR, S.del); await press(c, 'Validate'); } await c.until(TR, S.del, {'Status': 'Done'}, 120);
  await c.until(SO, S.order, {'Delivery Status': 'Fully Delivered'}, 90); await has(c, 'shelf boards', S.boardV, 3);
  const good = r => r && num(r['On Hand']) === 3 && num(r.Forecast) === 3 && num(r['To Order']) === 7, read = () => api.get(RR, S.rule, ['On Hand', 'Forecast', 'To Order']);
  let r = await poll(read, good, 45); if (!good(r)) { c.saw('the figures had not moved by themselves: ' + JSON.stringify(r)); await ems.open(RR, S.rule); await press(c, 'Refresh Replenishment'); r = await poll(read, good, 90); }
  c.eq('On Hand of the rule', r['On Hand'], 3); c.eq('Forecast', r.Forecast, 3); c.eq('To Order', r['To Order'], 7);
}, {limit: 700});
await T.step(7, async c => {
  if (!S.mo3) { const had = (await orders()).map(r => r._rowid); await sleep(6000); await ems.open(RR, T.need('rule')); await press(c, 'Order'); const n = await newOrder(had); c.eq('new manufacturing orders', n.length, 1); S.mo3 = n[0]?._rowid; }
  if (await state(MO, T.need('mo3'), 'State') !== 'Done') {
    if (!S.receipt2) { const w = await c.until(MO, S.mo3, {'Quantity To Produce': 7, 'MO Readiness': /Waiting/}, 90); }
    await receive(c, 'receipt2', N.r2, [[N.raw, 7]]); await sleep(15000); c.saw('readiness after the receipt: ' + await state(MO, S.mo3, 'MO Readiness'));
    await ems.open(MO, S.mo3); const b = (await ems.buttons()).map(x => x.name); if (b.includes('Check availability')) await press(c, 'Check availability'); else c.saw('Check availability is not offered, the order is ' + await state(MO, S.mo3, 'MO Readiness'));
    await c.until(MO, S.mo3, {'MO Readiness': 'Ready'}, 90); await produce(c, S.mo3);
  }
  await c.until(MO, S.mo3, {'State': 'Done', 'Quantity To Produce': 7}, 30); await has(c, 'shelf boards', S.boardV, 10); await has(c, 'raw boards', S.rawV, 0);
}, {limit: 700});
await T.step(8, async c => {
  if (await state(RR, T.need('rule'), 'Active') !== 'off') { await sleep(6000); await ems.open(RR, S.rule); await press(c, 'Archive'); } await c.until(RR, S.rule, {'Active': 'off'}, 60);
  for (const [view, n] of [['Archived', 1], ['Reordering Rules', 0]]) { await ems.list(RR, view); const r = await ems.listRows(N.board); c.eq(`rows of the rule in view ${view}`, (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(N.board)).length, n); }      // the list searches the product, not the number of the rule
}, {limit: 300});
