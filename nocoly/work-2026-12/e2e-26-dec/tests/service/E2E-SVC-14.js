// ═══ part 1
// names: later flows (15 to 19) read them from S.names; in a picker a model is shown by its full name, motors/model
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
});
await T.step(2, async c => {
  let r = await ems.create('Vehicle Tags', { 'Tag Name': N.poolCar }); c.refused('the tag a second time', r, /already|exist|duplicate|unique|repeat/i); await ems.cancelNew();
  r = await ems.create('Vehicle States', { 'Name': N.workshop, 'Sequence': 91 }); c.refused('the state a second time', r, /already|exist|duplicate|unique|repeat/i); await ems.cancelNew();
  c.eq('tags of this name', (await api.find('Vehicle Tags', N.poolCar, ['Tag Name'], { where: { 'Tag Name': N.poolCar } })).length, 1);
  c.eq('states of this name', (await api.find('Vehicle States', N.workshop, ['Name'], { where: { 'Name': N.workshop } })).length, 1);
});
await T.step(3, async c => {
  let r = await ems.create('Models', { 'Model name': N.citra, 'Manufacturer': N.motors, 'Vehicle Type': 'Car', 'Category': N.cityCars, 'Model Year': '2026', 'Color': 'White', 'Seating Capacity': 5, 'Number of Doors': 5, 'Fuel Type': 'Gasoline', 'Transmission': 'Automatic', 'Power': 75, 'Power Unit': 'kW', 'CO₂ Emissions': 120 }); c.saved('Citra', r); S.citra = r.rowId;
  r = await ems.create('Models', { 'Model name': N.van, 'Manufacturer': N.motors, 'Vehicle Type': 'Car', 'Seating Capacity': 3, 'Fuel Type': 'Diesel' }); c.saved('Citra Van', r); S.van = r.rowId;
  await ems.startNew('Models'); await ems.fill({ 'Model name': N.bike, 'Manufacturer': N.motors, 'Vehicle Type': 'Bike' });
  for (const f of ['Seating Capacity', 'Number of Doors', 'Trailer Hitch']) c.eq(`Bike shows ${f}`, await ems.visible(f), false);
  await ems.set('Electric Assistance', 'on'); r = await ems.submit(); c.saved('City bike', r); S.bike = r.rowId;
  await c.until('Models', S.citra, { 'Display Name': `${N.motors}/${N.citra}`, 'Seating Capacity': 5, 'Number of Doors': 5, 'Fuel Type': 'Gasoline', 'Transmission': 'Automatic', 'Color': 'White', 'Power': 75, 'CO₂ Emissions': 120, 'Active': 'on' }, 90);
  await c.until('Models', S.van, { 'Display Name': `${N.motors}/${N.van}`, 'Seating Capacity': 3, 'Fuel Type': 'Diesel', 'Number of Doors': '' }, 90);
  await c.until('Models', S.bike, { 'Display Name': `${N.motors}/${N.bike}`, 'Vehicle Type': 'Bike', 'Electric Assistance': 'on' }, 90);
});
await T.step(4, async c => {
  await ems.startNew('Vehicles', 'Vehicles'); await ems.fill({ 'License Plate': 'NO MODEL' }); const r = await ems.submit();
  c.refused('a vehicle without a model', r, /Model/); await ems.cancelNew();
});
