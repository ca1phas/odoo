// ═══ part 1
const C = T.from('E2E-MASTER-01').names, V = T.from('E2E-MASTER-02').names;
S.names = S.names || {jar: T.name('glass jar'), large: T.name('glass jar large'), eco: T.name('eco'), ref: T.name('jars'), first: T.name('first jars'), bad1: T.name('bad cost'), bad2: T.name('bad price')}; const N = S.names;
S.code = S.code || T.code('jarcode', 8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); S.bar = S.bar || T.code('jarbar', 13, '0123456789');
await T.step(1, async c => {
  for (const [label, v, re] of [['no name', {'Sales Price': 1}, /name/i], ['cost -1', {'Name': N.bad1, 'Cost': -1}, /cost of a product can.t be negative/i], ['price -1', {'Name': N.bad2, 'Sales Price': -1}, /greater than or equal to 0|at least 0/i]]) {
    await ems.startNew('Products', 'Products'); await ems.fill(v); const r = await ems.submit(); c.refused(label, r, re); await ems.cancelNew(); }
  c.eq('bad products stored', (await api.find('Products', N.bad1, ['Name'])).length + (await api.find('Products', N.bad2, ['Name'])).length, 0);
});
await T.step(2, async c => {
  if (!S.eco) { const r = await ems.create('Product Tags', {'Name': N.eco}, 'Product Tags'); c.saved('tag', r); S.eco = r.rowId; }
  await c.until('Product Tags', T.need('eco'), {'Color': /No color/i, 'Sequence': 10, 'Active': /1|on|true|yes/i}, 45);
  await ems.startNew('Product Tags', 'Product Tags'); await ems.fill({'Name': N.eco}); const r = await ems.submit(); c.refused('same name', r, /already|unique|duplicate|exists|repeat/i); await ems.cancelNew();
});
await T.step(3, async c => {
  if (!S.jar) { const r = await ems.create('Products', {'Name': N.jar, 'Sales': 'on', 'Purchase': 'on', 'Favorite': 'on', 'Unit': 'Units', 'Sales Price': 25, 'Cost': 10, 'Sales Taxes': '10% G', 'Purchase Taxes': '10% G', 'Category': 'Goods', 'Internal Reference': S.code, 'Tags': [N.eco], 'Malaysian classification code': '(022) Others', 'Sales Description': 'Hand-blown, 500 ml', 'Purchase Description': 'Pack in straw', 'Weight': 0.4}, 'Products'); c.saved('jar', r); S.jar = r.rowId; }
  const l = await c.lines('Products', T.need('jar'), 'Variants', [{'Product': N.jar}], {secs: 90}); S.jarV = l[0]._rowid;
  await c.until('Product Variants', S.jarV, {'Display Name': `[${S.code}] ${N.jar}`, 'Favorite': /1|on|true|yes/i}, 60);
  await ems.open('Product Variants', S.jarV); await c.form({'Sales Price': 25, 'Cost': 10, 'Weight': 0.4});
  for (const view of ['Products', 'List']) { await ems.list('Products', view); await ems.listRows(N.jar); await sleep(1500); const t = await page.locator('body').innerText(); c.ok('in view ' + view, t.includes(N.jar) && !/No result on|No records/i.test(t), 'not there'); }
  await ems.list('Products', 'MyInvois: classification missing'); const r = await ems.listRows(N.jar); c.ok('not in classification missing', !JSON.stringify(r).includes(N.jar), JSON.stringify(r).slice(0, 150));
});
await T.step(4, async c => {
  await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.jar}); const r = await ems.submit(); c.refused('same product name', r, /already|unique|duplicate|exists|repeat/i); await ems.cancelNew();
});
await T.step(5, async c => {
  const G = T.from('E2E-MASTER-02').glass; const gv = (await api.related('Products', G, 'Variants', ['Product']))[0]._rowid; S.glassV = gv;
  c.saved('barcode on jar', await ems.edit('Product Variants', T.need('jarV'), {'Barcode': S.bar})); await c.until('Product Variants', S.jarV, {'Barcode': S.bar}, 30);
  const r = await ems.edit('Product Variants', gv, {'Barcode': S.bar}); c.refused('same barcode on glass sheet', r, /already|unique|duplicate|exists|repeat/i); c.saw(JSON.stringify([r.errors, r.messages]).slice(0, 200)); await ems.discard();
  await sleep(5000); await c.rec('Product Variants', gv, {'Barcode': ''});
});

// ═══ part 2
const C = T.from('E2E-MASTER-01').names, V = T.from('E2E-MASTER-02').names, N = S.names;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => (await api.related(ws, id, table, [])))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
await T.step(6, async c => {
  if (!S.price) { await ems.open('Products', S.jar); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': V.ven, 'Quantity': 10, 'Unit Price': 9, 'Delivery Lead Time': 5}); c.saved('price', r); S.price = r.rowId; }
  if (!S.po) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': V.ven, 'Vendor Reference': N.first}); await sleep(2500); await ems.addRow('Order Lines', {'Product': N.jar, 'Quantity': 20}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  await c.until('Purchase Orders', T.need('po'), {'Untaxed Amount': 180, 'Taxes': 18, 'Total': 198}, 90);
  await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Product': new RegExp(N.jar + '$'), 'Unit Price': 9, 'Description': /Pack in straw/}], {secs: 30});
  const pl = await api.related('Purchase Orders', S.po, 'Order Lines', ['Product']); await c.rec('Purchase Order Lines', pl[0]._rowid, {'Taxes': /10% G/});
  if (/^RFQ/.test((await api.get('Purchase Orders', S.po, ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); await press(c, 'Confirm Order'); }
  S.receipt = S.receipt || await born('Purchase Orders', S.po, 'Receipts'); await c.until('Transfers', T.need('receipt'), {'Status': /Ready|Done/}, 90);
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status === 'Ready') { await ems.open('Transfers', S.receipt); await press(c, 'Validate'); }
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 90);
  await c.until('Products', S.jar, {'On Hand': 20, 'Forecasted': 20, 'Total Value': 200}, 90);
}, {limit: 240});
await T.step(7, async c => {
  for (const view of ['Products', 'List']) { await ems.list('Products', view); const r = await ems.listRows(N.jar); await sleep(2000);
    let t = view === 'List' ? JSON.stringify(r) : await page.locator('body').innerText(); if (view === 'Products') t = t.slice(t.indexOf(N.jar));
    c.ok(view + ' shows On Hand 20', /On Hand\D{0,12}20(\.00)?\b/i.test(t), t.replace(/\s+/g, ' ').slice(0, 220)); c.ok(view + ' shows Forecasted 20', /Forecasted\D{0,12}20(\.00)?\b/i.test(t), t.replace(/\s+/g, ' ').slice(0, 220)); await ems.shot('card-' + view); }
});
await T.step(8, async c => {
  await ems.open('Products', S.jar);
  for (const [f, tab] of [['Product Type', 'General Information'], ['Unit', 'General Information'], ['Track Inventory', 'Inventory']]) { await ems.tab(tab); const it = await ems.item(f);
    const locked = (await it.loc.locator('.controlDisabled, .hap-select-disabled, input:disabled, [class*=disabled], [class*=Disabled]').count()) > 0; c.ok(f + ' grey', locked, JSON.stringify(await ems.state(f))); }
  await ems.discard().catch(() => {});
});
await T.step(9, async c => {
  const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
  if (!S.so) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': C.co, 'Customer Reference': N.ref}); await sleep(2000);
    const ws = (await ems.item('Order Lines')).c.dataSource; await ems.addRow('Order Lines', {}); await ems.openRow('Order Lines', 1);
    for (const [what, word] of [['code', S.code], ['part of name', N.jar.slice(-9)], ['barcode', S.bar]]) { const o = await Till.offers('Product', word, {ws}); c.ok('search by ' + what + ' offers the jar', JSON.stringify(o).includes(N.jar), JSON.stringify(o).slice(0, 200)); }
    await ems.fill({'Product': N.jar, 'Quantity': 3}, {ws}); await sleep(1500); await ems.closeRow();
    const r = await ems.submit(); c.saved('quotation', r); S.so = r.rowId; }
  await c.until('Orders', T.need('so'), {'Untaxed Amount': 75, 'Tax': 7.5, 'Total': 82.5}, 75);
  await c.lines('Orders', S.so, 'Order Lines', [{'Product': new RegExp(N.jar + '$'), 'Quantity': 3, 'Unit Price': 25}], {secs: 30});
  const ln = await api.related('Orders', S.so, 'Order Lines', ['Description']); c.ok('line carries the sales description', /Hand-blown, 500 ml/.test(JSON.stringify(ln)), JSON.stringify(ln).slice(0, 200));
  if ((await api.get('Orders', S.so, ['Status'])).Status === 'Quotation') { await ems.open('Orders', S.so); await press(c, 'Confirm'); }
  await c.until('Orders', S.so, {'Status': 'Sales Order'}, 75); await c.until('Products', S.jar, {'Sold': 3, 'Forecasted': 17}, 90);
}, {limit: 240});
