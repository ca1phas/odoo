// ═══ part 1
const B = T.from('E2E-SALES-01'), N = B.names; S.names = S.names || {list: T.name('Singapore prices')}; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, today = T.day(0);
const rates = async () => (await api.find('Currency Rates', 'SGD', ['Date', 'MYR per Unit', 'Currency'], {pageSize: 200})).filter(r => /SGD/.test(String(r.Currency)) && String(r.Date).slice(0, 10) <= today).sort((a, b) => String(b.Date).localeCompare(String(a.Date)));
const rateOn = async d => num((await rates()).find(r => String(r.Date).slice(0, 10) <= d)['MYR per Unit']);
await T.step(1, async c => {
  if (!S.list) { await ems.startNew('Pricelists', 'Pricelists'); await ems.fill({'Pricelist Name': S.names.list, 'Currency': 'SGD'}); await ems.addRow('Rules', {'Apply': 'Fixed Price', 'Fixed Price': 160, 'Product': N.desk}); const r = await ems.submit(); c.saved('pricelist', r); S.list = r.rowId; }
  await c.until('Pricelists', S.list, {'Status': 'OK'}, 90);
  await c.lines('Pricelists', S.list, 'Rules', [{'Fixed Price': 160}], {secs: 30});
  const rl = await api.related('Pricelists', S.list, 'Rules', []); await c.rec('Price Rules', rl[0]._rowid, {'Currency': /SGD/, 'Fixed Price': 160});   // the table of the price list has no currency column; the rule's own form shows Currency SGD
  c.saved('customer', await ems.edit('Contacts', B.overseas, {'Pricelist': S.names.list, 'Incoterm': 'FOB', 'Incoterm Location': 'Port Klang'}));
  await c.until('Contacts', B.overseas, {'Pricelist': S.names.list, 'Incoterm': /FOB|Free On Board/i, 'Incoterm Location': 'Port Klang'}, 30);
}, {limit: 240});
await T.step(2, async c => {
  S.R = await rateOn(today); c.saw('R = ' + S.R);
  if (!S.order) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.overseas, 'Customer Reference': T.name('export')}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 2}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 10}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
  await sleep(20000);
  S.chairPrice = Math.round(120 / S.R * 100) / 100; S.total = Math.round((320 + 10 * S.chairPrice) * 100) / 100;
  await c.until('Orders', S.order, {'Untaxed Amount': S.total, 'Tax': 0, 'Total': S.total, 'Pricelist': S.names.list, 'Fiscal Position': /Foreign/, 'Incoterm': /FOB|Free On Board/i, 'Incoterm Location': 'Port Klang', 'Currency': /SGD/}, 60);
  await c.lines('Orders', S.order, 'Order Lines', [{'Product': N.desk, 'Unit Price': 160, 'Taxes': /EX/}, {'Product': N.chair, 'Unit Price': S.chairPrice, 'Taxes': /EX/}], {secs: 30});
  await ems.open('Orders', S.order); await ems.shot('16-order'); c.has('amounts in S$ on screen', (await page.locator('.workSheetRecordInfo:visible, .hap-modal:visible').last().innerText()), 'S$');
}, {limit: 240});
await T.step(3, async c => {
  const read = async () => { const g = await api.get('Orders', S.order, ['Currency Rate', 'Total', 'Total (MYR)']); return g; };
  const check = async (label, rate) => { await c.until('Orders', S.order, {'Currency Rate': v => Math.abs(num(v) - rate) < 0.00005, 'Total (MYR)': v => Math.abs(num(v) - S.total * rate) < 0.011}, 60); const g = await read(); c.saw(`${label}: rate ${g['Currency Rate']}, total ${g.Total}, MYR ${g['Total (MYR)']}`); };
  await check('today', S.R);
  S.r22 = await rateOn('2026-12-22'); await ems.open('Orders', S.order); c.saved('date 22/12', await ems.edit('Orders', S.order, {'Quotation/Order Date': '2026-12-22 10:00'})); await check('22 December', S.r22);
  c.saved('date back', await ems.edit('Orders', S.order, {'Quotation/Order Date': today + ' 09:00'})); await check('back today', S.R);
}, {limit: 300});
await T.step(4, async c => {
  const print = process.mainModule.require(path.join(L.ROOT, 'print/gen/print.js'));
  const printed = async label => {
    await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
    await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
    try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(4000); await n.screenshot({path: `${ems.dir}/${T.id}-print.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-q.docx`; await (await w).saveAs(f);
      return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
  await ems.open('Orders', S.order); const p = await printed('Quotation'); log(p.slice(0, 900));
  c.has('S$', p, 'S$'); c.ok('no RM amount', !/RM\s?\d/.test(p), (p.match(/RM\s?[\d,.]+/g) || []).slice(0, 5)); c.has('term', p, 'FOB'); c.has('place', p, 'Port Klang');
}, {limit: 200});

// ═══ part 2
const B = T.from('E2E-SALES-01'), N = B.names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, today = T.day(0), r2 = x => Math.round(x * 100) / 100;
const born = async (ws, id, table) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !r.length; await sleep(1500)) r = await api.related(ws, id, table, []); return r[0]?._rowid; };
await T.step(5, async c => {
  if ((await api.get('Orders', S.order, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.order); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Orders', S.order, {'Status': 'Sales Order'}, 90); S.del = S.del || await born('Orders', S.order, 'Deliveries'); await c.until('Transfers', T.need('del'), {'Status': 'Ready'}, 90);
  await ems.open('Transfers', S.del); c.saved('Validate', await ems.press('Validate')); await c.until('Transfers', S.del, {'Status': 'Done'}, 90); await c.until('Orders', S.order, {'Delivery Status': 'Fully Delivered'}, 90);
  if (!S.inv) { await ems.open('Orders', S.order); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.inv = await born('Orders', S.order, 'Invoices'); }
  await c.until('Invoices', T.need('inv'), {'Status': 'Draft', 'Currency': /SGD/, 'Total': S.total, 'Tax': 0, 'Incoterm': /FOB|Free On Board/i, 'Incoterm Location': 'Port Klang', 'Fiscal Position': /Foreign/}, 90);
  await c.until('Orders', S.order, {'Invoice Status': 'Fully Invoiced', 'Delivery Status': 'Fully Delivered'}, 90);
}, {limit: 300});
await T.step(6, async c => {
  if ((await api.get('Invoices', S.inv, ['Status'])).Status !== 'Posted') { await ems.open('Invoices', S.inv); c.saved('Confirm invoice', await ems.press('Confirm')); }
  S.mv = r2(r2(320 * S.R) + r2(10 * S.chairPrice * S.R));   // as Odoo: each line is turned into ringgit and rounded, the receivable is their sum (can be 1 sen off total x R)
  await c.until('Invoices', S.inv, {'Status': 'Posted', 'Number': /^INV/, 'Invoice Date': today, 'Total (MYR)': S.mv}, 120);
  await sleep(8000); const mv = S.mv, its = await api.related('Invoices', S.inv, 'Items', ['Account', 'Debit', 'Credit']); c.saw('items ' + its.map(i => `${String(i.Account).slice(0, 6)} D${num(i.Debit)} C${num(i.Credit)}`).join('; '));
  const rec = its.filter(i => /^220100/.test(i.Account)); c.eq('receivable debit', rec.reduce((a, i) => a + num(i.Debit), 0), mv); c.eq('income credit', its.filter(i => /^5/.test(i.Account)).reduce((a, i) => a + num(i.Credit), 0), mv);
  c.eq('tax amount', its.filter(i => /^470200/.test(i.Account)).reduce((a, i) => a + num(i.Credit) + num(i.Debit), 0), 0); c.eq('debit = credit', r2(its.reduce((a, i) => a + num(i.Debit) - num(i.Credit), 0)), 0);
  if (rec[0]) await c.rec('Journal Items', rec[0]._rowid, {'In Currency': S.total, 'Currency': /SGD/});
}, {limit: 300});
await T.step(7, async c => {
  if ((await api.get('Invoices', S.inv, ['Payment Status']))['Payment Status'] !== 'Paid') {
    await ems.open('Invoices', S.inv); await ems.press('Pay', {confirm: false}); for (let i = 0; i < 20 && !num(await ems.value('Payment Amount')); i++) await sleep(1000);
    c.eq('Payment Amount proposed', await ems.value('Payment Amount'), S.total); c.eq('currency of the window', await ems.value('Currency'), /SGD/);
    await ems.fill({'Journal': 'Bank'}).catch(e => c.saw('journal: ' + String(e.message).slice(0, 100))); await sleep(800); if (!/Manual Payment/.test(await ems.value('Payment Method'))) await ems.fill({'Payment Method': 'Manual Payment (Bank)'}); await ems.fill({'Payment Date': today}); c.saved('pay', await ems.submit());
  }
  await c.until('Invoices', S.inv, {'Payment Status': 'Paid', 'Amount Due': 0}, 120); S.pay = S.pay || await born('Invoices', S.inv, 'Payments');
  await c.until('Payments', T.need('pay'), {'Amount': S.total, 'Currency': /SGD/, 'Amount (MYR)': r2(S.total * S.R), 'Journal': /Bank/, 'Date': today}, 90);
  await sleep(10000); const all = await api.find('Invoices', '', ['Number', 'Type', 'Journal', 'Total'], {where: {'Customer / Vendor': B.overseas}, pageSize: 50}); c.saw('documents of the customer: ' + all.map(a => `${a.Number} ${a.Journal} ${a.Total}`).join('; '));
  const diff = r2(r2(S.total * S.R) - S.mv); const ex = all.filter(a => /Exchange/i.test(a.Journal)); c.saw(`rounding difference ${diff}, exchange entries ${ex.map(a => a.Total).join(', ')}`);
  c.ok('no exchange difference beyond the rounding cent, which Odoo books too', ex.length === (diff ? 1 : 0) && ex.every(a => Math.abs(num(a.Total) - Math.abs(diff)) < 0.001), ex.map(a => a.Total));
  const e = await born('Payments', S.pay, 'Journal Entry'); const it = await api.related('Invoices', e, 'Items', ['Account', 'Debit', 'Credit']); c.saw('payment entry ' + it.map(i => `${String(i.Account).slice(0, 6)} D${num(i.Debit)} C${num(i.Credit)}`).join('; '));
  c.eq('receivable credit', it.filter(i => /^220100/.test(i.Account)).reduce((a, i) => a + num(i.Credit), 0), r2(S.total * S.R));
}, {limit: 300});
await T.step(8, async c => {
  await ems.open('Pricelists', S.list); await sleep(2000); const {loc} = await ems.item('Currency'); c.eq('open dropdowns on Currency', await loc.locator('.hap-select:not(.hap-select-disabled)').count(), 0);
  await loc.locator('.customFormItemControl').first().click(); await sleep(1200); c.eq('choices offered after a click', await page.locator('.hap-select-dropdown:visible').count(), 0); await ems.shot('16-currency');
  await c.rec('Pricelists', S.list, {'Currency': /SGD/});
}, {limit: 200});
