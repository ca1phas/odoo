// ═══ part 1
// Evening half: steps 1 to 4, between 16:00 and 23:00. The job of 02:50 works on what it leaves; part 2 (steps 5 and 6) is for the next morning after 09:00.
S.names = S.names || {client: T.name('Night Client'), consultant: T.name('Night Consultant'), service: T.name('night consulting'), ref: T.name('night project'), second: T.name('project without order')};
S.days = S.days || {evening: T.day(0), morning: T.day(1)};
const N = S.names, D = S.days, num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
const press = async (c, name, opts) => { const p = await ems.press(name, opts); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const still = async id => (await api.get('Projects', id, ['Still to Invoice']))['Still to Invoice'];

await T.step(1, async c => {
  if (!S.client) { const r = await ems.create('Contacts', {'Name': N.client, 'Country': 'Malaysia'}, 'Contacts'); c.saved('customer', r); S.client = r.rowId; }
  if (!S.consultant) { const r = await ems.create('Employees', {'Employee Name': N.consultant, 'Hourly Cost': 40}, 'Employees'); c.saved('employee', r); S.consultant = r.rowId; }
  if (!S.service) { const r = await ems.create('Products', {'Name': N.service, 'Product Type': 'Service', 'Unit': 'Hours', 'Sales Price': 150, 'Sales Taxes': '8% S', 'Invoicing Policy': 'Delivered quantities', 'Track Service': 'From timesheets', 'Create on Order': 'Project & Task'}, 'Products'); c.saved('service', r); S.service = r.rowId; }
  await c.rec('Products', T.need('service'), {'Product Type': 'Service', 'Unit': 'Hours', 'Sales Price': 150, 'Sales Taxes': '8% S', 'Invoicing Policy': 'Delivered quantities', 'Track Service': 'From timesheets', 'Create on Order': 'Project & Task'}); await c.lines('Products', S.service, 'Variants', [{'Product': N.service}], {secs: 60});
  if (!S.order) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.client, 'Customer Reference': N.ref}); await ems.addRow('Order Lines', {'Product': N.service, 'Quantity': 10}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
  if (S.invoice) { c.eq('Still to Invoice within two minutes after Confirm, read at that time', S.still1 ?? '', 1620); return; }                    // sent again after step 2: these figures are no longer the first ones
  await c.until('Orders', T.need('order'), {'Untaxed Amount': 1500, 'Tax': 120, 'Total': 1620}, 60); S.orderNo = (await api.get('Orders', S.order, ['Number'])).Number;
  if ((await api.get('Orders', S.order, ['Status'])).Status === 'Quotation') { await ems.open('Orders', S.order); await press(c, 'Confirm'); } await c.until('Orders', S.order, {'Status': 'Sales Order'}, 90);
  const p = await poll(() => api.find('Projects', '', ['Name', 'Timesheets'], {where: {'Customer': S.client}}), v => v && v.length, 120); c.eq('projects of the customer', (p || []).filter(x => x.Name !== N.second).length, 1); S.project = (p || []).find(x => x.Name !== N.second)?._rowid; S.projectName = (p || []).find(x => x._rowid === S.project)?.Name;
  const t = await poll(() => api.find('Tasks', '', ['Title', 'Allocated Time'], {where: {'Project': T.need('project')}}), v => v && v.length, 120); c.eq('tasks', (t || []).length, 1); S.task = t[0]._rowid; await c.until('Tasks', S.task, {'Allocated Time': 10}, 60);
  await poll(() => still(S.project), v => num(v) === 1620, 120); S.still1 = await still(S.project); c.eq('Still to Invoice within two minutes after Confirm', S.still1, 1620); await ems.open('Projects', S.project); await c.form({'Still to Invoice': 1620});
}, {limit: 420});

await T.step(2, async c => {
  if (!S.hours) { await ems.open('Tasks', T.need('task')); await ems.tab('Timesheets').catch(() => {}); const r = await ems.addRow('Timesheets', {'Date': D.evening, 'Employee': N.consultant, 'Description': T.name('talk with the client'), 'Quantity': 4}); c.saved('hours', r); S.hours = r.rowId || (await poll(() => api.related('Tasks', S.task, 'Timesheets', ['Quantity'])))[0]?._rowid; }
  await c.until('Analytic Lines', T.need('hours'), {'Date': D.evening, 'Quantity': 4, 'Employee': N.consultant, 'Project': S.projectName, 'Sales Order Item': /\S/}, 90); await c.until('Orders', S.order, {'Invoice Status': 'To Invoice'}, 90); await c.lines('Orders', S.order, 'Order Lines', [{'Quantity': 10, 'Quantity Delivered': 4}], {secs: 60});
  if (!S.invoice) { await ems.open('Orders', S.order); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.invoice = (await poll(() => api.related('Orders', S.order, 'Invoices', [])))[0]?._rowid; }
  await c.until('Invoices', T.need('invoice'), {'Type': 'Customer Invoice', 'Untaxed Amount': 600, 'Tax': 48, 'Total': 648}, 90); await c.lines('Invoices', S.invoice, 'Lines', [{'Quantity': 4, 'Unit Price': 150, 'Subtotal': 600}], {secs: 30});
  if ((await api.get('Invoices', S.invoice, ['Status'])).Status === 'Draft') { await sleep(6000); await ems.open('Invoices', S.invoice); await press(c, 'Confirm'); } await c.until('Invoices', S.invoice, {'Status': 'Posted', 'Number': /^INV/, 'Total': 648}, 90);
  await c.until('Projects', T.need('project'), {'Still to Invoice': 972}, 120); await ems.open('Projects', S.project); await c.form({'Still to Invoice': 972});
}, {limit: 480});

await T.step(3, async c => {
  if (num((await api.get('Orders', T.need('order'), ['Untaxed Amount']))['Untaxed Amount']) !== 1800) { await ems.open('Orders', S.order); await ems.editRow('Order Lines', 1, {'Quantity': 12}); c.saved('order with 12 hours', await ems.save()); S.changedAt = Date.now(); }
  await c.until('Orders', S.order, {'Untaxed Amount': 1800, 'Tax': 144, 'Total': 1944}, 90); await poll(() => still(T.need('project')), v => num(v) === 1296, Math.max(5, 125 - (Date.now() - (S.changedAt || 0)) / 1000));
  S.stillEvening = num(await still(S.project)); await c.rec('Orders', S.order, {'Amount to Invoice (MYR)': 1296}); c.saw(`Still to Invoice of the project two minutes after the change: ${S.stillEvening} (right is 1,296.00); the flow asks to write it down, the job of 02:50 has to put it right`);
}, {limit: 300});

await T.step(4, async c => {
  if (!S.second) { const r = await ems.create('Projects', {'Name': N.second, 'Customer': N.client}, 'Projects'); c.saved('project by hand', r); S.second = r.rowId; await sleep(8000); }
  await c.rec('Projects', T.need('second'), {'Name': N.second, 'Customer': N.client, 'Still to Invoice': zero}); c.eq('orders of it', (await api.related('Projects', S.second, 'Sales Orders', [])).length, 0); await ems.open('Projects', S.second); await c.form({'Still to Invoice': zero});
  // a second order of the same service for another customer, confirmed and then left alone over the night: the figure of its project is what the job of 02:50 has to bring (step 5)
  if (!S.names.client2) S.names = {...S.names, client2: T.name('Night Client two'), ref2: T.name('night project two')}; const M = S.names;
  if (!S.client2) { const r = await ems.create('Contacts', {'Name': M.client2, 'Country': 'Malaysia'}, 'Contacts'); c.saved('second customer', r); S.client2 = r.rowId; }
  if (!S.order2) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': M.client2, 'Customer Reference': M.ref2}); await ems.addRow('Order Lines', {'Product': M.service, 'Quantity': 5}); const r = await ems.submit(); c.saved('second quotation', r); S.order2 = r.rowId; }
  await c.until('Orders', T.need('order2'), {'Untaxed Amount': 750, 'Tax': 60, 'Total': 810}, 60);
  if ((await api.get('Orders', S.order2, ['Status'])).Status === 'Quotation') { await sleep(6000); await ems.open('Orders', S.order2); await press(c, 'Confirm'); } await c.until('Orders', S.order2, {'Status': 'Sales Order', 'Project': /\S/, 'Amount to Invoice (MYR)': 810}, 120);
  const q = await poll(() => api.find('Projects', '', ['Name'], {where: {'Customer': S.client2}}), v => v && v.length, 60); c.eq('projects of the second customer', (q || []).length, 1); S.project2 = q[0]?._rowid; if (S.still2Evening === undefined) { await poll(() => still(T.need('project2')), v => num(v) === 810, 120); S.still2Evening = await still(S.project2); }
  c.saw(`Still to Invoice of the second order's project two minutes after Confirm: "${S.still2Evening}" (right is 810.00)`);
}, {limit: 420, again: S.still2Evening === undefined || !S.logged4}); S.logged4 = true;

// ═══ part 2
// Morning half: steps 5 and 6, on the day after the evening half, after 09:00. All it needs stands in S (names, days, ids, and what was read in the evening).
// Run it, with the same tag:  sed '1,/═══ part 2$/d' tests/extra/E2E-NEW-05.js | ./t extra2b E2E-NEW-05 --part 2 -s 230
const N = S.names, D = S.days, night = `${D.morning} 00:00`, num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
const still = async id => (await api.get('Projects', id, ['Still to Invoice']))['Still to Invoice'];
// the run history (read only)
const sh = (file, ...args) => process.getBuiltinModule('child_process').execFileSync('python3', [`${L.ROOT}/${file}`, ...args], {maxBuffer: 2e7}).toString().split('\n').filter(l => /^\d{4}-\d\d-\d\d \d\d:/.test(l));
if (!T.upto && T.day(0) < D.morning) throw new Error(`this half is for ${D.morning}, after 09:00`);

await T.step(5, async c => {
  await c.rec('Orders', T.need('order'), {'Total': 1944, 'Amount to Invoice (MYR)': 1296}); await c.rec('Projects', T.need('project'), {'Still to Invoice': 1296}); await ems.open('Projects', S.project); await c.form({'Still to Invoice': 1296});
  await c.rec('Projects', T.need('second'), {'Still to Invoice': zero}); await ems.open('Projects', S.second); await c.form({'Still to Invoice': zero});
  c.eq("Still to Invoice of the second order's project, which the job had to bring", await still(T.need('project2')), 810); await ems.open('Projects', S.project2); await c.form({'Still to Invoice': 810});
  c.saw(`in the evening: ${S.stillEvening} on the project of the order, "${S.still2Evening}" on the project of the second order; last changed ${(await api.get('Projects', S.project2, ['Last Modified Time']))['Last Modified Time']}`);
}, {limit: 180});

await T.step(6, async c => {
  const r = sh('hist.py', '--since', night, '--wf', '6b2b7e67fde3866cd80928ec', '--status', 'all'); c.eq('runs of the job since midnight', r.length, 1); c.ok('at 02:50 and done', (r[0] || '').startsWith(`${D.morning} 02:50`) && / \| done \| /.test(r[0] || ''), r.map(l => l.slice(0, 26)).join(' ; '));
  const bad = sh('hist.py', '--since', night, '--wf', '6b2b7e6cfde3866cd8093728'); c.eq('runs it started that failed or stopped', bad.map(l => l.slice(0, 140)).join(' ; '), '');
  const all = sh('hist.py', '--since', night, '--until', `${D.morning} 03:20`, '--wf', '6b2b7e6cfde3866cd8093728', '--status', 'all', '--every'), own = all.filter(l => l.includes(S.orderNo) || l.includes(N.ref2)); c.ok('it started a run for each project with orders', all.length > 0 && all.every(l => / \| done \| /.test(l)), `${all.length} runs, ${all.filter(l => / \| done \| /.test(l)).length} done`); c.eq('runs for the two projects of this flow', own.length, 2);
}, {limit: 180});
