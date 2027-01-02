import { expect, flows, World } from '../../lib/test';
const { flow } = flows(__filename);
const SM = 'Sales Manager', SP = 'Salesperson - Personal Pipeline', IU = 'Inventory User', IA = 'Inventory Administrator', INV = 'Invoicing', ACC = 'Accountant', PU = 'Purchase User';
const WH = 'Shah Alam Warehouse', STOCK = 'WH/Stock', RECEIPTS = `${WH}: Receipts`;
const LONG = 1_200_000;
const num = (v: unknown) => parseFloat(String(v ?? '').replace(/[^\d.-]/g, '')) || 0;

// ── set-up, as full admin ──
async function contact({ ems, stored, name }: World, word: string) {
  const n = name(word), id = await ems.create('Contacts', { Name: n, Country: 'Malaysia' }, 'Contacts'); await stored.until('Contacts', id, { Name: n }); return n;
}
async function product({ ems, stored, name }: World, word: string, more: Record<string, any> = {}) {
  const n = name(word), id = await ems.create('Products', { Name: n, ...more });
  const [v] = await stored.untilRelated('Products', id, 'Variants', 1); return { id, name: n, variant: v.rowId };
}
// the tax comes last: on a new form the default tax appears late, and a choice window that stays open hides the next box
const goods = (w: World, word: string, more: Record<string, any> = {}) => product(w, word, { 'Product Type': 'Goods', 'Track Inventory': true, ...more, 'Sales Taxes': '10% G' });
/** Goods on the shelf by a count, then Apply. */
async function stockIn({ ems }: World, item: string, qty: number) {
  await ems.openNew('Stock', 'Physical Inventory'); await ems.fill({ Product: item, Location: STOCK, Counted: qty }); const id = await ems.submit();
  await ems.open('Stock', id); await ems.press('Apply'); await ems.expectSaved('Stock', id, { 'On Hand': qty });
}
const onHand = ({ stored }: World, variant: string, qty: number) =>
  expect.poll(async () => num((await stored.get('Product Variants', variant, ['On Hand']))?.['On Hand']), { message: 'On Hand of the product', timeout: 90_000, intervals: [2000, 3000] }).toBe(qty);
const reserved = ({ stored }: World, item: string) => async () => (await stored.find('Stock', item, ['Reserved', 'Location'])).filter(r => r.Location.endsWith(STOCK)).reduce((s, r) => s + num(r.Reserved), 0);

// ── steps of the flows, done by whoever is on ──
async function quotation({ ems }: World, buyer: string, item: string, qty: number) {
  await ems.openNew('Orders'); await ems.fill({ Customer: buyer, Warehouse: WH });
  await ems.tab('Order Lines'); await ems.addRow('Order Lines', { Product: item, Quantity: qty }); return ems.submit();
}
async function confirmOrder({ ems }: World, id: string) { await ems.open('Orders', id); await ems.press('Confirm'); await ems.expectSaved('Orders', id, { Status: 'Sales Order' }); }
/** "quantity/delivered/invoiced" of the order's only line. */
const line = (w: World, id: string, want: string) => expect.poll(async () => (await w.stored.related('Orders', id, 'Order Lines', ['Quantity', 'Quantity Delivered', 'Quantity Invoiced']))
  .map(l => `${num(l.Quantity)}/${num(l['Quantity Delivered'])}/${num(l['Quantity Invoiced'])}`).join(), { message: 'order line: ordered/delivered/invoiced', timeout: 90_000, intervals: [2000, 3000] }).toBe(want);
const deliveryOf = async (w: World, order: string) => (await w.stored.untilRelated('Orders', order, 'Deliveries', 1, ['Status'], 90_000))[0].rowId;
async function validate({ ems }: World, id: string) { await ems.open('Transfers', id); await ems.press('Validate'); await ems.expectSaved('Transfers', id, { Status: 'Done' }, 90_000); }
/** Create Invoice on the order; returns the ids of the order's documents when there are `count`. */
async function invoiceOrder({ ems, seen }: World, id: string, count = 1) {
  await ems.open('Orders', id); await ems.press('Create Invoice', { fill: { 'One Invoice For': 'Each order' } });
  return (await seen.untilRelated('Orders', id, 'Invoices', count, [], 120_000)).map(r => r.rowId);
}
async function post({ ems }: World, id: string, total: number) {
  await ems.expectSaved('Invoices', id, { Status: 'Draft', Total: total }, 90_000); await ems.press('Confirm'); await ems.expectSaved('Invoices', id, { Status: 'Posted', Total: total }, 90_000);
}
async function pay({ ems }: World, id: string) { await ems.open('Invoices', id); await ems.press('Pay'); await ems.expectSaved('Invoices', id, { 'Payment Status': 'Paid', 'Amount Due': 0 }, 90_000); }
/** The delivery has only part of the goods: are the ones in stock set aside by themselves? If Validate cannot be pressed, the warehouse has Check Availability. */
async function partDelivery({ stored }: World, out: string, have: number, also: World['also']) {
  await also('the confirmed delivery reserves the goods that are in stock', () => expect.poll(async () => (await stored.related('Transfers', out, 'Operations', ['Quantity'])).reduce((a, m) => a + num(m.Quantity), 0), { message: 'reserved quantity on the delivery', timeout: 60_000 }).toBe(have));
}
async function deliverPart({ ems, also }: World, out: string) {
  await ems.open('Transfers', out); if (!(await ems.buttons()).includes('Validate')) { await ems.press('Check Availability'); await expect.poll(async () => (await ems.open('Transfers', out), await ems.buttons()), { timeout: 60_000 }).toContain('Validate'); }
  await ems.press('Validate');
  await also('the question about the backorder shows on the open record', () => expect.poll(() => ems.buttons(), { timeout: 30_000 }).toContain('Create Backorder'));
  await expect.poll(async () => (await ems.open('Transfers', out), await ems.buttons()), { message: 'the backorder question, on the record opened anew', timeout: 90_000, intervals: [3000] }).toEqual(expect.arrayContaining(['Create Backorder', 'No Backorder']));
  await ems.press('Create Backorder'); await ems.expectSaved('Transfers', out, { Status: 'Done' }, 90_000);
}
async function receive({ ems }: World, item: string, qty: number) {
  await ems.openNew('Transfers'); await ems.fill({ 'Operation Type': RECEIPTS }); const r = await ems.submit(); await ems.open('Transfers', r);
  await ems.addRow('Operations', { Product: item, Demand: qty }); await ems.open('Transfers', r); await ems.press('Mark as To Do'); await ems.expectSaved('Transfers', r, { Status: 'Ready' }, 90_000);
  await ems.press('Validate'); await ems.expectSaved('Transfers', r, { Status: 'Done' }, 90_000);
}
async function balanced(w: World, id: string, total: number) {
  await expect.poll(async () => { const j = await w.stored.related('Invoices', id, 'Items', ['Debit', 'Credit']); return ['Debit', 'Credit'].map(k => Math.round(j.reduce((s, r) => s + num(r[k]), 0) * 100) / 100); }, { message: 'debit and credit of the entry', timeout: 60_000 }).toEqual([total, total]);
}

flow('CROSS-01', async (w, info) => {
  info.setTimeout(LONG); const { ems, stored, seen, name, as, also } = w;
  const buyer = await contact(w, 'buyer'), desk = await goods(w, 'desk', { 'Sales Price': 500, 'Invoicing Policy': 'Delivered quantities' }); await stockIn(w, desk.name, 5);
  const title = name('desks for the office'); let lead = '', order = '';
  await as(SP, async () => {
    lead = await ems.create('Leads', { Opportunity: title, Contact: buyer, 'Expected Revenue': 1000 });
    await ems.expectSaved('Leads', lead, { Contact: buyer, Stage: 'New' });
    await ems.press('New Quotation');
    order = (await seen.untilRelated('Leads', lead, 'Orders', 1))[0].rowId;
    await ems.expectSaved('Orders', order, { Status: 'Quotation', Customer: buyer });
    await seen.until('Orders', order, { Opportunity: new RegExp(title) });
    if (!(await ems.value('Warehouse'))) await ems.fill({ Warehouse: WH });
    await ems.tab('Order Lines'); await ems.addRow('Order Lines', { Product: desk.name, Quantity: 2 }); await ems.save();
    await ems.expectSaved('Orders', order, { 'Untaxed Amount': 1000, Total: 1100 });
    await confirmOrder(w, order);
    await ems.expectSaved('Orders', order, { 'Invoice Status': 'Nothing to Invoice', 'Delivery Status': 'Not Delivered' });
    await ems.open('Leads', lead); await ems.press('Won'); await ems.expectSaved('Leads', lead, { Stage: 'Won' });
  });
  const out = await deliveryOf(w, order); await stored.until('Transfers', out, { Status: 'Ready' });
  await as(IU, () => validate(w, out));
  await onHand(w, desk.variant, 3); await line(w, order, '2/2/0');
  await stored.until('Orders', order, { 'Delivery Status': 'Fully Delivered', 'Invoice Status': 'To Invoice' });
  let inv = '';
  await as(INV, async () => { [inv] = await invoiceOrder(w, order); await post(w, inv, 1100); await pay(w, inv); });
  await stored.until('Orders', order, { 'Invoice Status': 'Fully Invoiced' }); await line(w, order, '2/2/2');
  await stored.until('Invoices', inv, { Type: 'Customer Invoice', 'Untaxed Amount': 1000, Tax: 100, Total: 1100, 'Payment Status': 'Paid', 'Amount Due': 0 });
  await balanced(w, inv, 1100); await stored.until('Leads', lead, { Status: 'Won' });
  await also('the lead shows the order amount without tax', () => stored.until('Leads', lead, { 'Sum of Orders': 1000 }, 30_000));
});

flow('CROSS-02', async (w, info) => {
  info.setTimeout(LONG); const { ems, stored, as, also } = w;
  const buyer = await contact(w, 'buyer'), stool = await goods(w, 'stool', { 'Sales Price': 120, 'Invoicing Policy': 'Delivered quantities' }); await stockIn(w, stool.name, 6);
  let order = '';
  await as(SM, async () => { order = await quotation(w, buyer, stool.name, 10); await ems.expectSaved('Orders', order, { Total: 1320 }); await confirmOrder(w, order); });
  const out = await deliveryOf(w, order);
  await partDelivery(w, out, 6, also);
  await as(IU, () => deliverPart(w, out));
  const back = (await stored.untilRelated('Transfers', out, 'Backorders', 1))[0].rowId;
  await expect.poll(async () => (await stored.related('Transfers', back, 'Operations', ['Demand'])).map(m => num(m.Demand)).join(), { timeout: 60_000 }).toBe('4');
  await line(w, order, '10/6/0'); await stored.until('Orders', order, { 'Delivery Status': 'Partially Delivered', 'Invoice Status': 'To Invoice' }); await onHand(w, stool.variant, 0);
  let first = '';
  await as(INV, async () => { [first] = await invoiceOrder(w, order); await ems.expectSaved('Invoices', first, { 'Untaxed Amount': 720, Tax: 72, Total: 792 }, 90_000); await post(w, first, 792); });
  await line(w, order, '10/6/6');
  await as(IU, async () => { await receive(w, stool.name, 4); await ems.expectSaved('Transfers', back, { Status: 'Ready' }, 90_000); await validate(w, back); });
  await line(w, order, '10/10/6'); await onHand(w, stool.variant, 0);
  await as(INV, async () => {
    const ids = await invoiceOrder(w, order, 2); const second = ids.find(x => x !== first)!;
    await ems.expectSaved('Invoices', second, { 'Untaxed Amount': 480, Tax: 48, Total: 528 }, 90_000); await post(w, second, 528);
  });
  await line(w, order, '10/10/10'); await stored.until('Orders', order, { 'Delivery Status': 'Fully Delivered', 'Invoice Status': 'Fully Invoiced' });
});

flow('CROSS-03', async (w, info) => {
  info.setTimeout(LONG); const { ems, stored, seen, day, as, also } = w;
  const vendor = await contact(w, 'vendor'), part = await goods(w, 'bracket', { Cost: 80, 'Purchase Taxes': '10% G' });
  let po = '';
  await as(PU, async () => {
    await ems.openNew('Purchase Orders'); await ems.fill({ Vendor: vendor }); await ems.tab('Order Lines'); await ems.addRow('Order Lines', { Product: part.name, Quantity: 5, 'Unit Price': 80 }); po = await ems.submit();
    await ems.expectSaved('Purchase Orders', po, { 'Untaxed Amount': 400, Total: 440 });
    await ems.press('Confirm Order'); await ems.expectSaved('Purchase Orders', po, { Status: 'Purchase Order' });
  });
  const receipt = (await stored.untilRelated('Purchase Orders', po, 'Receipts', 1, [], 90_000))[0].rowId; await stored.until('Transfers', receipt, { Status: 'Ready' });
  await as(IU, () => validate(w, receipt));
  await onHand(w, part.variant, 5); await stored.until('Purchase Orders', po, { 'Receipt Status': 'Fully Received', 'Billing Status': 'Waiting Bills' });
  let bill = '';
  await as(PU, async () => {
    await ems.open('Purchase Orders', po); await ems.press('Create Bill'); await ems.expectSaved('Purchase Orders', po, { 'Billing Status': 'Fully Billed' }, 120_000);
  });
  bill = (await stored.untilRelated('Purchase Orders', po, 'Bills', 1))[0].rowId;
  await stored.until('Invoices', bill, { Type: 'Vendor Bill', Status: 'Draft', Total: 440 }, 90_000);
  await as(PU, () => also('a Purchase User cannot post or pay the vendor bill', async () => { await ems.open('Invoices', bill, 'Bills'); await ems.expectShown({ 'Customer / Vendor': vendor }); await ems.expectNoButtons('Confirm', 'Pay'); }));
  await stored.until('Invoices', bill, { Status: 'Draft' });
  await as(ACC, async () => {
    await ems.open('Invoices', bill, 'Bills'); await ems.set('Invoice Date', day(0)); await ems.save(); await seen.until('Invoices', bill, { 'Invoice Date': day(0) });
    await post(w, bill, 440); await pay(w, bill);
  });
  await balanced(w, bill, 440);
  expect((await stored.related('Invoices', bill, 'Purchase Orders')).map(r => r.rowId)).toEqual([po]);
  await stored.until('Purchase Orders', po, { 'Billing Status': 'Fully Billed' });
});

flow('CROSS-04', async (w, info) => {
  info.setTimeout(LONG); const { ems, stored, seen, as } = w;
  const buyer = await contact(w, 'buyer'), vendor = await contact(w, 'vendor'), filter = await goods(w, 'filter', { 'Sales Price': 120, Cost: 60, 'Purchase Taxes': '10% G' });
  await ems.create('Vendor Pricelists', { Vendor: vendor, Product: filter.name, Quantity: 1, 'Unit Price': 60 });
  let order = '';
  await as(SM, async () => { order = await quotation(w, buyer, filter.name, 4); await ems.expectSaved('Orders', order, { Total: 528 }); await confirmOrder(w, order); });
  const out = await deliveryOf(w, order); await stored.until('Transfers', out, { Status: /^Waiting/ }, 90_000);
  await as(IA, async () => {
    await ems.openNew('Reordering Rules'); await ems.fill({ Product: filter.name, Warehouse: WH, Location: STOCK, Trigger: 'Manual', Min: 0, Max: 0 }); const rule = await ems.submit();
    await ems.expectSaved('Reordering Rules', rule, { 'To Order': 4 }, 120_000);
    await ems.press('Order'); await seen.until('Reordering Rules', rule, { 'Last Purchase Order': /\S/ }, 120_000);
  });
  const ofVendor = async () => (await stored.find('Purchase Orders', vendor, ['Vendor', 'Status', 'Total'])).filter(p => p.Vendor === vendor);     // the search also finds other runs' vendors
  await expect.poll(async () => (await ofVendor()).map(p => `${p.Status} ${num(p.Total)}`).join(), { message: 'one request for the vendor', timeout: 90_000 }).toBe('RFQ 264');
  const po = (await ofVendor())[0].rowId;
  await as(PU, async () => { await ems.open('Purchase Orders', po); await ems.press('Confirm Order'); await ems.expectSaved('Purchase Orders', po, { Status: 'Purchase Order' }); });
  const receipt = (await stored.untilRelated('Purchase Orders', po, 'Receipts', 1, [], 90_000))[0].rowId;
  await as(IU, async () => { await validate(w, receipt); await ems.expectSaved('Transfers', out, { Status: 'Ready' }, 120_000); await validate(w, out); });
  await onHand(w, filter.variant, 0); await line(w, order, '4/4/0'); await stored.until('Orders', order, { 'Delivery Status': 'Fully Delivered' });
});

flow('CROSS-05', async (w, info) => {
  info.setTimeout(LONG); const { ems, stored, as } = w;
  const buyer = await contact(w, 'buyer'), part = await goods(w, 'board', { Cost: 20 });
  const table = await goods(w, 'table', { 'Sales Price': 480, Routes: 'Replenish on Order (MTO)' });
  await ems.openNew('Bills of Materials'); await ems.fill({ Product: table.name }); await ems.addRow('Components', { Component: part.name, Quantity: 2 }); const bom = await ems.submit();
  await stored.untilRelated('Bills of Materials', bom, 'Components', 1); await stockIn(w, part.name, 6);
  let order = '';
  await as(SM, async () => { order = await quotation(w, buyer, table.name, 3); await ems.expectSaved('Orders', order, { Total: 1584 }); await confirmOrder(w, order); });
  const mo = (await stored.untilRelated('Orders', order, 'Manufacturing Orders', 1, [], 150_000))[0].rowId;
  await stored.until('Manufacturing Orders', mo, { State: 'Confirmed', 'Quantity To Produce': 3, 'MO Readiness': 'Ready' }, 120_000);
  await expect.poll(async () => (await stored.related('Manufacturing Orders', mo, 'Components', ['To Consume'])).map(c => num(c['To Consume'])).join(), { timeout: 60_000 }).toBe('6');
  const out = await deliveryOf(w, order);
  await as('Manufacturing User', async () => { await ems.open('Manufacturing Orders', mo); await ems.press('Produce All'); await ems.expectSaved('Manufacturing Orders', mo, { State: 'Done' }, 150_000); });
  await onHand(w, part.variant, 0); await onHand(w, table.variant, 3); await stored.until('Transfers', out, { Status: 'Ready' }, 90_000);
  await as(IU, () => validate(w, out));
  await onHand(w, table.variant, 0); await line(w, order, '3/3/0'); await stored.until('Orders', order, { 'Delivery Status': 'Fully Delivered' });
});

flow('CROSS-06', async (w, info) => {
  info.setTimeout(LONG); const { ems, stored, seen, as } = w;
  const buyer = await contact(w, 'buyer'), chair = await goods(w, 'chair', { 'Sales Price': 120, 'Invoicing Policy': 'Delivered quantities' }); await stockIn(w, chair.name, 5);
  let order = '', inv = '', back = '', note = '';
  await as(SM, async () => { order = await quotation(w, buyer, chair.name, 5); await ems.expectSaved('Orders', order, { Total: 660 }); await confirmOrder(w, order); });
  const out = await deliveryOf(w, order);
  await as(IU, () => validate(w, out));
  await as(INV, async () => { [inv] = await invoiceOrder(w, order); await post(w, inv, 660); });
  await onHand(w, chair.variant, 0);
  await as(IU, async () => {
    await ems.open('Transfers', out); await ems.press('Create Return');
    back = (await seen.untilRelated('Transfers', out, 'Returns', 1, [], 90_000))[0].rowId;
    await ems.open('Transfers', back); await ems.press('Clear');
    const [move] = await seen.related('Transfers', back, 'Operations');
    await ems.open('Stock Moves', move.rowId, 'By Status'); await ems.set('Demand', 2); await ems.save(); await validate(w, back);
  });
  await onHand(w, chair.variant, 2); await line(w, order, '5/3/5'); await stored.until('Orders', order, { 'Invoice Status': 'To Invoice' });
  await as(INV, async () => {
    note = (await invoiceOrder(w, order, 2)).find(x => x !== inv)!;
    await ems.expectSaved('Invoices', note, { Type: 'Customer Credit Note', 'Untaxed Amount': 240, Tax: 24, Total: 264 }, 90_000); await post(w, note, 264);
    await ems.expectSaved('Invoices', inv, { 'Amount Due': 396 }, 90_000); await pay(w, inv);
  });
  await stored.until('Invoices', note, { 'Amount Due': 0 });
  expect((await stored.related('Invoices', note, 'Reversal of')).map(r => r.rowId), 'the credit note names the invoice').toEqual([inv]);
  await line(w, order, '5/3/3'); await stored.until('Orders', order, { 'Invoice Status': 'Fully Invoiced' });
});

// ── the till (an own screen in a frame) ──
async function till({ ems }: World, terminal: string) {
  await ems.open('POS Terminals', terminal, 'Register');
  await expect.poll(() => ems.page.frames().some(x => /\/freefield/.test(x.url())), { message: 'the till frame', timeout: 60_000 }).toBe(true);
  const f = ems.page.frames().find(x => /\/freefield/.test(x.url()))!; await expect(f.getByTitle('Session'), 'the till has loaded').toBeVisible({ timeout: 90_000 }); return f;
}
flow('CROSS-07', async (w, info) => {
  info.setTimeout(LONG); const { ems, stored, seen, name, as, also } = w;
  const digits = process.env.RUN_ID!.slice(-4) + String(Date.now()).slice(-2), prefix = 'X' + String(Date.now()).slice(-4);
  const shop = name('shop'), terminal = name('till'), cash = name('cash'), category = name('tab'), drawer = name('drawer'), journal = name('cash journal'), walkIn = await contact(w, 'walk-in');
  const acc = async (word: string) => { const hit = (await stored.find('Chart of Accounts', word, ['Display Name', 'Account Name'])).find(x => x['Account Name'] === word); if (!hit) throw new Error(`no account ${word}`); return hit['Display Name']; };
  await ems.create('Chart of Accounts', { Code: `2103${digits}`, 'Account Name': drawer, Type: 'Bank and Cash' });
  await ems.create('Journals', { 'Journal Name': journal, Type: 'Cash', 'Sequence Prefix': prefix, 'Default Account': `2103${digits} ${drawer}`, 'Suspense Account': await acc('Bank Suspense Account'), 'Profit Account': await acc('Cash Difference Gain'), 'Loss Account': await acc('Cash Difference Loss') });
  await ems.create('POS Payment Methods', { 'Method Name': cash, 'Payment Type': 'Cash', Journal: journal, Company: 'NOCOLY SDN. BHD.' });
  await ems.create('POS Categories', { 'Category Name': category });
  const mug = await goods(w, 'mug', { 'Sales Price': 10, 'Available in POS': true, 'Point of Sale Category': category }); await stockIn(w, mug.name, 5);
  const shopId = await ems.create('POS Configs', { 'Point of Sale Name': shop, Company: 'NOCOLY SDN. BHD.', 'Operation Type': 'Shah Alam: Deliveries', 'Sales Journal': 'Sales', 'Closing Journal': 'Point of Sale Closing', 'Default Customer': walkIn,
    'Payment Methods': [cash], 'Restrict Categories': true, 'Available PoS Product Categories': category, 'Price Control': true });   // a field after the categories, so that their choice is taken
  const terminalId = await ems.create('POS Terminals', { 'Terminal Name': terminal, 'POS Configuration': shop });
  let session = '';
  const sessions = () => seen.related('POS Configs', shopId, 'Sessions', ['Status']);
  await as('POS Cashier', async () => {
    await ems.open('POS Configs', shopId); await ems.press('Open Session');
    await expect.poll(async () => session = (await sessions()).find(x => x.Status === 'Opening Control')?.rowId || '', { timeout: 60_000, intervals: [2000] }).not.toBe('');
    await ems.open('Sessions', session); await ems.press('Confirm Opening', { fill: { 'Opening Cash Counted': 100 }, of: 'Sessions' }); await seen.until('Sessions', session, { Status: 'In Progress' }, 90_000);
    const f = await till(w, terminalId);
    await f.getByTitle(mug.name, { exact: true }).click(); await f.getByTitle(mug.name, { exact: true }).click();
    await f.getByRole('button', { name: 'Payment', exact: true }).last().click(); await f.getByRole('button', { name: new RegExp(`${cash}$`) }).last().click();
    for (const ch of '30') await f.getByRole('button', { name: ch, exact: true }).click();
    await f.getByRole('button', { name: 'Validate', exact: true }).last().click(); await expect(f.getByRole('button', { name: 'New Order', exact: true }).last(), 'the receipt').toBeVisible({ timeout: 90_000 });
    await expect.poll(async () => (await seen.related('Sessions', session, 'POS Orders', ['Status', 'Total'])).map(o => `${o.Status} ${num(o.Total)}`).join(), { timeout: 90_000 }).toBe('Paid 22');
    await seen.until('Sessions', session, { 'Expected Cash in Drawer': 122 }, 90_000);
    await ems.open('Sessions', session); await ems.press('Close & Reconcile', { fill: { 'Closing Cash Counted': 122 }, of: 'Sessions' });
    await seen.until('Sessions', session, { Status: 'Closed & Posted' }, 120_000);
  });
  await stored.until('Sessions', session, { 'Closing Difference': v => num(v) === 0 });
  await also('stock of the sold product goes down by 2', () => onHand(w, mug.variant, 3));
  let entries: Record<string, string>[] = [];
  await expect.poll(async () => (entries = await stored.related('Sessions', session, 'Journal Entries', ['Type', 'Status', 'Total', 'Payment Status'])).filter(e => e.Type === 'Customer Invoice').map(e => `${e.Status} ${num(e.Total)} ${e['Payment Status']}`).join(), { message: 'the closing invoice', timeout: 120_000 }).toBe('Posted 22 Paid');
  const inv = (entries.find(e => e.Type === 'Customer Invoice') as any).rowId as string;
  await as(ACC, async () => { await ems.open('Invoices', inv); await ems.expectShown({ Status: 'Posted', Total: 22, 'Payment Status': 'Paid', 'Customer / Vendor': walkIn }); });
  await balanced(w, inv, 22);
});

flow('CROSS-08', async (w, info) => {
  info.setTimeout(LONG); const { ems, stored, name, as } = w;
  const buyer = await contact(w, 'buyer'), who = name('consultant'), e = await ems.create('Employees', { 'Employee Name': who, 'Hourly Cost': 40 }); await stored.until('Employees', e, { 'Employee Name': who });
  const hour = await product(w, 'consulting hour', { 'Product Type': 'Service', 'Sales Price': 150, 'Sales Taxes': '8% S', 'Invoicing Policy': 'Delivered quantities', 'Create on Order': 'Project & Task', 'Track Service': 'From timesheets' });
  let order = '';
  await as(SM, async () => { order = await quotation(w, buyer, hour.name, 10); await ems.expectSaved('Orders', order, { Total: 1620 }); await confirmOrder(w, order); });
  const [project] = await stored.untilRelated('Orders', order, 'Projects', 1, ['Name'], 150_000), [task] = await stored.untilRelated('Orders', order, 'Tasks', 1, ['Title'], 150_000);
  let hours = '';
  await as('Timesheets - All Timesheets', async () => {
    await ems.openNew('Analytic Lines', 'Timesheets'); await ems.fill({ Project: project.Name, Task: task.Title, Employee: who, Description: name('interviews'), Quantity: 4 }); hours = await ems.submit();
  });
  await stored.until('Analytic Lines', hours, { Quantity: 4, 'Billable Type': 'Timesheets (Time & Materials)', 'Sales Order Item': /\S/ }, 90_000);
  await line(w, order, '10/4/0'); await stored.until('Orders', order, { 'Invoice Status': 'To Invoice', 'Hours Recorded': 4 });
  let inv = '';
  await as(INV, async () => { [inv] = await invoiceOrder(w, order); await ems.expectSaved('Invoices', inv, { 'Untaxed Amount': 600, Tax: 48, Total: 648 }, 90_000); await post(w, inv, 648); await pay(w, inv); });
  await line(w, order, '10/4/4'); await stored.until('Analytic Lines', hours, { 'Billed On': /\S/ }, 90_000);
});

flow('CROSS-09', async (w, info) => {
  info.setTimeout(LONG); const { ems, stored, name, as, also } = w;
  const me = (await stored.find('Employees', 'TEST Expense 37 - Mona', ['Related User'])).find(r => r['Related User'])?.['Related User']; expect(me, 'an employee of the signed-in user').toBeTruthy();
  const who = name('claimant'), e = await ems.create('Employees', { 'Employee Name': who, 'Expense Approver': me! }); await stored.until('Employees', e, { 'Employee Name': who, 'Work Contact': /\S/ } as any, 90_000);
  let claim = '';
  await as('Employee', async () => {
    claim = await ems.create('Expenses', { Description: name('lunch'), Category: 'Meals', Employee: who, Quantity: 2, 'Unit Price': 54 });
    await ems.expectSaved('Expenses', claim, { Status: 'Draft', Total: 108 }, 90_000);
    await ems.press('Submit'); await ems.expectSaved('Expenses', claim, { Status: 'Submitted' }, 90_000);
  });
  await as('Expenses - All Approver', async () => { await ems.open('Expenses', claim); await ems.press('Approve'); await ems.expectSaved('Expenses', claim, { Status: 'Approved' }, 90_000); await also('the approver who is no accountant cannot post it', () => ems.expectNoButtons('Post Journal Entries')); });
  let bill = '';
  await as(ACC, async () => {
    await ems.open('Expenses', claim); await ems.press('Post Journal Entries'); await ems.expectSaved('Expenses', claim, { Status: 'Posted', 'Journal Entry': /\S/ }, 120_000);
  });
  bill = (await stored.untilRelated('Expenses', claim, 'Journal Entry', 1))[0].rowId;
  await stored.until('Invoices', bill, { Type: 'Purchase Receipt', Status: 'Posted', Total: 108 }, 90_000); await balanced(w, bill, 108);
  await as(ACC, () => pay(w, bill));
  await stored.until('Expenses', claim, { Status: 'Paid', 'Amount Due': v => num(v) === 0 }, 150_000);
});

flow('CROSS-10', async (w, info) => {
  info.setTimeout(LONG); const { ems, stored, name, as } = w;
  const buyer = await contact(w, 'customer'), machine = await goods(w, 'espresso machine', { 'Sales Price': 2500 }), pump = await goods(w, 'pump', { 'Sales Price': 120 });
  const labour = await product(w, 'repair labour', { 'Product Type': 'Service', 'Sales Price': 80, 'Sales Taxes': '8% S' }); await stockIn(w, pump.name, 5);
  let repair = '';
  await as(IU, async () => {
    await ems.openNew('Repair Orders'); await ems.fill({ Customer: buyer, 'Product to Repair': machine.name, 'Repair Description': name('leaks') });
    await ems.tab('Parts'); await ems.addRow('Parts', { Product: pump.name, Demand: 1 }); await ems.tab('Services'); await ems.addRow('Services', { Service: labour.name, Quantity: 1 });
    repair = await ems.submit();
    await ems.expectSaved('Repair Orders', repair, { Status: 'New' });
    await ems.press('Confirm Repair'); await ems.expectSaved('Repair Orders', repair, { Status: 'Confirmed', 'Parts Transfer': /\S/ }, 90_000);
    await ems.press('Start Repair'); await ems.expectSaved('Repair Orders', repair, { Status: 'Under Repair' });
    await ems.press('End Repair'); await ems.expectSaved('Repair Orders', repair, { Status: 'Repaired' }, 120_000);
    await ems.press('Create Invoice');
  });
  await onHand(w, pump.variant, 4);
  const inv = (await stored.untilRelated('Repair Orders', repair, 'Invoices', 1, [], 120_000))[0].rowId;
  await stored.until('Invoices', inv, { Type: 'Customer Invoice', Status: 'Draft', 'Customer / Vendor': buyer, 'Untaxed Amount': 200, Tax: 18.4, Total: 218.4 }, 90_000);
  await as(INV, async () => { await post(w, inv, 218.4); await pay(w, inv); });
  await balanced(w, inv, 218.4);
});

flow('CROSS-11', async (w, info) => {
  info.setTimeout(LONG); const { ems, stored, as, also } = w;
  const buyer = await contact(w, 'buyer'), desk = await goods(w, 'desk', { 'Sales Price': 500 }); await stockIn(w, desk.name, 2);
  let order = '';
  await as(SM, async () => { order = await quotation(w, buyer, desk.name, 5); await ems.expectSaved('Orders', order, { Total: 2750 }); await confirmOrder(w, order); });
  const out = await deliveryOf(w, order);
  await partDelivery(w, out, 2, also);
  await as(IU, () => deliverPart(w, out));
  const back = (await stored.untilRelated('Transfers', out, 'Backorders', 1))[0].rowId;
  await as(IU, async () => { await receive(w, desk.name, 3); await ems.expectSaved('Transfers', back, { Status: 'Ready' }, 90_000); });
  await expect.poll(reserved(w, desk.name), { message: 'reserved for the backorder', timeout: 90_000 }).toBe(3);
  await as(SM, async () => { await ems.open('Orders', order); await ems.press('Cancel'); await ems.expectSaved('Orders', order, { Status: 'Cancelled' }, 90_000); });
  await stored.until('Transfers', back, { Status: 'Cancelled' }, 90_000); await stored.until('Transfers', out, { Status: 'Done' });
  await onHand(w, desk.variant, 3); await expect.poll(reserved(w, desk.name), { message: 'nothing reserved', timeout: 90_000 }).toBe(0);
  await line(w, order, '5/2/0');
});

flow('CROSS-12', async (w, info) => {
  info.setTimeout(LONG); const { ems, stored, as, also } = w;
  const buyer = await contact(w, 'buyer'), lamp = await goods(w, 'lamp', { 'Sales Price': 50 }); await stockIn(w, lamp.name, 2);
  const order = await quotation(w, buyer, lamp.name, 1); await stored.until('Orders', order, { Total: 55 }); await confirmOrder(w, order);
  const out = await deliveryOf(w, order); await stored.until('Transfers', out, { Status: 'Ready' });
  await as(SP, () => also('the salesperson cannot do the warehouse step', async () => { await ems.open('Transfers', out, 'Deliveries'); await ems.expectShown({ Status: 'Ready' }); await ems.expectNoButtons('Validate', 'Cancel Transfer', 'Unreserve', 'Mark as To Do'); }));
  await as(IU, async () => {
    await also('the warehouse cannot cancel or invoice the order', async () => { await ems.open('Orders', order); await ems.expectShown({ Status: 'Sales Order' }); await ems.expectNoButtons('Cancel', 'Create Invoice', 'Down Payment'); });
    await also('the warehouse has no access to invoices', () => ems.expectNoAccess('Invoices'));
  });
  let inv = '';
  await as(INV, async () => {
    await also('Invoicing cannot validate the delivery', async () => { await ems.open('Transfers', out); await ems.expectNoButtons('Validate', 'Cancel Transfer'); });
    [inv] = await invoiceOrder(w, order);
  });
  await stored.until('Invoices', inv, { Status: 'Draft', Total: 55 }, 90_000);
  await as(SP, () => also('the salesperson cannot post or pay the invoice', async () => { await ems.open('Invoices', inv, 'My Invoices'); await ems.expectShown({ 'Customer / Vendor': buyer }); await ems.expectNoButtons('Confirm', 'Pay', 'Cancel'); }));
  await stored.until('Invoices', inv, { Status: 'Draft' }); await stored.until('Transfers', out, { Status: 'Ready' });
});
