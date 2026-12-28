// ═══ part 1
// a repeat stands for itself: the other flows go on with the two warehouses of the first test (T.from looks at S.alone), and at its end the two new ones are archived
if (T.round) S.alone = true;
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
const poll = async (read, good, secs = 180) => { let v; for (const t0 = Date.now(); ;) { v = await read(); if (good(v) || Date.now() - t0 > secs * 1000) return v; await sleep(2000); } };
await T.step(1, async c => {
  const N = S.names;
  const make = async (key, ws, view, v) => { if (S[key]) return; await fresh(ws, view); await ems.fill(v); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
  for (const k of ['supplier', 'customer', 'owner', 'branchAddress']) { await make(k, 'Contacts', 'Contacts', {'Name': N[k], 'Country': 'Malaysia'}); await c.rec('Contacts', T.need(k), {'Name': N[k], 'Country': 'Malaysia', 'Email': '', 'Company': ''}); }
  await make('carton', 'Units & Packagings', 'Units & Packagings', {'Unit Name': N.carton, 'Contains': 12, 'Reference Unit': 'Units'});
  await c.rec('Units & Packagings', T.need('carton'), {'Unit Name': N.carton, 'Contains': 12, 'Reference Unit': 'Units'});
  await make('hardware', 'Product Categories', 'Categories', {'Name': N.hardware, 'Costing Method': 'Standard Price', 'Inventory Valuation': 'Periodic (at closing)'});
  await ems.open('Product Categories', T.need('hardware')); await c.form({'Name': N.hardware, 'Costing Method': 'Standard Price', 'Inventory Valuation': 'Periodic (at closing)'});
}, {limit: 1200});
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
}, {limit: 1200});

// ═══ part 2
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
const free = async key => {
  if (S.names[key]) return S.names[key];
  for (let i = 0; i < 10; i++) {
    const x = T.code(key, 3, 'BCDFGHJKLMNPQRSTVWXZ'), hits = await Promise.all([['Warehouses', 'Short Name'], ['Locations', 'Location Name'], ['Operation Types', 'Operation Type'], ['Stock Rules', 'Rule Name'], ['Routes', 'Route']].map(([w, f]) => api.find(w, x, [f], {pageSize: 5})));
    if (hits.every(h => !h.length)) { S.names = {...S.names, [key]: x}; return x; } delete S['code_' + key];
  }
  throw new Error('no free short name found');
};
const poll = async (read, good, secs = 180) => { let v; for (const t0 = Date.now(); ;) { v = await read(); if (good(v) || Date.now() - t0 > secs * 1000) return v; await sleep(2000); } };
// the search box of the list itself (the first magnifying glass on the page is the search of the whole app)
const search = async word => { const h = ems.page.locator('.sheetHeader .searchInputComp').first(); await h.waitFor({timeout: 25000}); if (!(await h.locator('input:visible').count())) { await h.locator('.icon-search').first().click(); await sleep(400); } return ems.listRows(word); };
await T.step(3, async c => {
  const N = S.names, id = T.need('main'), XX = N.XX, MA = await free('MA');
  if ((await api.get('Warehouses', id, ['Short Name']))['Short Name'] !== MA) c.saved('new name', await ems.edit('Warehouses', id, {'Warehouse': N.main, 'Short Name': MA}));
  await c.rec('Warehouses', id, {'Warehouse': N.main, 'Short Name': MA});
  const old = async () => (await Promise.all([['Locations', 'Full Location Path', XX], ['Operation Types', 'Operation Type', XX], ['Operation Types', 'Operation Type', N.mian], ['Stock Rules', 'Rule Name', XX], ['Routes', 'Route', N.mian]].map(async ([w, f, x]) => (await api.find(w, x, [f])).map(r => `${w}: ${r[f]}`)))).flat();
  const left = await poll(async () => (await old()).filter(x => x.includes(XX) || x.includes(N.mian)), l => !l.length, 120); c.eq('names that still carry the old one', left.slice(0, 6).join(' · '), '');
  const places = await poll(() => api.find('Locations', MA, ['Full Location Path', 'Active']), l => l.length >= 6 && l.every(x => x['Full Location Path']), 30);
  c.eq('places', places.map(x => `${x['Full Location Path']} ${x.Active}`).sort().join(' · '), [`${MA} on`, `${MA}/Input off`, `${MA}/Output off`, `${MA}/Packing Zone off`, `${MA}/Quality Control off`, `${MA}/Stock on`].join(' · '));
  const types = await api.find('Operation Types', N.main, ['Operation Type', 'Sequence Prefix', 'Barcode', 'Active']), one = n => types.find(x => x['Operation Type'] === `${N.main}: ${n}`) || {};
  c.eq('types', types.length, 8); c.eq('Receipts', one('Receipts')['Sequence Prefix'], `${MA}/IN/`); c.eq('Delivery Orders', one('Delivery Orders')['Sequence Prefix'], `${MA}/OUT/`); c.eq('Internal Transfers', one('Internal Transfers')['Sequence Prefix'], `${MA}/INT/`);
  c.ok('all prefixes and barcodes begin with the new short name', types.every(x => String(x['Sequence Prefix']).startsWith(MA + '/') && String(x.Barcode).startsWith(MA)), types.map(x => x['Sequence Prefix'] + ' ' + x.Barcode).join(', '));
  const routes = await api.find('Routes', N.main, ['Route', 'Active']); c.eq('routes', routes.map(x => `${x.Route} ${x.Active}`).sort().join(' · '), [`${N.main}: Deliver in 1 step (ship) on`, `${N.main}: Receive in 1 step (stock) on`].join(' · '));
  const rules = await api.find('Stock Rules', MA, ['Rule Name']); c.ok('all rules carry the new short name', rules.length >= 10 && rules.every(x => x['Rule Name'].startsWith(MA + ':')), rules.map(x => x['Rule Name']).join(' · '));
  const bars = (await api.find('Locations', MA, ['Full Location Path', 'Barcode Value'])).filter(x => x['Barcode Value']); c.ok('the barcodes of the places begin with the new short name', bars.length >= 5 && bars.every(x => x['Barcode Value'].startsWith(MA)), bars.map(x => `${x['Full Location Path']} ${x['Barcode Value']}`).join(', '));
  await ems.list('Operation Types', 'Operation Types'); const l = await search(XX); c.eq('types found by a search for the old short name', l.length, 0);
  await ems.list('Locations', 'Locations'); const l2 = await search(XX); c.eq('places found by a search for the old short name', l2.map(x => x['Full Location Path'] || Object.values(x)[0]).join(', '), '');
  const st = await api.find('Barcode', N.main, ['Station', 'Warehouse']); c.saw('station: ' + st.map(x => `${x.Station} of ${x.Warehouse}`).join(', '));
}, {limit: 1200});
await T.step(4, async c => {
  const N = S.names, YY = await free('YY');
  const tryIt = async (name, code) => { await fresh('Warehouses', 'Warehouses'); await ems.fill({'Warehouse': name, 'Short Name': code}); await choose({'Incoming Shipments': 'Receive and Store (1 step)', 'Outgoing Shipments': 'Deliver (1 step)'}); const r = await ems.submit(); await ems.cancelNew(); return r; };
  c.refused('the same name', await tryIt(N.main, YY), /duplicate|already|unique|exist|used/i);
  c.refused('the same short name', await tryIt(N.other, N.MA), /duplicate|already|unique|exist|used/i);
  await sleep(8000);
  const w = [...await api.find('Warehouses', N.main, ['Warehouse']), ...await api.find('Warehouses', N.other, ['Warehouse'])]; c.eq('warehouses', w.map(x => x.Warehouse).join(', '), N.main);
  const x = [...await api.find('Locations', YY, ['Location Name']), ...await api.find('Operation Types', N.other, ['Operation Type']), ...await api.find('Operation Types', YY, ['Operation Type'])]; c.eq('places and types made by the refused forms', x.length, 0);
  c.eq('types of the first', (await api.find('Operation Types', N.main, ['Operation Type'])).length, 8);
}, {limit: 1200});

// ═══ part 3
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
await T.step(5, async c => {
  const N = S.names, stock = `${N.MA}/Stock`, bar = 'LOC-' + T.code('shelfBarcode', 8, '0123456789');
  const make = async (key, more = {}) => {
    if (!S[key]) { await fresh('Locations', 'Locations'); await ems.fill({'Location Name': N[key], 'Parent Location': stock}); await choose({'Location Type': 'Internal'}); if (Object.keys(more).length) await ems.fill(more); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
    await c.until('Locations', T.need(key), {'Full Location Path': `${stock}/${N[key]}`, 'Location Type': 'Internal', 'Parent Location': stock}, 90);
  };
  await make('shelfA', {'Barcode Value': bar}); await make('shelfB', {'Inventory Frequency': 2}); await make('bin1'); await make('bin2');
  await c.until('Locations', S.shelfB, {'Inventory Frequency': 2, 'Next Inventory': T.day(2)}, 90);
  await ems.open('Locations', S.shelfA); c.eq('title of the record', await ems.title(), `${stock}/${N.shelfA}`); await c.form({'Barcode Value': bar, 'Location Name': N.shelfA});
  c.eq('Barcode Preview shown', await ems.visible('Barcode Preview'), true); c.ok('a picture stands in it', await (await ems.item('Barcode Preview')).loc.locator('img, canvas, svg').count() > 0);
}, {limit: 1200});
await T.step(6, async c => {
  const N = S.names, stock = `${N.MA}/Stock`, bar = 'LOC-' + T.code('shelfBarcode', 8, '0123456789');
  const tryIt = async more => { await fresh('Locations', 'Locations'); await ems.fill({'Location Name': N.shelfC, 'Parent Location': stock}); await choose({'Location Type': 'Internal'}); await ems.fill(more); const r = await ems.submit(); await ems.cancelNew(); return r; };
  c.refused('barcode of another place', await tryIt({'Barcode Value': bar}), /duplicate|already|unique|exist|used/i);
  c.refused('frequency -5', await tryIt({'Inventory Frequency': -5}), /negative|frequency|less than|0/i);
  await sleep(4000); c.eq('places named [Shelf C]', (await api.find('Locations', N.shelfC, ['Location Name'])).filter(x => x['Location Name'] === N.shelfC).length, 0);
}, {limit: 1200});
await T.step(7, async c => {
  const N = S.names, stock = `${N.MA}/Stock`;
  const make = async (key, name, parent) => { if (S[key]) return; await fresh('Locations', 'Locations'); await ems.fill({'Location Name': name, 'Parent Location': parent}); await choose({'Location Type': 'Internal'}); const r = await ems.submit(); c.saved(name, r); S[key] = r.rowId; };
  await make('rack', N.rack, stock); await c.until('Locations', T.need('rack'), {'Full Location Path': /Rack/}, 90);
  if (!S.level1) { await make('level1', N.level1, `${stock}/${N.rack}`); await c.until('Locations', T.need('level1'), {'Full Location Path': `${stock}/${N.rack}/${N.level1}`}, 90); }
  await ems.open('Locations', S.rack); if ((await ems.value('Location Name')) !== N.rackNorth) c.saved('new name', await ems.edit(null, null, {'Location Name': N.rackNorth}));
  await c.until('Locations', S.level1, {'Full Location Path': `${stock}/${N.rackNorth}/${N.level1}`}, 90); await c.rec('Locations', S.rack, {'Full Location Path': `${stock}/${N.rackNorth}`});
  await ems.open('Locations', S.level1); c.eq('title of the record', await ems.title(), `${stock}/${N.rackNorth}/${N.level1}`);
}, {limit: 1200});

// ═══ part 4
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
const poll = async (read, good, secs = 180) => { let v; for (const t0 = Date.now(); ;) { v = await read(); if (good(v) || Date.now() - t0 > secs * 1000) return v; await sleep(2000); } };
const free = async key => {
  if (S.names[key]) return S.names[key];
  for (let i = 0; i < 10; i++) {
    const x = T.code(key, 3, 'BCDFGHJKLMNPQRSTVWXZ'), hits = await Promise.all([['Warehouses', 'Short Name'], ['Locations', 'Location Name'], ['Operation Types', 'Operation Type'], ['Stock Rules', 'Rule Name'], ['Routes', 'Route']].map(([w, f]) => api.find(w, x, [f], {pageSize: 5})));
    if (hits.every(h => !h.length)) { S.names = {...S.names, [key]: x}; return x; } delete S['code_' + key];
  }
  throw new Error('no free short name found');
};
await T.step(8, async c => {
  const N = S.names, t = (await api.find('Operation Types', N.main, ['Operation Type'])).find(x => x['Operation Type'] === `${N.main}: Delivery Orders`); S.deliveryType = t && t._rowid;
  await ems.open('Operation Types', T.need('deliveryType')); await ems.tab('Hardware'); if ((await ems.value('Delivery Slip')) !== 'on') c.saved('Delivery Slip', await ems.edit(null, null, {'Delivery Slip': 'on'}));
  await c.rec('Operation Types', S.deliveryType, {'Delivery Slip': 'on'});
  if (!S.wrongItem) { await fresh('Return Reasons', 'Return Reasons'); await ems.fill({'Reason': N.wrongItem}); const r = await ems.submit(); c.saved('return reason', r); S.wrongItem = r.rowId; }
  if (!S.forklift) { await fresh('Scrap Reasons', 'Scrap Reasons'); await ems.fill({'Name': N.forklift}); const r = await ems.submit(); c.saved('scrap reason', r); S.forklift = r.rowId; }
  await c.rec('Return Reasons', T.need('wrongItem'), {'Reason': N.wrongItem}); await c.rec('Scrap Reasons', T.need('forklift'), {'Name': N.forklift});
  await fresh('Scrap Reasons', 'Scrap Reasons'); await ems.fill({'Name': N.forklift}); const r = await ems.submit(); await ems.cancelNew(); c.refused('the same scrap reason again', r, /duplicate|already|unique|exist|used/i);
  c.eq('scrap reasons of this name', (await api.find('Scrap Reasons', N.forklift, ['Name'])).filter(x => x.Name === N.forklift).length, 1);
}, {limit: 1200});
await T.step(9, async c => {
  const N = S.names, MA = N.MA, BR = await free('BR');
  if (!S.branch) {
    await fresh('Warehouses', 'Warehouses'); await ems.fill({'Warehouse': N.branch, 'Short Name': BR, 'Address': N.branchAddress}); await choose({'Incoming Shipments': 'Receive then Store (2 steps)', 'Outgoing Shipments': 'Deliver (1 step)'}); await ems.fill({'Resupply From': N.main});
    const r = await ems.submit(); c.saved('warehouse', r); S.branch = r.rowId;
  }
  await c.rec('Warehouses', T.need('branch'), {'Warehouse': N.branch, 'Short Name': BR, 'Address': N.branchAddress, 'Incoming Shipments': 'Receive then Store (2 steps)', 'Outgoing Shipments': 'Deliver (1 step)', 'Resupply From': N.main});
  const places = await poll(() => api.find('Locations', BR, ['Full Location Path', 'Active']), l => l.length >= 6 && l.every(x => x['Full Location Path']) && l.some(x => x['Full Location Path'] === `${BR}/Input` && x.Active === 'on'));
  c.eq('active places', places.filter(x => x.Active === 'on' && x['Full Location Path'] !== `${BR}/Stock/${N.branchShelf}`).map(x => x['Full Location Path']).sort().join(', '), `${BR}, ${BR}/Input, ${BR}/Stock`);
  const types = await poll(() => api.find('Operation Types', N.branch, ['Operation Type', 'Active', 'Source Location', 'Destination Location']), l => l.length >= 8 && (l.find(x => x['Operation Type'] === `${N.branch}: Receipts`) || {})['Destination Location'] === `${BR}/Input` && (l.find(x => x['Operation Type'] === `${N.branch}: Storage`) || {}).Active === 'on'), one = n => types.find(x => x['Operation Type'] === `${N.branch}: ${n}`) || {};
  c.eq('type Storage', one('Storage').Active, 'on'); c.eq('Storage from', one('Storage')['Source Location'], `${BR}/Input`); c.eq('Storage to', one('Storage')['Destination Location'], `${BR}/Stock`); c.eq('Receipts to', one('Receipts')['Destination Location'], `${BR}/Input`);
  const name = `${N.branch}: Supply Product from ${N.main}`, routes = await poll(() => api.find('Routes', N.branch, ['Route', 'Active', 'Warehouses#2']), l => l.some(x => x.Route === name)); const supply = routes.find(x => x.Route === name) || {}; c.eq('supply route', supply.Route, name); c.eq('it is active', supply.Active, 'on');
  if (supply._rowid) {
    S.supplyRoute = supply._rowid; const cols = ['Rule Name', 'Action', 'Source Location', 'Destination Location', 'Partner Address', 'Active'];
    // the listing of related rules leaves columns out: read every rule by itself
    const read = async () => Promise.all((await api.related('Routes', supply._rowid, 'Rules', ['Rule Name'])).map(x => api.get('Stock Rules', x._rowid, cols)));
    const rules = await poll(read, l => l.length >= 2 && l.some(x => x['Source Location'] === `${MA}/Stock` && x['Partner Address']), 60);
    const a = rules.find(x => x['Source Location'] === `${MA}/Stock`) || {}, b = rules.filter(x => /Inter-warehouse transit/i.test(x['Source Location']));
    c.eq('first rule goes to', a['Destination Location'], /Inter-warehouse transit/i); c.eq('address on the first rule', a['Partner Address'], N.branchAddress); c.ok('rules from the transit into the branch', b.length >= 1 && b.every(x => x['Destination Location'].startsWith(BR + '/')), b.map(x => x['Destination Location']).join(', '));
    c.ok('all rules of the route are active', rules.every(x => x.Active === 'on'), rules.map(x => `${x['Rule Name']} ${x.Active}`).join(' · '));
  }
  if (!S.branchShelf) { await fresh('Locations', 'Locations'); await ems.fill({'Location Name': N.branchShelf, 'Parent Location': `${BR}/Stock`}); await choose({'Location Type': 'Internal'}); const r = await ems.submit(); c.saved('Branch shelf', r); S.branchShelf = r.rowId; }
  await c.until('Locations', T.need('branchShelf'), {'Full Location Path': `${BR}/Stock/${N.branchShelf}`}, 90);
}, {limit: 1200});
await T.step(10, async c => {
  const N = S.names, MA = N.MA;
  const win = async () => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); let t = ''; for (const t0 = Date.now(); Date.now() - t0 < 20000; await sleep(600)) { const n = (await w.innerText()).replace(/\s+/g, ' ').trim(); if (n === t && /Total \d+ row/.test(n)) break; t = n; } return t; };
  const shut = async () => { await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(500); };
  await ems.open('Warehouses', T.need('main'));
  await ems.press('Routes', {confirm: false}); const a = await win(); await shut(); c.has('Routes', a, `${N.main}: Receive in 1 step (stock)`); c.has('Routes', a, `${N.main}: Deliver in 1 step (ship)`); c.not('no route of the branch', a, N.branch);
  await ems.press('Locations', {confirm: false}); const b = await win(); await shut(); for (const x of ['', ...[N.shelfA, N.shelfB, N.bin1, N.bin2, N.rackNorth, `${N.rackNorth}/${N.level1}`].map(y => '/' + y)]) c.has('Locations', b, `${MA}/Stock${x} Internal`);
  const st = (await api.find('Locations', MA, ['Full Location Path'])).find(x => x['Full Location Path'] === `${MA}/Stock`); S.stock = st._rowid; await ems.open('Locations', S.stock);
  await ems.press('Putaway Rules', {confirm: false}); const d = await win(); await shut(); c.has('Putaway Rules', d, 'Total 0 row'); await ems.press('Products', {confirm: false}); const e = await win(); await shut(); c.has('Products', e, 'Total 0 row');
}, {limit: 1200});
if (T.round && !T.upto) for (const k of ['branch', 'main']) if (S[k]) {
  try {
    if ((await api.get('Warehouses', S[k], ['Active'])).Active === 'on') { await sleep(6000); await ems.open('Warehouses', S[k]); await ems.press('Archive'); }
    const r = await api.wait('Warehouses', S[k], 'Active', 'off', 120), left = (await api.find('Operation Types', S.names[k], ['Operation Type', 'Active'])).filter(x => x.Active === 'on').length; log(`${k}: archived ${r.ok}, its operation types still active: ${left}`); if (r.ok) S[k + 'Closed'] = true;
  } catch (e) { log(`${k} is not archived: ${String(e).slice(0, 200)}`); }
}
