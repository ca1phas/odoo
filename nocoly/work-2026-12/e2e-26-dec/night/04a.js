// EVENING half: steps 1 to 3, to be run between 16:00 and 23:00. The night jobs of 00:50 and 00:55 work on these records; the morning half is part 2.
const CT = 'Contracts', VH = 'Vehicles', dayNo = d => Math.round((Date.parse(d + 'T00:00:00Z') - Date.UTC(1999, 11, 31)) / 864e5);      // the day number that the night jobs compare with
S.names = S.names || {van: T.name('night van'), lorry: T.name('night lorry'), car: T.name('night car'), tax: T.name('road tax'), ins: T.name('insurance'), lease: T.name('lease')}; const N = S.names;
const plates = {van: 'NVA ' + T.code('van', 4, '0123456789'), lorry: 'NLO ' + T.code('lorry', 4, '0123456789'), car: 'NCA ' + T.code('car', 4, '0123456789')};
const flags = (c, k, renew, overdue, secs = 90) => c.until(VH, T.need(k), {'Has Contracts to renew': renew, 'Has Contracts Overdue': overdue}, secs);
const stamp = (back = 0) => new Date(Date.now() + 288e5 - back).toISOString().slice(0, 16).replace('T', ' ');
const said = (since, title) => process.mainModule.require('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', '6b2ab5c0becccd95cf9e874a', '--since', since, '--title', title], {encoding: 'utf8', timeout: 90000}).split('\n').filter(l => / ends on /.test(l));
await T.step(1, async c => {
  // an existing model, used as it is: a real one when there is one, else one of an earlier acceptance test
  if (!S.model) { const m = (await api.find('Models', '', ['Model name'], {pageSize: 100})).map(x => x['Model name']).filter(Boolean); S.model = m.find(x => !/TEST|UAT|QA|ZZ/i.test(x)) || m.find(x => /^UAT/.test(x)) || m[0]; } c.ok('an existing model', !!S.model, S.model);
  for (const k of ['van', 'lorry', 'car']) if (!S[k]) { const r = await ems.create(VH, {'Model': S.model, 'License Plate': plates[k], 'Location': N[k]}, 'Vehicles'); c.saved(k, r); S[k] = r.rowId; }
  for (const k of ['van', 'lorry', 'car']) { const v = await c.until(VH, T.need(k), {'Name': new RegExp(plates[k]), 'License Plate': plates[k], 'Active': 'on'}, 90); S[k + 'Name'] = v.Name; await flags(c, k, 'off', 'off', 10); }
}, {limit: 240});
const contract = async (c, k, car, v, want) => {
  if (!S[k]) { S[k + 'At'] = stamp(60e3); const r = await ems.create(CT, {'Type': v.type, 'Vehicle': T.need(car + 'Name'), 'Reference': N[k], ...v.rest, 'Responsible': me}, 'Contracts'); c.saved(k, r); S[k] = r.rowId; }
  return c.until(CT, T.need(k), {'Type': v.type, 'Reference': N[k], 'Responsible': me, ...want}, 120);
};
await T.step(2, async c => {
  // the job of 00:50 expires what is New or Running and whose Expiry Day lies before its today
  await contract(c, 'tax', 'van', {type: 'Road Tax', rest: {'Contract Start Date': T.day(-364), 'Contract Expiration Date': today, 'Cost': 90, 'Recurring Cost Frequency': 'No'}}, {'Status': 'Running', 'Expiring Soon': 'on', 'Contract Start Date': T.day(-364), 'Contract Expiration Date': today, 'Cost': 90, 'Expiry Day': dayNo(today)});
  await flags(c, 'van', 'on', 'off'); await ems.open(VH, S.van); await c.form({'Has Contracts to renew': 'on', 'Has Contracts Overdue': 'off'});
}, {limit: 260});
await T.step(3, async c => {
  const same = {'Contract Start Date': T.day(-300), 'Recurring Cost': 1200, 'Recurring Cost Frequency': 'Yearly'};
  // the job of 00:55 has those looked at whose day to look again has come: 29 days before the end (the company's alert is 30 days; an empty Alert days counts as 30)
  await contract(c, 'ins', 'lorry', {type: 'Insurance', rest: {...same, 'Contract Expiration Date': T.day(30)}}, {'Status': 'Running', 'Cost per Month': 100, 'Contract Expiration Date': T.day(30), 'Look again on day': dayNo(T.day(1))});
  await contract(c, 'lease', 'car', {type: 'Leasing', rest: {...same, 'Contract Expiration Date': T.day(31)}}, {'Status': 'Running', 'Cost per Month': 100, 'Contract Expiration Date': T.day(31), 'Look again on day': dayNo(T.day(2))});
  await sleep(8000); for (const k of ['ins', 'lease']) await c.rec(CT, S[k], {'Expiring Soon': 'off'}); for (const k of ['lorry', 'car']) await flags(c, k, 'off', 'off', 10);
  c.eq('notices about the insurance so far', said(S.insAt, plates.lorry).length, 0); c.eq('notices about the lease so far', said(S.leaseAt, plates.car).length, 0); c.eq('notices about the road tax', said(S.taxAt, plates.van).length, 1);
}, {limit: 330});
// how it stands this evening: the morning half compares with it. Never written again on a later day.
if (S.lease && !T.upto && (!S.eve || S.eve.day === T.day(0))) { const e = {}; for (const k of ['tax', 'ins', 'lease']) { const r = await api.get(CT, S[k], ['Status', 'Expiring Soon', 'Expiry Day', 'Look again on day']); delete r._rowid; e[k] = r; } S.plates = plates; S.eve = {day: T.day(0), at: stamp(), ...e}; }
