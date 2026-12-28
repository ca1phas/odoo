// ═══ part 1
S.names = S.names || {box: T.name('box of 12'), carton: T.name('carton'), candle: T.name('candle'), ref: T.name('candles'), empty: T.name('empty pack'), loose: T.name('loose dozen')}; const N = S.names;
S.code = S.code || T.code('candcode', 8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); S.bar = S.bar || T.code('candbar', 13, '0123456789'); S.boxbar = S.boxbar || T.code('boxbar', 14, '0123456789');
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); const UV = 'Units & Packagings', V = 'MyInvois: sent as C62 (no UN/ECE code)';
const locked = async f => { const it = await ems.item(f); return (await it.loc.locator('.controlDisabled, .hap-select-disabled, input:disabled').count()) > 0 || (await ems.state(f)).readonly; };
await T.step(1, async c => {
  for (const [label, v, re] of [['contains 0', {'Unit Name': N.empty, 'Contains': 0, 'Reference Unit': 'Units'}, /conversion ratio for a unit of measure cannot be 0/i], ['no reference', {'Unit Name': N.loose, 'Contains': 12}, /Reference unit of measure is missing/i], ['name Units', {'Unit Name': 'Units', 'Contains': 1}, /already|unique|duplicate|exists|repeat/i]]) {
    await ems.startNew(UV, UV); await ems.fill(v); const r = await ems.submit(); c.refused(label, r, re); await ems.cancelNew(); }
  c.eq('bad units stored', (await api.find(UV, N.empty, ['Unit Name'])).length + (await api.find(UV, N.loose, ['Unit Name'])).length, 0);
});
await T.step(2, async c => {
  if (!S.box) { const r = await ems.create(UV, {'Unit Name': N.box, 'Contains': 12, 'Reference Unit': 'Units'}, UV); c.saved('box', r); S.box = r.rowId; }
  if (!S.carton) { const r = await ems.create(UV, {'Unit Name': N.carton, 'Contains': 10, 'Reference Unit': N.box}, UV); c.saved('carton', r); S.carton = r.rowId; }
  await ems.list(UV, UV); const l = JSON.stringify(await ems.listRows(N.box)); c.ok('box listed', l.includes(N.box), l.slice(0, 100)); await ems.list(UV, UV); const l2 = JSON.stringify(await ems.listRows(N.carton)); c.ok('carton listed', l2.includes(N.carton), l2.slice(0, 100));
  await ems.open(UV, S.box); for (const f of ['Contains', 'Reference Unit']) c.ok(f + ' grey on the saved box', await locked(f), 'open');
});
await T.step(3, async c => {
  const inView = async () => { const out = []; for (const n of [N.box, N.carton]) { await ems.list(UV, V); out.push(JSON.stringify(await ems.listRows(n)).includes(n)); } return out.join(); };
  if (!S.coded) { c.eq('box, carton listed at first', await inView(), 'true,true'); c.saved('code', await ems.edit(UV, T.need('box'), {'UN/ECE Code': 'XBX'})); S.coded = true; }
  c.eq('box, carton listed with the code', await inView(), 'false,true');
});
await T.step(4, async c => {
  if (!S.candle) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.candle, 'Sales': 'on', 'Purchase': 'on', 'Unit': 'Units', 'Sales Price': 4, 'Cost': 1.5, 'Category': 'Goods', 'Internal Reference': S.code});
    await sleep(2500); for (const f of ['Sales Taxes', 'Purchase Taxes']) if (await (await ems.item(f)).loc.locator('.hap-select-clear').count()) await ems.fill({[f]: ''}); await ems.tab('Sales'); const o = await Till.offers('Packagings', ''); const u = await Till.offers('Packagings', 'Units'); c.ok('Packagings does not offer Units', !u.concat(o).some(x => String(x).trim() === 'Units'), JSON.stringify(u).slice(0, 200));
    await ems.fill({'Packagings': [N.box, N.carton], 'Sales Order Line Warning': 'keep away from heat', 'Purchase Order Line Warning': 'whole boxes only'}); const r = await ems.submit(); c.saved('candle', r); S.candle = r.rowId; }
  const l = await c.lines('Products', T.need('candle'), 'Variants', [{'Product': N.candle}], {secs: 90}); S.candleV = l[0]._rowid;
  await c.until('Product Variants', S.candleV, {'Display Name': `[${S.code}] ${N.candle}`}, 60);
  await ems.open('Product Variants', S.candleV); await c.form({'Sales Price': 4, 'Cost': 1.5, 'Unit': 'Units'});
  await c.rec('Products', S.candle, {'Sales Taxes': '', 'Purchase Taxes': ''});
});
await T.step(5, async c => {
  c.saved('barcode', await ems.edit('Product Variants', T.need('candleV'), {'Barcode': S.bar})); await c.until('Product Variants', S.candleV, {'Barcode': S.bar}, 30);
  if (!S.pb) { await ems.startNew('Packaging Barcodes', 'Packaging Barcodes'); await ems.fill({'Barcode': S.boxbar, 'Product': `[${S.code}] ${N.candle}`}); await sleep(2500); const o = await Till.offers('Unit', ''); c.ok('offers only Units, box, carton', o.length === 3 && ['Units', N.box, N.carton].every(x => o.some(y => String(y).includes(x))), JSON.stringify(o).slice(0, 250));
    await ems.fill({'Unit': N.box}); const r = await ems.submit(); c.saved('packaging barcode', r); S.pb = r.rowId; }
});
await T.step(6, async c => {
  const r = await ems.edit('Product Variants', T.need('candleV'), {'Barcode': S.boxbar}); c.refused('box barcode on the variant', r, /A packaging already uses the barcode/i); await ems.discard(); await c.rec('Product Variants', S.candleV, {'Barcode': S.bar});
  await ems.startNew('Packaging Barcodes', 'Packaging Barcodes'); await ems.fill({'Barcode': S.bar, 'Product': `[${S.code}] ${N.candle}`}); await sleep(2000); await ems.fill({'Unit': N.carton}); const r2 = await ems.submit(); c.refused('candle barcode on the carton', r2, /A product already uses the barcode/i); await ems.cancelNew();
});

// ═══ part 2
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
  const o = await api.get('Orders', S.so, ['Sales Warning', 'Products with a Sales Warning']); await ems.open('Orders', S.so); let t = ''; for (let i = 0; i < 20 && !/keep away from heat/.test(t); i++) { await sleep(1500); t = await page.locator('body').innerText(); }   // the table of product warnings is loaded after the form
  c.ok('quotation shows the warning keep away from heat', /keep away from heat/.test(t), JSON.stringify(o).slice(0, 250)); await ems.shot('warning');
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
