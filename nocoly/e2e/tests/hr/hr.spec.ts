import { expect, flows, type World } from '../../lib/test';
const { flow, blocked } = flows(__filename);

/** The member who is signed in (approver of own test records). Read as admin, never written into a file. */
async function me({ stored }: World) {
  const hit = (await stored.find('Employees', 'TEST Expense 37 - Mona', ['Related User'])).find(r => r['Related User']);
  if (!hit) throw new Error('No employee with the signed-in user was found');
  return hit['Related User'];
}
/** An own employee (no e-mail, no user), made by the admin. */
async function employee({ ems, stored, name }: World, word: string, more: Record<string, any> = {}) {
  const n = name(word); const id = await ems.create('Employees', { 'Employee Name': n, ...more });
  await stored.until('Employees', id, { 'Employee Name': n });
  return { n, id };
}
async function leaveType({ ems, name }: World, word: string, who: string, more: Record<string, any> = {}) {
  const n = name(word);
  await ems.create('Time Off Types', { 'Time Off Type': n, 'Time Off Validation': 'By Time Off Officer', 'Requires allocation': true, Approval: 'By Time Off Officer', 'Duration Type': 'Day', ...(who ? { 'Notify HR': who } : {}), ...more });
  return n;
}

flow('HR-01', async ({ ems, stored, name, as }) => {
  const dep = name('department'), job = name('technician'), emp = name('new colleague');
  await as('HR Officer', async () => {
    const d = await ems.create('Departments', { 'Department Name': dep });
    const j = await ems.create('Job Positions', { 'Job Position': job, Department: dep, Target: 2, 'Scheduled Pay': 'Month' });
    const e = await ems.create('Employees', { 'Employee Name': emp, Department: dep, 'Job Position': job });
    await ems.expectSaved('Employees', e, { 'Employee Name': emp, Department: dep, 'Job Position': job, Company: /NOCOLY/i, 'Employee Type': 'Employee' });
    await ems.expectCannotDelete();
    await ems.expectSaved('Employees', e, { 'Work Contact': new RegExp(emp), 'Current Version': /\S/ }, 90_000);
    await ems.expectSaved('Job Positions', j, { 'Current Number of Employees': 1, 'Total Forecasted Employees': 3 }, 90_000);
    await ems.expectSaved('Departments', d, { 'Total Employee': 1 }, 90_000);
  });
});

flow('HR-02', async (w) => {
  const { ems, stored, name, as, also } = w;
  const badge = name('badge'), tag = name('tag');
  await as('HR Officer', async () => {
    await also('a name is required', async () => { await ems.openNew('Employees'); await ems.fill({ 'Job Title': name('no name') }); await ems.expectRefused(/Employee Name|required|fill/i); await ems.closeErrors(); });
    await ems.create('Employees', { 'Employee Name': name('first'), 'Badge ID': badge });
    await also('a badge number is used once', async () => { await ems.openNew('Employees'); await ems.fill({ 'Employee Name': name('second'), 'Badge ID': badge }); await ems.expectRefused(/duplicat|already|unique|repeat/i); await ems.closeErrors(); });
    await also('the maximum salary is not below the minimum', async () => { await ems.openNew('Job Positions'); await ems.fill({ 'Job Position': name('wrong pay'), 'Scheduled Pay': 'Month', 'Minimum Salary': 4000, 'Maximum Salary': 3000 }); await ems.expectRefused(/maximum salary cannot be below/i); await ems.closeErrors(); });
    await ems.create('Employee Tags', { 'Tag Name': tag });
    await also('a tag name is used once', async () => { await ems.openNew('Employee Tags'); await ems.fill({ 'Tag Name': tag }); await ems.expectRefused(/duplicat|already|unique|repeat/i); await ems.closeErrors(); });
  });
});

flow('HR-03', async (w) => {
  const { ems, as, also } = w;
  const private_ = { 'Private Phone': '0120000000', Birthday: '1990-02-03', 'Identification No': 'TEST-ID-0000', 'Bank Account': 'TEST-ACC-0000', 'Private City': 'TEST City' };
  const e = await employee(w, 'private person');
  await ems.open('Employees', e.id); await ems.fill(private_); await ems.save();
  await as('HR Officer', async () => { await ems.open('Employees', e.id); await ems.expectShown(private_); });
  for (const role of ['CEO', 'Employee', 'Recruiter']) await also(`${role} sees no private data`, () => as(role, async () => {
    await ems.open('Employees', e.id, role === 'CEO' ? 'Employees' : 'Employees (public)');
    await ems.expectShown({ 'Employee Name': e.n });
    await ems.expectHidden(...Object.keys(private_));
    await expect(ems.page.getByText(/TEST-ID-0000|TEST-ACC-0000|0120000000/)).toHaveCount(0);
    await ems.openList('Employees', role === 'CEO' ? 'Employees' : 'Employees (public)'); await ems.expectCannotAdd();
    await ems.open('Employees', e.id, role === 'CEO' ? 'Employees' : 'Employees (public)');
    const items = await ems.recordMenuItems(); expect(items.filter(x => /^Delete/.test(x))).toEqual([]);
  }));
});

flow('HR-04', async (w) => {
  const { ems, stored, name, as } = w; const who = await me(w);
  const e = await employee(w, 'holiday maker');
  await as('Time Off Officer', async () => {
    const t = await leaveType(w, 'annual', who);
    const a = await ems.create('Allocations', { Employee: e.n, 'Time Off Type': t, 'Number of Days': 10, 'Start Date': '2027-01-01', 'End Date': '2027-12-31' });
    await ems.expectSaved('Allocations', a, { Status: 'To Approve' });
    await ems.expectButtons('Validate', 'Refuse'); await ems.press('Validate');
    await ems.expectSaved('Allocations', a, { Status: 'Approved', 'Remaining Time Off': 10 }, 90_000);
    const r = await ems.create('Time Off', { Description: name('trip'), Employee: e.n, 'Time Off Type': t, 'Request Start Date': '2027-08-09', 'Request End Date': '2027-08-11' });
    await ems.expectSaved('Time Off', r, { Status: 'To Approve', 'Duration (Days)': 3 }, 90_000);
    await ems.press('Validate'); await ems.expectSaved('Time Off', r, { Status: 'Approved' }, 90_000);
    await ems.expectSaved('Allocations', a, { 'Time off Taken': 3, 'Remaining Time Off': 7 }, 90_000);
    await ems.open('Time Off', r); await ems.press('Refuse'); await ems.expectSaved('Time Off', r, { Status: 'Refused' }, 90_000);
    await ems.expectSaved('Allocations', a, { 'Remaining Time Off': 10 }, 90_000);
    await ems.open('Time Off', r); await ems.expectNoButtons('Validate', 'Approve');
  });
});

flow('HR-05', async (w) => {
  const { ems, stored, name, as, also } = w; const who = await me(w);
  const e = await employee(w, 'limit tester');
  await as('Time Off Officer', async () => {
    const t = await leaveType(w, 'short', who);
    const alloc = { Employee: e.n, 'Time Off Type': t, 'Start Date': '2027-01-01', 'End Date': '2027-12-31' };
    await also('0 days cannot be given', async () => { await ems.openNew('Allocations'); await ems.fill({ ...alloc, 'Number of Days': 0 }); await ems.expectRefused(/duration must be greater than 0/i); await ems.closeErrors(); });
    await also('an allocation cannot end before it starts', async () => { await ems.openNew('Allocations'); await ems.fill({ ...alloc, 'Number of Days': 2, 'End Date': '2026-12-31' }); await ems.expectRefused(/anterior/i); await ems.closeErrors(); });
    const a = await ems.create('Allocations', { ...alloc, 'Number of Days': 2 });
    await ems.expectSaved('Allocations', a, { Status: 'To Approve' }); await ems.press('Validate'); await ems.expectSaved('Allocations', a, { Status: 'Approved' }, 90_000);
    const ask = (from: string, to: string, word: string) => ({ Description: name(word), Employee: e.n, 'Time Off Type': t, 'Request Start Date': from, 'Request End Date': to });
    await also('leave cannot end before it starts', async () => { await ems.openNew('Time Off'); await ems.fill(ask('2027-08-11', '2027-08-09', 'backwards')); await ems.expectRefused(/start date must be before/i); await ems.closeErrors(); });
    await also('more days than given are refused', async () => { const id = await ems.create('Time Off', ask('2027-08-02', '2027-08-06', 'too long')); await ems.expectSaved('Time Off', id, { Status: 'Refused', 'Refused because': /does not have a valid allocation/i }, 90_000); });
    const good = await ems.create('Time Off', ask('2027-08-09', '2027-08-10', 'good'));
    await ems.expectSaved('Time Off', good, { Status: 'To Approve', 'Duration (Days)': 2 }, 90_000);
    await also('overlapping leave is refused', async () => { const id = await ems.create('Time Off', ask('2027-08-10', '2027-08-10', 'again')); await ems.expectSaved('Time Off', id, { Status: 'Refused', 'Refused because': /overlap/i }, 90_000); });
    await also('leave on a weekend only is not approved', async () => {
      const id = await ems.create('Time Off', ask('2027-08-14', '2027-08-15', 'weekend'));
      await ems.expectSaved('Time Off', id, { Status: /To Approve|Refused/ }, 90_000);
      if ((await ems.buttons()).includes('Validate')) await ems.press('Validate');
      await expect.poll(async () => { await ems.open('Time Off', id); return ems.value('Status'); }, { timeout: 20_000 }).not.toBe('Approved');
    });
  });
});

flow('HR-06', async (w) => {
  const { ems, name, as, also } = w;
  const e = await employee(w, 'plain employee');
  const t = await leaveType(w, 'unpaid', '', { 'Requires allocation': false, 'Time Off Validation': "By Employee's Approver", Approval: 'None needed' });
  await as('Employee', async () => {
    const r = await ems.create('Time Off', { Description: name('one day'), Employee: e.n, 'Time Off Type': t, 'Request Start Date': '2027-08-23', 'Request End Date': '2027-08-23' });
    await ems.expectSaved('Time Off', r, { Status: 'To Approve' }, 90_000);
    await also('no Approve or Validate for someone who is not the approver', () => ems.expectNoButtons('Approve', 'Validate'));
    await also('no Refuse either: a plain employee does not refuse requests', () => ems.expectNoButtons('Refuse'));
    console.log('Employee buttons on a waiting request: ' + (await ems.buttons()).join(', '));
    await also('a request cannot be deleted', () => ems.expectCannotDelete());
    for (const s of ['Time Off Types', 'Public Holidays', 'Employees', 'Departments']) await also(`${s}: no adding`, async () => { await ems.openList(s, s === 'Employees' ? 'Employees (public)' : undefined); await ems.expectCannotAdd(); });
    await also('Accrual Plans and Multiple Requests are not offered', () => ems.expectNotInMenu('Accrual Plans', 'Multiple Requests', 'Applicants Tags', 'Attendance Settings'));
  });
});

flow('HR-07', async (w) => {
  const { ems, stored, name, as, also } = w;
  const e = await employee(w, 'clocker');
  const id = await as('HR Officer', async () => {
    const times = { Employee: e.n, 'Check In': '2026-12-30 13:00', 'Check Out': '2026-12-30 18:00' };
    const a = await ems.create('Attendances', { ...times, 'Break (Hours)': 0.5 });
    await ems.expectSaved('Attendances', a, { Employee: e.n, 'Worked Hours': 4.5 }, 90_000);
    const other = { Employee: e.n, 'Check In': '2026-12-29 13:00', 'Check Out': '2026-12-29 14:00' };
    for (const [what, values, why] of [['end before start', { ...other, 'Check Out': '2026-12-29 09:00' }, /cannot be earlier than/i], ['negative break', { ...other, 'Break (Hours)': -1 }, /cannot be negative|not less than|minimum|range/i], ['break longer than the time', { ...other, 'Break (Hours)': 3 }, /cannot be longer/i]] as const)
      await also(`refused: ${what}`, async () => { await ems.openNew('Attendances'); await ems.fill(values); await ems.expectRefused(why); await ems.closeErrors(); });
    return a;
  });
  await as('Employee', async () => {
    await ems.openList('Attendances'); await ems.expectCannotAdd();
    await ems.open('Attendances', id).then(async () => { await ems.expectReadOnly('Check In'); await ems.expectCannotDelete(); }).catch(e => { if (!/formItem/.test(e.message)) throw e; });
  });
});

async function job(w: World) { const n = w.name('job'); const id = await w.ems.create('Job Positions', { 'Job Position': n, Target: 1, 'Scheduled Pay': 'Month' }); return { n, id }; }

flow('HR-08', async (w) => {
  const { ems, name, as, also } = w;
  const j = await job(w), who = name('candidate');
  await as('Recruiter', async () => {
    const a = await ems.create('Applicants', { "Applicant's Name": who, 'Job Position': j.n, Phone: '0120000001' });
    await ems.expectSaved('Applicants', a, { Stage: 'New', 'Application Status': 'Ongoing', 'Kanban State': 'In Progress' }, 90_000);
    await ems.set('Stage', 'First Interview'); await ems.save(); await ems.expectSaved('Applicants', a, { Stage: 'First Interview', 'Application Status': 'Ongoing' });
    await ems.set('Stage', 'Contract Signed'); await ems.save(); await ems.expectSaved('Applicants', a, { Stage: 'Contract Signed', 'Application Status': 'Hired', 'Hire Date': /\S/ }, 90_000);
    await also('Create Employee is not offered to a role that may not add employees', () => ems.expectNoButtons('Create Employee'));
    if ((await ems.buttons()).includes('Create Employee')) {                 // is it only shown, or does it work for this role?
      await ems.press('Create Employee'); await ems.expectSaved('Applicants', a, { Employee: /\S/ }, 90_000).then(() => console.log('CREATE EMPLOYEE as Recruiter made the employee'), e => console.log('CREATE EMPLOYEE as Recruiter made none: ' + e.message.split('\n')[0]));
      await ems.open('Applicants', a);
    }
    await also('the job counts one hired', () => ems.expectSaved('Job Positions', j.id, { Hired: 1, 'Application Count': 1 }, 90_000));
  });
});

flow('HR-09', async (w) => {
  const { ems, name, as, also } = w;
  const j = await job(w), who = name('declined'), reason = name('reason');
  await ems.create('Refuse Reasons', { Description: reason }).catch(e => console.log('own refuse reason not made: ' + e.message.split('\n')[0]));
  await as('Recruiter', async () => {
    await also('a name is required', async () => { await ems.openNew('Applicants'); await ems.fill({ 'Job Position': j.n }); await ems.expectRefused(/Name|required|fill/i); await ems.closeErrors(); });
    const a = await ems.create('Applicants', { "Applicant's Name": who, 'Job Position': j.n });
    await ems.expectSaved('Applicants', a, { Stage: 'New' }, 90_000);
    await ems.press('Refuse', { stop: true });
    const win = ems.page.getByRole('dialog').filter({ visible: true }).last();
    console.log('REFUSE WINDOW: ' + (await win.innerText()).replace(/\s+/g, ' ').slice(0, 300));
    await ems.open('Applicants', a); await ems.press('Refuse', { fill: { 'Refuse Reason': reason } });
    await ems.expectSaved('Applicants', a, { 'Application Status': 'Refused', 'Refuse Reason': reason }, 90_000);
    await ems.expectButtons('Restore'); await ems.press('Restore');
    await ems.expectSaved('Applicants', a, { 'Application Status': 'Ongoing', 'Refuse Reason': '' }, 90_000);
  });
});

const expense = (w: World, emp: string, word: string, more: Record<string, any> = {}) => ({ Description: w.name(word), Category: 'Meals', Employee: emp, Quantity: 2, 'Unit Price': 54, ...more });
async function claimant(w: World) { const who = await me(w); return (await employee(w, 'claimant', { 'Expense Approver': who })).n; }

flow('HR-10', async (w) => {
  const { ems, as, also } = w; const emp = await claimant(w);
  const id = await as('Employee', async () => {
    const x = await ems.create('Expenses', expense(w, emp, 'lunch'));
    await ems.expectSaved('Expenses', x, { Status: 'Draft', Total: 108 }, 90_000);
    await also('Post Journal Entries is not offered on a draft', () => ems.expectNoButtons('Post Journal Entries', 'Approve'));
    await ems.press('Submit'); await ems.expectSaved('Expenses', x, { Status: 'Submitted', Manager: /\S/ }, 90_000);
    return x;
  });
  await as('Expenses - All Approver', async () => {
    await ems.open('Expenses', id); await ems.expectButtons('Approve', 'Refuse'); await ems.press('Approve');
    await ems.expectSaved('Expenses', id, { Status: 'Approved', 'Approval Date': /\S/ }, 90_000);
    await also('an approver who is no accountant is not offered Post Journal Entries', () => ems.expectNoButtons('Post Journal Entries'));
    await also('an approved expense cannot be deleted', async () => { await ems.expectNoButtons('Delete Expense'); await ems.expectCannotDelete(); });
  });
});

flow('HR-11', async (w) => {
  const { ems, as, also } = w; const emp = await claimant(w);
  await as('Employee', async () => {
    await also('category and employee are required', async () => { await ems.openNew('Expenses'); await ems.fill({ Description: w.name('empty'), 'Unit Price': 5 }); const said = await ems.expectRefused(/Category|Employee|required|fill/i); console.log('REFUSED: ' + said); await ems.closeErrors(); });
    const zero = await ems.create('Expenses', expense(w, emp, 'zero', { Quantity: 1, 'Unit Price': 0 }));
    await ems.expectSaved('Expenses', zero, { Status: 'Draft' });
    await also('an expense of 0 is not submitted', async () => {
      if ((await ems.buttons()).includes('Submit')) await ems.press('Submit');
      await ems.expectSaved('Expenses', zero, { Status: 'Draft', Message: /total of 0/i }, 60_000);
    });
    const twice = expense(w, emp, 'taxi', { 'Expense Date': '2026-12-30', 'Unit Price': 33 });
    await ems.create('Expenses', twice); const second = await ems.create('Expenses', twice);
    await also('the same expense twice is shown as a possible duplicate', () => ems.expectSaved('Expenses', second, { 'Possible Duplicates': new RegExp(w.name('taxi')) }, 90_000));
  });
});

flow('HR-12', async (w) => {
  const { ems, as, also } = w; const emp = await claimant(w);
  const id = await ems.create('Expenses', expense(w, emp, 'hotel'));
  await ems.expectSaved('Expenses', id, { Status: 'Draft', Total: 108 }, 90_000); await ems.press('Submit'); await ems.expectSaved('Expenses', id, { Status: 'Submitted' }, 90_000);
  await as('Expenses - Team Approver', async () => {
    await ems.open('Expenses', id); await ems.expectButtons('Approve', 'Refuse');
    await ems.press('Refuse', { stop: true }); const win = ems.page.getByRole('dialog').filter({ visible: true }).last();
    await win.getByRole('textbox').first().fill('TEST no receipt'); await win.getByRole('button', { name: 'OK', exact: true }).click();
    await ems.expectSaved('Expenses', id, { Status: 'Refused', 'Refuse Reason': /no receipt/ }, 90_000);
    await also('no Approve on a refused expense', () => ems.expectNoButtons('Approve', 'Post Journal Entries'));
    await ems.press('Reset'); await ems.expectSaved('Expenses', id, { Status: 'Draft' }, 90_000); await ems.expectHidden('Refuse Reason');
  });
});

flow('HR-13', async (w) => {
  const { ems, stored, name, as, also } = w; const who = await me(w);
  const dep = name('closed team'); await ems.create('Departments', { 'Department Name': dep });
  const e = await employee(w, 'mandatory', { Department: dep });
  const t = await leaveType(w, 'casual', who, { 'Requires allocation': false });
  await as('HR Officer', async () => {
    await also('a public holiday cannot end before it starts', async () => { await ems.openNew('Public Holidays'); await ems.fill({ Name: name('wrong holiday'), 'Start Date': '2029-03-07', 'End Date': '2029-03-06' }); await ems.expectRefused(/earlier than the end date/i); await ems.closeErrors(); });
  });
  await ems.create('Mandatory Days', { Name: name('stock count'), 'Start Date': '2029-03-06', 'End Date': '2029-03-06', Departments: dep });
  await as('Employee', async () => {
    const r = await ems.create('Time Off', { Description: name('on the day'), Employee: e.n, 'Time Off Type': t, 'Request Start Date': '2029-03-06', 'Request End Date': '2029-03-06' });
    await ems.expectSaved('Time Off', r, { Status: 'Refused', 'Refused because': /Mandatory Day/i }, 90_000);
  });
});

flow('HR-14', async (w) => {
  const { ems, as, also } = w;
  const e = await employee(w, 'unseen');
  await as('POS Cashier', async () => {
    await ems.openList('Sessions');
    for (const s of ['Employees', 'Time Off', 'Allocations', 'Applicants', 'Expenses', 'Attendances', 'Job Positions', 'My Profile']) await also(`${s} is closed`, async () => { await ems.openList('Sessions'); await ems.expectNotInMenu(s); await ems.expectNoAccess(s); });
  });
});

flow('HR-15', async (w) => {
  const { ems, name, as, also } = w;
  const emp = await claimant(w);
  const t = await leaveType(w, 'seen', '', { 'Requires allocation': false, 'Time Off Validation': "By Employee's Approver", Approval: 'None needed' });
  const leave = await ems.create('Time Off', { Description: name('seen leave'), Employee: emp, 'Time Off Type': t, 'Request Start Date': '2027-08-24', 'Request End Date': '2027-08-24' });
  const app = await ems.create('Applicants', { "Applicant's Name": name('seen applicant') });
  const x = await ems.create('Expenses', expense(w, emp, 'seen expense'));
  await ems.expectSaved('Expenses', x, { Total: 108 }, 90_000); await ems.press('Submit'); await ems.expectSaved('Expenses', x, { Status: 'Submitted' }, 90_000);
  await as('CEO', async () => {
    for (const s of ['Time Off', 'Allocations', 'Applicants', 'Expenses', 'Attendances', 'Departments', 'Job Positions']) await also(`${s}: CEO cannot add`, async () => { await ems.openList(s); await ems.expectCannotAdd(); });
    await also('no button and no delete on a leave request', async () => { await ems.open('Time Off', leave); expect(await ems.buttons()).toEqual([]); await ems.expectCannotDelete().catch(e => { if (!/offers something|menu of the record is open|moreBtn/.test(e.message)) throw e; }); });
    await also('no button on an applicant', async () => { await ems.open('Applicants', app); expect(await ems.buttons()).toEqual([]); });
    await also('only Approve and Refuse on an expense', async () => { await ems.open('Expenses', x); expect((await ems.buttons()).sort()).toEqual(['Approve', 'Refuse']); });
  });
});

flow('HR-16', async ({ ems, as, also }) => {
  await as('Attendance Tablet', async () => {
    await ems.openList('Check In', 'Shared Tablet');
    await also('the tablet menu has no leave, expense or applicant screens', () => ems.expectNotInMenu('Time Off', 'Expenses', 'Applicants', 'Attendances', 'Departments'));
    await also('no analysis page for the tablet', async () => { await ems.expectNoAccess('Time Off Overview'); });
    await also('no Time Off for the tablet', () => ems.expectNoAccess('Time Off'));
  });
  const pages: [string, string, string][] = [['Time Off Officer', 'Time Off Overview', 'Recruitment Analysis'], ['Recruiter', 'Recruitment Analysis', 'Expenses Analysis'], ['Expenses Administrator', 'Expenses Analysis', 'Time Off Overview']];
  for (const [role, yes, no] of pages) await also(`${role}: ${yes} opens, ${no} does not`, () => as(role, async () => {
    await ems.openList(yes); await expect(ems.page).toHaveURL(new RegExp(ems.cur.id)); await expect(ems.page.getByText(yes).first()).toBeVisible();
    await ems.expectNoAccess(no);
  }));
});

blocked('HR-17');
