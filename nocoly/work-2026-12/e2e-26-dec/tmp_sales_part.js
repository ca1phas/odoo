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
  await c.lines('Products', S.desk, 'Variants', [{'Product': N.desk, 'Sales Price': 500, 'Cost': 300, 'Weight': 20}], {secs: 60});
  await c.lines('Products', S.chair, 'Variants', [{'Product': N.chair, 'Sales Price': 120, 'Cost': 70, 'Weight': 5}], {secs: 60});
  for (const k of ['desk', 'chair']) { await ems.open('Products', S[k]); await c.form({'On Hand': zero}); }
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
