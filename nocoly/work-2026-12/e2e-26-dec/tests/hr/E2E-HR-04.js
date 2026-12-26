// ═══ part 1
S.names = S.names || {sched: T.name('44 hours a week'), etype: T.name('Fixed term'), stype: T.name('Monthly staff'), tag: T.name('Field staff'), office: T.name('Shah Alam office'), home: T.name('Home desk'), reason: T.name('moved away'), jtag: T.name('site work'), degree: T.name('Skills Certificate'), board: T.name('job board'), ops: T.name('Operations'), pack: T.name('Packing'), oper: T.name('Machine Operator'), lead: T.name('Team Leader')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const make = async (c, key, ws, vals, view) => { if (!S[key]) { const r = await ems.create(ws, vals, view); c.saved(key, r); S[key] = r.rowId; } };
await T.step(1, async c => {
  if (!S.sched) { await ems.startNew('Working Schedules', 'Working Schedules'); await ems.fill({'Name': N.sched});
    for (const d of ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']) await ems.addRow('Working Hours', {'Day of Week': d, 'Hours': d === 'Saturday' ? 4 : 8, 'Work from': '09:00', 'Work to': d === 'Saturday' ? '13:00' : '17:00'});
    const r = await ems.submit(); c.saved('schedule', r); S.sched = r.rowId; }
  await c.until('Working Schedules', T.need('sched'), {'Hours per Week': 44, 'Days per Week': 6, 'Average Hour per Day': 7.33}, 90);
  await c.lines('Working Schedules', S.sched, 'Working Hours', [{'Day of Week': 'Monday', 'Hours': 8}, {'Day of Week': 'Tuesday', 'Hours': 8}, {'Day of Week': 'Wednesday', 'Hours': 8}, {'Day of Week': 'Thursday', 'Hours': 8}, {'Day of Week': 'Friday', 'Hours': 8}, {'Day of Week': 'Saturday', 'Hours': 4}], {secs: 30});
}, {limit: 280});
await T.step(2, async c => {
  for (const h of [25, 0]) {
    await ems.open('Working Schedules', T.need('sched'), 'Working Schedules');
    let r; try { r = await ems.addRow('Working Hours', {'Day of Week': 'Sunday', 'Hours': h}); if (!(r && (r.errors?.length || r.messages?.length || r.ok === false))) r = await ems.save(); } catch (e) { r = {errors: [e.message], messages: []}; }
    const seen = [...(r.errors || []), ...(r.messages || []), r.window || '', ...(await ems.formErrors().catch(() => [])), ...(await ems.msgs().catch(() => []))].join(' | ');
    await ems.shot('hr4-hours' + h); c.ok('refused with ' + h + ' hours', /The attendance should have a duration between 0 and 24 hours/.test(seen), seen.slice(0, 250));
    await ems.discard().catch(() => {});
  }
  await sleep(5000); await c.rec('Working Schedules', S.sched, {'Hours per Week': 44});
  c.eq('lines', (await api.related('Working Schedules', S.sched, 'Working Hours', ['Hours'])).length, 6);
}, {limit: 280});
await T.step(3, async c => {
  await make(c, 'etype', 'Employment Types', {'Employment Type': N.etype}, 'All');
  await make(c, 'stype', 'Salary Structure Types', {'Salary Structure Type': N.stype, 'Working Hours': N.sched}, 'All');
  await make(c, 'tag', 'Employee Tags', {'Tag Name': N.tag}, 'All');
  await make(c, 'office', 'Work Locations', {'Work Location': N.office, 'Cover Image': 'Office', 'Work Address': 'NOCOLY SDN. BHD.', 'Company': 'NOCOLY SDN. BHD.'}, 'All');
  await make(c, 'home', 'Work Locations', {'Work Location': N.home, 'Cover Image': 'Home', 'Work Address': 'NOCOLY SDN. BHD.', 'Company': 'NOCOLY SDN. BHD.'}, 'All');
  await make(c, 'reason', 'Departure Reasons', {'Reason': N.reason}, 'All');
  await make(c, 'jtag', 'Job Tags', {'Tag Name': N.jtag}, 'Job Tags');
  await make(c, 'degree', 'Degrees', {'Degree Name': N.degree}, 'All');
  for (const k of ['office', 'home']) await c.rec('Work Locations', T.need(k), {'Active': v => /^(1|true|on|yes|checked)$/i.test(String(v))});
  for (const [ws, view, k] of [['Employment Types', 'All', 'etype'], ['Salary Structure Types', 'All', 'stype'], ['Employee Tags', 'All', 'tag'], ['Work Locations', 'All', 'office'], ['Work Locations', 'All', 'home'], ['Departure Reasons', 'All', 'reason'], ['Job Tags', 'Job Tags', 'jtag'], ['Degrees', 'All', 'degree']]) c.eq(k + ' listed', (await found(ws, view, N[k])).length, 1);
}, {limit: 290});
await T.step(4, async c => {
  await ems.startNew('Employee Tags', 'All'); await ems.fill({'Tag Name': N.tag}); const r = await ems.submit(); c.refused('second tag of the same name', r, /exist|unique|already|repeat|duplicate/i); await ems.cancelNew();
  c.eq('in the list', (await found('Employee Tags', 'All', N.tag)).length, 1);
}, {limit: 200});

// ═══ part 2
S.names = S.names || {sched: T.name('44 hours a week'), etype: T.name('Fixed term'), stype: T.name('Monthly staff'), tag: T.name('Field staff'), office: T.name('Shah Alam office'), home: T.name('Home desk'), reason: T.name('moved away'), jtag: T.name('site work'), degree: T.name('Skills Certificate'), board: T.name('job board'), ops: T.name('Operations'), pack: T.name('Packing'), oper: T.name('Machine Operator'), lead: T.name('Team Leader')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const make = async (c, key, ws, vals, view) => { if (!S[key]) { const r = await ems.create(ws, vals, view); c.saved(key, r); S[key] = r.rowId; } };
const L_ = () => process.mainModule.require(process.getBuiltinModule('path').join(L.ROOT, 'lib/till.js'))(ems, api, L);
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
await T.step(5, async c => {
  if (!S.board) { await ems.startNew('Job Boards', 'All'); await ems.fill({'Name': N.board}); const r = await ems.submit(); c.refused('without the address', r, /Email/i);
    await ems.fill({'Email': 'jobs.' + T.code('board', 6, '0123456789') + '@jobboard.example'}); const r2 = await ems.submit(); c.saved('job board', r2); S.board = r2.rowId; }
  await c.rec('Job Boards', T.need('board'), {'Email': /\.example$/});
  c.eq('listed', (await found('Job Boards', 'All', N.board)).length, 1);
}, {limit: 200});
await T.step(6, async c => {
  await make(c, 'ops', 'Departments', {'Department Name': N.ops}, 'Departments');
  await make(c, 'pack', 'Departments', {'Department Name': N.pack, 'Parent Department': N.ops}, 'Departments');
  await c.until('Departments', T.need('ops'), {'Complete Name': N.ops}, 90);
  await c.until('Departments', T.need('pack'), {'Complete Name': N.ops + ' / ' + N.pack}, 90);
  await ems.list('Departments', 'Department Chart'); await sleep(5000);
  const box = async n => { const l = ems.page.getByText(n, {exact: true}).filter({visible: true}).first(); if (!(await l.count())) return null; return await l.boundingBox(); };
  let a = await box(N.ops), b = await box(N.pack); await ems.shot('hr4-chart');
  c.ok('both in Department Chart', !!a && !!b, JSON.stringify([a, b])); c.ok('Packing stands under Operations', !!a && !!b && b.y > a.y, JSON.stringify([a && a.y, b && b.y]));
}, {limit: 280});
await T.step(7, async c => {
  await ems.open('Departments', T.need('ops'), 'Departments'); const Till = L_();
  const all = await Till.offers('Parent Department', ''), one = await Till.offers('Parent Department', N.ops), two = await Till.offers('Parent Department', N.pack), ctl = await Till.offers('Parent Department', T.from('E2E-HR-02').names.dept);
  c.ok('the picker works (another department is offered)', ctl.length > 0, JSON.stringify(ctl));
  c.ok('itself not offered', !one.some(x => x.includes(N.ops)) && !all.some(x => x.includes(N.ops)), JSON.stringify(one)); c.ok('its child not offered', !two.some(x => x.includes(N.pack)) && !all.some(x => x.includes(N.pack)), JSON.stringify(two));
  await ems.list('Departments', 'Department Chart'); await sleep(5000);
  for (const n of [N.ops, N.pack]) c.ok('still in the chart: ' + n, (await ems.page.getByText(n, {exact: false}).filter({visible: true}).count()) > 0);
}, {limit: 280});
await T.step(8, async c => {
  if (!S.oper) { await ems.startNew('Job Positions', 'Job Positions'); await ems.fill({'Job Position': N.oper, 'Department': N.pack, 'Employment Type': N.etype, 'Target': 2, 'Scheduled Pay': 'Month', 'Expected Degree': N.degree, 'Tags': [N.jtag], 'Minimum Salary': 4500, 'Maximum Salary': 3000});
    const r = await ems.submit(); c.refused('maximum below minimum', r, /The maximum salary cannot be below the minimum salary/);
    await ems.fill({'Minimum Salary': 3000, 'Maximum Salary': 4500}); const r2 = await ems.submit(); c.saved('operator', r2); S.oper = r2.rowId; }
  await c.until('Job Positions', T.need('oper'), {'Current Number of Employees': 0, 'Total Forecasted Employees': 2, 'Minimum Salary': 3000, 'Maximum Salary': 4500, 'Department': new RegExp(N.pack)}, 90);
}, {limit: 240});
await T.step(9, async c => {
  await make(c, 'lead', 'Job Positions', {'Job Position': N.lead, 'Department': N.pack, 'Target': 1, 'Scheduled Pay': 'Month'}, 'Job Positions');
  if (!S.lead2) { await sleep(8000); await ems.startNew('Job Positions', 'Job Positions'); await ems.fill({'Job Position': N.lead, 'Department': N.pack, 'Target': 1, 'Scheduled Pay': 'Month'}); const r = await ems.submit(); c.refused('same name, same department', r, /exist|unique|already|duplicate/i);
    await ems.fill({'Department': N.ops}); const r2 = await ems.submit(); c.saved('same name, other department', r2); S.lead2 = r2.rowId; }
  const l = await api.find('Job Positions', '', ['Department'], {where: {'Job Position': N.lead}, pageSize: 10}); c.eq('jobs of that name', l.length, 2);
}, {limit: 240});
await T.step(10, async c => {
  if (/^(1|true|on|yes|checked)$/i.test(String((await api.get('Job Positions', T.need('lead2'), ['Active'])).Active))) c.saved('untick Active', await ems.edit('Job Positions', S.lead2, {'Active': 'off'}, 'All'));
  await sleep(5000);
  const rows = async view => { await ems.list('Job Positions', view); const r = await ems.listRows(N.lead); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(N.lead)); };
  const inMain = await rows('Job Positions'), inArch = await rows('Archived');
  c.ok('view Job Positions: only the one of Packing', inMain.length === 1 && JSON.stringify(inMain).includes(N.pack), JSON.stringify(inMain).slice(0, 250));
  c.ok('view Archived: the one of Operations', inArch.length === 1 && JSON.stringify(inArch).includes(N.ops), JSON.stringify(inArch).slice(0, 250));
  await ems.startNew('Applicants', 'Applications'); const offered = await L_().offers('Job Position', N.lead); c.eq('Team Leader offered once', offered.filter(x => x.includes(N.lead)).length, 1);
  await ems.fill({'Job Position': N.lead}); await sleep(3000); const dep = await ems.value('Department'); c.ok('it is the one of Packing', String(dep).includes(N.pack), String(dep)); await ems.cancelNew();
}, {limit: 280});
