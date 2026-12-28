// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, num = v => Number(v || 0), r2 = v => Math.round(v * 100) / 100; Till.id = B.till;
const onHand = async k => num((await api.get('Product Variants', P['v_' + k], ['On Hand']))['On Hand']);
const held = async v => (await api.find('Stock', '', ['Lot/Serial Number', 'On Hand', 'Location'], {where: {'Product': v}})).filter(x => num(x['On Hand']) > 0 && /^WH\/Stock/.test(x.Location));
if (!S.session) { const x = await Till.shut(B.shop); if (x !== 'no session open') log('a session of this shop was still open:', x); }
await T.step(1, async c => {
  // a replay of this flow alone may find the shelf empty: goods are received first, as a shop does
  if ((await held(P.v_radio)).length < 2) for (const k of ['R-101', 'R-102']) { await Till.make('Lots & Serial Numbers', {'Lot/Serial Number': T.name(k), 'Product': N.radio}, 'Lots & Serial Numbers'); const r = await Till.make('Stock', {'Product': N.radio, 'Location': 'WH/Stock', 'Lot/Serial Number': T.name(k)}, 'Stock'); await Till.count(r.rowId, 1); }
  if ((await held(P.v_honey)).reduce((a, x) => a + num(x['On Hand']), 0) < 2) await Till.count(P.st_lotA, 10);
  S.left = num((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance']); S.oh = Object.fromEntries(await Promise.all(['mug', 'L', 'honey', 'radio', 'postcard'].map(async k => [k, await onHand(k)]))); S.sold0 = num((await api.get('Products', P.mug, ['Sold'])).Sold); c.saw(`left ${S.left}, on hand ${JSON.stringify(S.oh)}, mugs sold ${S.sold0}`);
  await Till.open(B.till); const r = await Till.openSession({cash: 'as left'}); c.has('the till says', r.said, 'The session is open.'); c.eq('orders', r.head.orders, 0); S.session = r.head.session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid; await c.until('Sessions', T.need('sessionId'), {'Status': 'In Progress', 'Opening Cash Counted': S.left, 'Opening Difference': 0}, 40);
}, {limit: 420});
await T.step(2, async c => {
  T.need('session'); const want = (await held(P.v_radio)).map(x => x['Lot/Serial Number']).sort(); await Till.tap(N.radio); const of = (await Till.offered()).map(x => x.replace(/\s*On hand.*$/, '')); c.eq('serial numbers offered', of.slice().sort().join(' | '), want.join(' | ')); S.serial = of[0]; await Till.pick(S.serial);
  const box = await Till.search(P.mugCode); await box.press('Enter'); await sleep(600); c.eq('tiles for the code typed into the search box', (await Till.tiles()).map(t => t.name).join(), N.mug); await Till.search(''); c.saw('typed into the search box a code only finds the tile, as in Odoo (product_screen.js onPressEnterKey searches); a scanner types with no field in focus: tested so');
  if (!(await Till.lines()).some(l => l.name === N.mug)) c.has('the scan', await Till.scan(P.mugCode), `Scanned ${N.mug}`); c.eq('lines', (await Till.lines()).map(l => `${l.qty} ${l.name}`).join(' | '), `1 ${N.radio} | 1 ${N.mug}`); c.has('the line of the radio', (await Till.lines())[0].detail, S.serial); c.eq('Total', (await Till.sums()).Total, 192.5);
}, {limit: 240});
await T.step(3, async c => {
  const l = await Till.qty(N.radio, 2); c.eq('the line says', l[0].problem.replace(/^·\s*/, ''), 'serials needed: 2'); const p = await Till.toPayment(); c.has('Payment', p.refused || 'went to payment', 'Pick the serial numbers of'); if (!p.refused) await Till.back();
  const one = await Till.qty(N.radio, 1); c.eq('back at 1 the line says', one[0].problem, ''); const ok = await Till.toPayment(); c.eq('payment is open, total', ok.total, 192.5); await Till.back();
}, {limit: 200});
await T.step(4, async c => {
  const d = await Till.pay([[N.card]]); c.eq('the card is asked for', (d.pays[0] || {}).amount, 192.5); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); c.has('receipt', r.receipt, `SN/Lot: ${T.need('serial')}`); S.order1 = r.order; await Till.next();
  S.order1Id = await Till.order(S.order1); await c.until('POS Orders', S.order1Id, {'Status': 'Paid', 'Total': 192.5, 'Inventory Status': 'Delivered'}, 90);
  const lot = (await api.find('Pack Operation Lots', S.serial, ['Lot/Serial Number', 'POS Order', 'Product Variant'])).filter(x => x['Lot/Serial Number'] === S.serial); c.eq('Pack Operation Lots', lot.map(x => `${x['POS Order']} ${x['Product Variant']}`).join(' ; '), `${S.order1} ${N.radio}`);
  const t = (await api.related('POS Orders', S.order1Id, 'Delivery Transfer', ['Status']))[0]; if (t) { const m = await api.related('Transfers', t._rowid, 'Detailed Operations', ['Product', 'Lot/Serial Number']); c.ok('the delivery names the serial number', m.some(x => x['Lot/Serial Number'] === S.serial), m.map(x => `${x.Product} ${x['Lot/Serial Number']}`).join(' ; ')); } else c.ok('a delivery was made', false);
  await Till.tap(N.radio); const of = await Till.offered(); c.ok('the number sold is not offered again', !of.some(x => x.startsWith(S.serial)), of.join(' | ')); await Till.closeWindow(); c.eq('lines', (await Till.lines()).length, 0);
}, {limit: 420});

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, num = v => Number(v || 0), two = v => Number(v).toFixed(2); Till.id = B.till;
// an empty order on the till of this session, whatever an earlier step left
const ready = async () => { try { if ((await Till.head()).session === T.need('session')) { await Till.closeWindow(); const s = await Till.screen(); if (s === 'receipt') await Till.next(); if (s === 'payment') await Till.back(); if ((await Till.lines()).length) await Till.clear(); return; } } catch (e) { if (e.blocked) throw e; } await Till.open(B.till); };
const cart = async () => (await Till.lines()).map(l => `${l.qty} ${l.name}`).join(' | ');
await T.step(5, async c => {
  await ready(); const w = await Till.tap(N.tshirt); for (const [s, p] of [['S', '40.00'], ['M', '40.00'], ['L', '50.00']]) c.eq(`size ${s} costs`, new RegExp(`(^|· )${s} ?(· )?RM ${p.replace('.', '\\.')}`).test(w) ? p : w.slice(0, 200), p); await Till.pick('L'); c.eq('line of the T-shirt', await cart(), `1 ${N.tshirt} (L)`);
  await Till.tap(N.honey); await Till.pick(N.lotA); await Till.qty(N.honey, 2); const l = await Till.lines(); c.eq('lines', l.map(x => `${x.qty} ${x.name} ${two(x.price)}`).join(' | '), `1 ${N.tshirt} (L) 50.00 | 2 ${N.honey} 18.00`); c.has('the line of the honey', l[1].detail, N.lotA); const s = await Till.sums(); c.eq('Total', s.Total, 91); c.eq('10% G', s['10% G'], 5);
  await Till.toPayment(); const d = await Till.method(N.cash, '100'); c.eq('payment', `${d.state} ${two(d.amount)}`, 'Change 9.00'); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); c.eq('Change', r.change, 9); c.has('receipt', r.receipt, N.lotA); S.order2 = r.order; await Till.next();
  await c.until('Product Variants', P.v_L, {'On Hand': S.oh.L - 1}, 90); await c.until('Product Variants', P.v_honey, {'On Hand': S.oh.honey - 2}, 90); await c.until('Stock', P.st_lotA, {'On Hand': S.oh.honey - 2}, 60);
}, {limit: 480});
await T.step(6, async c => {
  await ready(); c.has('the scan of the pack', await Till.scan(P.packCode), `Scanned 6 x ${N.mug}`); c.eq('lines', await cart(), `6 ${N.mug}`); const s = await Till.sums(); c.eq('Untaxed', s.Untaxed, 150); c.eq('10% G', s['10% G'], 15); c.eq('Total', s.Total, 165);
  const d = await Till.pay([[N.card]]); c.eq('the card is asked for', (d.pays[0] || {}).amount, 165); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S.order3 = r.order; await Till.next(); await c.until('Product Variants', P.v_mug, {'On Hand': S.oh.mug - 7}, 120);
}, {limit: 420});
await T.step(7, async c => {
  await ready(); c.eq('an unknown code', await Till.scan('9990000000017'), 'No product with barcode 9990000000017'); c.eq('lines', await cart(), '');
  // tap one article, then scan another: only the scanned one may be added. The focus stays on the button tapped last, and a scanner ends with Enter
  await Till.tap(N.tea); await Till.scan(P.mugCode); c.eq('1 tea tapped, 1 mug scanned', await cart(), `1 ${N.tea} | 1 ${N.mug}`); await Till.clear();
  await Till.tap(N.tea); await Till.press('Qty'); await Till.keys('3'); await Till.scan(P.mugCode); c.eq('tea set to 3 on the keypad, 1 mug scanned', await cart(), `3 ${N.tea} | 1 ${N.mug}`); await Till.clear();
  await Till.tap(N.tea); await Till.scan('9990000000017'); c.eq('1 tea tapped, an unknown code scanned', await cart(), `1 ${N.tea}`); await Till.clear();
}, {limit: 240});
await T.step(8, async c => {
  await ready(); await Till.tap(N.wrapping); c.eq('Total', (await Till.sums()).Total, 8.64); await Till.toPayment(); const d = await Till.method(N.cash); c.eq('to pay in cash', (d.pays[0] || {}).amount, 8.65); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S.order4 = r.order; await Till.next();
  S.order4Id = await Till.order(S.order4); await c.until('POS Orders', S.order4Id, {'Status': 'Paid', 'Total': 8.64, 'Rounding': 0.01}, 60); await sleep(20000); await c.rec('POS Orders', S.order4Id, {'Inventory Status': 'Not Applicable', 'Delivery Transfer': '', 'Inventory Error': ''});
}, {limit: 300});

// ═══ part 3
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, num = v => Number(v || 0), r2 = v => Math.round(v * 100) / 100; Till.id = B.till;
const ready = async () => { try { if ((await Till.head()).session === T.need('session')) { await Till.closeWindow(); const s = await Till.screen(); if (s === 'receipt') await Till.next(); if (s === 'payment') await Till.back(); if ((await Till.lines()).length) await Till.clear(); return; } } catch (e) { if (e.blocked) throw e; } await Till.open(B.till); };
await T.step(9, async c => {
  await ready(); await Till.tap(N.postcard); const s = await Till.sums(); c.eq('Total', s.Total, 2); c.ok('no tax on the postcard', !Object.entries(s).some(([k, v]) => !/Untaxed|Total/.test(k) && v), JSON.stringify(s)); await Till.toPayment(); const d = await Till.method(N.cash); c.eq('to pay in cash', (d.pays[0] || {}).amount, 2); const r = await Till.validate(); c.ok('the sale is not stopped', r.ok, r.error || r.said); S.order5 = r.order; await Till.next();
  S.order5Id = await Till.order(S.order5); await c.until('POS Orders', S.order5Id, {'Status': 'Paid', 'Total': 2, 'Taxes': 0, 'Inventory Status': 'Delivered', 'Inventory Error': ''}, 90); await c.lines('POS Orders', S.order5Id, 'Delivery Transfer', [{'Status': 'Done'}], {secs: 20}); await c.until('Product Variants', P.v_postcard, {'On Hand': S.oh.postcard - 1}, 90);
  const st = (await api.find('Stock', '', ['On Hand', 'Location'], {where: {'Product': P.v_postcard}})).filter(x => /^WH\//.test(x.Location)).map(x => `${x.Location} ${num(x['On Hand'])}`).join(' ; '); c.eq('stock line of the postcard', st, `WH/Stock ${S.oh.postcard - 1}`);
}, {limit: 480});
await T.step(10, async c => { await c.until('Products', P.mug, {'Sold': S.sold0 + 7}, 150); await ems.open('Products', P.mug); await c.form({'Sold': S.sold0 + 7}); }, {limit: 300});
await T.step(11, async c => {
  await Till.open(B.till); await Till.box(); const f = await Till.figures(); c.eq('orders in the window', f.orders, 5); c.eq('Expected in the drawer', f.pairs['Expected in the drawer'], r2(S.left + 101.65)); c.eq('card expected', (f.counts.find(x => x.name === N.card) || {}).expected, 357.5); c.eq('Cash counted stands at', f.cash, r2(S.left + 101.65));
  const r = await Till.closeSession({counts: {[N.card]: 357.5}}); c.eq('asked about a difference', r.asked, ''); c.has('the till says', r.said, `Session ${T.need('session')} is closed.`); await Till.closeWindow();
  await c.until('Sessions', T.need('sessionId'), {'Status': 'Closed & Posted', 'Orders Count': 5, 'Total Sales': 459.14, 'Closing Difference': 0, 'Orders to Post': 0, 'Failed Pickings': 0}, 120); await c.until('POS Configs', B.shop, {'Last Closing Cash Balance': r2(S.left + 101.65), 'Current Session': ''}, 40);
  const l = await c.lines('Sessions', S.sessionId, 'Journal Entries', [{'Type': /Invoice|Receipt/, 'Status': 'Posted'}], {secs: 90}); if (l[0]) await c.until('Invoices', l[0]._rowid, {'Payment Status': 'Paid', 'Amount Due': 0, 'Total': 459.15}, 60);
}, {limit: 600});
{ const x = await Till.shut(B.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('end of the flow:', x); }
