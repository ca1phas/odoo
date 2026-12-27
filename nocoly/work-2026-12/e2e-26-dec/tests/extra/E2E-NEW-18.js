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
}, {limit: 200, again: true});
await T.step(5, async c => {
  await P.home(); await P.menu('Orders', 'Sales'); P.use('Orders'); await P.start(); const r = await P.submit(); await P.shot('n18-refused'); c.refused('no customer', r, /Customer/); c.eq('sent to the server', r.calls.join(), ''); await P.cancel();
}, {limit: 120});
await T.step(6, async c => {
  if (!S.order) { await P.home(); await P.menu('Orders', 'Sales'); P.use('Orders'); await P.start(); await P.fill({'Customer': N.buyer}); await P.addRow('Order Lines', {'Product': N.lamp}); await P.shot('n18-line'); log('rows', await P.page.locator('.mobileSubList:visible').innerText().catch(() => '')); }
}, {limit: 150});
