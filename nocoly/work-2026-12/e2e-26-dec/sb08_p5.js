S.names = S.names || {cat: T.name('Lighting'), lamp: T.name('lamp'), finish: T.name('Finish'), cdesk: T.name('Choose a desk'), cextra: T.name('Choose an extra'), set: T.name('Desk set')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const quote = async (c, ref, buyer, rows) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': buyer, 'Customer Reference': T.name(ref)}); for (const r of rows) await ems.addRow('Order Lines', r); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
await T.step(9, async c => {
  await calm('Transfers', T.need('delivery')); if ((await api.get('Transfers', S.delivery, ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.delivery); c.saved('Validate', await ems.press('Validate')); }
  await c.until('Transfers', S.delivery, {'Status': 'Done'}, 90); await c.until('Orders', S.o, {'Delivery Status': 'Fully Delivered'}, 90);
  if (!S.invoice) { await calm('Orders', S.o); await ems.open('Orders', S.o); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.invoice = await born(S.o, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 1130, 'Tax': 113, 'Total': 1243}, 90); await calm('Invoices', S.invoice);
  const il = (await api.related('Invoices', S.invoice, 'Lines', ['Sequence', 'Display Type', 'Product', 'Label', 'Quantity'])).sort((a, b) => num(a.Sequence) - num(b.Sequence)); c.saw(il.map(r => `${r['Display Type']} ${r.Product || r.Label} ${r.Quantity}`.replace(/TEST 26DEC SALES /g, '')).join(' / '));
  c.ok('heading of the set x 2, then the two products', il.length === 3 && /Desk set.*x 2/.test(il[0].Label) && il.slice(1).every(r => /desk|lamp/.test(r.Product)), il.map(r => r.Label).join(' | ')); await c.until('Orders', S.o, {'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 290});
await T.step(10, async c => {
  if (!S.o2) S.o2 = await quote(c, 'chair and set', N.buyer, [{'Product': N.chair, 'Quantity': 1}, {'Product': P.set, 'Quantity': 1, 'Combo Choices': [N.desk, N.chair]}]);
  let l = []; for (let i = 0; i < 60; i++) { l = await lines(S.o2); if (l.length === 4) break; await sleep(1500); } c.eq('the products are there', l.length, 4); await calm('Orders', S.o2); c.saw(brief(l));
  await ems.open('Orders', S.o2); const n = await rowAt(r => r.Product === P.set); await ems.deleteRow('Order Lines', n); c.saved('delete the set', await ems.save()); await sleep(20000); await calm('Orders', S.o2);
  await totals(c, S.o2, 120, 12, 132); const left = await lines(S.o2); c.eq('only the single chair', left.length, 1);
}, {limit: 290});
