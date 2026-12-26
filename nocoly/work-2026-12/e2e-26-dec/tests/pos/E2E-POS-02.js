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

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const N = S.names;
const product = async (c, key, v) => { if (S[key]) return; await Till.fresh('Products', 'Products'); await ems.fill(v); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
await T.step(3, async c => {
  const p = (name, price, cost, tax, cat, more) => ({'Name': name, 'Sales Price': price, 'Cost': cost, 'Sales Taxes': tax, 'Available in POS': 'on', 'Point of Sale Category': cat, ...more});
  await product(c, 'radio', p(N.radio, 150, 90, '10% G', N.gifts, {'Tracking': 'By Unique Serial Number'})); await product(c, 'honey', p(N.honey, 18, 9, '0% NA', N.food, {'Tracking': 'By Lots'})); await product(c, 'tshirt', p(N.tshirt, 40, 15, '10% G', N.gifts));
  if (!S.size) { const r = await Till.make('Attributes', {'Attribute': N.size}, 'Attributes'); c.saved('attribute Size', r); S.size = r.rowId; }
  const have = (await api.related('Attributes', T.need('size'), 'Attribute Values', ['Value'])).map(x => x.Value);
  if (have.length < 3) { await ems.open('Attributes', S.size); for (const v of ['S', 'M', 'L']) if (!have.includes(v)) c.saved('value ' + v, await Till.addRow('Attribute Values', {'Value': v})); }
  await c.lines('Attributes', S.size, 'Attribute Values', [{'Value': 'S'}, {'Value': 'M'}, {'Value': 'L'}], {secs: 20});
  if (!(await api.related('Products', T.need('tshirt'), 'Attributes', ['Attribute'])).length) { await ems.open('Products', S.tshirt); await ems.tab('Attributes & Variants'); c.saved('Size on the T-shirt', await Till.addRow('Attributes', {'Attribute': N.size, 'Values': ['S', 'M', 'L']})); }
  // the plain variant of before the sizes stays on the product, archived: # Variants counts the active ones
  await c.until('Products', S.tshirt, {'# Variants': 3}, 120);
  const v3 = await c.lines('Products', S.tshirt, 'Variants', ['S', 'M', 'L'].map(s => ({'Display Name': `${N.tshirt} (${s})`})), {exact: false, secs: 60});
  for (const s of ['S', 'M', 'L']) { const x = v3.find(r => r['Display Name'] === `${N.tshirt} (${s})`); if (x) { S['v_' + s] = x._rowid; await c.rec('Product Variants', x._rowid, {'Active': 'on', 'Variant Values': s}); } }
  for (const k of ['radio', 'honey']) { const l = await c.lines('Products', T.need(k), 'Variants', [{}], {secs: 60}); if (l.length === 1) S['v_' + k] = l[0]._rowid; }
  await c.rec('Products', S.radio, {'Tracking': 'By Unique Serial Number', 'Track Inventory': 'on', 'Sales Price': 150, 'Cost': 90}); await c.rec('Products', S.honey, {'Tracking': 'By Lots', 'Track Inventory': 'on', 'Sales Price': 18, 'Cost': 9});
  for (const [k, tax] of [['radio', '10% G'], ['honey', '0% NA'], ['tshirt', '10% G']]) await c.lines('Products', S[k], 'Sales Taxes', [{'Tax Name': tax}]);
  const extra = (await api.find('Template Attribute Values', 'L', ['Value', 'Product', 'Extra Price'], {where: {'Product': S.tshirt}})).find(x => x.Value === 'L'); c.ok('the T-shirt has its own value L', !!extra, extra && extra._rowid);
  if (Number(extra['Extra Price'] || 0) !== 10) c.saved('extra price 10.00 on L', await ems.edit('Template Attribute Values', extra._rowid, {'Extra Price': 10}));
  await c.until('Product Variants', T.need('v_L'), {'Sales Price': 50}, 90); await c.rec('Product Variants', T.need('v_S'), {'Sales Price': 40}); await c.rec('Product Variants', T.need('v_M'), {'Sales Price': 40});
}, {limit: 420});
// new variants begin at cost 0.00, as in Odoo (standard_price belongs to the variant): the cost of the flow is typed on each size
await T.step(4, async c => {
  for (const s of ['S', 'M', 'L']) if (Number((await api.get('Product Variants', T.need('v_' + s), ['Cost'])).Cost || 0) !== 15) c.saved(`cost of size ${s}`, await ems.edit('Product Variants', S['v_' + s], {'Cost': 15}));
  if (!S.mugCode) { const t = new Date(Date.now() + 8 * 3600e3).toISOString().replace(/\D/g, '').slice(4, 14); S.mugCode = '955' + t; S.packCode = '956' + t; }
  if (!(await api.related('Products', T.need('mug'), 'Packagings', ['Unit Name'])).some(x => x['Unit Name'] === 'Pack of 6')) c.saved('Pack of 6 on the mug', await ems.edit('Products', S.mug, {'Packagings': 'Pack of 6'}));
  await c.lines('Products', S.mug, 'Packagings', [{'Unit Name': 'Pack of 6'}], {secs: 20});
  if ((await api.get('Product Variants', T.need('v_mug'), ['Barcode'])).Barcode !== S.mugCode) c.saved('barcode of the mug', await ems.edit('Product Variants', S.v_mug, {'Barcode': S.mugCode}));
  if (!(await api.related('Product Variants', S.v_mug, 'Packaging Barcodes', ['Barcode'])).length) { await ems.open('Product Variants', S.v_mug); c.saved('barcode of the pack', await Till.addRow('Packaging Barcodes', {'Barcode': S.packCode, 'Unit': 'Pack of 6'})); }
  await c.rec('Product Variants', S.v_mug, {'Barcode': S.mugCode}); const pk = await c.lines('Product Variants', S.v_mug, 'Packaging Barcodes', [{'Barcode': S.packCode, 'Unit': 'Pack of 6'}], {secs: 20});
  if (pk[0]) await c.rec('Packaging Barcodes', pk[0]._rowid, {'Barcode': S.packCode, 'Unit': 'Pack of 6', 'Product': N.mug});
}, {limit: 240});

// ═══ part 3
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const N = S.names, B = T.from('E2E-POS-01');
await T.step(5, async c => {
  const make = async key => { if (S[key]) return; await Till.fresh('Products', 'Products'); await ems.fill({'Name': N[key], 'Product Type': 'Service', 'Sales Price': 0}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
  for (const k of ['tip', 'discount', 'fee']) await make(k);
  for (const k of ['tip', 'discount', 'fee']) { await c.rec('Products', T.need(k), {'Product Type': 'Service', 'Available in POS': 'off', 'Sales Price': x => Number(x || 0) === 0}); await c.lines('Products', S[k], 'Sales Taxes', []); const l = await c.lines('Products', S[k], 'Variants', [{}], {secs: 60}); if (l.length === 1) S['v_' + k] = l[0]._rowid; }
  const now = await api.get('POS Configs', B.shop, ['Tips', 'Global Discounts', 'Restrict Categories', 'Service Charge Product']);
  if (now.Tips !== 'on' || now['Restrict Categories'] !== 'on') {
    await ems.open('POS Configs', B.shop); await ems.fill({'Tips': 'on', 'Tip Product': N.tip, 'Global Discounts': 'on', 'Discount Product': N.discount, 'Discount Value': 10, 'Service Charge Product': N.fee, 'Restrict Categories': 'on', 'Available PoS Product Categories': [N.gifts, N.paper, N.food]}); c.saved('shop', await ems.save());
  }
  await c.rec('POS Configs', B.shop, {'Tips': 'on', 'Tip Product': N.tip, 'Global Discounts': 'on', 'Discount Product': N.discount, 'Discount Value': 10, 'Service Charge Product': N.fee, 'Restrict Categories': 'on'});
  await c.lines('POS Configs', B.shop, 'Available PoS Product Categories', [{'Category Name': N.gifts}, {'Category Name': N.paper}, {'Category Name': N.food}], {secs: 20});
}, {limit: 300});

// ═══ part 4
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const N = S.names;
await T.step(6, async c => {
  const lot = async (key, name, product) => { if (S[key]) return; const r = await Till.make('Lots & Serial Numbers', {'Lot/Serial Number': name, 'Product': product}, 'Lots & Serial Numbers'); c.saved(name, r); S[key] = r.rowId; };
  for (const k of ['R1', 'R2', 'R3']) await lot(k, N[k], N.radio); await lot('lotA', N.lotA, N.honey);
  const goods = [['mug', N.mug, 50], ['glass', N.glass, 20], ['tea', N.tea, 100], ['coffee', N.coffee, 50], ['S', `${N.tshirt} (S)`, 5], ['M', `${N.tshirt} (M)`, 5], ['L', `${N.tshirt} (L)`, 5], ['R1', N.radio, 1, N.R1], ['R2', N.radio, 1, N.R2], ['R3', N.radio, 1, N.R3], ['lotA', N.honey, 10, N.lotA]];
  for (const [key, product, qty, serial] of goods) {
    const id = 'st_' + key; if (!S[id]) { const r = await Till.make('Stock', {'Product': product, 'Location': 'WH/Stock', ...(serial ? {'Lot/Serial Number': serial} : {})}, 'Stock'); if (!r.ok) c.saved(`stock line of ${key}`, r); S[id] = r.rowId; }
    if (Number((await api.get('Stock', T.need(id), ['On Hand']))['On Hand'] || 0) === qty) continue;
    const no = await Till.count(S[id], qty); if (no) c.ok(`count of ${key}`, false, no);
  }
  for (const [key, , qty] of goods) { const w = await api.wait('Stock', T.need('st_' + key), 'On Hand', v => Number(v) === qty, 90); c.eq(`On Hand ${key}`, w.value, qty); }
  for (const [k, qty] of [['mug', 50], ['glass', 20], ['tea', 100], ['coffee', 50], ['S', 5], ['M', 5], ['L', 5], ['radio', 3], ['honey', 10], ['postcard', 0]]) { const w = await api.wait('Product Variants', T.need('v_' + k), 'On Hand', v => Number(v || 0) === qty, 90); c.eq(`product ${k}`, Number(w.value || 0), qty); }
  c.eq('stock lines of the postcard', (await api.find('Stock', '', ['On Hand'], {where: {'Product': S.v_postcard}})).length, 0);
}, {limit: 720});

// ═══ part 5
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const N = S.names, combos = {cup: {free: 1, max: 1, upsell: 'off', price: 25, items: [['mug', 0], ['glass', 5]]}, drink: {free: 1, max: 3, upsell: 'off', price: 4.2, items: [['tea', 0], ['coffee', 0]]}, extra: {free: 0, max: 1, upsell: 'on', price: 8, items: [['wrapping', 0]]}};
await T.step(7, async c => {
  for (const [k, x] of Object.entries(combos)) {
    if (!S[k]) { const r = await Till.make('Product Combos', {'Combo Choice Name': N[k], 'Is Upsell': x.upsell, 'Free Quantity': x.free, 'Maximum Quantity': x.max}, 'All'); c.saved(k, r); S[k] = r.rowId; }
    const have = (await api.related('Product Combos', T.need(k), 'Combo Items', ['Product Variant'])).map(r => r['Product Variant']);
    if (have.length < x.items.length) { await ems.open('Product Combos', S[k]); for (const [p, more] of x.items) if (!have.includes(N[p])) c.saved(`${p} in ${k}`, await Till.addRow('Combo Items', {'Product Variant': N[p], ...(more ? {'Extra Price Surcharge': more} : {})})); }
    await c.lines('Product Combos', S[k], 'Combo Items', x.items.map(([p, more]) => ({'Product Variant': N[p], 'Extra Price Surcharge': v => Number(v || 0) === more})), {secs: 20});
    await c.until('Product Combos', S[k], {'Free Quantity': x.free, 'Maximum Quantity': x.max, 'Is Upsell': x.upsell, 'Combo Price': x.price, 'Number of Products': x.items.length}, 60);
  }
}, {limit: 300});
await T.step(8, async c => {
  const no = async (k, v, label, rx) => { const r = await ems.edit('Product Combos', T.need(k), v); c.refused(label, r, rx); await ems.discard(); };
  await no('cup', {'Maximum Quantity': 0}, 'maximum 0', /The maximum quantity must be 1 or more\./); await no('cup', {'Free Quantity': 0}, 'nothing free', /The free quantity must be 1 or more\./);
  await no('cup', {'Free Quantity': 2, 'Maximum Quantity': 1}, '2 free, at most 1', /The free quantity cannot be more than the maximum quantity\./); await no('extra', {'Free Quantity': 1}, 'upsell with 1 free', /The free quantity of an upsell choice must be 0\./);
  await ems.open('Product Combos', S.cup); await c.form({'Free Quantity': 1, 'Maximum Quantity': 1}); await c.rec('Product Combos', S.extra, {'Free Quantity': 0, 'Maximum Quantity': 1});
}, {limit: 200});
await T.step(9, async c => {
  if (!S.giftSet) { await Till.fresh('Products', 'Products'); await ems.fill({'Name': N.giftSet, 'Product Type': 'Combo', 'Sales Price': 40}); await Till.choose('Combo Choices', [N.cup, N.drink, N.extra]); await ems.fill({'Available in POS': 'on', 'Point of Sale Category': N.gifts}); const r = await ems.submit(); c.saved('gift set', r); S.giftSet = r.rowId; }
  await c.rec('Products', T.need('giftSet'), {'Product Type': 'Combo', 'Sales Price': 40, 'Available in POS': 'on'}); await c.lines('Products', S.giftSet, 'Combo Choices', [{'Combo Choice Name': N.cup}, {'Combo Choice Name': N.drink}, {'Combo Choice Name': N.extra}], {secs: 20});
  const l = await c.lines('Products', S.giftSet, 'Variants', [{}], {secs: 60}); if (l.length === 1) S.v_giftSet = l[0]._rowid;
});
