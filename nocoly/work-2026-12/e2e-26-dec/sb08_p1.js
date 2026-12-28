S.names = S.names || {cat: T.name('Lighting'), lamp: T.name('lamp'), finish: T.name('Finish'), cdesk: T.name('Choose a desk'), cextra: T.name('Choose an extra'), set: T.name('Desk set')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const quote = async (c, ref, buyer, rows) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': buyer, 'Customer Reference': T.name(ref)}); for (const r of rows) await ems.addRow('Order Lines', r); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
await T.step(1, async c => {
  if (!S.cat) { const r = await ems.create('Product Categories', {'Name': P.cat}, 'Categories'); c.saved('category', r); S.cat = r.rowId; }
  if (!S.finish) { const r = await ems.create('Attributes', {'Attribute': P.finish}, 'Attributes'); c.saved('attribute', r); S.finish = r.rowId; }
  if ((await api.related('Attributes', S.finish, 'Attribute Values', ['Value'])).length < 2) { await ems.open('Attributes', S.finish); c.saved('White', await ems.addRow('Attribute Values', {'Value': 'White'})); c.saved('Brass', await ems.addRow('Attribute Values', {'Value': 'Brass', 'Default Extra Price': 15})); const sv = await ems.save().catch(e => ({e: e.message})); }
  if (!S.lamp) { const r = await ems.create('Products', {'Name': P.lamp, 'Sales Price': 60, 'Cost': 30, 'Sales Taxes': '10% G', 'Unit': 'Units', 'Invoicing Policy': 'Ordered quantities', 'Weight': 1, 'Track Inventory': 'on', 'Category': P.cat}, 'Products'); c.saved('lamp', r); S.lamp = r.rowId; }
  if (!(await api.related('Products', S.lamp, 'Attributes', ['Attribute'])).length) { await ems.open('Products', S.lamp); await ems.tab('Attributes & Variants'); c.saved('finish on the lamp', await ems.addRow('Attributes', {'Attribute': P.finish, 'Values': ['White', 'Brass']})); await ems.save().catch(() => {}); }
  let v = []; for (let i = 0; i < 60; i++) { v = []; for (const r of await api.related('Products', S.lamp, 'Variants', [])) { const g = await api.get('Product Variants', r._rowid, ['Variant Values', 'Display Name', 'Sales Price', 'Active']); if (g['Variant Values'] && g.Active !== 'off') v.push({...g, _rowid: r._rowid}); } if (v.length === 2) break; await sleep(1500); }
  c.saw('the lamp without finish stands archived beside them, as in Odoo'); c.eq('variants in use', v.length, 2);
  const w = v.find(x => x['Variant Values'] === 'White'), b = v.find(x => x['Variant Values'] === 'Brass'); S.white = w['Display Name']; S.brass = b['Display Name']; S.whiteV = w._rowid; S.brassV = b._rowid;
  await c.until('Product Variants', S.whiteV, {'Sales Price': 60}, 60); await c.until('Product Variants', S.brassV, {'Sales Price': 75}, 60);
  for (const k of ['white', 'brass']) { if (!S[k + 'Q']) { const r = await ems.create('Stock', {'Product': S[k], 'Location': 'WH/Stock', 'Counted': 20}, 'Stock'); c.saved('stock ' + k, r); S[k + 'Q'] = r.rowId; }
    if (!num((await api.get('Stock', S[k + 'Q'], ['On Hand']))['On Hand'])) { await ems.open('Stock', S[k + 'Q']); c.saved('Apply ' + k, await ems.press('Apply')); } await c.until('Stock', S[k + 'Q'], {'On Hand': 20}, 90); }
}, {limit: 280});
await T.step(2, async c => {
  for (const [k, items, price] of [['cdesk', [[N.desk]], 500], ['cextra', [[N.chair], [S.brass, 5]], 75]]) {
    if (!S[k]) { const r = await ems.create('Product Combos', {'Combo Choice Name': P[k]}, 'All'); c.saved(k, r); S[k] = r.rowId; }
    const have = (await api.related('Product Combos', S[k], 'Combo Items', ['Product Variant'])).map(x => x['Product Variant']);
    if (have.length < items.length) { await ems.open('Product Combos', S[k]); for (const [p, more] of items) if (!have.includes(p)) c.saved('item ' + k, await ems.addRow('Combo Items', {'Product Variant': p, ...(more ? {'Extra Price Surcharge': more} : {})})); await ems.save().catch(() => {}); }
    await c.until('Product Combos', S[k], {'Combo Price': price}, 75); }
  if (!S.set) { const r = await ems.create('Products', {'Name': P.set, 'Product Type': 'Combo', 'Sales Price': 560, 'Combo Choices': [P.cdesk, P.cextra]}, 'Products'); c.saved('set', r); S.set = r.rowId; } c.saw('the flow gives the set Sales Taxes 10% G, but a combo has no tax field, as in Odoo (addons/account/views/product_view.xml: invisible for type combo): the taxes come from its products');
  await c.lines('Products', S.set, 'Combo Choices', [{'Combo Choice Name': P.cdesk}, {'Combo Choice Name': P.cextra}], {secs: 30}); await c.lines('Products', S.set, 'Variants', [{'Product': P.set}], {secs: 60});
}, {limit: 280});
