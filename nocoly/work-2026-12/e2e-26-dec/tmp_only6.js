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

