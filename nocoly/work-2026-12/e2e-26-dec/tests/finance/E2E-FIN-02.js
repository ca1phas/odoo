// ═══ part 1
const INV = 'Invoices', today = T.day(0), B = T.from('E2E-FIN-01'), N = B.names;
const zero = x => Number(x || 0) === 0;
await T.step(1, async c => {
  if (!S.inv) {
    await ems.startNew(INV, 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.fill({'Customer / Vendor': N.kedai, 'Invoice Date': today, 'Journal': N.sales_journal, 'Customer Reference': T.name('job December')});
    const r = await ems.submit(); c.saved('invoice', r); S.inv = r.rowId;
  }
  await c.until(INV, T.need('inv'), {'Type': 'Customer Invoice', 'Status': 'Draft', 'Number': 'Draft', 'Payment Status': 'Not Paid', 'Customer / Vendor': N.kedai, 'Journal': N.sales_journal, 'Payment Terms': '30 Days', 'Due Date': T.day(30), 'Accounting Date': today, 'Delivery Address': N.kedai, 'Fiscal Position': 'MY Domestic', 'Preferred Payment Method': `Manual Payment (${N.bank_journal})`}, 90);
  await ems.open(INV, S.inv); await c.form({'Number': 'Draft', 'Payment Terms': '30 Days', 'Payment Status': 'Not Paid'});      // Status is a bar of steps, and Due Date is not on the form while there are Payment Terms: both are read from the record above
}, {limit: 200});
await T.step(2, async c => {
  await ems.open(INV, T.need('inv')); await ems.tab('Invoice Lines');
  if (!(await api.related(INV, S.inv, 'Lines', ['Label'])).length) {
    await ems.addRow('Lines', {'Display Type': 'Section', 'Label': 'Advice in December'});
    const l = await ems.addRow('Lines', {'Product': N.advice, 'Quantity': 10, 'Unit Price': 100, 'Discount (%)': 10}); c.saw(`tax on the typed line: ${l.Taxes || await 'filled after saving'}`);
    await ems.addRow('Lines', {'Label': 'Set-up fee', 'Quantity': 3, 'Unit Price': 33.33, 'Taxes': '5% G'});
    await ems.addRow('Lines', {'Label': 'Kit', 'Quantity': 1, 'Unit Price': 10.06, 'Taxes': ['5% G', '8% S']});
    await ems.addRow('Lines', {'Label': 'Returnable box', 'Quantity': 1, 'Unit Price': 50, 'Taxes': '0% NA'});
    await ems.addRow('Lines', {'Display Type': 'Note', 'Label': 'Thank you'});
    const r = await ems.save(); c.saved('lines', r);
  }
  await c.until(INV, S.inv, {'Untaxed Amount': 1060.05, 'Tax': 78.30, 'Total': 1138.35, 'Amount Due': 1138.35}, 90);
  const rows = await c.lines(INV, S.inv, 'Lines', [
    {'Display Type': 'Section', 'Label': 'Advice in December', 'Subtotal': zero, 'Total': zero}, {'Display Type': 'Product', 'Product': N.advice, 'Quantity': 10, 'Discount (%)': 10, 'Taxes': '8% S', 'Subtotal': 900, 'Total': 972},
    {'Label': 'Set-up fee', 'Quantity': 3, 'Unit Price': 33.33, 'Taxes': '5% G', 'Subtotal': 99.99, 'Total': 104.99}, {'Label': 'Kit', 'Taxes': x => /5% G/.test(x) && /8% S/.test(x), 'Subtotal': 10.06, 'Total': 11.36},
    {'Label': 'Returnable box', 'Taxes': '0% NA', 'Subtotal': 50, 'Total': 50}, {'Display Type': 'Note', 'Label': 'Thank you', 'Subtotal': zero, 'Total': zero}], {secs: 60});
  await ems.reload(); await ems.tab('Invoice Lines'); await c.form({'Untaxed Amount': 1060.05, 'Tax': 78.30, 'Total': 1138.35});
}, {limit: 300});
await T.step(3, async c => {
  await ems.open(INV, T.need('inv')); await ems.tab('Invoice Lines'); let l = await api.related(INV, S.inv, 'Lines', ['Label', 'Taxes', 'Quantity', 'Account']);
  if (l.length === 6) { await ems.addRow('Lines', {'Product': N.advice, 'Quantity': 1, 'Taxes': '0% NA'}); const r = await ems.save(); c.saved('one more line', r); }
  const extra = x => x.Product === N.advice && Number(x.Quantity) === 1; let e; const t0 = Date.now();                                        // the automation has been there when the line carries its account
  do { await sleep(2000); e = (await api.related(INV, S.inv, 'Lines', ['Product', 'Quantity', 'Taxes', 'Account', 'Subtotal'])).find(extra); } while (!(e && e.Account) && Date.now() - t0 < 90000);
  c.ok('the line has its account', e && e.Account, e && e.Account); await sleep(20000);
  await c.until(INV, S.inv, {'Untaxed Amount': 1160.05, 'Tax': 78.30, 'Total': 1238.35}, 60);
  e = (await api.related(INV, S.inv, 'Lines', ['Product', 'Quantity', 'Taxes', 'Subtotal'])).find(extra); c.eq('tax of the line', e && e.Taxes, '0% NA'); c.eq('its subtotal', e && e.Subtotal, 100);
  await ems.reload(); await ems.tab('Invoice Lines'); await ems.deleteRow('Lines', 7); const d = await ems.save(); c.saved('line removed', d);
  await c.until(INV, S.inv, {'Untaxed Amount': 1060.05, 'Tax': 78.30, 'Total': 1138.35}, 90); c.eq('lines left', (await api.related(INV, S.inv, 'Lines', ['Label'])).length, 6);
}, {limit: 300});
