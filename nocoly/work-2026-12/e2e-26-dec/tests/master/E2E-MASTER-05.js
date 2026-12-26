// ═══ part 1
S.names = S.names || {size: T.name('size'), colour: T.name('colour'), fabric: T.name('fabric'), shirt: T.name('t-shirt'), ref: T.name('shirts')}; const N = S.names;
S.code = S.code || T.code('shirtcode', 8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); S.bar = S.bar || T.code('shirtbar', 13, '0123456789');
await T.step(1, async c => {
  for (const [key, name, type, vals] of [['size', N.size, 'Radio', [{'Value': 'S'}, {'Value': 'M'}, {'Value': 'L', 'Default Extra Price': 5}]], ['colour', N.colour, 'Color', [{'Value': 'Red', 'Color': '#ff0000'}, {'Value': 'Blue', 'Color': '#0000ff'}]]]) {
    if (!S[key]) { const r = await ems.create('Attributes', {'Attribute': name, 'Display Type': type}, 'Attributes'); c.saved(name, r); S[key] = r.rowId; }
    const have = (await api.related('Attributes', S[key], 'Attribute Values', ['Value'])).map(x => x.Value);
    for (const v of vals) if (!have.includes(v.Value)) { await ems.open('Attributes', S[key]); await ems.tab('Attribute Values'); c.saved('value ' + v.Value, await ems.addRow('Attribute Values', v)); }
    await ems.open('Attributes', S[key]); await ems.tab('Attribute Values'); let r = []; for (let i = 0; i < 15 && r.length < vals.length; i++) { await sleep(1000); r = await ems.rows('Attribute Values'); }
    c.eq(name + ' values in order', r.map(x => x.Value).join(), vals.map(v => v.Value).join()); }
  for (const [key, val, want] of [['size', 'S', false], ['colour', 'Red', true]]) { const v = (await api.related('Attributes', S[key], 'Attribute Values', ['Value'])).find(x => x.Value === val); S[key + val] = v._rowid; await ems.open('Attribute Values', v._rowid);
    for (const f of ['Color', 'Image']) c.eq(f + ' on a value of ' + key, await ems.visible(f), want); }
});
await T.step(2, async c => {
  if (!S.shirt) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.shirt, 'Sales': 'on', 'Purchase': 'on', 'Unit': 'Units', 'Sales Price': 30, 'Cost': 12}); await sleep(2000); for (const f of ['Sales Taxes', 'Purchase Taxes']) if (await (await ems.item(f)).loc.locator('.hap-select-clear').count()) await ems.fill({[f]: ''});
    await ems.tab('Attributes & Variants'); await ems.addRow('Attributes', {'Attribute': N.size, 'Values': ['S', 'M', 'L']}); await ems.addRow('Attributes', {'Attribute': N.colour, 'Values': ['Red', 'Blue']}); const r = await ems.submit(); c.saved('t-shirt', r); S.shirt = r.rowId; }
  let v = []; for (let i = 0; i < 80; i++) { v = await api.find('Product Variants', '', ['Variant Values', 'Active'], {where: {'Product': S.shirt}}); if (v.filter(x => /1|true|on|yes/i.test(x.Active) && x['Variant Values']).length === 6 && v.some(x => !x['Variant Values'] && !/1|true|on|yes/i.test(x.Active))) break; await sleep(1500); }
  S.v = {}; for (const x of v) if (x['Variant Values']) S.v[x['Variant Values']] = x._rowid; S.v = {...S.v};
  const act = v.filter(x => /1|true|on|yes/i.test(x.Active)); c.eq('active variants', act.length, 6); c.saw(act.map(x => x['Variant Values']).join(' / '));
  c.ok('plain variant archived', v.some(x => !x['Variant Values'] && !/1|true|on|yes/i.test(x.Active)), JSON.stringify(v.map(x => [x['Variant Values'], x.Active])).slice(0, 250));
  await ems.open('Products', S.shirt); c.ok('Cost gone from the product form', !(await ems.visible('Cost')), 'shown');
});
await T.step(3, async c => {
  const v = await api.find('Product Variants', '', ['Variant Values', 'Active'], {where: {'Product': T.need('shirt')}}); const got = [];
  for (const x of v.filter(x => x['Variant Values'])) { const r = await api.get('Product Variants', x._rowid, ['Sales Price', 'Cost']); got.push([x['Variant Values'], Number(r['Sales Price']), Number(r.Cost)]); }
  c.ok('price 30, L 35, cost 0', got.length === 6 && got.every(([n, p, k]) => p === (/\bL\b/.test(n) ? 35 : 30) && k === 0), JSON.stringify(got));
  await ems.list('Product Variants', 'Product Variants'); const r = await ems.listRows(N.shirt); c.ok('six rows in the list', r.length === 6, JSON.stringify(r).slice(0, 300));
});
