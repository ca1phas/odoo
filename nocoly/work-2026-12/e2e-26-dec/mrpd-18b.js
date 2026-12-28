// ═══ part 2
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
const OP = 'Operations', setOp = async (c, v) => c.saved('operation', await ems.edit(OP, T.need('oper'), v, OP));
await T.step(3, async c => {
  try { await setOp(c, {'Duration Computation': 'Computed', 'Based on': 2}); await c.until(OP, S.oper, {'Duration': 35}, 90); await ems.open(OP, S.oper); c.eq('Manual Duration shown while computed', await ems.visible('Manual Duration'), false); await c.form({'Duration': 35});
    await order(c, 'p3', 2, 80); } finally { await setOp(c, {'Duration Computation': 'Fixed'}); }
  await c.until(OP, S.oper, {'Duration': 30, 'Duration Computation': 'Fixed'}, 90); await c.until(WO, S.p3W, {'Expected Duration': 80}, 30);
}, {limit: 300});
await T.step(4, async c => {
  const cap = async () => (await api.related(WC, S.wc, 'Product Capacities', ['Capacity', 'Unit', 'Setup Time', 'Cleanup Time']));
  if (!(await cap()).length) { await ems.open(WC, T.need('wc')); const r = await ems.addRow('Product Capacities', {'Product': N.panel, 'Capacity': -1}); c.refused('-1', r, /Capacity should be a non-negative number/i); await ems.cancelNew().catch(() => {}); await ems.closeRow().catch(() => {}); c.eq('capacities stored after -1', (await cap()).length, 0);
    await ems.open(WC, S.wc); c.saved('capacity 2', await ems.addRow('Product Capacities', {'Product': N.panel, 'Capacity': 2})); }
  const l = await poll(cap, v => v && v[0] && /Units/.test(v[0].Unit) && num(v[0]['Setup Time']) === 5, 60) || []; c.eq('capacity rows', l.length, 1); c.eq('Unit', l[0]?.Unit, 'Units'); c.eq('Capacity', num(l[0]?.Capacity), 2); c.eq('Setup Time', num(l[0]?.['Setup Time']), 5); c.eq('Cleanup Time', num(l[0]?.['Cleanup Time']), 5);
  await order(c, 'p4', 5, 100);
}, {limit: 300});
await T.step(5, async c => {
  const set = async v => c.saved('efficiency ' + v, await ems.edit(WC, T.need('wc'), {'Time Efficiency': v}, WC));
  try { await set(50); await sleep(4000); await order(c, 'p5', 5, 190); } finally { await set(100); }
  await c.until(WC, S.wc, {'Time Efficiency': 100}, 30); await sleep(8000); await c.rec(WO, T.need('p4W'), {'Expected Duration': 100}); await c.rec(WO, T.need('p5W'), {'Expected Duration': 190});
}, {limit: 300});
