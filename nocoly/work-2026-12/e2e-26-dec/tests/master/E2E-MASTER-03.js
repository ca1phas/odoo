// ═══ part 1
const C = T.from('E2E-MASTER-01').names, V = T.from('E2E-MASTER-02').names;
S.names = S.names || {jar: T.name('preserving jar'), large: T.name('preserving jar large'), eco: T.name('eco'), ref: T.name('jars'), first: T.name('first jars'), bad1: T.name('bad cost'), bad2: T.name('bad price')}; const N = S.names;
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
  // an own vendor like the one of flow 02: a request for quotation that another flow left open with a shared vendor would take in the replenishment of step 13
  if (!S.ven) { const v = await ems.create('Contacts', {'Name': T.name('kiln works'), 'Country': 'Singapore', 'Vendor Payment Terms': '45 Days', 'Buyer': 'Boon Hong Chai (Travis)'}, 'Contacts'); c.saved('own vendor', v); S.ven = v.rowId; S.venName = T.name('kiln works'); }
  if (!S.price) { await ems.open('Products', S.jar); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': S.venName, 'Quantity': 10, 'Unit Price': 9, 'Delivery Lead Time': 5}); c.saved('price', r); S.price = r.rowId; }
  if (!S.po) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': S.venName, 'Vendor Reference': N.first}); await sleep(2500); await ems.addRow('Order Lines', {'Product': N.jar, 'Quantity': 20}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  // the vendor is in Singapore: the request takes Foreign Trade, which has no domestic taxes (Odoo map_tax drops 10% G); the flow expected 198
  await c.until('Purchase Orders', T.need('po'), {'Fiscal Position': /Foreign Trade/, 'Untaxed Amount': 180, 'Taxes': 0, 'Total': 180}, 90);
  await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Product': new RegExp(N.jar + '$'), 'Unit Price': 9, 'Description': /Pack in straw/}], {secs: 30});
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
  // the flow's delivery address was added without a country (orders then take Foreign Trade and no tax): complete it, as a user with a real address would
  if (!S.dlv) { const d = T.from('E2E-MASTER-01').dlv; if (!/Malaysia/.test((await api.get('Contacts', d, ['Country']))['Country'] || '')) { c.saved('country on the delivery address', await ems.edit('Contacts', d, {'Country': 'Malaysia'})); await sleep(6000); } await c.until('Contacts', d, {'Country': /Malaysia/}, 30); S.dlv = d; }
  if (!S.so) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': C.co, 'Customer Reference': N.ref}); await sleep(2000);
    const ws = (await ems.item('Order Lines')).c.dataSource; await ems.addRow('Order Lines', {}); await ems.openRow('Order Lines', 1);
    for (const [what, word] of [['code', S.code], ['part of name', N.jar.split(' ').slice(3).join(' ')], ['barcode', S.bar]]) { const o = await Till.offers('Product', word, {ws}); c.ok('search by ' + what + ' offers the jar', JSON.stringify(o).includes(N.jar), JSON.stringify(o).slice(0, 200)); }
    await ems.fill({'Product': N.jar, 'Quantity': 3}, {ws}); await sleep(1500); await ems.closeRow();
    const r = await ems.submit(); c.saved('quotation', r); S.so = r.rowId; }
  await c.until('Orders', T.need('so'), {'Untaxed Amount': 75, 'Tax': 7.5, 'Total': 82.5}, 75);
  await c.lines('Orders', S.so, 'Order Lines', [{'Product': new RegExp(N.jar + '$'), 'Quantity': 3, 'Unit Price': 25}], {secs: 30});
  const ln = await api.related('Orders', S.so, 'Order Lines', ['Description']); c.ok('line carries the sales description', /Hand-blown, 500 ml/.test(JSON.stringify(ln)), JSON.stringify(ln).slice(0, 200));
  if ((await api.get('Orders', S.so, ['Status'])).Status === 'Quotation') { await ems.open('Orders', S.so); await press(c, 'Confirm'); }
  await c.until('Orders', S.so, {'Status': 'Sales Order'}, 75); await c.until('Products', S.jar, {'Sold': 3, 'Forecasted': 17}, 90);
}, {limit: 240});

// ═══ part 3
const C = T.from('E2E-MASTER-01').names, V = T.from('E2E-MASTER-02').names, N = S.names;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const born = async (ws, id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related(ws, id, table, []).catch(() => [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
await T.step(10, async c => {
  if (!S.five) { await ems.open('Orders', T.need('so')); await ems.editRow('Order Lines', 1, {'Quantity': 5}); c.saved('quantity 5', await ems.save()); S.five = true; }
  await c.until('Orders', S.so, {'Untaxed Amount': 125, 'Tax': 12.5, 'Total': 137.5}, 75);
  await c.until('Products', S.jar, {'Sold': 5, 'Forecasted': 15}, 90);
  S.delivery = S.delivery || await born('Orders', S.so, 'Deliveries'); await c.lines('Transfers', T.need('delivery'), 'Operations', [{'Demand': 5}], {secs: 75});
  if ((await api.get('Transfers', S.delivery, ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.delivery); c.eq('Picking Instructions', await ems.value('Picking Instructions'), /ring before delivery/); await press(c, 'Validate'); }
  await c.until('Transfers', S.delivery, {'Status': 'Done'}, 90); await c.until('Products', S.jar, {'On Hand': 15}, 90);
}, {limit: 240});
await T.step(11, async c => {
  if (!S.invoice) { await ems.open('Orders', T.need('so')); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.invoice = await born('Orders', S.so, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Total': 137.5}, 90);
  if ((await api.get('Invoices', S.invoice, ['Status'])).Status === 'Draft') { await sleep(6000); await ems.open('Invoices', S.invoice); await press(c, 'Confirm'); }
  await c.until('Invoices', S.invoice, {'Status': 'Posted', 'Untaxed Amount': 125, 'Tax': 12.5, 'Total': 137.5}, 90);
  await c.lines('Invoices', S.invoice, 'Lines', [{'Quantity': 5, 'Unit Price': 25}], {secs: 30}); await c.until('Products', S.jar, {'Sold': 5}, 30);
}, {limit: 240});
await T.step(12, async c => {
  if (!S.raised) { c.saved('new price and cost', await ems.edit('Products', S.jar, {'Sales Price': 27.5, 'Cost': 11})); S.raised = true; }
  await c.until('Product Variants', S.jarV, {'Cost': 11}, 75);
  await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': C.co}); await sleep(2000); await ems.addRow('Order Lines', {'Product': N.jar, 'Quantity': 1}); await sleep(5000);
  const ws = (await ems.item('Order Lines')).c.dataSource; await ems.openRow('Order Lines', 1); c.eq('price offered', await ems.value('Unit Price', {ws}), /27\.50?/); await ems.closeRow(); await ems.cancelNew();
  await c.lines('Orders', S.so, 'Order Lines', [{'Unit Price': 25}], {secs: 10});
  let v = []; for (let i = 0; i < 40 && !v.length; i++) { v = await api.find('Valuation Adjustments', '', ['Quantity', 'Old Unit Cost', 'New Unit Cost', 'Adjustment', 'Done By'], {where: {'Product': S.jarV}}); if (!v.length) await sleep(1500); }
  c.eq('new adjustment lines', v.length, 1); const a = v[0] || {}; c.eq('quantity', a['Quantity'], 15); c.eq('old cost', a['Old Unit Cost'], 10); c.eq('new cost', a['New Unit Cost'], 11); c.eq('adjustment', a['Adjustment'], 15); c.ok('done by', /Travis/.test(JSON.stringify(a['Done By'])), JSON.stringify(a['Done By']).slice(0, 80));
  await c.until('Products', S.jar, {'Total Value': 165}, 75);
  const lg = (await api.log('Products', S.jar)).map(e => e.what || '').join('\n');
  for (const [f, o, n] of [['Sales Price', '25', '27.5'], ['Cost', '10', '11']]) c.ok('log names ' + f, new RegExp('"name":"' + f + '".{0,200}?"oldValue":"' + o + '(\\.0+)?".{0,200}?"newValue":"' + n.replace('.', '\\.') + '0*(\\.0+)?"').test(lg), (lg.match(new RegExp('"name":"' + f + '".{0,160}')) || ['not in the log'])[0]);
}, {limit: 240});
await T.step(13, async c => {
  if (!S.repl) { S.had = (await api.find('Purchase Orders', '', ['Status'], {where: {'Vendor': T.need('ven')}, pageSize: 100})).map(x => x._rowid); await ems.open('Product Variants', T.need('jarV')); await press(c, 'Replenish', {fill: {'Replenish: Quantity': 12, 'Replenish: Warehouse': 'Shah Alam Warehouse'}}); S.repl = true; }
  // other flows buy from the same vendor at the same time: the own request is the new one with a line of the own jar
  let po; const mine = new RegExp(N.jar + '$');
  for (let i = 0; i < 50 && !po; i++) { for (const x of (await api.find('Purchase Orders', '', ['Status'], {where: {'Vendor': S.ven}, pageSize: 100})).filter(x => !S.had.includes(x._rowid) && x._rowid !== S.po)) if ((await api.related('Purchase Orders', x._rowid, 'Order Lines', ['Product'])).some(l => mine.test(l.Product))) { po = x; break; } if (!po) await sleep(1500); }
  c.ok('a request to the vendor was made', !!po, 'none'); S.po2 = po && po._rowid;
  await c.lines('Purchase Orders', T.need('po2'), 'Order Lines', [{'Product': new RegExp(N.jar + '$'), 'Quantity': 12, 'Unit Price': 9}], {secs: 45});
  await c.until('Products', S.jar, {'Forecasted': 15}, 20);
  if (!/Cancel/.test((await api.get('Purchase Orders', S.po2, ['Status'])).Status)) { await ems.open('Purchase Orders', S.po2); await press(c, 'Cancel'); }
  await c.until('Purchase Orders', S.po2, {'Status': 'Cancelled'}, 60);
}, {limit: 240});

// ═══ part 4
const N = S.names;
const copyRow = async () => { await ems.list('Products', 'List'); await ems.listRows(N.jar); await sleep(2000); await page.mouse.move(400, 227); await sleep(500); await page.mouse.click(260, 227); await sleep(1500);
  await page.locator('.hap-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible').getByText('Copy', {exact: true}).last().click(); await sleep(1500); await page.locator('.hap-modal:visible').getByRole('button', {name: 'OK'}).last().click(); await sleep(6000); };
await T.step(14, async c => {
  const all = async () => (await api.find('Products', N.jar, ['Name', 'Creation Time'])).filter(x => x._rowid !== S.jar);
  if (!S.copy) { const had = (await all()).map(x => x._rowid); await copyRow(); let n; for (let i = 0; i < 30 && !n; i++) { const l = await api.find('Products', '', ['Name', 'Creation Time', 'Internal Reference'], {where: {'Internal Reference': S.code}}); n = l.find(x => x._rowid !== S.jar && !had.includes(x._rowid)); if (!n) await sleep(1500); }
    c.ok('a copy was made', !!n, 'no second product with this reference'); c.saw('the copy is named "' + (n && n.Name) + '"'); S.copy = n && n._rowid; }
  if ((await api.get('Products', T.need('copy'), ['Name'])).Name !== N.large) c.saved('name of the copy', await ems.edit('Products', S.copy, {'Name': N.large}));
  await c.lines('Products', S.copy, 'Variants', [{'Product': N.large}], {secs: 75});
  await c.until('Products', S.copy, {'Product Type': 'Goods', 'Sales Price': 27.5, 'Cost': 11, 'Sales Taxes': /10% G/, 'Purchase Taxes': /10% G/, 'Category': /Goods/, 'Unit': 'Units', 'On Hand': x => !Number(x), 'Sold': x => !Number(x)}, 60);
  const v = (await api.related('Products', S.copy, 'Variants', ['Product']))[0]; await c.rec('Product Variants', v._rowid, {'Barcode': ''});
});
