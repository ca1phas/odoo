// ═══ part 1
S.names = S.names || {ven: T.name('Kilang Kaca Pte. Ltd.'), mei: T.name('Mei Ling'), glass: T.name('glass sheet'), greq: T.name('glass request'), sells: T.name('sells to vendor')}; const N = S.names;
await T.step(1, async c => {
  if (!S.ven) { const r = await ems.create('Contacts', {'Name': N.ven, 'Country': 'Singapore', 'Vendor Payment Terms': '45 Days', 'Buyer': 'Boon Hong Chai (Travis)', 'Vendor Incoterm': 'FOB', 'Vendor Incoterm Location': 'Port of Singapore', 'Message for Purchase Order': 'order before noon'}, 'Contacts'); c.saved('vendor', r); S.ven = r.rowId; }
  await c.rec('Contacts', T.need('ven'), {'Country': /Singapore/, 'Vendor Payment Terms': '45 Days', 'Supplier Currency': ''});
  await ems.open('Contacts', S.ven); const t = await page.locator('.hap-modal:visible').last().innerText().catch(() => page.locator('body').innerText());
  for (const tab of ['Orders', 'Opportunities', 'Invoices', 'Purchase Orders', 'Vendor Bills']) { let has = true; try { await ems.tab(tab); } catch (e) { has = false; } c.ok('no tab ' + tab, !has, 'present'); }
});
await T.step(2, async c => {
  if (!S.mei) { await ems.open('Contacts', T.need('ven')); await ems.tab('Contacts'); const r = await ems.addRow('Contacts', {'Name': N.mei}); c.saved('person', r); S.mei = r.rowId; }
  await c.until('Contacts', T.need('mei'), {'Country': /Singapore/, 'Vendor Payment Terms': '45 Days'}, 75);
});
await T.step(3, async c => {
  await ems.open('Contacts', T.need('ven')); await ems.tab('Sales & Purchase'); await ems.fill({'Receipt Reminder': 'on'}); await sleep(1200);
  c.eq('days offered', await ems.value('Days Before Receipt'), 1);
  await ems.fill({'Days Before Receipt': -1}); const r = await ems.save(); c.refused('-1 refused', r, /./); c.saw(JSON.stringify(r).slice(0, 200)); await ems.discard();
  await ems.open('Contacts', S.ven); await ems.tab('Sales & Purchase'); await ems.fill({'Receipt Reminder': 'on'}); await sleep(800); await ems.fill({'Receipt Reminder': 'off'}); await sleep(800);
  c.ok('field gone after untick', !(await ems.visible('Days Before Receipt')), 'still shown');
  await ems.open('Contacts', S.ven); await ems.tab('Sales & Purchase'); await ems.fill({'Receipt Reminder': 'on'}); await sleep(800); c.saved('save ticked', await ems.save());
  await ems.open('Contacts', S.ven); await ems.tab('Sales & Purchase'); await ems.fill({'Receipt Reminder': 'off'}); await sleep(800); c.saved('save unticked', await ems.save());
  await c.rec('Contacts', S.ven, {'Receipt Reminder': /^(0|off|No|false)?$/i});
});
await T.step(4, async c => {
  await ems.open('Contacts', T.need('ven')); await ems.tab('Invoicing');
  if (!S.acc) { const r = await ems.addRow('Bank Accounts', {'Account Number': '5123-4567-890', 'Bank': 'DBS'}); c.saved('first account', r); S.acc = r.rowId; }
  await c.until('Bank Accounts', T.need('acc'), {'Account Holder': N.ven}, 30);
  await ems.open('Contacts', S.ven); await ems.tab('Invoicing'); const r2 = await ems.addRow('Bank Accounts', {'Account Number': '51234567890', 'Bank': 'DBS'}); c.refused('same number without dashes', r2, /already has an account with this number/i);
  await ems.open('Contacts', S.ven); await ems.tab('Invoicing'); const l = await api.find('Bank Accounts', '', ['Account Number'], {where: {'Account Holder': S.ven}}); c.eq('accounts of the vendor', l.length, 1);
  c.saved('trust', await ems.editRow('Bank Accounts', 1, {'Trust Bank Account': 'on'}));
  await c.until('Bank Accounts', S.acc, {'Trust Bank Account': /1|on|true|yes/i}, 30);
  await ems.open('Bank Accounts', S.acc); for (const f of ['Account Number', 'Account Holder']) { const it = await ems.item(f); const open = await it.loc.locator('input:visible:not([disabled]):not([readonly]), textarea:visible:not([disabled]):not([readonly]), .customFormItemControl .icon-close').count(); c.ok(f + ' locked on the trusted account', (await it.loc.locator('.controlDisabled, .hap-select-disabled').count()) > 0 || !open, 'can be changed'); }
  await ems.shot('trusted');
});
await T.step(5, async c => {
  if (!S.glass) { const r = await ems.create('Products', {'Name': N.glass, 'Purchase': 'on', 'Sales': 'on', 'Unit': 'Units', 'Sales Price': 25, 'Cost': 8, 'Category': 'Goods'}, 'Products'); c.saved('product', r); S.glass = r.rowId; }
  await c.lines('Products', T.need('glass'), 'Variants', [{'Product': N.glass}], {secs: 60});
  const p = await api.get('Products', S.glass, ['Sales Taxes', 'Purchase Taxes']); if (p['Sales Taxes'] || p['Purchase Taxes']) { c.saw('taxes came by default: ' + JSON.stringify(p)); c.saved('taxes emptied', await ems.edit('Products', S.glass, {'Sales Taxes': '', 'Purchase Taxes': ''})); }
  if (!S.price) { await ems.open('Products', S.glass); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': N.ven, 'Quantity': 10, 'Unit Price': 9, 'Delivery Lead Time': 5}); c.saved('price', r); S.price = r.rowId; }
  await c.until('Vendor Pricelists', T.need('price'), {'Vendor': N.ven, 'Product': N.glass, 'Quantity': 10, 'Unit Price': 9, 'Currency': ''}, 45);
});
await T.step(6, async c => {
  c.saved('SGD', await ems.edit('Contacts', T.need('ven'), {'Supplier Currency': 'SGD'}));
  await c.until('Vendor Pricelists', T.need('price'), {'Currency': /SGD/, 'Unit Price': 9}, 90);
});

// ═══ part 2
const N = S.names; const today = T.day(0);
const has = async (view, word) => { await ems.list('Contacts', view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).map(x => x['Display Name']); };
await T.step(7, async c => {
  if (!S.po) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.ven, 'Vendor Reference': N.greq}); await sleep(2500); await ems.addRow('Order Lines', {'Product': N.glass, 'Quantity': 10}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  await c.until('Purchase Orders', T.need('po'), {'Currency': /SGD/, 'Currency Rate': x => Number(String(x).replace(/,/g, '')) > 0 && Number(x) !== 1, 'Payment Terms': '45 Days', 'Buyer': /Travis/, 'Incoterm': /FOB/, 'Incoterm Location': 'Port of Singapore', 'Total': 90, 'Purchase Warning': /order before noon/}, 90);
  await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Product': N.glass, 'Quantity': 10, 'Unit Price': 9}], {secs: 30});
  await c.until('Contacts', S.ven, {'Purchase Order Count': 1}, 75);
  await ems.open('Contacts', S.ven); await ems.tab('Purchase Orders'); let r = []; for (let i = 0; i < 20 && !r.length; i++) { await sleep(1000); r = await ems.rows('Requests for Quotation and Purchase Orders').catch(() => []); } c.ok('tab Purchase Orders has this request', r.length === 1, JSON.stringify(r).slice(0, 200));
});
await T.step(8, async c => {
  c.ok('under Vendors', (await has('Vendors', N.ven)).includes(N.ven), 'missing');
  c.ok('not under Customers', !(await has('Customers', N.ven)).includes(N.ven), 'listed');
});
await T.step(9, async c => {
  if (!S.so) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.ven, 'Customer Reference': N.sells}); const r = await ems.submit(); c.saved('quotation', r); S.so = r.rowId; }
  await c.until('Contacts', S.ven, {'Sales Order Count': 1, 'Purchase Order Count': 1}, 90);
  await ems.open('Contacts', S.ven); for (const tab of ['Orders', 'Purchase Orders']) { let ok = true; try { await ems.tab(tab); } catch (e) { ok = false; } c.ok('tab ' + tab, ok, 'absent'); }
  c.ok('under Vendors', (await has('Vendors', N.ven)).includes(N.ven), 'missing');
  c.ok('under Customers', (await has('Customers', N.ven)).includes(N.ven), 'missing');
});
await T.step(10, async c => {
  if (!S.myr) { await ems.open('Contacts', T.need('ven')); await ems.tab('Sales & Purchase'); await ems.fill({'Supplier Currency': ''}); c.saved('currency emptied', await ems.save()); S.myr = true; }
  await c.rec('Contacts', S.ven, {'Supplier Currency': ''});
  await c.until('Vendor Pricelists', T.need('price'), {'Currency': '', 'Unit Price': 9}, 90);
  await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.ven}); await sleep(10000); const cur = await ems.value('Currency'); c.ok('currency of a new request is ringgit', !cur || /MYR/.test(cur), cur); c.saw('the flow expected MYR; the field\'s own hint says empty means ringgit, so empty is right'); await ems.cancelNew();
  await c.rec('Purchase Orders', S.po, {'Currency': /SGD/});
});
await T.step(11, async c => {
  for (const [ws, key] of [['Purchase Orders', 'po'], ['Orders', 'so']]) { const st = (await api.get(ws, T.need(key), ['Status'])).Status; if (!/Cancel/.test(st)) { await ems.open(ws, S[key]); const p = await ems.press('Cancel'); c.saved('Cancel ' + ws, p); await sleep(6000); } await c.until(ws, S[key], {'Status': 'Cancelled'}, 60); }
  await sleep(8000); await c.rec('Contacts', S.ven, {'Sales Order Count': 1, 'Purchase Order Count': 1});
});
