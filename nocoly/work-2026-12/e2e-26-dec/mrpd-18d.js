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
