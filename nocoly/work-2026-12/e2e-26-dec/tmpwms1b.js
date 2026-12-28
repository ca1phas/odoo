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
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ;) { v = await read(); if (good(v) || Date.now() - t0 > secs * 1000) return v; await sleep(2000); } };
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
}, {limit: 300});
await T.step(4, async c => {
  const N = S.names, YY = await free('YY');
  const tryIt = async (name, code) => { await fresh('Warehouses', 'Warehouses'); await ems.fill({'Warehouse': name, 'Short Name': code}); await choose({'Incoming Shipments': 'Receive and Store (1 step)', 'Outgoing Shipments': 'Deliver (1 step)'}); const r = await ems.submit(); await ems.cancelNew(); return r; };
  c.refused('the same name', await tryIt(N.main, YY), /duplicate|already|unique|exist|used/i);
  c.refused('the same short name', await tryIt(N.other, N.MA), /duplicate|already|unique|exist|used/i);
  await sleep(8000);
  const w = [...await api.find('Warehouses', N.main, ['Warehouse']), ...await api.find('Warehouses', N.other, ['Warehouse'])]; c.eq('warehouses', w.map(x => x.Warehouse).join(', '), N.main);
  const x = [...await api.find('Locations', YY, ['Location Name']), ...await api.find('Operation Types', N.other, ['Operation Type']), ...await api.find('Operation Types', YY, ['Operation Type'])]; c.eq('places and types made by the refused forms', x.length, 0);
  c.eq('types of the first', (await api.find('Operation Types', N.main, ['Operation Type'])).length, 8);
}, {limit: 200});
