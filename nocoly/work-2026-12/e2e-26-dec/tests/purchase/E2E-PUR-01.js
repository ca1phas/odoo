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
    {'Vendor': N.alpha, 'Vendor Product Code': 'ALP-CH01', 'Vendor Product Name': 'Ergo chair', 'Quantity': 1, 'Unit Price': 100, 'Delivery Lead Time': 7, 'Currency': ''},
    {'Vendor': N.alpha, 'Vendor Product Code': 'ALP-CH01', 'Vendor Product Name': 'Ergo chair', 'Quantity': 50, 'Unit Price': 90, 'Delivery Lead Time': 14, 'Currency': ''},
    {'Vendor': N.alpha, 'Vendor Product Code': 'ALP-CH01', 'Quantity': 1, 'Unit Price': 70, 'Delivery Lead Time': 3, 'Start Date': '2026-11-01', 'End Date': '2026-11-30', 'Currency': ''}], {secs: 30});
  await c.lines('Products', T.need('desk'), 'Vendors', [{'Vendor': N.alpha, 'Vendor Product Code': 'ALP-DK01', 'Vendor Product Name': 'Rise desk', 'Quantity': 1, 'Unit Price': 200, 'Delivery Lead Time': 7, 'Currency': ''}], {secs: 30});
  // the list of a product does not hand out the discount: read it on the price itself
  await c.rec('Vendor Pricelists', T.need('priceB'), {'Discount (%)': 5, 'Unit Price': 90}); await c.rec('Vendor Pricelists', T.need('priceA'), {'Discount (%)': x => Number(x || 0) === 0, 'Currency': ''});
  const shown = async n => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 30000; await sleep(1000)) { r = await ems.rows('Vendors').catch(() => []); if (r.length >= n) break; } return r.length; };
  await ems.open('Products', S.chair); await ems.tab('Inventory'); c.eq('lines under Vendors on the chair', await shown(3), 3);
  await ems.open('Products', S.desk); await ems.tab('Inventory'); c.eq('lines under Vendors on the desk', await shown(1), 1);
}, {limit: 330});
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

// ═══ part 3
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const plus = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
await T.step(6, async c => {
  const N = S.names, me = 'Boon Hong Chai (Travis)';
  if (!S.rfq) {
    await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha});
    for (const t0 = Date.now(); Date.now() - t0 < 20000 && !/30 Days/.test(await ems.value('Payment Terms') || ''); await sleep(700));
    await c.form({'Payment Terms': '30 Days', 'Buyer': /Travis|Myself/, 'Receipt Reminder': 'on', 'Days Before Receipt': /^3\b/, 'Purchase Warning': /Ask for a delivery slot$/});
    await ems.fill({'Vendor Reference': T.name('Q-01')});
    await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 2});
    const r = await ems.submit(); c.saved('request', r); S.rfq = r.rowId;
  }
  await c.until('Purchase Orders', T.need('rfq'), {'Order Reference': /^P\d+/, 'Status': 'RFQ', 'Billing Status': 'Nothing to Bill', 'Fiscal Position': 'MY Domestic', 'Deliver To': /Shah Alam.*Receipts/, 'Vendor Reference': T.name('Q-01'), 'Buyer': me, 'Payment Terms': '30 Days', 'Days Before Receipt': 3}, 60);
}, {limit: 200});
await T.step(7, async c => {
  const N = S.names, id = T.need('rfq');
  await c.until('Purchase Orders', id, {'Untaxed Amount': 400, 'Taxes': 20, 'Total': 420}, 90);
  await c.lines('Purchase Orders', id, 'Order Lines', [{'Product': new RegExp('standing desk'), 'Description': /ALP-DK01[\s\S]*Rise desk/, 'Quantity': 2, 'Unit': 'Units', 'Unit Price': 200, 'Taxes': '5% G'}], {secs: 60});
  const g = await api.get('Purchase Orders', id, ['Order Deadline']); await c.until('Purchase Orders', id, {'Expected Arrival': plus(g['Order Deadline'], 7)}, 90);
  await ems.open('Purchase Orders', id); await c.form({'Untaxed Amount': 400, 'Taxes': 20, 'Total': 420, 'Purchase Warning': /Ask for a delivery slot$/});
  const it = await ems.item('Products with a Purchase Warning'); await it.loc.scrollIntoViewIfNeeded().catch(() => {}); let txt = ''; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !/standing desk/.test(txt); await sleep(800)) txt = (await it.loc.innerText().catch(() => '')).replace(/\s+/g, ' ');
  c.has('Products with a Purchase Warning', txt, N.desk);
  // it was only a trial: Cancel
  const p = await ems.press('Cancel'); c.ok('Cancel: no error', !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' ')); await c.until('Purchase Orders', id, {'Status': 'Cancelled'}, 90);
}, {limit: 300});
