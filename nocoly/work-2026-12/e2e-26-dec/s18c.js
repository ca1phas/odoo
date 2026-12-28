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
