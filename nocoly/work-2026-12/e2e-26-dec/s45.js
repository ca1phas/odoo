await T.step(4, async c => {
  if (!(await one(N.haf)).length) { const r = await imp('Contacts', 'Contacts', csv('contact-hafiz.csv', [['Name', 'Phone', 'Company'], [N.haf, '0123456789', N.co]]), 'imp-h', false, byName('Company')); c.saw('Company is proposed to be matched by Company ID; changed to: ' + S.map); }
  const h = await wait(N.haf); c.eq('one Hafiz', h.length, 1); S.haf = h[0]._rowid;
  await c.until('Contacts', S.haf, {'Company': N.co, 'Display Name': N.co + ', ' + N.haf, 'Phone': '+60123456789'}, 60);
  await c.lines('Contacts', T.need('co2'), 'Contacts', [{'Name': N.haf}], {secs: 45, exact: false});
}, {limit: 240});
await T.step(5, async c => {
  if (!(await one(N.cup, 'Products')).length) { const r = await imp('Products', 'Products', csv('products.csv', [['Name', 'Sales Price', 'Internal Reference'], [N.cup, '6.00', S.cupCode], [N.plate, '8.00', S.plateCode]]), 'imp-p'); c.saw('after import: ' + r.said); }
  for (const [name, price, code, key] of [[N.cup, 6, S.cupCode, 'cup'], [N.plate, 8, S.plateCode, 'plate']]) {
    const r = await wait(name, 'Products'); c.eq('one product ' + key, r.length, 1); S[key] = r[0]._rowid;
    await c.until('Products', S[key], {'Product Type': 'Goods', 'Unit': 'Units', 'Active': 'on', 'Sales': 'on', 'Track Inventory': 'on', 'Invoicing Policy': 'Ordered quantities', 'Sales Price': price, 'Internal Reference': code}, 60);
    let v = []; for (let i = 0; i < 30 && !v.length; i++) { v = await api.related('Products', S[key], 'Variants', ['Product']); if (!v.length) await sleep(2000); }
    c.eq('variants ' + key, v.length, 1); if (v.length) await c.until('Product Variants', v[0]._rowid, {'Internal Reference': code, 'Sales Price': price, 'Active': 'on'}, 60);
  }
}, {limit: 240});
