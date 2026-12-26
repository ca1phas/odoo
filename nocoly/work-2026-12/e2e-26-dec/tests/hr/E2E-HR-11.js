// ═══ part 1
const B2 = T.from('E2E-HR-02').names;
S.names = S.names || {stat: T.name('Statutory Leave'), byYears: T.name('by years of service'), lina: T.name('Lina Yusof'), marcus: T.name('Marcus Lee'), flexi: T.name('Flexi Hours'), twoH: T.name('two hours a week'), well: T.name('Wellness Leave'), half: T.name('half a day twice a month'), week: T.name('a week twice a year')}; const N = S.names;
const me = 'Boon Hong Chai (Travis)';
await T.step(1, async c => {
  if (!S.stat) { await ems.startNew('Time Off Types', 'Time Off Types'); await ems.fill({'Time Off Type': N.stat, 'Duration Type': 'Day', 'Requires allocation': 'on', 'Time Off Validation': "By Employee's Approver", 'Approval': 'None needed', 'Notify HR': me}); const r = await ems.submit(); c.saved('type', r); S.stat = r.rowId; }
  if (!S.plan) {
    await ems.startNew('Accrual Plans', 'All'); await ems.fill({'Name': N.byYears, 'Time Off Type': N.stat, 'When the time is accrued?': 'At the start of the accrual period', 'Switch employees to the new accrual level': 'Immediately', 'Unused time is carried over': 'on', 'Carry-Over Time': 'Custom date'});
    c.saw('the flow expected month and day to be empty, but the app fills January 1 as Odoo does (hr_leave_accrual_plan.py: default 1); so they are emptied by hand');
    c.eq('month filled by default', await ems.value('Carry-Over Month'), 'January');
    await ems.fill({'Carry-Over Month': '', 'Carry-Over Day': ''});
    let r = await ems.submit(); c.refused('custom date without month and day', r, /fill in Carry-Over Month/); c.refused('day asked too', r, /fill in Carry-Over Day/);
    await ems.fill({'Carry-Over Time': 'At the start of the year'}); r = await ems.submit(); c.saved('plan', r); S.plan = r.rowId;
  }
  await c.rec('Accrual Plans', T.need('plan'), {'Carry-Over Time': 'At the start of the year'});
}, {limit: 280});
await T.step(2, async c => {
  const miles = async () => await api.related('Accrual Plans', T.need('plan'), 'Milestones', []);
  if (!(await miles()).length) {
    await ems.open('Accrual Plans', T.need('plan'), 'All');
    const base = {'Unit': 'Day(s)', 'Frequency': 'Yearly', 'Yearly Month': 'January', 'Yearly Day': 1, 'After a year, unused time off will be': 'Carried over', 'How much time can be carried over': 'Up to', 'Maximum Carried Over': 5, 'Define a carry over validity?': 'on', 'Carried Over Time Valid for': 3, 'Validity Unit': 'Months'};
    await ems.addRow('Milestones', {'This milestone will be reached': 'At allocation creation', 'Rate': 8, ...base});
    await ems.addRow('Milestones', {'This milestone will be reached': 'After', 'Start after': 2, 'Start unit': 'Years', 'Rate': 12, ...base});
    await ems.addRow('Milestones', {'This milestone will be reached': 'After', 'Start after': 5, 'Start unit': 'Years', 'Rate': 16, ...base});
    c.saved('milestones', await ems.save());
  }
  const l = await miles(); c.eq('three lines', l.length, 3); const got = []; for (const x of l) got.push((await api.get('Accrual Milestones', x._rowid, ['Rate'])).Rate);
  c.eq('rates', got.map(Number).sort((a, b) => a - b).join(), '8,12,16');
}, {limit: 290});

// ═══ part 2
const B2 = T.from('E2E-HR-02').names, N = S.names;
const me = 'Boon Hong Chai (Travis)';
const bal = async (emp, type) => (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type'], {where: {'Employee': emp}, pageSize: 20})).filter(x => String(x['Time Off Type']).includes(type)).map(x => x.Balance).join(';');
const balance = async (c, emp, type, want) => { for (let i = 0; i < 40 && (await bal(emp, type)) !== want; i++) await sleep(2000); c.eq('balance ' + type, await bal(emp, type), want); };
const person = async (c, k) => { if (!S[k]) { const r = await ems.create('Employees', {'Employee Name': N[k], 'Department': B2.dept, 'Time Off Approver': me}, 'Employees'); c.saved('employee', r); S[k] = r.rowId; await sleep(6000); } };
const accrual = async (c, key, emp, type, plan, start) => { if (!S[key]) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': emp, 'Time Off Type': type}); await ems.fill({'Allocation Type': 'Accrual Allocation'}); await sleep(1500); await ems.fill({'Accrual Plan': plan, 'Start Date': start}); const r = await ems.submit(); c.saved('allocation ' + key, r); S[key] = r.rowId; } };
await T.step(3, async c => {
  await person(c, 'lina');
  await accrual(c, 'aLina', N.lina, N.stat, N.byYears, '2021-01-01');
  await c.until('Allocations', T.need('aLina'), {'Status': 'Approved', 'Number of Days': 16, 'Carry-Over': /01\/04\/2026: 5 days carried over and not taken in time, lost\.\s*01\/01\/2026: 5 days carried over, 7 days lost\./, 'Date of the last accrual allocation': '2026-04-01', 'Date of the next accrual allocation': '2027-01-01'}, 150);
}, {limit: 290});
await T.step(4, async c => {
  await person(c, 'marcus');
  await accrual(c, 'aMarcus', N.marcus, N.stat, N.byYears, '2024-01-01');
  await c.until('Allocations', T.need('aMarcus'), {'Status': 'Approved', 'Number of Days': 12, 'Carry-Over': /01\/01\/2026: 5 days carried over, 3 days lost\./}, 150);
  await balance(c, T.need('lina'), N.stat, '16 of 16 days left'); await balance(c, T.need('marcus'), N.stat, '12 of 12 days left');
}, {limit: 290});

// ═══ part 3
const B2 = T.from('E2E-HR-02').names, N = S.names;
const me = 'Boon Hong Chai (Travis)';
const bal = async (emp, type) => (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type'], {where: {'Employee': emp}, pageSize: 20})).filter(x => String(x['Time Off Type']).includes(type)).map(x => x.Balance).join(';');
const balance = async (c, emp, type, want) => { for (let i = 0; i < 40 && (await bal(emp, type)) !== want; i++) await sleep(2000); c.eq('balance ' + type, await bal(emp, type), want); };
await T.step(5, async c => {
  if (!S.big) { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.lina}); await ems.fill({'Time Off Type': N.stat}); await ems.fill({'Request Start Date': '2027-04-05', 'Request End Date': '2027-04-30'}); const r = await ems.submit(); c.saved('request', r); S.big = r.rowId; }
  await c.until('Time Off', T.need('big'), {'Status': 'Refused', 'Refused because': new RegExp(N.lina + ' does not have a valid allocation for the leave type ' + N.stat + ' to cover that request'), 'Duration (Days)': 20}, 90);
  await balance(c, T.need('lina'), N.stat, '16 of 16 days left');
}, {limit: 240});
await T.step(6, async c => {
  if (!S.flexi) { await ems.startNew('Time Off Types', 'Time Off Types'); await ems.fill({'Time Off Type': N.flexi, 'Duration Type': 'Hours', 'Requires allocation': 'on', 'Time Off Validation': 'None needed', 'Approval': 'None needed'}); const r = await ems.submit(); c.saved('type', r); S.flexi = r.rowId; }
  if (!S.fplan) { await ems.startNew('Accrual Plans', 'All'); await ems.fill({'Name': N.twoH, 'Time Off Type': N.flexi, 'When the time is accrued?': 'At the end of the accrual period', 'Switch employees to the new accrual level': 'Immediately', 'Carry-Over Time': 'At the start of the year'}); const r = await ems.submit(); c.saved('plan', r); S.fplan = r.rowId; }
  const miles = async () => await api.related('Accrual Plans', T.need('fplan'), 'Milestones', []);
  if (!(await miles()).length) {
    await ems.open('Accrual Plans', S.fplan, 'All');
    await ems.addRow('Milestones', {'This milestone will be reached': 'At allocation creation', 'Rate': 2, 'Unit': 'Hour(s)', 'Frequency': 'Weekly', 'After a year, unused time off will be': 'Lost', 'Define a yearly cap?': 'on', 'Maximum Leave per Year': 10});
    c.saw('the flow expected the weekday to be empty, but the app fills Monday as Odoo does (hr_leave_accrual_plan_level.py: week_day default Monday); so it is emptied by hand');
    c.eq('weekday filled by default', (await ems.rows('Milestones'))[0]['Allocation on'], 'Monday');
    await ems.editRow('Milestones', 1, {'Allocation on': ''});
    const r = await ems.save(); c.ok('refused without weekday', !r.ok, JSON.stringify([r.errors, r.messages]).slice(0, 250));
    c.eq('nothing stored', (await miles()).length, 0);
    await ems.editRow('Milestones', 1, {'Allocation on': 'Wednesday'}); c.saved('with Wednesday', await ems.save());
  }
  c.eq('one line', (await miles()).length, 1);
}, {limit: 290});
await T.step(7, async c => {
  if (!S.aFlex) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.marcus, 'Time Off Type': N.flexi}); await ems.fill({'Allocation Type': 'Accrual Allocation'}); await sleep(1500); await ems.fill({'Accrual Plan': N.twoH, 'Start Date': '2026-11-04'}); const r = await ems.submit(); c.saved('allocation', r); S.aFlex = r.rowId; }
  await c.until('Allocations', T.need('aFlex'), {'Status': 'Approved', 'Number of Hours': 10, 'Date of the last accrual allocation': '2026-12-23', 'Date of the next accrual allocation': '2026-12-30'}, 150);
  await balance(c, T.need('marcus'), N.flexi, '10 of 10 hours left');
}, {limit: 290});
await T.step(8, async c => {
  if (!S.fx) { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.marcus}); await ems.fill({'Time Off Type': N.flexi}); await ems.fill({'Request Start Date': '2027-01-13', 'Request End Date': '2027-01-13'}); await sleep(1500); await ems.fill({'Hour from': '09:00', 'Hour to': '12:00'}); const r = await ems.submit(); c.saved('request', r); S.fx = r.rowId; }
  await c.until('Time Off', T.need('fx'), {'Status': 'Approved', 'Duration (Hours)': 3}, 90);
  await balance(c, T.need('marcus'), N.flexi, '7 of 10 hours left');
}, {limit: 290});

// ═══ part 4
const N = S.names;
const plan = async (key, name, type, ms) => { if (!S[key]) { await ems.startNew('Accrual Plans', 'All'); await ems.fill({'Name': name, 'Time Off Type': type, 'When the time is accrued?': 'At the start of the accrual period', 'Switch employees to the new accrual level': 'Immediately', 'Carry-Over Time': 'At the start of the year'}); const r = await ems.submit(); if (!r.ok) throw new Error('plan ' + JSON.stringify(r.errors)); S[key] = r.rowId; }
  if (!(await api.related('Accrual Plans', S[key], 'Milestones', [])).length) { await ems.open('Accrual Plans', S[key], 'All'); await ems.addRow('Milestones', {'This milestone will be reached': 'At allocation creation', 'Unit': 'Day(s)', 'After a year, unused time off will be': 'Lost', ...ms}); const r = await ems.save(); if (!r.ok) throw new Error('milestone ' + JSON.stringify(r.errors)); } };
const accrual = async (c, key, emp, type, pl, start) => { if (!S[key]) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': emp, 'Time Off Type': type}); await ems.fill({'Allocation Type': 'Accrual Allocation'}); await sleep(1500); await ems.fill({'Accrual Plan': pl, 'Start Date': start}); const r = await ems.submit(); c.saved('allocation ' + key, r); S[key] = r.rowId; } };
await T.step(9, async c => {
  if (!S.well) { await ems.startNew('Time Off Types', 'Time Off Types'); await ems.fill({'Time Off Type': N.well, 'Duration Type': 'Day', 'Requires allocation': 'on', 'Time Off Validation': 'None needed', 'Approval': 'None needed'}); const r = await ems.submit(); c.saved('type', r); S.well = r.rowId; }
  await plan('phalf', N.half, N.well, {'Rate': 0.5, 'Frequency': 'Twice a month', 'First Day': 1, 'Second Day': 15});
  await plan('pweek', N.week, N.well, {'Rate': 7, 'Frequency': 'Twice a year', 'First Month': 'January', 'Day of the First Month': 1, 'Second Month': 'July', 'Day of the Second Month': 1});
  await accrual(c, 'wLina', N.lina, N.well, N.half, '2026-10-01');
  await accrual(c, 'wMarcus', N.marcus, N.well, N.week, '2026-01-01');
  await c.until('Allocations', T.need('wLina'), {'Status': 'Approved', 'Number of Days': 3, 'Date of the next accrual allocation': '2027-01-01'}, 150);
  await c.until('Allocations', T.need('wMarcus'), {'Status': 'Approved', 'Number of Days': 14, 'Date of the next accrual allocation': '2027-01-01'}, 150);
}, {limit: 290});
