S.names = {supplier: T.name('Bukit Stool Supplier'), stool: T.name('bar stool')};
const B = T.from('E2E-SALES-01'), N = {...B.names, ...S.names}, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, none = x => figure(x) === 0;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const fine = (c, label, p) => c.ok(`${label}: no error`, !(p.errors || []).length, (p.errors || []).join(' '));
const some = async (c, label, ws, id, table, n = 1, secs = 90) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && r.length < n; await sleep(1500)) r = await api.related(ws, id, table, ['Status']); c.eq(label, r.length, n); return r.map(x => x._rowid); };
// a table of related records is drawn a moment after its tab: wait for its button
const addRelated = async (table, v) => { const { loc } = await ems.item(table); await loc.locator('.icon-plus, .icon-add').first().waitFor({timeout: 30000}); return ems.addRow(table, v); };
await T.step(1, async c => {
  if (!S.supplier) { await fresh('Contacts', 'Vendors'); await ems.fill({'Name': N.supplier, 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Klang'}); const r = await ems.submit(); c.saved('vendor', r); S.supplier = r.rowId; }
  if (!S.stool) {
    await fresh('Products', 'Products'); await ems.fill({'Name': N.stool, 'Sales': 'on', 'Purchase': 'on', 'Unit': 'Units', 'Sales Price': 120, 'Cost': 70, 'Category': N.furniture, 'Invoicing Policy': 'Delivered quantities', 'Track Inventory': 'on'});
    const now = await ems.value('Sales Taxes'); if (!String(now).includes('10% G')) await ems.fill({'Sales Taxes': '10% G'}); const r = await ems.submit(); c.saved('product', r); S.stool = r.rowId;
  }
  await c.rec('Products', S.stool, {'Name': N.stool, 'Product Type': 'Goods', 'Sales Price': 120, 'Cost': 70, 'Sales Taxes': '10% G', 'Invoicing Policy': 'Delivered quantities', 'Track Inventory': 'on', 'Purchase': 'on'});
  if (!S.price) { await ems.open('Products', S.stool); await ems.tab('Inventory'); const r = await addRelated('Vendors', {'Vendor': N.supplier, 'Unit Price': 70}); c.saved('price of the vendor', r); S.price = r.rowId; }
  await c.lines('Products', S.stool, 'Vendors', [{'Vendor': N.supplier, 'Unit Price': 70}], {secs: 30}); await c.lines('Products', S.stool, 'Variants', [{'Product': N.stool, 'Sales Price': 120}], {secs: 60});
  if (!S.stock) { await fresh('Stock', 'Stock'); await ems.fill({'Product': N.stool, 'Location': 'WH/Stock'}); const r = await ems.submit(); c.saved('stock line', r); S.stock = r.rowId; }
  if (!S.counted) {
    await ems.open('Stock', T.need('stock')); fine(c, 'Count', await ems.press('Count', {fill: {'Counted': 6}})); await c.until('Stock', S.stock, {'Counted': 6, 'Difference': 6}, 60);
    await ems.reload(); fine(c, 'Apply', await ems.press('Apply')); S.counted = 1;
  }
  await c.until('Stock', S.stock, {'On Hand': 6, 'Free To Use': 6}, 90); await c.until('Products', S.stool, {'On Hand': 6}, 60);
}, {limit: 300});
await T.step(2, async c => {
  T.need('counted');
  if (!S.order) {
    await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('stools')});
    await ems.addRow('Order Lines', {'Product': N.stool, 'Quantity': 10}); await ems.addRow('Order Lines', {'Product': N.visit, 'Quantity': 3}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId;
  }
  const id = T.need('order'); await c.until('Orders', id, {'Status': 'Quotation', 'Untaxed Amount': 1650, 'Tax': 156, 'Total': 1806}, 90);
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.stool, 'Quantity': 10, 'Availability': 'Not Enough Stock', 'Available': 6, 'Forecasted Stock': 6}, {'Product': N.visit, 'Quantity': 3, 'Availability': ''}], {secs: 90});
  await ems.open('Orders', id); let r = {}; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !r.Availability; await sleep(1000)) r = (await ems.rows('Order Lines')).find(x => x.Product === N.stool) || {};
  const n = (await ems.rows('Order Lines')).findIndex(x => x.Product === N.stool); await (await ems.item('Order Lines')).loc.locator('[class*="control-val-"].row-0').first().hover();
  for (let i = 0; i < 12 && r['Forecasted Stock'] === undefined; i++) { await ems.page.mouse.wheel(200, 0); await sleep(500); r = {...r, ...((await ems.rows('Order Lines'))[n] || {})}; } // the table is wider than the form
  c.eq('in the table: Availability', r.Availability, 'Not Enough Stock'); c.eq('in the table: Available', r.Available, 6); c.eq('in the table: Forecasted Stock', r['Forecasted Stock'], 6);
  await ems.openRow('Order Lines', n + 1); const W = {ws: 'Order Lines'}; await c.form({'Availability': 'Not Enough Stock', 'Available': 6, 'Forecasted Stock': 6}, W); await ems.closeRow();
}, {limit: 260});
await T.step(3, async c => {
  const id = T.need('order'); S.number = (await api.get('Orders', id, ['Number'])).Number; if ((await api.get('Orders', id, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', id); fine(c, 'Confirm', await ems.press('Confirm')); }
  await c.until('Orders', id, {'Status': 'Sales Order', 'Invoice Status': 'Nothing to Invoice'}, 90); [S.delivery1] = await some(c, 'deliveries', 'Orders', id, 'Deliveries');
  await c.lines('Transfers', T.need('delivery1'), 'Operations', [{'Product': N.stool, 'Demand': 10, 'Quantity': 6, 'Status': 'Partially Available'}], {secs: 90}); await c.until('Stock', S.stock, {'Reserved': 6, 'Free To Use': 0}, 60);
  await ems.open('Orders', id); await c.form({'Invoice Status': 'Nothing to Invoice'}); const b = await names(); c.ok('Create Invoice not offered', !b.includes('Create Invoice'), b.join(', '));
}, {limit: 240});
