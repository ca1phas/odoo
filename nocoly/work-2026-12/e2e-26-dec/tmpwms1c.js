const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
await T.step(5, async c => {
  const N = S.names, stock = `${N.MA}/Stock`, bar = 'LOC-' + T.code('shelfBarcode', 8, '0123456789');
  const make = async (key, more = {}) => {
    if (!S[key]) { await fresh('Locations', 'Locations'); await ems.fill({'Location Name': N[key], 'Parent Location': stock}); await choose({'Location Type': 'Internal'}); if (Object.keys(more).length) await ems.fill(more); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
    await c.until('Locations', T.need(key), {'Full Location Path': `${stock}/${N[key]}`, 'Location Type': 'Internal', 'Parent Location': stock}, 60);
  };
  await make('shelfA', {'Barcode Value': bar}); await make('shelfB', {'Inventory Frequency': 2}); await make('bin1'); await make('bin2');
  await c.until('Locations', S.shelfB, {'Inventory Frequency': 2, 'Next Inventory': T.day(2)}, 60);
  await ems.open('Locations', S.shelfA); c.eq('title of the record', await ems.title(), `${stock}/${N.shelfA}`); await c.form({'Barcode Value': bar, 'Location Name': N.shelfA});
  c.eq('Barcode Preview shown', await ems.visible('Barcode Preview'), true); c.ok('a picture stands in it', await (await ems.item('Barcode Preview')).loc.locator('img, canvas, svg').count() > 0);
}, {limit: 300});
await T.step(6, async c => {
  const N = S.names, stock = `${N.MA}/Stock`, bar = 'LOC-' + T.code('shelfBarcode', 8, '0123456789');
  const tryIt = async more => { await fresh('Locations', 'Locations'); await ems.fill({'Location Name': N.shelfC, 'Parent Location': stock}); await choose({'Location Type': 'Internal'}); await ems.fill(more); const r = await ems.submit(); await ems.cancelNew(); return r; };
  c.refused('barcode of another place', await tryIt({'Barcode Value': bar}), /duplicate|already|unique|exist|used/i);
  c.refused('frequency -5', await tryIt({'Inventory Frequency': -5}), /negative|frequency|less than|0/i);
  await sleep(4000); c.eq('places named [Shelf C]', (await api.find('Locations', N.shelfC, ['Location Name'])).filter(x => x['Location Name'] === N.shelfC).length, 0);
}, {limit: 200});
await T.step(7, async c => {
  const N = S.names, stock = `${N.MA}/Stock`;
  const make = async (key, name, parent) => { if (S[key]) return; await fresh('Locations', 'Locations'); await ems.fill({'Location Name': name, 'Parent Location': parent}); await choose({'Location Type': 'Internal'}); const r = await ems.submit(); c.saved(name, r); S[key] = r.rowId; };
  await make('rack', N.rack, stock); await c.until('Locations', T.need('rack'), {'Full Location Path': /Rack/}, 60);
  if (!S.level1) { await make('level1', N.level1, `${stock}/${N.rack}`); await c.until('Locations', T.need('level1'), {'Full Location Path': `${stock}/${N.rack}/${N.level1}`}, 60); }
  await ems.open('Locations', S.rack); if ((await ems.value('Location Name')) !== N.rackNorth) c.saved('new name', await ems.edit(null, null, {'Location Name': N.rackNorth}));
  await c.until('Locations', S.level1, {'Full Location Path': `${stock}/${N.rackNorth}/${N.level1}`}, 90); await c.rec('Locations', S.rack, {'Full Location Path': `${stock}/${N.rackNorth}`});
  await ems.open('Locations', S.level1); c.eq('title of the record', await ems.title(), `${stock}/${N.rackNorth}/${N.level1}`);
}, {limit: 300});
