await T.step(11, async c => {
  const id = T.need('order2'); if ((await api.get('Orders', id, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', id); fine(c, 'Confirm', await ems.press('Confirm')); }
  await c.until('Orders', id, {'Status': 'Sales Order'}, 90); [S.delivery3] = await some(c, 'deliveries', 'Orders', id, 'Deliveries');
  if ((await api.get('Transfers', T.need('delivery3'), ['Status'])).Status !== 'Done') {
    await c.until('Transfers', S.delivery3, {'Status': 'Ready'}, 90); await ems.open('Transfers', S.delivery3); await sent(c, N.stool, 3); await ems.open('Transfers', S.delivery3); fine(c, 'Validate', await ems.press('Validate'));
    let b = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !b.includes('No Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); }
    c.ok('it asks about the rest: Create Backorder or No Backorder', b.includes('Create Backorder') && b.includes('No Backorder'), b.join(', ')); fine(c, 'No Backorder', await ems.press('No Backorder'));
  }
  const ref = (await c.until('Transfers', S.delivery3, {'Status': 'Done'}, 90)).Reference || (await api.get('Transfers', S.delivery3, ['Reference'])).Reference;
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.stool, 'Quantity': 5, 'Quantity Delivered': 3}], {secs: 90}); await c.until('Orders', id, {'Delivery Status': 'Fully Delivered'}, 90);
  const d = await api.related('Orders', id, 'Deliveries', ['Status']); c.ok('no second delivery is open', d.every(x => /Done|Cancelled/.test(x.Status)), d.map(x => x.Status).join(', '));
  let a = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !a.length; await sleep(2000)) a = await api.related('Orders', id, 'Activities', ['Summary', 'Assigned To ', 'Status']); c.eq('activities of the order', a.length, 1);
  const g = a[0] ? await api.get('Activities', a[0]._rowid, ['Summary', 'Notes', 'Assigned To ']) : {}, text = `${g.Summary} ${g.Notes}`; c.has('names the delivery', text, ref); c.has('names the stool', text, N.stool); c.ok('names the 2 that were not sent', /\b2(\.0+)?\b/.test(text.replace(ref, '').replace(N.stool, '')), text); c.has('for the salesperson', g['Assigned To '], 'Travis');
}, {limit: 330});
await T.step(12, async c => {
  const id = T.need('order2'); if (!S.invoice3) S.invoice3 = await invoice(c, id);
  await c.until('Invoices', T.need('invoice3'), {'Status': 'Draft', 'Untaxed Amount': 360, 'Tax': 36, 'Total': 396}, 90); await c.lines('Invoices', S.invoice3, 'Lines', [{'Product': N.stool, 'Quantity': 3, 'Unit Price': 120}], {secs: 30}); await c.until('Orders', id, {'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 200});
await T.step(13, async c => {
  if (!S.order3) {
    S.deskHeld = figure((await api.get('Stock', B.deskStock, ['Reserved'])).Reserved);
    await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('all at once'), 'Shipping Policy': 'When all products are ready'});
    await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); await ems.addRow('Order Lines', {'Product': N.stool, 'Quantity': 100}); const r = await ems.submit(); c.saved('quotation', r); S.order3 = r.rowId;
  }
  const id = T.need('order3'); await c.until('Orders', id, {'Shipping Policy': 'When all products are ready', 'Untaxed Amount': 12500}, 60);
  try {
    if ((await api.get('Orders', id, ['Status'])).Status === 'Quotation') { await ems.open('Orders', id); fine(c, 'Confirm', await ems.press('Confirm')); }
    await c.until('Orders', id, {'Status': 'Sales Order'}, 90); [S.delivery4] = await some(c, 'deliveries', 'Orders', id, 'Deliveries');
    // the reservation runs a moment after the delivery is there: give it the time to do the wrong thing
    let m = []; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { m = await api.related('Transfers', T.need('delivery4'), 'Operations', ['Product', 'Demand', 'Quantity', 'Status']); if (m.some(x => figure(x.Quantity) > 0)) break; }
    c.saw('operations: ' + m.map(x => `${x.Product.slice(-9)} ${figure(x.Quantity)} of ${figure(x.Demand)} ${x.Status}`).join('; ')); await c.rec('Transfers', S.delivery4, {'Status': 'Waiting', 'Shipping Policy': 'When all products are ready'});
    await ems.open('Orders', id); const s = await ems.state('Shipping Policy'); c.ok('Shipping Policy is closed', s.shown && s.readonly, JSON.stringify(s).slice(0, 140));
  } finally { if ((await api.get('Orders', id, ['Status'])).Status !== 'Cancelled') { await ems.open('Orders', id); const p = await ems.press('Cancel'); fine(c, 'Cancel', p); c.has('it asks first', p.window || '', 'Are you sure'); } }
  await c.until('Orders', id, {'Status': 'Cancelled'}, 60); await c.until('Transfers', T.need('delivery4'), {'Status': 'Cancelled'}, 90); await c.until('Stock', S.stock, {'Reserved': 0}, 90); await c.until('Stock', B.deskStock, {'Reserved': S.deskHeld}, 90);
}, {limit: 330});
