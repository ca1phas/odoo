const C = T.from('E2E-MASTER-01').names, V = T.from('E2E-MASTER-02').names;
S.names = S.names || {jar: T.name('glass jar'), large: T.name('glass jar large'), eco: T.name('eco'), ref: T.name('jars'), first: T.name('first jars'), bad1: T.name('bad cost'), bad2: T.name('bad price')}; const N = S.names;
S.code = S.code || T.code('jarcode', 8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); S.bar = S.bar || T.code('jarbar', 13, '0123456789');
await T.step(1, async c => {
  for (const [label, v, re] of [['no name', {'Sales Price': 1}, /name/i], ['cost -1', {'Name': N.bad1, 'Cost': -1}, /cost of a product can.t be negative/i], ['price -1', {'Name': N.bad2, 'Sales Price': -1}, /greater than or equal to 0|at least 0/i]]) {
    await ems.startNew('Products', 'Products'); await ems.fill(v); const r = await ems.submit(); c.refused(label, r, re); await ems.cancelNew(); }
  c.eq('bad products stored', (await api.find('Products', N.bad1, ['Name'])).length + (await api.find('Products', N.bad2, ['Name'])).length, 0);
});
await T.step(2, async c => {
  if (!S.eco) { const r = await ems.create('Product Tags', {'Name': N.eco}, 'Product Tags'); c.saved('tag', r); S.eco = r.rowId; }
  await c.until('Product Tags', T.need('eco'), {'Color': /No color/i, 'Sequence': 10, 'Active': /1|on|true|yes/i}, 45);
  await ems.startNew('Product Tags', 'Product Tags'); await ems.fill({'Name': N.eco}); const r = await ems.submit(); c.refused('same name', r, /already|unique|duplicate|exists|repeat/i); await ems.cancelNew();
});
await T.step(3, async c => {
  if (!S.jar) { const r = await ems.create('Products', {'Name': N.jar, 'Sales': 'on', 'Purchase': 'on', 'Favorite': 'on', 'Unit': 'Units', 'Sales Price': 25, 'Cost': 10, 'Sales Taxes': '10% G', 'Purchase Taxes': '10% G', 'Category': 'Goods', 'Internal Reference': S.code, 'Tags': [N.eco], 'Malaysian classification code': '(022) Others', 'Sales Description': 'Hand-blown, 500 ml', 'Purchase Description': 'Pack in straw', 'Weight': 0.4}, 'Products'); c.saved('jar', r); S.jar = r.rowId; }
  const l = await c.lines('Products', T.need('jar'), 'Variants', [{'Product': N.jar}], {secs: 90}); S.jarV = l[0]._rowid;
  await c.until('Product Variants', S.jarV, {'Display Name': `[${S.code}] ${N.jar}`, 'Favorite': /1|on|true|yes/i}, 60);
  await ems.open('Product Variants', S.jarV); await c.form({'Sales Price': 25, 'Cost': 10, 'Weight': 0.4});
  for (const view of ['Products', 'List']) { await ems.list('Products', view); await ems.listRows(N.jar); await sleep(1500); const t = await page.locator('body').innerText(); c.ok('in view ' + view, t.includes(N.jar) && !/No result on|No records/i.test(t), 'not there'); }
  await ems.list('Products', 'MyInvois: classification missing'); const r = await ems.listRows(N.jar); c.ok('not in classification missing', !JSON.stringify(r).includes(N.jar), JSON.stringify(r).slice(0, 150));
});
await T.step(4, async c => {
  await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.jar}); const r = await ems.submit(); c.refused('same product name', r, /already|unique|duplicate|exists|repeat/i); await ems.cancelNew();
});
await T.step(5, async c => {
  const G = T.from('E2E-MASTER-02').glass; const gv = (await api.related('Products', G, 'Variants', ['Product']))[0]._rowid; S.glassV = gv;
  c.saved('barcode on jar', await ems.edit('Product Variants', T.need('jarV'), {'Barcode': S.bar})); await c.until('Product Variants', S.jarV, {'Barcode': S.bar}, 30);
  const r = await ems.edit('Product Variants', gv, {'Barcode': S.bar}); c.refused('same barcode on glass sheet', r, /already|unique|duplicate|exists|repeat/i); c.saw(JSON.stringify([r.errors, r.messages]).slice(0, 200)); await ems.discard();
  await sleep(5000); await c.rec('Product Variants', gv, {'Barcode': ''});
});
