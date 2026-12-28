// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
if (!S.names) S.names = Object.fromEntries(Object.entries({gifts: 'gifts', food: 'food', paper: 'paper', night: 'night', mug: 'mug', glass: 'glass', tea: 'tea', coffee: 'coffee', postcard: 'postcard', wrapping: 'gift wrapping', radio: 'radio', honey: 'honey', tshirt: 't-shirt', size: 'Size', tip: 'tip', discount: 'discount', fee: 'service charge', R1: 'R-001', R2: 'R-002', R3: 'R-003', lotA: 'LOT-A', cup: 'cup', drink: 'drink', extra: 'extra', giftSet: 'gift set', noteRed: 'in red paper', noteSugar: 'no sugar', eatIn: 'eat in', delivery: 'delivery', pickup: 'pick-up', returns: 'returns', rm100: 'RM100', rm20: 'RM20', rm10: 'RM10', rm1: 'RM1', sen5: '5 sen', printer: 'kitchen printer', members: 'members', member: 'member', regular: 'regular', tourist: 'tourist'}).map(([k, v]) => [k, T.name(v)]));
const N = S.names;
await T.step(1, async c => {
  const make = async (t, [key, v]) => { if (S[key]) return; const r = await t.make('POS Categories', v, 'All'); c.saved(key, r); S[key] = r.rowId; };
  await Till.share([['gifts', {'Category Name': N.gifts, 'Color': 'Blue'}], ['food', {'Category Name': N.food, 'Color': 'Green'}]], make); await make(Till, ['paper', {'Category Name': N.paper, 'Color': 'Yellow', 'Parent Category': N.gifts}]);
  await c.rec('POS Categories', T.need('gifts'), {'Category Name': N.gifts, 'Color': 'Blue', 'Active': 'on'}); await c.rec('POS Categories', T.need('food'), {'Color': 'Green'}); await c.rec('POS Categories', T.need('paper'), {'Color': 'Yellow', 'Parent Category': N.gifts});
  await Till.fresh('POS Categories', 'All'); await ems.fill({'Category Name': N.night, 'Availability After (Hour)': 20, 'Availability Until (Hour)': 8}); c.refused('open from 20 until 8', await ems.submit(), /The Availability Until must be greater than Availability After/); await ems.cancelNew();
  c.eq('categories called night', (await api.find('POS Categories', N.night, ['Category Name'])).filter(x => x['Category Name'] === N.night).length, 0);
  await ems.open('POS Categories', S.gifts); const self = await Till.offers('Parent Category', N.gifts), other = await Till.offers('Parent Category', N.food); c.ok('gifts is not offered as its own parent', !self.includes(N.gifts), self.join(' | ') || 'nothing'); c.has('food is offered as a parent', other.join(' | '), N.food); await ems.discard();
}, {limit: 200});
const product = async (t, c, key, v) => { if (S[key]) return; const r = await t.make('Products', v, 'Products'); c.saved(key, r); S[key] = r.rowId; };
const variant = async (c, key) => { const l = await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 60}); if (l.length === 1) S['v_' + key] = l[0]._rowid; };
await T.step(2, async c => {
  const p = (name, price, cost, tax, cat) => ({'Name': name, 'Sales Price': price, 'Cost': cost, 'Sales Taxes': tax, 'Available in POS': 'on', 'Point of Sale Category': cat});
  // two windows of the same user: eleven articles take a while
  await Till.share([['mug', p(N.mug, 25, 10, '10% G', N.gifts)], ['glass', p(N.glass, 30, 12, '10% G', N.gifts)], ['tea', p(N.tea, 4.2, 1.5, '10% G', N.food)], ['coffee', p(N.coffee, 6, 2, '10% G', N.food)], ['postcard', p(N.postcard, 2, 0.5, '0% NA', N.paper)],
    ['wrapping', {'Name': N.wrapping, 'Product Type': 'Service', 'Sales Price': 8, 'Sales Taxes': '8% S', 'Available in POS': 'on', 'Point of Sale Category': N.paper}]], (t, [k, v]) => product(t, c, k, v));
  for (const [k, price, cost, tax, cat, type] of [['mug', 25, 10, '10% G', N.gifts], ['glass', 30, 12, '10% G', N.gifts], ['tea', 4.2, 1.5, '10% G', N.food], ['coffee', 6, 2, '10% G', N.food], ['postcard', 2, 0.5, '0% NA', N.paper], ['wrapping', 8, 0, '8% S', N.paper, 'Service']]) {
    await c.rec('Products', T.need(k), {'Name': N[k], 'Product Type': type || 'Goods', 'Sales Price': price, 'Cost': x => Math.abs(Number(x || 0) - cost) < 0.005, 'Sales': 'on', 'Available in POS': 'on', ...(type ? {} : {'Track Inventory': 'on'})});
    await c.lines('Products', S[k], 'Sales Taxes', [{'Tax Name': tax}]); await c.lines('Products', S[k], 'Point of Sale Category', [{'Category Name': cat}]); await variant(c, k);
  }
}, {limit: 420});

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const N = S.names;
const product = async (t, c, key, v) => { if (S[key]) return; const r = await t.make('Products', v, 'Products'); c.saved(key, r); S[key] = r.rowId; };
await T.step(3, async c => {
  const p = (name, price, cost, tax, cat, more) => ({'Name': name, 'Sales Price': price, 'Cost': cost, 'Sales Taxes': tax, 'Available in POS': 'on', 'Point of Sale Category': cat, ...more});
  const sizes = async t => {
    if (!S.size) { const r = await t.make('Attributes', {'Attribute': N.size}, 'Attributes'); c.saved('attribute Size', r); S.size = r.rowId; }
    const have = (await t.api.related('Attributes', T.need('size'), 'Attribute Values', ['Value'])).map(x => x.Value);
    if (have.length < 3) { await t.ems.open('Attributes', S.size); for (const v of ['S', 'M', 'L']) if (!have.includes(v)) c.saved('value ' + v, await t.addRow('Attribute Values', {'Value': v})); }
  };
  await Till.share([t => product(t, c, 'radio', p(N.radio, 150, 90, '10% G', N.gifts, {'Tracking': 'By Unique Serial Number'})), sizes, t => product(t, c, 'honey', p(N.honey, 18, 9, '0% NA', N.food, {'Tracking': 'By Lots'})), t => product(t, c, 'tshirt', p(N.tshirt, 40, 15, '10% G', N.gifts))], (t, f) => f(t));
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
  await Till.share(['S', 'M', 'L'], async (t, s) => { if (Number((await t.api.get('Product Variants', T.need('v_' + s), ['Cost'])).Cost || 0) !== 15) c.saved(`cost of size ${s}`, await t.ems.edit('Product Variants', S['v_' + s], {'Cost': 15})); });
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
  await Till.share(['tip', 'discount', 'fee'], async (t, k) => { if (S[k]) return; const r = await t.make('Products', {'Name': N[k], 'Product Type': 'Service', 'Sales Price': 0}, 'Products'); c.saved(k, r); S[k] = r.rowId; });
  for (const k of ['tip', 'discount', 'fee']) { await c.rec('Products', T.need(k), {'Product Type': 'Service', 'Available in POS': 'off', 'Sales Price': x => Number(x || 0) === 0}); await c.lines('Products', S[k], 'Sales Taxes', []); const l = await c.lines('Products', S[k], 'Variants', [{}], {secs: 60}); if (l.length === 1) S['v_' + k] = l[0]._rowid; }
  // a run of this flow alone finds the goods of the run before on the shop: its own take their place
  if ((await api.get('POS Configs', B.shop, ['Tip Product']))['Tip Product'] !== N.tip) {
    await ems.open('POS Configs', B.shop); await ems.fill({'Tips': 'on', 'Global Discounts': 'on', 'Restrict Categories': 'on'}); if (await Till.chosen('Available PoS Product Categories')) await ems.fill({'Available PoS Product Categories': ''});
    await ems.fill({'Tip Product': N.tip, 'Discount Product': N.discount, 'Discount Value': 10, 'Service Charge Product': N.fee, 'Available PoS Product Categories': [N.gifts, N.paper, N.food]}); c.saved('shop', await ems.save());
  }
  await c.rec('POS Configs', B.shop, {'Tips': 'on', 'Tip Product': N.tip, 'Global Discounts': 'on', 'Discount Product': N.discount, 'Discount Value': 10, 'Service Charge Product': N.fee, 'Restrict Categories': 'on'});
  await c.lines('POS Configs', B.shop, 'Available PoS Product Categories', [{'Category Name': N.gifts}, {'Category Name': N.paper}, {'Category Name': N.food}], {secs: 20});
}, {limit: 300});

// ═══ part 4
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const N = S.names, B = T.from('E2E-POS-01'), SHOP = B.names.shop, combos = {cup: {free: 1, max: 1, upsell: 'off', price: 25, items: [['mug', 0], ['glass', 5]]}, drink: {free: 1, max: 3, upsell: 'off', price: 4.2, items: [['tea', 0], ['coffee', 0]]}, extra: {free: 0, max: 1, upsell: 'on', price: 8, items: [['wrapping', 0]]}};
// The opening stock of step 6 takes longest: two windows of the same user count it while the main window goes on with steps 7 to 12. Step 6 stands at the end and looks at it.
const goods = [['mug', N.mug, 50], ['glass', N.glass, 20], ['tea', N.tea, 100], ['coffee', N.coffee, 50], ['S', `${N.tshirt} (S)`, 5], ['M', `${N.tshirt} (M)`, 5], ['L', `${N.tshirt} (L)`, 5], ['R1', N.radio, 1, N.R1], ['R2', N.radio, 1, N.R2], ['R3', N.radio, 1, N.R3], ['lotA', N.honey, 10, N.lotA]], trouble = [];
const said = r => [...(r.errors || []), ...(r.messages || [])].join(' · ');
const lot = async (t, [k, p]) => { if (S[k]) return; const r = await t.make('Lots & Serial Numbers', {'Lot/Serial Number': N[k], 'Product': p}, 'Lots & Serial Numbers'); if (r.ok) S[k] = r.rowId; else trouble.push(`${N[k]}: ${said(r)}`); };
const line = async (t, [key, product, qty, serial]) => {
  const id = 'st_' + key; if (!S[id]) { const r = await t.make('Stock', {'Product': product, 'Location': 'WH/Stock', ...(serial ? {'Lot/Serial Number': serial} : {})}, 'Stock'); if (!r.ok) { trouble.push(`stock line of ${key}: ${said(r)}`); return; } S[id] = r.rowId; }
  if (Number((await t.api.get('Stock', S[id], ['On Hand']))['On Hand'] || 0) === qty) return; const no = await t.count(S[id], qty); if (no) trouble.push(`${key}: ${no}`);
};
const stock = T.done[6] === 'pass' || (T.upto && T.upto < 6) ? Promise.resolve('') : Till.behind([['R1', N.radio], ['R2', N.radio], ['R3', N.radio], ['lotA', N.honey]], lot).then(bad => bad || Till.behind(goods, line));
await T.step(7, async c => {
  await Till.share(Object.entries(combos), async (t, [k, x]) => {
    if (!S[k]) { const r = await t.make('Product Combos', {'Combo Choice Name': N[k], 'Is Upsell': x.upsell, 'Free Quantity': x.free, 'Maximum Quantity': x.max}, 'All'); c.saved(k, r); S[k] = r.rowId; }
    const have = (await t.api.related('Product Combos', T.need(k), 'Combo Items', ['Product Variant'])).map(r => r['Product Variant']);
    if (have.length < x.items.length) { await t.ems.open('Product Combos', S[k]); for (const [p, more] of x.items) if (!have.includes(N[p])) c.saved(`${p} in ${k}`, await t.addRow('Combo Items', {'Product Variant': N[p], ...(more ? {'Extra Price Surcharge': more} : {})})); }
  }, 1);
  for (const [k, x] of Object.entries(combos)) {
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
const formOpen = async () => (await ems.page.locator('.workSheetNewRecord:visible').count()) > 0;
await T.step(10, async c => {
  for (const k of ['noteRed', 'noteSugar']) if (!S[k]) { const r = await Till.make('POS Notes', {'Note Text': N[k], 'Linked POS Terminals': SHOP}, 'All'); c.saved(k, r); S[k] = r.rowId; }
  for (const k of ['noteRed', 'noteSugar']) { await c.rec('POS Notes', T.need(k), {'Note Text': N[k]}); await c.lines('POS Notes', S[k], 'Linked POS Terminals', [{'Point of Sale Name': SHOP}]); }
  await Till.fresh('POS Notes', 'All'); await ems.fill({'Note Text': N.noteRed, 'Linked POS Terminals': SHOP}); c.refused('the same note again', await ems.submit(), /Note Text|already|exist|duplicate/i); if (await formOpen()) await ems.cancelNew();
  c.eq('notes with this text', (await api.find('POS Notes', N.noteRed, ['Note Text'])).filter(x => x['Note Text'] === N.noteRed).length, 1);
});
await T.step(11, async c => {
  const start = async label => { await Till.fresh('POS Presets', 'All'); await ems.fill({'Preset Label': label, 'Linked POS Terminals': SHOP}); };
  if (!S.eatIn) { await start(N.eatIn); await ems.fill({'Apply Service Fee': 'on'}); c.refused('a fee without type and amount', await ems.submit(), /Service Fee/); await ems.fill({'Service Fee Type': 'Percentage (%)', 'Service Fee Amount': 10}); const r = await ems.submit(); c.saved('eat in', r); S.eatIn = r.rowId; }
  if (!S.delivery) { await start(N.delivery); await ems.fill({'Customer Identification': 'Customer Address'}); const r = await ems.submit(); c.saved('delivery', r); S.delivery = r.rowId; }
  if (!S.pickup) {
    await start(N.pickup); await ems.fill({'Manage Orders by Time': 'on', 'Work from': '18:00', 'Work to': '09:00'}); c.refused('starts after it ends', await ems.submit(), /start|before|Work/i);
    await ems.fill({'Work from': '08:00', 'Work to': '22:00', 'Slots per Interval': 0}); c.refused('0 slots', await ems.submit(), /Slots|above 0|more/i);
    await ems.fill({'Slots per Interval': 1, 'Interval (Minutes)': 20, 'Days of Week': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']}); const r = await ems.submit(); c.saved('pick-up', r); S.pickup = r.rowId;
  }
  if (!S.returns) { await start(N.returns); await ems.fill({'Return Mode': 'on'}); const r = await ems.submit(); c.saved('returns', r); S.returns = r.rowId; }
  await c.rec('POS Presets', T.need('eatIn'), {'Preset Label': N.eatIn, 'Apply Service Fee': 'on', 'Service Fee Type': 'Percentage (%)', 'Service Fee Amount': 10}); await c.rec('POS Presets', T.need('delivery'), {'Customer Identification': 'Customer Address'});
  await c.rec('POS Presets', T.need('pickup'), {'Manage Orders by Time': 'on', 'Slots per Interval': 1, 'Interval (Minutes)': 20, 'Work from': /08:00/, 'Work to': /22:00/, 'Days of Week': ['Monday', 'Wednesday', 'Sunday']}); await c.rec('POS Presets', T.need('returns'), {'Return Mode': 'on'});
  for (const k of ['eatIn', 'delivery', 'pickup', 'returns']) await c.lines('POS Presets', S[k], 'Linked POS Terminals', [{'Point of Sale Name': SHOP}]);
}, {limit: 300});
await T.step(12, async c => {
  const coins = [['rm100', 100], ['rm20', 20], ['rm10', 10], ['rm1', 1], ['sen5', 0.05]]; await Till.share(coins, async (t, [k, v]) => { if (S[k]) return; const r = await t.make('Coins & Bills', {'Denomination Name': N[k], 'Denomination Value': v, 'Linked POS Terminals': SHOP}, 'All'); c.saved(k, r); S[k] = r.rowId; }, 1);
  for (const [k, v] of coins) await c.rec('Coins & Bills', T.need(k), {'Denomination Name': N[k], 'Denomination Value': v});
  if (!S.printer) {
    await Till.fresh('POS Printers', 'All'); await ems.fill({'Printer Name': N.printer, 'Printer Use': 'Preparation (Kitchen/Bar)', 'Printed Product Categories': N.food, 'Linked POS Terminals': SHOP});
    c.refused('a printer without an address', await ems.submit(), /Printer IP/); await ems.fill({'Printer IP / Domain': '192.0.2.10'}); const r = await ems.submit(); c.saved('printer', r); S.printer = r.rowId;
  }
  await c.rec('POS Printers', T.need('printer'), {'Printer Name': N.printer, 'Printer Use': 'Preparation (Kitchen/Bar)', 'Printer IP / Domain': '192.0.2.10'}); await c.lines('POS Printers', S.printer, 'Printed Product Categories', [{'Category Name': N.food}]);
}, {limit: 260});
await T.step(6, async c => {
  const bad = await stock; c.eq('trouble while the stock was counted', [bad, ...trouble].filter(Boolean).join(' ; '), '');
  for (const [key, , qty] of goods) { const w = await api.wait('Stock', T.need('st_' + key), 'On Hand', v => Number(v) === qty, 90); c.eq(`On Hand ${key}`, w.value, qty); }
  for (const [k, qty] of [['mug', 50], ['glass', 20], ['tea', 100], ['coffee', 50], ['S', 5], ['M', 5], ['L', 5], ['radio', 3], ['honey', 10], ['postcard', 0]]) { const w = await api.wait('Product Variants', T.need('v_' + k), 'On Hand', v => Number(v || 0) === qty, 90); c.eq(`product ${k}`, Number(w.value || 0), qty); }
  c.eq('stock lines of the postcard', (await api.find('Stock', '', ['On Hand'], {where: {'Product': S.v_postcard}})).length, 0);
}, {limit: 900});

// ═══ part 5
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const N = S.names, B = T.from('E2E-POS-01'), SHOP = B.names.shop;
await T.step(13, async c => {
  if (!S.members) {
    await Till.fresh('Pricelists', 'Pricelists'); await ems.fill({'Pricelist Name': N.members}); c.has('Currency', (await ems.state('Currency')).text, 'Leave it empty for ringgit'); await ems.addRow('Rules', {'Apply': 'Discount', 'Discount': 20}); const r = await ems.submit(); c.saved('price list', r); S.members = r.rowId;
  }
  await c.rec('Pricelists', T.need('members'), {'Pricelist Name': N.members, 'Currency': '', 'Status': 'OK'});
  const rules = await api.find('Price Rules', '', ['Apply', 'Discount', 'Product', 'Category', 'Variant'], {where: {'Pricelist': S.members}}); c.eq('rules', rules.length, 1); if (rules[0]) c.eq('the rule', [rules[0].Apply, Number(rules[0].Discount), rules[0].Product + rules[0].Category + rules[0].Variant].join('|'), 'Discount|20|');
  await ems.open('POS Configs', B.shop); if ((await Till.chosen('Available Pricelists')) !== N.members) { if (await Till.chosen('Available Pricelists')) await ems.fill({'Available Pricelists': ''}); await ems.fill({'Available Pricelists': N.members}); }
  const of = await Till.offers('Default Pricelist', ''); c.eq('Default Pricelist offers', of.join(' | '), N.members); const edited = await ems.save(); c.ok('shop saved', edited.ok || /Nothing to save/.test(edited.messages.join()), [...edited.messages, ...edited.errors].join(' · '));
  await c.rec('POS Configs', B.shop, {'Default Pricelist': ''}); await c.lines('POS Configs', B.shop, 'Available Pricelists', [{'Pricelist Name': N.members}], {secs: 15});
  await Till.share([['member', {'Pricelist': N.members}], ['regular', {}], ['tourist', {'Fiscal Position': 'Foreign Trade'}]], async (t, [k, more]) => { if (S[k]) return; const r = await t.make('Contacts', {'Name': N[k], 'Country': 'Malaysia', ...more}, 'Contacts'); c.saved(k, r); S[k] = r.rowId; });
  await c.rec('Contacts', T.need('member'), {'Name': N.member, 'Pricelist': N.members}); await c.rec('Contacts', T.need('regular'), {'Name': N.regular, 'Pricelist': ''}); await c.rec('Contacts', T.need('tourist'), {'Name': N.tourist, 'Fiscal Position': 'Foreign Trade'});
}, {limit: 260});
await T.step(14, async c => {
  await Till.open(B.till); await Till.reload(); c.eq('top tabs', (await Till.tabs()).join(' | '), t => t.split(' | ').sort().join() === ['All', N.gifts, N.food].sort().join());
  const all = await Till.tiles(), say = l => l.map(x => `${x.name.replace(/^TEST 26DEC POS (\S+ )?/, m => /x\d|r\d/.test(m) ? '' : m.replace('TEST 26DEC POS ', ''))} ${x.price} ${x.mark}`).join(' ; '); c.eq('tiles', all.length, 10); c.saw(say(all));
  const want = {mug: ['RM 25.00', ''], glass: ['RM 30.00', ''], tshirt: ['from RM 40.00', '3 kinds'], radio: ['RM 150.00', 'Serial'], giftSet: ['RM 40.00', 'Combo'], postcard: ['RM 2.00', ''], wrapping: ['RM 8.00', ''], tea: ['RM 4.20', ''], coffee: ['RM 6.00', ''], honey: ['RM 18.00', 'Lot']};
  for (const [k, [price, mark]] of Object.entries(want)) { const x = all.find(y => y.name === N[k]); c.eq(k, x ? `${x.price}|${x.mark}` : 'not there', `${price}|${mark}`); }
  for (const k of ['tip', 'discount', 'fee']) c.ok(`${k} is not a tile`, !all.some(x => x.name === N[k]));
  const food = await Till.tab(N.food); c.eq('tab food', food.map(x => x.name).sort().join(' | '), [N.tea, N.coffee, N.honey].sort().join(' | ')); const gifts = await Till.tab(N.gifts); c.eq('tiles under gifts', gifts.length, 7);
  c.ok('paper stands under gifts', (await Till.tabs()).includes(N.paper), (await Till.tabs()).join(' | ')); const paper = await Till.tab(N.paper); c.eq('tab paper', paper.map(x => x.name).sort().join(' | '), [N.postcard, N.wrapping].sort().join(' | ')); await Till.tab('All');
});
