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

// ═══ part 2
const me = 'Boon Hong Chai (Travis)', today = T.day(0);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
// ── for the morning halves ──
const cp = process.mainModule.require('child_process');
// these steps belong to the day after the evening half: on any other day they are blocked, not wrong
const night = () => { const d = (S.eve || {}).day; if (d !== T.day(-1)) { const e = new Error(d ? `the evening half was run on ${d}: these steps belong to the day after it, today is ${T.day(0)}` : 'the evening half (part 1) has not been run'); e.blocked = true; throw e; } };
const hist = (...a) => { const o = cp.execFileSync(L.ROOT + '/hist.py', a, {encoding: 'utf8', timeout: 170000}); if (/COULD NOT READ/.test(o)) throw new Error('the run history could not be read: ' + o.slice(0, 200)); return o.split('\n').filter(l => / › /.test(l)); };
// a job ran once on that day, at its hour (a minute or two late is fine), and it ended well
const job = (c, wf, what, at, day = today) => { const l = hist('--since', `${day} 00:00`, '--until', `${day} 23:59`, '--wf', wf, '--status', 'all'), late = l.length ? (Date.parse(l[0].slice(0, 16).replace(' ', 'T') + 'Z') - Date.parse(`${day}T${at}:00Z`)) / 6e4 : -1; c.eq(`${what}: runs on ${day}`, l.length, 1); c.ok(`${what}: at ${at} and ended well`, late >= 0 && late <= 3 && l.every(x => / \| done \| /.test(x)), l.join(' ; ').slice(0, 300) || 'no run'); };
// failed and stopped runs of the night on these worksheets: those on own records count, the others are only mentioned
const failed = (c, sheets, from = `${today} 00:00`) => { const l = hist('--since', from, '--until', `${today} 09:00`, '--ws', sheets), mine = l.filter(x => Object.values(S.names).concat(Object.values(S.plates || {})).some(n => x.includes(n))); c.eq('failed or stopped runs of the night on own records', mine.length, 0); if (l.length) c.saw(`${mine.length} of ${l.length} failed or stopped runs are ours: ${l.slice(0, 3).join(' ; ').slice(0, 400)}`); };
const said = (wf, since, title) => cp.execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, '--title', title], {encoding: 'utf8', timeout: 120000}).split('\n').filter(l => / \| /.test(l) && !/ \| - *$/.test(l));
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).some(v => String(v).includes(word))); };
// MORNING half: steps 5 to 9, on the day after the evening half, after 09:00. Nothing here makes a record; only the sales team is archived at the end.
const N = S.names, dmy = d => String(d).slice(0, 10).split('-').reverse().join('/');
const cards = async (view, word) => { await ems.list('Leads', view); const p = ems.page; let i = p.locator('.inputCon input:visible').first(); if (!(await i.count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); i = p.locator('.inputCon input:visible').first(); } await i.fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(600);
  return p.evaluate(() => [...document.querySelectorAll('.boardDataRecordListWrap')].flatMap(w => { const t = ((w.querySelector('.boardTitleWrap') || {}).innerText || '').replace(/\s+/g, ' ').trim().replace(/ \d+$/, ''); return [...w.querySelectorAll('.boardDataRecordItemWrap')].map(e => ({ col: t, title: (e.querySelector('.titleText') || e).getAttribute('title') || '', text: e.innerText.replace(/\s+/g, ' ').trim() })); })); };
// the card stands in this column and shows these parts (waits: a board can be a moment late)
const inColumn = async (c, view, title, col, parts = [], secs = 40) => { let k = []; for (let t0 = Date.now(); ;) { k = (await cards(view, title)).filter(x => x.title === title); if (k.length === 1 && k[0].col === col && parts.every(x => k[0].text.includes(x))) break; if (Date.now() - t0 > secs * 1000) break; await sleep(2500); }
  c.ok(`${view}: one card in column ${col}`, k.length === 1 && k[0].col === col, k.map(x => x.col + ': ' + x.text).join(' ; ') || 'no card'); for (const x of parts) c.has(`${view}: card shows ${x}`, k.map(q => q.text).join(' '), x); };
await T.step(5, async c => {
  night();
  await job(c, '6b2e2aeaf628c04aa300bb43', 'The state of planned activities', '00:05'); await job(c, '6b2e306bfde3866cd8df6e2c', 'What the sales teams invoiced', '00:10');
  await job(c, '6b2ad3f7ffa867db91ab4278', 'What customers with a credit limit owe', '01:40'); await job(c, '6b2ba7ecbecccd95cf4c44ef', 'Count what was sold', '02:20');
  failed(c, 'Leads,Activities,Sales Teams,Contacts,Orders,Invoices,Products,Product Variants');
}, {limit: 240});
await T.step(6, async c => {
  night(); const want = {visit: 'Today', call: 'Overdue', letter: 'Planned'};
  // stored first, before a form or a board is opened. The job looks at what is not Overdue yet and due before this time tomorrow: the letter of next week is left alone
  for (const k of Object.keys(want)) { await c.rec('Leads', T.need(k), {'Activity State': want[k], 'Next Activity Deadline': S.eve.leads[k].deadline, 'Activity State Checked (Service)': k === 'letter' ? '' : today}); await c.rec('Activities', T.need(k + 'Act'), {'Status': 'Scheduled'}); }
  for (const k of Object.keys(want)) await inColumn(c, 'Pipeline', N[k], 'New', ['Activity State ' + want[k], 'Next Activity Deadline ' + dmy(S.eve.leads[k].deadline)], 40);
}, {limit: 240});
await T.step(7, async c => {
  night(); await c.rec('Sales Teams', T.need('team'), {'Invoiced This Month': 500, 'Invoicing Target': 5000}); await ems.open('Sales Teams', S.team); await c.form({'Invoiced This Month': 500, 'Invoicing Target': 5000});
  // the figure was 500.00 in the evening already (paying the invoice writes it), so the run of the night for this team is looked at too
  const l = hist('--since', `${today} 00:10`, '--until', `${today} 00:25`, '--wf', '6b2e308de4b29d3f7deeb984', '--status', 'all', '--title', N.team, '--grep', N.team); c.eq('the team was added up in the night', l.length, 1); c.ok('ended well', / \| done \| /.test(l[0] || ''), l[0] || 'no run'); c.saw(`in the evening: ${S.eve.team}`);
}, {limit: 150});
await T.step(8, async c => {
  // The flow expected Total Receivable 270.00. That cannot come true while the company's Sales Credit Limit is off: the code of "Contacts Sub - A customer's limit and total due" (6b2ad396ffa867db91aa9996) then sets
  // "Limit that holds" to 0 for everybody, and the job of 01:40 takes only contacts whose limit is above 0; "Invoicing - What the customer of an invoice owes" has the same condition. The two fields are out of sight on the
  // form then, so nobody reads them. Right is: the job leaves the customer alone. What the customer really owes is read from the invoices.
  night(); const co = await api.find('Companies', '', ['Company Name', 'Sales Credit Limit']), on = co.some(x => x['Sales Credit Limit'] === 'on'), r = await api.get('Contacts', T.need('buyer'), ['Total Receivable', 'Still to Invoice', 'Limit that holds']);
  const l = hist('--since', `${today} 01:40`, '--until', `${today} 01:58`, '--wf', '6b2ad396ffa867db91aa9996', '--status', 'all', '--title', N.buyer, '--grep', N.buyer);
  c.saw(`Sales Credit Limit is ${on ? 'on' : 'off'}; evening: receivable ${S.eve.receivable}, limit ${S.eve.limit}`); c.eq('Still to Invoice', r['Still to Invoice'], zero);
  if (on) { c.eq('Limit that holds', r['Limit that holds'], 100); c.eq('Total Receivable', r['Total Receivable'], 270); c.eq('worked out in the night', l.length, 1); }
  else { c.eq('Limit that holds', r['Limit that holds'], zero); c.eq('Total Receivable is as in the evening (or 270.00 when the switch was on for a while)', r['Total Receivable'], x => num(x) === num(S.eve.receivable) || num(x) === 270); c.eq('worked out in the night', l.length, 0); }
  const inv = await api.find('Invoices', '', ['Number', 'Status', 'Amount Due'], {where: {'Customer / Vendor': S.buyer}, pageSize: 50}); c.eq('open on the posted invoices of the customer', inv.filter(x => x.Status === 'Posted').reduce((a, x) => a + num(x['Amount Due']), 0), 270);
}, {limit: 150});
await T.step(9, async c => {
  night(); await c.rec('Products', T.need('service'), {'Sold': 3}); await ems.open('Products', S.service); await c.form({'Sold': 3});
  if ((await api.get('Sales Teams', T.need('team'), ['Active'])).Active !== 'off') { await ems.open('Sales Teams', S.team); await press(c, 'Archive'); } await c.until('Sales Teams', S.team, {'Active': 'off'}, 60);
  c.eq('in the list Sales Teams', (await found('Sales Teams', 'Sales Teams', N.team)).length, 0); c.eq('in the view Archived', (await found('Sales Teams', 'Archived', N.team)).length, 1);
}, {limit: 200});
