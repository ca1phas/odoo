const V = {supplier: 'Supplier', customer: 'Customer', owner: 'Owner', branchAddress: 'Branch address', carton: 'Carton of 12', hardware: 'Hardware', mian: 'Mian', main: 'Main', branch: 'Branch', other: 'Other', shelfA: 'Shelf A', shelfB: 'Shelf B', shelfC: 'Shelf C', bin1: 'Bin 1', bin2: 'Bin 2', rack: 'Rack', rackNorth: 'Rack North', level1: 'Level 1', branchShelf: 'Branch shelf', wrongItem: 'Wrong item', forklift: 'Forklift damage'};
if (!S.names) S.names = Object.fromEntries(Object.entries(V).map(([k, v]) => [k, T.name(v)]));
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
// a short name of three letters that stands nowhere yet
const free = async key => {
  if (S.names[key]) return S.names[key];
  for (let i = 0; i < 10; i++) {
    const x = T.code(key, 3, 'BCDFGHJKLMNPQRSTVWXZ'), hits = await Promise.all([['Warehouses', 'Short Name'], ['Locations', 'Location Name'], ['Operation Types', 'Operation Type'], ['Stock Rules', 'Rule Name'], ['Routes', 'Route']].map(([w, f]) => api.find(w, x, [f], {pageSize: 5})));
    if (hits.every(h => !h.length)) { S.names = {...S.names, [key]: x}; return x; } delete S['code_' + key];
  }
  throw new Error('no free short name found');
};
// a radio button that is chosen already is cleared by a second click: choose only what is not chosen yet
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ;) { v = await read(); if (good(v) || Date.now() - t0 > secs * 1000) return v; await sleep(2000); } };
await T.step(1, async c => {
  const N = S.names;
  const make = async (key, ws, view, v) => { if (S[key]) return; await fresh(ws, view); await ems.fill(v); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
  for (const k of ['supplier', 'customer', 'owner', 'branchAddress']) { await make(k, 'Contacts', 'Contacts', {'Name': N[k], 'Country': 'Malaysia'}); await c.rec('Contacts', T.need(k), {'Name': N[k], 'Country': 'Malaysia', 'Email': '', 'Company': ''}); }
  await make('carton', 'Units & Packagings', 'Units & Packagings', {'Unit Name': N.carton, 'Contains': 12, 'Reference Unit': 'Units'});
  await c.rec('Units & Packagings', T.need('carton'), {'Unit Name': N.carton, 'Contains': 12, 'Reference Unit': 'Units'});
  await make('hardware', 'Product Categories', 'Categories', {'Name': N.hardware, 'Costing Method': 'Standard Price', 'Inventory Valuation': 'Periodic (at closing)'});
  await ems.open('Product Categories', T.need('hardware')); await c.form({'Name': N.hardware, 'Costing Method': 'Standard Price', 'Inventory Valuation': 'Periodic (at closing)'});
}, {limit: 300});
await T.step(2, async c => {
  const N = S.names, XX = await free('XX'), NN = N.mian;
  if (!S.main) {
    await fresh('Warehouses', 'Warehouses');
    await ems.fill({'Warehouse': NN, 'Short Name': XX, 'Buy to Resupply': 'on', 'Manufacture to Resupply': 'on'}); await choose({'Incoming Shipments': 'Receive and Store (1 step)', 'Outgoing Shipments': 'Deliver (1 step)'});
    const r = await ems.submit(); c.saved('warehouse', r); S.main = r.rowId;
  }
  await c.rec('Warehouses', T.need('main'), {'Warehouse': NN, 'Short Name': XX, 'Incoming Shipments': 'Receive and Store (1 step)', 'Outgoing Shipments': 'Deliver (1 step)', 'Buy to Resupply': 'on', 'Manufacture to Resupply': 'on'});
  const places = await poll(() => api.find('Locations', XX, ['Full Location Path', 'Location Type', 'Active']), l => l.length >= 6 && l.every(x => x['Full Location Path']));
  c.eq('places', places.map(x => `${x['Full Location Path']} ${x['Location Type']} ${x.Active}`).sort().join(' · '), [XX, `${XX}/Input`, `${XX}/Output`, `${XX}/Packing Zone`, `${XX}/Quality Control`, `${XX}/Stock`].map(p => `${p} ${p === XX ? 'Virtual' : 'Internal'} ${p === XX || p.endsWith('/Stock') ? 'on' : 'off'}`).join(' · '));
  const types = await poll(() => api.find('Operation Types', NN, ['Operation Type', 'Source Location', 'Destination Location', 'Active', 'Warehouse']), l => l.length >= 8), on = types.filter(x => x.Active === 'on'), one = n => on.find(x => x['Operation Type'] === `${NN}: ${n}`) || {};
  c.eq('active types', on.map(x => x['Operation Type'].replace(NN + ': ', '')).sort().join(', '), 'Delivery Orders, Internal Transfers, Manufacturing, Receipts');
  c.eq('archived types', types.filter(x => x.Active !== 'on').map(x => x['Operation Type'].replace(NN + ': ', '')).sort().join(', '), 'Pack, Pick, Quality Control, Storage');
  c.eq('Receipts from', one('Receipts')['Source Location'], /Vendors/); c.eq('Receipts to', one('Receipts')['Destination Location'], `${XX}/Stock`);
  c.eq('Delivery Orders from', one('Delivery Orders')['Source Location'], `${XX}/Stock`); c.eq('Delivery Orders to', one('Delivery Orders')['Destination Location'], 'Partners/Customers');
  c.ok('all belong to the warehouse', types.every(x => x.Warehouse === NN), types.map(x => x.Warehouse).join(', '));
  const st = await poll(() => api.find('Barcode', NN, ['Station', 'Warehouse']), l => l.length > 0, 60); c.eq('station', st.map(x => x.Warehouse).join(', '), NN);
  await ems.list('Locations', 'Archived'); const a = await ems.listRows(XX); c.eq('view Archived of the places', JSON.stringify(a), ['Input', 'Quality Control', 'Output', 'Packing Zone']);
  await ems.list('Operation Types', 'Archived'); const b = await ems.listRows(NN); c.eq('view Archived of the types', JSON.stringify(b), ['Storage', 'Quality Control', 'Pick', 'Pack']);
  await ems.list('Barcode', 'Stations'); const d = await ems.listRows(NN); c.has('view Stations', JSON.stringify(d), NN);
}, {limit: 300});
