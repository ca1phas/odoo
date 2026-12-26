const k = T.from('E2E-MASTER-01');
await T.step(8, async c => {
  const co = (await api.find('Contacts', '', ['Name'], {where: {'Name': k.names.co}}))[0]._rowid;
  let f = await view('Contacts'); await Deck.search(k.names.co); await f.locator('.dk-card:not(.ghost), .dk-row').filter({hasText: k.names.co}).first().click(); await f.locator('.dk-form').first().waitFor({timeout: 30000}); await Deck.quiet(); await sleep(2000);
  const statb = w => f.locator('[class*=stat]:visible').filter({hasText: w}).last(); const stat = async w => { const el = f.getByText(w, {exact: true}).first(); return (await el.evaluate(e => e.parentElement.innerText)).replace(/\s+/g, ' ').replace(w, '').trim(); };
  const app = await api.get('Contacts', co, ['Opportunity Count', 'Sales Order Count', 'Total Invoiced']); const onPage = {opp: await stat('Opportunities'), sales: await stat('Sales'), inv: await stat('Invoiced')};
  c.eq('Opportunities', onPage.opp, num(app['Opportunity Count'])); c.eq('Sales', onPage.sales, num(app['Sales Order Count'])); c.eq('Invoiced', onPage.inv, num(app['Total Invoiced']));
  await f.getByText('Sales', {exact: true}).and(f.locator(':not(.dk-nav *)')).last().click(); await sleep(2000); await Deck.quiet(); const rows = await Deck.rows(); c.eq('the list the button Sales opens has as many orders', rows.length, num(app['Sales Order Count']));
  c.saw('orders in the list: ' + rows.map(r => (r.Number || '') + ' ' + (r.Status || '')).join(', '));
  await ems.open('Contacts', co); await c.form({'Total Invoiced': num(app['Total Invoiced'])});
}, {limit: 235});
