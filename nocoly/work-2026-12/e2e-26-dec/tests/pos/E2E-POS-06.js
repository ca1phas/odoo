// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2); Till.id = B.till;
if (!S.session) { const x = await Till.shut(B.shop); if (x !== 'no session open') log('a session of this shop was still open:', x); }
const show = async () => (await Till.lines()).map(l => `${l.qty} ${l.name} ${two(l.amount)}`).join(' | ');
await T.step(1, async c => {
  S.left = Number((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance'] || 0); await Till.open(B.till); const r = await Till.openSession({cash: 'as left'}); c.eq('the window names what the last closing left', r.left, S.left); c.has('the till says', r.said, 'The session is open.'); c.eq('orders', r.head.orders, 0);
  S.session = r.head.session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid; await c.until('Sessions', T.need('sessionId'), {'Status': 'In Progress', 'Opening Cash Counted': S.left, 'Opening Difference': 0}, 40);
}, {limit: 240});
const cart = async () => { await Till.empty(T.need('session')); await Till.tap(N.mug); await Till.disc(N.mug, 10); const note = await Till.lineNote(N.mug, {quick: N.noteRed}); await Till.tap(N.tea); await Till.price(N.tea, '4.00'); const was = await Till.saleDiscount('percent', 10); return {note, was}; };
const sums = async (c, label) => { const s = await Till.sums(); c.eq(`${label}: Untaxed`, s.Untaxed, 23.85); c.eq(`${label}: 10% G`, s['10% G'], 2.38); c.eq(`${label}: Total`, s.Total, 26.23); };
await T.step(2, async c => {
  const r = await cart(); c.eq('the window Discount stands at', r.was, '10 Percentage'); c.eq('the note', r.note, N.noteRed); const l = await Till.lines(), at = n => l.find(x => x.name.startsWith(n)) || {};
  c.eq('lines without tax', await show(), `1 ${N.mug} 22.50 | 1 ${N.tea} 4.00 | 1 ${N.discount} (10%) -2.65`); c.has('line of the mug', at(N.mug).detail, '10% off'); c.eq('its note', at(N.mug).note, N.noteRed); c.has('line of the tea', at(N.tea).detail, 'price set'); await sums(c, 'the order');
  c.saw('the till shows the lines without tax and the tax below them (Odoo: setting Product Prices); with tax they are 24.75, 4.40 and -2.92: read at step 4');
});
await T.step(3, async c => {
  if (!/22\.50.*-2\.65/.test(await show().catch(() => ''))) await cart();
  c.has('150 as % Disc', ((await Till.disc(N.mug, '150')).find(x => x.name === N.mug) || {}).detail, '100% off'); c.has('back at 10', ((await Till.disc(N.mug, '10')).find(x => x.name === N.mug) || {}).detail, ' 10% off');
  await Till.saleDiscount('fixed', 500); c.eq('Total with RM 500 off', (await Till.sums()).Total, 0); await Till.saleDiscount('percent', 10); await sums(c, 'back at 10 % and 10 %');
});
await T.step(4, async c => {
  if (!S.order1) {
    if (!/22\.50.*-2\.65/.test(await show().catch(() => ''))) await cart();
    await Till.toPayment(); const d = await Till.method(N.cash); c.eq('to pay in cash', (d.pays[0] || {}).amount, 26.25); c.eq('Rounding', d.rounding, 0.02); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S.receipt1 = r.receipt; S.order1 = r.order; await Till.next();
  }
  if (!S.receipt1) { await Till.empty(T.need('session')); S.receipt1 = await Till.reprint(S.order1); await Till.backToSelling(); }
  for (const w of [N.noteRed, '10% discount off on 25.00', `${N.discount}`, 'Total · RM 26.25', 'Rounding · 0.02']) c.has('receipt', T.need('receipt1'), w);
  S.order1Id = await Till.order(T.need('order1')); await c.until('POS Orders', S.order1Id, {'Status': 'Paid', 'Untaxed Amount': 23.85, 'Taxes': 2.38, 'Total': 26.23, 'Rounding': 0.02, 'Amount Paid': 26.25}, 60);
  const l = await c.lines('POS Orders', S.order1Id, 'POS Order Lines', [{'Product': N.mug, 'Quantity': 1, 'Unit Price': 25, 'Discount (%)': 10, 'Total (Tax Incl.)': 24.75}, {'Product': N.tea, 'Quantity': 1, 'Unit Price': 4, 'Note': /Price set to 4\.00 \(list 4\.20\)/, 'Total (Tax Incl.)': 4.4}, {'Product': N.discount, 'Quantity': 1, 'Unit Price': -2.65, 'Total (Tax Incl.)': -2.92}], {secs: 30});
  if (l[0]) await c.rec('POS Order Lines', l[0]._rowid, {'Customer Note': N.noteRed, 'Discount (%)': 10});
}, {limit: 300});

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2); Till.id = B.till;
const show = async () => (await Till.lines()).map(l => `${l.qty} ${l.name} ${two(l.amount)}`).join(' | '), ready = () => Till.empty(T.need('session'));
// pay what is on the payment screen, keep the number under this key, empty order again
const settle = async (c, key, method) => { const d = await Till.method(method); c.eq('Validate can be pressed', d.validate, true); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); c.has('the till says', r.said, 'Paid.'); S[key + 'Slip'] = r.receipt; S[key] = r.order; await Till.next(); return d; };
await T.step(5, async c => {
  if (!S.order2) {
    await ready(); await Till.preset(N.eatIn); await Till.tap(N.coffee, 2); c.eq('lines', await show(), `2 ${N.coffee} 12.00 | 1 ${N.fee} (10%) 1.20`); await Till.toPayment(); await Till.tip('3.00'); const d = await settle(c, 'order2', N.card); c.eq('the card is asked for', (d.pays[0] || {}).amount, 17.52); c.eq('Total', d.total, 17.52);
  }
  for (const w of [N.eatIn, N.fee, N.tip, 'Total · RM 17.52']) c.has('receipt', T.need('order2Slip'), w);
  S.order2Id = await Till.order(T.need('order2')); await c.until('POS Orders', S.order2Id, {'Status': 'Paid', 'POS Preset': N.eatIn, 'Untaxed Amount': 16.2, 'Taxes': 1.32, 'Total': 17.52}, 60);
  await c.lines('POS Orders', S.order2Id, 'POS Order Lines', [{'Product': N.coffee, 'Quantity': 2, 'Total (Tax Incl.)': 13.2}, {'Product': N.fee, 'Quantity': 1, 'Total (Tax Incl.)': 1.32}, {'Product': N.tip, 'Quantity': 1, 'Total (Tax Incl.)': 3}], {secs: 30});
}, {limit: 300});
await T.step(6, async c => {
  if (!S.order3) {
    await ready(); c.eq('preset of the next order', await Till.preset(), 'No preset'); c.eq('customer on the till', await Till.customer(N.member), N.member); c.eq('price list', await Till.priceList(), N.members); c.eq('tile of the mug', ((await Till.tiles()).find(t => t.name === N.mug) || {}).price, /^25\.00\s*RM 20\.00$/);
    await Till.tap(N.mug); c.eq('Total', (await Till.sums()).Total, 22); await Till.toPayment(); const d = await settle(c, 'order3', N.card); c.eq('the card is asked for', (d.pays[0] || {}).amount, 22);
  }
  S.order3Id = await Till.order(T.need('order3')); await c.until('POS Orders', S.order3Id, {'Status': 'Paid', 'Customer': N.member, 'Pricelist': N.members, 'Total': 22}, 60); await c.lines('POS Orders', S.order3Id, 'POS Order Lines', [{'Product': N.mug, 'Quantity': 1, 'Unit Price': 20}], {secs: 30});
}, {limit: 300});
await T.step(7, async c => {
  await ready(); c.eq('customer on the new order', await Till.who(), ''); c.eq('price list of the new order', await Till.priceList(), 'Sales prices'); await Till.tap(N.glass); c.eq('with the sales prices', await show(), `1 ${N.glass} 30.00`); c.eq('chosen', await Till.priceList(N.members), N.members); c.eq('with [members]', await show(), `1 ${N.glass} 24.00`);
  c.eq('chosen', await Till.priceList('Sales prices'), 'Sales prices'); c.eq('with the sales prices again', await show(), `1 ${N.glass} 30.00`); c.eq('lines after Clear', (await Till.clear()).length, 0);
});
await T.step(8, async c => {
  if (!S.order4) {
    await ready(); await Till.customer(N.tourist); await Till.tap(N.mug); const s = await Till.sums(); c.eq('Total', s.Total, 25); c.ok('no 10% G', !('10% G' in s), JSON.stringify(s)); await Till.toPayment(); const d = await settle(c, 'order4', N.cash); c.eq('to pay in cash', (d.pays[0] || {}).amount, 25);
  }
  S.order4Id = await Till.order(T.need('order4')); await c.until('POS Orders', S.order4Id, {'Status': 'Paid', 'Customer': N.tourist, 'Fiscal Position': 'Foreign Trade', 'Taxes': x => Number(x || 0) === 0, 'Total': 25}, 60); const l = await c.lines('POS Orders', S.order4Id, 'POS Order Lines', [{'Product': N.mug, 'Quantity': 1, 'Total (Tax Incl.)': 25}], {secs: 30}); if (l[0]) await c.rec('POS Order Lines', l[0]._rowid, {'Taxes': 'EX', 'Tax Rate (%)': x => Number(x) === 0});
}, {limit: 300});
await T.step(9, async c => {
  S.names = S.names || {home: T.name('home delivery')}; const H = S.names.home;
  await ready(); await Till.preset(N.delivery); await Till.tap(N.coffee); const no = await Till.toPayment(); c.has('without a customer', no.refused || 'went on to payment', 'need a customer');
  // the preset asks for the customer's address: one without an address must be refused too (Odoo pos_order.js presetRequirementsFilled: "The selected customer needs an address.")
  await Till.customer(N.regular); const a = await Till.toPayment(); c.has('with a customer who has no address', a.refused || 'went on to payment', 'address'); await Till.closeWindow(); await Till.back();
  if (!S.order5) {
    c.eq('new customer', await Till.newCustomer({Name: H, Phone: '0123456789', Street: '7 Jalan Rumah', City: 'Shah Alam', ZIP: '40000', State: 'Selangor', Country: 'Malaysia'}), ''); c.eq('on the order', await Till.who(), H);
    await Till.toPayment(); const d = await settle(c, 'order5', N.card); c.eq('the card is asked for', (d.pays[0] || {}).amount, 6.6);
  }
  const k = (await api.find('Contacts', H, ['Name'])).filter(x => x.Name === H); c.eq('contacts of this name', k.length, 1); if (k[0]) await c.rec('Contacts', S.home = k[0]._rowid, {'Phone': /12-?345 ?6789$/, 'Street': '7 Jalan Rumah', 'City': 'Shah Alam', 'ZIP': '40000', 'State': /^Selangor/, 'Country': 'Malaysia'});
  S.order5Id = await Till.order(T.need('order5')); await c.until('POS Orders', S.order5Id, {'Status': 'Paid', 'Customer': H, 'POS Preset': N.delivery, 'Total': 6.6}, 60);
}, {limit: 400, again: true});

// ═══ part 3
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, r2 = v => Math.round(v * 100) / 100, ready = () => Till.empty(T.need('session')); Till.id = B.till;
const mins = t => { const m = t.match(/^(\d\d):(\d\d) (AM|PM)$/); return (m[1] % 12 + (m[3] === 'PM' ? 12 : 0)) * 60 + +m[2]; }, steps = l => l.every((t, i) => !i || mins(t.at) - mins(l[i - 1].at) === 20);
await T.step(10, async c => {
  if (!S.order6) {
    await ready(); await Till.preset(N.pickup); let w = await Till.times(); c.eq('window', w.title, `Time for ${N.pickup}`); c.eq('days offered', w.days.length, 7);
    w = await Till.day(1); c.eq('tomorrow', `${w.times.length} times from ${w.times[0].at} to ${w.times[w.times.length - 1].at}`, '43 times from 08:00 AM to 10:00 PM'); c.eq('tomorrow: every 20 minutes', steps(w.times), true);
    // today: from 08:00 AM on, only what is still to come (the till counts the seconds too, so a time that begins in this minute is gone), up to 10:00 PM
    const now = new Date(Date.now() + 8 * 3600e3), at = now.getUTCHours() * 60 + now.getUTCMinutes(), next = m => m <= 480 ? 480 : 480 + Math.ceil((m - 480) / 20) * 20, open = t => !t.full && mins(t.at) > at + 4;
    let n = 1; if (w.days[0].can) { w = await Till.day(0); c.ok('today: only what is still to come, up to 10:00 PM, every 20 minutes', w.times.length > 0 && [at - 1, at, at + 1, at + 2].map(next).includes(mins(w.times[0].at)) && w.times[w.times.length - 1].at === '10:00 PM' && steps(w.times), w.times.map(t => t.at).join(' ')); if (w.times.some(open)) n = 0; else w = await Till.day(1); }
    // the first free time; one that begins within 4 minutes is left, because step 11 looks for it again
    const free = w.times.find(t => n ? !t.full : open(t)); S.at = free.at; S.dayNo = n; const m = mins(free.at); S.stored = `${T.day(n)} ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; S.said = n ? `${T.day(n).split('-').reverse().join('/')} ${free.at}` : free.at;
    c.eq('clock in the top bar', await Till.time(free.at), S.said); await Till.tap(N.coffee); await Till.toPayment(); const d = await Till.method(N.card); c.eq('the card is asked for', (d.pays[0] || {}).amount, 6.6); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S.order6Slip = r.receipt; S.order6 = r.order; await Till.next();
  }
  c.has('receipt', T.need('order6Slip'), `${N.pickup}: ${S.said}`); S.order6Id = await Till.order(T.need('order6')); await c.until('POS Orders', S.order6Id, {'Status': 'Paid', 'POS Preset': N.pickup, 'Total': 6.6, 'Preset Time': new RegExp('^' + S.stored)}, 60);
}, {limit: 300});
await T.step(11, async c => {
  await ready(); T.need('at'); await Till.preset(N.pickup); await Till.times(); const w = await Till.day(S.dayNo), i = w.times.findIndex(t => t.at === S.at), t = w.times[i] || {}; c.eq(`${S.at} is marked full`, t.full, true); c.eq(`${S.at} can be chosen`, t.can, false); const next = w.times.slice(i + 1).find(x => !x.full) || {}; c.eq(`the next time ${next.at} can be chosen`, next.can, true);
  await Till.closeWindow(); c.eq('clock without a time', await Till.clock(), '--:--'); await Till.preset('No preset'); if (await Till.can('Clear')) await Till.clear(); c.eq('preset', await Till.preset(), 'No preset'); c.eq('clock', await Till.clock(), ''); c.eq('lines', (await Till.lines()).length, 0);
});
await T.step(12, async c => {
  if (!S.order7) {
    await ready(); S.card0 = Number((await api.get('Product Variants', P.v_postcard, ['On Hand']))['On Hand'] || 0); await Till.tap(N.postcard); await Till.disc(N.postcard, '100'); c.eq('Total', (await Till.sums()).Total, 0); const p = await Till.toPayment(); c.eq('payments', (p.pays || []).length, 0); c.has('the till says', await Till.say(), 'Nothing to pay.'); c.eq('Validate can be pressed', p.validate, true);
    const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); c.has('the till says', r.said, 'Paid.'); S.order7 = r.order; await Till.next();
  }
  S.order7Id = await Till.order(T.need('order7')); await c.until('POS Orders', S.order7Id, {'Status': /^(Paid|Posted)$/, 'Total': 0, 'Amount Paid': x => Number(x || 0) === 0, 'Inventory Status': 'Delivered'}, 120); 
  const pays = await api.related('POS Orders', S.order7Id, 'POS Payments', ['Amount', 'Payment Method']); c.eq('payments beyond one of 0.00', pays.length > 1, false); c.eq('money taken', pays.reduce((a, x) => a + Number(x.Amount || 0), 0), 0); if (pays.length) c.saw(`the till writes a payment of 0.00 (${pays[0]['Payment Method']}): that is what makes the order Paid. No money moves and the drawer stays as it is`);
  const d = await c.lines('POS Orders', S.order7Id, 'Delivery Transfer', [{'Status': 'Done'}], {secs: 30}); if (d[0]) await c.lines('Transfers', d[0]._rowid, 'Operations', [{'Product': N.postcard, 'Quantity': 1, 'Status': 'Done'}], {secs: 30}); await c.until('Product Variants', P.v_postcard, {'On Hand': S.card0 - 1}, 90);
}, {limit: 420});
await T.step(13, async c => {
  await ready(); await Till.box(); const f = await Till.figures(); c.eq('orders in the window', f.orders, 7); c.eq('Expected in the drawer', f.pairs['Expected in the drawer'], r2(S.left + 51.25)); c.eq('Cash counted stands at', f.cash, r2(S.left + 51.25)); c.eq('card expected', (f.counts.find(x => x.name === N.card) || {}).expected, 52.72);
  const r = await Till.closeSession({counts: {[N.card]: 52.72}}); c.eq('asked about a difference', r.asked, ''); c.has('the till says', r.said, `Session ${T.need('session')} is closed.`); await Till.closeWindow();
  await c.until('Sessions', T.need('sessionId'), {'Status': 'Closed & Posted', 'Orders Count': 7, 'Total Sales': 103.95, 'Closing Difference': 0, 'Orders to Post': 0, 'Failed Pickings': 0}, 120);
  for (const k of ['order1', 'order2', 'order3', 'order4', 'order5', 'order6', 'order7']) await c.until('POS Orders', S[k + 'Id'], {'Status': 'Posted'}, 60);
  const l = await c.lines('Sessions', S.sessionId, 'Journal Entries', [{'Type': /Invoice|Receipt/, 'Status': 'Posted'}], {secs: 90}); if (l[0]) await c.until('Invoices', l[0]._rowid, {'Total': 103.97, 'Payment Status': 'Paid', 'Amount Due': 0}, 60);
}, {limit: 600});
{ const x = await Till.shut(B.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('end of the flow:', x); }
