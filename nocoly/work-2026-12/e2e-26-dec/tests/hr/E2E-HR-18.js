// ═══ part 1
const B2 = T.from('E2E-HR-02').names, B3 = T.from('E2E-HR-03').names;
S.names = S.names || {team: T.name('Service Team'), rashid: T.name('Rashid'), siti: T.name('Siti'), taxi: T.name('last taxi')}; const N = S.names;
const mona = 'TEST Expense 37 - Mona (manager)';
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
await T.step(1, async c => {
  if (!S.team) { const r = await ems.create('Departments', {'Department Name': N.team}, 'Departments'); c.saved('department', r); S.team = r.rowId; }
  if (!S.rashid) { const r = await ems.create('Employees', {'Employee Name': N.rashid, 'Department': N.team, 'Manager': mona}, 'Employees'); c.saved('Rashid', r); S.rashid = r.rowId; }
  let v = []; for (let i = 0; i < 40 && !v.length; i++) { v = await api.find('Employee Versions', '', ['Effective Date', 'Contract Start Date', 'Wage'], {where: {'Employee': S.rashid}}); if (!v.length) await sleep(2000); } S.ver = v[0]?._rowid;
  if (!String(v[0]?.['Contract Start Date']).startsWith('2026-01-01')) { await sleep(5000); c.saved('first version', await ems.edit('Employee Versions', T.need('ver'), {'Effective Date': '2026-01-01', 'Contract Start Date': '2026-01-01', 'Wage': 3500}, 'All')); }
  if (!S.siti) { const r = await ems.create('Employees', {'Employee Name': N.siti, 'Department': N.team, 'Manager': N.rashid}, 'Employees'); c.saved('Siti', r); S.siti = r.rowId; }
  await c.until('Employees', T.need('siti'), {'Manager': N.rashid, 'Coach': N.rashid}, 60); await c.until('Departments', S.team, {'Total Employee': 2}, 90);
  await c.until('Employees', S.rashid, {'Contract Start Date': '2026-01-01', 'Wage': 3500}, 60);
}, {limit: 290});
await T.step(2, async c => {
  if (!S.al) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.rashid, 'Time Off Type': B2.type, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'End Date': '2027-12-31', 'Number of Days': 14}); const r = await ems.submit(); c.saved('allocation', r); S.al = r.rowId; }
  await c.until('Allocations', T.need('al'), {'Status': v => /To Approve|Approved/.test(v)}, 90);
  if ((await api.get('Allocations', S.al, ['Status'])).Status !== 'Approved') { await sleep(6000); await ems.open('Allocations', S.al, 'All'); await press(c, 'Validate'); await c.until('Allocations', S.al, {'Status': 'Approved'}, 90); }
  for (const [k, from, to, days] of [['dec', '2026-12-21', '2026-12-31', 8], ['may', '2027-05-10', '2027-05-11', 2], ['wait', '2027-05-24', '2027-05-24', 1]]) {
    if (!S[k]) { await sleep(6000); await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.rashid}); await ems.fill({'Time Off Type': B2.type}); await ems.fill({'Request Start Date': from, 'Request End Date': to}); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; }
    await c.until('Time Off', T.need(k), {'Status': v => /To Approve|Approved|Second/.test(v), 'Duration (Days)': days}, 90);
    if (k !== 'wait') { for (const b of ['Approve', 'Validate']) { const st = (await api.get('Time Off', S[k], ['Status'])).Status; if (st === 'Approved') break; await sleep(6000); await ems.open('Time Off', S[k], 'All'); await press(c, b); await c.until('Time Off', S[k], {'Status': v => v !== st}, 60); } await c.until('Time Off', S[k], {'Status': 'Approved'}, 60); }
  }
  const bal = async () => (await api.find('Time Off Balances', '', ['Balance'], {where: {'Employee': S.rashid}})).map(x => x.Balance).join(';'), want = '3 of 14 days left, 1 waiting for approval, to be taken by 31 Dec 2027';
  for (let i = 0; i < 40 && (await bal()) !== want; i++) await sleep(2000); c.eq('balance', await bal(), want);
}, {limit: 295});

// ═══ part 2
const B2 = T.from('E2E-HR-02').names, B3 = T.from('E2E-HR-03').names, B4 = T.from('E2E-HR-04').names, N = S.names;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const emp = async () => api.get('Employees', S.rashid, ['Active', 'Departure Reason', 'Departure Date', 'Archive Employee On', 'Contract End Date']);
await T.step(3, async c => {
  if (!S.claim) { await sleep(3000); await ems.startNew('Expenses', 'All'); await ems.fill({'Description': N.taxi, 'Category': B3.travel, 'Employee': N.rashid, 'Quantity': 1, 'Unit Price': 54}); const r = await ems.submit(); c.saved('claim (step 2)', r); S.claim = r.rowId; }
  for (const [b, from, to] of [['Submit', 'Draft', 'Submitted'], ['Approve', 'Submitted', 'Approved']]) if ((await api.get('Expenses', T.need('claim'), ['Status'])).Status === from) { await sleep(6000); await ems.open('Expenses', S.claim, 'All'); await press(c, b); await c.until('Expenses', S.claim, {'Status': to}, 90); }
  await c.until('Expenses', S.claim, {'Status': 'Approved'}, 60);
  await ems.open('Employees', T.need('rashid'), 'Employees'); const p = await ems.press('Archive'); log(JSON.stringify([p.window, p.errors, p.messages]).slice(0, 400));
  c.ok('asks for the Departure Reason', /Departure Reason/.test(JSON.stringify([p.errors, p.messages, p.msgs])) || /fill in|required|needed/i.test(JSON.stringify([p.errors, p.messages])), JSON.stringify([p.errors, p.messages]).slice(0, 250));
  await ems.cancelNew().catch(() => {}); await sleep(5000); await c.rec('Employees', S.rashid, {'Active': 'on', 'Departure Reason': ''});
}, {limit: 290});

// ═══ part 3
const B4 = T.from('E2E-HR-04').names, N = S.names;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const emp = async () => api.get('Employees', S.rashid, ['Active', 'Departure Reason', 'Departure Date', 'Archive Employee On', 'Contract End Date']);
const archive = async (c, date, extra = {}) => { await sleep(6000); await ems.open('Employees', S.rashid, 'Employees'); const p = await ems.press('Archive', {fill: {'Departure Reason': B4.reason, 'Departure Date': date, ...extra}}); log(JSON.stringify([p.ok, p.errors, p.messages]).slice(0, 250)); return p; };
const inView = async (view, word) => { await ems.list('Employees', view); await ems.listRows(word); await sleep(2000); const r = await ems.listRows(word); return Array.isArray(r) && r.some(x => Object.values(x).includes(word)); };
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
await T.step(4, async c => {
  const since = nowS(); await archive(c, '2025-12-31');
  await sleep(20000); await c.rec('Employees', T.need('rashid'), {'Active': 'on', 'Departure Reason': '', 'Departure Date': '', 'Archive Employee On': '', 'Contract End Date': ''});
  let said = ''; try { said = process.getBuiltinModule('child_process').execFileSync('python3', ['./said.py', '--wf', '6b202c7d37de72479d009b0e', '--since', since, '--title', N.rashid, '--steps'], {cwd: L.ROOT, encoding: 'utf8', timeout: 60000}); } catch (e) { said = 'said.py failed: ' + String(e.message).slice(0, 200); }
  log(said.slice(0, 700)); c.ok('message about the contract start', /departure date can't be earlier than the start date of current contract/i.test(said), said.slice(0, 300));
}, {limit: 290});
await T.step(5, async c => {
  if (!(await emp())['Departure Date']) c.saved('Archive', await archive(c, '2027-04-30'));
  await c.until('Employees', S.rashid, {'Active': 'on', 'Departure Date': '2027-04-30', 'Contract End Date': '2027-04-30', 'Archive Employee On': '2027-05-01'}, 90);
  c.ok('in view Leaving', await inView('Leaving', N.rashid));
  await ems.open('Employees', S.rashid, 'Employees'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('Cancel Departure instead of Archive', b.includes('Cancel Departure') && !b.includes('Archive'), b.join());
}, {limit: 280});
await T.step(6, async c => {
  if ((await emp())['Departure Date']) { await sleep(6000); await ems.open('Employees', S.rashid, 'Employees'); const p = await press(c, 'Cancel Departure'); log(String(p.window).slice(0, 200)); c.ok('asks first', /The employee stays/.test(String(p.window)), p.window); }
  await c.until('Employees', S.rashid, {'Active': 'on', 'Departure Reason': '', 'Departure Date': '', 'Archive Employee On': '', 'Contract End Date': ''}, 90);
  c.ok('left view Leaving', !(await inView('Leaving', N.rashid)));
}, {limit: 280});

// ═══ part 4
const B4 = T.from('E2E-HR-04').names, N = S.names;
S.names = {...S.names, tom: N.tom || T.name('Tom Today')}; const tom = S.names.tom;
const emp = async id => api.get('Employees', id, ['Active', 'Departure Reason', 'Departure Date', 'Archive Employee On', 'Contract End Date']);
const archive = async (c, id, date, extra = {}) => { await sleep(6000); await ems.open('Employees', id, 'Employees'); const p = await ems.press('Archive', {fill: {'Departure Reason': B4.reason, 'Departure Date': date, ...extra}}); c.saved('Archive', p); };
const inView = async (view, word) => { await ems.list('Employees', view); const r = await ems.listRows(word); return Array.isArray(r) && r.some(x => Object.values(x).includes(word)); };
await T.step(7, async c => {
  if (!S.tomId) { const r = await ems.create('Employees', {'Employee Name': tom, 'Department': N.team}, 'Employees'); c.saved('Tom', r); S.tomId = r.rowId; await sleep(8000); }
  if ((await emp(S.tomId))['Departure Date'] === '') await archive(c, S.tomId, T.day(0));
  await c.until('Employees', S.tomId, {'Departure Date': T.day(0)}, 90); await sleep(8000);
  const t = await emp(S.tomId); c.saw(`Departure Date today (not in the flow): Active "${t.Active}", Archive Employee On "${t['Archive Employee On']}" (the window says the day after the departure; Odoo 19.0 archives at once whatever the date)`);
  if ((await emp(T.need('rashid'))).Active === 'on' && !(await emp(S.rashid))['Departure Date']) await archive(c, S.rashid, T.day(-1), {'Offboarding Plan': 'Offboarding'});
  await c.until('Employees', S.rashid, {'Active': v => v !== 'on', 'Departure Reason': B4.reason, 'Departure Date': T.day(-1), 'Contract End Date': T.day(-1)}, 90);
  c.ok('in view Archived', await inView('Archived', N.rashid));
  await c.until('Employees', T.need('siti'), {'Manager': '', 'Coach': ''}, 90);
  await c.until('Departments', T.need('team'), {'Total Employee': 1}, 90);
  let a = []; for (let i = 0; i < 40 && a.length < 2; i++) { a = await api.find('Activities', '', ['Summary', 'Assigned To ', 'Due Date'], {where: {'Employee': S.rashid}}); if (a.length < 2) await sleep(2000); }
  log(JSON.stringify(a.map(x => [x.Summary, x['Assigned To '], x['Due Date']])).slice(0, 300)); c.eq('two activities', a.length, 2); c.ok('both for the user of his manager', a.every(x => /Boon Hong Chai/.test(String(x['Assigned To ']))), JSON.stringify(a.map(x => x['Assigned To '])).slice(0, 150));
}, {limit: 295});
await T.step(8, async c => {
  for (const k of ['may', 'wait']) await c.until('Time Off', T.need(k), {'Status': 'Cancelled'}, 90);
  await c.until('Time Off', T.need('dec'), {'Status': 'Approved', 'Request End Date': T.day(-1) < '2026-12-25' ? '2026-12-25' : T.day(-1), 'Duration (Days)': 4}, 90);
  await c.until('Allocations', T.need('al'), {'End Date': T.day(-1)}, 90);
  const d = x => String(x || '').slice(0, 10);
  let t = []; for (let i = 0; i < 30; i++) { t = (await api.find('Analytic Lines', '', ['Date', 'Quantity'], {where: {'Employee': T.need('rashid')}, pageSize: 50})).map(x => d(x.Date)).sort(); if (t.length && t.every(x => x < T.day(0))) break; await sleep(2000); }
  c.eq('timesheet lines', t.join(), '2026-12-21,2026-12-22,2026-12-23,2026-12-24');
  const away = async () => (await api.find('Who Is Away', '', ['End Date', 'Kind'], {where: {'Employee': S.rashid}, pageSize: 50})).filter(x => x.Kind !== 'No longer').map(x => d(x['End Date']));
  let w = []; for (let i = 0; i < 30; i++) { w = await away(); if (w.every(x => x <= T.day(-1))) break; await sleep(2000); }
  c.ok('Who Is Away holds nothing after the last day (rows marked No longer are not listed)', w.every(x => x <= T.day(-1)), JSON.stringify(w));
  await ems.list('Who Is Away', 'List'); await ems.listRows(N.rashid); await sleep(2000); const l = await ems.listRows(N.rashid); const rows = Array.isArray(l) ? l.filter(x => JSON.stringify(x).includes(N.rashid)) : []; log(JSON.stringify(rows).slice(0, 300)); c.ok('screen list shows no day after the last one', Array.isArray(l) && !/2027/.test(JSON.stringify(rows)), JSON.stringify(rows).slice(0, 300));
}, {limit: 290});

// ═══ part 5
const B2 = T.from('E2E-HR-02').names, N = S.names;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const offers = async (field, word) => { ems.pickWait = 6000; try { await ems.fill({[field]: word}); return 'offered'; } catch (e) { return /does not offer/.test(e.message) ? 'no' : e.message.slice(0, 200); } finally { ems.pickWait = undefined; await ems.closePop().catch(() => {}); } };
await T.step(9, async c => {
  for (const [ws, view, field] of [['Time Off', 'Time Off', 'Employee'], ['Expenses', 'All', 'Employee']]) {
    await ems.startNew(ws, view); await sleep(2500); c.eq(ws + ': the picker does offer another employee', await offers(field, N.siti), 'offered'); await ems.cancelNew(); await ems.startNew(ws, view); await sleep(2500); c.eq(ws + ': he is offered', await offers(field, N.rashid), 'no'); await ems.cancelNew(); }
  await ems.open('Employees', T.need('siti'), 'Employees'); c.eq('Manager of Siti: he is offered', await offers('Manager', N.rashid), 'no'); await ems.discard().catch(() => {}); await sleep(2000); await c.rec('Employees', S.siti, {'Manager': ''});
}, {limit: 290});
await T.step(10, async c => {
  if ((await api.get('Expenses', T.need('claim'), ['Status'])).Status === 'Approved') { await ems.open('Expenses', S.claim, 'To Post'); await press(c, 'Post Journal Entries', {fill: {'Posting Date': T.day(0)}}); }
  let r; for (let i = 0; i < 45 && !r; i++) { r = (await api.related('Expenses', S.claim, 'Journal Entry', []))[0]?._rowid; if (!r) await sleep(2000); } S.r = r;
  await c.until('Invoices', T.need('r'), {'Type': 'Purchase Receipt', 'Customer / Vendor': new RegExp(N.rashid + '$'), 'Status': 'Posted', 'Total': 54, 'Amount Due': 54}, 120);
}, {limit: 280});
await T.step(11, async c => {
  if ((await api.get('Employees', T.need('rashid'), ['Active'])).Active !== 'on') { await sleep(6000); await ems.open('Employees', S.rashid, 'Archived'); const p = await press(c, 'Unarchive'); c.ok('asks first', /Unarchive this employee\?/.test(String(p.window)), p.window); }
  await c.until('Employees', S.rashid, {'Active': 'on', 'Departure Reason': '', 'Departure Date': '', 'Archive Employee On': '', 'Contract End Date': ''}, 90);
  await sleep(8000); for (const k of ['may', 'wait']) await c.rec('Time Off', T.need(k), {'Status': 'Cancelled'});
}, {limit: 280});
