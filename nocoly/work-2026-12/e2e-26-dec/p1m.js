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

