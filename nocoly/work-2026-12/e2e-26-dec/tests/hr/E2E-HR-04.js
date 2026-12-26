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
