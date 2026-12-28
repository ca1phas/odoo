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
