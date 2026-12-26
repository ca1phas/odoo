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
  // As the flow words it: the last day is today, the archive day is left empty. The help of that field says "Left empty: the day after the departure, or at once when they have already left."
  if (!S.esah) { const r = await ems.create(E, {'Employee Name': N.esah}, 'Employees'); c.saved('esah', r); S.esah = r.rowId; } await c.until(E, S.esah, {'Current Version': /\S/}, 90);
  await register(c, 'esah', {'Departure Date': today}, {'Departure Date': today}); await sleep(8000); await c.until(E, S.esah, {'Active': 'on', 'Archive Employee On': T.day(1)}, 20);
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
