// ═══ part 1
S.names = S.names || {dept: T.name('Workshop'), tag: T.name('shortlist'), job: T.name('Field Technician'), aisyah: T.name('Aisyah Rahman')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
await T.step(1, async c => {
  if (!S.dept) { const r = await ems.create('Departments', {'Department Name': N.dept}, 'Departments'); c.saved('department', r); S.dept = r.rowId; }
  if (!S.tag) { const r = await ems.create('Applicant Tags', {'Tag Name': N.tag}, 'All'); c.saved('tag', r); S.tag = r.rowId; }
  if (!S.job) { const r = await ems.create('Job Positions', {'Job Position': N.job, 'Department': N.dept, 'Target': 2, 'Minimum Salary': 3000, 'Maximum Salary': 4500, 'Scheduled Pay': 'Month', 'Expected Degree': 'Diploma', 'Interviewers': 'Boon Hong Chai (Travis)', 'Job Description': 'Installs and services machines at the customer.'}, 'Job Positions'); c.saved('job', r); S.job = r.rowId; }
  await c.until('Job Positions', T.need('job'), {'Recruiter': /Boon Hong Chai/, 'Current Number of Employees': 0, 'Total Forecasted Employees': 2, 'Application Count': 0}, 60);
  c.eq('in view Job Positions', (await found('Job Positions', 'Job Positions', N.job)).length, 1);
  await ems.list('Job Positions', 'Job Cards'); await ems.listRows(N.job); await sleep(1500);
  c.ok('card in Job Cards', (await ems.page.getByText(N.job, {exact: false}).filter({visible: true}).count()) > 0);
}, {limit: 240});
await T.step(2, async c => {
  if (!S.src) { const r = await ems.create('Recruitment Sources', {'Source': 'LinkedIn', 'Job': N.job}, 'All'); c.saved('recruitment source', r); S.src = r.rowId; }
  await c.until('Recruitment Sources', T.need('src'), {'Name': 'LinkedIn'}, 60);
  const l = await c.lines('Job Positions', T.need('job'), 'Recruitment Sources', [{'Name': 'LinkedIn'}], {secs: 60});
});
await T.step(3, async c => {
  S.phone = S.phone || '012' + T.code('phone', 7, '0123456789').slice(-7);
  if (!S.app) { const r = await ems.create('Applicants', {"Applicant's Name": N.aisyah, 'Phone': S.phone, 'Degree': 'Diploma', 'Job Position': N.job, 'Source': 'LinkedIn', 'Expected': 4000, 'CV and Attachments': '/tmp/claude-0/s/540252497051/scratchpad/uft/tmp/hr-cv.txt'}, 'Applications'); c.saved('application', r); S.app = r.rowId; }
  await c.until('Applicants', T.need('app'), {'Stage': 'New', 'Application Status': 'Ongoing', 'Kanban State': 'In Progress', 'Recruiter': /Boon Hong Chai/, 'Department': N.dept, 'Company': /NOCOLY SDN/, 'Email': ''}, 90);
  await c.until('Job Positions', S.job, {'Application Count': 1, 'Open Applications': 1, 'New Applications': 1}, 90);
  await ems.list('Applicants', 'Applications'); await ems.listRows(N.aisyah); await sleep(2000);
  const cols = ems.page.locator('.boardDataRecordListWrap'); let col = '';
  for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); if ((await w.getByText(N.aisyah).count())) col = (await w.locator('.boardTitle').first().innerText()).trim(); }
  c.ok('card stands in New', /^New\b/.test(col), col);
}, {limit: 240});
await T.step(4, async c => {
  if ((await api.get('Applicants', T.need('app'), ['Stage'])).Stage === 'New') {
    c.saved('stars, tag, state', await ems.edit('Applicants', S.app, {'Evaluation': 2, 'Tags': [N.tag], 'Kanban State': 'Ready for Next Stage'}, 'All Applications'));
    await c.until('Applicants', S.app, {'Kanban State': 'Ready for Next Stage'}, 30);
    c.saved('stage', await ems.edit('Applicants', S.app, {'Stage': 'First Interview'}, 'All Applications'));
  }
  const v = await c.until('Applicants', S.app, {'Stage': 'First Interview', 'Kanban State': 'In Progress', 'Last Stage': 'New'}, 90);
  const a = await api.get('Applicants', S.app, ['Evaluation', 'Tags', 'Last Stage Update']); c.ok('stars stay', num(a.Evaluation) === 2, a.Evaluation); c.ok('tag stays', JSON.stringify(a.Tags).includes(N.tag), a.Tags);
  const age = (Date.now() - Date.parse(String(a['Last Stage Update']).replace(' ', 'T') + '+08:00')) / 60000; c.ok('Last Stage Update is now', age >= -2 && age < 15, a['Last Stage Update']);
  await c.until('Job Positions', S.job, {'New Applications': 0, 'Open Applications': 1}, 90);
}, {limit: 240});

// ═══ part 2
S.names = S.names || {}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const P = process.getBuiltinModule("path");
const attach = async (field, file) => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Add files').first().click(); const pop = ems.page.locator('.UploadFilesTriggerPanel:visible').last(); await pop.waitFor({timeout: 10000});
  const [fc] = await Promise.all([ems.page.waitForEvent('filechooser', {timeout: 15000}), pop.getByText(/^\s*Local\s*$/).last().click()]); await fc.setFiles(file); await pop.getByText(P.basename(file)).first().waitFor({timeout: 30000}); await ems.idle(1500, 20000); await pop.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1000); };
await T.step(3, async c => {
  S.phone = S.phone || '012' + T.code('phone', 7, '0123456789').slice(-7);
  if (!S.app) { await ems.startNew('Applicants', 'Applications'); await ems.fill({"Applicant's Name": N.aisyah, 'Phone': S.phone, 'Degree': 'Diploma', 'Job Position': N.job, 'Source': 'LinkedIn', 'Expected': 4000}); await attach('CV and Attachments', '/tmp/claude-0/s/540252497051/scratchpad/uft/tmp/hr-cv.txt'); const r = await ems.submit(); c.saved('application', r); S.app = r.rowId; }
  await c.until('Applicants', T.need('app'), {'Stage': 'New', 'Application Status': 'Ongoing', 'Kanban State': 'In Progress', 'Recruiter': /Boon Hong Chai/, 'Department': N.dept, 'Company': /NOCOLY SDN/, 'Email': ''}, 90);
  const cv = (await api.get('Applicants', S.app, ['CV and Attachments']))['CV and Attachments']; c.ok('CV stored', JSON.stringify(cv || '').includes('hr-cv'), JSON.stringify(cv).slice(0, 100));
  await c.until('Job Positions', S.job, {'Application Count': 1, 'Open Applications': 1, 'New Applications': 1}, 90);
  await ems.list('Applicants', 'Applications'); await ems.listRows(N.aisyah); await sleep(2000);
  const cols = ems.page.locator('.boardDataRecordListWrap'); let col = '';
  for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); if ((await w.getByText(N.aisyah).count())) col = (await w.locator('.boardTitle').first().innerText()).trim(); }
  c.ok('card stands in New', /^New\b/.test(col), col);
}, {limit: 240});
await T.step(4, async c => {
  if ((await api.get('Applicants', T.need('app'), ['Stage'])).Stage === 'New') {
    c.saved('stars, tag, state', await ems.edit('Applicants', S.app, {'Evaluation': 2, 'Tags': [N.tag], 'Kanban State': 'Ready for Next Stage'}, 'All Applications'));
    await c.until('Applicants', S.app, {'Kanban State': 'Ready for Next Stage'}, 30);
    c.saved('stage', await ems.edit('Applicants', S.app, {'Stage': 'First Interview'}, 'All Applications'));
  }
  await c.until('Applicants', S.app, {'Stage': 'First Interview', 'Kanban State': 'In Progress', 'Last Stage': 'New'}, 90);
  const a = await api.get('Applicants', S.app, ['Evaluation', 'Tags', 'Last Stage Update']); c.ok('stars stay', num(a.Evaluation) === 2, a.Evaluation); c.ok('tag stays', JSON.stringify(a.Tags).includes(N.tag), a.Tags);
  const age = (Date.now() - Date.parse(String(a['Last Stage Update']).replace(' ', 'T') + '+08:00')) / 60000; c.ok('Last Stage Update is now', age >= -2 && age < 15, a['Last Stage Update']);
  await c.until('Job Positions', S.job, {'New Applications': 0, 'Open Applications': 1}, 90);
}, {limit: 240});

// ═══ part 3
S.names = S.names || {}; const N = S.names;
const acts = async () => await api.find('Activities', '', ['Summary', 'Status', 'Meeting Start', 'Meeting End', 'Location', 'Assigned To ', 'Activity Types', 'Applicant', 'Due Date'], {where: {'Applicant': T.need('app')}, pageSize: 50});
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const meet = (from, to, place) => ({fill: {'Interviewers': 'Boon Hong Chai (Travis)', 'Interview Start': from, 'Interview End': to, ...(place ? {'Interview Place': place} : {}), 'Invite the Applicant': 'off'}});
await T.step(5, async c => {
  await ems.open('Applicants', T.need('app'), 'All Applications'); S.since5 = new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
  const p = await ems.press('Meeting', meet(T.day(2) + ' 10:00', T.day(2) + ' 09:00')); log(JSON.stringify([p.messages, p.errors, p.window && String(p.window).slice(0, 200)]));
  await sleep(30000);      // nothing must come of it
  c.eq('activities of the applicant', (await acts()).length, 0); await c.rec('Applicants', S.app, {'Next Interview': ''});
  let said = [...(p.messages || []), ...(p.errors || [])].join(' | ');
  if (!said.includes('No interview')) said += process.getBuiltinModule('child_process').execFileSync('python3', ['./said.py', '--wf', '6b2ac35dfde3866cd8701c52', '--since', S.since5, '--title', N.aisyah, '--steps'], {encoding: 'utf8'}).slice(0, 600);
  log(said.slice(0, 500));
}, {limit: 200});

// ═══ part 4
S.names = S.names || {}; const N = S.names;
const acts = async () => await api.find('Activities', '', ['Summary', 'Status', 'Meeting Start', 'Meeting End', 'Location', 'Assigned To ', 'Activity Types', 'Due Date'], {where: {'Applicant': T.need('app')}, pageSize: 50});
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const title = 'Interview: ' + N.aisyah, at = (d, t) => new RegExp('^' + T.day(d) + ' ' + t);
await T.step(6, async c => {
  if (!(await acts()).length) { await ems.open('Applicants', T.need('app'), 'All Applications'); await press(c, 'Meeting', {fill: {'Interviewers': 'Boon Hong Chai (Travis)', 'Interview Start': T.day(2) + ' 10:00', 'Interview End': T.day(2) + ' 11:00', 'Interview Place': 'Meeting room 1', 'Invite the Applicant': 'off'}}); }
  const l = await poll(acts, v => v && v.length, 90); c.eq('one activity', l.length, 1); S.act = l[0] && l[0]._rowid;
  await c.until('Activities', T.need('act'), {'Summary': title, 'Activity Types': 'Meeting', 'Status': 'Scheduled', 'Meeting Start': at(2, '10:00'), 'Meeting End': at(2, '11:00'), 'Location': 'Meeting room 1', 'Assigned To ': /Boon Hong Chai/}, 60);
  await c.until('Applicants', S.app, {'Next Interview': at(2, '10:00')}, 90);
  await ems.open('Applicants', S.app, 'All Applications'); const rows = await poll(() => ems.rows('Activities'), v => v && v.length, 20); c.ok('listed under Activities', (rows || []).some(r => r.Summary === title), JSON.stringify(rows).slice(0, 200));
}, {limit: 240});
await T.step(7, async c => {
  await ems.open('Activities', T.need('act'), 'All'); await press(c, 'Reschedule', {fill: {'Meeting Start': T.day(3) + ' 14:00', 'Meeting End': T.day(3) + ' 15:00'}});
  await c.until('Activities', S.act, {'Meeting Start': at(3, '14:00'), 'Meeting End': at(3, '15:00')}, 60);
  await c.until('Applicants', S.app, {'Next Interview': at(3, '14:00')}, 90);
  c.eq('still one interview', (await acts()).filter(a => a.Summary === title).length, 1);
}, {limit: 240});

// ═══ part 5
S.names = S.names || {}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const at = (d, t) => new RegExp('^' + T.day(d) + ' ' + t);
const now = x => { const m = (Date.now() - Date.parse(String(x).replace(' ', 'T') + '+08:00')) / 60000; return m >= -2 && m < 15; };
await T.step(8, async c => {
  const acts = () => api.find('Activities', '', ['Summary', 'Status', 'Due Date', 'Activity Types'], {where: {'Applicant': T.need('app')}, pageSize: 50});
  S.todoName = S.todoName || T.name('call the reference');
  if (!(await acts()).some(a => a.Summary === S.todoName)) { await ems.open('Applicants', S.app, 'All Applications'); await press(c, 'Schedule Activity', {fill: {'Activity Types': 'To-Do', 'Summary': S.todoName, 'Due Date': T.day(1) + ' 09:00', 'Assigned To': 'Boon Hong Chai (Travis)'}}); }
  const l = await poll(acts, v => v && v.some(a => a.Summary === S.todoName), 60), todo = l.find(a => a.Summary === S.todoName) || {}; S.todo = todo._rowid;
  c.ok('due date as typed', at(1, '09:00').test(todo['Due Date']), todo['Due Date']);
  await sleep(20000); await c.rec('Applicants', S.app, {'Next Interview': at(3, '14:00')});
  if ((await api.get('Activities', T.need('act'), ['Status'])).Status === 'Scheduled') { await ems.open('Activities', S.act, 'All'); await press(c, 'Mark Done'); }
  await c.until('Activities', S.act, {'Status': 'Done'}, 60); await c.rec('Activities', T.need('todo'), {'Status': 'Scheduled'});
  await c.until('Applicants', S.app, {'Next Interview': ''}, 90);
}, {limit: 240});
await T.step(9, async c => {
  let st = (await api.get('Applicants', T.need('app'), ['Stage'])).Stage;
  if (st !== 'Contract Signed') {
    if (st !== 'Contract Proposal') c.saved('proposal', await ems.edit('Applicants', S.app, {'Stage': 'Contract Proposal', 'Proposed': 4000, 'Availability': '2027-01-04'}, 'All Applications'));
    await c.until('Applicants', S.app, {'Stage': 'Contract Proposal', 'Proposed': 4000, 'Availability': '2027-01-04'}, 60); await sleep(8000);
    c.saved('signed', await ems.edit('Applicants', S.app, {'Stage': 'Contract Signed'}, 'All Applications'));
  }
  const v = await c.until('Applicants', S.app, {'Stage': 'Contract Signed', 'Application Status': 'Hired', 'Days to Close': 0}, 90);
  const h = (await api.get('Applicants', S.app, ['Hire Date']))['Hire Date']; c.ok('Hire Date is now', now(h), h);
  await c.until('Job Positions', T.need('job'), {'Target': 1, 'Hired': 1, 'Open Applications': 0}, 90);
}, {limit: 240});

// ═══ part 6
S.names = S.names || {}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const emps = () => api.find('Employees', '', ['Employee Name'], {where: {'Employee Name': N.aisyah}, pageSize: 20});
await T.step(10, async c => {
  if (!(await emps()).length) { await ems.open('Applicants', T.need('app'), 'All Applications'); await press(c, 'Create Employee'); }
  const l = await poll(emps, v => v && v.length, 90); await sleep(8000); c.eq('one employee', (await emps()).length, 1); S.emp = l[0] && l[0]._rowid;
  await c.until('Employees', T.need('emp'), {'Job Position': N.job, 'Job Title': N.job, 'Department': N.dept, 'Company': /NOCOLY SDN/, 'Private Phone': S.phone, 'Work Contact': new RegExp(N.aisyah)}, 90);
  const e = await api.get('Employees', S.emp, ['CV and Other Files', 'Current Version']); c.ok('CV under CV and Other Files', JSON.stringify(e['CV and Other Files'] || '').includes('hr-cv'), JSON.stringify(e['CV and Other Files']).slice(0, 100));
  const vs = await poll(() => api.find('Employee Versions', '', ['Effective Date'], {where: {'Employee': S.emp}, pageSize: 10}), v => v && v.length, 90); S.ver = vs[0] && vs[0]._rowid; c.eq('versions', vs.length, 1);
  await c.rec('Employee Versions', T.need('ver'), {'Effective Date': T.day(0)}); c.ok('Current Version set', !!e['Current Version'] && String(e['Current Version']) !== '', e['Current Version']);
  await c.until('Applicants', S.app, {'Employee': new RegExp(N.aisyah)}, 60);
  await c.until('Job Positions', S.job, {'Current Number of Employees': 1, 'Total Forecasted Employees': 2}, 90);
}, {limit: 240});
await T.step(11, async c => {
  await ems.open('Applicants', T.need('app'), 'All Applications'); await sleep(1500); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
  c.ok('Create Employee not offered', !b.includes('Create Employee'), b.join(', ')); c.eq('employees', (await emps()).length, 1);
}, {limit: 100});
await T.step(12, async c => {
  const e0 = await api.get('Employees', T.need('emp'), ['Manager']);
  if (!String(e0.Manager || '')) c.saved('manager', await ems.edit('Employees', S.emp, {'Manager': 'TEST Expense 37 - Mona (manager)'}, 'Employees'));
  await c.until('Employees', S.emp, {'Manager': /Mona/, 'Coach': /Mona/, 'Time Off Approver': /Boon Hong Chai/, 'Expense Approver': /Boon Hong Chai/}, 90);
  if (!num((await api.get('Employee Versions', T.need('ver'), ['Wage'])).Wage)) c.saved('contract', await ems.edit('Employee Versions', S.ver, {'Contract Start Date': '2027-01-04', 'End of Trial Period': '2027-04-03', 'Wage': 4000, 'Working Hours': '40 hours/week'}, 'All'));
  await c.until('Employee Versions', S.ver, {'Contract Start Date': '2027-01-04', 'End of Trial Period': '2027-04-03', 'Wage': 4000, 'Working Hours': /40 hours/}, 60);
  await c.until('Employees', S.emp, {'Contract Start Date': '2027-01-04', 'Wage': 4000, 'Working Hours': /40 hours/}, 90);
  await ems.open('Employees', S.emp, 'Employees'); await c.form({'Contract Start Date': '2027-01-04', 'Wage': 4000, 'Working Hours': /40 hours/});
}, {limit: 240});

// ═══ part 7
S.names = S.names || {}; const N = S.names;
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
await T.step(13, async c => {
  const acts = () => api.find('Activities', '', ['Summary', 'Status', 'Assigned To '], {where: {'Employee': T.need('emp')}, pageSize: 50});
  if (!(await acts()).length) { await ems.open('Employees', S.emp, 'Employees'); await press(c, 'Launch Plan', {fill: {'Activity Plan': 'Onboarding', 'Plan Date': T.day(0), 'Responsible': 'Boon Hong Chai (Travis)'}}); }
  await poll(acts, v => v && v.length >= 3, 90); await sleep(6000); const l = await acts();
  c.eq('activities', l.map(a => a.Summary).sort().join(', '), 'Plan Training, Setup IT Materials, Training');
  c.ok('all Scheduled, all of Boon Hong Chai', l.length === 3 && l.every(a => /Scheduled/.test(a.Status) && /Boon Hong Chai/.test(JSON.stringify(a['Assigned To ']))), JSON.stringify(l.map(a => [a.Summary, a.Status])));
  await ems.open('Employees', S.emp, 'Employees'); await ems.tab('Activities'); await sleep(2500); for (const n of ['Setup IT Materials', 'Plan Training', 'Training']) c.ok('on screen: ' + n, (await ems.page.getByText(n, {exact: true}).filter({visible: true}).count()) > 0);
}, {limit: 240});
