// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, CO = 'NOCOLY SDN. BHD.', two = v => Number(v).toFixed(2);
const onHand = async k => Number((await api.get('Product Variants', P['v_' + k], ['On Hand']))['On Hand'] || 0);
Till.id = B.till; if (!S.session) { const x = await Till.shut(B.shop); if (x !== 'no session open') log('a session of this shop was still open:', x); }
await T.step(1, async c => {
  S.left = Number((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance'] || 0); S.mug0 = await onHand('mug'); S.tea0 = await onHand('tea'); c.saw(`last closing left ${S.left}, on hand mug ${S.mug0}, tea ${S.tea0}`);
  await Till.open(B.till); const r = await Till.openSession({cash: 'as left'}); c.eq('the window names what the last closing left', r.left, S.left); c.has('the till says', r.said, 'The session is open.'); c.eq('orders', r.head.orders, 0); c.eq('total', r.head.total, 0);
  S.session = r.head.session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid;
  await c.until('Sessions', T.need('sessionId'), {'Status': 'In Progress', 'Opening Cash Counted': S.left, 'Opening Difference': 0}, 40); c.eq('entries of the session', (await api.related('Sessions', S.sessionId, 'Journal Entries')).length, 0);
}, {limit: 240});
await T.step(2, async c => {
  T.need('session'); await Till.tap(N.tea, 2); await Till.tap(N.mug); const s = await Till.sums(); c.eq('Untaxed', s.Untaxed, 33.4); c.eq('10% G', s['10% G'], 3.34); c.eq('Total', s.Total, 36.74);
  await Till.toPayment(); const ask = await Till.method(N.cash); c.eq('the till asks for', (ask.pays[0] || {}).amount, 36.75); c.eq('Rounding', ask.rounding, 0.01);
  await Till.keys('50'); const d = await Till.due(); c.eq('Change on the payment screen', `${d.state} ${two(d.amount)}`, 'Change 13.25'); c.eq('Validate can be pressed', d.validate, true);
  const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); c.has('the till says', r.said, 'Paid.'); c.eq('Change', r.change, 13.25); S.receipt1 = r.receipt; S.order1 = r.order;
});
await T.step(3, async c => {
  const t = T.need('receipt1'); if ((await Till.screen()) !== 'receipt') c.saw('read from the picture kept at step 2');
  for (const w of [N.shop, CO, 'Served by: Boon Hong Chai (Travis)', N.header, N.footer, `2 ${N.tea}`, `1 ${N.mug}`, '10% G · 3.34', 'Rounding · 0.01', 'Total · RM 36.75', `${N.cash} · 50.00`, 'Change · 13.25', 'Total Items · 3', S.order1]) c.has('receipt', t, w);
  c.saw(t.slice(0, 700)); if ((await Till.screen()) === 'receipt') c.eq('lines after New Order', (await Till.next()).length, 0);
});
await T.step(4, async c => {
  S.order1Id = await Till.order(T.need('order1')); await c.until('POS Orders', S.order1Id, {'Status': 'Paid', 'Untaxed Amount': 33.4, 'Taxes': 3.34, 'Total': 36.74, 'Rounding': 0.01, 'Amount Paid': 50, 'Change Given': 13.25, 'Balance Due': 0, 'Margin': 20.4, 'Margin (%)': /61[.,]08/, 'Session': S.session}, 60);
  await c.lines('POS Orders', S.order1Id, 'POS Order Lines', [{'Product': N.tea, 'Quantity': 2, 'Unit Price': 4.2}, {'Product': N.mug, 'Quantity': 1, 'Unit Price': 25}]); await c.lines('POS Orders', S.order1Id, 'POS Payments', [{'Payment Method': N.cash, 'Amount': 50}]);
  await ems.open('POS Orders', S.order1Id); await c.form({'Status': 'Paid', 'Total': 36.74, 'Balance Due': 0});
}, {limit: 240});
await T.step(5, async c => {
  await c.until('POS Orders', T.need('order1Id'), {'Inventory Status': 'Delivered'}, 90); const d = await c.lines('POS Orders', S.order1Id, 'Delivery Transfer', [{'Status': 'Done', 'Operation Type': /Shah Alam: Deliveries/}], {secs: 30});
  if (d[0]) await c.lines('Transfers', d[0]._rowid, 'Operations', [{'Product': N.tea, 'Quantity': 2, 'Status': 'Done'}, {'Product': N.mug, 'Quantity': 1, 'Status': 'Done'}], {secs: 30});
  await c.until('Product Variants', P.v_tea, {'On Hand': S.tea0 - 2}, 90); await c.until('Product Variants', P.v_mug, {'On Hand': S.mug0 - 1}, 90);
}, {limit: 420});

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2); Till.id = B.till;
const ready = async () => { try { if ((await Till.head()).session === T.need('session')) { const s = await Till.screen(); if (s === 'receipt') await Till.next(); if (s === 'payment') await Till.back(); if ((await Till.lines()).length) await Till.clear(); return; } } catch (e) { if (e.blocked) throw e; } await Till.open(B.till); };
await T.step(6, async c => {
  await ready(); await Till.tap(N.mug); const s = await Till.sums(); c.eq('Total', s.Total, 27.5); await Till.toPayment();
  let d = await Till.method(N.card, '30.00'); c.has('30.00 by card', d.problem, 'Only cash can give change: the other payments cannot be more than the total.'); c.eq('Validate can be pressed', d.validate, false); d = await Till.unpay(N.card); c.eq('payment lines after taking it off', d.pays.length, 0);
  d = await Till.method(N.cash, '27.52'); c.has('27.52 in cash', d.problem, 'The rounding precision is 0.05'); c.has('27.52 in cash', d.problem, '27.50 as payment amount instead of 27.52'); c.eq('Validate can be pressed', d.validate, false); await Till.unpay(N.cash);
  d = await Till.method(N.card); c.eq('the card is asked for', (d.pays[0] || {}).amount, 27.5); c.eq('Rounding with the card', d.rounding, 0); c.eq('Validate can be pressed', d.validate, true); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); c.has('the till says', r.said, 'Paid.'); c.not('receipt', r.receipt, 'Rounding'); S.order2 = r.order; await Till.next();
}, {limit: 240});
await T.step(7, async c => {
  await ready(); await Till.tap(N.mug); await Till.press('Qty'); await Till.keys('12'); c.eq('typed by mistake', (await Till.lines()).map(l => l.qty).join(), '12'); await Till.keys('<<2'); c.eq('corrected', (await Till.lines()).map(l => l.qty).join(), '2');
  await Till.tap(N.tea); c.eq('lines with the tea', (await Till.lines()).length, 2); c.eq('lines without the tea', (await Till.remove(N.tea)).map(l => `${l.qty} ${l.name}`).join(' | '), `2 ${N.mug}`); c.eq('Total', (await Till.sums()).Total, 55);
  await Till.toPayment(); let d = await Till.method(N.card, '20.00'); c.eq('after the card', `${d.state} ${two(d.amount)}`, 'Remaining 35.00'); d = await Till.method(N.cash, '40'); c.eq('after the cash', `${d.state} ${two(d.amount)}`, 'Change 5.00');
  const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); c.eq('Change', r.change, 5); S.order3 = r.order; await Till.next();
}, {limit: 240});
await T.step(8, async c => {
  await ready(); await Till.tap(N.tea); c.eq('Total', (await Till.sums()).Total, 4.62); await Till.toPayment(); const d = await Till.method(N.cash); c.eq('to pay in cash', (d.pays[0] || {}).amount, 4.6); c.eq('Rounding', d.rounding, -0.02);
  const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); c.eq('Change', r.change, 0); S.order4 = r.order; await Till.next(); S.order4Id = await Till.order(S.order4); await c.until('POS Orders', S.order4Id, {'Status': 'Paid', 'Total': 4.62, 'Rounding': -0.02, 'Amount Paid': 4.6, 'Balance Due': 0}, 60);
}, {limit: 300});
await T.step(9, async c => {
  S.order2Id = await Till.order(T.need('order2')); S.order3Id = await Till.order(T.need('order3')); await c.lines('POS Orders', S.order3Id, 'POS Payments', [{'Payment Method': N.card, 'Amount': 20}, {'Payment Method': N.cash, 'Amount': 40}], {secs: 30}); await c.until('POS Orders', S.order3Id, {'Status': 'Paid', 'Change Given': 5, 'Total': 55}, 40); await c.until('POS Orders', S.order2Id, {'Status': 'Paid', 'Rounding': x => Number(x || 0) === 0, 'Total': 27.5}, 40);
  await c.until('Sessions', T.need('sessionId'), {'Orders Count': 4, 'Total Sales': 123.86, 'Cash Payments Received': 94.6, 'Change Given': 18.25, 'Bank Payments Received': 47.5, 'Expected Cash in Drawer': S.left + 76.35, 'Pickings': 4, 'Failed Pickings': 0}, 120);
  await c.lines('Sessions', S.sessionId, 'Counted by Method', [{'Name': N.card, 'Expected': 47.5}], {secs: 60});
}, {limit: 480});

// ═══ part 3
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, r2 = v => Math.round(v * 100) / 100, n = v => Number(v || 0); Till.id = B.till;
await T.step(10, async c => {
  if (S.drawer0 === undefined) { S.drawer0 = n((await api.get('Chart of Accounts', B.accDrawer, ['Balance'])).Balance); S.before = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '); }
  await Till.open(B.till); await Till.box(); const f = await Till.figures(); c.eq('orders in the window', f.orders, 4); c.eq('Cash received', f.pairs['Cash received'], 94.6); c.eq('Change given', f.pairs['Change given'], -18.25); c.eq('Expected in the drawer', f.pairs['Expected in the drawer'], r2(S.left + 76.35)); c.eq('Cash counted stands at', f.cash, r2(S.left + 76.35)); c.eq('card expected', (f.counts.find(x => x.name === N.card) || {}).expected, 47.5);
  const r = await Till.closeSession({counts: {[N.card]: 47.5}}); c.eq('asked about a difference', r.asked, ''); c.has('the till says', r.said, `Session ${S.session} is closed.`); await Till.closeWindow();
  await c.until('Sessions', T.need('sessionId'), {'Status': 'Closed & Posted', 'Closing Difference': 0, 'Orders to Post': 0}, 120); for (const k of ['order1', 'order2', 'order3', 'order4']) await c.until('POS Orders', S[k + 'Id'] || (S[k + 'Id'] = await Till.order(S[k])), {'Status': 'Posted'}, 60);
  await c.until('POS Configs', B.shop, {'Last Closing Cash Balance': r2(S.left + 76.35), 'Current Session': ''}, 40);
}, {limit: 600});
await T.step(11, async c => {
  const l = await c.lines('Sessions', T.need('sessionId'), 'Journal Entries', [{'Type': /Invoice|Receipt/, 'Status': 'Posted', 'Total': 123.85}], {secs: 90});
  if (l[0]) { S.entry = l[0]._rowid; await c.until('Invoices', S.entry, {'Journal': 'Point of Sale Closing', 'Customer / Vendor': N.walkin, 'Untaxed Amount': 112.59, 'Tax': 11.26, 'Payment Status': 'Paid', 'Amount Due': 0}, 90);
    await c.lines('Invoices', S.entry, 'Lines', [{'Subtotal': 112.6, 'Taxes': '10% G'}, {'Label': 'Nearest 0.05', 'Subtotal': -0.01, 'Taxes': ''}], {secs: 20}); c.saw('the rounding is a line of its own and counts in Untaxed Amount (112.60 - 0.01), as in Odoo: account.move _compute_amount adds rounding lines to the untaxed amount');
    await ems.open('Invoices', S.entry); await c.form({'Untaxed Amount': 112.59, 'Tax': 11.26, 'Total': 123.85, 'Payment Status': 'Paid', 'Amount Due': 0}); }
  c.eq('credit notes among the entries', l.filter(x => /Credit/.test(x.Type)).length, 0);
}, {limit: 360});
await T.step(12, async c => {
  const w = await api.wait('Chart of Accounts', B.accDrawer, 'Balance', v => Math.abs(n(v) - S.drawer0 - 76.35) < 0.005, 60); c.eq('account of the drawer went up by', r2(n(w.value) - S.drawer0), 76.35);
  const entries = async j => (await api.find('Invoices', '', ['Number', 'Status', 'Total'], {where: {'Journal': j}})).filter(x => x._created >= S.before); const items = async j => { const o = []; for (const e of await entries(j)) o.push(...(await api.related('Invoices', e._rowid, 'Items', ['Account', 'Debit', 'Credit', 'Status', 'Partner']))); return o; };
  const cash = await items(B.jrnDrawer), bank = await items(B.jrnBank); c.eq('journal drawer: debit less credit on the drawer account', r2(cash.filter(x => x.Account.includes(N.drawer)).reduce((a, x) => a + n(x.Debit) - n(x.Credit), 0)), 76.35);
  c.eq('journal card bank: received', r2(bank.reduce((a, x) => a + n(x.Debit), 0)), 47.5); c.ok('all of it is posted', [...cash, ...bank].length > 0 && [...cash, ...bank].every(x => x.Status === 'Posted'), [...new Set([...cash, ...bank].map(x => x.Status))].join()); c.saw([...cash, ...bank].map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; '));
  let open; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2500)) { open = (await api.find('Journal Items', '', ['Account', 'Residual Amount', 'Journal Entry'], {where: {'Partner': B.walkin}, pageSize: 100})).filter(x => /Receivable/.test(x.Account) && Math.abs(n(x['Residual Amount'])) > 0.004); if (!open.length) break; } c.eq('open receivable items of the walk-in customer', open.map(x => `${x['Journal Entry']} ${x['Residual Amount']}`).join(' ; '), '');
}, {limit: 300});
{ const x = await Till.shut(B.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('end of the flow:', x); }
