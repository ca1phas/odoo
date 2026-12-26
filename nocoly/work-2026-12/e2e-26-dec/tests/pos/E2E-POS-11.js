// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100, ready = () => Till.empty(T.need('session')); Till.id = B.till;
const show = async () => (await Till.lines()).map(l => `${l.qty} ${l.name} ${two(l.amount)}`).join(' | '), onHand = async k => num((await api.get('Product Variants', P['v_' + k], ['On Hand']))['On Hand']), idOf = async k => S[k + 'Id'] || (S[k + 'Id'] = await Till.order(T.need(k)));
const held = async v => (await api.find('Stock', '', ['Lot/Serial Number', 'On Hand', 'Location'], {where: {'Product': v}})).filter(x => num(x['On Hand']) > 0 && /^WH\/Stock/.test(x.Location)).map(x => x['Lot/Serial Number']);
// the order on the screen is paid in full with this method; back: the shop pays out. The number of the order goes under this key
const settle = async (c, key, method, asked, back) => { const d = back ? await Till.toRefund() : await Till.toPayment(); if (d.refused) throw new Error('the till does not go to payment: ' + d.refused); const p = await Till.method(method); c.eq(back ? 'to pay out' : 'to pay', Math.abs((p.pays[0] || {}).amount), asked); c.eq('it can be validated', p.validate, true); const r = back ? await Till.validateRefund() : await Till.validate(); c.ok('order saved', r.ok, r.error || r.said); c.has('the till says', r.said, back ? 'Refund paid.' : 'Paid.'); S['slip' + key] = r.receipt; S[key] = r.order; await Till.next(); return p; };
if (!S.session) { const x = await Till.shut(B.shop); if (x !== 'no session open') log('a session of this shop was still open:', x); }
await T.step(1, async c => {
  if (!S.session) {
    // a replay of this flow alone may find no radio on the shelf: one is received first, as a shop does
    if (!(await held(P.v_radio)).length) { await Till.make('Lots & Serial Numbers', {'Lot/Serial Number': T.name('R-301'), 'Product': N.radio}, 'Lots & Serial Numbers'); const r = await Till.make('Stock', {'Product': N.radio, 'Location': 'WH/Stock', 'Lot/Serial Number': T.name('R-301')}, 'Stock'); await Till.count(r.rowId, 1); }
    S.left = num((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance']); S.oh = Object.fromEntries(await Promise.all(['mug', 'glass', 'tea', 'coffee', 'S', 'L', 'honey', 'radio'].map(async k => [k, await onHand(k)]))); c.saw(`left ${S.left}, on hand ${JSON.stringify(S.oh)}`);
    await Till.open(B.till); const r = await Till.openSession({cash: 'as left'}); c.has('the till says', r.said, 'The session is open.'); c.eq('counted', r.counted, S.left); S.session = r.head.session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid;
  }
  if (!S.sale) { await ready(); await Till.tap(N.radio); S.serial = (await Till.offered())[0].replace(/\s*On hand.*$/, ''); await Till.pick(S.serial); c.eq('Total', (await Till.sums()).Total, 165); await settle(c, 'sale', N.card, 165); }
  await c.until('POS Orders', await idOf('sale'), {'Status': 'Paid', 'Total': 165, 'Inventory Status': 'Delivered'}, 90); await c.until('Product Variants', P.v_radio, {'On Hand': S.oh.radio - 1}, 90); const h = await held(P.v_radio); c.ok('the number sold is no longer on hand', !h.includes(S.serial), `${S.serial}; on hand: ${h.join(' | ')}`);
}, {limit: 420});
await T.step(2, async c => {
  await ready(); await Till.tap(N.tea); c.eq('tea tapped', await show(), `1 ${N.tea} 4.20`); const w = await Till.preset(N.returns); const said = await Till.toast(); c.eq('no window', w, ''); c.has('the till says', said, 'Everything on this order comes back.'); await Till.tap(N.coffee);
  c.eq('lines', await show(), `-1 ${N.tea} -4.20 | -1 ${N.coffee} -6.00`); const s = await Till.sums(); c.eq('Refund', s.Refund, 11.22); c.ok('no Total beside it', s.Total === undefined, JSON.stringify(s)); c.eq('the button Refund can be pressed', await Till.can('Refund'), true); c.eq('a button Payment', await Till.can('Payment'), false); await ems.shot('returns');
}, {limit: 200});
await T.step(3, async c => {
  if (!S.back) { if (!/^-1 .* \| -1 /.test(await show())) { await ready(); await Till.preset(N.returns); await Till.tap(N.tea); await Till.tap(N.coffee); } const p = await settle(c, 'back', N.cash, 11.2, true); c.eq('rounding on the payment screen', Math.abs(p.rounding), 0.02); }
  await c.until('POS Orders', await idOf('back'), {'Status': 'Paid', 'Total': -11.22, 'Amount Paid': -11.2, 'Rounding': 0.02, 'POS Preset': N.returns, 'Refund Of': ''}, 60);
  // the flow says Return Transfer; the help text of that field: only when the order also hands goods over. An order that only takes goods back has its transfer in Delivery Transfer (seen in E2E-POS-10 too)
  const t = await c.lines('POS Orders', S.backId, 'Delivery Transfer', [{'Status': 'Done', 'Operation Type': /Receipts/}], {secs: 90}); if (t[0]) await c.lines('Transfers', t[0]._rowid, 'Operations', [{'Product': N.tea, 'Quantity': 1, 'Status': 'Done'}, {'Product': N.coffee, 'Quantity': 1, 'Status': 'Done'}], {secs: 30});
  await c.until('Product Variants', P.v_tea, {'On Hand': S.oh.tea + 1}, 90); await c.until('Product Variants', P.v_coffee, {'On Hand': S.oh.coffee + 1}, 90);
}, {limit: 360});
await T.step(4, async c => {
  if (!S.radioBack) {
    await ready(); const before = await held(P.v_radio); await Till.preset(N.returns); await Till.tap(N.radio); const of = (await Till.offered()).map(x => x.replace(/\s*(On hand|Expires|Expired).*$/, '')); c.ok('the number sold is offered', of.includes(T.need('serial')), of.join(' | ')); c.eq('numbers on hand that are offered', of.filter(x => before.includes(x)).join(' | '), ''); c.saw(`offered: ${of.join(' | ')}; on hand: ${before.join(' | ')}`);
    await Till.pick(S.serial); c.eq('line', await show(), `-1 ${N.radio} -150.00`); c.has('its number', (await Till.lines())[0].detail, S.serial); await settle(c, 'radioBack', N.card, 165, true);
  }
  await c.until('POS Orders', await idOf('radioBack'), {'Status': 'Paid', 'Total': -165, 'Amount Paid': -165}, 60); await c.until('Product Variants', P.v_radio, {'On Hand': S.oh.radio}, 90); let h = []; for (const t0 = Date.now(); !h.includes(S.serial) && Date.now() - t0 < 60000; await sleep(2000)) h = await held(P.v_radio); c.ok('the number is on hand again', h.includes(S.serial), h.join(' | '));
}, {limit: 360});

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100, ready = () => Till.empty(T.need('session')); Till.id = B.till;
const show = async () => (await Till.lines()).map(l => `${l.qty} ${l.name} ${two(l.amount)}`).join(' | '), idOf = async k => S[k + 'Id'] || (S[k + 'Id'] = await Till.order(T.need(k)));
// the order on the screen is paid in full with this method; back: the shop pays out. The number of the order goes under this key
const settle = async (c, key, method, asked, back) => { const d = back ? await Till.toRefund() : await Till.toPayment(); if (d.refused) throw new Error('the till does not go to payment: ' + d.refused); const p = await Till.method(method); c.eq(back ? 'to pay out' : 'to pay', Math.abs((p.pays[0] || {}).amount), asked); c.eq('it can be validated', p.validate, true); const r = back ? await Till.validateRefund() : await Till.validate(); c.ok('order saved', r.ok, r.error || r.said); c.has('the till says', r.said, back ? 'Refund paid.' : 'Paid.'); S['slip' + key] = r.receipt; S[key] = r.order; await Till.next(); return p; };
// an exchange has two transfers: what goes out and what comes in, both done, each with one article
const twoWays = async (c, id, out, back) => { for (const [table, product, type] of [['Delivery Transfer', out, /PoS|POS|Point of Sale|Deliver/], ['Return Transfer', back, /Receipts|Return/]]) { const t = await c.lines('POS Orders', id, table, [{'Status': 'Done', 'Operation Type': type}], {secs: 90}); if (t[0]) await c.lines('Transfers', t[0]._rowid, 'Operations', [{'Product': product, 'Quantity': 1, 'Status': 'Done'}], {secs: 30}); } };
await T.step(5, async c => {
  await ready(); await Till.preset(N.returns); await Till.preset('No preset'); c.eq('preset', await Till.preset(), 'No preset');
  // a code typed into the search box finds the tile and adds nothing, as in Odoo (product_screen.js, onPressEnterKey searches); a scanner types with no field in focus: both ways are tested
  const box = await Till.search(P.mugCode); await box.press('Enter'); await sleep(600); c.eq('tiles for the code typed into the search box', (await Till.tiles()).map(t => t.name).join(), N.mug); await Till.tap(N.mug); c.eq('line', await show(), `1 ${N.mug} 25.00`); c.eq('Total', (await Till.sums()).Total, 27.5); c.eq('the button Payment can be pressed', await Till.can('Payment'), true); c.eq('a button Refund', await Till.can('Refund'), false); c.eq('lines after Clear', (await Till.clear()).length, 0); await Till.search('');
  await Till.preset(N.returns); await Till.preset('No preset'); c.has('the scan', await Till.scan(P.mugCode, {free: true}), `Scanned ${N.mug}`); c.eq('line of the scan', await show(), `1 ${N.mug} 25.00`); c.eq('Total', (await Till.sums()).Total, 27.5); c.eq('lines after Clear', (await Till.clear()).length, 0);
}, {limit: 200});
await T.step(6, async c => {
  if (!S.honeyBack) {
    await ready(); await Till.tap(N.honey); await Till.pick(N.lotA); c.eq('line', await show(), `1 ${N.honey} 18.00`); c.has('its lot', (await Till.lines())[0].detail, N.lotA); await Till.press('+/-'); const l = (await Till.lines())[0]; c.eq('quantity after +/-', l.qty, -1); c.saw(`the line after +/-: ${l.detail} ${l.problem}`); await ems.shot('honey');
    if (!l.detail.includes(N.lotA)) { await Till.press('Serials'); c.saw(`offered: ${(await Till.offered()).join(' | ')}`); await Till.pick(N.lotA); }
    const s = await Till.sums(); c.eq('Refund', s.Refund, 18); c.ok('no tax', !Object.entries(s).some(([k, v]) => !/Untaxed|Refund/.test(k) && v), JSON.stringify(s)); await settle(c, 'honeyBack', N.cash, 18, true); c.has('the lot on the receipt', S.sliphoneyBack, N.lotA); c.has('the lot chosen stays on the line after +/-', l.detail, N.lotA);
  }
  await c.until('POS Orders', await idOf('honeyBack'), {'Status': 'Paid', 'Total': -18, 'Taxes': 0, 'Amount Paid': -18}, 60); await c.until('Product Variants', P.v_honey, {'On Hand': S.oh.honey + 1}, 90); await c.until('Stock', P.st_lotA, {'On Hand': S.oh.honey + 1}, 60);
}, {limit: 300});
await T.step(7, async c => {
  if (!S.swapUp) { await ready(); await Till.tap(N.tshirt); await Till.pick('S'); await Till.press('+/-'); await Till.tap(N.tshirt); await Till.pick('L'); c.eq('lines', await show(), `-1 ${N.tshirt} (S) -40.00 | 1 ${N.tshirt} (L) 50.00`); c.eq('Total', (await Till.sums()).Total, 11); await settle(c, 'swapUp', N.card, 11); }
  await c.until('POS Orders', await idOf('swapUp'), {'Status': 'Paid', 'Total': 11, 'Amount Paid': 11}, 60); await twoWays(c, S.swapUpId, `${N.tshirt} (L)`, `${N.tshirt} (S)`); await c.until('Product Variants', P.v_L, {'On Hand': S.oh.L - 1}, 90); await c.until('Product Variants', P.v_S, {'On Hand': S.oh.S + 1}, 90);
}, {limit: 420});
await T.step(8, async c => {
  if (!S.swapDown) { await ready(); await Till.tap(N.glass); await Till.press('+/-'); await Till.tap(N.mug); c.eq('lines', await show(), `-1 ${N.glass} -30.00 | 1 ${N.mug} 25.00`); c.eq('Refund', (await Till.sums()).Refund, 5.5); await settle(c, 'swapDown', N.cash, 5.5, true); }
  await c.until('POS Orders', await idOf('swapDown'), {'Status': 'Paid', 'Total': -5.5, 'Amount Paid': -5.5}, 60); await twoWays(c, S.swapDownId, N.mug, N.glass); await c.until('Product Variants', P.v_glass, {'On Hand': S.oh.glass + 1}, 90); await c.until('Product Variants', P.v_mug, {'On Hand': S.oh.mug - 1}, 90);
}, {limit: 420});

// ═══ part 3
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100, ready = () => Till.empty(T.need('session')); Till.id = B.till;
await T.step(9, async c => {
  await ready(); await Till.tap(N.tea); const l = await Till.qty(N.tea, 0); c.eq('quantity', (l[0] || {}).qty, 0); const says = await Till.say(); c.has('the till says', says, 'A quantity is 0. Change it or remove the line.'); c.eq('Payment can be pressed', await Till.can('Payment'), false); c.eq('screen', await Till.screen(), 'products'); c.eq('lines after Clear', (await Till.clear()).length, 0);
}, {limit: 200});
await T.step(10, async c => {
  await ready(); await Till.box(); const f = await Till.figures(), out = r2(S.left - 34.7); c.eq('orders in the window', f.orders, 6); c.eq('Expected in the drawer', f.pairs['Expected in the drawer'], out); c.eq('Cash counted stands at', f.cash, out); c.eq('card expected', (f.counts.find(x => x.name === N.card) || {}).expected, 11);
  const r = await Till.closeSession({counts: {[N.card]: 11}}); c.eq('asked about a difference', r.asked, ''); c.has('the till says', r.said, `Session ${T.need('session')} is closed.`); await Till.closeWindow(); await c.until('Sessions', T.need('sessionId'), {'Status': 'Closed & Posted', 'Orders Count': 6, 'Total Sales': -23.72, 'Closing Difference': 0, 'Orders to Post': 0, 'Failed Pickings': 0}, 180); await c.until('POS Configs', B.shop, {'Last Closing Cash Balance': out, 'Current Session': ''}, 40);
}, {limit: 420});
await T.step(11, async c => {
  // an exchange stands with its two lines on the side of its difference: the one of 11.00 in the invoice, the one of -5.50 in the credit note
  const l = await c.lines('Sessions', T.need('sessionId'), 'Journal Entries', [{'Type': 'Customer Invoice', 'Status': 'Posted', 'Total': 176}, {'Type': 'Customer Credit Note', 'Status': 'Posted', 'Total': 199.7}], {secs: 120}), of = t => (l.find(x => x.Type === t) || {})._rowid, inv = of('Customer Invoice'), cn = of('Customer Credit Note'); c.saw(l.map(x => `${x.Type} ${x.Total}`).join(' ; ')); if (!inv || !cn) return;
  // the rounding is a line of its own and counts in Untaxed Amount, as in Odoo (seen in E2E-POS-04): 183.20 - 0.02
  await c.until('Invoices', inv, {'Customer / Vendor': N.walkin, 'Untaxed Amount': 160, 'Tax': 16, 'Payment Status': 'Paid', 'Amount Due': 0}, 120); await c.until('Invoices', cn, {'Customer / Vendor': N.walkin, 'Untaxed Amount': 183.18, 'Tax': 16.52, 'Payment Status': 'Paid', 'Amount Due': 0}, 120);
  for (const [what, id] of [['invoice', inv], ['credit note', cn]]) c.saw(`${what}: ` + (await api.related('Invoices', id, 'Lines', ['Label', 'Subtotal', 'Taxes'])).map(x => `${x.Label} ${x.Subtotal} ${x.Taxes}`).join(' ; '));
  // what paid each: the items of the walk-in customer with the same Matching #
  const all = await api.find('Journal Items', '', ['Journal Entry', 'Account', 'Debit', 'Credit', 'Matching #'], {where: {'Partner': B.walkin}, pageSize: 300});
  for (const [what, id, side, want] of [['the invoice', inv, 'Credit', '176.00'], ['the credit note', cn, 'Debit', '165.00 and 34.70']]) { const own = (await api.related('Invoices', id, 'Items', ['Account'])).find(x => /Receivable/.test(x.Account)), nr = own && (await api.get('Journal Items', own._rowid, ['Matching #']))['Matching #']; const p = all.filter(x => nr && x['Matching #'] === nr && num(x[side]) && x._rowid !== own._rowid); c.eq(`${what} is settled with`, p.map(x => two(num(x[side]))).sort().join(' and '), want); c.saw(p.map(x => `${x['Journal Entry']} ${x[side]}`).join(' ; ')); }
}, {limit: 360});
{ const x = await Till.shut(B.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('end of the flow:', x); }
