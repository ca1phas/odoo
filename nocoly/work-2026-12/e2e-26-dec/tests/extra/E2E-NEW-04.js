// ═══ part 1
const me = 'Boon Hong Chai (Travis)', today = T.day(0);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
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

// ═══ part 2
const me = 'Boon Hong Chai (Travis)', today = T.day(0);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
// ── for the morning halves ──
const cp = process.mainModule.require('child_process');
// these steps belong to the day after the evening half: on any other day they are blocked, not wrong
const night = () => { const d = (S.eve || {}).day; if (d !== T.day(-1)) { const e = new Error(d ? `the evening half was run on ${d}: these steps belong to the day after it, today is ${T.day(0)}` : 'the evening half (part 1) has not been run'); e.blocked = true; throw e; } };
const hist = (...a) => { const o = cp.execFileSync(L.ROOT + '/hist.py', a, {encoding: 'utf8', timeout: 170000}); if (/COULD NOT READ/.test(o)) throw new Error('the run history could not be read: ' + o.slice(0, 200)); return o.split('\n').filter(l => / › /.test(l)); };
// a job ran once on that day, at its hour (a minute or two late is fine), and it ended well
const job = (c, wf, what, at, day = today) => { const l = hist('--since', `${day} 00:00`, '--until', `${day} 23:59`, '--wf', wf, '--status', 'all'), late = l.length ? (Date.parse(l[0].slice(0, 16).replace(' ', 'T') + 'Z') - Date.parse(`${day}T${at}:00Z`)) / 6e4 : -1; c.eq(`${what}: runs on ${day}`, l.length, 1); c.ok(`${what}: at ${at} and ended well`, late >= 0 && late <= 3 && l.every(x => / \| done \| /.test(x)), l.join(' ; ').slice(0, 300) || 'no run'); };
// failed and stopped runs of the night on these worksheets: those on own records count, the others are only mentioned
const failed = (c, sheets, from = `${today} 00:00`) => { const l = hist('--since', from, '--until', `${today} 09:00`, '--ws', sheets), mine = l.filter(x => Object.values(S.names).concat(Object.values(S.plates || {})).some(n => x.includes(n))); c.eq('failed or stopped runs of the night on own records', mine.length, 0); if (l.length) c.saw(`${mine.length} of ${l.length} failed or stopped runs are ours: ${l.slice(0, 3).join(' ; ').slice(0, 400)}`); };
const said = (wf, since, title) => cp.execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, '--title', title], {encoding: 'utf8', timeout: 120000}).split('\n').filter(l => / \| /.test(l) && !/ \| - *$/.test(l));
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).some(v => String(v).includes(word))); };
// MORNING half: steps 4 to 8, on the day after the evening half, after 09:00.
const N = S.names, P = S.plates || {}, CT = 'Contracts', VH = 'Vehicles', NOTE = '6b2ab5c0becccd95cf9e874a', dmyWords = /ends on (\d{2}\/\d{2}\/\d{4}|\d{1,2} [A-Z][a-z]+ \d{4})/;
const flags = (c, k, renew, overdue, secs = 5) => c.until(VH, T.need(k), {'Has Contracts to renew': renew, 'Has Contracts Overdue': overdue}, secs);
await T.step(4, async c => {
  night(); await c.rec(CT, T.need('tax'), {'Status': 'Expired', 'Contract Expiration Date': S.eve.day}); await c.rec(VH, T.need('van'), {'Has Contracts Overdue': 'on'});
  await ems.open(CT, S.tax, 'All'); await c.form({'Status': 'Expired'}); await ems.open(VH, S.van); await c.form({'Has Contracts Overdue': 'on'});
}, {limit: 150});
await T.step(5, async c => {
  night(); await c.rec(CT, T.need('ins'), {'Status': 'Running', 'Expiring Soon': 'on'}); await flags(c, 'lorry', 'on', 'off'); c.eq('in the view Expiring Soon', (await found(CT, 'Expiring Soon', P.lorry)).length, 1);
  const l = said(NOTE, `${S.eve.day} 23:00`, P.lorry).filter(x => dmyWords.test(x)); c.eq('the responsible was told', l.length, 1); c.saw((l[0] || 'no notice').slice(0, 260));
}, {limit: 200});
await T.step(6, async c => {
  night(); await c.rec(CT, T.need('lease'), {'Status': 'Running', 'Expiring Soon': 'off'}); await flags(c, 'car', 'off', 'off'); c.eq('in the view Expiring Soon', (await found(CT, 'Expiring Soon', P.car)).length, 0); c.eq('notices', said(NOTE, `${S.eve.day} 23:00`, P.car).length, 0);
}, {limit: 200});
await T.step(7, async c => { night(); await job(c, '6b203a51a7d279fdd1c03310', 'Contracts: expiring and expired', '00:50'); await job(c, '6b2ab5dae4b29d3f7da50a80', 'Look for contracts that end', '00:55'); failed(c, 'Contracts,Vehicles'); }, {limit: 200});
await T.step(8, async c => {
  night(); const from = T.day(0), to = `${Number(from.slice(0, 4)) + 1}${from.slice(4)}`;
  if (!S.renewal) { await ems.open(CT, T.need('tax'), 'All'); await press(c, 'Renew'); S.renewal = ((await poll(async () => (await api.find(CT, '', ['Status'], {where: {'Vehicle': S.van}, pageSize: 20})).filter(r => r._rowid !== S.tax), undefined, 60)) || [])[0]?._rowid; }
  await c.until(CT, T.need('renewal'), {'Type': 'Road Tax', 'Vehicle': new RegExp(P.van), 'Contract Start Date': from, 'Contract Expiration Date': to, 'Status': 'Running', 'Cost': 90}, 90);      // the renewal ends on the same day of the next year, as E2E-SVC-17 step 7 found
  await ems.open(CT, S.tax, 'All'); await press(c, 'Mark as Done'); await c.until(CT, S.tax, {'Status': 'Done'}, 90); await flags(c, 'van', 'off', 'off', 90);
}, {limit: 300});
