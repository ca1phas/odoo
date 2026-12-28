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
