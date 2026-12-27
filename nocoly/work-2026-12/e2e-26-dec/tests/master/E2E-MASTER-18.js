// ═══ part 1
const p = ems.page, fs = process.getBuiltinModule('fs'), FILE = ems.dir + '/E2E-MASTER-18-roles.json';
let sum, det = null; const h = async r => { try { if (/GetAppRoleSummary/.test(r.url())) { const j = await r.json(); sum = (j.data || j).roleInfos; } if (/GetRoleDetail/.test(r.url())) det = (await r.json()).data; } catch (e) { /* not json */ } }; p.on('response', h);
const off = x => !!(x && x.enable);
const slim = d => ({ name: d.name, permissionWay: d.permissionWay, users: (d.userIds || []).length, gen: {add: off(d.generalAdd), share: off(d.gneralShare), imp: off(d.generalImport), exp: off(d.generalExport)},
  sheets: Object.fromEntries((d.sheets || []).map(s => [s.sheetName, {add: s.canAdd, r: s.readLevel, e: s.editLevel, d: s.removeLevel, views: s.views.filter(v => v.canRead).map(v => v.viewName), vedit: s.views.filter(v => v.canRead && v.canEdit).map(v => v.viewName), vdel: s.views.filter(v => v.canRead && v.canRemove).map(v => v.viewName), hidden: (s.fields || []).filter(f => f.notRead).map(f => f.fieldName), locked: (s.fields || []).filter(f => f.notEdit).map(f => f.fieldName), off: s.unableCustomButtons || [], imp: off(s.worksheetImport), exp: off(s.worksheetExport), share: off(s.worksheetShareView) || off(s.recordShare)}])),
  pages: (d.pages || []).filter(x => x.checked).map(x => x.name) });
try {
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/role', true); await p.getByText('Role', {exact: true}).first().waitFor({timeout: 30000}); await p.getByText('Role', {exact: true}).first().click(); for (let i = 0; i < 40 && !sum; i++) await sleep(500); await sleep(2000);
  const names = (sum || []).map(x => x.name).filter(n => !['Administrator', 'Operator', 'Developer'].includes(n)); S.roleNames = (sum || []).map(x => x.name); S.sum = (sum || []).map(x => ({name: x.name, n: x.totalCount ?? x.count}));
  let all = fs.existsSync(FILE) && S.partial ? JSON.parse(fs.readFileSync(FILE)) : {}; const t0 = Date.now(), missed = [];
  for (const n of names) { if (all[n]) continue; if (Date.now() - t0 > 170000) break; det = null; const el = p.getByText(n, {exact: true}).first(); await el.scrollIntoViewIfNeeded().catch(() => {}); await el.click({timeout: 8000}).catch(() => {}); await sleep(500); const nc = p.getByText('Not create', {exact: true}); if (await nc.count() && await nc.first().isVisible()) { await nc.first().click(); await sleep(1500); if (!(det && det.name === n)) await el.click({timeout: 8000}).catch(() => {}); } for (let i = 0; i < 30 && !(det && det.name === n); i++) await sleep(400); if (det && det.name === n) all[n] = slim(det); else missed.push(n); }
  fs.writeFileSync(FILE, JSON.stringify(all)); S.partial = 1; log(`roles listed ${names.length}, read ${Object.keys(all).length}, missed: ${missed.join() || 'none'}`);
} finally { p.off('response', h); }

// ═══ part 2
const fs = process.getBuiltinModule('fs'), R = JSON.parse(fs.readFileSync(ems.dir + '/E2E-MASTER-18-roles.json')), MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1);
const open = (r, n) => { const s = (R[r] || {sheets: {}}).sheets[n]; return !!s && (s.views.length > 0 || s.add); };
const rt = (r, n) => { const s = R[r].sheets[n]; if (!s || (!s.views.length && !s.add)) return '-'; return (s.add ? 'A' : '') + (s.e && s.vedit.length ? (s.e === 100 ? 'E' : 'Eo') : '') + (s.d && s.vdel.length ? (s.d === 100 ? 'D' : 'Do') : '') || 'see'; };
const lists = r => Object.keys(R[r].sheets).filter(n => open(r, n)), changing = r => lists(r).filter(n => rt(r, n) !== 'see');
const bid = (ws, name) => (L.wsMeta(ws).btns.find(b => b.name === name) || {}).btnId;
const shut = (r, ws, name) => { const id = bid(ws, name); if (!id) return 'no button ' + name; return JSON.stringify((R[r].sheets[ws] || {off: []}).off).includes(id); };
const all = Object.keys(R), pages = r => R[r].pages;
const want = (c, label, bad) => c.ok(label, !bad.length, bad.join('; ').slice(0, 300) || 'as expected');
const each = (rs, ws, ok) => rs.flatMap(r => ws.filter(w => !ok(rt(r, w))).map(w => `${r}: ${w} ${rt(r, w)}`));
const view = x => x === 'see', closedOrSee = x => x === '-' || x === 'see', full = x => /A/.test(x) && /E(?!o)/.test(x);
const deckViews = r => ((R[r].sheets['Operation Deck'] || {views: []}).views);
await T.step(1, async c => {
  const r = 'Product Manager', mine = ['Products', 'Product Variants', 'Product Categories', 'Units & Packagings', 'Packaging Barcodes', 'Attributes', 'Product Tags', 'Product Combos', 'Vendor Pricelists', 'Pricelists', 'Price Rules'];
  want(c, 'adds, changes, deletes the product lists', each([r], mine, x => x === 'AED'));
  want(c, 'no right on orders, stock or accounting documents', ['Orders', 'Order Lines', 'Purchase Orders', 'Transfers', 'Stock', 'Stock Moves', 'Invoices', 'Payments', 'Journal Items', 'Bank Transactions'].filter(w => open(r, w)));
  want(c, 'nothing else is changed', changing(r).filter(w => !mine.includes(w) && !['Attribute Values', 'Product Attribute Lines', 'Template Attribute Values', 'Combo Items'].includes(w)));
  c.saw('pages of Product Manager: ' + pages(r).join() + '; it sees ' + lists(r).filter(w => rt(r, w) === 'see').join());
});
await T.step(2, async c => {
  want(c, 'Member sees Contacts, Products, Product Variants and own Activities only', lists('Member').filter(w => !['Operation Deck', 'Contacts', 'Products', 'Product Variants', 'Activities'].includes(w)));
  want(c, 'only see', each(['Member'], ['Contacts', 'Products', 'Product Variants'], view)); c.eq('own activities', rt('Member', 'Activities'), /Eo/); c.ok('no other page, deck Contacts only', !pages('Member').length && deckViews('Member').join() === 'Contacts', pages('Member').join() + ' / ' + deckViews('Member').join());
  want(c, 'no import, export or share', lists('Member').filter(w => { const s = R.Member.sheets[w]; return s.imp || s.exp || s.share; }));
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/role', true); await ems.page.getByText('Administrator', {exact: false}).first().waitFor({timeout: 30000}); await sleep(4000);
  const rows = (await ems.page.locator('body').innerText()).split('\n').map(x => x.trim()).filter(Boolean); const t = rows.join(' | '); c.saw('user list: ' + t.slice(t.indexOf('Joined At'), t.indexOf('Joined At') + 420));
}, {limit: 150});
await T.step(3, async c => {
  const r = 'CEO'; c.ok('no Settings, no MyInvois Setup', !pages(r).includes('Settings') && !lists(r).includes('MyInvois Setup') && !pages(r).includes('MyInvois Setup'), pages(r).join()); c.eq('operation deck pages', deckViews(r).filter(v => v !== 'All').length, 16); c.ok('sees the lists (about 200)', lists(r).length >= 198, lists(r).length);
  want(c, 'changes only own activities and accounting reports', changing(r).filter(w => !['Activities', 'Accounting Reports'].includes(w)));
  c.ok('may approve orders, expenses, time off', [['Purchase Orders', 'Approve Order'], ['Expenses', 'Approve'], ['Time Off', 'Approve'], ['Time Off', 'Validate']].every(([w, b]) => shut(r, w, b) === false), JSON.stringify([shut(r, 'Purchase Orders', 'Approve Order'), shut(r, 'Expenses', 'Approve'), shut(r, 'Time Off', 'Approve'), shut(r, 'Time Off', 'Validate')]));
  const h = R[r].sheets['Employees'].hidden; c.ok('contracts, wages and private fields closed', !open(r, 'Employee Versions') && ['Hourly Cost', 'Birthday', 'Private Email'].every(f => h.includes(f)), `Employee Versions ${rt(r, 'Employee Versions')}; ${h.length} hidden fields`);
});

// ═══ part 3
const fs = process.getBuiltinModule('fs'), R = JSON.parse(fs.readFileSync(ems.dir + '/E2E-MASTER-18-roles.json')), MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1);
const open = (r, n) => { const s = (R[r] || {sheets: {}}).sheets[n]; return !!s && (s.views.length > 0 || s.add); };
const rt = (r, n) => { const s = R[r].sheets[n]; if (!s || (!s.views.length && !s.add)) return '-'; return (s.add ? 'A' : '') + (s.e && s.vedit.length ? (s.e === 100 ? 'E' : 'Eo') : '') + (s.d && s.vdel.length ? (s.d === 100 ? 'D' : 'Do') : '') || 'see'; };
const lists = r => Object.keys(R[r].sheets).filter(n => open(r, n)), changing = r => lists(r).filter(n => rt(r, n) !== 'see');
const bid = (ws, name) => (L.wsMeta(ws).btns.find(b => b.name === name) || {}).btnId;
const shut = (r, ws, name) => { const id = bid(ws, name); if (!id) return 'no button ' + name; return JSON.stringify((R[r].sheets[ws] || {off: []}).off).includes(id); };
const all = Object.keys(R), pages = r => R[r].pages;
const want = (c, label, bad) => c.ok(label, !bad.length, bad.join('; ').slice(0, 300) || 'as expected');
const each = (rs, ws, ok) => rs.flatMap(r => ws.filter(w => !ok(rt(r, w))).map(w => `${r}: ${w} ${rt(r, w)}`));
const view = x => x === 'see', closedOrSee = x => x === '-' || x === 'see', full = x => /A/.test(x) && /E(?!o)/.test(x);
const deckViews = r => ((R[r].sheets['Operation Deck'] || {views: []}).views);
await T.step(4, async c => {
  const AC = ['Accounting Administrator', 'Accountant', 'Invoicing', 'Accounting Read-only'];
  c.ok('all four open Invoice Analysis', AC.every(r => pages(r).includes('Invoice Analysis')), AC.map(r => r + ':' + pages(r).includes('Invoice Analysis')).join());
  const billing = ['Accounting Reports', 'Journal Items', 'Report Lines']; const inv = MENU.filter(x => ['Invoicing', 'Analytic Accounting'].includes(x.section) && x.type === 0).map(x => x.name); c.saw('Invoicing lacks Accounting Reports, Journal Items, Report Lines, as the billing group of Odoo does'); want(c, 'see the lists of Invoicing and Analytic Accounting', AC.flatMap(r => inv.filter(n => !open(r, n) && !(r === 'Invoicing' && billing.includes(n))).map(n => r + ': ' + n)));
  want(c, 'accounts, taxes, currencies changed by the accounting administrator only', all.filter(r => r !== 'Accounting Administrator').flatMap(r => ['Chart of Accounts', 'Taxes', 'Currencies'].filter(w => !closedOrSee(rt(r, w))).map(w => `${r}: ${w} ${rt(r, w)}`)));
  want(c, 'Read-only changes no document', changing('Accounting Read-only').filter(w => !['Activities', 'Accounting Reports'].includes(w)));
  want(c, 'only Accounting Administrator exports', all.filter(r => r !== 'Accounting Administrator' && lists(r).some(w => R[r].sheets[w].exp)));
});
await T.step(5, async c => {
  const P = 'Salesperson - Personal Pipeline', M = 'Sales Manager';
  want(c, 'the salesperson changes own leads and orders only', each([P], ['Leads', 'Orders'], x => /Eo/.test(x))); c.ok('reads own invoice lines through My Invoice Lines only', R[P].sheets['Invoice Lines'].views.join() === 'My Invoice Lines' && rt(P, 'Invoice Lines') === 'see', R[P].sheets['Invoice Lines'].views.join() + ' ' + rt(P, 'Invoice Lines'));
  want(c, 'the manager changes all leads and orders', each([M], ['Leads', 'Orders'], x => /E(?!o)/.test(x))); want(c, 'manager adds, changes, deletes delivery methods and price rules', each([M], ['Delivery Methods', 'Delivery Price Rules'], x => /^AED$/.test(x)));
  c.ok('and may archive delivery methods', shut(M, 'Delivery Methods', 'Archive') === false, shut(M, 'Delivery Methods', 'Archive')); c.ok('manager opens Sales Performance', pages(M).some(x => /Sales Performance/.test(x)), pages(M).join());
  want(c, 'neither sees Payments or Journal Items', [P, M].flatMap(r => ['Payments', 'Journal Items'].filter(w => open(r, w)).map(w => r + ': ' + w)));
});
await T.step(6, async c => {
  const PU = ['Purchase User', 'Purchase Administrator']; want(c, 'see Reordering Rules and Packaging Barcodes, no change', each(PU, ['Reordering Rules', 'Packaging Barcodes'], view));
  want(c, 'Order, Snooze, Automate, Archive closed', PU.flatMap(r => ['Order', 'Snooze', 'Automate', 'Archive'].filter(b => shut(r, 'Reordering Rules', b) !== true).map(b => `${r}: ${b} ${shut(r, 'Reordering Rules', b)}`)));
  want(c, 'bills only through the view Bills', PU.filter(r => R[r].sheets['Invoices'].views.join() !== 'Bills').map(r => r + ': ' + R[r].sheets['Invoices'].views.join()));
  want(c, 'Bank Accounts and Price Rules only seen', each(PU, ['Bank Accounts'], view).concat(each(PU, ['Price Rules'], closedOrSee)));
});

// ═══ part 4
const fs = process.getBuiltinModule('fs'), R = JSON.parse(fs.readFileSync(ems.dir + '/E2E-MASTER-18-roles.json')), MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1);
const open = (r, n) => { const s = (R[r] || {sheets: {}}).sheets[n]; return !!s && (s.views.length > 0 || s.add); };
const rt = (r, n) => { const s = R[r].sheets[n]; if (!s || (!s.views.length && !s.add)) return '-'; return (s.add ? 'A' : '') + (s.e && s.vedit.length ? (s.e === 100 ? 'E' : 'Eo') : '') + (s.d && s.vdel.length ? (s.d === 100 ? 'D' : 'Do') : '') || 'see'; };
const lists = r => Object.keys(R[r].sheets).filter(n => open(r, n)), changing = r => lists(r).filter(n => rt(r, n) !== 'see');
const bid = (ws, name) => (L.wsMeta(ws).btns.find(b => b.name === name) || {}).btnId;
const shut = (r, ws, name) => { const id = bid(ws, name); if (!id) return 'no button ' + name; return JSON.stringify((R[r].sheets[ws] || {off: []}).off).includes(id); };
const all = Object.keys(R), pages = r => R[r].pages;
const want = (c, label, bad) => c.ok(label, !bad.length, bad.join('; ').slice(0, 300) || 'as expected');
const each = (rs, ws, ok) => rs.flatMap(r => ws.filter(w => !ok(rt(r, w))).map(w => `${r}: ${w} ${rt(r, w)}`));
const view = x => x === 'see', closedOrSee = x => x === '-' || x === 'see', full = x => /A/.test(x) && /E(?!o)/.test(x);
const deckViews = r => ((R[r].sheets['Operation Deck'] || {views: []}).views);
await T.step(7, async c => {
  const set = ['POS Configs', 'POS Payment Methods', 'POS Categories', 'Coins & Bills', 'POS Notes', 'POS Presets', 'POS Printers'];
  want(c, 'the cashier only sees the set-up', each(['POS Cashier'], set, closedOrSee)); want(c, 'the POS Manager changes it', each(['POS Manager'], set, full));
  c.ok('the cashier works at the till', /A/.test(rt('POS Cashier', 'POS Orders')) && /E/.test(rt('POS Cashier', 'Sessions')), rt('POS Cashier', 'POS Orders') + ' ' + rt('POS Cashier', 'Sessions'));
  want(c, 'both see Packaging Barcodes and Units', ['POS Cashier', 'POS Manager'].flatMap(r => ['Packaging Barcodes', 'Units & Packagings'].filter(w => !open(r, w)).map(w => r + ': ' + w)));
  const IN = ['Inventory User', 'Inventory Administrator']; want(c, 'both work on transfers, counts, lots, packages', each(IN, ['Transfers', 'Stock', 'Lots & Serial Numbers', 'Packages'], full));
  const cfg = ['Warehouses', 'Routes', 'Reordering Rules', 'Landed Costs']; want(c, 'the user does not change warehouses, routes, reordering rules, landed costs', each(['Inventory User'], cfg, closedOrSee)); want(c, 'the administrator does', each(['Inventory Administrator'], cfg, full));
});
await T.step(8, async c => {
  const others = all.filter(r => !['Manufacturing Administrator', 'CEO'].includes(r) && open(r, 'Products'));
  c.ok('Compute Cost from Bill open to Manufacturing Administrator', open('Manufacturing Administrator', 'Products') && shut('Manufacturing Administrator', 'Products', 'Compute Cost from Bill') === false, shut('Manufacturing Administrator', 'Products', 'Compute Cost from Bill'));
  want(c, 'closed in every other business role', others.filter(r => shut(r, 'Products', 'Compute Cost from Bill') !== true)); c.ok('closed for CEO', shut('CEO', 'Products', 'Compute Cost from Bill') === true, shut('CEO', 'Products', 'Compute Cost from Bill'));
  want(c, 'set-up of manufacturing changed by the administrator only', all.filter(r => r !== 'Manufacturing Administrator').flatMap(r => ['Work Centers', 'Operations', 'Work Center Tags', 'Productivity Losses'].filter(w => !closedOrSee(rt(r, w))).map(w => `${r}: ${w} ${rt(r, w)}`)));
  const five = ['Maintenance Requests', 'Equipment', 'Maintenance Teams', 'Equipment Categories', 'Maintenance Stages']; want(c, 'Maintenance Manager has the five lists', five.filter(w => !open('Maintenance Manager', w))); c.eq('own activities', rt('Maintenance Manager', 'Activities'), /Eo/);
});
await T.step(9, async c => {
  const PA = 'Project Administrator'; c.ok('Project Administrator does not see Hourly Cost', !open(PA, 'Employees') || R[PA].sheets.Employees.hidden.includes('Hourly Cost'), rt(PA, 'Employees'));
  const TS = ['Timesheets - Own Timesheets', 'Timesheets - All Timesheets', 'Timesheets Administrator']; c.ok('timesheets go from own to all', /Eo/.test(rt(TS[0], 'Analytic Lines')) && TS.slice(1).every(r => /E(?!o)/.test(rt(r, 'Analytic Lines'))), TS.map(r => r + ' ' + rt(r, 'Analytic Lines')).join());
  const EX = ['Expenses - Team Approver', 'Expenses - All Approver', 'Expenses Administrator']; c.eq('team approver changes the expenses of the team (scope 30)', R[EX[0]].sheets.Expenses.e, 30); want(c, 'the others change all expenses', each(EX.slice(1), ['Expenses'], x => /E(?!o)/.test(x))); c.saw(EX.map(r => r + ' expense views: ' + R[r].sheets.Expenses.vedit.join()).join(' / '));
  want(c, 'only Expenses Administrator changes the limits', all.filter(r => !['Expenses Administrator', 'Accounting Administrator'].includes(r) && !closedOrSee(rt(r, 'Expense Limits'))).map(r => r + ' ' + rt(r, 'Expense Limits'))); c.eq('limits for the administrator', rt('Expenses Administrator', 'Expense Limits'), /E/);
  want(c, 'Employee changes own expenses, time off, timesheets, maintenance requests', each(['Employee'], ['Expenses', 'Time Off', 'Analytic Lines', 'Maintenance Requests'], x => /Eo/.test(x)));
});

// ═══ part 5
const fs = process.getBuiltinModule('fs'), R = JSON.parse(fs.readFileSync(ems.dir + '/E2E-MASTER-18-roles.json')), MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1);
const open = (r, n) => { const s = (R[r] || {sheets: {}}).sheets[n]; return !!s && (s.views.length > 0 || s.add); };
const rt = (r, n) => { const s = R[r].sheets[n]; if (!s || (!s.views.length && !s.add)) return '-'; return (s.add ? 'A' : '') + (s.e && s.vedit.length ? (s.e === 100 ? 'E' : 'Eo') : '') + (s.d && s.vdel.length ? (s.d === 100 ? 'D' : 'Do') : '') || 'see'; };
const lists = r => Object.keys(R[r].sheets).filter(n => open(r, n)), changing = r => lists(r).filter(n => rt(r, n) !== 'see');
const bid = (ws, name) => (L.wsMeta(ws).btns.find(b => b.name === name) || {}).btnId;
const shut = (r, ws, name) => { const id = bid(ws, name); if (!id) return 'no button ' + name; return JSON.stringify((R[r].sheets[ws] || {off: []}).off).includes(id); };
const all = Object.keys(R), pages = r => R[r].pages;
const want = (c, label, bad) => c.ok(label, !bad.length, bad.join('; ').slice(0, 300) || 'as expected');
const each = (rs, ws, ok) => rs.flatMap(r => ws.filter(w => !ok(rt(r, w))).map(w => `${r}: ${w} ${rt(r, w)}`));
const view = x => x === 'see', closedOrSee = x => x === '-' || x === 'see', full = x => /A/.test(x) && /E(?!o)/.test(x);
const deckViews = r => ((R[r].sheets['Operation Deck'] || {views: []}).views);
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
