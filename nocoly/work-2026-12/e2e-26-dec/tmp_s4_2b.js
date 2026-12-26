await T.step(5, async c => {
  await ems.open('Orders', T.need('order')); const n = await poll(async () => (await ems.rows('Order Lines')).findIndex(r => String(r.Description).includes(T.need('depositNo'))) + 1, x => x > 0, 30); c.ok('a deposit line stands in the table', n > 0, n);
  await ems.openRow('Order Lines', n); const o = {}; for (const f of ['Unit Price', 'Quantity', 'Description', 'Taxes']) { const s = await ems.state(f, {ws: 'Order Lines'}); o[f] = !s.shown ? 'not shown' : s.readonly ? 'closed' : 'open'; } await ems.closeRow();
  c.eq('Unit Price of the deposit line', o['Unit Price'], 'closed'); c.ok('its other fields are closed too', Object.values(o).every(x => x !== 'open'), JSON.stringify(o));
}, {limit: 120});
await T.step(6, async c => {
  const id = T.need('order'); S.delivery = S.delivery || await born('Orders', id, 'Deliveries'); await c.lines('Transfers', T.need('delivery'), 'Operations', [{'Product': N.desk, 'Demand': 2}], {secs: 60});
  if ((await api.get('Transfers', S.delivery, ['Status'])).Status !== 'Done') { await c.until('Transfers', S.delivery, {'Status': 'Ready'}, 90); await ems.open('Transfers', S.delivery); await press(c, 'Validate'); } await c.until('Transfers', S.delivery, {'Status': 'Done'}, 90);
  const l = (await lines(id)).find(x => x.Product === N.assembly); if (num(l['Quantity Delivered']) !== 1) { await ems.open('Orders', id); const n = await poll(async () => (await ems.rows('Order Lines')).findIndex(r => r.Product === N.assembly) + 1, x => x > 0, 30); await ems.editRow('Order Lines', n, {'Quantity Delivered': 1}); c.saved('order', await ems.save()); }
  await c.until('Orders', id, {'Delivery Status': 'Fully Delivered', 'Invoice Status': 'To Invoice'}, 90); c.eq('deliveries of the order', (await api.related('Orders', id, 'Deliveries', [])).length, 1);
}, {limit: 235});
await T.step(7, async c => {
  const id = T.need('order'); if (!S.final) { await ems.open('Orders', id); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.final = await born('Orders', id, 'Invoices', [T.need('deposit')]); }
  await c.until('Invoices', T.need('final'), {'Status': 'Draft', 'Untaxed Amount': 756, 'Tax': 74.48, 'Total': 830.48}, 90);
  await c.lines('Invoices', S.final, 'Lines', [{'Product': N.desk, 'Quantity': 2, 'Unit Price': 500, 'Subtotal': 1000}, {'Product': N.assembly, 'Quantity': 1, 'Unit Price': 80, 'Subtotal': 80}, {'Display Type': 'Section', 'Label': /Down Payments/i}, {'Product': '', 'Subtotal': -300}, {'Product': '', 'Subtotal': -24}], {secs: 60});
  await c.until('Orders', id, {'Invoice Status': 'Fully Invoiced', 'Total': 1186.4}, 90);
}, {limit: 200});
await T.step(8, async c => {
  const id = T.need('final'); if ((await api.get('Invoices', id, ['Status'])).Status === 'Draft') { await ems.open('Invoices', id); await press(c, 'Confirm'); } await c.until('Invoices', id, {'Status': 'Posted'}, 90);
  if ((await api.get('Invoices', id, ['Payment Status']))['Payment Status'] !== 'Paid') await pay(c, id, 830.48); await booked(c, id, {'220100': 830.48, '440400': 324, '510000': -1080, '470200': -74.48});
  const a = await api.get('Invoices', T.need('deposit'), ['Total']), b = await api.get('Invoices', id, ['Total']), o = await api.get('Orders', T.need('order'), ['Total']); c.eq('both invoices make the total of the order', num(a.Total) + num(b.Total), num(o.Total));
}, {limit: 235});
