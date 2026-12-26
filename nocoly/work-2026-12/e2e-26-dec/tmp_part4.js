const B = T.from('E2E-SALES-01'), N = B.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, none = x => figure(x) === 0;
// a button whose window is slow to draw: wait for its fields, read them, type, press OK
const pressForm = async (name, values, look) => {
  await ems.press(name, {confirm: false}); const w = ems.page.locator('.hap-modal:visible').last(); await w.locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000);
  if (look) await look(); if (values) await ems.fill(values); await w.locator('button').filter({hasText: /^\s*(OK|Confirm)\s*$/}).last().click();
  const messages = await ems.watch(2500), errors = (await w.isVisible().catch(() => false)) ? await ems.formErrors().catch(() => []) : []; await ems.idle(600, 5000); return {messages, errors};
};
await T.step(12, async c => {
  const id = T.need('invoice');
  if (!(await api.related('Invoices', id, 'Payments', ['Amount'])).length) {
    await ems.open('Invoices', id); const p = await pressForm('Pay', null, async () => { await c.form({'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': 1272.8, 'Payment Date': T.day(0)}); });
    c.ok('Pay: no error', !p.errors.length, p.errors.join(' '));
  }
  await c.until('Invoices', id, {'Payment Status': 'Paid', 'Amount Due': 0, 'Status': 'Posted'}, 90);
  const pays = await c.lines('Invoices', id, 'Payments', [{'Amount': 1272.8, 'Journal': 'Bank', 'Date': T.day(0)}], {secs: 60}); S.payment = pays[0] && pays[0]._rowid;
  let e = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !e.length; await sleep(1500)) e = await api.related('Payments', T.need('payment'), 'Journal Entry', ['Number']); c.eq('entry of the payment', e.length, 1);
  await c.lines('Invoices', e[0]._rowid, 'Items', [{'Account': /bank|outstanding/i, 'Debit': 1272.8, 'Credit': none}, {'Account': /^220100/, 'Debit': none, 'Credit': 1272.8}], {secs: 60});
  await ems.open('Invoices', id); await c.form({'Payment Status': 'Paid', 'Amount Due': none});
}, {limit: 240});
await T.step(13, async c => {
  await c.until('Orders', T.need('order'), {'Status': 'Sales Order', 'Delivery Status': 'Fully Delivered', 'Invoice Status': 'Fully Invoiced'}, 30);
  await c.until('Contacts', B.buyer, {'Sales Order Count': S.count0 + 1, 'Total Invoiced': S.invoiced0 + 1272.8}, 90); await c.until('Products', B.desk, {'Sold': S.sold0 + 2}, 90);
  await ems.open('Contacts', B.buyer); await c.form({'Sales Order Count': S.count0 + 1, 'Total Invoiced': S.invoiced0 + 1272.8});
}, {limit: 240});
