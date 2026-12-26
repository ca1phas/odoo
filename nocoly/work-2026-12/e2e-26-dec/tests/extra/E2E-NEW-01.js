// ═══ part 1
const me = 'Boon Hong Chai (Travis)', today = T.day(0);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
// EVENING half: steps 1 to 4, to be run between 16:00 and 23:00. The night jobs of 00:05, 00:10, 01:40 and 02:20 work on these records; the morning half is part 2.
S.names = S.names || {buyer: T.name('Night Buyer'), service: T.name('night service'), team: T.name('night team'), visit: T.name('visit tomorrow'), call: T.name('call tonight'), letter: T.name('letter next week')}; const N = S.names;
await T.step(1, async c => {
  if (!S.buyer) { await ems.startNew('Contacts', 'Contacts'); await ems.fill({'Name': N.buyer, 'Country': 'Malaysia', 'Partner Limit': 'on'}); await ems.idle(500, 5000); await ems.fill({'Credit Limit': 100}); const r = await ems.submit(); c.saved('customer', r); S.buyer = r.rowId; }
  await c.rec('Contacts', T.need('buyer'), {'Name': N.buyer, 'Company': '', 'Country': 'Malaysia', 'Partner Limit': 'on', 'Credit Limit': 100});
  if (!S.service) { const r = await ems.create('Products', {'Name': N.service, 'Product Type': 'Service', 'Sales Price': 250, 'Sales Taxes': '8% S', 'Invoicing Policy': 'Ordered quantities'}, 'Products'); c.saved('product', r); S.service = r.rowId; }
  await c.rec('Products', T.need('service'), {'Name': N.service, 'Product Type': 'Service', 'Sales': 'on', 'Sales Price': 250, 'Sales Taxes': '8% S', 'Invoicing Policy': 'Ordered quantities'});
  await c.lines('Products', S.service, 'Variants', [{'Product': N.service}], {secs: 60}); await c.until('Products', S.service, {'Sold': zero}, 60);
  if (!S.team) { await ems.startNew('Sales Teams', 'Sales Teams'); c.eq('Members at the start', await ems.value('Members'), ''); await ems.fill({'Sales Team': N.team, 'Invoicing Target': 5000}); const r = await ems.submit(); c.saved('sales team', r); S.team = r.rowId; }
  await c.rec('Sales Teams', T.need('team'), {'Sales Team': N.team, 'Invoicing Target': 5000, 'Invoiced This Month': zero, 'Members': ''});
}, {limit: 240});
// quotation → order → invoice for each order → confirmed
const sale = async (c, k, qty) => {
  const o = 'order' + k, v = 'invoice' + k, net = 250 * qty, tax = 20 * qty, all = net + tax;
  if (!S[o]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('night order ' + k)}); await ems.idle(500, 5000); await ems.fill({'Sales Teams': N.team}); await ems.addRow('Order Lines', {'Product': N.service, 'Quantity': qty}); const r = await ems.submit(); c.saved('quotation', r); S[o] = r.rowId; }
  await c.until('Orders', T.need(o), {'Customer': N.buyer, 'Sales Teams': N.team, 'Untaxed Amount': net, 'Tax': tax, 'Total': all}, 60);
  if ((await api.get('Orders', S[o], ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S[o]); await press(c, 'Confirm'); }
  await c.until('Orders', S[o], {'Status': 'Sales Order', 'Sales Teams': N.team}, 90);
  if (!S[v]) { await c.until('Orders', S[o], {'Invoice Status': 'To Invoice'}, 60); await ems.open('Orders', S[o]); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S[v] = await born('Orders', S[o], 'Invoices'); }
  await c.until('Invoices', T.need(v), {'Type': 'Customer Invoice', 'Customer / Vendor': N.buyer, 'Sales Team': N.team, 'Untaxed Amount': net, 'Tax': tax, 'Total': all}, 90);
  if ((await api.get('Invoices', S[v], ['Status'])).Status !== 'Posted') { await calm('Invoices', S[v]); await ems.open('Invoices', S[v]); await press(c, 'Confirm'); }
  await c.until('Invoices', S[v], {'Status': 'Posted', 'Number': /^INV/, 'Invoice Date': today, 'Sales Team': N.team}, 90);
};
await T.step(2, async c => {
  T.need('service'); await sale(c, 'A', 2);
  if ((await api.get('Invoices', S.invoiceA, ['Payment Status']))['Payment Status'] !== 'Paid') { await ems.open('Invoices', S.invoiceA); await ems.press('Pay', {confirm: false}); c.eq('amount proposed', await ems.value('Payment Amount'), 540); c.saved('Pay', await ems.submit()); }
  await c.until('Invoices', S.invoiceA, {'Payment Status': 'Paid', 'Amount Due': 0}, 120); await ems.open('Invoices', S.invoiceA); await c.form({'Status': 'Posted', 'Payment Status': 'Paid', 'Sales Team': N.team});
}, {limit: 300});
await T.step(3, async c => {
  T.need('invoiceA'); await sale(c, 'B', 1);
  await c.until('Invoices', S.invoiceB, {'Payment Status': 'Not Paid', 'Amount Due': 270}, 60); await c.until('Products', S.service, {'Sold': 3}, 120);
}, {limit: 300});
// Schedule Activity on an opportunity opens its own new form, with the fields of Activities
const openActivity = async id => { await ems.open('Leads', id); await ems.press('Schedule Activity', {confirm: false}); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(600, 7000); ems.cur = L.wsMeta('Activities'); };
const plan = {visit: [`${T.day(1)} 18:00`, 'Planned'], call: [`${T.day(0)} 23:50`, 'Today'], letter: [`${T.day(7)} 10:00`, 'Planned']};
await T.step(4, async c => {
  T.need('buyer');
  for (const k of Object.keys(plan)) {
    if (!S[k]) { await ems.startNew('Leads', 'Pipeline'); await ems.fill({'Opportunity': N[k], 'Contact': N.buyer}); await ems.idle(700, 6000); await ems.fill({'Expected Revenue': 1000}); const r = await ems.submit(); c.saved('opportunity ' + k, r); S[k] = r.rowId; }
    if (!S[k + 'Act']) { await openActivity(T.need(k)); await ems.fill({'Activity Types': 'To-Do'}); await ems.idle(700, 6000); await ems.fill({'Summary': N[k], 'Due Date': plan[k][0]}); const r = await ems.submit(); c.saved('activity ' + k, r); S[k + 'Act'] = r.rowId; }
    await c.rec('Activities', T.need(k + 'Act'), {'Summary': N[k], 'Lead': N[k], 'Assigned To': me, 'Status': 'Scheduled', 'Due Date': new RegExp('^' + plan[k][0])});
  }
  for (const k of Object.keys(plan)) await c.until('Leads', S[k], {'Expected Revenue': 1000, 'Activity State': plan[k][1], 'Next Activity Deadline': plan[k][0].slice(0, 10)}, 90);
  // how it stands this evening: the morning half compares with it
  const r = await api.get('Contacts', S.buyer, ['Total Receivable', 'Still to Invoice', 'Limit that holds']), t = await api.get('Sales Teams', S.team, ['Invoiced This Month']), p = await api.get('Products', S.service, ['Sold']), leads = {};
  for (const k of Object.keys(plan)) { const l = await api.get('Leads', S[k], ['Activity State', 'Next Activity Deadline']); leads[k] = {state: l['Activity State'], deadline: l['Next Activity Deadline']}; }
  S.eve = {day: T.day(0), receivable: r['Total Receivable'], toInvoice: r['Still to Invoice'], limit: r['Limit that holds'], team: t['Invoiced This Month'], sold: p.Sold, leads}; c.saw('evening: ' + JSON.stringify(S.eve));
}, {limit: 320});
