// ═══ part 1
// names: later flows (11 to 13) read them from S.names
const N = S.names = { team: T.name('Cafe team'), stage: T.name('Waiting for a part'), coffee: T.name('Coffee equipment'), furniture: T.name('Furniture'), barista: T.name('Barista Chong'), bar: T.name('Cafe bar'), grinder: T.name('Grinder G1'), frother: T.name('Milk frother F1') };
S.g1 = 'G1-' + T.code('g1', 6, '0123456789'); S.f1 = 'F1-' + T.code('f1', 6, '0123456789');
const ME = /Boon Hong Chai/;
// the person in a field, without the help text under it
const who = async f => { const { loc } = await ems.item(f); return (await loc.locator('.customFormControlTags').allInnerTexts()).join(', ').replace(/\s+/g, ' ').trim(); };
await T.step(1, async c => {
  let r = await ems.create('Maintenance Teams', { 'Team Name': N.team, 'Team Members': 'Boon Hong Chai' }, 'Maintenance Teams'); c.saved('team', r); S.team = r.rowId;
  await c.rec('Maintenance Teams', S.team, { 'Active': 'on', 'Team Members': ME });
  await ems.open('Maintenance Teams', S.team); await c.form({ 'To Do': 0, 'Scheduled': 0, 'Unscheduled': 0, 'High Priority': 0, 'Blocked': 0 });
  r = await ems.create('Maintenance Stages', { 'Name': N.stage, 'Sequence': 2, 'Maintenance Teams': N.team }); c.saved('stage', r); S.stage = r.rowId;
  await c.until('Maintenance Stages', S.stage, { 'Name': N.stage, 'Sequence': 2, 'Maintenance Teams': N.team }, 20);
}, { limit: 200 });
await T.step(2, async c => {
  let r = await ems.create('Equipment Categories', { 'Category Name': N.coffee, 'Responsible': 'Boon Hong Chai' }); c.saved('category with a responsible', r); S.coffee = r.rowId;
  r = await ems.create('Equipment Categories', { 'Category Name': N.furniture }); c.saved('category without', r); S.furniture = r.rowId;
  await c.rec('Equipment Categories', S.coffee, { 'Responsible': ME }); await c.rec('Equipment Categories', S.furniture, { 'Responsible': '' });
}, { limit: 200 });
await T.step(3, async c => {
  let r = await ems.create('Employees', { 'Employee Name': N.barista }, 'Employees'); c.saved('employee', r); S.barista = r.rowId;
  r = await ems.create('Departments', { 'Department Name': N.bar }, 'Departments'); c.saved('department', r); S.bar = r.rowId;
  await c.rec('Employees', S.barista, { 'Related User': '', 'Active': 'on' }); await c.rec('Departments', S.bar, { 'Manager': '', 'Active': 'on' });
}, { limit: 200 });
await T.step(4, async c => {
  await ems.startNew('Equipment', 'Equipment'); await ems.set('Equipment Name', N.grinder);
  await ems.set('Equipment Category', N.furniture); await sleep(1500); c.eq('Technician with Furniture', await who('Technician'), '');
  await ems.set('Equipment Category', N.coffee); let t = ''; for (const t0 = Date.now(); Date.now() - t0 < 10000 && !t; await sleep(400)) t = await who('Technician'); c.eq('Technician with Coffee equipment', t, ME);
}, { limit: 200 });
await T.step(5, async c => {
  await ems.fill({ 'Maintenance Team': N.team, 'Serial Number': S.g1, 'Cost': 1800, 'Warranty Expiration Date': '2027-12-31', 'Used By': 'Employee', 'Assigned Employee': N.barista });
  const r = await ems.submit(); c.saved('the grinder', r); S.grinder = r.rowId;
  await c.until('Equipment', S.grinder, { 'Active': 'on', 'Technician': ME, 'Assigned Date': T.day(0), 'Maintenance Team': N.team, 'Serial Number': S.g1, 'Cost': 1800, 'Warranty Expiration Date': '2027-12-31', 'Assigned Employee': N.barista }, 90);
  await sleep(5000); await c.rec('Equipment', S.grinder, { 'Owner': '' });
  await c.lines('Employees', S.barista, 'Equipment', [{ 'Equipment Name': N.grinder }], { secs: 30 });
  await ems.open('Employees', S.barista); const { loc } = await ems.item('Equipment'); await loc.scrollIntoViewIfNeeded().catch(() => {}); await sleep(1500); c.has('the page of the employee', await loc.innerText(), N.grinder);
}, { limit: 280 });
