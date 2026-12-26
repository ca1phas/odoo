// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100, ready = () => Till.empty(T.need('session')); Till.id = B.till;
const show = async () => (await Till.lines()).map(l => l.child ? `+ ${l.qty} ${l.name}` : `${l.qty} ${l.name} ${two(l.amount)}`).join(' | '), onHand = async k => num((await api.get('Product Variants', P['v_' + k], ['On Hand']))['On Hand']);
if (!S.session) { const x = await Till.shut(B.shop); if (x !== 'no session open') log('a session of this shop was still open:', x); }
const held = async v => (await api.find('Stock', '', ['Lot/Serial Number', 'On Hand', 'Location'], {where: {'Product': v}})).filter(x => num(x['On Hand']) > 0 && /^WH\/Stock/.test(x.Location));
const set = async () => { await Till.tap(N.giftSet); await Till.comboTap(N.wrapping); await Till.comboTap(N.mug); await Till.comboTap(N.tea); await Till.comboDone(); await Till.qty(N.giftSet, 2); };
// one of the four sales: goods on the screen, one method, the number under this key
const sell = async (c, key, method, total, asked, goods) => { if (S[key]) return; await ready(); await goods(); c.eq(`sale ${key}: Total`, (await Till.sums()).Total, total); await Till.toPayment(); const d = await Till.method(method); c.eq(`sale ${key}: to pay`, (d.pays[0] || {}).amount, asked); const r = await Till.validate(); c.ok(`sale ${key} saved`, r.ok, r.error || r.said); S['slip' + key] = r.receipt; S[key] = r.order; await Till.next(); };
await T.step(1, async c => {
  if (!S.session) {
    if (!(await held(P.v_radio)).length) { await Till.make('Lots & Serial Numbers', {'Lot/Serial Number': T.name('R-201'), 'Product': N.radio}, 'Lots & Serial Numbers'); const r = await Till.make('Stock', {'Product': N.radio, 'Location': 'WH/Stock', 'Lot/Serial Number': T.name('R-201')}, 'Stock'); await Till.count(r.rowId, 1); }
    // the mug of an earlier day (step 10): the sale by card of E2E-POS-04. When this flow is repeated alone it is refunded already: then a mug is sold and that session closed first
    const D = T.from('E2E-POS-04'); S.old = D.order2; S.oldId = D.order2Id; if (num((await api.get('POS Orders', S.oldId, ['Refundable Qty']))['Refundable Qty']) < 1) { await Till.open(B.till); await Till.openSession({cash: 'as left'}); const r = await Till.sale([[N.mug, 1]], [[N.card]]); S.old = r.order; S.oldId = await Till.order(r.order); await Till.closeSession({counts: {[N.card]: 27.5}}); await Till.closeWindow(); await c.until('POS Orders', S.oldId, {'Status': 'Posted'}, 120); c.saw('the sale of E2E-POS-04 was refunded by an earlier run: another mug was sold and its session closed first'); }
    const o = await api.get('POS Orders', S.oldId, ['Session']), s = (await api.find('Sessions', '', ['Session ID', 'Orders Count', 'Total Sales', 'Status'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === o.Session) || {}; S.oldSessionId = s._rowid; S.oldFigures = `${s['Session ID']} ${s.Status} ${num(s['Orders Count'])} ${two(num(s['Total Sales']))}`;
    S.left = num((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance']); S.oh = Object.fromEntries(await Promise.all(['mug', 'tea', 'radio'].map(async k => [k, await onHand(k)]))); c.saw(`left ${S.left}, on hand ${JSON.stringify(S.oh)}, earlier sale ${S.old} of ${S.oldFigures}`);
    await Till.open(B.till); const r = await Till.openSession({cash: 'as left'}); c.has('the till says', r.said, 'The session is open.'); S.session = r.head.session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid;
  }
  await sell(c, 'A', N.card, 55, 55, () => Till.tap(N.mug, 2));
  await sell(c, 'B', N.card, 165, 165, async () => { await Till.tap(N.radio); S.serial = (await Till.offered())[0].replace(/\s*On hand.*$/, ''); await Till.pick(S.serial); });
  await sell(c, 'C', N.card, 88, 88, set);
  await sell(c, 'D', N.cash, 26.23, 26.25, async () => { await Till.tap(N.mug); await Till.disc(N.mug, 10); await Till.tap(N.tea); await Till.price(N.tea, '4.00'); await Till.saleDiscount('percent', 10); });
  let h; await Till.wait(async () => { h = await Till.head(); return h.orders === 4 && h.total === 334.23; }, 40); c.eq('the session shows', `${h.orders} orders, ${two(h.total)}`, '4 orders, 334.23');
}, {limit: 480});
await T.step(2, async c => {
  await ready(); const t = await Till.reprint(T.need('A')); c.eq('the receipt again', t, S.slipA); for (const w of [`Ticket ${S.A}`, `2 ${N.mug} · 50.00`, '10% G · 5.00', 'Total · RM 55.00', `${N.card} · 55.00`]) c.has('receipt', t, w); await Till.backToSelling(); c.eq('back at the products', await Till.screen(), 'products');
});
await T.step(3, async c => {
  await ready(); const r = await Till.refund(T.need('A')); c.eq('lines', await show(), `-2 ${N.mug} -50.00`); c.eq('price', ((r.lines || [])[0] || {}).price, 25); c.has('top bar', r.bar, `Refund of ${S.A}`);
  await Till.tap(N.tea); c.has('another product', await Till.toast(), 'Finish or clear the refund first.'); c.eq('lines after it', (await Till.lines()).length, 1); const p = await Till.price(N.mug, '10'); c.has('Price', p.said, 'Refund lines keep the original price.'); await Till.keys('10'); c.eq('lines after typing 10', await show(), `-2 ${N.mug} -50.00`);
});
await T.step(4, async c => {
  if (!S.refA) {
    if (!(await Till.bar()).includes(`Refund of ${T.need('A')}`)) { await ready(); await Till.refund(S.A); }
    c.eq('3 typed as quantity', ((await Till.qty(N.mug, 3))[0] || {}).qty, -2); c.eq('1 typed', ((await Till.qty(N.mug, 1))[0] || {}).qty, -1); c.eq('Refund', (await Till.sums()).Refund, 27.5); await Till.toRefund();
    let d = await Till.method(N.cash, '20.00'); c.eq('at 20.00', `${d.state} ${two(d.amount)}`, 'Still to pay out 7.50'); c.eq('Validate refund can be pressed', d.validate, false); await Till.unpay(N.cash); d = await Till.method(N.cash, '30.00'); c.has('at 30.00', d.problem, 'What is paid out must be exactly the refund.'); c.eq('Validate refund can be pressed', d.validate, false); await Till.unpay(N.cash);
    d = await Till.method(N.cash, '27.50'); c.eq('at 27.50 Validate refund can be pressed', d.validate, true); const r = await Till.validateRefund(); c.ok('refund saved', r.ok, r.error || r.said); c.has('the till says', r.said, 'Refund paid.'); c.has('receipt', r.receipt, `of ${S.A}`); S.refA = r.order; await Till.next();
  }
}, {limit: 240});

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100, ready = () => Till.empty(T.need('session')); Till.id = B.till;
const show = async () => (await Till.lines()).map(l => l.child ? `+ ${l.qty} ${l.name}` : `${l.qty} ${l.name} ${two(l.amount)}`).join(' | '), onHand = async k => num((await api.get('Product Variants', P['v_' + k], ['On Hand']))['On Hand']);
// what is on the screen as a refund is paid out in full with this method; the number of the refund goes under this key
const payOut = async (c, key, method, total, asked) => { const d = await Till.toRefund(); c.eq('Refund total', d.total, total); const p = await Till.method(method); c.eq('to pay out', Math.abs((p.pays[0] || {}).amount), asked); c.eq('Validate refund can be pressed', p.validate, true); const r = await Till.validateRefund(); c.ok('refund saved', r.ok, r.error || r.said); c.has('the till says', r.said, 'Refund paid.'); S['slip' + key] = r.receipt; S[key] = r.order; await Till.next(); };
const idOf = async k => S[k + 'Id'] || (S[k + 'Id'] = await Till.order(T.need(k)));
await T.step(5, async c => {
  const id = await idOf('refA'); await c.until('POS Orders', id, {'Status': 'Paid', 'Total': -27.5, 'Refund Of': new RegExp(T.need('A') + '$'), 'Amount Paid': -27.5}, 60); await c.until('POS Orders', await idOf('A'), {'Refundable Qty': 1}, 60); await c.lines('POS Orders', id, 'Return Transfer', [{'Status': 'Done'}], {secs: 90});
  await c.until('Product Variants', P.v_mug, {'On Hand': S.oh.mug - 4}, 120); await ems.open('POS Orders', id); await c.form({'Status': 'Paid', 'Total': -27.5});
}, {limit: 300});
await T.step(6, async c => {
  await ready(); if (!S.refA2) { await c.until('POS Orders', await idOf('A'), {'Refundable Qty': 1}, 60); await Till.refund(T.need('A')); c.eq('lines', await show(), `-1 ${N.mug} -25.00`); await payOut(c, 'refA2', N.card, 27.5, 27.5); }
  await c.until('POS Orders', await idOf('A'), {'Refundable Qty': 0}, 60); const a = (await Till.orders(S.A)).find(o => o.name === S.A) || {}; c.eq('buttons of sale A', (a.can || []).join(), 'Receipt'); const f = (await Till.orders(S.refA)).find(o => o.name === S.refA) || {}; c.eq('a refund', f.refund, true); c.eq('buttons of the refund', (f.can || []).join(), 'Receipt'); await Till.closeWindow();
}, {limit: 300});
await T.step(7, async c => {
  if (!S.refD) { await ready(); await Till.refund(T.need('D')); c.eq('lines', await show(), `-1 ${N.mug} -22.50 | -1 ${N.tea} -4.00 | -1 ${N.discount} 2.65`); const s = await Till.sums(); c.eq('Untaxed', s.Untaxed, -23.85); c.eq('Refund', s.Refund, 26.23); await payOut(c, 'refD', N.cash, 26.23, 26.25); }
  await c.until('POS Orders', await idOf('refD'), {'Status': 'Paid', 'Total': -26.23, 'Amount Paid': -26.25, 'Rounding': -0.02}, 60); await c.until('POS Orders', await idOf('D'), {'Refundable Qty': 0}, 60);
}, {limit: 300});
await T.step(8, async c => {
  if (!S.refB) { await ready(); const r = await Till.refund(T.need('B')); c.eq('lines', await show(), `-1 ${N.radio} -150.00`); c.has('its serial number', ((r.lines || [])[0] || {}).detail, S.serial); await payOut(c, 'refB', N.card, 165, 165); }
  await c.until('POS Orders', await idOf('refB'), {'Status': 'Paid', 'Total': -165}, 60); const back = async () => (await api.find('Stock', '', ['Lot/Serial Number', 'On Hand', 'Location'], {where: {'Product': P.v_radio}})).filter(x => x['Lot/Serial Number'] === S.serial && num(x['On Hand']) > 0).map(x => `${x.Location} ${num(x['On Hand'])}`).join(' ; '); let at = ''; for (const t0 = Date.now(); !at && Date.now() - t0 < 120000; await sleep(2500)) at = await back(); c.eq(`${S.serial} is on hand`, at, 'WH/Stock 1');
  await ready(); await Till.tap(N.radio); const of = await Till.offered(); c.ok('the till offers it again', of.some(x => x.startsWith(S.serial)), of.join(' | ')); await Till.closeWindow();
}, {limit: 360});
await T.step(9, async c => {
  if (!S.refC) { await ready(); await Till.refund(T.need('C')); c.eq('lines', await show(), `-2 ${N.giftSet} -80.00 | + -2 ${N.mug} | + -2 ${N.tea}`); await Till.qty(N.giftSet, 1); c.eq('lines for one set', await show(), `-1 ${N.giftSet} -40.00 | + -1 ${N.mug} | + -1 ${N.tea}`); const s = await Till.sums(); c.eq('Untaxed', s.Untaxed, -40); c.eq('10% G', s['10% G'], -4.01); await payOut(c, 'refC', N.card, 44.01, 44.01); }
  await c.until('POS Orders', await idOf('refC'), {'Status': 'Paid', 'Total': -44.01}, 60); await c.until('Product Variants', P.v_mug, {'On Hand': S.oh.mug - 1}, 150); await c.until('Product Variants', P.v_tea, {'On Hand': S.oh.tea - 1}, 90);
  await ready(); await Till.refund(S.C); c.eq('left to refund', await show(), `-1 ${N.giftSet} -40.00 | + -1 ${N.mug} | + -1 ${N.tea}`); await Till.clear();
}, {limit: 420});
