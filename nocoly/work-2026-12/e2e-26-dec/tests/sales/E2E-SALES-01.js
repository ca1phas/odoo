// ═══ part 1
S.names = {buyer: T.name('Kilang Maju'), accounts: T.name('Maju accounts'), store: T.name('Maju store'), dealer: T.name('Johor Office Dealer'), overseas: T.name('Lion City Trading'), furniture: T.name('furniture'), desk: T.name('oak desk'), chair: T.name('office chair'), assembly: T.name('assembly'), visit: T.name('site visit'), charge: T.name('delivery charge')};
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const zero = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) === 0;
await T.step(1, async c => {
  const N = S.names;
  if (!S.buyer) {
    await fresh('Contacts', 'Contacts');
    await ems.fill({'Name': N.buyer, 'Street': '12 Jalan Kilang', 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Shah Alam', 'ZIP': '40000', 'Customer Payment Terms': '30 Days'});
    const r = await ems.submit(); c.saved('Buyer', r); S.buyer = r.rowId;
  }
  await c.rec('Contacts', T.need('buyer'), {'Name': N.buyer, 'Address Type': 'Contact', 'Street': '12 Jalan Kilang', 'City': 'Shah Alam', 'State': /^Selangor/, 'ZIP': '40000', 'Country': 'Malaysia', 'Customer Payment Terms': '30 Days', 'Email': '', 'Sales Order Count': zero, 'Total Invoiced': zero});
  await ems.open('Contacts', S.buyer); await c.form({'Customer Payment Terms': '30 Days', 'City': 'Shah Alam'});
});
await T.step(2, async c => {
  const N = S.names, id = T.need('buyer');
  const add = async (key, v) => { if (S[key]) return; await ems.open('Contacts', id); await ems.tab('Contacts'); const r = await ems.addRow('Contacts', v); c.saved(key, r); S[key] = r.rowId; };
  await add('accounts', {'Name': N.accounts, 'Address Type': 'Invoice', 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Shah Alam', 'ZIP': '40000'});
  await add('store', {'Name': N.store, 'Address Type': 'Delivery', 'Street': '8 Jalan Gudang', 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Shah Alam', 'ZIP': '40150'});
  await c.until('Contacts', T.need('accounts'), {'Company': N.buyer, 'Address Type': 'Invoice', 'City': 'Shah Alam', 'State': /^Selangor/, 'ZIP': '40000', 'Country': 'Malaysia', 'Email': ''}, 30);
  await c.until('Contacts', T.need('store'), {'Company': N.buyer, 'Address Type': 'Delivery', 'Street': '8 Jalan Gudang', 'City': 'Shah Alam', 'State': /^Selangor/, 'ZIP': '40150', 'Country': 'Malaysia', 'Email': ''}, 30);
  await c.lines('Contacts', id, 'Contacts', [{'Name': N.accounts, 'Address Type': 'Invoice'}, {'Name': N.store, 'Address Type': 'Delivery'}], {secs: 30});
});
await T.step(3, async c => {
  const N = S.names;
  const make = async (key, v) => { if (S[key]) return; await fresh('Contacts', 'Contacts'); await ems.fill(v); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
  await make('dealer', {'Name': N.dealer, 'Country': 'Malaysia', 'State': 'Johor', 'City': 'Johor Bahru', 'ZIP': '80000'});
  await make('overseas', {'Name': N.overseas, 'Country': 'Singapore', 'City': 'Singapore'});
  await c.rec('Contacts', T.need('dealer'), {'Country': 'Malaysia', 'State': /^Johor/, 'City': 'Johor Bahru', 'ZIP': '80000', 'Email': ''});
  await c.rec('Contacts', T.need('overseas'), {'Country': 'Singapore', 'City': 'Singapore', 'Email': ''});
  await ems.list('Contacts', 'Contacts');
  for (const k of ['dealer', 'overseas']) { let rows = []; for (const t0 = Date.now(); Date.now() - t0 < 30000; await sleep(1500)) { rows = await ems.listRows(N[k]).catch(() => []); if (rows.length) break; } c.has(`${k} found in the list by name`, rows, N[k]); }
});

// ═══ part 2
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const zero = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) === 0;
// the company's own tax may fill in by itself a moment after the form is drawn: do not pick the same one twice
const product = async (c, key, v, tax) => {
  if (S[key]) return; await fresh('Products', 'Products'); await ems.fill(v);
  const now = await ems.value('Sales Taxes'); if (!String(now).includes(tax)) { if (/\d+% [GS]/.test(now)) await ems.fill({'Sales Taxes': ''}); await ems.fill({'Sales Taxes': tax}); }
  const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId;
};
await T.step(4, async c => {
  const N = S.names;
  if (!S.furniture) { await fresh('Product Categories', 'Categories'); await ems.fill({'Name': N.furniture}); const r = await ems.submit(); c.saved('category', r); S.furniture = r.rowId; }
  // Goods is chosen already in a new form (choosing it again would empty the round button): it is read afterwards
  await product(c, 'desk', {'Name': N.desk, 'Sales': 'on', 'Unit': 'Units', 'Sales Price': 500, 'Cost': 300, 'Category': N.furniture, 'Invoicing Policy': 'Ordered quantities', 'Track Inventory': 'on', 'Weight': 20, 'Delivery Time': 3, 'Sales Description': 'Oak top, 160 x 80 cm'}, '10% G');
  await product(c, 'chair', {'Name': N.chair, 'Sales': 'on', 'Unit': 'Units', 'Sales Price': 120, 'Cost': 70, 'Category': N.furniture, 'Invoicing Policy': 'Delivered quantities', 'Track Inventory': 'on', 'Weight': 5, 'Packagings': ['Pack of 6']}, '10% G');
  const goods = {'Sales': 'on', 'Product Type': 'Goods', 'Unit': 'Units', 'Category': /furniture/, 'Sales Taxes': '10% G', 'Track Inventory': 'on'};
  await c.rec('Products', T.need('desk'), {'Name': N.desk, ...goods, 'Sales Price': 500, 'Cost': 300, 'Invoicing Policy': 'Ordered quantities', 'Weight': 20, 'Delivery Time': 3, 'Sales Description': 'Oak top, 160 x 80 cm'});
  await c.rec('Products', T.need('chair'), {'Name': N.chair, ...goods, 'Sales Price': 120, 'Cost': 70, 'Invoicing Policy': 'Delivered quantities', 'Weight': 5, 'Packagings': 'Pack of 6', 'Sales Description': ''});
  // the table does not hand out the weight of a variant: read it on the variant itself
  for (const [k, price, cost, kg] of [['desk', 500, 300, 20], ['chair', 120, 70, 5]]) {
    const v = await c.lines('Products', S[k], 'Variants', [{'Product': N[k], 'Sales Price': price, 'Cost': cost}], {secs: 60});
    if (v[0]) { S[k + 'Variant'] = v[0]._rowid; await c.until('Product Variants', v[0]._rowid, {'Weight': kg, 'Sales Price': price}, 60); }
  }
  for (const k of ['desk', 'chair']) { await ems.open('Products', S[k]); await c.form({'On Hand': S[k + 'Counted'] ? 300 : zero}); }
}, {limit: 260});
await T.step(5, async c => {
  const N = S.names, service = {'Sales': 'on', 'Product Type': 'Service', 'Unit': 'Units'};
  await product(c, 'assembly', {'Name': N.assembly, ...service, 'Sales Price': 80, 'Invoicing Policy': 'Ordered quantities'}, '8% S');
  await product(c, 'visit', {'Name': N.visit, ...service, 'Sales Price': 150, 'Invoicing Policy': 'Delivered quantities'}, '8% S');
  await product(c, 'charge', {'Name': N.charge, ...service, 'Sales Price': 0, 'Invoicing Policy': 'Ordered quantities'}, '8% S');
  for (const [k, price, policy] of [['assembly', 80, 'Ordered quantities'], ['visit', 150, 'Delivered quantities'], ['charge', 0, 'Ordered quantities']]) {
    await c.rec('Products', T.need(k), {'Name': N[k], ...service, 'Sales Price': price, 'Sales Taxes': '8% S', 'Invoicing Policy': policy});
    await c.lines('Products', S[k], 'Variants', [{'Product': N[k], 'Sales Price': price}], {secs: 60});
    await ems.open('Products', S[k]); for (const f of ['Track Inventory', 'On Hand']) c.eq(`${f} shown on ${k}`, await ems.visible(f), false);
  }
}, {limit: 260});
await T.step(6, async c => {
  const N = S.names;
  for (const k of ['desk', 'chair']) {
    if (!S[k + 'Stock']) { await fresh('Stock', 'Stock'); await ems.fill({'Product': N[k], 'Location': 'WH/Stock'}); const r = await ems.submit(); c.saved(`stock line of ${k}`, r); S[k + 'Stock'] = r.rowId; }
    const id = T.need(k + 'Stock'); await c.until('Stock', id, {'Product': new RegExp(N[k]), 'Location': 'WH/Stock'}, 30);
    if (!S[k + 'Counted']) {
      await ems.open('Stock', id); let p = await ems.press('Count', {fill: {'Counted': 300}}); c.ok(`Count on ${k}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); await c.until('Stock', id, {'Counted': 300, 'Difference': 300}, 60);
      await ems.reload(); p = await ems.press('Apply'); c.ok(`Apply on ${k}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); S[k + 'Counted'] = 1;
    }
    await c.until('Stock', id, {'On Hand': 300, 'Reserved': zero, 'Free To Use': 300, 'Counted': ''}, 90);
    await ems.open('Stock', id); await c.form({'On Hand': 300, 'Reserved': zero, 'Free To Use': 300});
  }
  for (const k of ['desk', 'chair']) { await c.until('Products', S[k], {'On Hand': 300}, 60); await ems.open('Products', S[k]); await c.form({'On Hand': 300}); }
}, {limit: 300});
