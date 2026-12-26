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
