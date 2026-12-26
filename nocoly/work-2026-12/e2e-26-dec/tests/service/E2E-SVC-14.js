// ═══ part 1
// names: later flows (15 to 19) read them from S.names. The picker of Model on a vehicle lists the model by its own name (citra); the vehicle is then named citraFull/<plate>
const N = S.names = { motors: T.name('Motors'), cityCars: T.name('City cars'), poolCar: T.name('Pool car'), workshop: T.name('In the workshop'), oil: T.name('Oil change'), road: T.name('Road assistance'), citra: T.name('Citra'), van: T.name('Citra Van'), bike: T.name('City bike') };
S.names = { ...N, citraFull: `${N.motors}/${N.citra}`, vanFull: `${N.motors}/${N.van}`, bikeFull: `${N.motors}/${N.bike}` };
await T.step(1, async c => {
  let r = await ems.create('Manufacturers', { 'Name': N.motors }); c.saved('manufacturer', r); S.motors = r.rowId;
  r = await ems.create('Model Categories', { 'Name': N.cityCars }); c.saved('model category', r); S.cityCars = r.rowId;
  r = await ems.create('Vehicle Tags', { 'Tag Name': N.poolCar }); c.saved('vehicle tag', r); S.poolCar = r.rowId;
  r = await ems.create('Vehicle States', { 'Name': N.workshop, 'Sequence': 90, 'Folded in Kanban': 'on' }); c.saved('vehicle state', r); S.workshop = r.rowId;
  r = await ems.create('Service Types', { 'Name': N.oil, 'Category': 'Service' }); c.saved('service type oil change', r); S.oil = r.rowId;
  r = await ems.create('Service Types', { 'Name': N.road, 'Category': 'Contract' }); c.saved('service type road assistance', r); S.road = r.rowId;
  await c.rec('Vehicle States', S.workshop, { 'Name': N.workshop, 'Sequence': 90, 'Folded in Kanban': 'on' });
  await ems.startNew('Vehicles', 'Vehicles'); await ems.set('State', N.workshop); c.eq('State on a new vehicle offers it', await ems.value('State'), N.workshop); await ems.cancelNew();
}, { limit: 330 });
await T.step(2, async c => {
  let r = await ems.create('Vehicle Tags', { 'Tag Name': N.poolCar }); c.refused('the tag a second time', r, /already|exist|duplicate|unique|repeat/i); await ems.cancelNew();
  r = await ems.create('Vehicle States', { 'Name': N.workshop, 'Sequence': 91 }); c.refused('the state a second time', r, /already|exist|duplicate|unique|repeat/i); await ems.cancelNew();
  c.eq('tags of this name', (await api.find('Vehicle Tags', N.poolCar, ['Tag Name'], { where: { 'Tag Name': N.poolCar } })).length, 1);
  c.eq('states of this name', (await api.find('Vehicle States', N.workshop, ['Name'], { where: { 'Name': N.workshop } })).length, 1);
}, { limit: 200 });
await T.step(3, async c => {
  let r = await ems.create('Models', { 'Model name': N.citra, 'Manufacturer': N.motors, 'Vehicle Type': 'Car', 'Category': N.cityCars, 'Model Year': '2026', 'Color': 'White', 'Seating Capacity': 5, 'Number of Doors': 5, 'Fuel Type': 'Gasoline', 'Transmission': 'Automatic', 'Power': 75, 'Power Unit': 'kW', 'CO₂ Emissions': 120 }); c.saved('Citra', r); S.citra = r.rowId;
  r = await ems.create('Models', { 'Model name': N.van, 'Manufacturer': N.motors, 'Vehicle Type': 'Car', 'Seating Capacity': 3, 'Fuel Type': 'Diesel' }); c.saved('Citra Van', r); S.van = r.rowId;
  await ems.startNew('Models'); await ems.fill({ 'Model name': N.bike, 'Manufacturer': N.motors, 'Vehicle Type': 'Bike' });
  for (const f of ['Seating Capacity', 'Number of Doors', 'Trailer Hitch']) c.eq(`Bike shows ${f}`, await ems.visible(f), false);
  await ems.set('Electric Assistance', 'on'); r = await ems.submit(); c.saved('City bike', r); S.bike = r.rowId;
  await c.until('Models', S.citra, { 'Display Name': `${N.motors}/${N.citra}`, 'Seating Capacity': 5, 'Number of Doors': 5, 'Fuel Type': 'Gasoline', 'Transmission': 'Automatic', 'Color': 'White', 'Power': 75, 'CO₂ Emissions': 120, 'Active': 'on' }, 90);
  await c.until('Models', S.van, { 'Display Name': `${N.motors}/${N.van}`, 'Seating Capacity': 3, 'Fuel Type': 'Diesel', 'Number of Doors': '' }, 90);
  await c.until('Models', S.bike, { 'Display Name': `${N.motors}/${N.bike}`, 'Vehicle Type': 'Bike', 'Electric Assistance': 'on' }, 90);
}, { limit: 300 });
await T.step(4, async c => {
  await ems.startNew('Vehicles', 'Vehicles'); await ems.fill({ 'License Plate': 'NO MODEL' }); const r = await ems.submit();
  c.refused('a vehicle without a model', r, /Model/); await ems.cancelNew();
});

// ═══ part 2
const N = S.names;
// the board: column → titles of the cards that match the word
const board = async word => {   // the board after a search: column → titles of its cards. A column off the screen draws its cards only when it is scrolled to
  await ems.list('Vehicles', 'Vehicles'); const p = ems.page, s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({ state: 'visible', timeout: 20000 });
  if (!(await s.locator('input:visible').count())) await s.locator('.icon-search').first().click(); await s.locator('input').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000); await sleep(800);
  const cols = p.locator('.boardDataRecordListWrap'), out = {};
  for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i), t = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'; if (!(await w.locator('.boardDataRecordItemWrap').count())) { out[t] = []; continue; }
    await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700); out[t] = (await w.locator('.boardDataRecordItemWrap .titleText').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()); }
  return out; };
const inColumn = async (c, name, column) => { let b = {}; for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(2000)) { b = await board(name); if ((b[column] || []).includes(name)) break; } const at = Object.keys(b).filter(k => b[k].includes(name)); c.eq('the card stands in the column', at.join(', '), column); };
await T.step(5, async c => {
  await ems.startNew('Vehicles', 'Vehicles');
  await ems.fill({ 'Model': N.citra, 'State': 'To Order', 'Order Date': '2026-12-01', 'Purchase Value': 68000, 'Fleet Manager': 'Boon Hong Chai', 'Tags': N.poolCar });
  const r = await ems.submit(); c.saved('the ordered car', r); S.car = r.rowId;
  await c.until('Vehicles', S.car, { 'Name': `${N.citraFull}/No Plate`, 'Active': 'on', 'Odometer Unit': 'km', 'Vehicle Type': 'Car', 'Seating Capacity': 5, 'Number of Doors': 5, 'Fuel Type': 'Gasoline', 'Transmission': 'Automatic', 'Color': 'White', 'Model Year': '2026', 'Power': 75, 'CO₂ Emissions': 120 }, 90);
  await c.rec('Vehicles', S.car, { 'State': 'To Order', 'Order Date': '2026-12-01', 'Purchase Value': 68000, 'Fleet Manager': /Boon Hong Chai/, 'Tags': N.poolCar });
  await ems.open('Vehicles', S.car); await c.form({ 'Name': `${N.citraFull}/No Plate`, 'Seating Capacity': 5, 'Number of Doors': 5, 'Fuel Type': 'Gasoline', 'Transmission': 'Automatic', 'Color': 'White', 'Brand': N.motors, 'Category': N.cityCars });
  await inColumn(c, `${N.citraFull}/No Plate`, 'To Order');
}, { limit: 280 });
await T.step(6, async c => {
  let r = await ems.edit('Vehicles', T.need('car'), { 'Color': 'Red' }); c.saved('colour typed by hand', r);
  await c.until('Vehicles', S.car, { 'Color': 'Red' }, 30);
  r = await ems.edit('Vehicles', S.car, { 'Model': N.van }); c.saved('model changed to the van', r);
  await c.until('Vehicles', S.car, { 'Name': `${N.vanFull}/No Plate`, 'Seating Capacity': 3, 'Fuel Type': 'Diesel' }, 90);
  await sleep(4000); await c.rec('Vehicles', S.car, { 'Color': 'Red', 'Number of Doors': 5, 'Transmission': 'Automatic' });
  await ems.reload(); await c.form({ 'Color': 'Red', 'Number of Doors': 5, 'Seating Capacity': 3, 'Fuel Type': 'Diesel' });
}, { limit: 280 });
await T.step(7, async c => {
  const r = await ems.edit('Vehicles', T.need('car'), { 'Model': N.citra }); c.saved('model changed back', r);
  await c.until('Vehicles', S.car, { 'Name': `${N.citraFull}/No Plate`, 'Seating Capacity': 5, 'Fuel Type': 'Gasoline' }, 90);
  await sleep(4000); await c.rec('Vehicles', S.car, { 'Color': 'Red', 'Number of Doors': 5 });
}, { limit: 240 });

// ═══ part 3
const N = S.names; const plate = S.plate = 'TUS ' + T.code('plate', 4, '0123456789'), chassis = S.chassis = 'CH-' + T.code('chassis', 6, '0123456789');
const board = async word => {   // the board after a search: column → titles of its cards. A column off the screen draws its cards only when it is scrolled to
  await ems.list('Vehicles', 'Vehicles'); const p = ems.page, s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({ state: 'visible', timeout: 20000 });
  if (!(await s.locator('input:visible').count())) await s.locator('.icon-search').first().click(); await s.locator('input').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000); await sleep(800);
  const cols = p.locator('.boardDataRecordListWrap'), out = {};
  for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i), t = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'; if (!(await w.locator('.boardDataRecordItemWrap').count())) { out[t] = []; continue; }
    await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700); out[t] = (await w.locator('.boardDataRecordItemWrap .titleText').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()); }
  return out; };
const inColumn = async (c, name, column) => { let b = {}; for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(2000)) { b = await board(name); if ((b[column] || []).includes(name)) break; } const at = Object.keys(b).filter(k => b[k].includes(name)); c.eq('the card stands in the column', at.join(', '), column); };
await T.step(8, async c => {
  const r = await ems.edit('Vehicles', T.need('car'), { 'License Plate': plate, 'State': 'Registered', 'Registration Date': T.day(0), 'Chassis Number': chassis }); c.saved('the car is registered', r);
  await c.until('Vehicles', S.car, { 'Name': `${N.citraFull}/${plate}`, 'State': 'Registered', 'License Plate': plate, 'Registration Date': T.day(0), 'Chassis Number': chassis }, 90);
  await inColumn(c, `${N.citraFull}/${plate}`, 'Registered');
}, { limit: 240 });
await T.step(9, async c => {
  let r = await ems.edit('Vehicles', T.need('car'), { 'State': N.workshop }); c.saved('sent to the workshop', r);
  await c.until('Vehicles', S.car, { 'State': N.workshop }, 30); await inColumn(c, `${N.citraFull}/${plate}`, N.workshop);
  const wide = await ems.page.locator('.boardDataRecordListWrap').evaluateAll((es, own) => es.map(e => [((e.querySelector('.boardTitle') || {}).innerText || '').trim(), e.offsetWidth]).filter(x => x[0] === own || x[0] === 'Registered').map(x => x.join(' ')).join(' px, '), N.workshop); c.saw('Folded in Kanban is ticked on the own state; width of the columns: ' + wide + ' px');
  await ems.open('Vehicles', S.car); await ems.set('State', ''); await ems.set('State', 'Registered'); r = await ems.save(); c.saved('back from the workshop', r);   // emptied first: a click on a long name in the box opens that record
  await c.until('Vehicles', S.car, { 'State': 'Registered' }, 30); await inColumn(c, `${N.citraFull}/${plate}`, 'Registered');
}, { limit: 280 });
await T.step(10, async c => {
  await ems.startNew('Vehicles', 'Vehicles'); await ems.set('Model', N.bike); await sleep(1200);
  c.eq('new form: Vehicle Type', await ems.value('Vehicle Type'), /^Bike\b/);
  for (const [f, w] of [['Bike Frame Type', true], ['Frame Size', true], ['Electric Assistance', true], ['Seating Capacity', false], ['Number of Doors', false]]) c.eq(`new form shows ${f}`, await ems.visible(f), w);
  const r = await ems.submit(); c.saved('the delivery bike', r); S.bikeVehicle = r.rowId;
  await c.until('Vehicles', S.bikeVehicle, { 'Name': `${N.bikeFull}/No Plate`, 'Vehicle Type': 'Bike', 'Electric Assistance': 'on', 'Active': 'on', 'Odometer Unit': 'km' }, 90);
  await ems.open('Vehicles', S.bikeVehicle); await c.form({ 'Name': `${N.bikeFull}/No Plate`, 'Vehicle Type': 'Bike', 'Electric Assistance': 'on' });
  for (const [f, w] of [['Bike Frame Type', true], ['Frame Size', true], ['Seating Capacity', false], ['Number of Doors', false]]) c.eq(`the bike shows ${f}`, await ems.visible(f), w);
}, { limit: 240 });
