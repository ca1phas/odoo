// ═══ part 1
S.names = S.names || {buyer: T.name('Phone Buyer'), lamp: T.name('phone lamp'), chance: T.name('phone chance'), call: T.name('call back')}; const N = S.names;
const P = await process.mainModule.require(path.join(L.ROOT, 'lib/phone.js'))(ems, api, L);
await T.step(1, async c => {      // on the computer page
  if (!S.buyer) { const r = await ems.create('Contacts', {'Name': N.buyer, 'Phone': '0355550111', 'Country': 'Malaysia', 'City': 'Shah Alam'}, 'Contacts'); c.saved('customer', r); S.buyer = r.rowId; }
  if (!S.lamp) { const r = await ems.create('Products', {'Name': N.lamp, 'Sales Price': 120, 'Sales Taxes': '10% G', 'Track Inventory': 'off'}, 'Products'); c.saved('product', r); S.lamp = r.rowId; }
  await c.until('Contacts', T.need('buyer'), {'Phone': '<phone>', 'City': 'Shah Alam'}, 60);
  await c.until('Products', T.need('lamp'), {'Product Type': 'Goods', 'Track Inventory': 'off', 'Sales Price': 120, 'Sales Taxes': '10% G'}, 30); await c.lines('Products', S.lamp, 'Variants', [{'Product': N.lamp}], {secs: 60});
}, {limit: 200});
await T.step(2, async c => {      // the phone from here on
  const h = await P.home(); c.has('the page made for phones', h.url, '/mobile/app/'); c.ok('menu within 10 s', h.secs < 10, h.secs.toFixed(1) + ' s'); const t = await P.text(); for (const x of ['CRM', 'Sales', 'Inventory', 'Contacts']) c.has('menu', t, x);
  c.eq('menu wider than the screen', (await P.wide()).join(' | '), ''); await P.shot('n18-menu');
  const secs = await P.menu('Leads'); c.ok('pipeline within 10 s', secs < 10, secs.toFixed(1) + ' s'); c.has('address', P.page.url(), '/mobile/recordList/'); const k = await P.cards(); c.ok('cards of the pipeline', k.length > 0, k.length); log('card', JSON.stringify(k[1] || k[0]).slice(0, 300));
  c.eq('cards wider than the screen', (await P.wide()).join(' | '), ''); await P.shot('n18-pipeline');
}, {limit: 150});
await T.step(3, async c => {
  await P.home(); await P.menu('Contacts', 'Contacts'); const k = await P.search((T.mark || 'NEW') + ' Phone Buyer'); c.eq('found', k.map(x => x.title).filter(x => x === N.buyer).length, 1); c.eq('nothing else', k.filter(x => !/Phone Buyer/.test(x.title)).length, 0); log('cards', JSON.stringify(k.map(x => x.text)).slice(0, 300));
  P.use('Contacts'); await P.tapCard(N.buyer); c.eq('Name', await P.value('Name'), N.buyer); c.eq('Phone', await P.value('Phone'), /\+60\s?0?3-?\s?5555\s?-?0111/); c.eq('City', await P.value('City'), 'Shah Alam'); await P.shot('n18-buyer');
  const {loc} = await P.item('Phone'); c.eq('a tap on the number calls', await loc.locator('a.customFormControlTelBtn').getAttribute('href'), 'tel:<phone>'); c.eq('wider than the screen', (await P.wide()).join(' | '), '');
}, {limit: 150});

// ═══ part 2
const N = S.names; const P = await process.mainModule.require(path.join(L.ROOT, 'lib/phone.js'))(ems, api, L);
await T.step(4, async c => {
  if (!S.chance) { await P.home(); await P.menu('Leads', 'CRM'); P.use('Leads'); await P.start(); await P.fill({'Opportunity': N.chance, 'Contact': N.buyer, 'Expected Revenue': 1200}); const r = await P.submit(); c.saved('opportunity', r); S.chance = r.rowId; }
  await c.until('Leads', T.need('chance'), {'Opportunity': N.chance, 'Contact': new RegExp(N.buyer), 'Expected Revenue': 1200, 'Stage': /^New/, 'Salesperson': /Boon Hong Chai/}, 60);
  if (!S.call) { await P.open('Leads', S.chance, 'My Pipeline'); await P.press('Schedule Activity', {confirm: false, ws: 'Activities'}); await P.fill({'Activity Types': 'To-Do', 'Summary': N.call, 'Due Date': T.day(1) + ' 10:00:00'}); await P.shot('n18-call'); const r = await P.submit(); c.saved('activity', r); S.call = r.rowId; }
  await c.rec('Activities', T.need('call'), {'Activity Types': 'To-Do', 'Summary': N.call, 'Status': 'Scheduled', 'Assigned To': /Boon Hong Chai/}); c.eq('Due Date', (await api.get('Activities', S.call, ['Due Date']))['Due Date'], new RegExp('^' + T.day(1) + ' 10:00'));
  await c.until('Leads', S.chance, {'Activity State': 'Planned'}, 60); await P.open('Leads', S.chance, 'My Pipeline'); c.eq('state on the phone', await P.value('Activity State'), 'Planned'); await P.shot('n18-planned');
}, {limit: 200});
await T.step(5, async c => {
  await P.home(); await P.menu('Orders', 'Sales'); P.use('Orders'); await P.start(); const r = await P.submit(); await P.shot('n18-refused'); c.refused('no customer', r, /Customer/); c.eq('sent to the server', r.calls.join(), ''); await P.cancel();
}, {limit: 120});
await T.step(6, async c => {
  if (!S.order) { await P.home(); await P.menu('Orders', 'Sales'); P.use('Orders'); await P.start(); await P.fill({'Customer': N.buyer}); await P.addRow('Order Lines', {'Product': N.lamp}, {confirm: false});
    await P.until(async () => /120/.test(await P.value('Unit Price')) && await P.value('Taxes'), 20); c.eq('Unit Price by itself', await P.value('Unit Price'), 120); c.eq('Unit by itself', await P.value('Unit'), 'Units'); c.eq('Taxes by itself', await P.value('Taxes'), '10% G');
    await P.fill({'Quantity': 3}); await P.until(async () => /360/.test(await P.value('Subtotal')), 10); c.eq('Subtotal on the line', await P.value('Subtotal'), 360); c.saved('line', await P.rowDone()); await P.shot('n18-lines');
    const r = await P.submit(); c.saved('quotation', r); S.order = r.rowId; }
  const late = !!S.delivery, v = await c.until('Orders', T.need('order'), {'Status': late ? /./ : 'Quotation', 'Number': /^S\d+/, 'Untaxed Amount': 360, 'Tax': 36, 'Total': 396}, 60); S.number = v.Number;
  await P.open('Orders', S.order, 'Quotations & Orders'); for (const [f, w] of Object.entries({'Untaxed Amount': 360, 'Tax': 36, 'Total': 396})) c.eq(f + ' on the phone', await P.value(f), w); if (!late) c.eq('Status on the phone', await P.value('Status'), 'Quotation'); c.eq('wider than the screen', (await P.wide()).join(' | '), '');
  const row = (await P.rows('Order Lines'))[0] || {}; await P.shot('n18-order'); c.eq('Product in the table of lines', row.Product, N.lamp); c.eq('Quantity in the table of lines', row.Quantity, 3);      // without opening the line
}, {limit: 200});
await T.step(7, async c => {
  if ((await api.get('Orders', T.need('order'), ['Status'])).Status === 'Quotation') { await P.open('Orders', S.order, 'Quotations & Orders'); const r = await P.press('Confirm'); c.saved('Confirm', r); }
  await c.until('Orders', S.order, {'Status': 'Sales Order'}, 60); const d = await c.lines('Orders', S.order, 'Deliveries', [{'Status': /Ready|Waiting/}], {secs: 170}); S.delivery = d[0] && d[0]._rowid; await c.lines('Transfers', T.need('delivery'), 'Operations', [{'Product': N.lamp, 'Demand': 3}], {secs: 30});
  await P.open('Orders', S.order, 'Quotations & Orders'); c.eq('Status on the phone', await P.value('Status'), 'Sales Order'); c.ok('Create Invoice is offered on the phone', (await P.buttons()).some(b => b.name === 'Create Invoice' && !b.off), 'buttons read');
  await P.home(); await P.menu('Orders', 'Sales'); await P.view('Quotations & Orders'); const k = await P.search(S.number), f = (k[0] || {fields: {}}).fields; await P.shot('n18-card'); c.eq('found by its number', k.map(x => x.title).join(), S.number); c.eq('Customer on the card', f.Customer, new RegExp(N.buyer)); c.eq('Total on the card', f.Total, 396); c.eq('Status on the card', f.Status, 'Sales Order');
}, {limit: 280});
await T.step(8, async c => {      // the computer page again
  P.on = false; await ems.open('Leads', T.need('chance')); await c.form({'Opportunity': N.chance, 'Expected Revenue': 1200, 'Contact': new RegExp(N.buyer), 'Salesperson': /Boon Hong Chai/, 'Activity State': 'Planned'});
  await ems.open('Orders', T.need('order'), 'Quotations & Orders'); await c.form({'Number': S.number, 'Status': 'Sales Order', 'Customer': new RegExp(N.buyer), 'Untaxed Amount': 360, 'Tax': 36, 'Total': 396});
  const pc = (await ems.buttons()).filter(b => b.enabled).map(b => b.name); await P.open('Orders', S.order, 'Quotations & Orders'); const ph = (await P.buttons()).filter(b => !b.off).map(b => b.name); P.on = false; c.eq('buttons that only the computer offers', pc.filter(x => !ph.includes(x)).join(), '');
  await c.rec('Orders', S.order, {'Tax Mode': 'Tax Excluded', 'Salesperson': /Boon Hong Chai/, 'Warehouse': 'Shah Alam Warehouse', 'Invoice Address': new RegExp(N.buyer), 'Delivery Address': new RegExp(N.buyer), 'Amounts in': 'RM', 'Pricelist': /./, 'Expiration': T.day(30), 'Quotation/Order Date': T.day(0), 'Shipping Policy': /As soon as possible/});
  await c.lines('Orders', S.order, 'Order Lines', [{'Product': N.lamp, 'Quantity': 3, 'Unit': 'Units', 'Unit Price': 120, 'Taxes': '10% G', 'Subtotal': 360}]);
}, {limit: 150});
await P.quit();
