// ═══ part 1
S.names = S.names || {recv: T.name('Phone Receiver'), box: T.name('phone box')}; const N = S.names;
const zero = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) === 0, press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v || Date.now() - t0 > secs * 1000) return v; } };
await T.step(1, async c => {      // on the computer page
  if (!S.recv) { const r = await ems.create('Contacts', {'Name': N.recv, 'Country': 'Malaysia', 'City': 'Shah Alam'}, 'Contacts'); c.saved('customer', r); S.recv = r.rowId; }
  if (!S.box) { const r = await ems.create('Products', {'Name': N.box, 'Sales Price': 15, 'Track Inventory': 'on'}, 'Products'); c.saved('product', r); S.box = r.rowId; } await c.lines('Products', T.need('box'), 'Variants', [{'Product': N.box}], {secs: 60});
  if (!S.boxQ) { const r = await ems.create('Stock', {'Product': N.box, 'Location': 'WH/Stock', 'Counted': 10}, 'Stock'); c.saved('stock line', r); S.boxQ = r.rowId; }
  if (zero((await api.get('Stock', T.need('boxQ'), ['On Hand']))['On Hand'])) { await ems.open('Stock', S.boxQ); await press(c, 'Apply'); } await c.until('Stock', S.boxQ, {'On Hand': 10, 'Free To Use': 10}, 90);
  if (!S.order) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.recv}); await ems.addRow('Order Lines', {'Product': N.box, 'Quantity': 4}); const r = await ems.submit(); c.saved('order', r); S.order = r.rowId; }
  if (/^Quotation/.test((await api.get('Orders', T.need('order'), ['Status'])).Status)) { await poll(async () => Number((await api.get('Orders', S.order, ['Untaxed Amount']))['Untaxed Amount']) === 60, 40); await ems.open('Orders', S.order); await press(c, 'Confirm'); } S.number = (await c.until('Orders', S.order, {'Status': 'Sales Order', 'Number': /^S/}, 120)).Number;
  if (!S.out) S.out = ((await poll(async () => { const l = await api.related('Orders', S.order, 'Deliveries', []); return l.length ? l : null; }, 170)) || [{}])[0]._rowid;
  await c.until('Transfers', T.need('out'), {'Status': 'Ready', 'Source Document': S.number, 'Source Location': 'WH/Stock', 'Contact': new RegExp(N.recv)}, 170); await c.lines('Orders', S.order, 'Deliveries', [{'Status': 'Ready'}]); await c.lines('Transfers', S.out, 'Detailed Operations', [{'Product': N.box, 'Quantity': 4, 'From': 'WH/Stock'}], {secs: 60}); await c.until('Stock', S.boxQ, {'On Hand': 10, 'Reserved': 4, 'Free To Use': 6}, 60);
}, {limit: 480});

// ═══ part 2
const N = S.names; const P = await process.mainModule.require(path.join(L.ROOT, 'lib/phone.js'))(ems, api, L); const q = P.page, num = x => Number(String(x || '').replace(/[^\d.-]/g, ''));
const deliveries = async () => { await P.home(); await P.unfold('Operations', 'Inventory', 'Transfers'); await P.menu('Transfers', 'Inventory'); await P.view('Deliveries'); P.use('Transfers'); return P.search(S.number); };
await T.step(2, async c => {      // the Operation Deck on the phone; its pages are drawn in a frame of their own
  await P.home(); await P.menu('Operation Deck', 'Dashboards'); await P.view('Inventory'); const fr = () => q.frames().find(f => /widgetview/.test(f.url())), text = async () => ((await fr()?.locator('body').innerText().catch(() => '')) || '').replace(/\s+/g, ' ');
  await P.until(async () => /To Deliver|To Receive/.test(await text()), 60); await P.idle(1200, 20000); const t = await text(); c.has('page', t, 'Inventory Overview'); c.ok('no errors, no empty numbers', !/NaN|undefined|error|failed/i.test(t) && !/[—–] To /.test(t), t.slice(0, 120)); c.ok('fits the width', await fr().evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'width of the page');
  const card = fr().locator('.dk-bcard').filter({has: fr().locator('.title', {hasText: /^\s*Deliveries\s*$/})}).filter({has: fr().locator('.dk-bsub', {hasText: 'Shah Alam Warehouse'})}).first(), b = card.locator('.dk-btn.primary').first(); await b.scrollIntoViewIfNeeded(); const n = num(await b.innerText()); c.ok('a number of deliveries to handle', n > 0, await b.innerText()); await P.shot('n20-deck');
  await b.tap(); await P.until(async () => /Deliveries [–-] Ready/.test(await text()), 30); await P.idle(900, 15000); const l = await text(), m = l.match(/(\d+)-(\d+) \/ (\d+)/) || []; c.has('the list of the ready deliveries', l, 'Shah Alam: Deliveries'); c.ok('as many as the card said', Math.abs(num(m[3]) - n) <= 5, `${n} on the card, ${m[3]} in the list`); const st = await fr().locator('.dk-card .dk-badge').allInnerTexts(); c.ok('all Ready', st.length > 0 && st.every(x => /Ready/.test(x)), [...new Set(st)].join()); c.ok('the list fits the width', await fr().evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'width of the list'); await P.shot('n20-decklist');
  // the round + of the platform lies over the deck here, because this user owns the app; none of the 34 roles may add a page of the deck (read 27 Dec 2026)
}, {limit: 200});
await T.step(3, async c => {
  const k = await deliveries(); c.eq('found by the number of the order', k.length, 1); const f = (k[0] || {fields: {}}).fields; c.eq('Status on the card', f.Status, 'Ready'); c.eq('Contact on the card', f.Contact, new RegExp(N.recv)); c.eq('Source Document on the card', f['Source Document'], S.number); S.ref = k[0].title;
  await P.tapCard(S.ref); c.eq('Status', await P.value('Status'), 'Ready'); c.eq('Contact', await P.value('Contact'), new RegExp(N.recv)); await P.tab('Operations'); const o = await P.related('Operations'), d = await P.related('Detailed Operations'); c.eq('one line', o.length + ' / ' + d.length, '1 / 1'); c.eq('asked for and reserved', o[0], new RegExp(N.box + '.* 4 4$')); c.eq('the line to pick', d[0], new RegExp(N.box + ' 4')); c.eq('wider than the screen', (await P.wide()).join(' | '), ''); await P.shot('n20-lines');
}, {limit: 150});
await T.step(4, async c => {
  const line = async () => (await api.related('Transfers', S.out, 'Detailed Operations', ['Quantity']))[0]; const id = (await line())._rowid;
  await deliveries(); await P.tapCard(T.need('ref')); await P.tab('Operations'); await P.openRow('Detailed Operations', N.box); await P.edit(); await P.fill({'Quantity': -1}); const r = await P.save(); await P.shot('n20-minus'); c.refused('-1', r, /negative/i); c.ok('nothing stored after -1', Number((await line()).Quantity) >= 3, (await line()).Quantity);
  await P.fill({'Quantity': 3}); const r3 = await P.save(); c.saved('3', r3); await c.until(L.fieldOf(L.wsMeta('Transfers'), 'Detailed Operations').dataSource, id, {'Quantity': 3}, 30); P.use('Transfers'); await P.tab('Operations'); c.eq('back on the delivery, the line shows', await P.until(async () => (await P.related('Detailed Operations')).find(x => x.includes(N.box + ' 3')), 10) || (await P.related('Detailed Operations'))[0], new RegExp(N.box + ' 3')); await P.shot('n20-three');      // Save closes the line
  await P.open('Transfers', S.out, 'Deliveries'); await P.tab('Operations'); c.eq('and after opening it anew', (await P.related('Detailed Operations'))[0], new RegExp(N.box + ' 3'));
}, {limit: 200});

// ═══ part 3
const N = S.names; const P = await process.mainModule.require(path.join(L.ROOT, 'lib/phone.js'))(ems, api, L); const q = P.page; const num = x => Number(String(x || '').replace(/[^\d.-]/g, ''));
const deliveries = async () => { await P.home(); await P.unfold('Operations', 'Inventory', 'Transfers'); await P.menu('Transfers', 'Inventory'); await P.view('Deliveries'); P.use('Transfers'); return P.search(S.number); };
const names = async () => (await P.buttons()).filter(b => !b.off).map(b => b.name);
await T.step(5, async c => {
  if ((await api.get('Transfers', T.need('out'), ['Status'])).Status === 'Ready') {
    await deliveries(); await P.tapCard(T.need('ref')); if (!(await names()).includes('Create Backorder')) { const r = await P.press('Validate'); c.saved('Validate', r); }
    const offered = await P.until(async () => { await P.open('Transfers', S.out, 'Deliveries'); return (await names()).includes('Create Backorder'); }, 90); c.ok('Create Backorder is offered on the phone', offered, (await names()).join(', ')); const said = await P.has('Stock Validation Message') ? await P.value('Stock Validation Message') : ''; log('the app says', said); c.saw('the record says: ' + said); await P.shot('n20-choice');
    c.eq('nothing posted before the choice', (await api.get('Transfers', S.out, ['Status'])).Status, 'Ready'); c.eq('On Hand before the choice', num((await api.get('Stock', T.need('boxQ'), ['On Hand']))['On Hand']), 10);
    const r = await P.press('Create Backorder'); c.saved('Create Backorder', r); }
  await c.until('Transfers', S.out, {'Status': 'Done'}, 120); await c.until('Stock', T.need('boxQ'), {'On Hand': 7}, 90);
  const back = await P.until(async () => (await api.related('Orders', S.order, 'Deliveries', ['Reference', 'Status', 'Source Document'])).find(x => x._rowid !== S.out), 120); S.back = back && back._rowid; await c.until('Transfers', T.need('back'), {'Status': 'Ready', 'Backorder Of': S.ref}, 90); await c.lines('Transfers', S.back, 'Detailed Operations', [{'Product': N.box, 'Quantity': 1}], {secs: 60});
  await P.open('Transfers', S.out, 'Deliveries'); c.eq('Status on the phone', await P.value('Status'), 'Done'); await P.shot('n20-done');
}, {limit: 400});
await T.step(6, async c => {
  if ((await api.get('Transfers', T.need('back'), ['Status'])).Status !== 'Done') { const k = await deliveries(); c.eq('both deliveries found', k.length, 2); const open = k.find(x => x.fields.Status === 'Ready'); c.ok('the open one can be told by its card', !!open, k.map(x => x.title + ' ' + x.fields.Status).join(', ')); await P.tapCard(open.title); c.eq('names the first delivery', await P.value('Backorder Of'), new RegExp(S.ref)); const r = await P.press('Validate'); c.saved('Validate', r); }
  await c.until('Transfers', S.back, {'Status': 'Done'}, 120); await c.until('Stock', T.need('boxQ'), {'On Hand': 6, 'Reserved': x => num(x) === 0}, 90); await P.open('Transfers', S.back, 'Deliveries'); c.eq('Status on the phone', await P.value('Status'), 'Done');
}, {limit: 300});
await T.step(7, async c => {      // the computer page
  P.on = false; await c.until('Orders', T.need('order'), {'Delivery Status': 'Fully Delivered'}, 90); await ems.open('Orders', S.order, 'Quotations & Orders'); await c.form({'Number': S.number, 'Delivery Status': 'Fully Delivered'}); await c.lines('Orders', S.order, 'Order Lines', [{'Product': N.box, 'Quantity': 4, 'Quantity Delivered': 4}], {secs: 60}); await c.lines('Orders', S.order, 'Deliveries', [{'Reference': S.ref, 'Status': 'Done'}, {'Status': 'Done'}]);
}, {limit: 150});
await P.quit();
