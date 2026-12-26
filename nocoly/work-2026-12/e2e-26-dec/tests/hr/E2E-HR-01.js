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
