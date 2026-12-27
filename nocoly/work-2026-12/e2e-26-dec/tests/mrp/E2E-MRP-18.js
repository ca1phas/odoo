// ═══ part 1
// ═══ part 1
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', BM = 'Bills of Materials', WC = 'Work Centers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const G = T.from('E2E-MRP-01').names;
S.names = S.names || {press: T.name('Panel Press'), sheet: T.name('Steel Sheet'), panel: T.name('Pressed Panel'), bom: T.name('BOM-PANEL'), op: T.name('Press panel'), power: T.name('Powercut Press'), inbox: T.name('sheets in'), p: T.name('press orders')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': N[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const order = async (c, key, q, mins) => {
  if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': N.panel, 'Quantity To Produce': q, 'Source': N.p + ' ' + key}); await sleep(2500); const r = await ems.submit(); c.saved('order ' + key, r); S[key] = r.rowId; await c.lines(MO, S[key], 'Components', [{'Product': N.sheet, 'To Consume': q}], {exact: true, secs: 90}); }
  if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); await c.until(MO, S[key], {'State': 'Confirmed'}, 120); }
  const l = await c.lines(MO, S[key], 'Work Orders', [{'Work Order': N.op}], {exact: true, secs: 90}); S[key + 'W'] = l[0]?._rowid; if (mins !== undefined) await c.until(WO, T.need(key + 'W'), {'Expected Duration': mins}, 60);
};
const onHand = async (id) => (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved'], {where: {'Product': id}, pageSize: 50})).filter(r => /^WH\/Stock/.test(r.Location)).reduce((a, r) => ({on: a.on + num(r['On Hand']), held: a.held + num(r.Reserved)}), {on: 0, held: 0});
const times = async wid => (await api.find('Work Center Time', '', ['Loss Reason', 'Duration', 'Start Date', 'End Date'], {where: {'Work Order': wid}, pageSize: 50}));
await T.step(1, async c => {
  if (!S.wc) { const r = await ems.create(WC, {'Work Center': N.press, 'Cost per hour': 60, 'Setup Time': 5, 'Cleanup Time': 5, 'OEE Target': 85}, WC); c.saved('work center', r); S.wc = r.rowId; }
  await c.until(WC, T.need('wc'), {'Status': 'Normal', 'OEE (%)': zero, 'Productive Time (hours)': zero}, 40); await ems.open(WC, S.wc); await c.form({'Status': 'Normal'});
  await product(c, 'sheet', {'Cost': 7}); await product(c, 'panel', {});
  if (!S.bill) { await ems.startNew(BM, BM); await ems.fill({'Product': N.panel, 'Reference': N.bom}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); c.saved('component', await ems.addRow('Components', {'Component': N.sheet, 'Quantity': 1})); c.saved('operation', await ems.addRow('Operations', {'Operation': N.op, 'Work Center': N.press, 'Manual Duration': 30})); const r = await ems.submit(); c.saved('bill', r); S.bill = r.rowId; }
  const o = await c.lines(BM, T.need('bill'), 'Operations', [{'Operation': N.op}], {exact: true, secs: 40}); S.oper = o[0]?._rowid;
  if (!S.rec) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.inbox}); await ems.idle(500, 4000); await ems.addRow('Operations', {'Product': N.sheet, 'Demand': 30}); const r = await ems.submit(); c.saved('receipt', r); S.rec = r.rowId; }
  if (await state(TR, T.need('rec')) === 'Draft') { await sleep(3000); await ems.open(TR, S.rec); await press(c, 'Mark as To Do'); } await c.until(TR, S.rec, {'Status': /Ready|Done/}, 90); if (await state(TR, S.rec) !== 'Done') { await sleep(5000); await ems.open(TR, S.rec); await press(c, 'Validate'); } await c.until(TR, S.rec, {'Status': 'Done'}, 120);
}, {limit: 300});
await T.step(2, async c => {
  await order(c, 'p1', 3, 100); await order(c, 'p2', 1, 40);
  for (const k of ['p1', 'p2']) { if (await state(MO, S[k], 'State') !== 'Done') { await sleep(5000); await ems.open(MO, S[k]); await press(c, 'Produce All'); } await c.until(MO, S[k], {'State': 'Done'}, 150); }
  await c.until(WO, S.p1W, {'Status': 'Finished', 'Real Duration': 100}, 60); await c.until(WO, S.p2W, {'Status': 'Finished', 'Real Duration': 40}, 60);
  await c.until(WC, S.wc, {'OEE (%)': 100, 'Performance (%)': 100, 'Productive Time (hours)': 2.33, 'Lost Time (hours)': zero}, 100);
}, {limit: 450});
