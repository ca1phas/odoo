// ═══ part 1
const B = T.from('E2E-SALES-01'), N = B.names; S.names = S.names || {maker: T.name('Safe maker'), safe: T.name('Safe'), cabinet: T.name('Cabinet')}; const M = S.names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
await T.step(1, async c => {
  if (!S.maker) { const r = await ems.create('Contacts', {'Name': M.maker, 'Country': 'Malaysia'}, 'Vendors'); c.saved('vendor', r); S.maker = r.rowId; }
  if (!S.safe) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': M.safe, 'Sales Price': 900, 'Cost': 600, 'Sales Taxes': '10% G', 'Unit': 'Units', 'Category': N.furniture, 'Invoicing Policy': 'Ordered quantities', 'Purchase': 'on', 'Track Inventory': 'on'}); await ems.addRow('Vendors', {'Vendor': M.maker, 'Unit Price': 600}); const r = await ems.submit(); c.saved('safe', r); S.safe = r.rowId; }
  await c.lines('Products', T.need('safe'), 'Variants', [{'Product': M.safe}], {secs: 60}); await c.until('Products', S.safe, {'On Hand': v => num(v) === 0}, 30);
}, {limit: 300});
await T.step(2, async c => {
  if (!S.order) {
    await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('safes')});
    await ems.addRow('Order Lines', {'Product': M.safe, 'Quantity': 2, 'Route': 'Dropship'}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1});
    await ems.openRow('Order Lines', 2); const st = await ems.state('Route', {ws: 'Order Lines'}); c.ok('Route offered in the window of the desk line, empty', st.shown && !String(await ems.value('Route', {ws: 'Order Lines'}) || ''), JSON.stringify(st)); await ems.closeRow(); await sleep(800);
    const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId;
  }
  await c.until('Orders', T.need('order'), {'Untaxed Amount': 2300, 'Tax': 230, 'Total': 2530}, 90);
  await c.lines('Orders', S.order, 'Order Lines', [{'Product': M.safe, 'Route': 'Dropship'}, {'Product': N.desk, 'Route': ''}], {secs: 30});
}, {limit: 300});
await T.step(3, async c => {
  if ((await api.get('Orders', S.order, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.order); c.saved('Confirm', await ems.press('Confirm')); }
  S.number = (await c.until('Orders', S.order, {'Status': 'Sales Order', 'Number': /^S/}, 90)).Number; await sleep(45000);
  const d = []; for (const x of await api.related('Orders', S.order, 'Deliveries', [])) if (!/Vendors/.test((await api.get('Transfers', x._rowid, ['Source Location']))['Source Location'])) d.push(x); c.eq('deliveries from our stock', d.length, 1); S.del = d[0]?._rowid; await c.until('Transfers', T.need('del'), {'Source Location': /WH\/Stock/}, 30);
  await c.lines('Transfers', T.need('del'), 'Operations', [{'Product': N.desk, 'Demand': 1}], {secs: 30});
  const po = await api.find('Purchase Orders', '', ['Source', 'Status'], {where: {'Vendor': S.maker}}); c.eq('requests to the vendor', po.length, 1); S.po = po[0]?._rowid;
  await c.until('Purchase Orders', T.need('po'), {'Source': new RegExp(S.number), 'Status': /^(RFQ|Purchase Order)$/, 'Dropship Address': new RegExp(N.store + '$'), 'Deliver To': /Dropship/, 'Untaxed Amount': 1200}, 60);
  await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Product': M.safe, 'Quantity': 2, 'Unit Price': 600}], {secs: 30});
  await ems.open('Orders', S.order); await ems.openRow('Order Lines', 1); const st = await ems.state('Route', {ws: 'Order Lines'}); await ems.shot('17-route'); c.ok('Route closed', st.readonly || !st.shown, JSON.stringify(st) + ' open dropdowns ' + await (await ems.item('Route', {ws: 'Order Lines'})).loc.locator('.hap-select:not(.hap-select-disabled)').count()); await ems.closeRow();
}, {limit: 300});
await T.step(4, async c => {
  if (!/Purchase Order/.test((await api.get('Purchase Orders', S.po, ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); c.saved('Confirm Order', await ems.press('Confirm Order')); }
  await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order'}, 90); for (let i = 0; i < 40 && !S.ds; i++) { S.ds = (await api.related('Purchase Orders', S.po, 'Receipts', []))[0]?._rowid; if (!S.ds) await sleep(2000); }
  await c.until('Transfers', T.need('ds'), {'Status': /^(Ready|Done)$/, 'Source Location': /Vendors/, 'Destination Location': /Customers/}, 90);
  c.ok('the dropship transfer stands under Deliveries of the order', (await api.related('Orders', S.order, 'Deliveries', [])).some(r => r._rowid === S.ds), (await api.related('Orders', S.order, 'Deliveries', ['Reference'])).map(r => r.Reference));
  for (const id of [S.ds, S.del]) { if ((await api.get('Transfers', id, ['Status'])).Status !== 'Done') { await ems.open('Transfers', id); c.saved('Validate', await ems.press('Validate')); } await c.until('Transfers', id, {'Status': 'Done'}, 120); await sleep(6000); }
  await c.lines('Orders', S.order, 'Order Lines', [{'Product': M.safe, 'Quantity Delivered': 2}, {'Product': N.desk, 'Quantity Delivered': 1}], {secs: 90});
  await c.until('Orders', S.order, {'Delivery Status': 'Fully Delivered'}, 90); await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Product': M.safe, 'Received Qty': 2}], {secs: 60}); await c.until('Products', S.safe, {'On Hand': v => num(v) === 0}, 30);
}, {limit: 400});
await T.step(5, async c => {
  if (!S.inv) { await ems.open('Orders', S.order); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); for (let i = 0; i < 40 && !S.inv; i++) { S.inv = (await api.related('Orders', S.order, 'Invoices', []))[0]?._rowid; if (!S.inv) await sleep(2000); } }
  await c.until('Invoices', T.need('inv'), {'Status': 'Draft', 'Untaxed Amount': 2300, 'Tax': 230, 'Total': 2530}, 90);
  await c.lines('Invoices', S.inv, 'Lines', [{'Product': new RegExp(M.safe), 'Quantity': 2}, {'Product': new RegExp(N.desk), 'Quantity': 1}], {secs: 30});
  await c.until('Orders', S.order, {'Invoice Status': 'Fully Invoiced'}, 90); c.eq('drafts', (await api.related('Orders', S.order, 'Invoices', [])).length, 1);
}, {limit: 300});

// ═══ part 2
const B = T.from('E2E-SALES-01'), N = B.names; const M = S.names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const wait = async (f, secs = 90) => { let v; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(2000)) { v = await f(); if (v && (!Array.isArray(v) || v.length)) return v; } return v; };
const deliveries = id => api.related('Orders', id, 'Deliveries', []);
const mk = async (c, key, product, qty, route, ref) => { if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name(ref)}); await ems.addRow('Order Lines', {'Product': product, 'Quantity': qty, 'Route': route}); const r = await ems.submit(); c.saved('quotation', r); S[key] = r.rowId; } await c.until('Orders', S[key], {'Status': /Quotation|Sales Order/, 'Total': v => num(v) > 0}, 60);
  if ((await api.get('Orders', S[key], ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S[key]); c.saved('Confirm', await ems.press('Confirm')); } return (await c.until('Orders', S[key], {'Status': 'Sales Order', 'Number': /^S/}, 90)).Number; };
const requestsFor = async no => { const out = []; for (const p of await api.find('Purchase Orders', '', ['Source', 'Status'], {where: {'Vendor': S.maker}, pageSize: 50})) if (String(p.Source).includes(no)) out.push(p); return out; };
await T.step(6, async c => {
  if (!S.cabinet) { const r = await ems.create('Products', {'Name': M.cabinet, 'Sales Price': 300, 'Cost': 200, 'Sales Taxes': '10% G', 'Category': N.furniture, 'Invoicing Policy': 'Ordered quantities'}, 'Products'); c.saved('cabinet', r); S.cabinet = r.rowId; }
  await c.lines('Products', T.need('cabinet'), 'Variants', [{'Product': M.cabinet}], {secs: 60});
  S.no6 = await mk(c, 'order6', M.cabinet, 1, 'Dropship', 'cabinet');
  await c.until('Orders', S.order6, {'Delivery Message': /A dropship product has no vendor: add one under the product's Vendors\./}, 90);
  c.eq('requests for this order', (await requestsFor(S.no6)).length, 0);
  await ems.open('Orders', S.order6); await ems.tab('Other Info'); c.eq('message on the screen', String(await ems.value('Delivery Message')), /A dropship product has no vendor/); await ems.shot('17-novendor');
}, {limit: 300});
await T.step(7, async c => {
  if (!(await api.related('Products', S.cabinet, 'Vendors', [])).length) { await ems.open('Products', S.cabinet); await ems.addRow('Vendors', {'Vendor': M.maker, 'Unit Price': 200}); const r = await ems.save(); if (r && !r.ok) c.saw('save of vendor: ' + JSON.stringify(r).slice(0, 200)); }
  c.eq('vendor on the cabinet', (await wait(() => api.related('Products', S.cabinet, 'Vendors', []), 30)).length, 1);
  if (!(await requestsFor(S.no6)).length) {
    await ems.open('Orders', S.order6); c.saved('Cancel', await ems.press('Cancel')); await c.until('Orders', S.order6, {'Status': 'Cancelled'}, 90); await sleep(7000);
    await ems.open('Orders', S.order6); c.saved('Set to Quotation', await ems.press('Set to Quotation')); await c.until('Orders', S.order6, {'Status': 'Quotation'}, 90); await sleep(7000);
    await ems.open('Orders', S.order6); c.saved('Confirm again', await ems.press('Confirm')); await c.until('Orders', S.order6, {'Status': 'Sales Order'}, 90);
  }
  const p = await wait(() => requestsFor(S.no6)); c.eq('requests for this order', (p || []).length, 1); if (p && p[0]) await c.lines('Purchase Orders', p[0]._rowid, 'Order Lines', [{'Product': M.cabinet, 'Quantity': 1, 'Unit Price': 200}], {secs: 30});
  await c.until('Orders', S.order6, {'Delivery Message': ''}, 60);
}, {limit: 400});
await T.step(8, async c => {
  S.no8 = await mk(c, 'order8', M.safe, 1, 'Replenish on Order (MTO)', 'MTO safe');
  S.del8 = S.del8 || (await wait(() => deliveries(S.order8)))[0]?._rowid;
  const p = await wait(() => requestsFor(S.no8)); c.eq('request for it', (p || []).length, 1); S.po8 = p?.[0]?._rowid;
  await c.until('Purchase Orders', T.need('po8'), {'Deliver To': /Receipts/, 'Dropship Address': ''}, 30);
  await c.lines('Purchase Orders', S.po8, 'Order Lines', [{'Product': M.safe, 'Quantity': 1, 'Unit Price': 600}], {secs: 30});
  if (!/Purchase Order/.test((await api.get('Purchase Orders', S.po8, ['Status'])).Status)) { await c.until('Transfers', T.need('del8'), {'Status': /Waiting/}, 90); c.saw('delivery first: ' + (await api.get('Transfers', S.del8, ['Status'])).Status); await ems.open('Purchase Orders', S.po8); c.saved('Confirm Order', await ems.press('Confirm Order')); }
  await c.until('Purchase Orders', S.po8, {'Status': 'Purchase Order'}, 90); S.rec8 = S.rec8 || (await wait(() => api.related('Purchase Orders', S.po8, 'Receipts', [])))[0]?._rowid;
  if ((await api.get('Transfers', T.need('rec8'), ['Status'])).Status !== 'Done') { await c.until('Transfers', S.rec8, {'Status': 'Ready'}, 90); await ems.open('Transfers', S.rec8); c.saved('Validate receipt', await ems.press('Validate')); }
  await c.until('Transfers', S.rec8, {'Status': 'Done'}, 120);
  if ((await api.get('Transfers', S.del8, ['Status'])).Status !== 'Done') { await c.until('Transfers', S.del8, {'Status': 'Ready'}, 90); await c.lines('Transfers', S.del8, 'Operations', [{'Product': M.safe, 'Demand': 1, 'Quantity': 1}], {secs: 60}); await sleep(6000); await ems.open('Transfers', S.del8); c.saved('Validate delivery', await ems.press('Validate')); }
  await c.until('Transfers', S.del8, {'Status': 'Done'}, 120); await c.until('Orders', S.order8, {'Delivery Status': 'Fully Delivered'}, 90);
}, {limit: 500});
await T.step(9, async c => {
  S.no9 = await mk(c, 'order9', M.safe, 1, 'Replenish on Order (MTO)', 'MTO cancel');
  S.del9 = S.del9 || (await wait(() => deliveries(S.order9)))[0]?._rowid;
  if (!S.po9) { const p = await wait(() => requestsFor(S.no9)); c.eq('request for it', (p || []).length, 1); S.po9 = p?.[0]?._rowid; }
  T.need('po9'); await sleep(7000);
  if ((await api.get('Orders', S.order9, ['Status'])).Status !== 'Cancelled') { await ems.open('Orders', S.order9); c.saved('Cancel order', await ems.press('Cancel')); }
  await c.until('Orders', S.order9, {'Status': 'Cancelled'}, 90); await c.until('Transfers', T.need('del9'), {'Status': 'Cancelled'}, 90);
  const acts = await wait(() => api.find('Activities', '', ['Summary', 'Status', 'Activity Types', 'Assigned To'], {where: {'Purchase Order': S.po9}}), 60);
  c.eq('to-dos on the request', (acts || []).length, 1); c.eq('to-do text', String(acts?.[0]?.Summary), /cancelled: is .* still needed\?/i); c.saw('to-do: ' + JSON.stringify((acts || []).map(a => [a.Summary, a['Activity Types'], a['Assigned To']])).slice(0, 300));
  await c.until('Purchase Orders', S.po9, {'Status': 'RFQ'}, 20);
  if ((await api.get('Purchase Orders', S.po9, ['Status'])).Status !== 'Cancelled') { await sleep(6000); await ems.open('Purchase Orders', S.po9); c.saved('Cancel request', await ems.press('Cancel')); }
  await c.until('Purchase Orders', S.po9, {'Status': /Cancel/}, 90);
}, {limit: 400});
