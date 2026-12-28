const B = T.from('E2E-SALES-01'), N = B.names, P = S.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, none = x => figure(x) === 0;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const fine = (c, label, p) => c.ok(`${label}: no error`, !(p.errors || []).length, (p.errors || []).join(' '));
// change the line of one product on an order and save it
const line = async (c, id, product, v) => {
  await ems.open('Orders', id); let n = 0; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !n; await sleep(1000)) n = (await ems.rows('Order Lines')).findIndex(r => r.Product === product) + 1;
  if (!n) throw new Error(`no line with ${product} on the screen`); await ems.editRow('Order Lines', n, v); c.saved('the changed line', await ems.save());
};
await T.step(4, async c => {
  if ((await api.get('Contacts', B.dealer, ['Pricelist'])).Pricelist !== P.dealerPrices) c.saved('customer with his price list', await ems.edit('Contacts', B.dealer, {'Pricelist': P.dealerPrices}));
  await c.until('Contacts', B.dealer, {'Pricelist': P.dealerPrices}, 30);
  if (!S.first) {
    await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.dealer, 'Customer Reference': T.name('dealer 1')});
    await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 9}); const r = await ems.submit(); c.saved('quotation', r); S.first = r.rowId;
  }
  await c.until('Orders', T.need('first'), {'Status': 'Quotation', 'Pricelist': P.dealerPrices, 'Untaxed Amount': 1476, 'Tax': 147.6, 'Total': 1623.6}, 90);
  await c.lines('Orders', S.first, 'Order Lines', [{'Product': N.desk, 'Quantity': 1, 'Unit Price': 450, 'Discount': none, 'Subtotal': 450}, {'Product': N.chair, 'Quantity': 9, 'Unit Price': 120, 'Discount': 5, 'Subtotal': 1026}], {secs: 30});
  await ems.open('Orders', S.first); await c.form({'Pricelist': P.dealerPrices, 'Untaxed Amount': 1476, 'Tax': 147.6, 'Total': 1623.6});
}, {limit: 240});
await T.step(5, async c => {
  const id = T.need('first'); await line(c, id, N.chair, {'Quantity': 10}); await c.until('Orders', id, {'Untaxed Amount': 1450, 'Tax': 145, 'Total': 1595}, 90);
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.desk, 'Unit Price': 450, 'Discount': none}, {'Product': N.chair, 'Quantity': 10, 'Unit Price': 100, 'Discount': none, 'Subtotal': 1000}], {secs: 30});
  await line(c, id, N.chair, {'Quantity': 2, 'Unit': 'Pack of 6'}); await c.until('Orders', id, {'Untaxed Amount': 1650, 'Tax': 165, 'Total': 1815}, 90);
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.desk, 'Unit Price': 450, 'Discount': none}, {'Product': N.chair, 'Quantity': 2, 'Unit': 'Pack of 6', 'Unit Price': 600, 'Discount': none, 'Subtotal': 1200}], {secs: 30});
}, {limit: 260});
await T.step(6, async c => {
  if (!S.second) {
    await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.dealer, 'Customer Reference': T.name('dealer 2'), 'Quotation/Order Date': T.day(20) + ' 10:00'});
    await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S.second = r.rowId;
  }
  await c.until('Orders', T.need('second'), {'Pricelist': P.dealerPrices, 'Quotation/Order Date': T.day(20), 'Untaxed Amount': 475, 'Tax': 47.5, 'Total': 522.5}, 90);
  await c.lines('Orders', S.second, 'Order Lines', [{'Product': N.desk, 'Quantity': 1, 'Unit Price': 500, 'Discount': 5, 'Subtotal': 475}], {secs: 30});
}, {limit: 200});
await T.step(7, async c => {
  if (!S.third) {
    await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.dealer, 'Customer Reference': T.name('dealer 3')});
    await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 2, 'Unit': 'Pack of 6'}); const r = await ems.submit(); c.saved('quotation', r); S.third = r.rowId;
  }
  const id = T.need('third'); await c.until('Orders', id, {'Pricelist': P.dealerPrices, 'Untaxed Amount': 1200, 'Tax': 120, 'Total': 1320}, 90);
  if ((await api.get('Orders', id, ['Status'])).Status === 'Quotation') { S.chairs0 = figure((await api.get('Products', B.chair, ['On Hand']))['On Hand']); await ems.open('Orders', id); fine(c, 'Confirm', await ems.press('Confirm')); }
  await c.until('Orders', id, {'Status': 'Sales Order'}, 60); let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !r.length; await sleep(1500)) r = await api.related('Orders', id, 'Deliveries', ['Status']); c.eq('deliveries', r.length, 1); S.delivery = r[0] && r[0]._rowid;
  await api.wait('Transfers', T.need('delivery'), 'Status', x => /Ready|Done/.test(x), 90); if ((await api.get('Transfers', S.delivery, ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.delivery); fine(c, 'Validate', await ems.press('Validate')); }
  await c.until('Transfers', S.delivery, {'Status': 'Done'}, 90); await c.until('Products', B.chair, {'On Hand': S.chairs0 - 12}, 60);
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.chair, 'Quantity': 2, 'Unit': 'Pack of 6', 'Quantity Delivered': 2}], {secs: 90}); await c.until('Orders', id, {'Delivery Status': 'Fully Delivered', 'Invoice Status': 'To Invoice'}, 90);
  if (!S.invoice) { await ems.open('Orders', id); fine(c, 'Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); r = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !r.length; await sleep(1500)) r = await api.related('Orders', id, 'Invoices', ['Status']); c.eq('invoices', r.length, 1); S.invoice = r[0] && r[0]._rowid; }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 1200, 'Tax': 120, 'Total': 1320}, 90); await c.lines('Invoices', S.invoice, 'Lines', [{'Product': N.chair, 'Quantity': 2, 'Unit': 'Pack of 6', 'Unit Price': 600}], {secs: 30});
}, {limit: 420});
