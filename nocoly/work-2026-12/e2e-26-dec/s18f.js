await T.step(10, async c => {
  const own = {'HR Officer': ['Employees', 'Departments', 'Job Positions'], 'Time Off Officer': ['Time Off', 'Allocations'], 'Recruiter': ['Applicants', 'Job Positions'], 'Fleet Manager': ['Vehicles', 'Contracts', 'Services']};
  want(c, 'each changes the lists of its module', Object.entries(own).flatMap(([r, ws]) => ws.filter(w => !/E/.test(rt(r, w))).map(w => `${r}: ${w} ${rt(r, w)}`)));
  const priv = ['Hourly Cost', 'Birthday', 'Identification No', 'Bank Account'], h = r => R[r].sheets.Employees ? R[r].sheets.Employees.hidden : [];
  want(c, 'private fields open to HR Officer', priv.filter(f => h('HR Officer').includes(f)));
  want(c, 'closed in every other role that sees Employees', all.filter(r => r !== 'HR Officer' && open(r, 'Employees')).flatMap(r => priv.filter(f => !h(r).includes(f)).map(f => r + ': ' + f)));
  want(c, 'wages (Employee Versions) open to HR Officer only', all.filter(r => r !== 'HR Officer' && open(r, 'Employee Versions')));
});
await T.step(11, async c => {
  const twelve = ['Sales Manager', 'Accounting Administrator', 'Inventory Administrator', 'Purchase Administrator', 'Manufacturing Administrator', 'Project Administrator', 'POS Manager', 'Maintenance Manager', 'Fleet Manager', 'HR Officer', 'Recruiter', 'Time Off Officer'];
  const has = all.filter(r => pages(r).includes('Settings'));
  want(c, 'the twelve roles open Settings', twelve.filter(r => !has.includes(r))); c.eq('no other role opens Settings', has.filter(r => !twelve.includes(r)).join(), '');
  const who = v => all.filter(r => r !== 'CEO' && deckViews(r).includes(v)).sort().join();
  c.eq('CRM', who('CRM'), ['Sales Manager', 'Salesperson - Personal Pipeline'].sort().join()); c.eq('Sales', who('Sales'), ['Sales Manager', 'Salesperson - Personal Pipeline'].sort().join()); c.eq('Recruitment', who('Recruitment'), 'Recruiter');
  c.eq('Point of Sale', who('Point of Sale'), 'POS Cashier,POS Manager'); c.eq('Purchase', who('Purchase'), 'Purchase Administrator,Purchase User'); c.eq('Fleet', who('Fleet'), 'Fleet Manager'); c.eq('Invoicing', who('Invoicing'), ['Accounting Administrator', 'Accountant', 'Invoicing', 'Accounting Read-only'].sort().join());
  c.eq('CEO has all sixteen', deckViews('CEO').filter(v => v !== 'All').length, 16); c.saw(['Inventory', 'Repairs', 'Manufacturing', 'Maintenance', 'Expenses', 'Employees', 'Time Off', 'Project'].map(v => v + ': ' + who(v)).join(' / '));
});
await T.step(12, async c => {
  want(c, 'no business role imports or shares (role)', all.filter(r => R[r].gen.imp || R[r].gen.share));
  want(c, 'nor in any list it may open', all.flatMap(r => lists(r).filter(w => R[r].sheets[w].imp || R[r].sheets[w].share).map(w => r + ': ' + w)));
});
