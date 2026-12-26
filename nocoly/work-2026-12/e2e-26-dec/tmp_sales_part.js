const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const B = T.from('E2E-SALES-01'), N = B.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// what the red mark on a cell of the lines asks for: go to the right until the mark is seen, then point at it
const marked = async table => {
  const { loc } = await ems.item(table), row = loc.locator('[class*="control-val-"].row-0').first(), mark = loc.locator('.cellControlErrorStatus').first(); await row.waitFor({timeout: 8000}); await row.hover();
  const right = async () => { const t = await loc.boundingBox(); return t.x + t.width; }, seen = async () => { const b = await mark.boundingBox().catch(() => null); return !!b && b.x + 60 < await right(); };
  for (let i = 0; i < 16 && !(await mark.count() && await seen()); i++) { await ems.page.mouse.wheel(200, 0); await sleep(400); }
  if (!(await mark.count())) return 'no mark'; let s = [];
  for (let i = 0; i < 10 && !s.length; i++) { const b = await mark.boundingBox(); if (b) await ems.page.mouse.move(b.x + 30 + i, b.y + b.height / 2); await sleep(400); s = (await ems.page.getByText(/^\s*Please fill in (?!the record)/).allInnerTexts()).map(x => x.trim()).filter(x => x && x.length < 80); } return s.join(' ');
};
// the step of the status bar that is lit
const shownStep = async field => { const { loc } = await ems.item(field); return loc.evaluate(e => [...e.querySelectorAll('.scaleText')].filter(s => getComputedStyle(s).color === 'rgb(81, 81, 81)').map(s => s.innerText.trim()).pop() || e.innerText.trim()); };
await T.step(1, async c => {
  if (S.count0 === undefined) {
    const b = await api.get('Contacts', B.buyer, ['Sales Order Count', 'Total Invoiced']), d = await api.get('Products', B.desk, ['On Hand', 'Sold']);
    S.count0 = figure(b['Sales Order Count']); S.invoiced0 = figure(b['Total Invoiced']); S.hand0 = figure(d['On Hand']); S.sold0 = figure(d['Sold']);
  }
  c.saw(`before: ${S.count0} orders, invoiced ${S.invoiced0}, on hand ${S.hand0}, sold ${S.sold0}`);
  const before = (await api.find('Orders', '', ['Number'], {where: {'Customer': B.buyer}})).length;
  await fresh('Orders', 'Quotations & Orders'); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1});
  let r = await ems.submit(); c.refused('no customer', r, /Customer/); await ems.cancelNew();
  await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer}); await ems.addRow('Order Lines', {'Quantity': 1});
  r = await ems.submit(); c.refused('a line without a product', r, /fill in the record correctly/); c.has('the mark on the line', await marked('Order Lines'), 'Please fill in Product'); await ems.cancelNew();
  await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); await ems.editRow('Order Lines', 1, {'Unit': ''});
  r = await ems.submit(); c.refused('a line without its unit', r, /fill in the record correctly/); c.has('the mark on the line', await marked('Order Lines'), 'Please fill in Unit'); await ems.cancelNew();
  c.eq('orders of the customer', (await api.find('Orders', '', ['Number'], {where: {'Customer': B.buyer}})).length, before);
}, {limit: 260});
await T.step(2, async c => {
  if (!S.order) {
    await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('PO-1001')});
    await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 2}); await ems.addRow('Order Lines', {'Product': N.assembly, 'Quantity': 2});
    const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; S.madeOn = T.day(0);
  }
  await c.until('Orders', T.need('order'), {'Status': 'Quotation', 'Number': /^S\d+$/, 'Customer Reference': T.name('PO-1001'), 'Untaxed Amount': 1160, 'Tax': 112.8, 'Total': 1272.8, 'Expiration': T.day(30), 'Tax Mode': 'Tax Excluded'}, 60);
  S.number = (await api.get('Orders', S.order, ['Number'])).Number;
  await c.lines('Orders', S.order, 'Order Lines', [{'Product': N.desk, 'Quantity': 2, 'Unit': 'Units', 'Unit Price': 500, 'Taxes': '10% G', 'Subtotal': 1000}, {'Product': N.assembly, 'Quantity': 2, 'Unit': 'Units', 'Unit Price': 80, 'Taxes': '8% S', 'Subtotal': 160}], {secs: 30});
}, {limit: 200});
await T.step(3, async c => {
  const id = T.need('order');
  await c.until('Orders', id, {'Invoice Address': new RegExp(N.accounts + '$'), 'Delivery Address': new RegExp(N.store + '$'), 'Payment Terms': '30 Days', 'Pricelist': 'Default', 'Fiscal Position': 'MY Domestic'}, 90);
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.desk, 'Description': 'Oak top, 160 x 80 cm'}, {'Product': N.assembly, 'Description': ''}], {secs: 60});
  await ems.open('Orders', id); c.eq('status shown', await shownStep('Status'), 'Quotation'); await c.form({'Invoice Address': new RegExp(N.accounts), 'Delivery Address': new RegExp(N.store), 'Payment Terms': '30 Days', 'Pricelist': 'Default', 'Total': 1272.8});
}, {limit: 200});
