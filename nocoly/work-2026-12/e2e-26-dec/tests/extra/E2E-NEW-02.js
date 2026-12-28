// ═══ part 1
const me = 'Boon Hong Chai (Travis)', today = T.day(0);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
// EVENING half: steps 1 to 5, to be run between 16:00 and 23:00. The night jobs of 00:10, 00:15, 00:20 and 00:40 work on these records; the morning half is part 2.
S.names = {aini: T.name('Night Aini'), bala: T.name('Night Bala'), chen: T.name('Night Chen'), dara: T.name('Night Dara'), esah: T.name('Night Esah'), rest: T.name('yearly rest'), earned: T.name('earned rest'), plan: T.name('a day a day'), ...(S.names || {})}; const N = S.names, E = 'Employees', V = 'Employee Versions';
const dayNo = d => Math.round((Date.parse(d + 'T00:00:00Z') - Date.UTC(1999, 11, 31)) / 864e5);      // the day number that the night jobs compare with
const versions = async k => api.find(V, '', ['Effective Date', 'Wage', 'Contract Start Date', 'Contract End Date', 'Working Hours'], {where: {'Employee': T.need(k)}, pageSize: 10});
await T.step(1, async c => {
  for (const k of ['aini', 'bala', 'chen', 'dara']) if (!S[k]) { const r = await ems.create(E, {'Employee Name': N[k]}, 'Employees'); c.saved(k, r); S[k] = r.rowId; }
  for (const k of ['aini', 'bala', 'chen', 'dara']) { await c.until(E, T.need(k), {'Employee Name': N[k], 'Active': 'on', 'Current Version': /\S/}, 90); const v = await versions(k); c.eq(`versions of ${k}`, v.length, 1); c.eq(`version of ${k} starts`, String((v[0] || {})['Effective Date']).slice(0, 10), today); S[k + 'Ver'] = (v[0] || {})._rowid; }
}, {limit: 240});
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const offered = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name).join(', ');
const register = async (c, k, fill, want) => {
  if ((await api.get(E, T.need(k), ['Departure Date']))['Departure Date'] === '') { await ems.open(E, S[k], 'Employees'); await press(c, 'Archive', {fill: {'Departure Reason': 'Resigned', ...fill}}); }
  await c.until(E, S[k], {'Departure Reason': 'Resigned', ...want}, 90);
};
await T.step(2, async c => {
  // The night job takes who has "Departure planned" and a day to archive that has come. With today as the last day and the archive day left empty the app archives at once (see below), so nobody would be left for
  // the night: for Aini the day is typed in the window, as a user can.
  await register(c, 'aini', {'Departure Date': today, 'Archive Employee On': T.day(1)}, {'Active': 'on', 'Departure Date': today, 'Archive Employee On': T.day(1), 'Departure planned (Service)': 'on', 'Archive on day (Service)': dayNo(T.day(1))}); await sleep(6000);
  await register(c, 'dara', {'Departure Date': T.day(10)}, {'Active': 'on', 'Departure Date': T.day(10), 'Archive Employee On': T.day(11), 'Departure planned (Service)': 'on', 'Archive on day (Service)': dayNo(T.day(11))});
  for (const k of ['aini', 'dara']) { c.eq(`${k} in Leaving`, (await found(E, 'Leaving', N[k])).length, 1); await ems.open(E, S[k], 'Employees'); c.has(`buttons of ${k}`, await offered(), 'Cancel Departure'); }
  // The last day is today and the archive day is left empty: archived at once, as in Odoo 19 and as the words of the window say since 27 December (fixes/REPAIRS.md, E2E-NEW-B26)
  if (!S.esah) { const r = await ems.create(E, {'Employee Name': N.esah}, 'Employees'); c.saved('esah', r); S.esah = r.rowId; } await c.until(E, S.esah, {'Current Version': /\S/}, 90);
  await register(c, 'esah', {'Departure Date': today}, {'Departure Date': today}); await sleep(8000); await c.until(E, S.esah, {'Active': 'off', 'Archive Employee On': today}, 60); c.eq('esah in Archived', (await found(E, 'Archived', N.esah)).length, 1); c.eq('esah in Leaving', (await found(E, 'Leaving', N.esah)).length, 0);
}, {limit: 330});
await T.step(3, async c => {
  c.saved('wage of today', await ems.edit(V, T.need('balaVer'), {'Wage': 3800}, 'All'));
  if (!S.balaVer2) { const r = await ems.create(V, {'Employee': N.bala, 'Effective Date': T.day(1), 'Wage': 4200}, 'All'); c.saved('version of tomorrow', r); S.balaVer2 = r.rowId; }
  await c.until(V, T.need('balaVer2'), {'Employee': N.bala, 'Effective Date': T.day(1), 'Wage': 4200, 'Active': 'on'}, 60); await sleep(8000);
  await c.until(E, S.bala, {'Current Version': new RegExp(today + '|' + today.split('-').reverse().join('/')), 'Wage': 3800}, 90);
  c.saved('contract of 8 days', await ems.edit(V, T.need('chenVer'), {'Contract Start Date': today, 'Contract End Date': T.day(8)}, 'All'));
  await c.until(V, S.chenVer, {'Contract Start Date': today, 'Contract End Date': T.day(8)}, 60);
  // the night job takes who has a day to look again that has come: tomorrow, when 7 days are left
  await c.until(E, S.chen, {'Contract End Date': T.day(8), 'Ending Soon': '', 'Look again on day': dayNo(T.day(1)), 'HR Responsible': me}, 90);
}, {limit: 260});
const newType = async (c, k) => { if (!S[k]) { await ems.startNew('Time Off Types', 'Time Off Types'); await ems.fill({'Time Off Type': N[k], 'Duration Type': 'Day', 'Requires allocation': 'on'}); await ems.idle(500, 5000); await ems.fill({'Allow Employee Requests': 'on', 'Time Off Validation': 'None needed', 'Approval': 'None needed'}); const r = await ems.submit(); c.saved(N[k], r); S[k] = r.rowId; await sleep(4000); }
  await c.rec('Time Off Types', T.need(k), {'Time Off Type': N[k], 'Duration Type': 'Day', 'Requires allocation': 'on', 'Allow Employee Requests': 'on', 'Time Off Validation': 'None needed', 'Approval': 'None needed', 'Active': 'on'}); };
const allocate = async (c, k, v, want) => { if (!S[k]) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.chen, 'Time Off Type': v.type, 'Allocation Type': v.kind}); await ems.idle(500, 5000); await ems.fill(v.rest); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; } return c.until('Allocations', T.need(k), {'Status': 'Approved', ...want}, 150); };
const balance = async key => (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type', 'Allocated', 'Taken', 'Left', 'Next Change Day'], {where: {'Employee': T.need('chen')}, pageSize: 20})).find(b => String(b['Time Off Type']).includes(N[key]));
await T.step(4, async c => {
  await newType(c, 'rest'); const work = [1, 2, 3].filter(n => ![0, 6].includes(new Date(T.day(n) + 'T00:00:00Z').getUTCDay())).length; S.work = work;
  await allocate(c, 'five', {type: N.rest, kind: 'Regular Allocation', rest: {'Number of Days': 5, 'Start Date': T.day(-30), 'End Date': today.slice(0, 4) + '-12-31'}}, {'Number of Days': 5, 'Start Date': T.day(-30)});
  if (!S.leave) { await ems.startNew('Time Off', 'Time Off'); await ems.fill({'Employee': N.chen, 'Time Off Type': N.rest}); await ems.idle(600, 6000); await ems.fill({'Request Start Date': T.day(1), 'Request End Date': T.day(3)}); await ems.idle(600, 6000); const r = await ems.submit(); c.saved('time off', r); S.leave = r.rowId; }
  await c.until('Time Off', T.need('leave'), {'Status': 'Approved', 'Duration (Days)': work}, 120);
  await allocate(c, 'three', {type: N.rest, kind: 'Regular Allocation', rest: {'Number of Days': 3, 'Start Date': T.day(1)}}, {'Number of Days': 3, 'Start Date': T.day(1), 'End Date': ''});
  let b; await poll(async () => (b = await balance('rest')), v => v && num(v.Allocated) === 5 && num(v.Taken) === work && /3 more days/.test(v.Balance), 120);
  c.eq('Allocated', (b || {}).Allocated, 5); c.eq('Taken', (b || {}).Taken, work); c.eq('Left', (b || {}).Left, 5 - work); c.has('text of the balance', String((b || {}).Balance), '3 more days from'); c.eq('the night looks at it on', num((b || {})['Next Change Day']), dayNo(T.day(1)));
  await c.until(E, S.chen, {'Presence': x => x !== 'On Time Off', 'Look where they are on day (Service)': dayNo(T.day(1))}, 60); S.balanceText = (b || {}).Balance;
}, {limit: 420});
await T.step(5, async c => {
  await newType(c, 'earned');
  if (!S.plan) {
    await ems.startNew('Accrual Plans', 'All'); await ems.fill({'Name': N.plan, 'Time Off Type': N.earned, 'When the time is accrued?': 'At the end of the accrual period', 'Switch employees to the new accrual level': 'Immediately', 'Unused time is carried over': 'on'}); await ems.idle(500, 5000); await ems.fill({'Carry-Over Time': 'At the start of the year'});
    await ems.addRow('Milestones', {'This milestone will be reached': 'At allocation creation', 'Rate': 1, 'Unit': 'Day(s)', 'Frequency': 'Daily', 'After a year, unused time off will be': 'Carried over', 'How much time can be carried over': 'Unlimited'}); const r = await ems.submit(); c.saved('accrual plan', r); S.plan = r.rowId; await sleep(5000);
  }
  await c.rec('Accrual Plans', T.need('plan'), {'Name': N.plan, 'When the time is accrued?': 'At the end of the accrual period', 'Switch employees to the new accrual level': 'Immediately', 'Carry-Over Time': 'At the start of the year', 'Unused time is carried over': 'on'}); await c.lines('Accrual Plans', S.plan, 'Milestones', [{'Rate': 1, 'Unit': 'Day(s)', 'Frequency': 'Daily'}], {secs: 30});
  await allocate(c, 'accr', {type: N.earned, kind: 'Accrual Allocation', rest: {'Accrual Plan': N.plan, 'Start Date': T.day(-5)}}, {'Allocation Type': 'Accrual Allocation'});
  // the night job takes approved accrual allocations whose next day has come and that are still valid
  await c.until('Allocations', S.accr, {'Number of Days': 5, 'Date of the last accrual allocation': today, 'Date of the next accrual allocation': T.day(1), 'Next Accrual Day': dayNo(T.day(1)), 'Valid Until Day': x => num(x) >= dayNo(T.day(1))}, 150);
}, {limit: 420});
// how it stands this evening: the morning half compares with it. Never written again on a later day.
if (S.accr && !T.upto && (!S.eve || S.eve.day === T.day(0))) {
  const e = {}; for (const k of ['aini', 'bala', 'chen', 'dara']) if (S[k]) { const r = await api.get(E, S[k], ['Active', 'Presence', 'Ending Soon', 'Wage', 'HR Responsible', 'Look again on day', 'Contract End Date', 'Archive Employee On']); delete r._rowid; e[k] = r; }
  S.eve = {day: T.day(0), work: S.work, accrued: 5, balance: S.balanceText, ...e};
}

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
// MORNING half: steps 6 to 11, on the day after the evening half, after 09:00. Nothing here makes or changes a record.
const N = S.names, E = 'Employees', inWords = d => { const [y, m, n] = String(d).slice(0, 10).split('-').map(Number); return `${n} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`; };
await T.step(6, async c => {
  night(); await c.rec(E, T.need('aini'), {'Active': 'off', 'Departure Reason': 'Resigned', 'Departure Date': S.eve.day});
  c.eq('Aini in the list Employees', (await found(E, 'Employees', N.aini)).length, 0); const a = await found(E, 'Archived', N.aini); c.eq('Aini in Archived', a.length, 1); c.has('with her reason', JSON.stringify(a[0] || {}), 'Resigned'); c.eq('Aini in Leaving', (await found(E, 'Leaving', N.aini)).length, 0);
  await c.rec(E, T.need('dara'), {'Active': 'on', 'Archive Employee On': T.day(10)}); c.eq('Dara in Leaving', (await found(E, 'Leaving', N.dara)).length, 1);
}, {limit: 200});
await T.step(7, async c => {
  night(); await c.rec(E, T.need('bala'), {'Current Version': new RegExp(today + '|' + today.split('-').reverse().join('/')), 'Wage': 4200}); await ems.open(E, S.bala, 'Employees'); await c.form({'Wage': 4200}); c.saw(`wage in the evening: ${S.eve.bala.Wage}`);
}, {limit: 120});
await T.step(8, async c => {
  night(); await c.rec(E, T.need('chen'), {'Presence': 'On Time Off'}); await ems.open(E, S.chen, 'Employees'); await c.form({'Presence': 'On Time Off'});
  const w = await api.find('Who Is Away', '', ['What', 'Start Date', 'End Date', 'Kind'], {where: {'Employee': S.chen}, pageSize: 20}), now = w.filter(x => x.Kind === 'Away' && String(x['Start Date']).slice(0, 10) <= today && String(x['End Date']).slice(0, 10) >= today); c.eq('lines Away that cover today', now.length, 1); c.ok('Who Is Away, List, shows Chen', (await found('Who Is Away', 'List', N.chen)).length >= 1, JSON.stringify(w[0] || {}).slice(0, 160));
  const b = (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type', 'Allocated', 'Taken', 'Left'], {where: {'Employee': S.chen}, pageSize: 20})).find(x => String(x['Time Off Type']).includes(N.rest)) || {};
  c.eq('Allocated (5 + 3)', b.Allocated, 8); c.eq('Taken as in the evening', b.Taken, S.eve.work); c.eq('Left', b.Left, 8 - S.eve.work); c.not('no days to come are named any more', String(b.Balance), 'more days from'); c.saw(`evening: ${S.eve.balance}; now: ${b.Balance}`);
}, {limit: 200});
await T.step(9, async c => {
  night(); await c.rec('Allocations', T.need('accr'), {'Status': 'Approved', 'Number of Days': S.eve.accrued + 1, 'Date of the last accrual allocation': today, 'Date of the next accrual allocation': T.day(1)}); await ems.open('Allocations', S.accr, 'Allocations'); await c.form({'Number of Days': S.eve.accrued + 1});
}, {limit: 120});
await T.step(10, async c => {
  night(); const day = String(S.eve.chen['Contract End Date']).slice(0, 10).split('-').reverse().join('/'), end = `(${day}|${inWords(S.eve.chen['Contract End Date'])})`;      // notices write a date as DD/MM/YYYY since 26 December
  await c.rec(E, T.need('chen'), {'Ending Soon': `Contract: ${String(S.eve.chen['Contract End Date']).slice(0, 10).split('-').reverse().join('/')}`}); c.eq('Chen in Ending Soon', (await found(E, 'Ending Soon', N.chen)).length, 1);
  await c.rec(E, T.need('dara'), {'Ending Soon': ''}); c.eq('Dara in Ending Soon', (await found(E, 'Ending Soon', N.dara)).length, 0);
  const l = said('6b2ab333e4b29d3f7da16fef', `${S.eve.day} 23:00`, N.chen).filter(x => new RegExp(`ends on ${end}`).test(x)); c.eq('HR Responsible told', l.length, 1); c.eq('Dara: told', said('6b2ab333e4b29d3f7da16fef', `${S.eve.day} 23:00`, N.dara).length, 0); c.saw((l[0] || 'no notice').slice(0, 260));
}, {limit: 200});
await T.step(11, async c => {
  night(); for (const [wf, what, at] of [['6b2aa43ee4b29d3f7d954e52', 'Balances that change today', '00:10'], ['6b2bb20fbecccd95cf641ec1', 'Look where everybody is', '00:10'], ['6b2bb222ffa867db913e2b44', 'Who has left is archived', '00:15'], ['6b202d77a7d279fdd1bf57a7', 'Update the current version', '00:20'], ['6b2aaa03f628c04aa3be1ef1', 'Accrual allocations due tonight', '00:40'], ['6b2ab359becccd95cf9850e3', 'Look for what ends', '00:40']]) await job(c, wf, what, at);
  failed(c, 'Employees,Employee Versions,Time Off,Allocations,Time Off Balances,Who Is Away,Time Off Types,Accrual Plans,Accrual Milestones');
}, {limit: 300});
