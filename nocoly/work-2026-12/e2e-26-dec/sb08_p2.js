S.names = S.names || {cat: T.name('Lighting'), lamp: T.name('lamp'), finish: T.name('Finish'), cdesk: T.name('Choose a desk'), cextra: T.name('Choose an extra'), set: T.name('Desk set')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const quote = async (c, ref, buyer, rows) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': buyer, 'Customer Reference': T.name(ref)}); for (const r of rows) await ems.addRow('Order Lines', r); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
await T.step(3, async c => {
  const rows = () => [{'Product': S.brass, 'Quantity': 2}, {'Product': S.white, 'Quantity': 1}];
  if (!S.q1) S.q1 = await quote(c, 'lamps', N.buyer, rows());
  await totals(c, S.q1, 210, 21, 231); await c.lines('Orders', S.q1, 'Order Lines', [{'Product': S.brass, 'Subtotal': 150}, {'Product': S.white, 'Subtotal': 60}], {secs: 30});
  if (!S.rule) { await ems.open('Pricelists', D.dealerPrices); await ems.addRow('Rules', {'Product': P.lamp, 'Variant': S.brass, 'Apply': 'Fixed Price', 'Fixed Price': 70}); c.saved('rule', await ems.save()); S.rule = 1; }
  await sleep(10000);
  if (!S.q2) S.q2 = await quote(c, 'lamps dealer', N.dealer, rows());
  await totals(c, S.q2, 200, 20, 220); await calm('Orders', S.q2); await totals(c, S.q2, 200, 20, 220); await c.lines('Orders', S.q2, 'Order Lines', [{'Product': S.brass, 'Subtotal': 140}, {'Product': S.white, 'Subtotal': 60}], {secs: 30});
}, {limit: 280});
