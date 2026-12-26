const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ;) { v = await read(); if (good(v) || Date.now() - t0 > secs * 1000) return v; await sleep(2000); } };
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
}, {limit: 240});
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
  await c.until('Locations', T.need('branchShelf'), {'Full Location Path': `${BR}/Stock/${N.branchShelf}`}, 60);
}, {limit: 300});
await T.step(10, async c => {
  const N = S.names, MA = N.MA;
  const win = async () => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); let t = ''; for (const t0 = Date.now(); Date.now() - t0 < 20000; await sleep(600)) { const n = (await w.innerText()).replace(/\s+/g, ' ').trim(); if (n === t && /Total \d+ row/.test(n)) break; t = n; } return t; };
  const shut = async () => { await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(500); };
  await ems.open('Warehouses', T.need('main'));
  await ems.press('Routes', {confirm: false}); const a = await win(); await shut(); c.has('Routes', a, `${N.main}: Receive in 1 step (stock)`); c.has('Routes', a, `${N.main}: Deliver in 1 step (ship)`); c.not('no route of the branch', a, N.branch);
  await ems.press('Locations', {confirm: false}); const b = await win(); await shut(); for (const x of ['', ...[N.shelfA, N.shelfB, N.bin1, N.bin2, N.rackNorth, `${N.rackNorth}/${N.level1}`].map(y => '/' + y)]) c.has('Locations', b, `${MA}/Stock${x} Internal`);
  const st = (await api.find('Locations', MA, ['Full Location Path'])).find(x => x['Full Location Path'] === `${MA}/Stock`); S.stock = st._rowid; await ems.open('Locations', S.stock);
  await ems.press('Putaway Rules', {confirm: false}); const d = await win(); await shut(); c.has('Putaway Rules', d, 'Total 0 row'); await ems.press('Products', {confirm: false}); const e = await win(); await shut(); c.has('Products', e, 'Total 0 row');
}, {limit: 200});
