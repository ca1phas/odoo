// ═══ part 1
S.names = S.names || {seg: T.name('segment'), key: T.name('key client'), ind: T.name('crafts'), co: T.name('Kedai Harmoni Sdn. Bhd.'), buyer: T.name('Aisyah'), ref: T.name('C1'), enq1: T.name('first enquiry'), enq2: T.name('second enquiry')};
S.tin = S.tin || 'C' + T.code('tin', 11, '0123456789'); S.coid = S.coid || T.code('coid', 12, '0123456789'); const N = S.names;
await T.step(1, async c => {
  if (!S.seg) { const r = await ems.create('Contact Tags', {'Name': N.seg, 'Color': 'Blue'}, 'Contact Tags'); c.saved('segment', r); S.seg = r.rowId; }
  if (!S.key) { const r = await ems.create('Contact Tags', {'Name': N.key, 'Category': N.seg}, 'Contact Tags'); c.saved('key client', r); S.key = r.rowId; }
  if (!S.ind) { const r = await ems.create('Industries', {'Name': N.ind}, 'Industries'); c.saved('industry', r); S.ind = r.rowId; }
  await c.until('Contact Tags', S.key, {'Complete Name': N.seg + ' / ' + N.key, 'Active': /1|on|true|Yes/i}, 60);
  await c.lines('Contact Tags', S.seg, 'Child Tags', [{'Name': N.key}], {secs: 30});
  await c.rec('Contact Tags', S.seg, {'Active': /1|on|true|Yes/i}); await c.rec('Industries', S.ind, {'Active': /1|on|true|Yes/i});
});
await T.step(2, async c => {
  await ems.startNew('Contacts', 'Contacts'); const r = await ems.submit(); c.refused('nothing typed', r, /Contacts require a name/i); await ems.cancelNew();
});
await T.step(3, async c => {
  if (!S.co) { const r = await ems.create('Contacts', {'Name': N.co, 'Email': 'harmoni@example.com', 'Phone': '03-2287 6543', 'Website': 'www.example.com', 'Tax ID': S.tin, 'Company ID': S.coid, 'Street': '12 Jalan Ampang', 'City': 'Ampang', 'ZIP': '68000', 'State': 'Selangor (MY)', 'Tags': [N.key], 'Salesperson': 'Boon Hong Chai (Travis)', 'Pricelist': 'Default', 'Customer Payment Terms': '30 Days', 'Reference': N.ref, 'Industry': N.ind}, 'Contacts'); c.saved('company', r); S.co = r.rowId; }
  await c.until('Contacts', S.co, {'Country': /^Malaysia/, 'Account Receivable': /^220100/, 'Account Payable': /^440100/}, 75);
  await c.until('Contacts', S.co, {'Phone': x => String(x).replace(/\s/g, '') === '+60322876543'}, 75);
  await ems.open('Contacts', S.co); c.ok('no Address Type on the company', !(await ems.visible('Address Type')), await ems.visible('Address Type'));
  await ems.tab('Invoicing'); await c.form({'Account Receivable': /^220100/, 'Account Payable': /^440100/});
});
await T.step(4, async c => {
  if (!S.buyer) { await ems.open('Contacts', T.need('co')); await ems.tab('Contacts'); const r = await ems.addRow('Contacts', {'Name': N.buyer, 'Job Position': 'Purchasing Manager', 'Email': 'aisyah@example.com'}); c.saved('buyer', r); S.buyer = r.rowId; }
  await c.until('Contacts', T.need('buyer'), {'Display Name': N.co + ', ' + N.buyer, 'Street': '12 Jalan Ampang', 'ZIP': '68000', 'City': 'Ampang', 'State': /^Selangor/, 'Country': /^Malaysia/, 'Tax ID': S.tin, 'Company ID': S.coid, 'Customer Payment Terms': '30 Days', 'Pricelist': /Default/, 'Industry': N.ind, 'Salesperson': /Travis/}, 75);
  await ems.open('Contacts', S.buyer); const tabs = await ems.page.locator('.hap-modal:visible, body').last().innerText();
  let has = true; try { await ems.tab('Invoicing'); } catch (e) { has = false; } c.ok('no tab Invoicing', !has, 'tab Invoicing ' + (has ? 'present' : 'absent'));
});
await T.step(5, async c => {
  if (!S.inv) { await ems.open('Contacts', T.need('co')); await ems.tab('Contacts'); const r = await ems.addRow('Contacts', {'Address Type': 'Invoice', 'Street': 'PO Box 88', 'City': 'Shah Alam'}); c.saved('invoice address', r); S.inv = r.rowId; }
  if (!S.dlv) { const r = await ems.create('Contacts', {'Company': N.co, 'Address Type': 'Delivery', 'Street': 'Lot 5 Jalan Pelabuhan', 'City': 'Port Klang', 'GLN': '9501101530003'}, 'Contacts'); c.saved('delivery address', r); S.dlv = r.rowId; }
  await c.until('Contacts', S.inv, {'Display Name': N.co + ', Invoice', 'Street': 'PO Box 88', 'City': 'Shah Alam', 'Tax ID': S.tin}, 75);
  // as in Odoo, an address added on the company's tab Contacts starts with the company's country; without one, orders get Foreign Trade and lose the sales tax
  await c.until('Contacts', S.inv, {'Country': /^Malaysia/}, 20);
  await c.until('Contacts', S.dlv, {'Display Name': N.co + ', Delivery', 'Street': 'Lot 5 Jalan Pelabuhan', 'City': 'Port Klang', 'Tax ID': S.tin, 'GLN': '9501101530003'}, 75);
  await ems.open('Contacts', S.inv); c.ok('no GLN on invoice address', !(await ems.visible('GLN')), 'GLN shown');
  await ems.open('Contacts', S.dlv); c.ok('GLN on delivery address', await ems.visible('GLN'), 'GLN hidden');
});
await T.step(6, async c => {
  const r = await ems.edit('Contacts', T.need('buyer'), {'Job Position': 'Head of Purchasing', 'Phone': '012-345 6789'}); c.saved('promotion', r);
  await c.until('Contacts', S.buyer, {'Job Position': 'Head of Purchasing', 'Phone': x => String(x).replace(/\s/g, '') === '+60123456789'}, 60);
  const p = (await api.get('Contacts', S.co, ['Phone'])).Phone; c.ok('company phone kept', String(p).replace(/\s/g, '') === '+60322876543', p);
});

// ═══ part 2
const N = S.names; const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const has = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).map(x => x['Display Name']); };
await T.step(7, async c => {
  for (const [what, word] of [['Tax ID', S.tin], ['Company ID', S.coid], ['phone', '+60322876543'], ['email', 'harmoni@example.com'], ['reference', N.ref]]) { const got = await has('Contacts', 'Contacts', word); c.ok('search by ' + what, got.includes(N.co), got.length + ' rows: ' + got.slice(0, 3).join(' | ')); }
  await ems.list('Contacts', 'Contacts');
  await page.locator('.conditionItem').filter({has: page.locator('[title="Company"]')}).locator('.hap-select').filter({visible: true}).first().click(); await sleep(1200); await page.keyboard.type(N.co); await sleep(2500);
  await page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').getByText(N.co, {exact: true}).last().click(); await sleep(3000);
  const r = await ems.listRows(''); await ems.shot('filter');
  const got = (Array.isArray(r) ? r : []).map(x => x['Display Name']); c.ok('filter lists the three', got.length === 3 && [N.buyer, 'Invoice', 'Delivery'].every(w => got.some(g => g.endsWith(w))), got.join(' | '));
});
await T.step(8, async c => {
  if (!S.myinv) { c.ok('listed as details missing before', (await has('Contacts', 'MyInvois: details missing', N.co)).includes(N.co), 'not listed');
    const m = (await api.find('MSIC Codes', '47191', ['Display Name', 'Code'])).find(x => String(x.Code) === '47191'); S.msic = m['Display Name'];
    const r = await ems.edit('Contacts', T.need('co'), {'ID Type': 'Business Registration Number', 'ID Number': S.coid, 'Ind. Classification': S.msic}); c.saved('ids', r); S.myinv = true; }
  for (const id of [S.buyer, S.inv, S.dlv]) await c.until('Contacts', id, {'ID Type': 'Business Registration Number', 'ID Number': S.coid, 'Ind. Classification': /47191/}, 75);
  await ems.open('Contacts', S.buyer); await ems.tab('Sales & Purchase');
  // ems.state calls a locked text box open: look at the lock of the control itself
  for (const f of ['ID Type', 'ID Number', 'Ind. Classification']) { const it = await ems.item(f); c.ok(f + ' grey on the buyer', (await it.loc.locator('.controlDisabled, .hap-select-disabled, .optionDisabled').count()) > 0, 'can be typed in'); }
  const after = await has('Contacts', 'MyInvois: details missing', N.co); c.ok('company gone from details missing', !after.includes(N.co), after.join(' | '));
});
await T.step(9, async c => {
  if (!S.q1) { await ems.startNew('Orders', 'Quotations & Orders'); const o = await Till.offers('Customer', N.co); const txt = JSON.stringify(o); S.offered = txt.slice(0, 600);
    c.ok('offers company, buyer, Invoice, Delivery', [N.co, N.co + ', ' + N.buyer, N.co + ', Invoice', N.co + ', Delivery'].every(w => txt.includes(w)), S.offered); c.not('nothing Unnamed', txt, 'Unnamed');
    await ems.fill({'Customer': N.co, 'Customer Reference': N.enq1}); const r = await ems.submit(); c.saved('quotation', r); S.q1 = r.rowId; }
  await c.until('Orders', T.need('q1'), {'Invoice Address': N.co + ', Invoice', 'Delivery Address': N.co + ', Delivery', 'Payment Terms': '30 Days', 'Pricelist': /Default/, 'Salesperson': /Travis/}, 75);
});
await T.step(10, async c => {
  if (!S.msg) { const r = await ems.edit('Contacts', T.need('co'), {'Message for Sales Order': 'ask for a purchase order number', 'Message for Stock Picking': 'ring before delivery'}); c.saved('messages', r); S.msg = true; }
  if (!S.q2) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.co + ', ' + N.buyer, 'Customer Reference': N.enq2}); const r = await ems.submit(); c.saved('second quotation', r); S.q2 = r.rowId; }
  await c.until('Orders', T.need('q2'), {'Sales Warning': /ask for a purchase order number/}, 75);
  await c.until('Contacts', S.co, {'Sales Order Count': 2}, 75); await c.until('Contacts', S.buyer, {'Sales Order Count': 1}, 75);
  const tabOf = async id => { await ems.open('Contacts', id); await ems.tab('Orders'); let r = []; for (let i = 0; i < 20 && !r.length; i++) { await sleep(1000); r = await ems.rows('Quotations and Orders').catch(() => []); } return r.map(x => x.Customer).sort(); };
  const co = await tabOf(S.co); c.ok('tab Orders of the company has both', co.length === 2 && co.includes(N.co) && co.includes(N.co + ', ' + N.buyer), co.join(' | '));
  const own = await tabOf(S.buyer); c.ok('tab Orders of the buyer has only hers', own.length === 1 && own[0] === N.co + ', ' + N.buyer, own.join(' | '));
});
await T.step(11, async c => {
  c.ok('under Customers', (await has('Contacts', 'Customers', N.co)).includes(N.co), 'missing');
  c.ok('not under Vendors', !(await has('Contacts', 'Vendors', N.co)).includes(N.co), 'listed');
});
