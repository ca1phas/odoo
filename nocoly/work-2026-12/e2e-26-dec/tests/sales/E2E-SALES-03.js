// ═══ part 1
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

// ═══ part 2
const B = T.from('E2E-SALES-01'), N = {...B.names, ...S.names}, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, none = x => figure(x) === 0;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const fine = (c, label, p) => c.ok(`${label}: no error`, !(p.errors || []).length, (p.errors || []).join(' '));
// the related records of a table, once there are n of them
const some = async (c, label, ws, id, table, n = 1, secs = 90) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && r.length < n; await sleep(1500)) r = await api.related(ws, id, table, ['Status']); c.eq(label, r.length, n); return r.map(x => x._rowid); };
// change the line of one product on an order and save it
const line = async (c, id, product, v) => {
  await ems.open('Orders', id); let n = 0; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !n; await sleep(1000)) n = (await ems.rows('Order Lines')).findIndex(r => r.Product === product) + 1;
  if (!n) throw new Error(`no line with ${product} on the screen`); await ems.editRow('Order Lines', n, v); c.saved(`line changed: ${JSON.stringify(v)}`, await ems.save());
};
// press Validate on a transfer that is Ready
const validate = async (c, id) => { await c.until('Transfers', id, {'Status': 'Ready'}, 90); await ems.open('Transfers', id); fine(c, 'Validate', await ems.press('Validate')); };
// Create Invoice, One Invoice For: Each order → the id of the new invoice
const invoice = async (c, order) => {
  const old = (await api.related('Orders', order, 'Invoices', ['Status'])).map(x => x._rowid); await ems.open('Orders', order); fine(c, 'Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}}));
  const now = await some(c, 'invoices of the order', 'Orders', order, 'Invoices', old.length + 1); return now.find(x => !old.includes(x));
};
// a line of an order: its id, and its own window on the open order
const lineId = async (order, product) => { for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const x = (await api.related('Orders', order, 'Order Lines', ['Product'])).find(r => r.Product === product); if (x) return x._rowid; } throw new Error(`no line with ${product}`); };
const openLine = async product => { let n = 0; for (const t0 = Date.now(); Date.now() - t0 < 25000 && !n; await sleep(1000)) n = (await ems.rows('Order Lines')).findIndex(r => r.Product === product) + 1; if (!n) throw new Error(`no line with ${product} on the screen`); await ems.openRow('Order Lines', n); };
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
  // Quantity To Invoice is no column of the order's lines (nor is it on Odoo's order form): read it on the line itself
  await c.until('Order Lines', await lineId(id, N.stool), {'Quantity Delivered': 6, 'Quantity To Invoice': 6}, 60); await ems.open('Orders', id); await openLine(N.stool); await c.form({'Quantity Delivered': 6}, {ws: 'Order Lines'}); await ems.closeRow(); await c.until('Orders', id, {'Delivery Status': 'Partially Delivered', 'Invoice Status': 'To Invoice'}, 90);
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

// ═══ part 3
const B = T.from('E2E-SALES-01'), N = {...B.names, ...S.names}, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, none = x => figure(x) === 0;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const fine = (c, label, p) => c.ok(`${label}: no error`, !(p.errors || []).length, (p.errors || []).join(' '));
// the related records of a table, once there are n of them
const some = async (c, label, ws, id, table, n = 1, secs = 90) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && r.length < n; await sleep(1500)) r = await api.related(ws, id, table, ['Status']); c.eq(label, r.length, n); return r.map(x => x._rowid); };
// change the line of one product on an order and save it
const line = async (c, id, product, v) => {
  await ems.open('Orders', id); let n = 0; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !n; await sleep(1000)) n = (await ems.rows('Order Lines')).findIndex(r => r.Product === product) + 1;
  if (!n) throw new Error(`no line with ${product} on the screen`); await ems.editRow('Order Lines', n, v); c.saved(`line changed: ${JSON.stringify(v)}`, await ems.save());
};
// press Validate on a transfer that is Ready
const validate = async (c, id) => { await c.until('Transfers', id, {'Status': 'Ready'}, 90); await ems.open('Transfers', id); fine(c, 'Validate', await ems.press('Validate')); };
// Create Invoice, One Invoice For: Each order → the id of the new invoice
const invoice = async (c, order) => {
  const old = (await api.related('Orders', order, 'Invoices', ['Status'])).map(x => x._rowid); await ems.open('Orders', order); fine(c, 'Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}}));
  const now = await some(c, 'invoices of the order', 'Orders', order, 'Invoices', old.length + 1); return now.find(x => !old.includes(x));
};
// a line of an order: its id, and its own window on the open order
const lineId = async (order, product) => { for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const x = (await api.related('Orders', order, 'Order Lines', ['Product'])).find(r => r.Product === product); if (x) return x._rowid; } throw new Error(`no line with ${product}`); };
const openLine = async product => { let n = 0; for (const t0 = Date.now(); Date.now() - t0 < 25000 && !n; await sleep(1000)) n = (await ems.rows('Order Lines')).findIndex(r => r.Product === product) + 1; if (!n) throw new Error(`no line with ${product} on the screen`); await ems.openRow('Order Lines', n); };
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

// ═══ part 4
const B = T.from('E2E-SALES-01'), N = {...B.names, ...S.names}, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, none = x => figure(x) === 0;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const fine = (c, label, p) => c.ok(`${label}: no error`, !(p.errors || []).length, (p.errors || []).join(' '));
// the related records of a table, once there are n of them
const some = async (c, label, ws, id, table, n = 1, secs = 90) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && r.length < n; await sleep(1500)) r = await api.related(ws, id, table, ['Status']); c.eq(label, r.length, n); return r.map(x => x._rowid); };
// change the line of one product on an order and save it
const line = async (c, id, product, v) => {
  await ems.open('Orders', id); let n = 0; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !n; await sleep(1000)) n = (await ems.rows('Order Lines')).findIndex(r => r.Product === product) + 1;
  if (!n) throw new Error(`no line with ${product} on the screen`); await ems.editRow('Order Lines', n, v); c.saved(`line changed: ${JSON.stringify(v)}`, await ems.save());
};
// press Validate on a transfer that is Ready
const validate = async (c, id) => { await c.until('Transfers', id, {'Status': 'Ready'}, 90); await ems.open('Transfers', id); fine(c, 'Validate', await ems.press('Validate')); };
// Create Invoice, One Invoice For: Each order → the id of the new invoice
const invoice = async (c, order) => {
  const old = (await api.related('Orders', order, 'Invoices', ['Status'])).map(x => x._rowid); await ems.open('Orders', order); fine(c, 'Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}}));
  const now = await some(c, 'invoices of the order', 'Orders', order, 'Invoices', old.length + 1); return now.find(x => !old.includes(x));
};
// a line of an order: its id, and its own window on the open order
const lineId = async (order, product) => { for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const x = (await api.related('Orders', order, 'Order Lines', ['Product'])).find(r => r.Product === product); if (x) return x._rowid; } throw new Error(`no line with ${product}`); };
const openLine = async product => { let n = 0; for (const t0 = Date.now(); Date.now() - t0 < 25000 && !n; await sleep(1000)) n = (await ems.rows('Order Lines')).findIndex(r => r.Product === product) + 1; if (!n) throw new Error(`no line with ${product} on the screen`); await ems.openRow('Order Lines', n); };
// the quantity really sent, on the line of one product under Detailed Operations: a click on the line opens its window
const sent = async (c, product, qty) => {
  let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 40000 && i < 0; await sleep(1000)) i = (await ems.rows('Detailed Operations').catch(() => [])).findIndex(x => Object.values(x).some(v => v.includes(product)) && figure(x.Quantity) > 0);
  c.ok('the line stands under Detailed Operations', i >= 0, i); const { loc } = await ems.item('Detailed Operations'), q = L.fieldOf(L.wsMeta('Stock Move Lines'), 'Quantity').controlId;
  await loc.locator(`[class*="control-val-${q}"].row-${i}`).first().click(); const win = ems.page.locator('.workSheetRecordInfo:visible').last(); await win.locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000);
  await ems.fill({'Quantity': qty}, {ws: 'Stock Move Lines'}); c.saved('quantity sent', await ems.save());
};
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
