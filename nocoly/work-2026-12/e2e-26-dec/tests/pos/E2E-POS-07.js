// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2); Till.id = B.till;
if (!S.session) { const x = await Till.shut(B.shop); if (x !== 'no session open') log('a session of this shop was still open:', x); }
const onHand = async k => Number((await api.get('Product Variants', P['v_' + k], ['On Hand']))['On Hand'] || 0), ready = () => Till.empty(T.need('session'));
const show = async () => (await Till.lines()).map(l => l.child ? `+ ${l.qty} ${l.name}` : `${l.qty} ${l.name} ${two(l.amount)}`).sort().join(' | '), has = (...a) => a.sort().join(' | ');
// one set with these things in it. The only product of [extra] is chosen already when the window opens, as in Odoo 19.0 (combo_configurator_popup.js autoSelectSingleChoices): it is taken off when it is not wanted
const set = async (cup, drink, wrap) => { await Till.tap(N.giftSet); if (!wrap) await Till.comboTap(N.wrapping); await Till.comboTap(cup); return Till.comboTap(drink); };
await T.step(1, async c => {
  if (!S.session) {
    S.left = Number((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance'] || 0); S.oh = Object.fromEntries(await Promise.all(['mug', 'glass', 'tea', 'coffee'].map(async k => [k, await onHand(k)]))); c.saw(`left ${S.left}, on hand ${JSON.stringify(S.oh)}`);
    await Till.open(B.till); const r = await Till.openSession({cash: 'as left'}); c.eq('the window names what the last closing left', r.left, S.left); c.has('the till says', r.said, 'The session is open.'); c.eq('orders', r.head.orders, 0);
    S.session = r.head.session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid; await c.until('Sessions', T.need('sessionId'), {'Status': 'In Progress', 'Opening Cash Counted': S.left}, 40);
  }
  await ready(); await Till.tap(N.giftSet); const w = await Till.combo(), of = n => w.slots.find(s => s.name === n) || {items: []}; c.eq('window', w.title, N.giftSet);
  c.eq('[cup]', of(N.cup).says, '1 included'); c.eq('[drink]', of(N.drink).says, '1 included, up to 3'); c.eq('[extra]', of(N.extra).says, 'from RM 8.00'); c.eq('the glass costs', (of(N.cup).items.find(i => i.name === N.glass) || {}).extra, '+ RM 5.00');
  c.eq('the button can be pressed', w.can, false); if (of(N.extra).items.some(i => i.n)) c.saw('the wrapping, the only product of [extra], is chosen already and adds RM 8.00 until it is tapped off; Odoo 19.0 does the same');
  // Odoo: product.combo _order = 'sequence, id'; the three have the same Sequence and were made in the order cup, drink, extra, as they stand on the product
  c.eq('the choices from top to bottom', w.slots.map(s => s.name).join(' | '), [N.cup, N.drink, N.extra].join(' | ')); c.eq('the button', w.button, `Choose: ${N.cup}`); await Till.closeWindow();
}, {limit: 240});
await T.step(2, async c => {
  await ready(); const w = await set(N.mug, N.tea); c.eq('the button', w.button, 'Add to order · RM 40.00'); await Till.comboDone(); c.eq('lines', await show(), has(`1 ${N.giftSet} 40.00`, `+ 1 ${N.mug}`, `+ 1 ${N.tea}`)); const s = await Till.sums(); c.eq('Untaxed', s.Untaxed, 40); c.eq('10% G', s['10% G'], 4.01); c.eq('Total', s.Total, 44.01);
});
await T.step(3, async c => {
  await ready(); await set(N.mug, N.tea); await Till.comboDone(); await Till.qty(N.giftSet, 2); c.eq('lines', await show(), has(`2 ${N.giftSet} 80.00`, `+ 2 ${N.mug}`, `+ 2 ${N.tea}`)); c.eq('Total of 2 sets', (await Till.sums()).Total, 88);
  // Price is refused; what the cashier types after it must change nothing (in Odoo the digits belong to the key pressed last, product_screen.js onNumpadClick)
  const p = await Till.price(N.giftSet, '30'); c.has('Price', p.said, 'A combo has one price, shared by what is chosen in it. Give a discount instead.'); await Till.keys('30'); c.eq('lines after Price and 30', await show(), has(`2 ${N.giftSet} 80.00`, `+ 2 ${N.mug}`, `+ 2 ${N.tea}`)); c.eq('Total after it', (await Till.sums()).Total, 88); await Till.qty(N.giftSet, 2);
  await Till.disc(N.giftSet, 10); c.eq('Total with 10 % off', (await Till.sums()).Total, 79.21); await Till.disc(N.giftSet, 0); c.eq('Total without', (await Till.sums()).Total, 88);
}, {again: true});
await T.step(4, async c => {
  if (!S.order1) {
    if ((await Till.sums().catch(() => ({}))).Total !== 88) { await ready(); await set(N.mug, N.tea); await Till.comboDone(); await Till.qty(N.giftSet, 2); }
    await Till.toPayment(); const d = await Till.method(N.card); c.eq('the card is asked for', (d.pays[0] || {}).amount, 88); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S.order1 = r.order; await Till.next();
  }
  S.order1Id = await Till.order(T.need('order1')); await c.until('POS Orders', S.order1Id, {'Status': 'Paid', 'Untaxed Amount': 80, 'Taxes': 8, 'Total': 88, 'Inventory Status': 'Delivered'}, 120);
  const l = await c.lines('POS Orders', S.order1Id, 'POS Order Lines', [{'Product': N.giftSet, 'Quantity': 2, 'Unit Price': 0}, {'Product': N.mug, 'Quantity': 2, 'Unit Price': 34.25}, {'Product': N.tea, 'Quantity': 2, 'Unit Price': 5.75}], {secs: 30});
  if (l.length > 2) { const p = await c.rec('POS Order Lines', l[0]._rowid, {'Is Combo Parent': 'on', 'Line ID': /\d/}), id = (await api.get('POS Order Lines', l[0]._rowid, ['Line ID']))['Line ID']; for (const x of l.slice(1)) await c.rec('POS Order Lines', x._rowid, {'Combo Parent Line': id, 'Is Combo Parent': 'off'}); }
  const d = await c.lines('POS Orders', S.order1Id, 'Delivery Transfer', [{'Status': 'Done'}], {secs: 30}); if (d[0]) await c.lines('Transfers', d[0]._rowid, 'Operations', [{'Product': N.mug, 'Quantity': 2, 'Status': 'Done'}, {'Product': N.tea, 'Quantity': 2, 'Status': 'Done'}], {secs: 30});
}, {limit: 420});

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), r2 = v => Math.round(v * 100) / 100, ready = () => Till.empty(T.need('session')); Till.id = B.till;
const show = async () => (await Till.lines()).map(l => l.child ? `+ ${l.qty} ${l.name}` : `${l.qty} ${l.name} ${two(l.amount)}`).sort().join(' | '), has = (...a) => a.sort().join(' | '), drinks = w => w.slots.find(s => s.name === N.drink).items.map(i => i.n).join(' and ');
const cart = async () => { await ready(); await Till.tap(N.giftSet); await Till.comboTap(N.glass); await Till.comboTap(N.tea); return Till.comboTap(N.coffee); };
await T.step(5, async c => {
  let w = await cart(); w = await Till.comboMore(N.tea); c.eq('tea and coffee chosen', drinks(w), '2 and 1'); c.eq('one more tea', await Till.comboMore(N.tea), 'greyed out'); w = await Till.comboTap(N.coffee); c.eq('after a tap on the coffee', drinks(w), '2 and 1'); w = await Till.comboLess(N.tea); c.eq('one tea taken off', drinks(w), '1 and 1');
  c.eq('the button', w.button, 'Add to order · RM 57.20'); await Till.comboDone(); c.eq('lines', await show(), has(`1 ${N.giftSet} 57.20`, `+ 1 ${N.glass}`, `+ 1 ${N.tea}`, `+ 1 ${N.coffee}`, `+ 1 ${N.wrapping}`)); const s = await Till.sums(); c.eq('Untaxed', s.Untaxed, 57.2); c.eq('Total', s.Total, 62.77);
});
await T.step(6, async c => {
  if (!S.order2) {
    if ((await Till.sums().catch(() => ({}))).Total !== 62.77) { await cart(); await Till.comboDone(); }
    let w = await Till.choices(N.giftSet); c.eq('chosen before', w.slots.flatMap(s => s.items.filter(i => i.n).map(i => i.name)).sort().join(' | '), has(N.glass, N.tea, N.coffee, N.wrapping)); w = await Till.comboTap(N.mug); c.eq('the button', w.button, 'Change the order · RM 52.20'); await Till.comboDone(); c.eq('Untaxed with the mug', (await Till.sums()).Untaxed, 52.2);
    await Till.choices(N.giftSet); await Till.comboTap(N.glass); await Till.comboDone(); const s = await Till.sums(); c.eq('Untaxed with the glass again', s.Untaxed, 57.2); c.eq('Total', s.Total, 62.77); await Till.toPayment(); const d = await Till.method(N.cash); c.eq('to pay in cash', (d.pays[0] || {}).amount, 62.75); c.eq('Rounding', d.rounding, -0.02);
    const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S.slip = r.receipt; S.order2 = r.order; await Till.next();
  }
  const t = T.need('slip'), body = t.slice(t.indexOf(N.giftSet), t.indexOf('Subtotal')); c.has('receipt: the set', t, `1 ${N.giftSet} · 57.20`); for (const k of ['glass', 'tea', 'coffee', 'wrapping']) c.has('receipt: below it', body, `1 ${N[k]}`); c.eq('prices among the lines', (body.match(/\d+\.\d\d/g) || []).join(' '), '57.20'); c.has('receipt', t, 'Total · RM 62.75'); c.has('receipt', t, 'Rounding · -0.02');
  S.order2Id = await Till.order(T.need('order2')); await c.until('POS Orders', S.order2Id, {'Status': /^(Paid|Posted)$/, 'Untaxed Amount': 57.2, 'Total': 62.77, 'Rounding': -0.02, 'Amount Paid': 62.75}, 60);
}, {limit: 300});
await T.step(7, async c => {
  await ready(); await Till.box(); const f = await Till.figures(); c.eq('orders in the window', f.orders, 2); c.eq('Expected in the drawer', f.pairs['Expected in the drawer'], r2(S.left + 62.75)); c.eq('Cash counted stands at', f.cash, r2(S.left + 62.75)); c.eq('card expected', (f.counts.find(x => x.name === N.card) || {}).expected, 88);
  const r = await Till.closeSession({counts: {[N.card]: 88}}); c.eq('asked about a difference', r.asked, ''); c.has('the till says', r.said, `Session ${T.need('session')} is closed.`); await Till.closeWindow();
  await c.until('Sessions', T.need('sessionId'), {'Status': 'Closed & Posted', 'Orders Count': 2, 'Total Sales': 150.77, 'Closing Difference': 0, 'Orders to Post': 0, 'Failed Pickings': 0}, 120);
  const l = await c.lines('Sessions', S.sessionId, 'Journal Entries', [{'Type': /Invoice|Receipt/, 'Status': 'Posted'}], {secs: 90}); if (l[0]) await c.until('Invoices', l[0]._rowid, {'Total': 150.75, 'Payment Status': 'Paid', 'Amount Due': 0}, 60);
  for (const [k, n] of [['mug', 2], ['glass', 1], ['tea', 3], ['coffee', 1]]) await c.until('Product Variants', P['v_' + k], {'On Hand': S.oh[k] - n}, 90);
}, {limit: 600});
{ const x = await Till.shut(B.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('end of the flow:', x); }
