const k = T.from('E2E-MASTER-01');
const confirmed = async () => { let sum = 0, n = 0; for (const x of (await api.find('Orders', '', ['Status'], {where: {'Customer': k.co}, pageSize: 200})).filter(y => y.Status === 'Sales Order')) { sum += num((await api.get('Orders', x._rowid, ['Untaxed Amount']))['Untaxed Amount']); n++; } return {sum, n}; };
await T.step(6, async c => {
  let f = await view('Sales'); await Deck.go('Reporting', 'Sales'); const i = f.locator('input[placeholder^="Search"]:visible').first(); await i.click(); await i.fill(kedai); await sleep(1500);
  await f.getByText('Search everything for:', {exact: false}).first().click(); await sleep(2500); await f.locator('button[title="Pivot"], button[aria-label="Pivot"]').first().click(); await sleep(4000);
  const want = await confirmed(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const m = t.match(/Untaxed Total(?: Untaxed Total)? Total ((?:RM [\d,.]+ ?)+)/);
  c.ok('report total = sum of the confirmed orders', m && Math.abs(num(m[1].trim().split(/(?=RM)/).pop()) - want.sum) < 0.005, `${m && m[1]} against ${want.sum} of ${want.n} confirmed orders`);
  const q = (await api.find('Orders', '', ['Status'], {where: {'Customer': k.co}, pageSize: 200})).filter(y => y.Status !== 'Sales Order').length; c.saw(`the customer also has ${q} orders that are not confirmed; the filter on the report is Sales Orders`);
}, {limit: 200});
await T.step(7, async c => {
  if ((await api.get('Leads', T.need('lead'), ['Status'])).Status !== 'Won') { let f = await view('CRM'); await column(f, 'Qualified'); const card = f.locator(`.dk-card[data-row="${S.lead}"]`); await card.scrollIntoViewIfNeeded(); await card.click(); await sleep(3000); await Deck.quiet(); await Deck.press('Won'); await sleep(1500); const d = await Deck.dialog(); if (d) { c.saw('window: ' + d.slice(0, 100)); await f.locator('.dk-dialog button', {hasText: /^\s*(Won|Mark Won|Confirm|OK)\s*$/}).last().click(); } }
  await c.until('Leads', S.lead, {'Status': 'Won', 'Stage': /^Won/}, 90);
  let f = await view('CRM'); const col = await column(f, 'Won'); c.ok('in the column of won deals', col.cards.some(x => x.includes(N.enq)), col.cards.length + ' cards');
}, {limit: 235});
