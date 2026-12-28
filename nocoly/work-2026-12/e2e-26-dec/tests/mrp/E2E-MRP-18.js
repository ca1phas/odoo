// ═══ part 1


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
await T.step(1, async c => {
  if (!S.wc) { const r = await ems.create(WC, {'Work Center': N.press, 'Cost per hour': 60, 'Setup Time': 5, 'Cleanup Time': 5, 'OEE Target': 85}, WC); c.saved('work center', r); S.wc = r.rowId; }
  await c.until(WC, T.need('wc'), {'Status': 'Normal', 'OEE (%)': zero, 'Productive Time (hours)': zero}, 40); await ems.open(WC, S.wc); await c.form({'Status': 'Normal'});
  await product(c, 'sheet', {'Cost': 7}); await product(c, 'panel', {});
  if (!S.bill) { await ems.startNew(BM, BM); await ems.fill({'Product': N.panel, 'Reference': N.bom}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); c.saved('component', await ems.addRow('Components', {'Component': N.sheet, 'Quantity': 1})); c.saved('operation', await ems.addRow('Operations', {'Operation': N.op, 'Work Center': N.press, 'Manual Duration': 30})); const r = await ems.submit(); c.saved('bill', r); S.bill = r.rowId; }
  const o = await c.lines(BM, T.need('bill'), 'Operations', [{'Operation': N.op}], {exact: true, secs: 40}); S.oper = o[0]?._rowid;
  if (!S.rec) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.inbox}); await ems.idle(500, 4000); await ems.addRow('Operations', {'Product': N.sheet, 'Demand': 30}); const r = await ems.submit(); c.saved('receipt', r); S.rec = r.rowId; }
  if (await state(TR, T.need('rec')) === 'Draft') { await sleep(3000); await ems.open(TR, S.rec); await press(c, 'Mark as To Do'); } await c.until(TR, S.rec, {'Status': /Ready|Done/}, 90); if (await state(TR, S.rec) !== 'Done') { await sleep(5000); await ems.open(TR, S.rec); await press(c, 'Validate'); } await c.until(TR, S.rec, {'Status': 'Done'}, 120);
}, {limit: 480});
await T.step(2, async c => {
  await order(c, 'p1', 3, 100); await order(c, 'p2', 1, 40);
  for (const k of ['p1', 'p2']) { if (await state(MO, S[k], 'State') !== 'Done') { await sleep(5000); await ems.open(MO, S[k]); await press(c, 'Produce All'); } await c.until(MO, S[k], {'State': 'Done'}, 150); }
  await c.until(WO, S.p1W, {'Status': 'Finished', 'Real Duration': 100}, 60); await c.until(WO, S.p2W, {'Status': 'Finished', 'Real Duration': 40}, 60);
  await c.until(WC, S.wc, {'OEE (%)': 100, 'Performance (%)': 100, 'Productive Time (hours)': 2.33, 'Lost Time (hours)': zero}, 100);
}, {limit: 450});

// ═══ part 3


// ═══ part 4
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

// ═══ part 5


// ═══ part 6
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
const stamp = x => Date.parse(String(x).replace(' ', 'T') + '+08:00');
await T.step(6, async c => {
  const id = T.need('p3W');
  if (await state(WO, id) !== 'Finished') {
    if (await state(WO, id) !== 'In Progress') { c.saved('expected 1', await ems.edit(WO, id, {'Expected Duration': 1}, WO)); await c.until(WO, id, {'Expected Duration': 1}, 30); await sleep(4000); await ems.open(WO, id); await press(c, 'Start'); }
    await c.until(WO, id, {'Status': 'In Progress'}, 90); const since = stamp((await c.until(WO, id, {'Working Since': /\d/}, 40))['Working Since']); await sleep(Math.max(0, 180e3 - (Date.now() - since))); await ems.open(WO, id); await press(c, 'Done'); }
  await c.until(WO, id, {'Status': 'Finished'}, 90); const l = await poll(() => times(id), v => v && v.length === 2 && v.every(r => r['End Date']), 90) || []; S.real3 = num((await api.get(WO, id, ['Real Duration']))['Real Duration']);
  log('times', JSON.stringify(l.map(r => [r['Loss Reason'], r.Duration])), 'real', S.real3);
  const prod = l.find(r => /Fully Productive/.test(r['Loss Reason'])), slow = l.find(r => /Reduced Speed/.test(r['Loss Reason'])); c.eq('time lines', l.length, 2); c.eq('productive minutes', num(prod?.Duration), 1); c.ok('rest is Reduced Speed, about two minutes', slow && num(slow.Duration) >= 1.8, slow?.Duration); c.eq('sum = Real Duration', Math.round((num(prod?.Duration) + num(slow?.Duration)) * 100) / 100, S.real3); S.slow = num(slow?.Duration);
}, {limit: 330});

// ═══ part 7


// ═══ part 8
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
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L), PL = 'Productivity Losses';
await T.step(7, async c => {
  if (!S.reason) { const r = await ems.create(PL, {'Blocking Reason': N.power, 'Category': 'Availability', 'Is a Blocking Reason': 'on'}, PL); c.saved('reason', r); S.reason = r.rowId; }
  const lines = async () => api.find('Work Center Time', '', ['Loss Reason', 'Duration', 'Start Date', 'End Date'], {where: {'Work Center': S.wc}, pageSize: 50});
  if (!(await lines()).some(r => r['Loss Reason'] === N.power)) { await ems.open(WC, T.need('wc')); const p = await ems.press('Block', {confirm: false}); log('block window', JSON.stringify(p).slice(0, 300));
    const offered = await Till.offers('Blocking Reason', ''); log('offered', JSON.stringify(offered).slice(0, 300)); c.ok('Reduced Speed and Fully Productive Time are not offered', !/Reduced Speed|Fully Productive/.test(JSON.stringify(offered)), JSON.stringify(offered).slice(0, 200)); await ems.closePop(); await ems.fill({'Blocking Reason': N.power}); await ems.closePop(); c.saved('Block', await ems.submit()); }
  await c.until(WC, S.wc, {'Status': 'Blocked'}, 90); await ems.open(WC, S.wc); await c.form({'Status': 'Blocked'});
  if ((await lines()).some(r => r['Loss Reason'] === N.power && !r['End Date'])) { await sleep(120e3); await ems.open(WC, S.wc); await press(c, 'Unblock'); }
  await c.until(WC, S.wc, {'Status': 'Normal'}, 90);
  const l = await poll(async () => (await lines()).filter(r => r['Loss Reason'] === N.power), v => v && v.length === 1 && v[0]['End Date'] && v[0].Duration, 60) || []; c.eq('lines with the reason', l.length, 1); S.blocked = num(l[0]?.Duration); const mins = (Date.parse(l[0]?.['End Date'].replace(' ', 'T')) - Date.parse(l[0]?.['Start Date'].replace(' ', 'T'))) / 60000; c.ok('minutes between the two times', Math.abs(S.blocked - mins) < 0.03 && S.blocked >= 1.9, `${S.blocked} of ${mins.toFixed(3)}`);
}, {limit: 330});

// ═══ part 9
// ═══ part 5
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
await T.step(8, async c => {
  const lost = Math.round((T.need('slow') + T.need('blocked')) * 100) / 100, oee = 14100 / (141 + lost), perf = 14100 / (140 + T.need('real3'));
  log('lost min', lost, 'oee', oee.toFixed(2), 'perf', perf.toFixed(2));
  await c.until(WC, S.wc, {'Productive Time (hours)': 2.35, 'Lost Time (hours)': v => Math.abs(num(v) - lost / 60) < 0.011, 'OEE (%)': v => Math.abs(num(v) - oee) < 0.51, 'Performance (%)': v => [Math.floor(perf), Math.round(perf)].includes(num(v))}, 100);
  const r = await api.get(WC, S.wc, ['OEE (%)', 'Performance (%)', 'Productive Time (hours)', 'Lost Time (hours)', 'Status']); log('stored', JSON.stringify(r).slice(0, 300)); await ems.open(WC, S.wc); await c.form({'Productive Time (hours)': 2.35});
  const t = await api.find('Work Center Time', '', ['Loss Reason', 'Duration'], {where: {'Work Center': S.wc}, pageSize: 50}); const sum = re => Math.round(t.filter(x => re.test(x['Loss Reason'])).reduce((a, x) => a + num(x.Duration), 0) * 100) / 100; c.eq('productive minutes in the time lines', sum(/Fully Productive/), 141); c.eq('lost minutes in the time lines', Math.round((t.reduce((a, x) => a + num(x.Duration), 0) - sum(/Fully Productive/)) * 100) / 100, lost);
}, {limit: 200});
await T.step(9, async c => {
  if (await state(MO, T.need('p3'), 'State') !== 'Done') { await ems.open(MO, S.p3); await press(c, 'Produce All'); } await c.until(MO, S.p3, {'State': 'Done', 'Quantity Producing': 2}, 150);
  for (const k of ['p4', 'p5']) { if (await state(MO, T.need(k), 'State') !== 'Cancelled') { await sleep(5000); await ems.open(MO, S[k]); await press(c, 'Cancel'); } await c.until(MO, S[k], {'State': 'Cancelled'}, 120); }
  const read = async () => ({panel: await onHand(S.panelV), sheet: await onHand(S.sheetV)}); const s = await poll(read, v => v.panel.on === 6 && v.sheet.on === 24 && v.sheet.held === 0, 90); c.eq('panels on hand', s.panel.on, 6); c.eq('sheets on hand', s.sheet.on, 24); c.eq('sheets reserved', s.sheet.held, 0);
  for (const k of ['p4', 'p5']) await c.until(WO, S[k + 'W'], {'Status': 'Cancelled'}, 90);
}, {limit: 400});

// ═══ part 10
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
await T.step(8, async c => {
  const lost = Math.round((T.need('slow') + T.need('blocked')) * 100) / 100, oee = 14100 / (141 + lost), perf = 14100 / (140 + T.need('real3'));
  log('lost min', lost, 'oee', oee.toFixed(2), 'perf', perf.toFixed(2));
  await c.until(WC, S.wc, {'Productive Time (hours)': 2.35, 'Lost Time (hours)': v => Math.abs(num(v) - lost / 60) < 0.011, 'OEE (%)': v => Math.abs(num(v) - oee) < 0.51, 'Performance (%)': v => [Math.floor(perf), Math.round(perf)].includes(num(v))}, 100);
  const r = await api.get(WC, S.wc, ['OEE (%)', 'Performance (%)', 'Productive Time (hours)', 'Lost Time (hours)', 'Status']); log('stored', JSON.stringify(r).slice(0, 300)); await ems.open(WC, S.wc); await c.form({'Productive Time (hours)': 2.35});
  const t = await api.find('Work Center Time', '', ['Loss Reason', 'Duration'], {where: {'Work Center': S.wc}, pageSize: 50}); const sum = re => Math.round(t.filter(x => re.test(x['Loss Reason'])).reduce((a, x) => a + num(x.Duration), 0) * 100) / 100; c.eq('productive minutes in the time lines', sum(/Fully Productive/), 141); c.eq('lost minutes in the time lines', Math.round((t.reduce((a, x) => a + num(x.Duration), 0) - sum(/Fully Productive/)) * 100) / 100, lost);
}, {limit: 200});
await T.step(9, async c => {
  if (await state(MO, T.need('p3'), 'State') !== 'Done') { await ems.open(MO, S.p3); await press(c, 'Produce All'); } await c.until(MO, S.p3, {'State': 'Done', 'Quantity Producing': 2}, 150);
  for (const k of ['p4', 'p5']) { if (await state(MO, T.need(k), 'State') !== 'Cancelled') { await sleep(5000); await ems.open(MO, S[k]); await press(c, 'Cancel'); } await c.until(MO, S[k], {'State': 'Cancelled'}, 120); }
  const read = async () => ({panel: await onHand(S.panelV), sheet: await onHand(S.sheetV)}); const s = await poll(read, v => v.panel.on === 6 && v.sheet.on === 24 && v.sheet.held === 0, 90); c.eq('panels on hand', s.panel.on, 6); c.eq('sheets on hand', s.sheet.on, 24); c.eq('sheets reserved', s.sheet.held, 0);
  const w = []; for (const k of ['p4', 'p5']) w.push(await state(WO, S[k + 'W'])); c.ok('work orders of P4 and P5 are Cancelled', w.every(x => x === 'Cancelled'), w.join());
}, {limit: 400});
