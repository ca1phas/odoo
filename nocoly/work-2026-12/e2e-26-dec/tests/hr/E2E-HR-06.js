// ═══ part 1
// ═══ part 1
const B = T.from('E2E-HR-04').names;
S.names = S.names || {asm: T.name('Assembly'), lim: T.name('Lim Wei'), grace: T.name('Grace Tan'), harun: T.name('Harun Ali')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const vers = async () => await api.find('Employee Versions', '', ['Effective Date', 'Contract Start Date', 'Contract End Date', 'Wage', 'Contract Type', 'Salary Structure Type', 'Working Hours', 'Active'], {where: {'Employee': T.need('grace')}, pageSize: 20});
const newVersion = async v => { await ems.startNew('Employee Versions', 'All'); await ems.fill({'Employee': N.grace, ...v}); return await ems.submit(); };
const terms = {'Contract Start Date': '2026-12-01', 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched};
const byDay = async d => { let l; for (let i = 0; i < 20; i++) { l = (await vers()).filter(v => String(v['Effective Date']).startsWith(d)); if (l.length) break; await sleep(2000); } return l[0]?._rowid; };
await T.step(1, async c => {
  if (!S.asm) { const r = await ems.create('Departments', {'Department Name': N.asm, 'Parent Department': B.ops}, 'Departments'); c.saved('department', r); S.asm = r.rowId; }
  for (const [k, v] of [['lim', {'Department': B.ops}], ['grace', {'Job Position': B.oper, 'Department': N.asm}], ['harun', {'Department': N.asm}]]) if (!S[k]) { const r = await ems.create('Employees', {'Employee Name': N[k], ...v}, 'Employees'); c.saved(k, r); S[k] = r.rowId; }
  await c.until('Employees', T.need('grace'), {'Current Version': /\d/}, 90);
  S.v1 = S.v1 || (await vers())[0]?._rowid;
  c.saved('first version', await ems.edit('Employee Versions', T.need('v1'), {'Effective Date': '2026-12-01', ...terms, 'Wage': 4000}, 'All'));
  await c.until('Employees', S.grace, {'Current Version': '2026-12-01', 'Wage': 4000, 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched}, 90);
  await c.until('Departments', T.need('asm'), {'Total Employee': 2}, 90);
}, {limit: 280});
await T.step(2, async c => {
  c.saw('the flow adds versions under the employee; that table has no New button, and 32-employees.md › Differences from Odoo says a version is made from the Employee Versions table (menu System Tables)');
  if (!S.v2) { c.saved('raise', await newVersion({'Effective Date': '2026-12-15', 'Wage': 4300})); S.v2 = await byDay('2026-12-15'); }
  await c.until('Employee Versions', T.need('v2'), {...terms, 'Wage': 4300}, 90);
  await c.until('Employees', S.grace, {'Current Version': '2026-12-15', 'Wage': 4300, ...terms}, 90);
}, {limit: 240});
await T.step(3, async c => {
  if (!S.v3) { c.saved('planned raise', await newVersion({'Effective Date': '2027-03-01', 'Wage': 4500})); S.v3 = await byDay('2027-03-01'); }
  await c.until('Employee Versions', T.need('v3'), {...terms, 'Wage': 4500}, 90); await sleep(15000);
  await c.rec('Employees', S.grace, {'Current Version': '2026-12-15', 'Wage': 4300});
}, {limit: 240});
await T.step(4, async c => {
  const r = await newVersion({'Effective Date': '2026-12-15'}); log(JSON.stringify([r.errors, r.messages]).slice(0, 300)); c.refused('same date twice', r, /multiple active versions sharing the same effective date/i); await ems.cancelNew();
  await sleep(8000); c.eq('versions', (await vers()).length, 3);
}, {limit: 200});
await T.step(5, async c => {
  const r = await newVersion({'Effective Date': '2027-06-01', 'Contract Start Date': '2027-06-01', 'Wage': 4800}); log(JSON.stringify([r.errors, r.messages]).slice(0, 300)); c.refused('overlapping contract', r, /already has a contract running/i); await ems.cancelNew();
  await sleep(8000); c.eq('versions', (await vers()).length, 3);
}, {limit: 200});
await T.step(6, async c => {
  c.saved('end of the running contract', await ems.edit('Employee Versions', T.need('v2'), {'Contract End Date': '2027-05-31'}, 'All'));
  for (const k of ['v1', 'v2', 'v3']) await c.until('Employee Versions', T.need(k), {'Contract End Date': '2027-05-31'}, 90);
  if (!S.v4) { c.saved('next contract', await newVersion({'Effective Date': '2027-06-01', 'Contract Start Date': '2027-06-01', 'Wage': 4800})); S.v4 = await byDay('2027-06-01'); }
  await c.until('Employee Versions', T.need('v4'), {'Wage': 4800, 'Contract Start Date': '2027-06-01'}, 60); await sleep(15000);
  await c.rec('Employees', S.grace, {'Current Version': '2026-12-15', 'Wage': 4300, 'Contract End Date': '2027-05-31'});
  await c.rec('Employee Versions', S.v1, {'Contract End Date': '2027-05-31'});
}, {limit: 280});
await T.step(7, async c => {
  c.saved('untick', await ems.edit('Employee Versions', T.need('v2'), {'Active': 'off'}, 'All'));
  await c.until('Employees', T.need('grace'), {'Current Version': '2026-12-01', 'Wage': 4000}, 90);
  c.saved('tick', await ems.edit('Employee Versions', S.v2, {'Active': 'on'}, 'All'));
  await c.until('Employees', S.grace, {'Current Version': '2026-12-15', 'Wage': 4300}, 90);
}, {limit: 240});
await T.step(8, async c => {
  const count = async id => num((await api.get('Job Positions', id, ['Current Number of Employees']))['Current Number of Employees']);
  if (S.n0 === undefined) { const a = await count(T.from('E2E-HR-04').oper), b = await count(T.from('E2E-HR-04').lead); S.n0 = [a, b]; }
  log('before', S.n0.join(' / '));
  c.saved('promotion', await ems.edit('Employees', T.need('grace'), {'Job Position': B.lead}, 'Employees'));
  await c.until('Employees', S.grace, {'Job Title': B.lead}, 90);
  await c.until('Job Positions', T.from('E2E-HR-04').oper, {'Current Number of Employees': S.n0[0] - 1}, 90);
  await c.until('Job Positions', T.from('E2E-HR-04').lead, {'Current Number of Employees': S.n0[1] + 1}, 90);
}, {limit: 280});
await T.step(9, async c => {
  c.saved('manager Lim', await ems.edit('Departments', T.need('asm'), {'Manager': N.lim}, 'All'));
  for (const k of ['grace', 'harun']) await c.until('Employees', T.need(k), {'Manager': N.lim, 'Coach': N.lim}, 90);
}, {limit: 240});
await T.step(10, async c => {
  c.saved('manager Grace', await ems.edit('Departments', T.need('asm'), {'Manager': N.grace}, 'All'));
  await c.until('Employees', T.need('harun'), {'Manager': N.grace, 'Coach': N.grace}, 90); await sleep(8000);
  await c.rec('Employees', S.grace, {'Manager': N.lim, 'Coach': N.lim});
  await ems.list('Employees', 'Organisation Chart'); await sleep(3000); await ems.listRows(N.lim); await sleep(5000); await ems.page.getByText(/^Expa/).last().click(); await sleep(800); await ems.page.getByText('Level 3', {exact: true}).last().click(); await sleep(5000); await ems.shot('hr06-chart');
  const chart = await ems.page.locator('body').innerText(); const at = [N.lim, N.grace, N.harun].map(n => chart.indexOf(n)); c.ok('chart shows Lim, Grace, Harun', at.every(i => i >= 0) && at[0] < at[1] && at[1] < at[2], at.join(','));
}, {limit: 240});

// ═══ part 2
const B = T.from('E2E-HR-04').names;
S.names = S.names || {asm: T.name('Assembly'), lim: T.name('Lim Wei'), grace: T.name('Grace Tan'), harun: T.name('Harun Ali')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const vers = async () => await api.find('Employee Versions', '', ['Effective Date', 'Contract Start Date', 'Contract End Date', 'Wage', 'Contract Type', 'Salary Structure Type', 'Working Hours', 'Active'], {where: {'Employee': T.need('grace')}, pageSize: 20});
const newVersion = async v => { await ems.startNew('Employee Versions', 'All'); await ems.fill({'Employee': N.grace, ...v}); return await ems.submit(); };
const terms = {'Contract Start Date': '2026-12-01', 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched};
const byDay = async d => { let l; for (let i = 0; i < 20; i++) { l = (await vers()).filter(v => String(v['Effective Date']).startsWith(d)); if (l.length) break; await sleep(2000); } return l[0]?._rowid; };
await T.step(1, async c => {
  if (!S.asm) { const r = await ems.create('Departments', {'Department Name': N.asm, 'Parent Department': B.ops}, 'Departments'); c.saved('department', r); S.asm = r.rowId; }
  for (const [k, v] of [['lim', {'Department': B.ops}], ['grace', {'Job Position': B.oper, 'Department': N.asm}], ['harun', {'Department': N.asm}]]) if (!S[k]) { const r = await ems.create('Employees', {'Employee Name': N[k], ...v}, 'Employees'); c.saved(k, r); S[k] = r.rowId; }
  await c.until('Employees', T.need('grace'), {'Current Version': /\d/}, 90);
  S.v1 = S.v1 || (await vers())[0]?._rowid;
  c.saved('first version', await ems.edit('Employee Versions', T.need('v1'), {'Effective Date': '2026-12-01', ...terms, 'Wage': 4000}, 'All'));
  await c.until('Employees', S.grace, {'Current Version': '2026-12-01', 'Wage': 4000, 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched}, 90);
  await c.until('Departments', T.need('asm'), {'Total Employee': 2}, 90);
}, {limit: 280});
await T.step(2, async c => {
  c.saw('the flow adds versions under the employee; that table has no New button, and 32-employees.md › Differences from Odoo says a version is made from the Employee Versions table (menu System Tables)');
  if (!S.v2) { c.saved('raise', await newVersion({'Effective Date': '2026-12-15', 'Wage': 4300})); S.v2 = await byDay('2026-12-15'); }
  await c.until('Employee Versions', T.need('v2'), {...terms, 'Wage': 4300}, 90);
  await c.until('Employees', S.grace, {'Current Version': '2026-12-15', 'Wage': 4300, ...terms}, 90);
}, {limit: 240});
await T.step(3, async c => {
  if (!S.v3) { c.saved('planned raise', await newVersion({'Effective Date': '2027-03-01', 'Wage': 4500})); S.v3 = await byDay('2027-03-01'); }
  await c.until('Employee Versions', T.need('v3'), {...terms, 'Wage': 4500}, 90); await sleep(15000);
  await c.rec('Employees', S.grace, {'Current Version': '2026-12-15', 'Wage': 4300});
}, {limit: 240});
await T.step(4, async c => {
  const r = await newVersion({'Effective Date': '2026-12-15'}); log(JSON.stringify([r.errors, r.messages]).slice(0, 300)); c.refused('same date twice', r, /multiple active versions sharing the same effective date/i); await ems.cancelNew();
  await sleep(8000); c.eq('versions', (await vers()).length, 3);
}, {limit: 200});
await T.step(5, async c => {
  const r = await newVersion({'Effective Date': '2027-06-01', 'Contract Start Date': '2027-06-01', 'Wage': 4800}); log(JSON.stringify([r.errors, r.messages]).slice(0, 300)); c.refused('overlapping contract', r, /already has a contract running/i); await ems.cancelNew();
  await sleep(8000); c.eq('versions', (await vers()).length, 3);
}, {limit: 200});
await T.step(6, async c => {
  c.saved('end of the running contract', await ems.edit('Employee Versions', T.need('v2'), {'Contract End Date': '2027-05-31'}, 'All'));
  for (const k of ['v1', 'v2', 'v3']) await c.until('Employee Versions', T.need(k), {'Contract End Date': '2027-05-31'}, 90);
  if (!S.v4) { c.saved('next contract', await newVersion({'Effective Date': '2027-06-01', 'Contract Start Date': '2027-06-01', 'Wage': 4800})); S.v4 = await byDay('2027-06-01'); }
  await c.until('Employee Versions', T.need('v4'), {'Wage': 4800, 'Contract Start Date': '2027-06-01'}, 60); await sleep(15000);
  await c.rec('Employees', S.grace, {'Current Version': '2026-12-15', 'Wage': 4300, 'Contract End Date': '2027-05-31'});
  await c.rec('Employee Versions', S.v1, {'Contract End Date': '2027-05-31'});
}, {limit: 280});
await T.step(7, async c => {
  c.saved('untick', await ems.edit('Employee Versions', T.need('v2'), {'Active': 'off'}, 'All'));
  await c.until('Employees', T.need('grace'), {'Current Version': '2026-12-01', 'Wage': 4000}, 90);
  c.saved('tick', await ems.edit('Employee Versions', S.v2, {'Active': 'on'}, 'All'));
  await c.until('Employees', S.grace, {'Current Version': '2026-12-15', 'Wage': 4300}, 90);
}, {limit: 240});
await T.step(8, async c => {
  const count = async id => num((await api.get('Job Positions', id, ['Current Number of Employees']))['Current Number of Employees']);
  if (S.n0 === undefined) { const a = await count(T.from('E2E-HR-04').oper), b = await count(T.from('E2E-HR-04').lead); S.n0 = [a, b]; }
  log('before', S.n0.join(' / '));
  c.saved('promotion', await ems.edit('Employees', T.need('grace'), {'Job Position': B.lead}, 'Employees'));
  await c.until('Employees', S.grace, {'Job Title': B.lead}, 90);
  await c.until('Job Positions', T.from('E2E-HR-04').oper, {'Current Number of Employees': S.n0[0] - 1}, 90);
  await c.until('Job Positions', T.from('E2E-HR-04').lead, {'Current Number of Employees': S.n0[1] + 1}, 90);
}, {limit: 280});
await T.step(9, async c => {
  c.saved('manager Lim', await ems.edit('Departments', T.need('asm'), {'Manager': N.lim}, 'All'));
  for (const k of ['grace', 'harun']) await c.until('Employees', T.need(k), {'Manager': N.lim, 'Coach': N.lim}, 90);
}, {limit: 240});
await T.step(10, async c => {
  c.saved('manager Grace', await ems.edit('Departments', T.need('asm'), {'Manager': N.grace}, 'All'));
  await c.until('Employees', T.need('harun'), {'Manager': N.grace, 'Coach': N.grace}, 90); await sleep(8000);
  await c.rec('Employees', S.grace, {'Manager': N.lim, 'Coach': N.lim});
  await ems.list('Employees', 'Organisation Chart'); await sleep(3000); await ems.listRows(N.lim); await sleep(5000); await ems.shot('hr06-chart');
  const chart = await ems.page.locator('body').innerText(); const at = [N.lim, N.grace, N.harun].map(n => chart.indexOf(n)); c.ok('chart shows Lim, Grace, Harun', at.every(i => i >= 0) && at[0] < at[1] && at[1] < at[2], at.join(','));
}, {limit: 240});

// ═══ part 3
const B = T.from('E2E-HR-04').names;
S.names = S.names || {asm: T.name('Assembly'), lim: T.name('Lim Wei'), grace: T.name('Grace Tan'), harun: T.name('Harun Ali')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const vers = async () => await api.find('Employee Versions', '', ['Effective Date', 'Contract Start Date', 'Contract End Date', 'Wage', 'Contract Type', 'Salary Structure Type', 'Working Hours', 'Active'], {where: {'Employee': T.need('grace')}, pageSize: 20});
const shut = async () => { await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(800); await ems.page.keyboard.press('Escape').catch(() => {}); await sleep(800); };
const newVersion = async v => { await ems.open('Employees', T.need('grace'), 'Employees'); await ems.tab('Employee Versions'); await sleep(1500); return await ems.addRow('Employee Versions', v); };
const terms = {'Contract Start Date': '2026-12-01', 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched};
const byDay = async d => { let l; for (let i = 0; i < 20; i++) { l = (await vers()).filter(v => String(v['Effective Date']).startsWith(d)); if (l.length) break; await sleep(2000); } return l[0]?._rowid; };
await T.step(1, async c => {
  if (!S.asm) { const r = await ems.create('Departments', {'Department Name': N.asm, 'Parent Department': B.ops}, 'Departments'); c.saved('department', r); S.asm = r.rowId; }
  for (const [k, v] of [['lim', {'Department': B.ops}], ['grace', {'Job Position': B.oper, 'Department': N.asm}], ['harun', {'Department': N.asm}]]) if (!S[k]) { const r = await ems.create('Employees', {'Employee Name': N[k], ...v}, 'Employees'); c.saved(k, r); S[k] = r.rowId; }
  await c.until('Employees', T.need('grace'), {'Current Version': /\d/}, 90);
  S.v1 = S.v1 || (await vers())[0]?._rowid;
  c.saved('first version', await ems.edit('Employee Versions', T.need('v1'), {'Effective Date': '2026-12-01', ...terms, 'Wage': 4000}, 'All'));
  await c.until('Employees', S.grace, {'Current Version': '2026-12-01', 'Wage': 4000, 'Contract Type': B.etype, 'Salary Structure Type': B.stype, 'Working Hours': B.sched}, 90);
  await c.until('Departments', T.need('asm'), {'Total Employee': 2}, 90);
}, {limit: 280});
await T.step(2, async c => {
  if (!S.v2) { c.saved('raise', await newVersion({'Effective Date': '2026-12-15', 'Wage': 4300})); S.v2 = await byDay('2026-12-15'); }
  await c.until('Employee Versions', T.need('v2'), {...terms, 'Wage': 4300}, 90);
  await c.until('Employees', S.grace, {'Current Version': '2026-12-15', 'Wage': 4300, ...terms}, 90);
}, {limit: 240});
await T.step(3, async c => {
  if (!S.v3) { c.saved('planned raise', await newVersion({'Effective Date': '2027-03-01', 'Wage': 4500})); S.v3 = await byDay('2027-03-01'); }
  await c.until('Employee Versions', T.need('v3'), {...terms, 'Wage': 4500}, 90); await sleep(15000);
  await c.rec('Employees', S.grace, {'Current Version': '2026-12-15', 'Wage': 4300});
}, {limit: 240});
await T.step(4, async c => {
  const r = await newVersion({'Effective Date': '2026-12-15'}); log(JSON.stringify([r.errors, r.messages]).slice(0, 300)); c.refused('same date twice', r, /multiple active versions sharing the same effective date/i); await shut();
  await sleep(8000); c.eq('versions', (await vers()).length, 3);
}, {limit: 200});
await T.step(5, async c => {
  const r = await newVersion({'Effective Date': '2027-06-01', 'Contract Start Date': '2027-06-01', 'Wage': 4800}); log(JSON.stringify([r.errors, r.messages]).slice(0, 300)); c.refused('overlapping contract', r, /already has a contract running/i); await shut();
  await sleep(8000); c.eq('versions', (await vers()).length, 3);
}, {limit: 200});
