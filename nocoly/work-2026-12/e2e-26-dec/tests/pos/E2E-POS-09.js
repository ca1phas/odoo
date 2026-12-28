// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100, ready = () => Till.empty(T.need('session')); Till.id = B.till;
if (!S.session) { const x = await Till.shut(B.shop); if (x !== 'no session open') log('a session of this shop was still open:', x); }
const owes = async () => ((await Till.say()).match(new RegExp(L.esc(N.regular) + ' owes (RM [\\d,.]+)')) || [])[1] || 'nothing is said';
await T.step(1, async c => {
  if (!S.session) {
    S.owes0 = num((await api.get('Contacts', P.regular, ['Total Receivable']))['Total Receivable']); S.left = Number((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance'] || 0); c.saw(`left ${S.left}, [regular] owes ${S.owes0}`);
    await Till.open(B.till); const r = await Till.openSession({cash: 'as left'}); c.eq('the window names what the last closing left', r.left, S.left); c.has('the till says', r.said, 'The session is open.'); S.session = r.head.session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid;
  }
  await ready(); await Till.tap(N.tshirt); await Till.pick('M'); await Till.tap(N.mug); await Till.toPayment(); const d = await Till.method(N.onAccount); c.eq('Total', d.total, 71.5); c.has('[on account] without a customer', await Till.window(), `Customer is required for ${N.onAccount} payment method.`); c.eq('payments', d.pays.length, 0);
}, {limit: 240});
await T.step(2, async c => {
  if (!S.order1) {
    if (!/Customer is required/.test(await Till.window())) { await ready(); await Till.tap(N.tshirt); await Till.pick('M'); await Till.tap(N.mug); await Till.toPayment(); await Till.method(N.onAccount); }
    c.eq('customer', await Till.customer(N.regular), N.regular); c.eq('the screen says that he owes', await owes(), `RM ${two(S.owes0)}`); const d = await Till.method(N.onAccount); c.eq('on account', (d.pays[0] || {}).amount, 71.5); c.has('Invoice', await Till.say(), '☐ Invoice for'); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); c.has('the till says', r.said, 'Paid.'); S.order1 = r.order; await Till.next();
  }
  S.order1Id = await Till.order(T.need('order1')); await c.until('POS Orders', S.order1Id, {'Status': /^(Paid|Posted)$/, 'Customer': N.regular, 'Total': 71.5, 'Balance Due': 0}, 60); await c.lines('POS Orders', S.order1Id, 'POS Payments', [{'Payment Method': N.onAccount, 'Amount': 71.5}], {secs: 30}); await c.until('Sessions', T.need('sessionId'), {'Orders Count': 1, 'Expected Cash in Drawer': S.left}, 60);
}, {limit: 240});
await T.step(3, async c => {
  if (!S.order2) {
    await ready(); await Till.customer(N.regular); await Till.tap(N.mug); await Till.toPayment(); c.eq('the screen says that he owes', await owes(), `RM ${two(S.owes0 + 71.5)}`); let d = await Till.method(N.cash, '7.50'); c.eq('after the cash', `${d.state} ${two(d.amount)}`, 'Remaining 20.00'); d = await Till.method(N.onAccount); c.eq('the rest on account', (d.pays[1] || {}).amount, 20); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S.order2 = r.order; await Till.next();
  }
  S.order2Id = await Till.order(T.need('order2')); await c.until('POS Orders', S.order2Id, {'Status': /^(Paid|Posted)$/, 'Customer': N.regular, 'Total': 27.5, 'Balance Due': 0}, 60); await c.lines('POS Orders', S.order2Id, 'POS Payments', [{'Payment Method': N.cash, 'Amount': 7.5}, {'Payment Method': N.onAccount, 'Amount': 20}], {secs: 30});
}, {limit: 240});
await T.step(4, async c => {
  await ready(); await Till.box(); const f = await Till.figures(); c.eq('orders in the window', f.orders, 2); c.eq('[on account] on its own line', f.pairs[N.onAccount], 91.5); c.eq('Cash received', f.pairs['Cash received'], 7.5); c.eq('Expected in the drawer', f.pairs['Expected in the drawer'], r2(S.left + 7.5)); c.eq('Cash counted stands at', f.cash, r2(S.left + 7.5));
  const r = await Till.closeSession({counts: {[N.card]: 0}}); c.eq('asked about a difference', r.asked, ''); c.has('the till says', r.said, `Session ${T.need('session')} is closed.`); await Till.closeWindow(); await c.until('Sessions', T.need('sessionId'), {'Status': 'Closed & Posted', 'Orders Count': 2, 'Total Sales': 99, 'Closing Difference': 0, 'Orders to Post': 0, 'Failed Pickings': 0}, 120);
}, {limit: 420});

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')); Till.id = B.till;
// what a customer has open on his account: the items on a receivable account with a residual amount
const open = async id => (await api.find('Journal Items', '', ['Journal Entry', 'Account', 'Debit', 'Credit', 'Residual Amount', 'Status', 'Matching #'], {where: {'Partner': id}, pageSize: 200})).filter(x => /Receivable/.test(x.Account) && x.Status === 'Posted' && Math.abs(num(x['Residual Amount'])) > 0.004);
await T.step(5, async c => {
  const l = await c.lines('Sessions', T.need('sessionId'), 'Journal Entries', [{'Type': 'Customer Invoice', 'Status': 'Posted', 'Total': 99}, {'Type': 'Journal Entry', 'Status': 'Posted'}], {secs: 90}); const of = t => (l.find(x => x.Type === t) || {})._rowid; S.closing = of('Customer Invoice'); S.moved = of('Journal Entry'); if (!S.closing) return;
  await c.until('Invoices', S.closing, {'Customer / Vendor': N.walkin, 'Untaxed Amount': 90, 'Tax': 9, 'Total': 99, 'Payment Status': 'Paid', 'Amount Due': 0, 'Amount Paid': 99}, 120); await ems.open('Invoices', S.closing); await c.form({'Untaxed Amount': 90, 'Tax': 9, 'Total': 99, 'Payment Status': 'Paid', 'Amount Due': 0});
  // what paid it: the items of the walk-in customer that carry the same Matching # as the invoice's own
  const own = (await api.related('Invoices', S.closing, 'Items', ['Account'])).find(x => /Receivable/.test(x.Account)), nr = own && (await api.get('Journal Items', own._rowid, ['Matching #']))['Matching #']; c.ok('the receivable of the invoice carries a Matching #', !!nr, nr);
  const paid = (await api.find('Journal Items', '', ['Journal Entry', 'Account', 'Credit', 'Label', 'Matching #'], {where: {'Partner': B.walkin}, pageSize: 200})).filter(x => nr && x['Matching #'] === nr && num(x.Credit)); c.eq('paid by', paid.map(x => two(num(x.Credit))).sort().join(' and '), '7.50 and 91.50'); c.saw(paid.map(x => `${x['Journal Entry']} ${x.Credit} ${x.Label}`).join(' ; '));
}, {limit: 300});
await T.step(6, async c => {
  // Total Receivable of a contact is worked out and shown only while the company's Sales Credit Limit is on, as in Odoo (res.partner show_credit_limit); it is off here and not touched. What he owes is read where the shop and the office read it: at the till, and in Journal Items › Receivables
  await c.until('Contacts', P.regular, {'Open on their account': T.need('sessionId') && S.owes0 + 91.5}, 60); await c.until('Contacts', B.walkin, {'Open on their account': 0}, 60); await ems.open('Contacts', P.regular); c.eq('Total Receivable is on the page', await ems.visible('Total Receivable'), false); c.saw('the page of the contact shows no figure of what he owes: the credit limits of the company are off');
  const o = (await open(P.regular)).filter(x => (S.moved && x['Journal Entry']) && num(x.Debit) === 91.5 && num(x['Residual Amount']) === 91.5); c.eq('open item of this session on his name', o.map(x => two(x['Residual Amount'])).join(), '91.50'); if (o[0]) { S.debt = o[0]._rowid; S.debtNo = o[0]['Journal Entry']; }
  c.eq('open items of the walk-in customer', (await open(B.walkin)).map(x => `${x['Journal Entry']} ${x['Residual Amount']}`).join(' ; '), ''); await ems.list('Journal Items', 'Receivables'); const r = await ems.listRows(S.debtNo); c.ok('it stands in the view Receivables', (Array.isArray(r) ? r : []).some(x => Object.values(x).some(v => String(v).includes(N.regular))), JSON.stringify((Array.isArray(r) ? r[0] : r) || '').slice(0, 260));
  await Till.open(B.till); await Till.customer(N.regular); await Till.tap(N.tea); await Till.toPayment(); c.has('the till says', await Till.say(), `${N.regular} owes RM ${two(S.owes0 + 91.5)}`); await Till.back(); await Till.clear();
}, {limit: 300});
await T.step(7, async c => {
  if (!S.pay1) { const r = await Till.make('Payments', {'Partner Type': 'Customer', 'Payment Type': 'Receive', 'Journal': N.cardBank, 'Customer/Vendor': N.regular, 'Payment Method': `Manual Payment (${N.cardBank})`, 'Amount': 50, 'Date': T.day(0), 'Memo': T.name('first part')}, 'Payments'); c.saved('payment', r); S.pay1 = r.rowId; }
  if (/Draft/.test((await api.get('Payments', T.need('pay1'), ['Status'])).Status)) { await ems.open('Payments', S.pay1); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Payments', S.pay1, {'Status': 'Paid', 'Number': /\d/, 'Amount': 50, 'Memo': T.name('first part')}, 90); await c.until('Contacts', P.regular, {'Open on their account': S.owes0 + 41.5}, 90);
}, {limit: 300});

// ═══ part 3
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')); Till.id = B.till;
// the open item of a payment, matched with the debt that the till left: Journal Items › Unreconciled › the item › Reconcile › the line of the entry S.debtNo
const match = async (c, key) => {
  const e = (await api.related('Payments', T.need(key), 'Journal Entry', []))[0], it = e && (await api.related('Invoices', e._rowid, 'Items', ['Account', 'Credit'])).find(x => /Receivable/.test(x.Account)); c.ok('the payment has an open item of its own', !!it, it && it.Credit); if (!it) return; S[key + 'Item'] = it._rowid;
  if (!num((await api.get('Journal Items', it._rowid, ['Residual Amount']))['Residual Amount'])) return;
  await ems.open('Journal Items', it._rowid, 'Unreconciled'); await ems.press('Reconcile', {confirm: false}); const {loc} = await ems.item('Reconcile With'); await loc.locator('.hap-select').first().click({position: {x: 5, y: 5}}); await ems.idle(700, 8000); await sleep(800);
  const rows = ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option'), list = await rows.evaluateAll(es => es.map(x => x.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean)); c.ok('the window shows items of this customer only', list.length > 0 && list.every(x => x.includes(N.regular)), list.join(' ; ')); c.ok('none of them is money received', !list.some(x => /PB\d|-\d/.test(x)), list.join(' ; '));
  await rows.filter({hasText: T.need('debtNo')}).first().click(); await sleep(500); await ems.closePop(); c.eq('chosen', await ems.value('Reconcile With'), N.onAccount); c.saved('Reconcile', await ems.submit());
};
const pay = async (c, key, amount, memo) => {
  if (!S[key]) { const r = await Till.make('Payments', {'Partner Type': 'Customer', 'Payment Type': 'Receive', 'Journal': N.cardBank, 'Customer/Vendor': N.regular, 'Payment Method': `Manual Payment (${N.cardBank})`, 'Amount': amount, 'Date': T.day(0), 'Memo': T.name(memo)}, 'Payments'); c.saved('payment', r); S[key] = r.rowId; }
  if (/Draft/.test((await api.get('Payments', T.need(key), ['Status'])).Status)) { await ems.open('Payments', S[key]); c.saved('Confirm', await ems.press('Confirm')); } await c.until('Payments', S[key], {'Status': 'Paid', 'Number': /\d/, 'Amount': amount}, 90);
};
const listed = async (view, word) => { await ems.list('Journal Items', view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).some(v => String(v).includes(word))).length; };
await T.step(8, async c => {
  await match(c, 'pay1'); await c.until('Journal Items', T.need('pay1Item'), {'Residual Amount': 0}, 90); await c.until('Journal Items', T.need('debt'), {'Residual Amount': 41.5}, 60); c.eq('the item of the till stands in Unreconciled', await listed('Unreconciled', S.debtNo), 1);
}, {limit: 300});
await T.step(9, async c => {
  await pay(c, 'pay2', 41.5, 'second part'); await match(c, 'pay2'); await c.until('Journal Items', T.need('pay2Item'), {'Residual Amount': 0}, 90); await c.until('Journal Items', T.need('debt'), {'Residual Amount': 0, 'Matching #': /\d/}, 60); await c.until('Contacts', P.regular, {'Open on their account': S.owes0}, 90);
  for (const [what, no] of [['the till', S.debtNo], ['the first payment', (await api.get('Payments', S.pay1, ['Number'])).Number], ['the second payment', (await api.get('Payments', S.pay2, ['Number'])).Number]]) c.eq(`items of ${what} in Unreconciled (${no})`, await listed('Unreconciled', no), 0);
}, {limit: 420});
await T.step(10, async c => {
  await Till.open(B.till); c.eq('session', (await Till.head()).says, 'No open session: open one'); await Till.customer(N.regular); await Till.tap(N.tea); await Till.toPayment(); c.has('the till says', await Till.say(), `${N.regular} owes RM ${two(S.owes0)}`); await Till.back(); c.eq('lines after Clear', (await Till.clear()).length, 0); c.eq('customer after Clear', await Till.who(), '');
});
{ const x = await Till.shut(B.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('end of the flow:', x); }
