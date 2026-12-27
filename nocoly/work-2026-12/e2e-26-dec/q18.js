const B = T.from('E2E-SALES-01'), N = B.names, V = T.from('E2E-SALES-09').names; S.names = S.names || {room: T.name('Showroom'), route: T.name('Showroom route'), r1: T.name('Stock to showroom'), r2: T.name('Showroom to customer'), show: T.name('Show goods'), disp: T.name('Display cabinet')}; const M = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const wait = async (f, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await f().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const trans = async no => { const out = []; for (const x of await api.find('Transfers', no, ['Source Document', 'Status'], {pageSize: 50})) if (x['Source Document'] === no) { const g = await api.get('Transfers', x._rowid, ['Status', 'Source Location', 'Destination Location', 'Operation Type', 'Priority', 'Carrier', 'Scheduled Date']); const ops = await api.related('Transfers', x._rowid, 'Operations', ['Product', 'Demand', 'Quantity', 'Status']); out.push({id: x._rowid, st: g.Status, from: g['Source Location'], to: g['Destination Location'], type: g['Operation Type'], prio: g.Priority, carrier: g.Carrier, date: g['Scheduled Date'], demand: ops.reduce((a, o) => a + (o.Status === 'Cancelled' ? 0 : num(o.Demand)), 0), qty: ops.reduce((a, o) => a + (o.Status === 'Cancelled' ? 0 : num(o.Quantity)), 0)}); } return out; };
const show = l => l.map(t => `${t.from}>${t.to} ${t.st} d${t.demand}`).join('; ');
const internal = l => l.filter(t => /Internal/.test(t.type)), outgoing = l => l.filter(t => /Deliver/.test(t.type));
const mk = async (c, key, ref, product, route, ship) => {
  if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name(ref)}); await ems.addRow('Order Lines', {'Product': product, 'Quantity': 1, ...(route ? {'Route': route} : {})}); const r = await ems.submit(); c.saved('quotation', r); S[key] = r.rowId; }
  await c.until('Orders', S[key], {'Status': /Quotation|Sales Order/, 'Total': v => num(v) > 0}, 60);
  if ((await api.get('Orders', S[key], ['Status'])).Status !== 'Sales Order') {
    if (ship) { await sleep(8000); await ems.open('Orders', S[key]); await ems.press('Add Shipping', {confirm: false}); await sleep(3000); await ems.fill({'Shipping Method': ship}); await sleep(3000); c.saved('Add Shipping', await ems.submit()); await c.lines('Orders', S[key], 'Order Lines', [{}, {}], {secs: 60}); await sleep(8000); }
    await ems.open('Orders', S[key]); c.saved('Confirm', await ems.press('Confirm')); }
  S[key + 'No'] = (await c.until('Orders', S[key], {'Status': 'Sales Order', 'Number': /^S/}, 90)).Number; return S[key + 'No']; };
const act = async (c, id, button) => { await sleep(6000); await ems.open('Transfers', id); c.saved(button, await ems.press(button)); };
const reserved = async () => (await api.find('Stock', N.desk, ['Product', 'Location', 'Reserved'])).filter(x => x.Product === N.desk && /^WH/.test(x.Location)).reduce((a, x) => a + num(x.Reserved), 0);
const two = async no => { const t = await wait(() => trans(no), v => v && v.length >= 2 && v.every(x => x.demand)); await sleep(8000); return t && trans(no); };
await T.step(4, async c => {
  S.res0 = S.res0 ?? await reserved(); const no = await mk(c, 'o2', 'show 2', N.desk, M.route); let t = await two(no); c.saw(show(t)); c.eq('transfers at first', t.length, 2);
  const line = (await api.related('Orders', S.o2, 'Order Lines', ['Product', 'Quantity']))[0];
  if (num(line.Quantity) !== 3) { await ems.open('Orders', S.o2); await ems.editRow('Order Lines', 1, {'Quantity': 3}); c.saved('quantity 3', await ems.save()); }
  t = await wait(() => trans(no), v => v && [internal(v), outgoing(v)].every(l => l.reduce((a, x) => a + x.demand, 0) === 3), 80); await sleep(20000); t = await trans(no); c.saw(show(t));
  c.eq('desks asked of the internal step', internal(t).filter(x => x.st !== 'Cancelled').reduce((a, x) => a + x.demand, 0), 3); c.eq('desks asked of the delivery step', outgoing(t).filter(x => x.st !== 'Cancelled').reduce((a, x) => a + x.demand, 0), 3);
}, {limit: 400});
await T.step(5, async c => {
  const no = S.o2No; if ((await api.get('Orders', S.o2, ['Status'])).Status !== 'Cancelled') { await sleep(6000); await ems.open('Orders', S.o2); c.saved('Cancel', await ems.press('Cancel')); }
  await c.until('Orders', S.o2, {'Status': 'Cancelled'}, 90); const t = await wait(() => trans(no), v => v && v.every(x => x.st === 'Cancelled'), 70); c.saw(show(t || []));
  c.ok('all transfers Cancelled', t && t.length >= 2 && t.every(x => x.st === 'Cancelled'), show(t || [])); const r = await wait(reserved, v => v <= S.res0, 30); c.ok('nothing of the desk stays reserved for them', r <= S.res0, `${S.res0} → ${r}`);
}, {limit: 400});
await T.step(6, async c => {
  const no = await mk(c, 'o3', 'show 3', N.desk, M.route); let t = await two(no); const i = internal(t)[0], o = outgoing(t)[0]; c.saw(show(t)); S.int3 = i?.id; S.out3 = o?.id;
  if ((await api.get('Transfers', T.need('int3'), ['Status'])).Status !== 'Cancelled') await act(c, S.int3, 'Cancel Transfer');
  await c.until('Transfers', S.int3, {'Status': 'Cancelled'}, 90); await c.until('Transfers', T.need('out3'), {'Status': 'Cancelled'}, 90);
  if ((await api.get('Orders', S.o3, ['Status'])).Status !== 'Cancelled') { await sleep(6000); await ems.open('Orders', S.o3); c.saved('Cancel order', await ems.press('Cancel')); }
  await c.until('Orders', S.o3, {'Status': 'Cancelled'}, 90);
}, {limit: 400});
