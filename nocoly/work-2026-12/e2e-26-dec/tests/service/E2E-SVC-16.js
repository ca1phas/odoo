// ═══ part 1
const F = T.from('E2E-SVC-14').names; if (!S.plate) S.plate = 'ODO ' + T.code('odo', 4, '0123456789');
S.names = S.names || {garage: T.name('Klang Garage'), devi: T.name('Driver Devi'), car: `${F.citraFull}/${S.plate}`}; const N = S.names, OR = 'Odometer Readings', today = T.day(0), first = T.day(-25), between = T.day(-16);      // 1 and 10 December on the day the flow was written
const readings = async (cols = ['Odometer Value', 'Date', 'Distance (km)']) => api.find(OR, '', cols, {where: {'Vehicle': S.car}});
const costs = async () => api.find('Vehicle Costs', '', ['Description', 'Date', 'Cost'], {where: {'Vehicle': S.car}});
const reading = async (c, key, date, km) => { if (!S[key]) { const r = await ems.create(OR, {'Date': date, 'Vehicle': N.car, 'Odometer Value': km}, 'All'); c.saved(`reading ${km}`, r); S[key] = r.rowId; } return T.need(key); };
await T.step(1, async c => {
  if (!S.garage) { const r = await ems.create('Contacts', {'Name': N.garage, 'Country': 'Malaysia'}, 'Contacts'); c.saved('garage', r); S.garage = r.rowId; }
  if (!S.devi) { const r = await ems.create('Contacts', {'Name': N.devi}, 'Contacts'); c.saved('driver', r); S.devi = r.rowId; }
  if (!S.car) { const r = await ems.create('Vehicles', {'Model': F.citra, 'License Plate': S.plate, 'State': 'Registered', 'Driver': N.devi}, 'Vehicles'); c.saved('vehicle', r); S.car = r.rowId; }
  await c.until('Vehicles', T.need('car'), {'Name': N.car, 'Driver': N.devi}, 90);
  await reading(c, 'r1', first, 12000); await c.until(OR, S.r1, {'Name': x => String(x).startsWith(N.car), 'Driver': N.devi, 'Date': first, 'Odometer Value': 12000, 'Distance (km)': 0}, 90);
  await c.until('Vehicles', S.car, {'Last Odometer': 12000}, 90); await ems.open('Vehicles', S.car); await c.form({'Last Odometer': 12000});
}, {limit: 300});
await T.step(2, async c => {
  await reading(c, 'r2', today, 12640); await c.until(OR, S.r2, {'Distance (km)': 640, 'Driver': N.devi}, 90);
  await c.until('Vehicles', T.need('car'), {'Last Odometer': 12640, 'Distance this Year (km)': 640}, 90); await ems.open('Vehicles', S.car); await c.form({'Last Odometer': 12640, 'Distance this Year (km)': 640});
}, {limit: 240});
await T.step(3, async c => {
  T.need('r2'); await ems.startNew(OR, 'All'); await ems.fill({'Date': today, 'Vehicle': N.car, 'Odometer Value': 12500}); const r = await ems.submit(); c.refused('lower than the last one', r, /The odometer value cannot be lower than the previous one\./); await ems.cancelNew();
  c.eq('readings of the car', (await readings()).length, 2);
}, {limit: 200});
await T.step(4, async c => {
  await reading(c, 'r3', between, 12300); await c.until(OR, S.r3, {'Date': between, 'Distance (km)': 300}, 90); await c.until(OR, T.need('r2'), {'Distance (km)': 340}, 90);
  await c.until('Vehicles', S.car, {'Last Odometer': 12640, 'Distance this Year (km)': 640}, 90);
}, {limit: 240});
await T.step(5, async c => {
  T.need('r3'); if (!S.visit) { await ems.startNew('Services', 'Services'); await ems.fill({'Service Type': F.oil, 'Vehicle': N.car, 'Date': today, 'Cost': 350, 'Vendor': N.garage, 'Vendor Reference': 'KG-88', 'Odometer Value': 12700}); const r = await ems.submit(); c.saved('visit', r); S.visit = r.rowId; }
  await c.until('Services', T.need('visit'), {'Stage': 'New', 'Driver': N.devi, 'Cost': 350, 'Vendor': N.garage, 'Vendor Reference': 'KG-88', 'Odometer': /\S/}, 90);
  const all = await readings(); c.eq('readings of the car', all.length, 4); const own = all.filter(r => Number(r['Odometer Value']) === 12700); c.eq('readings of 12,700', own.length, 1); c.eq('its date', (own[0] || {}).Date, today);
  await c.until('Vehicles', S.car, {'Services': 1, 'Last Odometer': 12700, 'Cost this Year': 350, 'Distance this Year (km)': 700, 'Cost per km': 0.5}, 90);
  await ems.open('Vehicles', S.car); await c.form({'Services': 1, 'Last Odometer': 12700, 'Cost this Year': 350, 'Distance this Year (km)': 700, 'Cost per km': 0.5});
}, {limit: 300});
