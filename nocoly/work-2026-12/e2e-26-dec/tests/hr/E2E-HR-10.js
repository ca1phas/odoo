// ═══ part 1
const B2 = T.from('E2E-HR-02').names;
S.names = S.names || {earn: T.name('Earned Leave'), plan: T.name('one day a month'), kavita: T.name('Kavita Nair')}; const N = S.names;
const me = 'Boon Hong Chai (Travis)';
await T.step(1, async c => {
  if (!S.earn) { await ems.startNew('Time Off Types', 'Time Off Types'); await ems.fill({'Time Off Type': N.earn, 'Duration Type': 'Day', 'Requires allocation': 'on', 'Time Off Validation': "By Employee's Approver", 'Approval': 'None needed', 'Notify HR': me}); const r = await ems.submit(); c.saved('type', r); S.earn = r.rowId; }
  if (!S.plan) { await ems.startNew('Accrual Plans', 'All'); await ems.fill({'Name': N.plan, 'Time Off Type': N.earn, 'When the time is accrued?': 'At the end of the accrual period', 'Switch employees to the new accrual level': 'Immediately', 'Unused time is carried over': 'on', 'Carry-Over Time': 'At the start of the year'}); const r = await ems.submit(); c.saved('plan', r); S.plan = r.rowId; }
  for (const [ws, view, n] of [['Time Off Types', 'Time Off Types', N.earn], ['Accrual Plans', 'All', N.plan]]) { await ems.list(ws, view); const l = await ems.listRows(n); c.ok('listed: ' + ws, Array.isArray(l) && l.some(x => Object.values(x).includes(n))); }
}, {limit: 280});

// ═══ part 2
const B2 = T.from('E2E-HR-02').names, N = S.names;
const me = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const miles = async () => await api.related('Accrual Plans', T.need('plan'), 'Milestones', []);
// the words of a refused line of a table stand in the tip of its red cell
const tips = async () => { const out = new Set(); const cells = ems.page.locator('[class*=cell][class*=rror]:visible, .cellControl.error:visible, [class*=hasError]:visible'); for (let i = 0; i < Math.min(await cells.count(), 6); i++) { await cells.nth(i).scrollIntoViewIfNeeded().catch(() => {}); await cells.nth(i).hover().catch(() => {}); await sleep(800); for (const x of await ems.page.locator('[class*=rror]:visible, [class*=Error]:visible, .ant-tooltip:visible, .rc-tooltip:visible').allInnerTexts()) if (x.trim().length > 3) out.add(x.trim()); } return [...out].join(' | '); };
await T.step(2, async c => {
  await ems.open('Accrual Plans', T.need('plan'), 'All');
  await ems.addRow('Milestones', {'This milestone will be reached': 'At allocation creation', 'Rate': 0, 'Unit': 'Day(s)', 'Frequency': 'Monthly'});
  c.saw('First Day stands at 1 by default, as in Odoo; the flow asks for a milestone without it, so it is emptied. The two messages come one after the other: first the rate, then the day');
  await sleep(1500); await ems.editRow('Milestones', 1, {'First Day': ''});
  let r = await ems.save(); const said = await tips(); log(said.slice(0, 300)); c.ok('refused', !r.ok, said.slice(0, 300)); c.ok('rate above 0', /must be greater than 0/i.test(said), said.slice(0, 300));
  await ems.editRow('Milestones', 1, {'Rate': 1}); r = await ems.save(); const day = await tips(); log(day.slice(0, 300)); c.ok('asks day of month', !r.ok && /fill in First Day/i.test(day), day.slice(0, 300));
  await ems.editRow('Milestones', 1, {'Rate': 1, 'Frequency': 'Twice a month', 'First Day': 15, 'Second Day': 1});
  r = await ems.save(); const two = await tips(); log(two.slice(0, 600)); c.ok('first day after second', !r.ok && /first day must be lower than the second day/i.test(two), two.slice(0, 400));
  await ems.discard().catch(() => {}); c.eq('lines stored', (await miles()).length, 0);
}, {limit: 290});
await T.step(3, async c => {
  if (!(await miles()).length) {
    await ems.open('Accrual Plans', T.need('plan'), 'All');
    await ems.addRow('Milestones', {'This milestone will be reached': 'At allocation creation', 'Rate': 1, 'Unit': 'Day(s)', 'Frequency': 'Monthly', 'First Day': 1, 'After a year, unused time off will be': 'Carried over', 'How much time can be carried over': 'Up to', 'Maximum Carried Over': 2});
    await ems.addRow('Milestones', {'This milestone will be reached': 'After', 'Start after': 12, 'Start unit': 'Months', 'Rate': 1.5, 'Unit': 'Day(s)', 'Frequency': 'Monthly', 'First Day': 1, 'After a year, unused time off will be': 'Carried over', 'How much time can be carried over': 'Up to', 'Maximum Carried Over': 2, 'Define a balance cap?': 'on', 'Maximum Leave': 16});
    c.saved('milestones', await ems.save());
  }
  const l = await miles(); c.eq('two lines', l.length, 2); S.ms = l.map(x => x._rowid);
  const got = []; for (const id of S.ms) got.push(await api.get('Accrual Milestones', id, ['Rate', 'Maximum Carried Over', 'Maximum Leave', 'First Day'])); log(JSON.stringify(got.map(x => [x.Rate, x['First Day'], x['Maximum Carried Over'], x['Maximum Leave']])));
  c.eq('carry 2 on both', got.filter(x => num(x['Maximum Carried Over']) === 2).length, 2); c.eq('cap only on the second', got.filter(x => num(x['Maximum Leave']) === 16).length, 1); c.eq('no other cap', got.filter(x => num(x['Maximum Leave']) !== 0).length, 1);
}, {limit: 290});

// ═══ part 3
const B2 = T.from('E2E-HR-02').names, N = S.names;
const me = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const bal = async type => (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type'], {where: {'Employee': T.need('kav')}, pageSize: 20})).filter(x => String(x['Time Off Type']).includes(type)).map(x => x.Balance).join(';');
const balance = async (c, type, want) => { for (let i = 0; i < 40 && (await bal(type)) !== want; i++) await sleep(2000); c.eq('balance ' + type, await bal(type), want); };
const newOff = async (type, from, to) => { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.kavita}); await ems.fill({'Time Off Type': type}); await ems.fill({'Request Start Date': from, 'Request End Date': to}); return await ems.submit(); };
await T.step(4, async c => {
  if (!S.kav) { const r = await ems.create('Employees', {'Employee Name': N.kavita, 'Department': B2.dept, 'Time Off Approver': me}, 'Employees'); c.saved('employee', r); S.kav = r.rowId; await sleep(6000); }
  if (!S.acc) {
    await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.kavita, 'Time Off Type': N.earn}); await ems.fill({'Allocation Type': 'Accrual Allocation'}); await sleep(1500);
    const d = await ems.state('Number of Days'); c.ok('days cannot be typed', !d.shown || d.readonly, JSON.stringify(d).slice(0, 120)); const pl = await ems.state('Accrual Plan'); c.ok('plan asked for', pl.shown && pl.required, JSON.stringify(pl).slice(0, 120));
    await ems.fill({'Accrual Plan': N.plan, 'Start Date': '2025-07-01'}); const r = await ems.submit(); c.saved('accrual allocation', r); S.acc = r.rowId;
  }
  await c.until('Allocations', T.need('acc'), {'Status': 'Approved'}, 90);
  await c.until('Allocations', S.acc, {'Number of Days': 16, 'Carry-Over': '1 Jan 2026: 2 days carried over, 3 days lost.', 'Date of the last accrual allocation': '2026-12-01', 'Date of the next accrual allocation': '2027-01-01'}, 150);
}, {limit: 290});
await T.step(5, async c => {
  await ems.open('Allocations', T.need('acc'), 'All');
  for (const f of ['Accrual Plan', 'End Date']) { const s = await ems.state(f); c.ok('locked: ' + f, !!s.readonly, JSON.stringify(s).slice(0, 120)); }
}, {limit: 200});
await T.step(6, async c => {
  if (!S.e3) { const r = await newOff(N.earn, '2027-01-18', '2027-01-20'); c.saved('request', r); S.e3 = r.rowId; }
  await c.until('Time Off', T.need('e3'), {'Status': v => /To Approve|Approved/.test(v), 'Duration (Days)': 3}, 90);
  if ((await api.get('Time Off', S.e3, ['Status'])).Status === 'To Approve') { await sleep(6000); await ems.open('Time Off', S.e3, 'All'); await press(c, 'Approve'); }
  await c.until('Time Off', S.e3, {'Status': 'Approved'}, 90); await balance(c, N.earn, '13 of 16 days left');
}, {limit: 290});
await T.step(7, async c => {
  for (const [k, days, end] of [['a2', 2, '2027-03-31'], ['a14', 14, '2027-12-31']]) {
    if (!S[k]) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.kavita, 'Time Off Type': B2.type, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'End Date': end, 'Number of Days': days}); const r = await ems.submit(); c.saved('allocation ' + days, r); S[k] = r.rowId; }
    await c.until('Allocations', T.need(k), {'Status': v => v === 'To Approve' || v === 'Approved'}, 90);
    if ((await api.get('Allocations', S[k], ['Status'])).Status === 'To Approve') { await sleep(6000); await ems.open('Allocations', S[k], 'All'); await press(c, 'Validate'); }
    await c.until('Allocations', S[k], {'Status': 'Approved'}, 90);
  }
  await balance(c, B2.type, '16 of 16 days left, 2 of them to be taken by 31 Mar 2027');
}, {limit: 290});

// ═══ part 4
const B2 = T.from('E2E-HR-02').names, N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const bal = async () => (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type'], {where: {'Employee': T.need('kav')}, pageSize: 20})).filter(x => String(x['Time Off Type']).includes(B2.type)).map(x => x.Balance).join(';');
const balance = async (c, want) => { for (let i = 0; i < 40 && (await bal()) !== want; i++) await sleep(2000); c.eq('balance', await bal(), want); };
const newOff = async (from, to) => { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.kavita}); await ems.fill({'Time Off Type': B2.type}); await ems.fill({'Request Start Date': from, 'Request End Date': to}); return await ems.submit(); };
const offs = async () => (await api.find('Time Off', '', ['Request Start Date', 'Request End Date', 'Duration (Days)', 'Status', 'Allocation', 'Taken in Parts', 'Time Off Type'], {where: {'Employee': T.need('kav')}, pageSize: 20})).filter(x => String(x['Time Off Type']).includes(B2.type));
await T.step(8, async c => {
  if (!S.two) { const r = await newOff('2027-03-22', '2027-03-23'); c.saved('request', r); S.two = r.rowId; }
  await c.until('Time Off', T.need('two'), {'Status': v => /To Approve|Cancelled/.test(v), 'Duration (Days)': 2, 'Allocation': /14 days/}, 90);
}, {limit: 240});
await T.step(9, async c => {
  if ((await api.get('Time Off', T.need('two'), ['Status'])).Status === 'To Approve') { await sleep(6000); await ems.open('Time Off', S.two, 'All'); await press(c, 'Cancel', {fill: {'Reason': 'longer holiday instead'}}); }
  await c.until('Time Off', S.two, {'Status': 'Cancelled'}, 90);
  if (!S.long) { const r = await newOff('2027-03-22', '2027-04-09'); c.saved('15 days', r); S.long = r.rowId; }
  const live = async () => (await offs()).filter(x => x.Status !== 'Cancelled').sort((a, b) => String(a['Request Start Date']).localeCompare(String(b['Request Start Date'])));
  for (let i = 0; i < 40 && (await live()).length < 2; i++) await sleep(2000); await sleep(10000);
  const l = await live(); log(JSON.stringify(l.map(x => [x['Request Start Date'], x['Request End Date'], x['Duration (Days)'], x.Status, x.Allocation, x['Taken in Parts']])).slice(0, 700));
  c.eq('two parts', l.length, 2); const [a, b] = [l[0] || {}, l[1] || {}];
  c.eq('first', `${String(a['Request Start Date']).slice(0, 10)} ${String(a['Request End Date']).slice(0, 10)} ${num(a['Duration (Days)'])} ${a.Status}`, '2027-03-22 2027-03-23 2 To Approve'); c.eq('first from the short allocation', String(a.Allocation), /\(2 days\)/);
  c.eq('second', `${String(b['Request Start Date']).slice(0, 10)} ${String(b['Request End Date']).slice(0, 10)} ${num(b['Duration (Days)'])} ${b.Status}`, '2027-03-24 2027-04-09 13 To Approve'); c.eq('second from the long one', String(b.Allocation), /\(14 days\)/);
  c.ok('Taken in Parts on both', !!String(a['Taken in Parts'] || '') && !!String(b['Taken in Parts'] || ''), `${a['Taken in Parts']} / ${b['Taken in Parts']}`);
  await balance(c, '1 of 16 days left, 15 waiting for approval, to be taken by 31 Dec 2027');
}, {limit: 290});
await T.step(10, async c => {
  if (!S.over) { const r = await newOff('2027-04-12', '2027-04-13'); log(JSON.stringify([r.ok, r.errors, r.messages]).slice(0, 300)); c.saved('request', r); S.over = r.rowId; }
  await c.until('Time Off', T.need('over'), {'Status': 'Refused', 'Refused because': /\S/}, 90); log((await api.get('Time Off', S.over, ['Refused because']))['Refused because']);
  await sleep(8000); await balance(c, '1 of 16 days left, 15 waiting for approval, to be taken by 31 Dec 2027');
}, {limit: 240});
