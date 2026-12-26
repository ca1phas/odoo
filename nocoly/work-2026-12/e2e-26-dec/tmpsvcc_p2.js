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
