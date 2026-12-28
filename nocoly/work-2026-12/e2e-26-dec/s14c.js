const INST = T.from('E2E-MASTER-08').names.inst;
const ordersOf = () => api.find('Orders', '', ['Number', 'Customer', 'Status', 'Opportunity', 'Total'], {where: {'Opportunity': T.need('lead')}});
const btn = (f, n) => f.locator('button', {hasText: new RegExp('^\\s*' + n + '\\s*$')}).first();
await T.step(4, async c => {
  if (!(await ordersOf()).length) { let f = await view('CRM'); const card = f.locator(`.dk-card[data-row="${T.need('lead')}"]`); await column(f, 'Qualified'); await card.scrollIntoViewIfNeeded(); await card.click(); await sleep(3000); await Deck.quiet(); await Deck.press('New Quotation'); await Deck.press('Make Quotation'); }
  let o = []; for (let i = 0; i < 30 && !o.length; i++) { await sleep(2000); o = await ordersOf(); } c.eq('one quotation on the opportunity', o.length, 1); S.order = o[0]._rowid;
  await c.until('Orders', S.order, {'Status': 'Quotation', 'Customer': kedai, 'Opportunity': N.enq}, 60); S.number = (await api.get('Orders', S.order, ['Number'])).Number;
  let f = await view('Sales'); await Deck.go('Orders', 'Quotations'); c.has('filter of the list', (await f.locator('[class*=facet]:visible').allInnerTexts()).join(' '), 'My Quotations');
  const r = await Deck.search(S.number); c.ok('the quotation is in the list', r.some(x => x.Number === S.number && x.Customer === kedai), JSON.stringify(r[0] || r).slice(0, 150));
}, {limit: 235});
await T.step(5, async c => {
  let f = await view('Sales'); await Deck.go('Orders', 'Quotations'); await Deck.search(S.number); await Deck.openRow(S.number);
  if (!(await api.related('Orders', S.order, 'Order Lines', ['Product'])).length) { await btn(f, 'Edit').click(); await ems.page.locator('.hap-modal:visible .customFormItem, .mdModal:visible .customFormItem').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta('Orders'); await ems.addRow('Order Lines', {'Product': INST, 'Quantity': 1}); c.saved('line', await ems.save()); await ems.page.locator('.hap-modal:visible .hap-modal-close, .hap-modal:visible .icon-close').last().click().catch(() => {}); await sleep(1500); }
  await c.until('Orders', S.order, {'Untaxed Amount': 120, 'Tax': 9.6, 'Total': 129.6}, 60);
  if ((await api.get('Orders', S.order, ['Status'])).Status === 'Quotation') { f = await view('Sales'); await Deck.go('Orders', 'Quotations'); await Deck.search(S.number); await Deck.openRow(S.number); await Deck.press('Confirm'); await sleep(2000); const d = await Deck.dialog(); if (d) { c.saw('window: ' + d.slice(0, 120)); await f.locator('.dk-dialog button', {hasText: /^\s*(Confirm|OK|Yes)\s*$/}).last().click(); } }
  await c.until('Orders', S.order, {'Status': 'Sales Order'}, 90);
  const has = async (menu, item) => { await Deck.go(menu, item); const r = await Deck.search(S.number); return r.some(x => Object.values(x).includes(S.number)); };
  c.ok('in Orders > Orders', await has('Orders', 'Orders'), 'not listed'); c.ok('in Orders to Invoice', await has('To Invoice', 'Orders to Invoice'), 'not listed');
  await Deck.go('Orders', 'Orders'); await Deck.search(S.number); const fm = await Deck.openRow(S.number); c.eq('status bar', fm.on, 'Sales Order'); c.has('total on the page', fm.totals, 'RM 129.60');
  await ems.open('Orders', S.order); await c.form({'Status': 'Sales Order', 'Total': 129.6});
}, {limit: 235, again: true});
