await T.step(6, async c => {
  const file = () => csv('products-2.csv', [['Name', 'Sales Price'], [N.bowl, '5.00'], [N.cup, '6.50'], ['', '7.00']]);
  const f = await deck('Inventory'), text = await check(f, 'Products', file()); c.has('summary', text, '3 rows, compared by Name with Products'); const g = await groups(f);
  c.eq('labels', Object.keys(g).join(), 'Already there 1,No Name 1,New 1'); c.eq('already there is the cup', (g['Already there 1'] || []).join(), /Import Cup/); c.eq('new is the bowl', (g['New 1'] || []).join(), /Import Bowl/);
  const before = (await api.find('Products', '', ['Name'], {where: {'Name': N.bowl}})).length;
  if (!before) { const r = await imp('Products', 'Products', file(), 'imp-b'); c.saw('after import: ' + r.said); }
  const bowl = await wait(N.bowl, 'Products'); c.eq('bowl', bowl.length, 1); await sleep(5000);
  c.eq('one cup', (await api.find('Products', '', ['Name', 'Sales Price'], {where: {'Name': N.cup}})).map(x => num(x['Sales Price'])).join(), '6');
  const nameless = (await api.find('Products', '', ['Name', 'Sales Price', 'Creation Time'], {pageSize: 100})).filter(x => !x.Name && num(x['Sales Price']) === 7); c.eq('no product without a name', nameless.length, 0);
}, {limit: 230});
