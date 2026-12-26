// ═══ part 1
const F = T.from('E2E-SVC-14').names, CT = 'Contracts'; if (!S.plate) S.plate = 'CON ' + T.code('con', 4, '0123456789');
S.names = S.names || {insurer: T.name('Safe Insurance'), car: `${F.citraFull}/${S.plate}`}; const N = S.names, today = T.day(0), me = 'Boon Hong Chai (Travis)';      // 13 January 2027 is within 30 days until 12 January
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const poll = async (read, good, secs = 60) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const flags = (c, renew, overdue) => c.until('Vehicles', T.need('car'), {'Has Contracts to renew': renew, 'Has Contracts Overdue': overdue}, 90);
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (since, more, secs = 90) => { for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', '6b2ab5c0becccd95cf9e874a', '--since', since, '--title', S.plate], {maxBuffer: 2e7}).toString().trim(); if (more.test(o) || Date.now() - t0 > secs * 1000) return o; } };
await T.step(1, async c => {
  if (!S.insurer) { const r = await ems.create('Contacts', {'Name': N.insurer, 'Country': 'Malaysia'}, 'Contacts'); c.saved('insurer', r); S.insurer = r.rowId; }
  if (!S.car) { const r = await ems.create('Vehicles', {'Model': F.citra, 'License Plate': S.plate, 'State': 'Registered'}, 'Vehicles'); c.saved('vehicle', r); S.car = r.rowId; } await c.until('Vehicles', T.need('car'), {'Name': N.car}, 90);
  await ems.startNew(CT, 'Contracts'); await poll(() => ems.value('Contract Start Date'), v => /\d/.test(v || ''), 15); c.eq('Contract Start Date', await ems.value('Contract Start Date'), today); c.eq('Recurring Cost Frequency', await ems.value('Recurring Cost Frequency'), /^Monthly/);
  for (const w of ['Insurance', 'Leasing', 'Road Tax', F.road]) { const o = await Till.offers('Type', w); c.ok(`Type offers ${w}`, o.includes(w), o.slice(0, 5).join(' | ')); }
  const o = await Till.offers('Type', F.oil); c.ok('Type does not offer the oil change', !o.includes(F.oil), o.slice(0, 5).join(' | ') || 'nothing'); await ems.cancelNew();
}, {limit: 300});
await T.step(2, async c => {
  if (!S.tax) { const r = await ems.create(CT, {'Type': 'Road Tax', 'Vehicle': N.car, 'Contract Start Date': '2025-12-01', 'Contract Expiration Date': '2026-11-30', 'Cost': 90, 'Recurring Cost Frequency': 'No'}, 'Contracts'); c.saved('road tax', r); S.tax = r.rowId; }
  await c.until(CT, T.need('tax'), {'Status': 'Expired', 'Name': x => /Road Tax/.test(x) && String(x).includes(N.car), 'Cost': 90}, 90); await flags(c, 'off', 'on');
  await ems.open('Vehicles', S.car); await c.form({'Has Contracts Overdue': 'on', 'Has Contracts to renew': 'off'});
}, {limit: 240});
await T.step(3, async c => {
  c.saved('a year longer', await ems.edit(CT, T.need('tax'), {'Contract Expiration Date': '2027-11-30'})); await c.until(CT, S.tax, {'Status': 'Running'}, 90); await flags(c, 'off', 'off');
  c.saved('set back', await ems.edit(CT, S.tax, {'Contract Expiration Date': '2026-11-30'})); await c.until(CT, S.tax, {'Status': 'Expired'}, 90); await flags(c, 'off', 'on');
}, {limit: 300});
await T.step(4, async c => {
  await ems.open(CT, T.need('tax')); const p = await ems.press('Mark as Done'); c.saved('Mark as Done', p); c.saw('it asks: ' + (p.window || 'nothing')); await c.until(CT, S.tax, {'Status': 'Done'}, 90); await flags(c, 'off', 'off'); await ems.reload(); await c.form({'Status': 'Done'});
}, {limit: 240});
await T.step(5, async c => {
  if (!S.ins) { S.since = clock(); const r = await ems.create(CT, {'Type': 'Insurance', 'Vehicle': N.car, 'Vendor': N.insurer, 'Policy Number': 'POL-5', 'Contract Start Date': '2026-01-14', 'Contract Expiration Date': '2027-01-13', 'Recurring Cost': 1200, 'Recurring Cost Frequency': 'Yearly', 'Responsible': me}, 'Contracts'); c.saved('insurance', r); S.ins = r.rowId; }
  await c.until(CT, T.need('ins'), {'Status': 'Running', 'Cost per Month': 100, 'Expiring Soon': 'on', 'Vendor': N.insurer, 'Policy Number': 'POL-5', 'Responsible': /Boon Hong Chai/}, 120); await flags(c, 'on', 'off');
  await ems.list(CT, 'Expiring Soon'); const rows = await poll(() => ems.listRows(S.plate), v => Array.isArray(v) && v.length === 1, 30); c.eq('rows of the car in the view Expiring Soon', (rows || []).length, 1); c.has('it is the insurance', JSON.stringify((rows || [])[0] || {}), 'Insurance');
  await said(S.since, /ends on/); await sleep(8000); const o = await said(S.since, /ends on/), told = o.split('\n').filter(l => /ends on 13 January 2027/.test(l)); c.eq('notices to the responsible', told.length, 1); c.saw(told[0] || o.slice(0, 300));
}, {limit: 330});
await T.step(6, async c => {
  for (const [days, on] of [[30, 'off'], [29, 'on']]) { c.saved(`end in ${days} days`, await ems.edit(CT, T.need('ins'), {'Contract Expiration Date': T.day(days)})); await c.until(CT, S.ins, {'Contract Expiration Date': T.day(days), 'Expiring Soon': on, 'Status': 'Running'}, 90); await flags(c, on, 'off'); }
  c.saved('back to 13 January', await ems.edit(CT, S.ins, {'Contract Expiration Date': '2027-01-13'})); await c.until(CT, S.ins, {'Contract Expiration Date': '2027-01-13', 'Expiring Soon': 'on', 'Status': 'Running'}, 90); await flags(c, 'on', 'off');
}, {limit: 330});

// ═══ part 2
const N = S.names, CT = 'Contracts', VC = 'Vehicle Costs', today = T.day(0), nextYear = `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), poll = async (read, good, secs = 60) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const flags = (c, renew, overdue) => c.until('Vehicles', T.need('car'), {'Has Contracts to renew': renew, 'Has Contracts Overdue': overdue}, 90);
const count = async () => num((await api.get('Vehicles', S.car, ['Contract Count']))['Contract Count']);
const leaseLines = async () => (await api.find(VC, '', ['Date', 'Cost'], {where: {'Contract': S.lease}})).map(l => `${String(l.Date).slice(0, 7)} ${num(l.Cost).toFixed(2)}`).sort();
const oneLine = async (c, want) => { const l = await poll(leaseLines, v => v && v.join() === want.join(), 90); c.eq('cost lines of the lease', (l || []).join(', '), want.join(', ')); };
await T.step(7, async c => {
  if (!S.renewal) { await ems.open(CT, T.need('ins')); const p = await ems.press('Renew'); c.saved('Renew', p); c.has('question', p.window, 'Renew this contract?');
    S.renewal = ((await poll(async () => (await api.find(CT, '', ['Status'], {where: {'Vehicle': S.car}})).filter(r => ![S.tax, S.ins].includes(r._rowid)), v => v && v.length, 60)) || [])[0]?._rowid; }
  await c.until(CT, T.need('renewal'), {'Status': 'New', 'Vehicle': N.car, 'Type': 'Insurance', 'Vendor': N.insurer, 'Responsible': /Boon Hong Chai/, 'Contract Start Date': '2027-01-14', 'Contract Expiration Date': '2028-01-14', 'Recurring Cost': 1200, 'Recurring Cost Frequency': 'Yearly'}, 90);
  await c.until(CT, S.ins, {'Status': 'Running'}, 30); await flags(c, 'off', 'off'); c.eq('contracts of the car', (await api.find(CT, '', ['Status'], {where: {'Vehicle': S.car}})).length, 3);
  await ems.open(CT, S.renewal); await c.form({'Status': 'New', 'Contract Start Date': '2027-01-14', 'Contract Expiration Date': '2028-01-14'});
}, {limit: 300});
await T.step(8, async c => {
  const n = await count(); await ems.open(CT, T.need('renewal')); let p = await ems.press('Close'); c.saved('Close', p); c.has('question', p.window, 'Close this contract?');
  await c.until(CT, S.renewal, {'Status': 'Closed'}, 90); await c.until('Vehicles', S.car, {'Contract Count': n - 1}, 60); await flags(c, 'on', 'off');
  await ems.open(CT, S.renewal); await c.form({'Status': 'Closed'}); p = await ems.press('Reactivate'); c.saved('Reactivate', p); c.saw('it asks: ' + (p.window || 'nothing')); await c.until(CT, S.renewal, {'Status': 'New'}, 90); await c.until('Vehicles', S.car, {'Contract Count': n}, 60); await flags(c, 'off', 'off');
}, {limit: 330});
await T.step(9, async c => {
  T.need('renewal'); if (!S.lease) { const r = await ems.create(CT, {'Type': 'Leasing', 'Vehicle': N.car, 'Contract Start Date': today, 'Cost': 500, 'Recurring Cost': 950, 'Recurring Cost Frequency': 'Monthly'}, 'Contracts'); c.saved('lease', r); S.lease = r.rowId; }
  await c.until(CT, T.need('lease'), {'Status': 'Running', 'Contract Expiration Date': nextYear, 'Cost per Month': 950}, 90); await oneLine(c, [today.slice(0, 7) + ' 1450.00']);
  await c.until('Vehicles', S.car, {'Cost this Year': 2650}, 90); await ems.open('Vehicles', S.car); await c.form({'Cost this Year': 2650});
}, {limit: 300});
await T.step(10, async c => {
  c.saved('990 a month', await ems.edit(CT, T.need('lease'), {'Recurring Cost': 990})); await c.until(CT, S.lease, {'Cost per Month': 990}, 90); await oneLine(c, [today.slice(0, 7) + ' 1490.00']); await c.until('Vehicles', S.car, {'Cost this Year': 2690}, 90);
}, {limit: 240});
await T.step(11, async c => {
  const n = await count(); await ems.open(CT, T.need('lease')); const p = await ems.press('Close'); c.saved('Close', p); await c.until(CT, S.lease, {'Status': 'Closed'}, 90); await c.until('Vehicles', S.car, {'Contract Count': n - 1}, 60);
  await sleep(8000); await oneLine(c, [today.slice(0, 7) + ' 1490.00']); await c.until('Vehicles', S.car, {'Cost this Year': 2690}, 60);
}, {limit: 240});
await T.step(12, async c => {
  T.need('car'); const n = (await api.find(CT, '', ['Status'], {where: {'Vehicle': S.car}})).length; await ems.startNew(CT, 'Contracts'); await ems.fill({'Type': 'Leasing', 'Vehicle': N.car, 'Contract Start Date': today, 'Contract Expiration Date': T.day(-1), 'Recurring Cost': 10});
  const r = await ems.submit(); c.refused('end before the start', r, /The end date cannot be before the start date\./); await ems.cancelNew(); c.eq('contracts of the car', (await api.find(CT, '', ['Status'], {where: {'Vehicle': S.car}})).length, n);
}, {limit: 200});
