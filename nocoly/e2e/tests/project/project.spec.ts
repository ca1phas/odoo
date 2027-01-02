import { expect, flows, test, World } from '../../lib/test';
import { esc } from '../../lib/data';
const { flow, blocked } = flows(__filename);
const PA = 'Project Administrator', PU = 'Project User', OWN = 'Timesheets - Own Timesheets', ALL = 'Timesheets - All Timesheets', TA = 'Timesheets Administrator';
const TS = 'Timesheets';                                              // the view of Analytic Lines that every hours role has

/** Admin set-up: a project, waited for until the automations have given it its account and stages. */
async function project({ ems, stored }: World, title: string, extra: Record<string, any> = {}) {
  const id = await ems.create('Projects', { Name: title, ...extra });
  if (extra.Timesheets !== false) await stored.until('Projects', id, { 'Analytic Account': new RegExp(esc(title)) });
  await stored.until('Projects', id, { 'Tasks Stages': /New.*/ });
  return id;
}
async function task({ ems, stored }: World, title: string, of: string, extra: Record<string, any> = {}) {
  const id = await ems.create('Tasks', { Title: title, Project: of, ...extra });
  await stored.until('Tasks', id, { Stage: 'New', State: 'In Progress' });
  return id;
}
/** A new line of hours from the view Timesheets; the project is chosen before the task. */
async function newHours({ ems }: World, values: Record<string, any>) { await ems.openNew('Analytic Lines', TS); await ems.fill(values); }

flow('PROJECT-01', async (w) => {
  const { ems, stored, name, day, as } = w; const title = name('refit'); let id = '';
  await as(PA, async () => {
    await ems.openNew('Projects'); await ems.expectRefused(/Name/); await ems.closeErrors();
    await ems.fill({ Name: title, 'Start Date': day(0), 'Expiration Date': day(-5) });
    await ems.expectRefused(/start date must be before its end date/); await ems.closeErrors();
    await ems.fill({ 'Expiration Date': day(0) }); id = await ems.submit();
  });
  await stored.until('Projects', id, { Name: title, 'Analytic Account': new RegExp(esc(title)), Stage: 'To Do', Timesheets: 'on', 'Tasks Stages': /New.*In Progress.*Done/ });
});

flow('PROJECT-02', async (w) => {
  const { ems, stored, name, as } = w; const p = name('board'), t = name('layout'), u = name('paint'); const pid = await project(w, p); let id = '';
  await as(PU, async () => {
    id = await ems.create('Tasks', { Title: t, Project: p });
    await ems.create('Tasks', { Title: u, Project: p });
  });
  await stored.until('Tasks', id, { Stage: 'New', State: 'In Progress', Priority: 'Low priority' });
  await stored.until('Projects', pid, { 'Task Count': 2, 'Closed Task Count': 0 });
  await as(PU, async () => {
    await ems.open('Tasks', id); await ems.set('Stage', 'In Progress'); await ems.save(); await ems.open('Tasks', id); await ems.expectShown({ Stage: 'In Progress' });
    await ems.set('State', 'Done'); await ems.save(); await ems.open('Tasks', id); await ems.expectShown({ State: 'Done' });
  });
  await stored.until('Projects', pid, { 'Task Count': 2, 'Closed Task Count': 1 });
});

flow('PROJECT-03', async (w) => {
  const { ems, stored, name, as, also } = w; const p = name('move'), main = name('order desks'), sub = name('ask offers'); await project(w, p); let id = '', child = '';
  await as(PU, async () => {
    id = await ems.create('Tasks', { Title: main, Project: p });
    await ems.open('Tasks', id); await ems.addRow('Sub-tasks', { Title: sub });
  });
  child = (await stored.untilRelated('Tasks', id, 'Sub-tasks', 1))[0].rowId;
  await also('the sub-task gets the project and stage of its main task', () => stored.until('Tasks', child, { Project: p, Stage: 'New', State: 'In Progress' }));
  await as(PU, async () => {
    await ems.open('Tasks', id);
    // the cross of a relation field has no name: press it by its place, near the right end of the field
    const box = ems.field('Project'); const value = box.getByText(p).first(); await value.hover();
    const b = (await box.boundingBox())!, v = (await value.boundingBox())!, y = v.y + v.height / 2;
    for (const off of [33, 21, 45, 27, 39]) { await ems.page.mouse.click(b.x + b.width - off, y); await ems.settled(); if (!(await ems.value('Project'))) break; console.log('CROSS not at', off, 'of', b.width); }
    await ems.expectShown({ Project: '' });
    await ems.expectRefused(/has sub-tasks, so it can't be private/, ems.clickSave); await ems.closeErrors();
    await also('the sub-task cannot be the parent of its own parent', async () => {
      await ems.open('Tasks', id);
      const offered = await ems.expectNotOffered('Parent Task', sub).then(() => false, () => true);
      if (!offered) return;
      await ems.open('Tasks', id); await ems.set('Parent Task', sub); await ems.save();
      await expect.poll(async () => { await ems.open('Tasks', id); return ems.value('Parent Task'); }, { message: 'the Parent Task is emptied again', timeout: 60_000, intervals: [3000] }).toBe('');
    });
  });
  await stored.until('Tasks', id, { Project: p });
});

flow('PROJECT-04', async (w) => {
  const { ems, stored, name, as, also } = w; const p = name('deps'), a = name('design'), b = name('paint'); await project(w, p, { 'Task Dependencies': true }); const A = await task(w, a, p), B = await task(w, b, p);
  await as(PU, async () => {
    await ems.open('Tasks', B);
    const table = ems.field('Blocked By'); await table.getByRole('button', { name: 'More Actions' }).click();
    const items = ems.page.getByRole('menuitem').filter({ visible: true }); await items.first().waitFor({ timeout: 10_000 }).catch(() => {});
    console.log('LINK MENU', await items.allInnerTexts(), await ems.page.getByRole('menu').filter({ visible: true }).allInnerTexts());
    const pick = items.or(ems.page.getByRole('menu').getByText(/./)).filter({ hasText: /Select|Existing|Link|Relat|Choose|Associat/i }).filter({ visible: true }).first();
    if (await pick.isVisible()) {
      const windows = ems.page.getByRole('dialog').filter({ visible: true }), over = await windows.count();      // the record is a window itself: wait for the next one
      await pick.click();
      const win = windows.nth(over), find = win.getByRole('textbox').first();
      await expect(find).toBeVisible(); await find.fill(b); await find.press('Enter'); await ems.settled();
      await also('a task is not offered as its own blocker', () => expect(win.getByText(b, { exact: true })).toHaveCount(0));
      await find.fill(a); await find.press('Enter'); await win.getByText(a, { exact: true }).last().click();
      const ok = win.getByRole('button', { name: /^(OK|Confirm|Select|Add)/ }).last(); if (await ok.isVisible()) await ok.click(); await ems.settled();
      if (await ems.page.getByText('Save', { exact: true }).filter({ visible: true }).count()) await ems.save();
    } else {                                                          // the table offers no existing task: set the same link from the other task
      console.log('LINKED FROM THE OTHER SIDE: Blocks of the first task');
      await ems.open('Tasks', A); await ems.set('Blocks', b); await ems.save();
    }
  });
  await stored.until('Tasks', B, { State: 'Waiting' });
  await also('the first task shows it under Blocks', () => stored.untilRelated('Tasks', A, 'Blocks', 1));
  await as(PU, async () => { await ems.open('Tasks', A); await ems.set('State', 'Done'); await ems.save(); });
  await stored.until('Tasks', B, { State: 'In Progress' });
  await as(PU, async () => { await ems.open('Tasks', A); await ems.set('State', 'In Progress'); await ems.save(); });
  await stored.until('Tasks', B, { State: 'Waiting' });
});

flow('PROJECT-05', async (w) => {
  const { ems, stored, name, day, as } = w; const p = name('shop'), m1 = name('permit granted'), m2 = name('opening day'), t = name('permit'); const pid = await project(w, p, { 'Use Milestones': true }); let id1 = '', tid = '';
  await as(PU, async () => {
    await ems.openNew('Milestones'); await ems.fill({ Project: p }); await ems.expectRefused(/Name/); await ems.closeErrors();
    await ems.fill({ Name: m1, Deadline: day(5) }); id1 = await ems.submit();
    await ems.create('Milestones', { Name: m2, Project: p, Deadline: day(30) });
    tid = await ems.create('Tasks', { Title: t, Project: p });
    await ems.open('Tasks', tid); await ems.set('Milestone', m1); await ems.save();
    await ems.open('Milestones', id1); await ems.set('Reached', true); await ems.save();
  });
  await stored.until('Milestones', id1, { Reached: 'on', 'Reached Date': day(0) });
  await stored.until('Projects', pid, { 'Milestone Count': 2, 'Milestones Reached': 50 });
  await stored.until('Tasks', tid, { Milestone: m1 });
});

flow('PROJECT-06', async (w) => {
  const { ems, stored, name, as } = w; const p = name('status'), u = name('week 1'); const pid = await project(w, p); let id = '';
  await as(PU, async () => {
    await ems.openNew('Project Updates'); await ems.fill({ Title: u, Project: p, Status: 'At Risk', Progress: 150 });
    await ems.expectRefused(/100/); await ems.closeErrors();
    await ems.fill({ Progress: 40 }); id = await ems.submit();
  });
  await stored.until('Project Updates', id, { Progress: 40, Status: 'At Risk' });
  await stored.until('Projects', pid, { Status: 'At Risk' });
  await as(PU, async () => { await ems.open('Project Updates', id); await ems.deleteOwn(u); });
  await stored.until('Projects', pid, { Status: 'Set Status' });
});

flow('PROJECT-07', async (w) => {
  const { ems, stored, name, as } = w; const p = name('site'), t = name('cabling'), who = name('fitter');
  const e = await ems.create('Employees', { 'Employee Name': who, 'Hourly Cost': 40 }); await stored.until('Employees', e, { 'Employee Name': who });
  const pid = await project(w, p, { 'Allocated Time': 20 }), tid = await task(w, t, p, { 'Allocated Time': 6 }); let line = '';
  await as(ALL, async () => { await newHours(w, { Project: p, Task: t, Employee: who, Description: name('pulling'), Quantity: 3 }); line = await ems.submit(); });
  await stored.until('Analytic Lines', line, { Project: p, Task: t, Employee: who, Amount: -120, 'Analytic Account': new RegExp(esc(p)) });
  await stored.until('Tasks', tid, { 'Time Spent': 3, 'Time Remaining': 3 });
  await stored.until('Projects', pid, { 'Time Spent': 3, 'Time Remaining': 17 });
  await as(ALL, async () => { await ems.open('Analytic Lines', line, TS); await ems.set('Quantity', 4); await ems.save(); });
  await stored.until('Analytic Lines', line, { Amount: -160 });
  await stored.until('Tasks', tid, { 'Time Spent': 4, 'Time Remaining': 2 });
  await as(ALL, async () => { await newHours(w, { Project: p, Task: t, Employee: who, Description: name('second floor'), Quantity: 4.5 }); await ems.submit(); });
  await stored.until('Tasks', tid, { 'Time Spent': 8.5, 'Time Remaining': -2.5 });
  await stored.until('Projects', pid, { 'Time Spent': 8.5 });
});

flow('PROJECT-08', async (w) => {
  const { ems, stored, name, as } = w; const p = name('limits'), t = name('work'); await project(w, p); const tid = await task(w, t, p); let line = '';
  await as(OWN, async () => {
    await newHours(w, { Project: p, Task: t, Description: name('wrong') });
    await ems.expectRefused(/Enter an amount or a quantity/); await ems.closeErrors();
    await ems.fill({ Quantity: 0 }); await ems.expectRefused(/Enter an amount or a quantity/); await ems.closeErrors();
    await ems.fill({ Quantity: 24.5 }); await ems.expectRefused(/A day has 24 hours/); await ems.closeErrors();
    await newHours(w, { Description: name('no project'), Quantity: 1 }); await ems.expectRefused(/Project/); await ems.closeErrors();
    await newHours(w, { Project: p, Task: t, Description: name('full day'), Quantity: 24 }); line = await ems.submit();
  });
  await stored.until('Analytic Lines', line, { Quantity: 24 });
  await stored.until('Tasks', tid, { 'Time Spent': 24 });
  await as(OWN, async () => {
    await newHours(w, { Project: p, Task: t, Description: name('negative'), Quantity: -1 });
    console.log('NEGATIVE HOURS', await ems.submit().then(() => 'accepted', e => 'refused: ' + String(e.message).split('\n')[0]));
  });
});

flow('PROJECT-09', async (w) => {
  const { ems, stored, name, as } = w; const p = name('own'), t = name('labels'), d = name('my hours'); await project(w, p); const tid = await task(w, t, p); let line = '';
  await as(OWN, async () => {
    await ems.openList('Projects'); await ems.expectCannotAdd(); await ems.openList('Tasks'); await ems.expectCannotAdd(); await ems.expectNotInMenu('Monthly Timesheets');
    await newHours(w, { Project: p, Task: t, Description: d, Quantity: 2 }); line = await ems.submit();
    await ems.openList('Analytic Lines', 'My Timesheets'); await ems.expectListed(d);
  });
  await stored.until('Analytic Lines', line, { Employee: /.+/, 'Timesheet User': /.+/, Quantity: 2, Project: p });
  await stored.until('Tasks', tid, { 'Time Spent': 2 });
  await as(OWN, async () => { await ems.open('Analytic Lines', line, TS); await ems.press('Delete Hours'); });
  await expect.poll(() => stored.get('Analytic Lines', line, ['Quantity']), { timeout: 60_000 }).toBeNull();
  await stored.until('Tasks', tid, { 'Time Spent': 0 });
});

flow('PROJECT-10', async (w) => {
  const { ems, stored, name, as, also } = w; const gone = name('finished'), quiet = name('no time'), t = name('note');
  const g = await project(w, gone), q = await project(w, quiet, { Timesheets: false }); const tid = await task(w, t, gone);
  await stored.until('Projects', q, { Timesheets: 'off', 'Analytic Account': '' });
  await as(PA, async () => {
    await ems.open('Projects', g); await also('Delete is not offered on a project', () => ems.expectCannotDelete());
    await ems.set('Active', false); await ems.save();
    await ems.openList('Projects', 'Archived'); await ems.expectListed(gone);
    await ems.openList('Projects'); await ems.search(gone); await expect(ems.page.getByText(/No result on/), 'the list of open projects does not have it').toBeVisible();
    await also('Delete is not offered on a task', async () => { await ems.open('Tasks', tid); await ems.expectCannotDelete(); });
    await ems.openNew('Tasks'); await ems.expectNotOffered('Project', gone);
  });
  await stored.until('Projects', g, { Active: 'off' });
  await as(ALL, async () => {
    await ems.openNew('Analytic Lines', TS); await ems.expectNotOffered('Project', quiet);
    await also('an archived project is not offered for new hours', () => ems.expectNotOffered('Project', gone));
  });
});

flow('PROJECT-11', async (w) => {
  const { ems, stored, name, day, as } = w; const p = name('month'); await project(w, p); let sheet = '';
  const line = await (async () => { await newHours(w, { Project: p, Description: name('first'), Quantity: 3 }); return ems.submit(); })();
  await stored.until('Analytic Lines', line, { Project: p, 'Analytic Account': new RegExp(esc(p)) });
  await as(ALL, async () => {
    await ems.openNew('Monthly Timesheets'); await ems.fill({ For: 'Project', Project: p, From: day(0), To: day(-1) });
    await ems.expectRefused(/end date cannot be before the start date/); await ems.closeErrors();
    await ems.fill({ To: day(0) }); sheet = await ems.submit();
  });
  await stored.until('Monthly Timesheets', sheet, { 'Hours Recorded': 3, Name: new RegExp(esc(p)) });
  await as(ALL, async () => {
    await newHours(w, { Project: p, Description: name('later'), Quantity: 1 }); await ems.submit();
    await ems.open('Monthly Timesheets', sheet); await ems.press('Work Out Again');
    await ems.open('Monthly Timesheets', sheet); await ems.expectCannotDelete();
  });
  await stored.until('Monthly Timesheets', sheet, { 'Hours Recorded': 4 });
  await as(TA, async () => { await ems.open('Monthly Timesheets', sheet); await ems.deleteOwn(p); });
  await expect.poll(() => stored.get('Monthly Timesheets', sheet, ['Name']), { timeout: 60_000 }).toBeNull();
});

flow('PROJECT-12', async ({ ems, stored, as }) => {
  const rows = await stored.find('Closed Hours', '', ['Closed Until']); expect(rows.length, 'one Closed Hours record').toBeGreaterThan(0); const id = rows[0].rowId;
  await as(TA, async () => {
    await ems.openList('Closed Hours'); await ems.expectCannotAdd(); await ems.open('Closed Hours', id);
    await expect(ems.field('Closed Until').getByRole('textbox').first(), 'the date can be typed').toBeEditable();      // looked at only, nothing is typed or saved
  });
  for (const role of [PA, ALL, 'CEO']) await as(role, async () => {
    await ems.open('Closed Hours', id); await ems.expectReadOnly('Closed Until'); await ems.openList('Closed Hours'); await ems.expectCannotAdd();
  });
  await as(OWN, async () => { await ems.openList('Analytic Lines', TS); await ems.expectNotInMenu('Closed Hours'); });
});

flow('PROJECT-13', async (w) => {
  const { ems, stored, name, day, as } = w; const closed = (await stored.find('Closed Hours', '', ['Closed Until']))[0]?.['Closed Until'] || '';
  const m = closed.match(/^(\d\d)\/(\d\d)\/(\d{4})/), iso = m ? `${m[3]}-${m[2]}-${m[1]}` : closed.slice(0, 10);
  test.skip(!/^\d{4}-\d\d-\d\d$/.test(iso), 'Blocked: no day is closed in EMS now, and closing one changes a shared setting');
  const after = new Date(Date.parse(iso) + 864e5).toISOString().slice(0, 10); const p = name('closed'); await project(w, p); let line = '';
  await as(OWN, async () => {
    await newHours(w, { Date: iso, Project: p, Description: name('too late'), Quantity: 1 });
    await ems.expectRefused(/hours of this day are closed/); await ems.closeErrors();
    await ems.fill({ Date: after > day(0) ? day(0) : after }); line = await ems.submit();
  });
  await stored.until('Analytic Lines', line, { Quantity: 1 });
});

flow('PROJECT-14', async (w) => {
  const { ems, stored, name, as, also } = w; const p = name('rights'), tag = name('tag'); const pid = await project(w, p); let tagId = '';
  await as(PU, async () => {
    await ems.openList('Projects'); await ems.expectCannotAdd();
    await ems.expectInMenu('Projects', 'Tasks', 'Milestones', 'Task Analysis'); await ems.expectNotInMenu('Analytic Lines', 'Monthly Timesheets', 'Closed Hours', 'Project Margins', 'Timesheet Analysis');
    for (const s of ['Project Tags', 'Task Stages', 'Project Stages']) { await ems.openList(s); await ems.expectCannotAdd(); }
    await ems.open('Projects', pid); await ems.expectReadOnly('Name', 'Start Date'); await ems.expectHidden('Revenue', 'Margin');
    await also('Analytic Lines is closed to the Project User', () => ems.expectNoAccess('Analytic Lines'));
    await also('Project Margins is closed to the Project User', () => ems.expectNoAccess('Project Margins'));
  });
  await as(PA, async () => {
    await ems.openList('Projects'); await ems.expectCanAdd(); await ems.expectInMenu('Project Margins', 'Timesheet Analysis', 'Task Analysis');
    tagId = await ems.create('Project Tags', { Name: tag });
    await ems.openNew('Project Tags'); await ems.fill({ Name: tag }); await ems.expectRefused(/already|duplicat|repeat|unique|exist/i);
  });
  await stored.until('Project Tags', tagId, { Name: tag }); expect(await stored.find('Project Tags', tag)).toHaveLength(1);
  await as(PA, async () => { await ems.open('Project Tags', tagId); await ems.deleteOwn(tag); });
});

flow('PROJECT-15', async (w) => {
  const { ems, name, as } = w; const p = name('readers'), t = name('read me'); const pid = await project(w, p); const tid = await task(w, t, p);
  for (const role of ['CEO', 'Employee']) await as(role, async () => {
    await ems.openList('Projects'); await ems.expectCannotAdd(); await ems.expectListed(p);
    await ems.openList('Tasks', 'All Tasks'); await ems.expectCannotAdd(); await ems.expectListed(t);
    await ems.open('Projects', pid); await ems.expectReadOnly('Name'); if (role === 'Employee') await ems.expectHidden('Revenue', 'Costs', 'Margin');
    await ems.open('Tasks', tid); await ems.expectReadOnly('Title', 'State');
  });
  await as('POS Cashier', async () => {
    await ems.openList('Sessions'); await ems.expectNotInMenu('Projects', 'Tasks', 'Analytic Lines', 'Task Analysis');
    for (const s of ['Projects', 'Tasks', 'Analytic Lines']) await ems.expectNoAccess(s);
  });
});

blocked('PROJECT-16');
