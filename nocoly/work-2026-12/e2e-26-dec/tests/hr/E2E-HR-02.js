// ═══ part 1
S.names = S.names || {dept: T.name('Sales office'), ben: T.name('Ben Tan'), type: T.name('Annual Leave'), why: T.name('home for Hari Raya')}; const N = S.names;
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
await T.step(1, async c => {
  if (!S.dept) { const r = await ems.create('Departments', {'Department Name': N.dept}, 'Departments'); c.saved('department', r); S.dept = r.rowId; }
  if (!S.ben) { const r = await ems.create('Employees', {'Employee Name': N.ben, 'Department': N.dept, 'Time Off Approver': 'Boon Hong Chai (Travis)'}, 'Employees'); c.saved('employee', r); S.ben = r.rowId; }
  await c.until('Employees', T.need('ben'), {'Company': /NOCOLY SDN/, 'Employee Type': 'Employee', 'Active': v => /^(1|true|on|yes|checked)$/i.test(String(v)), 'HR Responsible': /Boon Hong Chai/, 'Work Contact': new RegExp(N.ben)}, 90);
  const vs = await poll(() => api.find('Employee Versions', '', ['Effective Date'], {where: {'Employee': S.ben}, pageSize: 10}), v => v && v.length, 90); c.eq('versions', vs.length, 1); c.eq('version starts today', String(vs[0] && vs[0]['Effective Date']).slice(0, 10), T.day(0));
  await c.until('Departments', S.dept, {'Total Employee': 1}, 90);
}, {limit: 240});
await T.step(2, async c => {
  if (!S.type) {
    await ems.startNew('Time Off Types', 'Time Off Types'); await ems.fill({'Time Off Type': N.type, 'Time Off Validation': "By Employee's Approver", 'Requires allocation': 'on', 'Approval': 'By Time Off Officer', 'Kind of Time Off': 'Absence', 'Duration Type': 'Day'});
    const r = await ems.submit(); c.refused('without Notify HR', r, /Notify HR/i);
    await ems.fill({'Notify HR': 'Boon Hong Chai (Travis)'}); const r2 = await ems.submit(); c.saved('type', r2); S.type = r2.rowId;
  }
  await c.rec('Time Off Types', T.need('type'), {'Time Off Type': N.type, 'Notify HR': /Boon Hong Chai/});
  await ems.list('Time Off Types', 'Time Off Types'); const l = await ems.listRows(N.type); c.ok('in view Time Off Types', Array.isArray(l) && l.some(x => Object.values(x).includes(N.type)));
}, {limit: 240});
await T.step(3, async c => {
  if (!S.alloc) {
    await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.ben, 'Time Off Type': N.type, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'End Date': '2027-12-31', 'Number of Days': 0});
    const r = await ems.submit(); c.refused('0 days', r, /The duration must be greater than 0/i);
    await ems.fill({'Number of Days': 14, 'End Date': '2026-11-30'}); const r2 = await ems.submit(); c.refused('end before start', r2, /The Start Date of the Validity Period must be anterior to the End Date/i);
  }
}, {limit: 240});
await T.step(4, async c => {
  if (!S.alloc) {
    if (!(await ems.page.locator('.hap-modal:visible, .mdModal:visible').count())) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.ben, 'Time Off Type': N.type, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'Number of Days': 14}); }
    await ems.fill({'End Date': '2027-12-31'}); const r = await ems.submit(); c.saved('allocation', r); S.alloc = r.rowId;
  }
  await c.until('Allocations', T.need('alloc'), {'Description': N.type + ' (14 days)', 'Status': 'To Approve', 'Approver': /Boon Hong Chai/, 'Number of Days': 14}, 90);
  const bal = await api.find('Time Off Balances', '', ['Summary'], {where: {'Employee': S.ben}, pageSize: 10}).catch(e => 'ERR ' + e.message); log('balances before approval: ' + JSON.stringify(bal).slice(0, 300));
}, {limit: 240});

// ═══ part 2
const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const nowS = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = (wf, since, title) => process.getBuiltinModule('child_process').execFileSync('python3', ['./said.py', '--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8'}).slice(0, 700);
const bals = () => api.find('Time Off Balances', '', ['Balance', 'Allocated', 'Taken', 'Waiting for approval', 'Left', 'Time Off Type'], {where: {'Employee': T.need('ben')}, pageSize: 10});
const balance = async (c, want) => { const l = await poll(bals, v => v && v.length === 1 && v[0].Balance === want.Balance, 90); c.eq('balance lines', (l || []).length, 1); for (const [k, v] of Object.entries(want)) c.eq('balance ' + k, k === 'Balance' ? l[0] && l[0][k] : num(l[0] && l[0][k]), v); };
await T.step(5, async c => {
  if ((await api.get('Allocations', T.need('alloc'), ['Status'])).Status === 'To Approve') {
    await ems.open('Allocations', S.alloc, 'To Approve'); const since = nowS(); const p = await ems.press('Approve'); await sleep(15000);
    const s = [...(p.messages || []), ...(p.errors || [])].join(' | ') + ' ' + said('6b20343937de72479d00e783', since, N.type); c.ok('message names Validate and the officer', /officer/i.test(s) && /Validate/.test(s), s.slice(0, 300));
    await c.rec('Allocations', S.alloc, {'Status': 'To Approve'});
  }
}, {limit: 200});
await T.step(6, async c => {
  if ((await api.get('Allocations', T.need('alloc'), ['Status'])).Status === 'To Approve') { await sleep(6000); await ems.open('Allocations', S.alloc, 'All'); await press(c, 'Validate'); }
  await c.until('Allocations', S.alloc, {'Status': 'Approved'}, 90);
  await balance(c, {'Balance': '14 of 14 days left, to be taken by 31 Dec 2027', 'Allocated': 14, 'Taken': 0, 'Waiting for approval': 0, 'Left': 14});
}, {limit: 240});
await T.step(7, async c => {
  if (!S.off) { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.ben}); await ems.fill({'Time Off Type': N.type, 'Request Start Date': '2027-03-08', 'Request End Date': '2027-03-15', 'Description': N.why}); const r = await ems.submit(); c.saved('request', r); S.off = r.rowId; }
  await c.until('Time Off', T.need('off'), {'Employee': new RegExp(N.ben), 'Status': 'To Approve', 'Duration (Days)': 4, 'Allocation': new RegExp(N.type), 'Approver': /Boon Hong Chai/}, 90);
  if ((await api.get('Time Off', S.off, ['Status'])).Status === 'To Approve') await balance(c, {'Balance': '10 of 14 days left, 4 waiting for approval, to be taken by 31 Dec 2027'});
}, {limit: 240});
await T.step(8, async c => {
  const away = () => api.find('Who Is Away', '', ['What', 'Start Date', 'End Date', 'Kind'], {where: {'Employee': T.need('ben')}, pageSize: 10});
  const l = await poll(away, v => v && v.length, 90); c.eq('lines', (l || []).length, 1); const w = l[0] || {};
  c.eq('what', w.What, N.ben + ', 4 days'); c.eq('from', String(w['Start Date']).slice(0, 10), '2027-03-08'); c.eq('to', String(w['End Date']).slice(0, 10), '2027-03-15'); c.eq('kind', w.Kind, 'Asked for');
  S.away = w._rowid; await ems.list('Who Is Away', 'List'); await ems.listRows(N.ben); await sleep(1500); const txt = await ems.page.locator('body').innerText(); c.ok('shown in List', txt.includes(N.ben)); c.ok('neither type nor description shown', !txt.includes(N.type) && !txt.includes(N.why));
}, {limit: 200});
await T.step(9, async c => {
  if ((await api.get('Time Off', T.need('off'), ['Status'])).Status === 'To Approve') { await ems.open('Time Off', S.off, 'My Team'); await press(c, 'Approve'); }
  await c.until('Time Off', S.off, {'Status': 'Approved', 'First Approval': /Mona/}, 90);
  await c.until('Allocations', S.alloc, {'Time off Taken': 4, 'Remaining Time Off': 10}, 90);
  await balance(c, {'Balance': '10 of 14 days left, to be taken by 31 Dec 2027'});
  await c.until('Who Is Away', T.need('away'), {'Kind': 'Away'}, 90);
}, {limit: 240});
await T.step(10, async c => {
  const lines = () => api.find('Analytic Lines', '', ['Description', 'Date', 'Quantity', 'Project', 'Task'], {where: {'Employee': T.need('ben')}, pageSize: 20});
  await poll(lines, v => v && v.length >= 4, 90); await sleep(5000); const l = (await lines()).sort((a, b) => String(a.Date).localeCompare(String(b.Date)));
  const got = l.map(x => [String(x.Date).slice(0, 10), num(x.Quantity), String(x.Project), String(x.Task), x.Description].join('/')), want = ['08', '09', '12', '15'].map((d, i) => `2027-03-${d}/8/Internal/Time Off/Time Off (${i + 1}/4)`);
  c.eq('timesheet lines', got.join('; '), want.join('; '));
  await ems.list('Analytic Lines', 'Timesheets'); await ems.listRows(N.ben); await sleep(1500); c.ok('in view Timesheets', (await ems.page.getByText('Time Off (1/4)').filter({visible: true}).count()) > 0);
}, {limit: 200});

// ═══ part 3
const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const nowS = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = (wf, since, title) => process.getBuiltinModule('child_process').execFileSync('python3', ['./said.py', '--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8'}).slice(0, 700);
const bals = () => api.find('Time Off Balances', '', ['Balance', 'Allocated', 'Taken', 'Waiting for approval', 'Left', 'Time Off Type'], {where: {'Employee': T.need('ben')}, pageSize: 10});
const balance = async (c, want) => { const l = await poll(bals, v => v && v.length === 1 && v[0].Balance === want.Balance, 90); c.eq('balance lines', (l || []).length, 1); for (const [k, v] of Object.entries(want)) c.eq('balance ' + k, k === 'Balance' ? l[0] && l[0][k] : num(l[0] && l[0][k]), v); };
const ask = async (c, from, to) => { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.ben}); await ems.fill({'Time Off Type': N.type, 'Request Start Date': from, 'Request End Date': to}); const r = await ems.submit(); c.saved('request', r); return r.rowId; };
await T.step(11, async c => {
  if (!S.off2) S.off2 = await ask(c, '2027-03-12', '2027-03-12');
  await c.until('Time Off', T.need('off2'), {'Status': 'Refused', 'Refused because': new RegExp('already booked time off which overlaps with this period:? ' + N.ben + ' from 08/03/2027 to 15/03/2027 - Approved')}, 90);
  await sleep(8000); if (!S.off3) await balance(c, {'Balance': '10 of 14 days left, to be taken by 31 Dec 2027'}); c.saw('the flow writes the dates as 2027-03-08; the app shows DD/MM/YYYY, the owner rule of 25 Dec (DATE-FORMATS-2026-12.md)');
}, {limit: 240});
await T.step(12, async c => {
  if (!S.off3) S.off3 = await ask(c, '2027-04-05', '2027-04-20');
  await c.until('Time Off', T.need('off3'), {'Status': 'Refused', 'Refused because': new RegExp(N.ben + ' does not have a valid allocation for the leave type ' + N.type + ' to cover that request')}, 90);
  await sleep(8000); await balance(c, {'Balance': '10 of 14 days left, to be taken by 31 Dec 2027', 'Waiting for approval': 0});
}, {limit: 240});
await T.step(13, async c => {
  if ((await api.get('Time Off', T.need('off3'), ['Status'])).Status === 'Refused') { c.saved('correction', await ems.edit('Time Off', S.off3, {'Request End Date': '2027-04-08'}, 'All')); }
  await c.until('Time Off', S.off3, {'Status': 'To Approve', 'Duration (Days)': 4, 'Refused because': ''}, 90);
  await balance(c, {'Balance': '6 of 14 days left, 4 waiting for approval, to be taken by 31 Dec 2027'});
}, {limit: 240});
