// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
if (!S.names) S.names = Object.fromEntries(Object.entries({gifts: 'gifts', food: 'food', paper: 'paper', night: 'night', mug: 'mug', glass: 'glass', tea: 'tea', coffee: 'coffee', postcard: 'postcard', wrapping: 'gift wrapping', radio: 'radio', honey: 'honey', tshirt: 't-shirt', size: 'Size', tip: 'tip', discount: 'discount', fee: 'service charge', R1: 'R-001', R2: 'R-002', R3: 'R-003', lotA: 'LOT-A', cup: 'cup', drink: 'drink', extra: 'extra', giftSet: 'gift set', noteRed: 'in red paper', noteSugar: 'no sugar', eatIn: 'eat in', delivery: 'delivery', pickup: 'pick-up', returns: 'returns', rm100: 'RM100', rm20: 'RM20', rm10: 'RM10', rm1: 'RM1', sen5: '5 sen', printer: 'kitchen printer', members: 'members', member: 'member', regular: 'regular', tourist: 'tourist'}).map(([k, v]) => [k, T.name(v)]));
const N = S.names;
await T.step(1, async c => {
  const make = async (key, v) => { if (S[key]) return; const r = await Till.make('POS Categories', v, 'All'); c.saved(key, r); S[key] = r.rowId; };
  await make('gifts', {'Category Name': N.gifts, 'Color': 'Blue'}); await make('food', {'Category Name': N.food, 'Color': 'Green'}); await make('paper', {'Category Name': N.paper, 'Color': 'Yellow', 'Parent Category': N.gifts});
  await c.rec('POS Categories', T.need('gifts'), {'Category Name': N.gifts, 'Color': 'Blue', 'Active': 'on'}); await c.rec('POS Categories', T.need('food'), {'Color': 'Green'}); await c.rec('POS Categories', T.need('paper'), {'Color': 'Yellow', 'Parent Category': N.gifts});
  await Till.fresh('POS Categories', 'All'); await ems.fill({'Category Name': N.night, 'Availability After (Hour)': 20, 'Availability Until (Hour)': 8}); c.refused('open from 20 until 8', await ems.submit(), /The Availability Until must be greater than Availability After/); await ems.cancelNew();
  c.eq('categories called night', (await api.find('POS Categories', N.night, ['Category Name'])).filter(x => x['Category Name'] === N.night).length, 0);
  await ems.open('POS Categories', S.gifts); const self = await Till.offers('Parent Category', N.gifts), other = await Till.offers('Parent Category', N.food); c.ok('gifts is not offered as its own parent', !self.includes(N.gifts), self.join(' | ') || 'nothing'); c.has('food is offered as a parent', other.join(' | '), N.food); await ems.discard();
}, {limit: 200});
const product = async (c, key, v) => { if (S[key]) return; await Till.fresh('Products', 'Products'); await ems.fill(v); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
const variant = async (c, key) => { const l = await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 60}); if (l.length === 1) S['v_' + key] = l[0]._rowid; };
await T.step(2, async c => {
  const p = (name, price, cost, tax, cat) => ({'Name': name, 'Sales Price': price, 'Cost': cost, 'Sales Taxes': tax, 'Available in POS': 'on', 'Point of Sale Category': cat});
  await product(c, 'mug', p(N.mug, 25, 10, '10% G', N.gifts)); await product(c, 'glass', p(N.glass, 30, 12, '10% G', N.gifts)); await product(c, 'tea', p(N.tea, 4.2, 1.5, '10% G', N.food)); await product(c, 'coffee', p(N.coffee, 6, 2, '10% G', N.food)); await product(c, 'postcard', p(N.postcard, 2, 0.5, '0% NA', N.paper));
  await product(c, 'wrapping', {'Name': N.wrapping, 'Product Type': 'Service', 'Sales Price': 8, 'Sales Taxes': '8% S', 'Available in POS': 'on', 'Point of Sale Category': N.paper});
  for (const [k, price, cost, tax, cat, type] of [['mug', 25, 10, '10% G', N.gifts], ['glass', 30, 12, '10% G', N.gifts], ['tea', 4.2, 1.5, '10% G', N.food], ['coffee', 6, 2, '10% G', N.food], ['postcard', 2, 0.5, '0% NA', N.paper], ['wrapping', 8, 0, '8% S', N.paper, 'Service']]) {
    await c.rec('Products', T.need(k), {'Name': N[k], 'Product Type': type || 'Goods', 'Sales Price': price, 'Cost': x => Math.abs(Number(x || 0) - cost) < 0.005, 'Sales': 'on', 'Available in POS': 'on', ...(type ? {} : {'Track Inventory': 'on'})});
    await c.lines('Products', S[k], 'Sales Taxes', [{'Tax Name': tax}]); await c.lines('Products', S[k], 'Point of Sale Category', [{'Category Name': cat}]); await variant(c, k);
  }
}, {limit: 420});
