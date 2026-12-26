const C = T.from('E2E-MASTER-01').names, V = T.from('E2E-MASTER-02').names, N = S.names;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const born = async (ws, id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related(ws, id, table, []).catch(() => [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lineCol = async (ws, id, table, lws, cols) => { const out = []; for (const l of await api.related(ws, id, table, [])) out.push(await api.get(lws, l._rowid, cols)); return out; };
const re = x => new RegExp(x + '$');
await T.step(7, async c => {
  if (!S.po) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': V.ven, 'Vendor Reference': N.ref}); await sleep(2500);
    await ems.addRow('Order Lines', {'Product': N.candle, 'Quantity': 2, 'Unit': N.box}); await ems.addRow('Order Lines', {'Product': N.candle, 'Quantity': 1, 'Unit': N.carton}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  await c.until('Purchase Orders', T.need('po'), {'Total': 216}, 90);
  // the product's warning stands in the table Products with a Purchase Warning, the field Purchase Warning holds the vendor's
  await ems.open('Purchase Orders', S.po); await sleep(3000); c.ok('the order shows the warning whole boxes only', /whole boxes only/.test(await page.locator('body').innerText()), 'not on the order');
  await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Unit': N.box, 'Unit Price': 18}, {'Unit': N.carton, 'Unit Price': 180}], {secs: 30});
  const s = (await lineCol('Purchase Orders', S.po, 'Order Lines', 'Purchase Order Lines', ['Subtotal'])).map(x => Number(String(x.Subtotal).replace(/,/g, ''))).sort((a, b) => a - b); c.eq('subtotals', s.join(), '36,180');
  if (/^RFQ/.test((await api.get('Purchase Orders', S.po, ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); await press(c, 'Confirm Order'); }
  S.receipt = S.receipt || await born('Purchase Orders', S.po, 'Receipts'); await c.until('Transfers', T.need('receipt'), {'Status': /Ready|Done/}, 90);
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status === 'Ready') { await ems.open('Transfers', S.receipt); await press(c, 'Validate'); }
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 90); if (!S.so) await c.until('Products', S.candle, {'On Hand': 144, 'Forecasted': 144, 'Total Value': 216}, 90);
}, {limit: 240});
await T.step(8, async c => {
  if (!S.so) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': C.co, 'Customer Reference': N.ref}); await sleep(2500);
    await ems.addRow('Order Lines', {'Product': N.candle, 'Quantity': 1, 'Unit': N.box}); await ems.addRow('Order Lines', {'Product': N.candle, 'Quantity': 5}); const r = await ems.submit(); c.saved('quotation', r); S.so = r.rowId; }
  await c.until('Orders', T.need('so'), {'Total': 68, 'Sales Warning': /./}, 90);
  await c.lines('Orders', S.so, 'Order Lines', [{'Quantity': 1, 'Unit Price': 48}, {'Quantity': 5, 'Unit Price': 4}], {secs: 30});
  const o = await api.get('Orders', S.so, ['Sales Warning', 'Products with a Sales Warning']); await ems.open('Orders', S.so); const t = await page.locator('body').innerText(); c.ok('quotation shows the warning keep away from heat', /keep away from heat/.test(t), JSON.stringify(o).slice(0, 250)); await ems.shot('warning');
  if ((await api.get('Orders', S.so, ['Status'])).Status === 'Quotation') await press(c, 'Confirm');
  await c.until('Orders', S.so, {'Status': 'Sales Order'}, 75); await c.until('Products', S.candle, {'Forecasted': 127, 'On Hand': 144}, 90);
  S.delivery = S.delivery || await born('Orders', S.so, 'Deliveries'); await c.until('Transfers', T.need('delivery'), {'Status': /Ready|Done/}, 90);
  if ((await api.get('Transfers', S.delivery, ['Status'])).Status === 'Ready') { await ems.open('Transfers', S.delivery); await press(c, 'Validate'); }
  await c.until('Products', S.candle, {'On Hand': 127, 'Sold': 17, 'Total Value': 190.5}, 90);
  await c.lines('Orders', S.so, 'Order Lines', [{'Quantity': 1, 'Quantity Delivered': 1}, {'Quantity': 5, 'Quantity Delivered': 5}], {secs: 45});
}, {limit: 240});
await T.step(9, async c => {
  if (!S.invoice) { await ems.open('Orders', T.need('so')); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.invoice = await born('Orders', S.so, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Total': 68}, 90);
  if ((await api.get('Invoices', S.invoice, ['Status'])).Status === 'Draft') {
    for (const [unit, price] of [[N.box, 48], ['Units', 4]]) { await sleep(7000); await ems.open('Invoices', S.invoice); await ems.tab('Invoice Lines'); let n = 0; for (let i = 0; i < 15 && !n; i++) { n = (await ems.rows('Lines')).findIndex(r => Number(r.Quantity) === 5) + 1; if (!n) await sleep(1000); }
      await ems.editRow('Lines', n, {'Unit': unit}); await sleep(3000); c.saved('unit ' + unit, await ems.save()); await c.lines('Invoices', S.invoice, 'Lines', [{'Quantity': 1, 'Unit Price': 48}, {'Quantity': 5, 'Unit Price': price}], {secs: 45}); }
    await sleep(7000); await ems.open('Invoices', S.invoice); await press(c, 'Confirm'); }
  await c.until('Invoices', S.invoice, {'Status': 'Posted', 'Total': 68}, 90);
}, {limit: 240});
await T.step(10, async c => {
  const UV = 'Units & Packagings', Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
  const offered = async () => { await ems.startNew('Products', 'Products'); await ems.fill({'Unit': 'Units'}); await ems.tab('Sales'); const o = await Till.offers('Packagings', N.carton); await ems.cancelNew(); return o.some(x => String(x).includes(N.carton)); };
  const inView = async v => { await ems.list(UV, v); return JSON.stringify(await ems.listRows(N.carton)).includes(N.carton); };
  if (!S.archived) { await ems.open(UV, T.need('carton')); const p = await ems.press('Archive'); c.saved('archived', p); c.ok('asks before archiving', /Are you sure that you want to archive this record\?/.test(JSON.stringify(p)), JSON.stringify(p).slice(0, 250)); S.archived = true; await sleep(6000); }
  if (!S.back) {
    c.ok('in the view Archived', await inView('Archived'), 'not there'); c.ok('not offered while archived', !(await offered()), 'offered');
    await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Unit': N.box, 'Quantity': 2}, {'Unit': N.carton, 'Quantity': 1}], {secs: 20});
    await ems.open(UV, S.carton, 'Archived'); await press(c, 'Unarchive'); S.back = true; await sleep(6000); }
  c.ok('offered again', await offered(), 'not offered');
}, {limit: 240});
