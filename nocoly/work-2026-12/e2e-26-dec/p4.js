const N = S.names;
const copyRow = async () => { await ems.list('Products', 'List'); await ems.listRows(N.jar); await sleep(2000); await page.mouse.move(400, 227); await sleep(500); await page.mouse.click(260, 227); await sleep(1500);
  await page.locator('.hap-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible').getByText('Copy', {exact: true}).last().click(); await sleep(1500); await page.locator('.hap-modal:visible').getByRole('button', {name: 'OK'}).last().click(); await sleep(6000); };
await T.step(14, async c => {
  const all = async () => (await api.find('Products', N.jar, ['Name', 'Creation Time'])).filter(x => x._rowid !== S.jar);
  if (!S.copy) { const had = (await all()).map(x => x._rowid); await copyRow(); let n; for (let i = 0; i < 30 && !n; i++) { const l = await api.find('Products', '', ['Name', 'Creation Time', 'Internal Reference'], {where: {'Internal Reference': S.code}}); n = l.find(x => x._rowid !== S.jar && !had.includes(x._rowid)); if (!n) await sleep(1500); }
    c.ok('a copy was made', !!n, 'no second product with this reference'); c.saw('the copy is named "' + (n && n.Name) + '"'); S.copy = n && n._rowid; }
  if ((await api.get('Products', T.need('copy'), ['Name'])).Name !== N.large) c.saved('name of the copy', await ems.edit('Products', S.copy, {'Name': N.large}));
  await c.lines('Products', S.copy, 'Variants', [{'Product': N.large}], {secs: 75});
  await c.until('Products', S.copy, {'Product Type': 'Goods', 'Sales Price': 27.5, 'Cost': 11, 'Sales Taxes': /10% G/, 'Purchase Taxes': /10% G/, 'Category': /Goods/, 'Unit': 'Units', 'On Hand': x => !Number(x), 'Sold': x => !Number(x)}, 60);
  const v = (await api.related('Products', S.copy, 'Variants', ['Product']))[0]; await c.rec('Product Variants', v._rowid, {'Barcode': ''});
});
