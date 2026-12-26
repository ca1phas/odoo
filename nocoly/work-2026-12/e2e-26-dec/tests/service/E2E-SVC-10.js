// ═══ part 1
// names: later flows (11 to 13) read them from S.names
const N = S.names = { team: T.name('Cafe team'), stage: T.name('Waiting for a part'), coffee: T.name('Coffee equipment'), furniture: T.name('Furniture'), barista: T.name('Barista Chong'), bar: T.name('Cafe bar'), grinder: T.name('Grinder G1'), frother: T.name('Milk frother F1') };
S.g1 = 'G1-' + T.code('g1', 6, '0123456789'); S.f1 = 'F1-' + T.code('f1', 6, '0123456789');
const ME = /Boon Hong Chai/;
// the person in a field, without the help text under it
const who = async f => { const { loc } = await ems.item(f); return (await loc.locator('.customFormControlTags').allInnerTexts()).join(', ').replace(/\s+/g, ' ').trim(); };
const takeOut = async f => { const { loc } = await ems.item(f); for (let i = 0; i < 3 && await loc.locator('.tagDel').count(); i++) { await loc.locator('.tagDel').first().click(); await sleep(400); } };
const onPage = async text => { for (const t0 = Date.now(); Date.now() - t0 < 15000; await sleep(500)) if (await ems.page.getByText(text, { exact: true }).first().isVisible().catch(() => false)) return true; return false; };
await T.step(1, async c => {
  let r = await ems.create('Maintenance Teams', { 'Team Name': N.team, 'Team Members': 'Boon Hong Chai' }, 'Maintenance Teams'); c.saved('team', r); S.team = r.rowId;
  await c.rec('Maintenance Teams', S.team, { 'Active': 'on', 'Team Members': ME });
  await ems.open('Maintenance Teams', S.team); await c.form({ 'To Do': 0, 'Scheduled': 0, 'Unscheduled': 0, 'High Priority': 0, 'Blocked': 0 });
  r = await ems.create('Maintenance Stages', { 'Name': N.stage, 'Sequence': 2, 'Maintenance Teams': N.team }); c.saved('stage', r); S.stage = r.rowId;
  await c.until('Maintenance Stages', S.stage, { 'Name': N.stage, 'Sequence': 2, 'Maintenance Teams': N.team }, 20);
}, { limit: 200 });
await T.step(2, async c => {
  let r = await ems.create('Equipment Categories', { 'Category Name': N.coffee, 'Responsible': 'Boon Hong Chai' }); c.saved('category with a responsible', r); S.coffee = r.rowId;
  await ems.startNew('Equipment Categories'); await ems.set('Category Name', N.furniture); c.saw(`a new category starts with "${await who('Responsible')}" as Responsible (Odoo: the current user); taken out by hand`); await takeOut('Responsible');
  r = await ems.submit(); c.saved('category without', r); S.furniture = r.rowId;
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
  await ems.open('Employees', S.barista); await ems.tab('Equipment'); c.ok('the page of the employee lists the grinder', await onPage(N.grinder));
}, { limit: 280 });

// ═══ part 2
const N = S.names, ME = /Boon Hong Chai/, MONA = 'TEST Expense 37 - Mona (manager)';
const takeOut = async f => { const { loc } = await ems.item(f); for (let i = 0; i < 3 && await loc.locator('.tagDel').count(); i++) { await loc.locator('.tagDel').first().click(); await sleep(400); } };
// the rows of a list after a search for a word
const rowsOf = async (ws, view, word) => { await ems.list(ws, view); const p = ems.page, s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({ state: 'visible', timeout: 20000 }); if (!(await s.locator('input:visible').count())) await s.locator('.icon-search').first().click(); await s.locator('input').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000); await sleep(900); return ems.listRows(); };
const inList = async (ws, view, name, want) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 30000; await sleep(2000)) { r = await rowsOf(ws, view, name); if (!Array.isArray(r)) r = []; if (r.some(x => Object.values(x).includes(name)) === want) break; } return r.some(x => Object.values(x).includes(name)); };
// does the picker of a field on the open form offer this name?
const offers = async (field, name) => { const w = ems.pickWait; ems.pickWait = 5000; try { await ems.set(field, name); return true; } catch (e) { if (/does not (offer|list)/.test(e.message)) return false; throw e; } finally { ems.pickWait = w; } };
await T.step(6, async c => {
  // the box is emptied first: a click on a long name in it opens that employee instead of the list
  const r = await (async () => { await ems.open('Equipment', T.need('grinder')); await ems.set('Assigned Employee', ''); await ems.set('Assigned Employee', MONA); return ems.save(); })(); c.saved('given to Mona', r);
  await c.until('Equipment', S.grinder, { 'Assigned Employee': MONA, 'Owner': ME, 'Assigned Date': T.day(0) }, 90);
  await c.lines('Employees', S.barista, 'Equipment', [], { secs: 30 });
}, { limit: 200 });
await T.step(7, async c => {
  await ems.open('Equipment', T.need('grinder')); await ems.set('Used By', 'Department'); await sleep(800); c.eq('Assigned Employee is shown', await ems.visible('Assigned Employee'), false);
  await ems.set('Assigned Department', N.bar); const r = await ems.save(); c.saved('given to the department', r);
  await c.until('Equipment', S.grinder, { 'Used By': 'Department', 'Assigned Department': N.bar, 'Assigned Employee': '', 'Owner': '' }, 90);
  await sleep(5000); await c.rec('Equipment', S.grinder, { 'Assigned Employee': '', 'Owner': '' }); await ems.reload(); c.eq('Assigned Employee is shown after a reload', await ems.visible('Assigned Employee'), false);
}, { limit: 200 });
await T.step(8, async c => {
  await ems.startNew('Equipment', 'Equipment'); await ems.fill({ 'Equipment Name': N.frother, 'Equipment Category': N.coffee, 'Maintenance Team': N.team, 'Serial Number': S.g1 });
  let r = await ems.submit(); c.refused('the serial number of the grinder', r, /duplicate|already|unique/i);
  await ems.set('Serial Number', S.f1); await takeOut('Technician'); r = await ems.submit(); c.saved('the frother with its own number', r); S.frother = r.rowId;
  await sleep(10000); await c.rec('Equipment', S.frother, { 'Technician': '', 'Serial Number': S.f1, 'Maintenance Team': N.team, 'Equipment Category': N.coffee, 'Active': 'on' });
}, { limit: 200 });
await T.step(9, async c => {
  await ems.open('Equipment', T.need('frother')); const p = await ems.press('Archive'); c.has('it asks whether you are sure', p.window || 'no window', '?'); c.saw('the window: ' + (p.window || ''));
  await c.until('Equipment', S.frother, { 'Active': 'off' }, 60);
  c.eq('in the view Equipment', await inList('Equipment', 'Equipment', N.frother, false), false); c.eq('in the view Archived', await inList('Equipment', 'Archived', N.frother, true), true);
  await ems.startNew('Maintenance Requests', 'Maintenance Requests'); c.eq('a request offers the grinder', await offers('Equipment', N.grinder), true); c.eq('a request offers the frother', await offers('Equipment', N.frother), false); await ems.cancelNew();
}, { limit: 280 });
await T.step(10, async c => {
  await ems.open('Equipment', T.need('frother'), 'Archived'); const p = await ems.press('Unarchive'); c.ok('no error', !(p.errors || []).length, p.errors || []);
  await c.until('Equipment', S.frother, { 'Active': 'on', 'Serial Number': S.f1, 'Maintenance Team': N.team, 'Equipment Category': N.coffee, 'Technician': '' }, 60);
  c.eq('in the view Equipment', await inList('Equipment', 'Equipment', N.frother, true), true); c.eq('in the view Archived', await inList('Equipment', 'Archived', N.frother, false), false);
  await ems.startNew('Maintenance Requests', 'Maintenance Requests'); c.eq('a request offers the frother', await offers('Equipment', N.frother), true); await ems.cancelNew();
}, { limit: 280 });
