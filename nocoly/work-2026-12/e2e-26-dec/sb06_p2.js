// ═══ part 2
const B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const lines = () => api.related('Orders', S.order, 'Order Lines', ['Product', 'Description', 'Subtotal', 'Taxes', 'Discount']);
const totals = (c, u, t, g) => c.until('Orders', S.order, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 75);
const born = async (table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', S.order, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
await T.step(5, async c => {
  await ems.open('Orders', T.need('order')); if ((await lines()).length < 3) c.saved('Apply Discount', await ems.press('Apply Discount', {fill: {'Discount Type': 'Global Discount (%)', 'Discount Value': 10}}));
  await totals(c, 909, 88.02, 997.02); await calm('Orders', S.order); const d = (await lines()).filter(r => num(r.Subtotal) < 0);
  c.eq('discount lines', d.map(r => num(r.Subtotal)).sort((a, b) => a - b).join(' '), '-85 -16'); c.saw('discount lines: ' + d.map(r => `${r.Description} ${r.Subtotal} ${JSON.stringify(r.Taxes)}`).join(' | ').slice(0, 250));
}, {limit: 240});
await T.step(6, async c => {
  const before = await lines(), had = before.map(r => r._rowid); await ems.open('Orders', S.order); c.saved('Apply Discount fixed', await ems.press('Apply Discount', {fill: {'Discount Type': 'Fixed Amount (Whole)', 'Discount Value': 100}}));
  await c.until('Orders', S.order, {'Total': 897.02}, 75); await calm('Orders', S.order); await c.rec('Orders', S.order, {'Untaxed Amount': 817.83, 'Tax': 79.19});
  const add = (await lines()).filter(r => !had.includes(r._rowid)); c.eq('new discount lines', add.length, 2); const want = add.map(r => r.Description);
  await ems.open('Orders', S.order); let shown = []; for (let i = 0; i < 20 && shown.length < 6; i++) { shown = await ems.rows('Order Lines'); await sleep(600); }
  const idx = shown.map((r, i) => want.includes(r.Description) ? i + 1 : 0).filter(Boolean).sort((a, b) => b - a); c.saw('second discount: ' + want.join(' | ').slice(0, 160)); c.eq('rows to delete', idx.length, 2);
  for (const n of idx) await ems.deleteRow('Order Lines', n); c.saved('save', await ems.save()); await totals(c, 909, 88.02, 997.02);
}, {limit: 300});
await T.step(7, async c => {
  await calm('Orders', T.need('order')); await ems.open('Orders', S.order); if ((await api.get('Orders', S.order, ['Status'])).Status !== 'Sales Order') c.saved('Confirm', await ems.press('Confirm'));
  await c.until('Orders', S.order, {'Status': 'Sales Order', 'Invoice Status': 'To Invoice'}, 90); S.delivery = S.delivery || await born('Deliveries');
  await c.until('Transfers', T.need('delivery'), {'Status': /Ready|Waiting/}, 90); await c.lines('Transfers', S.delivery, 'Detailed Operations', [{'Product': N.desk, 'Quantity': 2}], {secs: 60});
  c.eq('operations of the delivery', (await api.related('Transfers', S.delivery, 'Operations', [])).length, 1);
  if (!S.invoice) { await calm('Orders', S.order); await ems.open('Orders', S.order); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.invoice = await born('Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 909, 'Tax': 88.02, 'Total': 997.02}, 90);
  await c.lines('Invoices', S.invoice, 'Lines', [{'Product': N.desk, 'Quantity': 2, 'Discount (%)': 15}, {'Product': N.assembly, 'Quantity': 2}, {'Subtotal': -85}, {'Subtotal': -16}], {secs: 60});
  await c.until('Orders', S.order, {'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 300});
