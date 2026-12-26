// a button whose window is slow to draw: wait for its fields, read them, type, press OK
const pressForm = async (name, values, look) => {
  await ems.press(name, {confirm: false}); const w = ems.page.locator('.hap-modal:visible').last(); await w.locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000);
  if (look) await look(); if (values) await ems.fill(values); await w.locator('button').filter({hasText: /^\s*(OK|Confirm)\s*$/}).last().click();
  const messages = await ems.watch(2500), errors = (await w.isVisible().catch(() => false)) ? await ems.formErrors().catch(() => []) : []; await ems.idle(600, 5000); return {messages, errors};
};
// the quantity really sent, on the line of one product under Detailed Operations: a click on the line opens its window
const sent = async (c, product, qty) => {
  let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 40000 && i < 0; await sleep(1000)) i = (await ems.rows('Detailed Operations').catch(() => [])).findIndex(x => Object.values(x).some(v => v.includes(product)) && figure(x.Quantity) > 0);
  c.ok('the line stands under Detailed Operations', i >= 0, i); const { loc } = await ems.item('Detailed Operations'), q = L.fieldOf(L.wsMeta('Stock Move Lines'), 'Quantity').controlId;
  await loc.locator(`[class*="control-val-${q}"].row-${i}`).first().click(); const win = ems.page.locator('.workSheetRecordInfo:visible').last(); await win.locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000);
  await ems.fill({'Quantity': qty}, {ws: 'Stock Move Lines'}); c.saved('quantity sent', await ems.save());
};
await T.step(7, async c => {
  const id = T.need('receipt'); if ((await api.get('Transfers', id, ['Status'])).Status !== 'Done') { await c.until('Products', S.stool, {'On Hand': 0}, 30); await validate(c, id); }
  await c.until('Transfers', id, {'Status': 'Done'}, 90); await c.until('Products', S.stool, {'On Hand': 20}, 60);
  await c.until('Transfers', T.need('delivery2'), {'Status': 'Ready'}, 90); await c.lines('Transfers', S.delivery2, 'Operations', [{'Product': N.stool, 'Demand': 4, 'Quantity': 4}], {secs: 60}); await c.until('Stock', S.stock, {'On Hand': 20, 'Reserved': 4, 'Free To Use': 16}, 60);
}, {limit: 300});
await T.step(8, async c => {
  const id = T.need('order'); if ((await api.get('Transfers', T.need('delivery2'), ['Status'])).Status !== 'Done') await validate(c, S.delivery2); await c.until('Transfers', S.delivery2, {'Status': 'Done'}, 90);
  if (figure((await api.get('Order Lines', await lineId(id, N.visit), ['Quantity Delivered']))['Quantity Delivered']) !== 3) await line(c, id, N.visit, {'Quantity Delivered': 3});
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.stool, 'Quantity Delivered': 10}, {'Product': N.visit, 'Quantity Delivered': 3}], {secs: 90}); await c.until('Products', S.stool, {'On Hand': 16}, 60); await c.until('Orders', id, {'Delivery Status': 'Fully Delivered', 'Invoice Status': 'To Invoice'}, 90);
}, {limit: 300});
await T.step(9, async c => {
  const id = T.need('order'); if (!S.invoice2) S.invoice2 = await invoice(c, id);
  await c.until('Invoices', T.need('invoice2'), {'Status': 'Draft', 'Untaxed Amount': 780, 'Tax': 72, 'Total': 852}, 90); await c.lines('Invoices', S.invoice2, 'Lines', [{'Product': N.stool, 'Quantity': 4, 'Unit Price': 120}, {'Product': N.visit, 'Quantity': 2, 'Unit Price': 150}], {secs: 30});
  const a = await api.get('Invoices', T.need('invoice1'), ['Total']), o = await api.get('Orders', id, ['Total']); c.eq('the two invoices make the total of the order', figure(a.Total) + 852, figure(o.Total)); await c.until('Orders', id, {'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 200});
await T.step(10, async c => {
  for (const k of ['invoice1', 'invoice2']) { const id = T.need(k); if ((await api.get('Invoices', id, ['Status'])).Status === 'Draft') { await ems.open('Invoices', id); fine(c, `Confirm ${k}`, await ems.press('Confirm')); } await c.until('Invoices', id, {'Status': 'Posted', 'Amount Due': k === 'invoice1' ? x => [954, 454, 0].includes(figure(x)) : 852}, 90); }
  const id = S.invoice1; let due = figure((await api.get('Invoices', id, ['Amount Due']))['Amount Due']);
  if (due === 954) {
    await ems.open('Invoices', id); const p = await pressForm('Pay', {'Payment Amount': 500}, async () => c.form({'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': 954})); fine(c, 'Pay 500', p);
    await c.until('Invoices', id, {'Payment Status': 'Partially Paid', 'Amount Due': 454}, 90); due = 454;
  }
  if (due === 454) { await ems.open('Invoices', id); await c.form({'Payment Status': 'Partially Paid', 'Amount Due': 454}); fine(c, 'Pay the rest', await pressForm('Pay', null, async () => c.form({'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': 454}))); }
  await c.until('Invoices', id, {'Payment Status': 'Paid', 'Amount Due': 0}, 90); await c.lines('Invoices', id, 'Payments', [{'Amount': 500}, {'Amount': 454}], {secs: 60}); await c.rec('Invoices', S.invoice2, {'Payment Status': 'Not Paid', 'Amount Due': 852});
}, {limit: 330});
