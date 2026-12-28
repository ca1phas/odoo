await T.step(4, async c => {
  const id = T.need('order');
  if (!S.delivery2) {
    if ((await api.get('Transfers', T.need('delivery1'), ['Status'])).Status !== 'Done') {
      await validate(c, S.delivery1); let b = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); }
      c.ok('it asks about the rest: Create Backorder or No Backorder', b.includes('Create Backorder') && b.includes('No Backorder'), b.join(', ')); fine(c, 'Create Backorder', await ems.press('Create Backorder'));
    }
    S.delivery2 = (await some(c, 'deliveries of the order', 'Orders', id, 'Deliveries', 2)).find(x => x !== S.delivery1);
  }
  const first = (await c.until('Transfers', S.delivery1, {'Status': 'Done', 'Reference': /^WH\/OUT\//}, 90)).Reference; await c.lines('Transfers', S.delivery1, 'Operations', [{'Product': N.stool, 'Quantity': 6, 'Status': 'Done'}], {secs: 60});
  await c.until('Transfers', T.need('delivery2'), {'Status': 'Waiting', 'Backorder Of': first}, 90); await c.lines('Transfers', S.delivery2, 'Operations', [{'Product': N.stool, 'Demand': 4, 'Quantity': none}], {secs: 60});
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.stool, 'Quantity Delivered': 6}, {'Product': N.visit, 'Quantity Delivered': none}], {secs: 90});
  // the table does not hand out Quantity To Invoice: read it on the line itself and in its window
  await c.until('Order Lines', await lineId(id, N.stool), {'Quantity Delivered': 6, 'Quantity To Invoice': 6}, 60); await ems.open('Orders', id); await openLine(N.stool); await c.form({'Quantity Delivered': 6, 'Quantity To Invoice': 6}, {ws: 'Order Lines'}); await ems.closeRow(); await c.until('Orders', id, {'Delivery Status': 'Partially Delivered', 'Invoice Status': 'To Invoice'}, 90);
}, {limit: 330});
await T.step(5, async c => {
  const id = T.need('order'); if (!S.invoice1) { await line(c, id, N.visit, {'Quantity Delivered': 1}); await c.until('Order Lines', await lineId(id, N.visit), {'Quantity Delivered': 1, 'Quantity To Invoice': 1}, 60); S.invoice1 = await invoice(c, id); }
  await c.until('Invoices', T.need('invoice1'), {'Status': 'Draft', 'Type': 'Customer Invoice', 'Untaxed Amount': 870, 'Tax': 84, 'Total': 954}, 90); await c.lines('Invoices', S.invoice1, 'Lines', [{'Product': N.stool, 'Quantity': 6, 'Unit Price': 120}, {'Product': N.visit, 'Quantity': 1, 'Unit Price': 150}], {secs: 30});
  await c.until('Orders', id, {'Invoice Status': 'Nothing to Invoice'}, 90);
}, {limit: 260});
await T.step(6, async c => {
  if (!S.purchase) {
    await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.supplier, 'Vendor Reference': T.name('stools')}); await ems.addRow('Order Lines', {'Product': N.stool, 'Quantity': 20}); const r = await ems.submit(); c.saved('purchase order', r); S.purchase = r.rowId;
  }
  await c.lines('Purchase Orders', T.need('purchase'), 'Order Lines', [{'Product': N.stool, 'Quantity': 20, 'Unit Price': 70}], {secs: 60});
  if ((await api.get('Purchase Orders', S.purchase, ['Status'])).Status !== 'Purchase Order') { await ems.open('Purchase Orders', S.purchase); fine(c, 'Confirm Order', await ems.press('Confirm Order')); }
  await c.until('Purchase Orders', S.purchase, {'Status': 'Purchase Order'}, 90); [S.receipt] = await some(c, 'receipts', 'Purchase Orders', S.purchase, 'Receipts'); await c.until('Transfers', T.need('receipt'), {'Status': 'Ready'}, 90);
  if (!S.order2) { await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('five more'), 'Delivery Date': T.day(10) + ' 10:00'}); await ems.addRow('Order Lines', {'Product': N.stool, 'Quantity': 5}); const r = await ems.submit(); c.saved('quotation', r); S.order2 = r.rowId; }
  await c.lines('Orders', T.need('order2'), 'Order Lines', [{'Product': N.stool, 'Quantity': 5, 'Availability': 'Incoming', 'Available': none, 'Forecasted Stock': 16}], {secs: 90});
  await ems.open('Orders', S.order2); await openLine(N.stool); await c.form({'Availability': 'Incoming', 'Available': none, 'Forecasted Stock': 16}, {ws: 'Order Lines'}); await ems.closeRow();
}, {limit: 330});
