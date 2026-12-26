// ═══ part 1
const B = T.from('E2E-SALES-01'), N = B.names, today = T.day(0); const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const names = async () => (await ems.buttons()).map(x => x.name);
const born = async (ws, id, table, had = []) => { for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(2000)) { const x = (await api.related(ws, id, table, [])).find(r => !had.includes(r._rowid)); if (x) return x._rowid; } };
const press = async (c, ws, id, name, opt) => { await ems.open(ws, id); const p = await ems.press(name, opt); c.saved(name, p); return p; };
const status = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const sell = async (c, k, product, qty, total) => {      // order, confirmed, delivered, invoiced and posted: S[k], S[k+'d'], S[k+'i']
  if (!S[k]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name(k)}); await ems.addRow('Order Lines', {'Product': product, 'Quantity': qty}); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; }
  await c.until('Orders', S[k], {'Total': total}, 60); if (await status('Orders', S[k]) === 'Quotation') await press(c, 'Orders', S[k], 'Confirm'); await c.until('Orders', S[k], {'Status': 'Sales Order'}, 90);
  S[k + 'd'] = S[k + 'd'] || await born('Orders', S[k], 'Deliveries'); await c.until('Transfers', T.need(k + 'd'), {'Status': /Ready|Done/}, 90);
  if (await status('Transfers', S[k + 'd']) !== 'Done') await press(c, 'Transfers', S[k + 'd'], 'Validate'); await c.until('Transfers', S[k + 'd'], {'Status': 'Done'}, 90); await c.until('Orders', S[k], {'Delivery Status': 'Fully Delivered'}, 90);
  if (!S[k + 'i']) { await sleep(6000); await press(c, 'Orders', S[k], 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S[k + 'i'] = await born('Orders', S[k], 'Invoices'); }
  await c.until('Invoices', T.need(k + 'i'), {'Status': /Draft|Posted/, 'Total': total}, 90); if (await status('Invoices', S[k + 'i']) === 'Draft') await press(c, 'Invoices', S[k + 'i'], 'Confirm'); await c.until('Invoices', S[k + 'i'], {'Status': 'Posted'}, 90);
};
const giveBack = async (c, delivery, key, qty) => {
  if (!S[key]) { await press(c, 'Transfers', delivery, 'Create Return'); S[key] = await born('Transfers', delivery, 'Returns'); }
  if (await status('Transfers', T.need(key)) !== 'Done') { await sleep(8000); await ems.open('Transfers', S[key]); await ems.tab('Operations'); await ems.editRow('Operations', 1, {'Demand': qty}); await c.lines('Transfers', S[key], 'Operations', [{'Demand': qty}], {secs: 30});
    await ems.open('Transfers', S[key]); if ((await names()).includes('Mark as To Do')) { c.saved('Mark as To Do', await ems.press('Mark as To Do')); await c.until('Transfers', S[key], {'Status': 'Ready'}, 90); }
    await sleep(6000); await press(c, 'Transfers', S[key], 'Validate'); }
  await c.until('Transfers', S[key], {'Status': 'Done', 'Destination Location': /WH\/Stock/, 'Source Location': /Customers/}, 90);
};
await T.step(1, async c => {
  S.inv0 = S.inv0 ?? num((await api.get('Contacts', B.buyer, ['Total Invoiced']))['Total Invoiced']);
  await sell(c, 'a', N.chair, 5, 660);
  await c.until('Invoices', S.ai, {'Untaxed Amount': 600, 'Tax': 60, 'Total': 660}, 30); await c.until('Orders', S.a, {'Delivery Status': 'Fully Delivered', 'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 300});
await T.step(2, async c => {
  S.hand0 = S.hand0 ?? num((await api.get('Products', B.chair, ['On Hand']))['On Hand']);
  await giveBack(c, T.need('ad'), 'ret', 2); await c.until('Transfers', S.ret, {'Return Of': /WH\/OUT|OUT/}, 20);
  await c.until('Products', B.chair, {'On Hand': S.hand0 + 2}, 90);
  const line = (await api.related('Orders', S.a, 'Order Lines', []))[0]._rowid; await c.until('Order Lines', line, {'Quantity Delivered': 3, 'Quantity To Invoice': -2}, 90); await c.until('Orders', S.a, {'Invoice Status': 'To Invoice'}, 90);
}, {limit: 300});
await T.step(3, async c => {
  if (!S.cn) { await press(c, 'Orders', S.a, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.cn = await born('Orders', S.a, 'Invoices', [S.ai]); }
  const no = await status('Invoices', S.ai, 'Number');
  await c.until('Invoices', T.need('cn'), {'Type': 'Customer Credit Note', 'Status': /Draft|Posted/, 'Untaxed Amount': 240, 'Tax': 24, 'Total': 264, 'Reversal of': new RegExp(no.replace(/\//g, '\\/'))}, 90);
  await c.lines('Invoices', S.cn, 'Lines', [{'Product': N.chair, 'Quantity': 2, 'Unit Price': 120}], {secs: 30});
}, {limit: 240});
await T.step(4, async c => {
  if (await status('Invoices', S.cn) === 'Draft') await press(c, 'Invoices', T.need('cn'), 'Confirm');
  await c.until('Invoices', S.cn, {'Status': 'Posted', 'Amount Due': 0}, 90); await c.until('Invoices', S.ai, {'Amount Due': 396}, 90); await c.until('Orders', S.a, {'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 240});
await T.step(5, async c => {
  await ems.open('Invoices', S.ai); await ems.press('Pay', {confirm: false}); c.eq('amount proposed', await ems.value('Payment Amount'), 396);
  await ems.fill({'Payment Method': 'Manual Payment (Bank)', 'Payment Date': today}); c.saved('Pay', await ems.submit()); await c.until('Invoices', S.ai, {'Payment Status': 'Paid', 'Amount Due': 0}, 120);
}, {limit: 240});

// ═══ part 2
const B = T.from('E2E-SALES-01'), N = B.names, today = T.day(0); const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const names = async () => (await ems.buttons()).map(x => x.name);
const born = async (ws, id, table, had = []) => { for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(2000)) { const x = (await api.related(ws, id, table, [])).find(r => !had.includes(r._rowid)); if (x) return x._rowid; } };
const press = async (c, ws, id, name, opt) => { await ems.open(ws, id); const p = await ems.press(name, opt); c.saved(name, p); return p; };
const status = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const lineOf = async o => (await api.related('Orders', o, 'Order Lines', []))[0]._rowid;
const order = async (c, k, qty, total) => {      // confirmed and delivered desks
  if (!S[k]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name(k)}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': qty}); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; }
  await c.until('Orders', S[k], {'Total': total}, 60); if (await status('Orders', S[k]) === 'Quotation') await press(c, 'Orders', S[k], 'Confirm'); await c.until('Orders', S[k], {'Status': 'Sales Order'}, 90);
  S[k + 'd'] = S[k + 'd'] || await born('Orders', S[k], 'Deliveries'); await c.until('Transfers', T.need(k + 'd'), {'Status': /Ready|Done/}, 90);
  if (await status('Transfers', S[k + 'd']) !== 'Done') await press(c, 'Transfers', S[k + 'd'], 'Validate'); await c.until('Transfers', S[k + 'd'], {'Status': 'Done'}, 90); await c.until('Orders', S[k], {'Delivery Status': 'Fully Delivered'}, 90);
};
const giveBack = async (c, delivery, key, qty) => {
  if (!S[key]) { await press(c, 'Transfers', delivery, 'Create Return'); S[key] = await born('Transfers', delivery, 'Returns'); }
  if (await status('Transfers', T.need(key)) !== 'Done') { await sleep(8000); await ems.open('Transfers', S[key]); await ems.tab('Operations'); await ems.editRow('Operations', 1, {'Demand': qty}); await c.lines('Transfers', S[key], 'Operations', [{'Demand': qty}], {secs: 30});
    await ems.open('Transfers', S[key]); if ((await names()).includes('Mark as To Do')) { c.saved('Mark as To Do', await ems.press('Mark as To Do')); await c.until('Transfers', S[key], {'Status': 'Ready'}, 90); }
    await sleep(6000); await press(c, 'Transfers', S[key], 'Validate'); }
  await c.until('Transfers', S[key], {'Status': 'Done'}, 90);
};
await T.step(6, async c => {
  await order(c, 'b', 3, 1650);
  if (!S.bi) { await sleep(6000); await press(c, 'Orders', S.b, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.bi = await born('Orders', S.b, 'Invoices'); }
  await c.until('Invoices', T.need('bi'), {'Total': 1650}, 90); if (await status('Invoices', S.bi) === 'Draft') await press(c, 'Invoices', S.bi, 'Confirm'); await c.until('Invoices', S.bi, {'Status': 'Posted'}, 90);
  if (await status('Invoices', S.bi, 'Payment Status') !== 'Paid') await press(c, 'Invoices', S.bi, 'Pay', {fill: {'Payment Method': 'Manual Payment (Bank)', 'Payment Date': today}}); await c.until('Invoices', S.bi, {'Payment Status': 'Paid', 'Amount Due': 0}, 120);
  await giveBack(c, S.bd, 'bret', 1); S.bl = await lineOf(S.b); await c.until('Order Lines', S.bl, {'Quantity Delivered': 2}, 90); await sleep(5000); await c.until('Orders', S.b, {'Invoice Status': 'Fully Invoiced'}, 30);
}, {limit: 420});
await T.step(7, async c => {
  if (!S.bcn) { await press(c, 'Invoices', S.bi, 'Credit Note', {fill: {'Reason displayed on Credit Note': 'damaged desk', 'Reversal date': today}}); S.bcn = await born('Invoices', S.bi, 'Credit Notes'); }
  await c.until('Invoices', T.need('bcn'), {'Type': 'Customer Credit Note', 'Status': /Draft|Posted/}, 90);
  if (await status('Invoices', S.bcn) === 'Draft') { await sleep(6000); await ems.open('Invoices', S.bcn); await ems.editRow('Lines', 1, {'Quantity': 1}); c.saved('quantity 1', await ems.save()); await c.until('Invoices', S.bcn, {'Total': 550}, 60); await press(c, 'Invoices', S.bcn, 'Confirm'); }
  await c.until('Invoices', S.bcn, {'Status': 'Posted', 'Untaxed Amount': 500, 'Tax': 50, 'Total': 550}, 90);
  await ems.open('Invoices', S.bcn); const text = await page.locator('.hap-modal:visible, .workSheetRecordInfo:visible').last().innerText(); const stored = JSON.stringify(await api.get('Invoices', S.bcn, ['Customer Reference', 'Payment Reference', 'Source Document', 'Reversal of']));
  c.ok('the credit note names the reason', /damaged desk/i.test(text + stored), stored.slice(0, 200));
  await c.until('Order Lines', S.bl, {'Quantity Invoiced': 2}, 90); await c.until('Orders', S.b, {'Invoice Status': 'To Invoice'}, 90); c.eq('to invoice', (await api.get('Order Lines', S.bl, ['Quantity To Invoice']))['Quantity To Invoice'], 1);
}, {limit: 300});
await T.step(8, async c => {
  await ems.open('Orders', S.b); await ems.editRow('Order Lines', 1, {'Quantity': 2}); c.saved('desks 2', await ems.save());
  await c.until('Orders', S.b, {'Invoice Status': 'Fully Invoiced', 'Delivery Status': 'Fully Delivered'}, 90); await sleep(8000);
  c.eq('transfers of the order (delivery and return)', (await api.related('Orders', S.b, 'Deliveries', ['Status'])).filter(x => !/Done|Cancelled/.test(x.Status)).length, 0);
}, {limit: 240});
await T.step(9, async c => {
  if (await status('Invoices', S.bcn, 'Payment Status') !== 'Paid') await press(c, 'Invoices', T.need('bcn'), 'Pay', {fill: {'Payment Method': 'Manual Payment (Bank)', 'Payment Date': today}});
  await c.until('Invoices', S.bcn, {'Payment Status': 'Paid', 'Amount Due': 0}, 120); const p = await born('Invoices', S.bcn, 'Payments'); await c.until('Payments', p, {'Payment Type': 'Send', 'Amount': 550}, 60);
}, {limit: 300});
await T.step(10, async c => {
  await order(c, 'e', 1, 550); await giveBack(c, S.ed, 'eret', 1); const l = await lineOf(S.e); await c.until('Order Lines', l, {'Quantity Delivered': 0}, 90);
  await c.until('Orders', S.e, {'Delivery Status': 'Nothing to Deliver'}, 60);
  c.eq('open transfers', (await api.related('Orders', S.e, 'Deliveries', ['Status'])).filter(x => !/Done|Cancelled/.test(x.Status)).length, 0);
}, {limit: 420});
await T.step(11, async c => {
  await c.until('Contacts', B.buyer, {'Total Invoiced': S.inv0 + 1496}, 60);
}, {limit: 200});
