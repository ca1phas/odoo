// ═══ part 1
// ═══ part 1
const B = T.from('E2E-HR-04').names;
S.names = S.names || {daniel: T.name('Daniel Lim'), erin: T.name('Erin Wong')}; const N = S.names;
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const long = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
await T.step(1, async c => {
  S.badge = S.badge || T.code('badge', 8, '0123456789');
  if (!S.emp) { await ems.startNew('Employees', 'Employees'); const v = {'Employee Name': N.daniel, 'Job Position': B.oper, 'Department': B.pack, 'Manager': 'TEST Expense 37 - Mona (manager)', 'Work Phone': '03-5555 0202', 'Work Location': B.office, 'Tags': [B.tag], 'Badge ID': S.badge, 'Hourly Cost': 25}; for (const d of days) v[d] = B.office; await ems.fill(v); const r = await ems.submit(); c.saved('employee', r); S.emp = r.rowId; }
  await c.until('Employees', T.need('emp'), {'Job Title': B.oper, 'Coach': /Mona/, 'Time Off Approver': /Boon Hong Chai/, 'Expense Approver': /Boon Hong Chai/, 'Work Contact': new RegExp(N.daniel), 'Presence': 'At Office'}, 90);
  await c.until('Employees', S.emp, {'Current Version': /\d/}, 90);
  const ct = await api.find('Contacts', '', ['Name', 'Phone'], {where: {'Name': N.daniel}}); S.contact = ct[0] && ct[0]._rowid; c.eq('one contact', ct.length, 1); c.eq('contact phone', ct[0] && ct[0].Phone, /3.?5555.?0202/);
}, {limit: 240});
await T.step(2, async c => {
  const wd = days[(new Date(T.day(0) + 'T00:00:00Z').getUTCDay() + 6) % 7]; log('today', wd);
  await ems.open('Employees', T.need('emp'), 'Employees'); c.saved('home', await ems.edit('Employees', S.emp, {[wd]: B.home}, 'Employees'));
  await c.until('Employees', S.emp, {'Presence': 'At Home'}, 90);
  c.saved('office', await ems.edit('Employees', S.emp, {[wd]: B.office}, 'Employees'));
  await c.until('Employees', S.emp, {'Presence': 'At Office'}, 90);
}, {limit: 240});
await T.step(3, async c => {
  const count = async () => (await api.find('Employees', '', ['Employee Name'], {where: {'Employee Name': N.erin}})).length;
  if (!S.erin) {
    await ems.startNew('Employees', 'Employees'); await ems.fill({'Employee Name': N.erin, 'Department': B.pack, 'Badge ID': S.badge}); let r = await ems.submit(); c.refused('badge twice', r, /badge/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300));
    c.eq('stored after badge', await count(), 0);
    await ems.fill({'Badge ID': '', 'Related User': 'Boon Hong Chai (Travis)'}); r = await ems.submit(); c.refused('user twice', r, /user|linked/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300));
    c.eq('stored after user', await count(), 0);
    const it = await ems.item('Related User'); await it.loc.locator('.tagDel').first().click({force: true}); await sleep(600);
    r = await ems.submit(); c.saved('erin', r); S.erin = r.rowId;
  }
  await c.rec('Employees', T.need('erin'), {'Employee Name': N.erin, 'Department': B.pack, 'Badge ID': '', 'Related User': ''});
}, {limit: 240});
await T.step(4, async c => {
  await ems.open('Employees', T.need('emp'), 'Employees'); ems.pickWait = 6000; let got = 'offered';
  try { await ems.fill({'Manager': N.daniel}); } catch (e) { got = e.message.slice(0, 200); } finally { ems.pickWait = undefined; }
  c.ok('not offered as own manager', /does not offer/.test(got), got); await ems.discard().catch(() => {});
}, {limit: 200});
await T.step(5, async c => {
  const vs = await api.find('Employee Versions', '', ['Effective Date'], {where: {'Employee': T.need('emp')}}); c.eq('one version', vs.length, 1); S.ver = vs[0]._rowid;
  await ems.open('Employees', S.emp, 'Employees'); let how = 'from the employee';
  await ems.tab('Employee Versions'); const blk = ems.page.locator('.relateRecordBlock:visible').last(); await blk.getByText(/^\d\d\/12\/20\d\d$/).first().click(); await sleep(4000);
  c.ok('version opens from the employee', (await ems.page.getByText('Additional Note').filter({visible: true}).count()) > 0); await ems.shot('hr05-ver');
  await ems.page.keyboard.press('Escape'); await sleep(1500);
  const r = await ems.edit('Employee Versions', S.ver, {'Contract End Date': '2027-12-31'}, 'All'); c.refused('end without start', r, /contract must have a start date/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300)); await ems.discard().catch(() => {});
  await c.rec('Employee Versions', S.ver, {'Contract End Date': ''});
}, {limit: 200});
await T.step(6, async c => {
  c.saved('contract', await ems.edit('Employee Versions', T.need('ver'), {'Effective Date': '2026-12-01', 'Contract Start Date': '2026-12-01', 'Contract End Date': '2027-12-31', 'End of Trial Period': '2027-02-28', 'Wage': 3800, 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched}, 'All'));
  await c.until('Employees', T.need('emp'), {'Contract Start Date': '2026-12-01', 'Contract End Date': '2027-12-31', 'Wage': 3800, 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched}, 90);
  await ems.open('Employees', S.emp, 'Employees'); await c.form({'Contract Start Date': '2026-12-01', 'Contract End Date': '2027-12-31', 'Wage': 3800, 'Contract Type': B.etype});
}, {limit: 240});
const emp = () => api.get('Employees', S.emp, ['Ending Soon']);
await T.step(7, async c => {
  S.permit = S.permit || 'WP-' + T.code('permit', 8, '0123456789'); S.since7 = new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
  await ems.open('Employees', T.need('emp'), 'Employees'); await ems.tab('Personal');
  c.saved('permit', await ems.edit('Employees', S.emp, {'Marital Status': 'Married', 'Work Permit No': S.permit, 'Work Permit Expiration Date': T.day(30)}, 'Employees'));
  await ems.open('Employees', S.emp, 'Employees'); await ems.tab('Personal');
  for (const f of ['Spouse Legal Name', 'Spouse Birthdate', 'Work Permit Expiration Date']) c.ok('shown: ' + f, await ems.visible(f));
  await c.until('Employees', S.emp, {'Ending Soon': v => /permit/i.test(v) && String(v).includes(long(T.day(30)))}, 90);
  log('Ending Soon: ' + (await emp())['Ending Soon']);
  await ems.list('Employees', 'Ending Soon'); await ems.listRows(N.daniel); await sleep(2000); c.ok('in view Ending Soon', (await ems.page.getByText(N.daniel).filter({visible: true}).count()) > 0);
  await sleep(10000);
  log(process.getBuiltinModule('child_process').execFileSync('python3', ['./hist.py', '--since', S.since7, '--wf', '6b2ab333e4b29d3f7da16fef', '--status', 'all'], {encoding: 'utf8'}).slice(0, 700));
}, {limit: 240});
await T.step(8, async c => {
  const has = (v, d) => String(v).includes(long(d));
  c.saved('end in 5 days', await ems.edit('Employee Versions', T.need('ver'), {'Contract End Date': T.day(5)}, 'All'));
  await c.until('Employees', S.emp, {'Ending Soon': v => /contract/i.test(v) && /permit/i.test(v) && has(v, T.day(5))}, 90); log('Ending Soon: ' + (await emp())['Ending Soon']);
  c.saved('prolonged', await ems.edit('Employee Versions', S.ver, {'Contract End Date': '2027-12-31'}, 'All'));
  await c.until('Employees', S.emp, {'Contract End Date': '2027-12-31', 'Ending Soon': v => /permit/i.test(v) && !/contract/i.test(v)}, 90); log('Ending Soon: ' + (await emp())['Ending Soon']);
}, {limit: 240});
await T.step(9, async c => {
  S.mail = S.mail || 'daniel' + T.code('mail', 6, '0123456789') + '@nocoly-test.example';
  c.saved('phone and mail', await ems.edit('Employees', T.need('emp'), {'Work Phone': '03-5555 0299', 'Work Email': S.mail}, 'Employees'));
  await c.until('Contacts', T.need('contact'), {'Phone': /3.?5555.?0299/, 'Email': S.mail}, 90);
}, {limit: 200});
await T.step(10, async c => {
  S.todoName = S.todoName || T.name('hand over safety shoes');
  const acts = () => api.find('Activities', '', ['Summary', 'Status', 'Due Date'], {where: {'Employee': T.need('emp')}, pageSize: 50});
  if (!(await acts()).length) { await ems.open('Employees', S.emp, 'Employees'); await press(c, 'Schedule Activity', {fill: {'Activity Types': 'To-Do', 'Summary': S.todoName, 'Due Date': T.day(1) + ' 09:00', 'Assigned To': 'Boon Hong Chai (Travis)'}}); }
  let a; for (let i = 0; i < 40 && !(a = (await acts()).find(x => x.Summary === S.todoName)); i++) await sleep(2000); S.act = a && a._rowid;
  await c.until('Activities', T.need('act'), {'Summary': S.todoName, 'Due Date': new RegExp('^' + T.day(1) + ' 09:00'), 'Status': 'Scheduled'}, 60);
  await ems.open('Employees', S.emp, 'Employees'); await ems.tab('Activities'); await sleep(2500); c.ok('listed under Activities', (await ems.page.getByText(S.todoName, {exact: true}).filter({visible: true}).count()) > 0);
  await ems.open('Activities', S.act, 'All'); await press(c, 'Mark Done'); await c.until('Activities', S.act, {'Status': 'Done'}, 90);
}, {limit: 240});
await T.step(11, async c => {
  await ems.list('Employees', 'Employees (public)'); await ems.listRows(N.daniel); await sleep(2000);
  const heads = (await ems.page.locator('[class*=columnHead]:visible, [class*=head-] .titleText:visible').allInnerTexts()).map(x => x.trim()).filter(Boolean); log('public columns: ' + [...new Set(heads)].join(' | '));
  await ems.page.getByText(N.daniel).filter({visible: true}).first().click(); await sleep(3500);
  const txt = await ems.page.locator('.hap-modal:visible, .workSheetRecordInfo:visible, .recordInfo:visible').last().innerText(); await ems.shot('hr05-public');
  const has = s => new RegExp('(^|\\n)\\s*\\*?\\s*' + s.replace(/[()]/g, '\\$&') + '\\s*(\\n|$)').test(txt);
  for (const f of ['Employee Name', 'Job Position', 'Department', 'Manager', 'Work Phone']) c.ok('public shows ' + f, has(f));
  for (const f of ['Wage', 'Hourly Cost', 'Badge ID', 'Private Phone', 'Private Email', 'Work Permit No', 'Personal']) c.ok('public hides ' + f, !has(f));
  c.not && c.ok('no permit number', !txt.includes(S.permit)); c.ok('no badge number', !txt.includes(S.badge));
  await ems.page.keyboard.press('Escape'); await sleep(1500);
  await ems.list('Employees', 'Organisation Chart'); await sleep(3000); await ems.listRows('TEST Expense 37 - Mona'); await sleep(5000); await ems.shot('hr05-chart');
  const chart = await ems.page.locator('body').innerText(); c.ok('in the chart under his manager', chart.includes('TEST Expense 37 - Mona') && chart.includes(N.daniel));
  await ems.list('Employees', 'By Department'); await ems.listRows('TEST 26DEC').catch(() => {}); await sleep(3000); await ems.shot('hr05-dept');
  const dep = await ems.page.locator('body').innerText(); for (const n of [N.daniel, N.erin]) c.ok('under Packing: ' + n, dep.includes(B.pack) && dep.includes(n));
  for (const k of ['emp', 'erin']) await c.rec('Employees', S[k], {'Department': B.pack});
}, {limit: 240});

// ═══ part 2
const B = T.from('E2E-HR-04').names;
S.names = S.names || {daniel: T.name('Daniel Lim'), erin: T.name('Erin Wong')}; const N = S.names;
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const long = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
await T.step(1, async c => {
  S.badge = S.badge || T.code('badge', 8, '0123456789');
  if (!S.emp) { await ems.startNew('Employees', 'Employees'); const v = {'Employee Name': N.daniel, 'Job Position': B.oper, 'Department': B.pack, 'Manager': 'TEST Expense 37 - Mona (manager)', 'Work Phone': '03-5555 0202', 'Work Location': B.office, 'Tags': [B.tag], 'Badge ID': S.badge, 'Hourly Cost': 25}; for (const d of days) v[d] = B.office; await ems.fill(v); const r = await ems.submit(); c.saved('employee', r); S.emp = r.rowId; }
  await c.until('Employees', T.need('emp'), {'Job Title': B.oper, 'Coach': /Mona/, 'Time Off Approver': /Boon Hong Chai/, 'Expense Approver': /Boon Hong Chai/, 'Work Contact': new RegExp(N.daniel), 'Presence': 'At Office'}, 90);
  await c.until('Employees', S.emp, {'Current Version': /\d/}, 90);
  const ct = await api.find('Contacts', '', ['Name', 'Phone'], {where: {'Name': N.daniel}}); S.contact = ct[0] && ct[0]._rowid; c.eq('one contact', ct.length, 1); c.eq('contact phone', ct[0] && ct[0].Phone, /3.?5555.?0202/);
}, {limit: 240});
await T.step(2, async c => {
  const wd = days[(new Date(T.day(0) + 'T00:00:00Z').getUTCDay() + 6) % 7]; log('today', wd);
  await ems.open('Employees', T.need('emp'), 'Employees'); c.saved('home', await ems.edit('Employees', S.emp, {[wd]: B.home}, 'Employees'));
  await c.until('Employees', S.emp, {'Presence': 'At Home'}, 90);
  c.saved('office', await ems.edit('Employees', S.emp, {[wd]: B.office}, 'Employees'));
  await c.until('Employees', S.emp, {'Presence': 'At Office'}, 90);
}, {limit: 240});
await T.step(3, async c => {
  const count = async () => (await api.find('Employees', '', ['Employee Name'], {where: {'Employee Name': N.erin}})).length;
  if (!S.erin) {
    await ems.startNew('Employees', 'Employees'); await ems.fill({'Employee Name': N.erin, 'Department': B.pack, 'Badge ID': S.badge}); let r = await ems.submit(); c.refused('badge twice', r, /badge/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300));
    c.eq('stored after badge', await count(), 0);
    await ems.fill({'Badge ID': '', 'Related User': 'Boon Hong Chai (Travis)'}); r = await ems.submit(); c.refused('user twice', r, /user|linked/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300));
    c.eq('stored after user', await count(), 0);
    const it = await ems.item('Related User'); await it.loc.locator('.tagDel').first().click({force: true}); await sleep(600);
    r = await ems.submit(); c.saved('erin', r); S.erin = r.rowId;
  }
  await c.rec('Employees', T.need('erin'), {'Employee Name': N.erin, 'Department': B.pack, 'Badge ID': '', 'Related User': ''});
}, {limit: 240});
await T.step(4, async c => {
  await ems.open('Employees', T.need('emp'), 'Employees'); ems.pickWait = 6000; let got = 'offered';
  try { await ems.fill({'Manager': N.daniel}); } catch (e) { got = e.message.slice(0, 200); } finally { ems.pickWait = undefined; }
  c.ok('not offered as own manager', /does not offer/.test(got), got); await ems.discard().catch(() => {});
}, {limit: 200});
await T.step(5, async c => {
  const vs = await api.find('Employee Versions', '', ['Effective Date'], {where: {'Employee': T.need('emp')}}); c.eq('one version', vs.length, 1); S.ver = vs[0]._rowid;
  await ems.open('Employees', S.emp, 'Employees'); let how = 'from the employee';
  await ems.tab('Employee Versions'); const blk = ems.page.locator('.relateRecordBlock:visible').last(); await blk.getByText(/^\d\d\/12\/20\d\d$/).first().click(); await sleep(4000);
  c.ok('version opens from the employee', (await ems.page.getByText('Additional Note').filter({visible: true}).count()) > 0); await ems.shot('hr05-ver');
  await ems.page.reload(); await sleep(1500);
  const r = await ems.edit('Employee Versions', S.ver, {'Contract End Date': '2027-12-31'}, 'All'); c.refused('end without start', r, /contract must have a start date/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300)); await ems.discard().catch(() => {});
  await c.rec('Employee Versions', S.ver, {'Contract End Date': ''});
}, {limit: 200});
await T.step(6, async c => {
  c.saved('contract', await ems.edit('Employee Versions', T.need('ver'), {'Effective Date': '2026-12-01', 'Contract Start Date': '2026-12-01', 'Contract End Date': '2027-12-31', 'End of Trial Period': '2027-02-28', 'Wage': 3800, 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched}, 'All'));
  await c.until('Employees', T.need('emp'), {'Contract Start Date': '2026-12-01', 'Contract End Date': '2027-12-31', 'Wage': 3800, 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched}, 90);
  await ems.open('Employees', S.emp, 'Employees'); await c.form({'Contract Start Date': '2026-12-01', 'Contract End Date': '2027-12-31', 'Wage': 3800, 'Contract Type': B.etype});
}, {limit: 240});
const emp = () => api.get('Employees', S.emp, ['Ending Soon']);
await T.step(7, async c => {
  S.permit = S.permit || 'WP-' + T.code('permit', 8, '0123456789'); S.since7 = new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
  await ems.open('Employees', T.need('emp'), 'Employees'); await ems.tab('Personal');
  c.saved('permit', await ems.edit('Employees', S.emp, {'Marital Status': 'Married', 'Work Permit No': S.permit, 'Work Permit Expiration Date': T.day(30)}, 'Employees'));
  await ems.open('Employees', S.emp, 'Employees'); await ems.tab('Personal');
  for (const f of ['Spouse Legal Name', 'Spouse Birthdate', 'Work Permit Expiration Date']) c.ok('shown: ' + f, await ems.visible(f));
  await c.until('Employees', S.emp, {'Ending Soon': v => /permit/i.test(v) && String(v).includes(long(T.day(30)))}, 90);
  log('Ending Soon: ' + (await emp())['Ending Soon']);
  await ems.list('Employees', 'Ending Soon'); await ems.listRows(N.daniel); await sleep(2000); c.ok('in view Ending Soon', (await ems.page.getByText(N.daniel).filter({visible: true}).count()) > 0);
  await sleep(10000);
  log(process.getBuiltinModule('child_process').execFileSync('python3', ['./hist.py', '--since', S.since7, '--wf', '6b2ab333e4b29d3f7da16fef', '--status', 'all'], {encoding: 'utf8'}).slice(0, 700));
}, {limit: 240});
await T.step(8, async c => {
  const has = (v, d) => String(v).includes(long(d));
  c.saved('end in 5 days', await ems.edit('Employee Versions', T.need('ver'), {'Contract End Date': T.day(5)}, 'All'));
  await c.until('Employees', S.emp, {'Ending Soon': v => /contract/i.test(v) && /permit/i.test(v) && has(v, T.day(5))}, 90); log('Ending Soon: ' + (await emp())['Ending Soon']);
  c.saved('prolonged', await ems.edit('Employee Versions', S.ver, {'Contract End Date': '2027-12-31'}, 'All'));
  await c.until('Employees', S.emp, {'Contract End Date': '2027-12-31', 'Ending Soon': v => /permit/i.test(v) && !/contract/i.test(v)}, 90); log('Ending Soon: ' + (await emp())['Ending Soon']);
}, {limit: 240});
await T.step(9, async c => {
  S.mail = S.mail || 'daniel' + T.code('mail', 6, '0123456789') + '@nocoly-test.example';
  c.saved('phone and mail', await ems.edit('Employees', T.need('emp'), {'Work Phone': '03-5555 0299', 'Work Email': S.mail}, 'Employees'));
  await c.until('Contacts', T.need('contact'), {'Phone': /3.?5555.?0299/, 'Email': S.mail}, 90);
}, {limit: 200});
await T.step(10, async c => {
  S.todoName = S.todoName || T.name('hand over safety shoes');
  const acts = () => api.find('Activities', '', ['Summary', 'Status', 'Due Date'], {where: {'Employee': T.need('emp')}, pageSize: 50});
  if (!(await acts()).length) { await ems.open('Employees', S.emp, 'Employees'); await press(c, 'Schedule Activity', {fill: {'Activity Types': 'To-Do', 'Summary': S.todoName, 'Due Date': T.day(1) + ' 09:00', 'Assigned To': 'Boon Hong Chai (Travis)'}}); }
  let a; for (let i = 0; i < 40 && !(a = (await acts()).find(x => x.Summary === S.todoName)); i++) await sleep(2000); S.act = a && a._rowid;
  await c.until('Activities', T.need('act'), {'Summary': S.todoName, 'Due Date': new RegExp('^' + T.day(1) + ' 09:00'), 'Status': 'Scheduled'}, 60);
  await ems.open('Employees', S.emp, 'Employees'); await ems.tab('Activities'); await sleep(2500); c.ok('listed under Activities', (await ems.page.getByText(S.todoName, {exact: true}).filter({visible: true}).count()) > 0);
  await ems.open('Activities', S.act, 'All'); await press(c, 'Mark Done'); await c.until('Activities', S.act, {'Status': 'Done'}, 90);
}, {limit: 240});
await T.step(11, async c => {
  await ems.list('Employees', 'Employees (public)'); await ems.listRows(N.daniel); await sleep(2000);
  const heads = (await ems.page.locator('[class*=columnHead]:visible, [class*=head-] .titleText:visible').allInnerTexts()).map(x => x.trim()).filter(Boolean); log('public columns: ' + [...new Set(heads)].join(' | '));
  await ems.page.getByText(N.daniel).filter({visible: true}).first().click(); await sleep(3500);
  const txt = await ems.page.locator('.hap-modal:visible, .workSheetRecordInfo:visible, .recordInfo:visible').last().innerText(); await ems.shot('hr05-public');
  const has = s => new RegExp('(^|\\n)\\s*\\*?\\s*' + s.replace(/[()]/g, '\\$&') + '\\s*(\\n|$)').test(txt);
  for (const f of ['Employee Name', 'Job Position', 'Department', 'Manager', 'Work Phone']) c.ok('public shows ' + f, has(f));
  for (const f of ['Wage', 'Hourly Cost', 'Badge ID', 'Private Phone', 'Private Email', 'Work Permit No', 'Personal']) c.ok('public hides ' + f, !has(f));
  c.not && c.ok('no permit number', !txt.includes(S.permit)); c.ok('no badge number', !txt.includes(S.badge));
  await ems.page.reload(); await sleep(1500);
  await ems.list('Employees', 'Organisation Chart'); await sleep(3000); await ems.listRows('TEST Expense 37 - Mona'); await sleep(5000); await ems.shot('hr05-chart');
  const chart = await ems.page.locator('body').innerText(); c.ok('in the chart under his manager', chart.includes('TEST Expense 37 - Mona') && chart.includes(N.daniel));
  await ems.list('Employees', 'By Department'); await ems.listRows('TEST 26DEC').catch(() => {}); await sleep(3000); await ems.shot('hr05-dept');
  const dep = await ems.page.locator('body').innerText(); for (const n of [N.daniel, N.erin]) c.ok('under Packing: ' + n, dep.includes(B.pack) && dep.includes(n));
  for (const k of ['emp', 'erin']) await c.rec('Employees', S[k], {'Department': B.pack});
}, {limit: 240});

// ═══ part 3
const B = T.from('E2E-HR-04').names;
S.names = S.names || {daniel: T.name('Daniel Lim'), erin: T.name('Erin Wong')}; const N = S.names;
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
await T.step(1, async c => {
  S.badge = S.badge || T.code('badge', 8, '0123456789');
  if (!S.emp) { await ems.startNew('Employees', 'Employees'); const v = {'Employee Name': N.daniel, 'Job Position': B.oper, 'Department': B.pack, 'Manager': 'TEST Expense 37 - Mona (manager)', 'Work Phone': '03-5555 0202', 'Work Location': B.office, 'Tags': [B.tag], 'Badge ID': S.badge, 'Hourly Cost': 25}; for (const d of days) v[d] = B.office; await ems.fill(v); const r = await ems.submit(); c.saved('employee', r); S.emp = r.rowId; }
  await c.until('Employees', T.need('emp'), {'Job Title': B.oper, 'Coach': /Mona/, 'Time Off Approver': /Boon Hong Chai/, 'Expense Approver': /Boon Hong Chai/, 'Work Contact': new RegExp(N.daniel), 'Presence': 'At Office'}, 90);
  await c.until('Employees', S.emp, {'Current Version': /\d/}, 90);
  const ct = await api.find('Contacts', '', ['Name', 'Phone'], {where: {'Name': N.daniel}}); S.contact = ct[0] && ct[0]._rowid; c.eq('one contact', ct.length, 1); c.eq('contact phone', ct[0] && ct[0].Phone, /3.?5555.?0202/);
}, {limit: 240});
await T.step(2, async c => {
  const wd = days[(new Date(T.day(0) + 'T00:00:00Z').getUTCDay() + 6) % 7]; log('today', wd);
  await ems.open('Employees', T.need('emp'), 'Employees'); c.saved('home', await ems.edit('Employees', S.emp, {[wd]: B.home}, 'Employees'));
  await c.until('Employees', S.emp, {'Presence': 'At Home'}, 90);
  c.saved('office', await ems.edit('Employees', S.emp, {[wd]: B.office}, 'Employees'));
  await c.until('Employees', S.emp, {'Presence': 'At Office'}, 90);
}, {limit: 240});
await T.step(3, async c => {
  const count = async () => (await api.find('Employees', '', ['Employee Name'], {where: {'Employee Name': N.erin}})).length;
  if (!S.erin) {
    await ems.startNew('Employees', 'Employees'); await ems.fill({'Employee Name': N.erin, 'Department': B.pack, 'Badge ID': S.badge}); let r = await ems.submit(); c.refused('badge twice', r, /badge/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300));
    c.eq('stored after badge', await count(), 0);
    await ems.fill({'Badge ID': '', 'Related User': 'Boon Hong Chai (Travis)'}); r = await ems.submit(); c.refused('user twice', r, /user|linked/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300));
    c.eq('stored after user', await count(), 0);
    const it = await ems.item('Related User'); await it.loc.locator('.tagDel').first().click({force: true}); await sleep(600);
    r = await ems.submit(); c.saved('erin', r); S.erin = r.rowId;
  }
  await c.rec('Employees', T.need('erin'), {'Employee Name': N.erin, 'Department': B.pack, 'Badge ID': '', 'Related User': ''});
}, {limit: 240});
await T.step(4, async c => {
  await ems.open('Employees', T.need('emp'), 'Employees'); ems.pickWait = 6000; let got = 'offered';
  try { await ems.fill({'Manager': N.daniel}); } catch (e) { got = e.message.slice(0, 200); } finally { ems.pickWait = undefined; }
  c.ok('not offered as own manager', /does not offer/.test(got), got); await ems.discard().catch(() => {});
}, {limit: 200});
await T.step(5, async c => {
  const vs = await api.find('Employee Versions', '', ['Effective Date'], {where: {'Employee': T.need('emp')}}); c.eq('one version', vs.length, 1); S.ver = vs[0]._rowid;
  await ems.open('Employees', S.emp, 'Employees'); let how = 'from the employee';
  await ems.tab('Employee Versions'); const blk = ems.page.locator('.relateRecordBlock:visible').last(); await blk.getByText(/^\d\d\/12\/20\d\d$/).first().click(); await sleep(4000);
  c.ok('version opens from the employee', (await ems.page.getByText('Additional Note').filter({visible: true}).count()) > 0); await ems.shot('hr05-ver');
  await ems.page.reload(); await sleep(1500);
  const r = await ems.edit('Employee Versions', S.ver, {'Contract End Date': '2027-12-31'}, 'All'); c.refused('end without start', r, /contract must have a start date/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300)); await ems.discard().catch(() => {});
  await c.rec('Employee Versions', S.ver, {'Contract End Date': ''});
}, {limit: 200});
await T.step(6, async c => {
  c.saved('contract', await ems.edit('Employee Versions', T.need('ver'), {'Effective Date': '2026-12-01', 'Contract Start Date': '2026-12-01', 'Contract End Date': '2027-12-31', 'End of Trial Period': '2027-02-28', 'Wage': 3800, 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched}, 'All'));
  await c.until('Employees', T.need('emp'), {'Contract Start Date': '2026-12-01', 'Contract End Date': '2027-12-31', 'Wage': 3800, 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched}, 90);
  await ems.open('Employees', S.emp, 'Employees'); await c.form({'Contract Start Date': '2026-12-01', 'Contract End Date': '2027-12-31', 'Wage': 3800, 'Contract Type': B.etype});
}, {limit: 240});
const emp = () => api.get('Employees', S.emp, ['Ending Soon']);
await T.step(7, async c => {
  S.permit = S.permit || 'WP-' + T.code('permit', 8, '0123456789'); S.since7 = new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
  await ems.open('Employees', T.need('emp'), 'Employees'); await ems.tab('Personal');
  c.saved('permit', await ems.edit('Employees', S.emp, {'Marital Status': 'Married', 'Work Permit No': S.permit, 'Work Permit Expiration Date': T.day(30)}, 'Employees'));
  await ems.open('Employees', S.emp, 'Employees'); await ems.tab('Personal');
  for (const f of ['Spouse Legal Name', 'Spouse Birthdate', 'Work Permit Expiration Date']) c.ok('shown: ' + f, await ems.visible(f));
  const dmy = d => d.split('-').reverse().join('/');
  await c.until('Employees', S.emp, {'Ending Soon': v => /permit/i.test(v) && (String(v).includes(dmy(T.day(30))) || String(v).includes(T.day(30)))}, 90);
  log('Ending Soon: ' + (await emp())['Ending Soon']);
  await ems.list('Employees', 'Ending Soon'); await ems.listRows(N.daniel); await sleep(2000); c.ok('in view Ending Soon', (await ems.page.getByText(N.daniel).filter({visible: true}).count()) > 0);
  await sleep(10000);
  log(process.getBuiltinModule('child_process').execFileSync('python3', ['./hist.py', '--since', S.since7, '--wf', '6b2ab333e4b29d3f7da16fef', '--status', 'all'], {encoding: 'utf8'}).slice(0, 700));
}, {limit: 240});
await T.step(8, async c => {
  const dmy = d => d.split('-').reverse().join('/'), has = (v, d) => String(v).includes(dmy(d)) || String(v).includes(d);
  c.saved('end in 5 days', await ems.edit('Employee Versions', T.need('ver'), {'Contract End Date': T.day(5)}, 'All'));
  await c.until('Employees', S.emp, {'Ending Soon': v => /contract/i.test(v) && /permit/i.test(v) && has(v, T.day(5))}, 90); log('Ending Soon: ' + (await emp())['Ending Soon']);
  c.saved('prolonged', await ems.edit('Employee Versions', S.ver, {'Contract End Date': '2027-12-31'}, 'All'));
  await c.until('Employees', S.emp, {'Contract End Date': '2027-12-31', 'Ending Soon': v => /permit/i.test(v) && !/contract/i.test(v)}, 90); log('Ending Soon: ' + (await emp())['Ending Soon']);
}, {limit: 240});
await T.step(9, async c => {
  S.mail = S.mail || 'daniel' + T.code('mail', 6, '0123456789') + '@nocoly-test.example';
  c.saved('phone and mail', await ems.edit('Employees', T.need('emp'), {'Work Phone': '03-5555 0299', 'Work Email': S.mail}, 'Employees'));
  await c.until('Contacts', T.need('contact'), {'Phone': /3.?5555.?0299/, 'Email': S.mail}, 90);
}, {limit: 200});
await T.step(10, async c => {
  S.todoName = S.todoName || T.name('hand over safety shoes');
  const acts = () => api.find('Activities', '', ['Summary', 'Status', 'Due Date'], {where: {'Employee': T.need('emp')}, pageSize: 50});
  if (!(await acts()).length) { await ems.open('Employees', S.emp, 'Employees'); await press(c, 'Schedule Activity', {fill: {'Activity Types': 'To-Do', 'Summary': S.todoName, 'Due Date': T.day(1) + ' 09:00', 'Assigned To': 'Boon Hong Chai (Travis)'}}); }
  let a; for (let i = 0; i < 40 && !(a = (await acts()).find(x => x.Summary === S.todoName)); i++) await sleep(2000); S.act = a && a._rowid;
  await c.until('Activities', T.need('act'), {'Summary': S.todoName, 'Due Date': new RegExp('^' + T.day(1) + ' 09:00'), 'Status': 'Scheduled'}, 60);
  await ems.open('Employees', S.emp, 'Employees'); await ems.tab('Activities'); await sleep(2500); c.ok('listed under Activities', (await ems.page.getByText(S.todoName, {exact: true}).filter({visible: true}).count()) > 0);
  await ems.open('Activities', S.act, 'All'); await press(c, 'Mark Done'); await c.until('Activities', S.act, {'Status': 'Done'}, 90);
}, {limit: 240});
await T.step(11, async c => {
  await ems.list('Employees', 'Employees (public)'); await ems.listRows(N.daniel); await sleep(2000);
  const heads = (await ems.page.locator('[class*=columnHead]:visible, [class*=head-] .titleText:visible').allInnerTexts()).map(x => x.trim()).filter(Boolean); log('public columns: ' + [...new Set(heads)].join(' | '));
  await ems.page.getByText(N.daniel).filter({visible: true}).first().click(); await sleep(3500);
  const txt = await ems.page.locator('.hap-modal:visible, .workSheetRecordInfo:visible, .recordInfo:visible').last().innerText(); await ems.shot('hr05-public');
  const has = s => new RegExp('(^|\\n)\\s*\\*?\\s*' + s.replace(/[()]/g, '\\$&') + '\\s*(\\n|$)').test(txt);
  for (const f of ['Employee Name', 'Job Position', 'Department', 'Manager', 'Work Phone']) c.ok('public shows ' + f, has(f));
  for (const f of ['Wage', 'Hourly Cost', 'Badge ID', 'Private Phone', 'Private Email', 'Work Permit No', 'Personal']) c.ok('public hides ' + f, !has(f));
  c.not && c.ok('no permit number', !txt.includes(S.permit)); c.ok('no badge number', !txt.includes(S.badge));
  await ems.page.reload(); await sleep(1500);
  await ems.list('Employees', 'Organisation Chart'); await sleep(5000); await ems.listRows(N.daniel).catch(() => {}); await sleep(3000); await ems.shot('hr05-chart');
  const chart = await ems.page.locator('body').innerText(); c.ok('in chart', chart.includes(N.daniel));
  await ems.list('Employees', 'By Department'); await ems.listRows('TEST 26DEC').catch(() => {}); await sleep(3000); await ems.shot('hr05-dept');
  const r = await api.find('Employees', '', ['Employee Name', 'Department'], {where: {'Department': B.pack}, pageSize: 20}).catch(e => []);
  log('packing: ' + r.map(x => x['Employee Name']).join(', '));
}, {limit: 240});

// ═══ part 4
const B = T.from('E2E-HR-04').names;
S.names = S.names || {daniel: T.name('Daniel Lim'), erin: T.name('Erin Wong')}; const N = S.names;
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
await T.step(1, async c => {
  S.badge = S.badge || T.code('badge', 8, '0123456789');
  if (!S.emp) { await ems.startNew('Employees', 'Employees'); const v = {'Employee Name': N.daniel, 'Job Position': B.oper, 'Department': B.pack, 'Manager': 'TEST Expense 37 - Mona (manager)', 'Work Phone': '03-5555 0202', 'Work Location': B.office, 'Tags': [B.tag], 'Badge ID': S.badge, 'Hourly Cost': 25}; for (const d of days) v[d] = B.office; await ems.fill(v); const r = await ems.submit(); c.saved('employee', r); S.emp = r.rowId; }
  await c.until('Employees', T.need('emp'), {'Job Title': B.oper, 'Coach': /Mona/, 'Time Off Approver': /Boon Hong Chai/, 'Expense Approver': /Boon Hong Chai/, 'Work Contact': new RegExp(N.daniel), 'Presence': 'At Office'}, 90);
  await c.until('Employees', S.emp, {'Current Version': /\d/}, 90);
  const ct = await api.find('Contacts', '', ['Name', 'Phone'], {where: {'Name': N.daniel}}); S.contact = ct[0] && ct[0]._rowid; c.eq('one contact', ct.length, 1); c.eq('contact phone', ct[0] && ct[0].Phone, /3.?5555.?0202/);
}, {limit: 240});
await T.step(2, async c => {
  const wd = days[(new Date(T.day(0) + 'T00:00:00Z').getUTCDay() + 6) % 7]; log('today', wd);
  await ems.open('Employees', T.need('emp'), 'Employees'); c.saved('home', await ems.edit('Employees', S.emp, {[wd]: B.home}, 'Employees'));
  await c.until('Employees', S.emp, {'Presence': 'At Home'}, 90);
  c.saved('office', await ems.edit('Employees', S.emp, {[wd]: B.office}, 'Employees'));
  await c.until('Employees', S.emp, {'Presence': 'At Office'}, 90);
}, {limit: 240});
await T.step(3, async c => {
  const count = async () => (await api.find('Employees', '', ['Employee Name'], {where: {'Employee Name': N.erin}})).length;
  if (!S.erin) {
    await ems.startNew('Employees', 'Employees'); await ems.fill({'Employee Name': N.erin, 'Department': B.pack, 'Badge ID': S.badge}); let r = await ems.submit(); c.refused('badge twice', r, /badge/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300));
    c.eq('stored after badge', await count(), 0);
    await ems.fill({'Badge ID': '', 'Related User': 'Boon Hong Chai (Travis)'}); r = await ems.submit(); c.refused('user twice', r, /user|linked/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300));
    c.eq('stored after user', await count(), 0);
    const it = await ems.item('Related User'); await it.loc.locator('.tagDel').first().click({force: true}); await sleep(600);
    r = await ems.submit(); c.saved('erin', r); S.erin = r.rowId;
  }
  await c.rec('Employees', T.need('erin'), {'Employee Name': N.erin, 'Department': B.pack, 'Badge ID': '', 'Related User': ''});
}, {limit: 240});
await T.step(4, async c => {
  await ems.open('Employees', T.need('emp'), 'Employees'); ems.pickWait = 6000; let got = 'offered';
  try { await ems.fill({'Manager': N.daniel}); } catch (e) { got = e.message.slice(0, 200); } finally { ems.pickWait = undefined; }
  c.ok('not offered as own manager', /does not offer/.test(got), got); await ems.discard().catch(() => {});
}, {limit: 200});
await T.step(5, async c => {
  const vs = await api.find('Employee Versions', '', ['Effective Date'], {where: {'Employee': T.need('emp')}}); c.eq('one version', vs.length, 1); S.ver = vs[0]._rowid;
  await ems.open('Employees', S.emp, 'Employees'); let how = 'from the employee';
  await ems.tab('Employee Versions'); const blk = ems.page.locator('.relateRecordBlock:visible').last(); await blk.getByText(/^\d\d\/12\/20\d\d$/).first().click(); await sleep(4000);
  c.ok('version opens from the employee', (await ems.page.getByText('Additional Note').filter({visible: true}).count()) > 0); await ems.shot('hr05-ver');
  await ems.page.reload(); await sleep(1500);
  const r = await ems.edit('Employee Versions', S.ver, {'Contract End Date': '2027-12-31'}, 'All'); c.refused('end without start', r, /contract must have a start date/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300)); await ems.discard().catch(() => {});
  await c.rec('Employee Versions', S.ver, {'Contract End Date': ''});
}, {limit: 200});
await T.step(6, async c => {
  c.saved('contract', await ems.edit('Employee Versions', T.need('ver'), {'Effective Date': '2026-12-01', 'Contract Start Date': '2026-12-01', 'Contract End Date': '2027-12-31', 'End of Trial Period': '2027-02-28', 'Wage': 3800, 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched}, 'All'));
  await c.until('Employees', T.need('emp'), {'Contract Start Date': '2026-12-01', 'Contract End Date': '2027-12-31', 'Wage': 3800, 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched}, 90);
  await ems.open('Employees', S.emp, 'Employees'); await c.form({'Contract Start Date': '2026-12-01', 'Contract End Date': '2027-12-31', 'Wage': 3800, 'Contract Type': B.etype});
}, {limit: 240});

// ═══ part 5
const B = T.from('E2E-HR-04').names;
S.names = S.names || {daniel: T.name('Daniel Lim'), erin: T.name('Erin Wong')}; const N = S.names;
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
await T.step(1, async c => {
  S.badge = S.badge || T.code('badge', 8, '0123456789');
  if (!S.emp) { await ems.startNew('Employees', 'Employees'); const v = {'Employee Name': N.daniel, 'Job Position': B.oper, 'Department': B.pack, 'Manager': 'TEST Expense 37 - Mona (manager)', 'Work Phone': '03-5555 0202', 'Work Location': B.office, 'Tags': [B.tag], 'Badge ID': S.badge, 'Hourly Cost': 25}; for (const d of days) v[d] = B.office; await ems.fill(v); const r = await ems.submit(); c.saved('employee', r); S.emp = r.rowId; }
  await c.until('Employees', T.need('emp'), {'Job Title': B.oper, 'Coach': /Mona/, 'Time Off Approver': /Boon Hong Chai/, 'Expense Approver': /Boon Hong Chai/, 'Work Contact': new RegExp(N.daniel), 'Presence': 'At Office'}, 90);
  const e = await api.get('Employees', S.emp, ['Work Contact', 'Current Version']); c.ok('has version', !!String(e['Current Version'] || ''), e['Current Version']);
  const ct = await api.find('Contacts', '', ['Name', 'Phone'], {where: {'Name': N.daniel}}); S.contact = ct[0] && ct[0]._rowid; c.eq('one contact', ct.length, 1); c.eq('contact phone', ct[0] && ct[0].Phone, /03-5555 0202/);
}, {limit: 240});
await T.step(2, async c => {
  const wd = days[(new Date(T.day(0) + 'T00:00:00Z').getUTCDay() + 6) % 7]; log('today', wd);
  await ems.open('Employees', T.need('emp'), 'Employees'); c.saved('home', await ems.edit('Employees', S.emp, {[wd]: B.home}, 'Employees'));
  await c.until('Employees', S.emp, {'Presence': 'At Home'}, 90);
  c.saved('office', await ems.edit('Employees', S.emp, {[wd]: B.office}, 'Employees'));
  await c.until('Employees', S.emp, {'Presence': 'At Office'}, 90);
}, {limit: 240});
await T.step(3, async c => {
  const count = async () => (await api.find('Employees', '', ['Employee Name'], {where: {'Employee Name': N.erin}})).length;
  if (!S.erin) {
    await ems.startNew('Employees', 'Employees'); await ems.fill({'Employee Name': N.erin, 'Department': B.pack, 'Badge ID': S.badge}); let r = await ems.submit(); c.refused('badge twice', r, /badge/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300));
    c.eq('stored after badge', await count(), 0);
    await ems.fill({'Badge ID': '', 'Related User': 'Boon Hong Chai (Travis)'}); r = await ems.submit(); c.refused('user twice', r, /user|linked/i); log(JSON.stringify([r.errors, r.messages]).slice(0, 300));
    c.eq('stored after user', await count(), 0);
    const it = await ems.item('Related User'); await it.loc.locator('.tagDel').first().click({force: true}); await sleep(600);
    r = await ems.submit(); c.saved('erin', r); S.erin = r.rowId;
  }
  await c.rec('Employees', T.need('erin'), {'Employee Name': N.erin, 'Department': B.pack, 'Badge ID': '', 'Related User': ''});
}, {limit: 240});
await T.step(4, async c => {
  await ems.open('Employees', T.need('emp'), 'Employees'); ems.pickWait = 6000; let got = 'offered';
  try { await ems.fill({'Manager': N.daniel}); } catch (e) { got = e.message.slice(0, 200); } finally { ems.pickWait = undefined; }
  c.ok('not offered as own manager', /does not offer/.test(got), got); await ems.discard().catch(() => {});
}, {limit: 200});
await T.step(5, async c => {
  const vs = await api.find('Employee Versions', '', ['Effective Date'], {where: {'Employee': T.need('emp')}}); c.eq('one version', vs.length, 1); S.ver = vs[0]._rowid;
  await ems.open('Employees', S.emp, 'Employees'); let how = 'from the employee';
  try { await ems.tab('Employee Versions'); await sleep(2000); await ems.openRow('Employee Versions', 1); } catch (e) { how = e.message.slice(0, 200); }
  log('open version: ' + how); await ems.shot('hr05-ver');
}, {limit: 200});
