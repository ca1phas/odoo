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
