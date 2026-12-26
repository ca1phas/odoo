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
