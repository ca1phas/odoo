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

// ═══ part 2
const F = T.from('E2E-SVC-14').names, OR = 'Odometer Readings', today = T.day(0), first = T.day(-25); S.names = {...S.names, small: T.name('Small parts')}; if (!S.plateMi) { S.plateMi = 'MIL ' + T.code('mil', 4, '0123456789'); S.names = {...S.names, miles: `${F.citraFull}/${S.plateMi}`}; } const N = S.names;
const readings = async (car = S.car) => api.find(OR, '', ['Odometer Value', 'Date', 'Distance (km)'], {where: {'Vehicle': car}});
const costs = async () => api.find('Vehicle Costs', '', ['Description', 'Date', 'Cost'], {where: {'Vehicle': S.car}}); const visits = async () => (await api.find('Services', '', ['Stage'], {where: {'Vehicle': S.car}})).length;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), poll = async (read, good, secs = 60) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
// the more menu of the open record › Delete › yes
const removeOpen = async c => { const p = ems.page; await p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); await p.locator('.hap-dropdown:visible li, .hap-popover:visible li, .rc-trigger-popup:visible li, .ming.Menu:visible .MenuItem').filter({hasText: /^\s*Delete\s*$/}).last().click({timeout: 8000});
  const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({timeout: 10000}); const t = (await w.innerText()).replace(/\s+/g, ' '); c.ok('asks before deleting', /delete/i.test(t), t.slice(0, 160)); await w.locator('button, .Button').filter({hasText: /^\s*(Delete|Confirm|OK)\s*$/}).last().click(); await ems.idle(900, 8000); };
await T.step(6, async c => {
  T.need('visit'); for (const st of ['Running', 'Done']) if (!S['is' + st]) { c.saved(st, await ems.edit('Services', S.visit, {'Stage': st})); await c.until('Services', S.visit, {'Stage': st}, 60); S['is' + st] = true; }
  if (num((await api.get('Services', S.visit, ['Cost'])).Cost) !== 378) c.saved('the garage charges more', await ems.edit('Services', S.visit, {'Cost': 378}));
  await c.until('Services', S.visit, {'Stage': 'Done', 'Cost': 378}, 60); await c.until('Vehicles', S.car, {'Services': 1, 'Last Odometer': 12700, 'Cost this Year': 378, 'Distance this Year (km)': 700, 'Cost per km': 0.54}, 90);
  const l = await costs(); c.eq('cost lines of the car', l.length, 1); c.eq('the line', (l[0] || {}).Cost, 378); c.eq('its date', (l[0] || {}).Date, today);
  const r = await readings(); c.eq('readings of the car', r.length, 4); c.eq('readings of 12,700', r.filter(x => num(x['Odometer Value']) === 12700).length, 1);
}, {limit: 300});
await T.step(7, async c => {
  T.need('visit'); const n = await visits(); await ems.startNew('Services', 'Services'); await ems.fill({'Service Type': F.oil, 'Vehicle': N.car, 'Date': today, 'Cost': 10, 'Odometer Value': 12600}); let r = await ems.submit(); c.refused('lower odometer', r, /The odometer value cannot be lower than the previous one\./); await ems.cancelNew();
  await ems.startNew('Services', 'Services'); await ems.fill({'Service Type': F.oil, 'Vehicle': N.car, 'Date': today, 'Cost': 10, 'End of Service': T.day(-1)}); r = await ems.submit(); c.refused('end before the date', r, /The end must be on or after the date\./); await ems.cancelNew();
  c.eq('visits of the car', await visits(), n); c.eq('readings of the car', (await readings()).length, 4);
}, {limit: 240});
await T.step(8, async c => {
  if (!S.small) { const r = await ems.create('Service Types', {'Name': N.small, 'Category': 'Service'}); c.saved('service type', r); S.small = r.rowId; }
  if (!S.wipers) { const r = await ems.create('Services', {'Service Type': N.small, 'Vehicle': N.car, 'Date': today, 'Cost': 80}, 'Services'); c.saved('visit', r); S.wipers = r.rowId; }
  if (!S.called) { await c.until('Vehicles', S.car, {'Cost this Year': 458, 'Services': 2}, 90); c.eq('cost lines before', (await poll(costs, v => v && v.length === 2)).length, 2); await ems.open('Vehicles', S.car); await c.form({'Cost this Year': 458}); c.saved('called off', await ems.edit('Services', T.need('wipers'), {'Stage': 'Cancelled'})); S.called = true; }
  await c.until('Services', S.wipers, {'Stage': 'Cancelled'}, 60); await c.until('Vehicles', S.car, {'Cost this Year': 378, 'Cost per km': 0.54}, 90);
  const l = await poll(costs, v => v && v.length === 1); c.eq('cost lines after', l.map(x => num(x.Cost)).join(', '), '378'); await ems.open('Vehicles', S.car); await c.form({'Cost this Year': 378});
}, {limit: 300});
await T.step(9, async c => {
  T.need('car'); if (!S.typo) { const r = await ems.create(OR, {'Date': today, 'Vehicle': N.car, 'Odometer Value': 21700}, 'All'); c.saved('21,700 by mistake', r); S.typo = r.rowId; }
  if (!S.typoGone) { await c.until('Vehicles', S.car, {'Last Odometer': 21700, 'Distance this Year (km)': 9700}, 90); await c.until(OR, S.typo, {'Distance (km)': 9000}, 60); await ems.open(OR, T.need('typo'), 'All'); await removeOpen(c); S.typoGone = true; }
  const r = await poll(readings, v => v && v.length === 4); c.eq('readings of the car', r.map(x => num(x['Odometer Value'])).sort().join(', '), '12000, 12300, 12640, 12700'); await c.until('Vehicles', S.car, {'Last Odometer': 12700, 'Distance this Year (km)': 700, 'Cost per km': 0.54}, 90);
  await ems.open('Vehicles', S.car); await c.form({'Last Odometer': 12700, 'Distance this Year (km)': 700});
}, {limit: 300});
await T.step(10, async c => {
  if (!S.miles) { const r = await ems.create('Vehicles', {'Model': F.citra, 'License Plate': S.plateMi, 'State': 'Registered', 'Odometer Unit': 'mi'}, 'Vehicles'); c.saved('car in miles', r); S.miles = r.rowId; } await c.until('Vehicles', T.need('miles'), {'Name': N.miles, 'Odometer Unit': 'mi'}, 90);
  for (const [k, d, v] of [['m1', first, 10000], ['m2', today, 10100]]) if (!S[k]) { const r = await ems.create(OR, {'Date': d, 'Vehicle': N.miles, 'Odometer Value': v}, 'All'); c.saved('reading ' + v, r); S[k] = r.rowId; await c.until(OR, S[k], {'Distance (km)': k === 'm1' ? 0 : 160.93}, 90); }
  await c.until('Vehicles', S.miles, {'Last Odometer': 10100, 'Distance this Year (km)': 160.93}, 90); await ems.open('Vehicles', S.miles); await c.form({'Last Odometer': 10100, 'Distance this Year (km)': 160.93});
}, {limit: 300});
