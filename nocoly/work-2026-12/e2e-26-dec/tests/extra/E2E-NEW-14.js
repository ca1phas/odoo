// ═══ part 1
S.names = S.names || {week: T.name('office week'), nia: T.name('Nia'), omar: T.name('Omar'), hol: T.name("new year's day"), bridge: T.name('bridge day'), type: T.name('paid leave')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), day = x => String(x || '').slice(0, 10);
const reqs = async who => (await api.find('Time Off', '', ['Request Start Date', 'Request End Date', 'Status', 'Duration (Days)', 'Allocation', 'Taken in Parts', 'Refused because'], {where: {'Employee': T.need(who)}, pageSize: 20})).sort((a, b) => day(a['Request Start Date']).localeCompare(day(b['Request Start Date'])));
const bals = who => api.find('Time Off Balances', '', ['Balance', 'Allocated', 'Taken', 'Left'], {where: {'Employee': T.need(who)}, pageSize: 10});
const bal = async (c, who, want) => { let l = []; for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(3000)) { l = await bals(who); if (l.some(x => want.every(w => w.test(x.Balance)))) break; } c.ok(`balance of ${who}: ${want.map(String).join(' ')}`, l.some(x => want.every(w => w.test(x.Balance))), l.map(x => x.Balance).join(' | ')); return l; };
await T.step(1, async c => {
  c.saw('the flow asks for 30 Dec to 5 Jan with a Monday-to-Friday week; another run\'s mandatory day "TEST TimeOff 33 - stock count (everyone)" stands on 5 Jan 2027 and binds everyone (33-time-off.md: officers too, kept as built), so the week here has Saturday too and the leave ends on 4 Jan: the same 2 days in December and 2 in January');
  if (!S.week) { await ems.startNew('Working Schedules', 'Working Schedules'); await ems.fill({'Name': N.week}); for (const d of ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']) await ems.addRow('Working Hours', {'Day of Week': d, 'Hours': 8, 'Work from': '09:00', 'Work to': '17:00'}); const r = await ems.submit(); c.saved('schedule', r); S.week = r.rowId; }
  await c.until('Working Schedules', T.need('week'), {'Hours per Week': 48, 'Days per Week': 6}, 90);
  for (const k of ['nia', 'omar']) if (!S[k]) { const r = await ems.create('Employees', {'Employee Name': N[k]}, 'Employees'); c.saved(k, r); S[k] = r.rowId; }
  for (const k of ['nia', 'omar']) { await c.until('Employees', S[k], {'Current Version': /\d/}, 90); let v = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !v.length; await sleep(2000)) v = await api.find('Employee Versions', '', ['Effective Date', 'Working Hours'], {where: {'Employee': S[k]}}); S[k + 'v'] = v[0]?._rowid;
    if (!String(v[0]?.['Working Hours']).includes(N.week)) { await sleep(3000); c.saved('working hours of ' + k, await ems.edit('Employee Versions', T.need(k + 'v'), {'Working Hours': N.week}, 'All')); } await c.until('Employee Versions', S[k + 'v'], {'Working Hours': N.week}, 60); await c.until('Employees', S[k], {'Working Hours': N.week}, 60); }
  if (!S.hol) { const r = await ems.create('Public Holidays', {'Name': N.hol, 'Start Date': '2027-01-01', 'End Date': '2027-01-01', 'Working Hours': N.week}, 'Public Holidays'); c.saved('holiday', r); S.hol = r.rowId; }
}, {limit: 500});
await T.step(2, async c => {
  if (!S.type) { const r = await ems.create('Time Off Types', {'Time Off Type': N.type, 'Duration Type': 'Day', 'Requires allocation': 'on', 'Allow Employee Requests': 'on', 'Time Off Validation': 'None needed', 'Approval': 'None needed'}, 'Time Off Types'); c.saved('type', r); S.type = r.rowId; }
  for (const [k, who, y] of [['a26', 'nia', '2026'], ['a27', 'nia', '2027'], ['o26', 'omar', '2026']]) if (!S[k]) { await sleep(2000); const r = await ems.create('Allocations', {'Employee': N[who], 'Time Off Type': N.type, 'Allocation Type': 'Regular Allocation', 'Number of Days': 5, 'Start Date': `${y}-01-01`, 'End Date': `${y}-12-31`}, 'Allocations'); c.saved(k, r); S[k] = r.rowId; }
  for (const k of ['a26', 'a27', 'o26']) await c.until('Allocations', T.need(k), {'Status': 'Approved', 'Number of Days': 5}, 90);
  await bal(c, 'nia', [/5 (of|\/) ?5/, /31 Dec 2026|31\/12\/2026/, /1 Jan 2027|01\/01\/2027/]);
}, {limit: 400});
await T.step(3, async c => {
  if (!S.r1) { const r = await ems.create('Time Off', {'Employee': N.nia, 'Time Off Type': N.type, 'Request Start Date': '2026-12-30', 'Request End Date': '2027-01-04'}, 'Time Off'); c.saved('request', r); S.r1 = r.rowId; }
  let l = []; for (const t0 = Date.now(); Date.now() - t0 < 120000; await sleep(3000)) { l = await reqs('nia'); if (l.length === 2 && l.every(x => x.Status === 'Approved') && l.every(x => num(x['Duration (Days)']) === 2)) break; if (l.some(x => x.Status === 'Refused') && Date.now() - t0 > 30000) break; }
  log('requests', JSON.stringify(l.map(x => [day(x['Request Start Date']), day(x['Request End Date']), x.Status, x['Duration (Days)'], String(x.Allocation).slice(-30), x['Taken in Parts'], x['Refused because']])));
  c.eq('parts', l.length, 2); c.ok('both Approved', l.every(x => x.Status === 'Approved'), l.map(x => x.Status).join()); c.eq('days', l.map(x => num(x['Duration (Days)'])).join('+'), '2+2');
  c.ok('December part 30 to 31 December, January part ends 4 January', day(l[0]?.['Request Start Date']) === '2026-12-30' && day(l[0]?.['Request End Date']) === '2026-12-31' && day(l[1]?.['Request End Date']) === '2027-01-04', l.map(x => day(x['Request Start Date']) + '..' + day(x['Request End Date'])).join());
  c.ok('Taken in Parts says so', l.some(x => String(x['Taken in Parts'] || '').trim()), l.map(x => x['Taken in Parts']).join(' | '));
  S.parts = l.map(x => x._rowid);
}, {limit: 300});
await T.step(4, async c => {
  for (const k of ['a26', 'a27']) await c.until('Allocations', T.need(k), {'Number of Days': 5, 'Time off Taken': 2, 'Remaining Time Off': 3}, 120);
  await bal(c, 'nia', [/3 (of|\/) ?5/, /3 more/]);
  await ems.open('Allocations', S.a27, 'All'); await c.form({'Number of Days': 5, 'Time off Taken': 2, 'Remaining Time Off': 3});
}, {limit: 300});

// ═══ part 2
S.names = S.names || {}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), day = x => String(x || '').slice(0, 10);
const reqs = async who => (await api.find('Time Off', '', ['Request Start Date', 'Request End Date', 'Status', 'Duration (Days)', 'Taken in Parts', 'Refused because'], {where: {'Employee': T.need(who)}, pageSize: 20})).sort((a, b) => day(a['Request Start Date']).localeCompare(day(b['Request Start Date'])));
const bals = who => api.find('Time Off Balances', '', ['Balance'], {where: {'Employee': T.need(who)}, pageSize: 10});
const bal = async (c, who, want) => { let l = []; for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(3000)) { l = await bals(who); if (l.some(x => want.every(w => w.test(x.Balance)))) break; } c.ok(`balance of ${who}: ${want.map(String).join(' ')}`, l.some(x => want.every(w => w.test(x.Balance))), l.map(x => x.Balance).join(' | ')); };
const lines = async () => (await api.find('Analytic Lines', '', ['Date', 'Quantity', 'Task'], {where: {'Employee': T.need('nia')}, pageSize: 30})).map(x => `${day(x.Date)}/${num(x.Quantity)}`).sort().join(' ');
const poll = async (read, want, secs = 120) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read(); if (v === want || Date.now() - t0 > secs * 1000) return v; } };
await T.step(5, async c => {
  let a = []; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(3000)) { a = (await api.find('Who Is Away', '', ['Start Date', 'End Date', 'Kind'], {where: {'Employee': T.need('nia')}, pageSize: 20})).filter(x => x.Kind === 'Away'); if (a.length) break; }
  const span = a.map(x => day(x['Start Date']) + '..' + day(x['End Date'])).sort().join(' '); c.ok('Who Is Away from 30 December to 4 January', a.length && span.startsWith('2026-12-30') && span.endsWith('2027-01-04'), span);
  const want = '2026-12-30/8 2026-12-31/8 2027-01-02/8 2027-01-04/8'; c.eq('timesheet lines', await poll(lines, want), want);
  const l = await api.find('Analytic Lines', '', ['Task'], {where: {'Employee': S.nia}, pageSize: 30}); c.ok('all on the Time Off task', l.every(x => /Time Off/i.test(x.Task)), [...new Set(l.map(x => x.Task))].join());
}, {limit: 300});
await T.step(6, async c => {
  if (!S.o1) { const r = await ems.create('Time Off', {'Employee': N.omar, 'Time Off Type': N.type, 'Request Start Date': '2026-12-30', 'Request End Date': '2027-01-04'}, 'Time Off'); c.saved('request is saved, then refused', r); S.o1 = r.rowId; }
  await c.until('Time Off', T.need('o1'), {'Status': 'Refused', 'Refused because': /allocation/i}, 90); const why = (await api.get('Time Off', S.o1, ['Refused because']))['Refused because']; c.ok('the reason says that his allocation does not cover the days, not that he has none', !/do not have any allocation/i.test(why), why);
  await sleep(8000); await bal(c, 'omar', [/5 (of|\/) ?5/]); await c.rec('Allocations', T.need('o26'), {'Remaining Time Off': 5});
}, {limit: 300});
await T.step(7, async c => {
  if (!S.o2) { await sleep(3000); const r = await ems.create('Time Off', {'Employee': N.omar, 'Time Off Type': N.type, 'Request Start Date': '2026-12-30', 'Request End Date': '2026-12-31'}, 'Time Off'); c.saved('December request', r); S.o2 = r.rowId; }
  await c.until('Time Off', T.need('o2'), {'Status': 'Approved', 'Duration (Days)': 2}, 120); await bal(c, 'omar', [/3 (of|\/) ?5/, /31 Dec 2026|31\/12\/2026/]);
}, {limit: 300});
await T.step(8, async c => {
  if (!S.br) { const r = await ems.create('Public Holidays', {'Name': N.bridge, 'Start Date': '2027-01-04', 'End Date': '2027-01-04', 'Working Hours': N.week}, 'Public Holidays'); c.saved('bridge day', r); S.br = r.rowId; }
  const parts = async () => (await reqs('nia')).filter(x => x.Status === 'Approved').map(x => `${day(x['Request Start Date'])}:${num(x['Duration (Days)'])}`).join(' ');
  c.eq('December part 2 days, January part 1 day', await poll(parts, '2026-12-30:2 2027-01-01:1'), v => /^2026-12-30:2 2027-01-0\d:1$/.test(v));
  await c.until('Allocations', T.need('a27'), {'Time off Taken': 1, 'Remaining Time Off': 4}, 120); await c.until('Allocations', T.need('a26'), {'Time off Taken': 2}, 30);
  const want = '2026-12-30/8 2026-12-31/8 2027-01-02/8'; c.eq('the timesheet line of 4 January is gone', await poll(lines, want), want);
}, {limit: 400});
