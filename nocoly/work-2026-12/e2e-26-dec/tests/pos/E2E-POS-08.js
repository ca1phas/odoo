// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2); Till.id = B.till;
if (!S.session) { const x = await Till.shut(B.shop); if (x !== 'no session open') log('a session of this shop was still open:', x); }
const show = async () => (await Till.lines()).map(l => `${l.qty} ${l.name} ${two(l.amount)}`).join(' | '), ready = () => Till.empty(T.need('session')), says = async () => { const h = await Till.head(); return `${h.session} · ${h.orders} · ${two(h.total)}`; };
await T.step(1, async c => {
  S.names = S.names || {till2: T.name('till 2')};
  if (!S.session) {
    S.left = Number((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance'] || 0); await Till.open(B.till); const r = await Till.openSession({cash: 'as left'}); c.eq('the window names what the last closing left', r.left, S.left); c.has('the till says', r.said, 'The session is open.');
    S.session = r.head.session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid; await c.until('Sessions', T.need('sessionId'), {'Status': 'In Progress', 'Opening Cash Counted': S.left}, 40);
  }
  if (!S.till2) { const r = await Till.make('POS Terminals', {'Terminal Name': S.names.till2, 'POS Configuration': N.shop}, 'All'); c.saved('[till 2]', r); S.till2 = r.rowId; }
  await Till.open(T.need('till2')); const h = await Till.head(); c.eq('shop on [till 2]', h.shop, N.shop); c.eq('session on [till 2]', h.session, S.session); c.eq('a window asks for something', await Till.window(), ''); c.eq('[till 2] can sell: the button Payment with an article', (await Till.tap(N.tea), (await Till.toPayment()).total), 4.62); c.not('what the payment screen says', await Till.say(), 'Open a session for this POS'); await Till.back(); await Till.clear();
  c.eq('sessions of this shop that are open', (await api.find('Sessions', '', ['Status'], {where: {'POS Configuration': B.shop}})).filter(x => !/Closed/.test(x.Status)).length, 1); Till.id = B.till;
}, {limit: 300});
await T.step(2, async c => {
  if (!S.parked1) {
    await Till.open(B.till); await ready(); c.eq('parked before', await Till.parked(), 0); await Till.customer(N.regular); await Till.tap(N.tshirt); await Till.pick('S'); await Till.tap(N.tea); c.eq('the note', await Till.lineNote(N.tea, {quick: N.noteSugar}), N.noteSugar); c.eq('lines', await show(), `1 ${N.tshirt} (S) 40.00 | 1 ${N.tea} 4.20`); c.eq('Total', (await Till.sums()).Total, 48.62);
    c.has('Park', await Till.park(), 'Order parked'); S.parked1 = true;
  }
  c.eq('parked orders', await Till.parked(), 1); c.eq('lines on the screen', (await Till.lines()).length, 0); c.eq('customer on the new order', await Till.who(), '');
});
await T.step(3, async c => {
  if (!S.order1) { T.need('parked1'); await ready(); await Till.tap(N.coffee); c.eq('Total', (await Till.sums()).Total, 6.6); await Till.toPayment(); const d = await Till.method(N.cash); c.eq('to pay in cash', (d.pays[0] || {}).amount, 6.6); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S.order1 = r.order; await Till.next(); }
  c.eq('parked orders', await Till.parked(), 1);
}, {limit: 240});
await T.step(4, async c => {
  await ready(); await Till.tap(N.glass); await sleep(4000); await ems.page.reload({waitUntil: 'domcontentloaded', timeout: 60000}); await sleep(1500); await Till.wait(async () => !!Till.frame(), 60, 'the frame of the till'); await Till.ready(); c.eq('lines after loading the page again', await show(), `1 ${N.glass} 30.00`); c.eq('parked orders', await Till.parked(), 1);
});
await T.step(5, async c => {
  if ((await Till.lines()).length !== 1) { await ready(); await Till.tap(N.glass); }
  const p = await Till.parkedList(); c.eq('Parked orders', p.map(x => `${x.name} ${two(x.total)}`).join(' | '), `${N.regular} · 2 lines 48.62`); await Till.resume(0); const l = await Till.lines(); c.eq('lines', await show(), `1 ${N.tshirt} (S) 40.00 | 1 ${N.tea} 4.20`); c.eq('note on the tea', (l[1] || {}).note, N.noteSugar); c.eq('customer', await Till.who(), N.regular);
  c.eq('parked orders', await Till.parked(), 1); c.eq('Parked orders now', (await Till.parkedList()).map(x => `${x.name} ${two(x.total)}`).join(' | '), 'Walk-in · 1 line 33.00'); await Till.closeWindow(); S.resumed = true;
});
await T.step(6, async c => {
  if (!S.order2) { T.need('resumed'); c.eq('Total', (await Till.sums()).Total, 48.62); await Till.toPayment(); const d = await Till.method(N.card); c.eq('the card is asked for', (d.pays[0] || {}).amount, 48.62); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S.order2 = r.order; await Till.next(); }
  S.order2Id = await Till.order(T.need('order2')); await c.until('POS Orders', S.order2Id, {'Status': 'Paid', 'Customer': N.regular, 'Total': 48.62}, 60); const l = await c.lines('POS Orders', S.order2Id, 'POS Order Lines', [{'Product': `${N.tshirt} (S)`, 'Quantity': 1}, {'Product': N.tea, 'Quantity': 1}], {secs: 30}); if (l[1]) await c.rec('POS Order Lines', l[1]._rowid, {'Customer Note': N.noteSugar});
}, {limit: 240});

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), r2 = v => Math.round(v * 100) / 100, ready = () => Till.empty(T.need('session')); Till.id = B.till;
await T.step(7, async c => {
  if (!S.order3) { T.need('session'); await Till.open(T.need('till2')); c.eq('parked on [till 2]', await Till.parked(), 0); await Till.tap(N.tea); await Till.toPayment(); const d = await Till.method(N.card); c.eq('the card is asked for', (d.pays[0] || {}).amount, 4.62); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S.order3 = r.order; await Till.next(); }
  S.order3Id = await Till.order(T.need('order3')); await c.until('POS Orders', S.order3Id, {'Status': 'Paid', 'Session': S.session, 'Total': 4.62}, 60);
  await Till.open(B.till); let h; await Till.wait(async () => { await Till.reload(); h = await Till.head(); return h.orders === 3 || null; }, 40); c.eq('[till] says', `${h.session} · ${h.orders} · ${two(h.total)}`, `${S.session} · 3 · 59.84`);
}, {limit: 300});
await T.step(8, async c => {
  await ready(); if (await Till.parked()) { c.eq('Parked orders', (await Till.parkedList()).map(x => `${x.name} ${two(x.total)}`).join(' | '), 'Walk-in · 1 line 33.00'); await Till.dropParked(0); c.has('the window', await Till.window(), 'No parked orders.'); await Till.closeWindow(); }
  c.eq('parked orders', await Till.parked(), 0); await Till.tap(N.mug); c.eq('lines with the mug', (await Till.lines()).length, 1); c.eq('lines after Clear', (await Till.clear()).length, 0); await Till.reload(); c.eq('parked orders after ⟳', await Till.parked(), 0); c.eq('lines after ⟳', (await Till.lines()).length, 0);
});
await T.step(9, async c => {
  const want = [T.need('order1'), T.need('order2'), T.need('order3')].sort().map(x => `${x} Paid`).join(' | '); await sleep(3000); const all = await api.find('POS Orders', '', ['Order Reference', 'Status', 'Total'], {where: {'Session': T.need('sessionId')}}); c.eq('orders of the session', all.map(x => `${x['Order Reference']} ${x.Status}`).sort().join(' | '), want);
  await ems.list('POS Orders', 'Orders List'); const r = await ems.listRows(S.session); const rows = (Array.isArray(r) ? r : []).filter(x => Object.values(x).some(v => String(v).includes(S.session))); c.eq('rows in the list after a search for the session', rows.length, 3); c.ok('all of them Paid', rows.length > 0 && rows.every(x => Object.values(x).includes('Paid')), JSON.stringify(rows[0] || r).slice(0, 300));
});
await T.step(10, async c => {
  await Till.open(B.till); await ready(); await Till.box(); const f = await Till.figures(); c.eq('orders in the window', f.orders, 3); c.eq('Expected in the drawer', f.pairs['Expected in the drawer'], r2(S.left + 6.6)); c.eq('Cash counted stands at', f.cash, r2(S.left + 6.6)); c.eq('card expected', (f.counts.find(x => x.name === N.card) || {}).expected, 53.24);
  const r = await Till.closeSession({counts: {[N.card]: 53.24}}); c.eq('asked about a difference', r.asked, ''); c.has('the till says', r.said, `Session ${T.need('session')} is closed.`); await Till.closeWindow(); await c.until('Sessions', T.need('sessionId'), {'Status': 'Closed & Posted', 'Orders Count': 3, 'Total Sales': 59.84, 'Closing Difference': 0, 'Orders to Post': 0, 'Failed Pickings': 0}, 120);
  await Till.open(T.need('till2')); c.eq('[till 2] says', (await Till.head()).says, 'No open session: open one'); Till.id = B.till;
}, {limit: 420});
Till.id = B.till; { const x = await Till.shut(B.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('end of the flow:', x); }
