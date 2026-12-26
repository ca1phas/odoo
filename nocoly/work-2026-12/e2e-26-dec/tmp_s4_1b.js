await T.step(1, async c => {
  if (!S.order) {
    await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('PO-DEPOSIT')});
    await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 2}); await ems.addRow('Order Lines', {'Product': N.assembly, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId;
  }
  const id = T.need('order'); await c.until('Orders', id, {'Untaxed Amount': 1080, 'Tax': 106.4, 'Total': 1186.4}, 60); S.number = (await api.get('Orders', id, ['Number'])).Number;
  if ((await api.get('Orders', id, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', id); await press(c, 'Confirm'); }
  await c.until('Orders', id, {'Status': 'Sales Order', 'Invoice Status': 'To Invoice', 'Total': 1186.4}, 90); await ems.open('Orders', id); const b = await names(); c.ok('Down Payment is offered', b.includes('Down Payment'), b.join(', '));
}, {limit: 200});
await T.step(2, async c => {
  const id = T.need('order');
  for (const [kind, value, words] of [['Percentage', 0, /must be more than 0/], ['Percentage', 120, /cannot be more than 100% of the order/], ['Fixed Amount', 5000, /cannot be more than the total of the order, RM ?1,?186\.40/]]) {
    const since = clock(); await ems.open('Orders', id); const p = await ems.press('Down Payment', {fill: {'Down Payment Type': kind, 'Down Payment Value': value}});
    const text = await poll(async () => said(since, S.number), x => /more than/.test(x || ''), 90); c.eq(`${kind} ${value}: the user is told`, text, words); c.saw(`the window answered ok ${p.ok}, ${[...(p.errors || []), ...(p.messages || [])].join(' ')}`);
  }
  c.eq('invoices of the order', (await api.related('Orders', id, 'Invoices', [])).length, 0); c.eq('lines of the order', (await lines(id)).length, 2); await c.rec('Orders', id, {'Total': 1186.4});
}, {limit: 235});
await T.step(3, async c => {
  const id = T.need('order'); if (!S.deposit) { await ems.open('Orders', id); await press(c, 'Down Payment', {fill: {'Down Payment Type': 'Percentage', 'Down Payment Value': 30}}); S.deposit = await born('Orders', id, 'Invoices'); }
  await c.until('Invoices', T.need('deposit'), {'Status': 'Draft', 'Type': 'Customer Invoice', 'Untaxed Amount': 324, 'Tax': 31.92, 'Total': 355.92}, 90);
  await c.lines('Invoices', S.deposit, 'Lines', [{'Label': /Down payment of 30%/i, 'Unit Price': 300, 'Taxes': '10% G', 'Account': /^440400/}, {'Label': /Down payment of 30%/i, 'Unit Price': 24, 'Taxes': '8% S', 'Account': /^440400/}], {secs: 60});
  const draft = l => (l || []).filter(x => /\(Draft\)/.test(x.Description)), l = await poll(() => lines(id), x => draft(x).length >= 2, 60);
  c.eq('headings Down Payments', l.filter(x => x['Display Type'] === 'Section' && /Down Payments/i.test(x.Description)).length, 1); c.eq('lines marked (Draft)', draft(l).length, 2); c.ok('their quantity is 0', draft(l).length && draft(l).every(x => zero(x.Quantity)), draft(l).map(x => `${x.Description} ${x.Quantity}`).join(' | '));
  await c.until('Orders', id, {'Total': 1186.4, 'Invoice Status': 'To Invoice'}, 60);
}, {limit: 235});
await T.step(4, async c => {
  const id = T.need('deposit'); if ((await api.get('Invoices', id, ['Status'])).Status === 'Draft') { await ems.open('Invoices', id); await press(c, 'Confirm'); }
  await c.until('Invoices', id, {'Status': 'Posted'}, 90); if ((await api.get('Invoices', id, ['Payment Status']))['Payment Status'] !== 'Paid') await pay(c, id, 355.92);
  await booked(c, id, {'220100': 355.92, '440400': -324, '470200': -31.92});
  const g = await api.get('Invoices', id, ['Number', 'Invoice Date']); S.depositNo = g.Number; const day = String(g['Invoice Date']).slice(0, 10).split('-').reverse().join('/');
  const d = await poll(async () => (await lines(T.need('order'))).filter(x => String(x.Description).includes(g.Number)), x => (x || []).length >= 2, 60) || [];
  c.eq('lines that name the invoice', d.length, 2); c.ok(`they name its date ${day} and no longer say (Draft)`, d.length && d.every(x => x.Description.includes(day) && !/Draft/.test(x.Description)), d.map(x => x.Description).join(' | '));
}, {limit: 235});
