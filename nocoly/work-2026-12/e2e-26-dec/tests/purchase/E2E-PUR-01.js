// ═══ part 1
S.names = {alpha: T.name('Alpha Furniture'), beta: T.name('Beta Trading'), furniture: T.name('furniture'), chair: T.name('office chair'), desk: T.name('standing desk'), installation: T.name('installation')};
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
await T.step(1, async c => {
  const N = S.names, me = 'Boon Hong Chai (Travis)';
  if (!S.alpha) {
    await fresh('Contacts', 'Vendors');
    await ems.fill({'Name': N.alpha, 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Shah Alam', 'Vendor Payment Terms': '30 Days', 'Buyer': me});
    c.eq('Days Before Receipt shown before the tick', await ems.visible('Days Before Receipt'), false);
    await ems.fill({'Receipt Reminder': 'on'});
    c.eq('Days Before Receipt shown after the tick', await ems.visible('Days Before Receipt'), true);
    await ems.fill({'Days Before Receipt': 3, 'Message for Purchase Order': 'Ask for a delivery slot'});
    const r = await ems.submit(); c.saved('Alpha', r); S.alpha = r.rowId;
  }
  await c.rec('Contacts', S.alpha, {'Name': N.alpha, 'Country': 'Malaysia', 'State': /^Selangor/, 'City': 'Shah Alam', 'Vendor Payment Terms': '30 Days', 'Buyer': me, 'Receipt Reminder': 'on', 'Days Before Receipt': 3, 'Message for Purchase Order': 'Ask for a delivery slot', 'Email': '', 'Tax ID': ''});
  if (!S.beta) {
    await fresh('Contacts', 'Vendors'); await ems.fill({'Name': N.beta, 'Country': 'Malaysia', 'State': 'Selangor', 'Vendor Payment Terms': '15 Days'});
    const r = await ems.submit(); c.saved('Beta', r); S.beta = r.rowId;
  }
  await c.rec('Contacts', S.beta, {'Name': N.beta, 'Country': 'Malaysia', 'State': /^Selangor/, 'Vendor Payment Terms': '15 Days', 'Email': '', 'Tax ID': ''});
  await ems.open('Contacts', S.alpha);
  for (const f of ['Purchase Order Count', 'Vendor Bill Count', 'On-time Rate']) c.eq(`${f} shown on the new vendor`, await ems.visible(f), false);
});
await T.step(2, async c => {
  const N = S.names;
  if (!S.furniture) { await fresh('Product Categories', 'Categories'); await ems.fill({'Name': N.furniture}); const r = await ems.submit(); c.saved('category', r); S.furniture = r.rowId; }
  const make = async (key, v) => { if (S[key]) return; await fresh('Products', 'Products'); await ems.fill(v); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; };
  await make('chair', {'Name': N.chair, 'Purchase': 'on', 'Unit': 'Units', 'Category': N.furniture, 'Cost': 80, 'Purchase Taxes': '10% G', 'Purchase Description': 'With five-year warranty'});
  await make('desk', {'Name': N.desk, 'Purchase': 'on', 'Unit': 'Units', 'Category': N.furniture, 'Cost': 180, 'Purchase Taxes': '5% G', 'Purchase Order Line Warning': 'Check the desk colour'});
  await make('installation', {'Name': N.installation, 'Purchase': 'on', 'Product Type': 'Service', 'Unit': 'Units', 'Cost': 150, 'Purchase Taxes': '8% S'});
  await c.rec('Products', T.need('chair'), {'Name': N.chair, 'Purchase': 'on', 'Product Type': 'Goods', 'Unit': 'Units', 'Category': new RegExp('furniture'), 'Cost': 80, 'Purchase Taxes': '10% G', 'Purchase Description': 'With five-year warranty', 'Track Inventory': 'on'});
  await c.rec('Products', T.need('desk'), {'Name': N.desk, 'Purchase': 'on', 'Product Type': 'Goods', 'Unit': 'Units', 'Category': new RegExp('furniture'), 'Cost': 180, 'Purchase Taxes': '5% G', 'Purchase Order Line Warning': 'Check the desk colour', 'Track Inventory': 'on'});
  await c.rec('Products', T.need('installation'), {'Name': N.installation, 'Purchase': 'on', 'Product Type': 'Service', 'Unit': 'Units', 'Cost': 150, 'Purchase Taxes': '8% S'});
  for (const k of ['chair', 'desk', 'installation']) await c.lines('Products', S[k], 'Variants', [{}], {secs: 60});
  for (const k of ['chair', 'desk']) { await ems.open('Products', S[k]); await c.form({'On Hand': x => Number(x || 0) === 0}); }
}, {limit: 240});

// ═══ part 2
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
await T.step(3, async c => {
  const N = S.names, chair = {'Vendor': N.alpha, 'Product': N.chair, 'Vendor Product Code': 'ALP-CH01', 'Vendor Product Name': 'Ergo chair'};
  const make = async (key, v) => { if (S[key]) return; await fresh('Vendor Pricelists', 'All'); await ems.fill(v); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
  await make('priceA', {...chair, 'Quantity': 1, 'Unit Price': 100, 'Delivery Lead Time': 7});
  await make('priceB', {...chair, 'Quantity': 50, 'Unit Price': 90, 'Discount (%)': 5, 'Delivery Lead Time': 14});
  await make('priceC', {...chair, 'Quantity': 1, 'Unit Price': 70, 'Delivery Lead Time': 3, 'Start Date': '2026-11-01', 'End Date': '2026-11-30'});
  await make('priceD', {'Vendor': N.alpha, 'Product': N.desk, 'Vendor Product Code': 'ALP-DK01', 'Vendor Product Name': 'Rise desk', 'Quantity': 1, 'Unit Price': 200, 'Delivery Lead Time': 7});
  await c.lines('Products', T.need('chair'), 'Vendors', [
    {'Vendor': N.alpha, 'Vendor Product Code': 'ALP-CH01', 'Vendor Product Name': 'Ergo chair', 'Quantity': 1, 'Unit Price': 100, 'Discount (%)': x => Number(x || 0) === 0, 'Delivery Lead Time': 7, 'Currency': ''},
    {'Vendor': N.alpha, 'Vendor Product Code': 'ALP-CH01', 'Vendor Product Name': 'Ergo chair', 'Quantity': 50, 'Unit Price': 90, 'Discount (%)': 5, 'Delivery Lead Time': 14, 'Currency': ''},
    {'Vendor': N.alpha, 'Vendor Product Code': 'ALP-CH01', 'Quantity': 1, 'Unit Price': 70, 'Delivery Lead Time': 3, 'Start Date': '2026-11-01', 'End Date': '2026-11-30', 'Currency': ''}], {secs: 30});
  await c.lines('Products', T.need('desk'), 'Vendors', [{'Vendor': N.alpha, 'Vendor Product Code': 'ALP-DK01', 'Vendor Product Name': 'Rise desk', 'Quantity': 1, 'Unit Price': 200, 'Delivery Lead Time': 7, 'Currency': ''}], {secs: 30});
  await ems.open('Products', S.chair); await ems.tab('Inventory'); c.eq('lines under Vendors on the chair', (await ems.rows('Vendors')).length, 3);
  await ems.open('Products', S.desk); await ems.tab('Inventory'); c.eq('lines under Vendors on the desk', (await ems.rows('Vendors')).length, 1);
}, {limit: 240});
await T.step(4, async c => {
  const N = S.names; await fresh('Vendor Pricelists', 'All');
  await ems.fill({'Vendor': N.alpha, 'Product': N.chair, 'Quantity': 1, 'Unit Price': 60, 'Start Date': '2026-12-31', 'End Date': '2026-12-01'});
  const r = await ems.submit(); c.refused('end before start', r, /The end date cannot be before the start date/i); await ems.cancelNew();
  c.eq('prices of the chair', (await api.related('Products', T.need('chair'), 'Vendors', ['Unit Price'])).length, 3);
});
await T.step(5, async c => {
  const N = S.names; await fresh('Vendor Pricelists', 'All');
  let r = await ems.submit(); c.refused('neither vendor nor product', r, /Vendor/); c.has('asks for the product too', [...r.errors, ...r.messages].join(' '), 'Product'); await ems.cancelNew();
  await fresh('Vendor Pricelists', 'All'); await ems.fill({'Vendor': N.beta, 'Product': N.chair, 'Unit Price': -5, 'Discount (%)': 120});
  const p = await ems.state('Unit Price'), pv = await ems.value('Unit Price'), d = await ems.state('Discount (%)'), dv = await ems.value('Discount (%)');
  c.saw(`price box: "${pv}" ${p.error}; discount box: "${dv}" ${d.error}`);
  c.ok('a price below 0 is not accepted', !!p.error || Number(String(pv).replace(/[^\d.-]/g, '')) >= 0, `${pv} ${p.error}`);
  c.ok('a discount above 100 is not accepted', !!d.error || Number(String(dv).replace(/[^\d.-]/g, '')) <= 100, `${dv} ${d.error}`);
  await ems.cancelNew();
  c.eq('prices of Beta', (await api.find('Vendor Pricelists', '', ['Vendor'], {where: {'Vendor': T.need('beta')}})).length, 0);
});
