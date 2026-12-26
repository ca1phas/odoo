// ═══ part 1
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L); const Deck = rq(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L), D = Deck.till;      // Till: the till under POS Terminals; D: the till on the page
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100; Till.id = B.till;
const onHand = async k => num((await api.get('Product Variants', P['v_' + k], ['On Hand']))['On Hand']), show = async () => (await D.lines()).map(l => `${l.qty} ${l.name} ${two(l.amount)}`).join(' | ');
// the card of the shop on the dashboard of the page: its words, and the button that opens or shows its till
const card = () => Deck.frame().locator('.pos-card', {has: Deck.frame().locator(`button.title[title="${N.shop}"]`)}).first(), cardSays = async () => { await card().waitFor({timeout: 45000}); await sleep(1500); return L.norm((await card().innerText()).replace(/\s*\n\s*/g, ' · ')); };
const toTill = async word => { await card().waitFor({timeout: 45000}); const b = card().locator('.pos-go button.dk-btn.primary'); await b.filter({hasText: new RegExp(word)}).first().click(); await sleep(900); const m = Deck.frame().locator('.dk-menu:visible .dk-item'); if (await m.count()) await m.filter({hasText: new RegExp('^\\s*' + L.esc(N.till) + '\\s*$')}).first().click(); };
// the till of the page with an empty order, whatever an earlier step left
const ready = async () => {
  try { if (await Deck.frame().locator('.pos-over:visible').count() && (await D.head()).session === T.need('session')) { await D.closeWindow(); const s = await D.screen(); if (s === 'receipt') await D.next(); if (s === 'payment') await D.back(); if (await D.can('Clear')) await D.clear(); return; } } catch (e) { if (e.blocked) throw e; }
  await Deck.open(); await Deck.go('Dashboard'); await toTill('Continue Selling'); await Deck.choose(N.till); if (await D.can('Clear')) await D.clear();
};
// what is on the screen is paid in full with this method; the number of the order goes under this key
const settle = async (c, key, method, asked) => { await D.toPayment(); const d = await D.method(method); c.eq('to pay', (d.pays[0] || {}).amount, asked); const r = await D.validate(); c.ok('sale saved', r.ok, r.error || r.said); c.has('the till says', r.said, 'Paid.'); S['slip' + key] = r.receipt; S[key] = r.order; await D.next(); return d; };
if (!S.session) { const x = await (Till.free || Till.shut)(B.shop); if (x) log('at the start:', x); }
await T.step(1, async c => {
  if (!S.sessionId) {
    S.left = num((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance']); S.oh = Object.fromEntries(await Promise.all(['tea', 'L', 'mug', 'coffee'].map(async k => [k, await onHand(k)]))); c.saw(`left ${S.left}, on hand ${JSON.stringify(S.oh)}`);
    // the page remembers the terminal that was used last in this browser: as in a browser that is new to the shop
    await Deck.open(); await Deck.forget(); await Deck.open(); await Deck.go('Dashboard'); const t = (await cardSays()).replace(/,/g, ''); c.has('the card', t, 'Closed'); c.has('the card: balance', t, `RM ${two(S.left)}`);
    await toTill('Open Register'); await D.wait(async () => /The last closing left/.test(await Deck.dialog()), 60, 'the window Opening Control'); const w = (await Deck.dialog()).replace(/,/g, ''); c.has('the window', w, `Opening Control: ${N.shop}`); c.has('expected cash', w, `The last closing left RM ${two(S.left)}`);
    await Deck.frame().locator('.dk-dialog input.pos-sum').first().fill(two(S.left)); await Deck.press('Open Register'); const ch = await Deck.choose(N.till); if (ch.title) c.saw(ch.title); await D.wait(async () => (await D.head()).open, 60, 'the open session on the till of the page'); S.session = (await D.head()).session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid;
  }
  await c.until('Sessions', T.need('sessionId'), {'Status': 'In Progress', 'Opening Cash Counted': S.left, 'Opening Difference': 0}, 60); const h = await D.head(); c.has('top of the till', h.says, N.till); c.eq('its session', `${h.session} ${h.orders}`, `${S.session} 0`);
}, {limit: 300});
await T.step(2, async c => {
  // what a till offers: its tabs and tiles, the sizes of the T-shirt, the choices of the gift set
  const offer = async t => { const o = {tabs: (await t.tabs()).join(' | '), tiles: (await t.tiles()).map(x => `${x.name} ${x.price} ${x.mark}`.trim()).sort()}; await t.tap(N.tshirt); o.sizes = (await t.window()).replace(/ · /g, ' '); await t.closeWindow(); await t.tap(N.giftSet); o.set = (await t.combo()).slots.map(s => s.name + ': ' + s.items.map(i => `${i.name} ${i.extra}`).sort().join(', ')).sort().join(' | '); await t.closeWindow(); return o; };
  await ready(); const page = await offer(D); await Till.open(B.till); const own = await offer(Till); await Till.clear().catch(() => {});
  for (const k of ['tabs', 'sizes', 'set']) c.eq(`${k}: the same on both`, page[k], own[k]); c.eq('tiles: the same on both', page.tiles.join(' | '), own.tiles.join(' | ')); c.eq('tiles', page.tiles.length, 10); c.has('tile', page.tiles.join(' | '), `${N.giftSet} RM 40.00`); c.has('tile', page.tiles.join(' | '), `${N.postcard} RM 2.00`); c.ok('T-shirt L costs 50.00', /L ?RM 50\.00/.test(page.sizes), page.sizes); for (const k of ['tip', 'discount', 'fee']) c.not('tiles', page.tiles.join(' | '), N[k]);
  const m = L.wsMeta('POS Terminals'), v = m.views.find(x => x.name === 'Point of Sale'); await ems.page.goto(`${L.BASE}/worksheet/${m.id}/view/${v.viewId}`, {waitUntil: 'domcontentloaded', timeout: 45000}); const tabs = await D.wait(async () => { const t = await ems.page.evaluate(() => [...document.querySelectorAll('.workSheetViewItem')].filter(e => e.offsetWidth).map(e => e.innerText.trim())); return t.includes('Register') ? t : null; }, 40, 'the tabs of POS Terminals'); c.saw('tabs of POS Terminals: ' + tabs.join(' | ') + '; All stands in the list of views at the left of them'); c.ok('Point of Sale and Register are there', tabs.includes('Point of Sale') && tabs.includes('Register'), tabs.join(' | ')); c.ok('no unfinished tab Custom View', !tabs.some(x => /Custom View/i.test(x)), tabs.join(' | '));
}, {limit: 240});
await T.step(3, async c => {
  if (!S.o1) {
    await ready(); await D.tap(N.tea); await D.tap(N.tshirt); await D.pick('L'); c.eq('lines', await show(), `1 ${N.tea} 4.20 | 1 ${N.tshirt} (L) 50.00`); const s = await D.sums(); c.eq('Taxes', s.Taxes, 5.42); c.eq('Total', s.Total, 59.62);
    await D.toPayment(); let d = await D.method(N.cash); c.eq('to pay in cash', (d.pays[0] || {}).amount, 59.6); c.eq('Rounding', d.rounding, -0.02); await D.keys('60'); d = await D.due(); c.eq('with 60 typed', `${d.state} ${two(d.amount)}`, 'Change 0.40'); const r = await D.validate(); c.ok('sale saved', r.ok, r.error || r.said); c.eq('Change', r.change, 0.4); S.slipo1 = r.receipt; S.o1 = r.order; await D.next();
  }
  S.o1Id = S.o1Id || await Till.order(S.o1); await c.until('POS Orders', S.o1Id, {'Status': 'Paid', 'Untaxed Amount': 54.2, 'Taxes': 5.42, 'Total': 59.62, 'Rounding': -0.02, 'Amount Paid': 60, 'Change Given': 0.4, 'Balance Due': 0}, 60);      // Amount Paid is what was handed over, as on an order of the other till
  // the receipt: what the till under POS Terminals prints on every receipt (E2E-POS-04)
  for (const [what, w] of [['number', S.o1], ['total', 'RM 59.60'], ['change', '0.40'], ['words of the shop at the top', N.header], ['company', 'NOCOLY SDN. BHD.'], ['tax by its rate', '10% G'], ['words of the shop at the foot', N.footer]]) c.has(`receipt: ${what}`, S.slipo1, w);
}, {limit: 240});
await T.step(4, async c => {
  if (!S.o2) {
    await ready(); c.eq('customer', await D.customer(N.member), N.member); await D.tap(N.mug); c.eq('line at the price of the member', await show(), `1 ${N.mug} 20.00`); await D.park(); await sleep(700); c.eq('lines after Park', (await D.lines()).length, 0); c.eq('customer after Park', await D.who(), ''); c.eq('parked orders', await D.parked(), 1); c.eq('price of the mug after Park', ((await D.tiles()).find(x => x.name === N.mug) || {}).price, 'RM 25.00');
    await D.tap(N.coffee); c.eq('line', await show(), `1 ${N.coffee} 6.00`); c.eq('Total', (await D.sums()).Total, 6.6); const d = await settle(c, 'o2', N.card, 6.6); c.eq('Rounding with the card', d.rounding, 0);
  }
  S.o2Id = S.o2Id || await Till.order(S.o2); await c.until('POS Orders', S.o2Id, {'Status': 'Paid', 'Total': 6.6, 'Amount Paid': 6.6, 'Customer': ''}, 60);
}, {limit: 240});
await T.step(5, async c => {
  if (!S.o3) { await ready(); const l = await D.parkedList(); c.ok('the parked order', l.length === 1 && l[0].includes(N.member), l.join(' | ')); await D.resume(0); c.eq('customer', await D.who(), N.member); c.eq('line', await show(), `1 ${N.mug} 20.00`); c.eq('Total', (await D.sums()).Total, 22); await settle(c, 'o3', N.card, 22); c.eq('parked orders left', await D.parked(), 0); }
  S.o3Id = S.o3Id || await Till.order(S.o3); await c.until('POS Orders', S.o3Id, {'Status': 'Paid', 'Total': 22, 'Customer': N.member, 'Pricelist': N.members}, 60);
}, {limit: 240});

// ═══ part 2
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L); const Deck = rq(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L), D = Deck.till;
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100; Till.id = B.till;
const show = async () => (await D.lines()).map(l => `${l.qty} ${l.name} ${two(l.amount)}`).join(' | '), idOf = async k => S[k + 'Id'] || (S[k + 'Id'] = await Till.order(T.need(k)));
const toPage = async () => { const on = await (async () => Deck.frame().locator('button.dk-nav-b').first().isVisible())().catch(() => false); if (!on) await Deck.open(); if (await Deck.frame().locator('.pos-over:visible').count()) { await D.closeWindow(); if (await D.screen() === 'receipt') await D.next(); if (await D.can('Clear')) await D.clear(); await D.leave(); } };
// Orders › Orders › the order, as a person finds it
const openOrder = async no => { await toPage(); await Deck.go('Orders', 'Orders'); await Deck.clear(); await Deck.search(no); return Deck.openRow(no); };
// the button Refund of the open order → the lines on the till
const refund = async no => { await Deck.press('Refund'); await Deck.choose(N.till); await D.wait(async () => (await D.head()).says.includes(`Refund of ${no}`) && (await D.lines()).length, 45, 'the goods of the order on the till'); await sleep(600); return show(); };
const payOut = async (c, key, method, asked) => { const d = await D.toRefund(); c.eq('Refund total', d.refused || d.total, r2(asked === 4.6 ? 4.62 : asked)); const p = await D.method(method); c.eq('to pay out', Math.abs((p.pays[0] || {}).amount), asked); const r = await D.validateRefund(); c.ok('refund saved', r.ok, r.error || r.said); c.has('the till says', r.said, 'Refund paid.'); S['slip' + key] = r.receipt; S[key] = r.order; await D.next(); };
await T.step(6, async c => {
  const o1 = await idOf('o1');
  if (!S.r1) { const f = await openOrder(S.o1); c.eq('the order stands at', f.on, 'Paid'); c.ok('Refund is offered', f.buttons.includes('Refund'), f.buttons.join(', ')); c.eq('goods of the order', await refund(S.o1), `-1 ${N.tea} -4.20 | -1 ${N.tshirt} (L) -50.00`); await D.remove(`${N.tshirt} (L)`); c.eq('left on the refund', await show(), `-1 ${N.tea} -4.20`); c.eq('Refund', (await D.sums()).Refund, 4.62); await payOut(c, 'r1', N.cash, 4.6); }
  await c.until('POS Orders', await idOf('r1'), {'Status': 'Paid', 'Total': -4.62, 'Amount Paid': -4.6, 'Refund Of': new RegExp(S.o1 + '$')}, 60); await c.until('POS Orders', o1, {'Refundable Qty': 1}, 60); await c.until('Product Variants', P.v_tea, {'On Hand': S.oh.tea}, 120);
  const f = await openOrder(S.o1); c.ok('Refund is still offered', f.buttons.includes('Refund'), f.buttons.join(', ')); c.eq('goods that can still come back', await refund(S.o1), `-1 ${N.tshirt} (L) -50.00`); await D.clear(); await D.leave();
}, {limit: 360});
await T.step(7, async c => {
  if (!S.r2) { const f = await openOrder(T.need('o3')); c.has('its customer', f.fields.Customer || '', N.member); c.eq('goods of the order', await refund(S.o3), `-1 ${N.mug} -20.00`); await payOut(c, 'r2', N.card, 22); }
  await c.until('POS Orders', await idOf('r2'), {'Status': 'Paid', 'Total': -22, 'Customer': N.member}, 60); await c.until('POS Orders', await idOf('o3'), {'Refundable Qty': 0}, 60); const f = await openOrder(S.o3); c.ok('no Refund any more', !f.buttons.includes('Refund'), f.buttons.join(', '));
}, {limit: 300});
await T.step(8, async c => {
  await toPage(); await Deck.go('Products', 'Price Check'); const f = Deck.frame(), says = async () => L.norm(await f.locator('.pos-check .pos-card2').last().innerText());
  const pick = async (label, word) => { const b = f.locator('.pos-pick', {hasText: new RegExp('^\\s*' + label)}).first(), i = b.locator('input'); await i.click(); await i.fill(word); const o = b.locator('.pos-found button', {hasText: new RegExp('^\\s*' + L.esc(word) + '\\s*$')}).first(); await o.waitFor({timeout: 20000}); await o.click(); await Deck.quiet(); await sleep(1500); };
  await pick('Product', N.mug); const drop = f.locator('.pos-pick', {hasText: /^\s*Customer/}).first().locator('button[title="Clear"]'); if (await drop.count()) { await drop.click(); await sleep(1500); } let t = await says(); c.has('without a customer', t, 'RM 25.00 for one piece'); c.has('without a customer', t, 'the sales price counts');
  await pick('Customer', N.member); t = await says(); c.eq('price for the member', (t.match(/^RM ([\d.]+)/) || [])[1], '20.00'); c.has('the rule that gives it', t, N.members); c.has('the rule that gives it', t, '20% off');
}, {limit: 160});
await T.step(9, async c => {
  await toPage(); await Deck.go('Orders', 'Payments'); await Deck.clear(); const l = await Deck.search(T.need('session')); c.saw('payments: ' + JSON.stringify(l[0] || {})); const money = l.map(x => `${x.Method || x['Payment Method']} ${two(num(x.Amount))}`).sort(); c.eq('payments of this session', money.join(' | '), [`${N.card} -22.00`, `${N.card} 22.00`, `${N.card} 6.60`, `${N.cash} -4.60`, `${N.cash} 60.00`].sort().join(' | '));
  await Deck.go('Orders', 'Deliveries'); await Deck.clear(); const moved = []; for (const k of ['o1', 'o2', 'o3', 'r1', 'r2']) { await Deck.clear(); let d = await Deck.search(S[k]); if (!d.length) { await Deck.clear(); d = await Deck.search(S[k]); } if (k === 'o1') c.saw('delivery: ' + JSON.stringify(d[0] || {})); moved.push(`${k}: ${[...new Set(d.map(x => x.Status))].join(',')}`); } c.eq('transfers of its orders', moved.join(' ; '), 'o1: Done ; o2: Done ; o3: Done ; r1: Done ; r2: Done');      // a search for a sale finds its return too
  // the member stands in the list of customers; his page shows what he bought and gave back today
  let says = '', n = 0; for (let k = 0; !says.includes(S.o3) && k < Math.max(1, n); k++) { await Deck.go('Orders', 'Customers'); await Deck.clear(); await Deck.search(N.member); const cards = Deck.frame().locator('.dk-card:not(.ghost), .dk-row', {hasText: N.member}); n = await cards.count(); if (!n) break; await cards.nth(k).click(); await Deck.frame().locator('.dk-form').first().waitFor({timeout: 30000}); await Deck.quiet(); await Deck.tab('Point of Sale'); await sleep(2500); says = L.norm(await Deck.frame().locator('.dk-form').first().innerText()); }      // a name can stand twice in the list
  c.ok('the customer is found', n > 0, String(n)); S.member = says.slice(0, 1500); c.has('his sale', says, S.o3); c.has('his refund', says, S.r2);
}, {limit: 300});

// ═══ part 3
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L); const Deck = rq(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L), D = Deck.till;
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100; Till.id = B.till;
const card = () => Deck.frame().locator('.pos-card', {has: Deck.frame().locator(`button.title[title="${N.shop}"]`)}).first(), cardSays = async () => { await card().waitFor({timeout: 45000}); await sleep(1500); return L.norm((await card().innerText()).replace(/\s*\n\s*/g, ' · ')).replace(/,/g, ''); };
await T.step(10, async c => {
  const out = r2(S.left + 55);
  if ((await api.get('Sessions', T.need('sessionId'), ['Status'])).Status === 'In Progress') {
    // the tab Point of Sale of POS Terminals: a card for each terminal
    const m = L.wsMeta('POS Terminals'), v = m.views.find(x => x.name === 'Point of Sale'); await ems.page.goto(`${L.BASE}/worksheet/${m.id}/view/${v.viewId}`, {waitUntil: 'domcontentloaded', timeout: 45000}); let t = ''; await D.wait(async () => { t = L.norm(await Deck.frame().evaluate(() => document.body.innerText)); return t.includes(N.till) && t.includes('Open register'); }, 60, 'the cards of the terminals'); const mine = t.slice(t.indexOf(`${N.till} ${N.shop}`)).split('Open register')[0]; c.has('the tab Point of Sale of POS Terminals', mine, `Session ${S.session}`); c.has('the tab Point of Sale of POS Terminals', mine, 'Open'); const other = t.slice(t.indexOf(`${N.till} 2 ${N.shop}`)).split('Open register')[0]; c.has('the card of the other terminal of this shop', other, `Session ${S.session}`); c.has('the card of the other terminal of this shop', other, 'Open');
    await Deck.open(); await Deck.go('Dashboard'); const w = await cardSays(); c.has('the card', w, S.session); c.has('the card', w, `Opening · RM ${two(S.left)}`); c.has('the card', w, '5 Sold · RM 61.60'); await ems.shot('card5');
    await card().locator('button.dk-btn', {hasText: /^\s*Close\s*$/}).first().click(); await D.wait(async () => /Payment Method/.test(await Deck.dialog()), 60, 'the window Closing Register'); const d = (await Deck.dialog()).replace(/,/g, ''); c.has('the window', d, `Closing Register: ${N.shop}`); c.ok('orders in the window', /5 orders:( ·)? RM 61\.60/.test(d), d.slice(0, 200)); c.has('Expected in the drawer', d, `RM ${two(out)}`); c.has('expected by card', d, 'RM 6.60'); await ems.shot('closingdeck');
    const f = Deck.frame(); await f.locator('.dk-dialog input[aria-label="Cash counted"]').fill(two(out)); await f.locator(`.dk-dialog input[aria-label="Counted: ${N.card}"]`).fill('6.60'); await Deck.press('Close Register'); let said = ''; await D.wait(async () => { said = L.norm(await f.evaluate(() => [...document.querySelectorAll('[class*=toast], [class*=notif]')].map(e => e.innerText).join(' | '))); return /closed/i.test(said); }, 90, 'the message that the session is closed'); c.saw(`the page says: ${said}`); c.has('the page says', said, S.session); c.has('the page says', said, 'RM 0.00');
  }
  await c.until('Sessions', S.sessionId, {'Status': 'Closed & Posted', 'Orders Count': 5, 'Total Sales': 61.6, 'Closing Difference': 0, 'Closing Cash Counted': out, 'Orders to Post': 0, 'Failed Pickings': 0}, 180); await Deck.open(); await Deck.go('Dashboard'); const e = await cardSays(); c.has('the card', e, 'Closed'); c.has('the card', e, `Balance · RM ${two(out)}`);
}, {limit: 420});
await T.step(11, async c => {
  await Deck.open(); await Deck.go('Reporting', 'Session Report'); const f = Deck.frame(), s = f.locator('.pos-bar select').first(); await s.waitFor({timeout: 30000}); const v = await D.wait(async () => s.evaluate((x, n) => { const o = [...x.options].find(y => y.text.startsWith(n)); return o ? o.value : ''; }, T.need('session')), 30, 'the session in the list'); await s.selectOption(v); await sleep(1500); await Deck.quiet();
  const tiles = async () => (await f.locator('.pos-tile').allInnerTexts()).map(L.norm).join(' | '); let t = ''; await D.wait(async () => { t = await tiles(); return /Net sales RM 61\.60/.test(t); }, 30); c.has('report', t, 'Gross sales RM 88.22'); c.has('report', t, 'Refunds RM -26.62'); c.has('report', t, 'Net sales RM 61.60'); await ems.shot('sessionreport');
  // the same figures in the Daily Sales Report on the session itself
  await ems.open('Sessions', S.sessionId); const own = () => ems.page.frames().find(x => /\/freefield/.test(x.url())); await D.wait(async () => own() && (await own().locator('button', {hasText: 'Show the sales report'}).count()), 60, 'the Daily Sales Report'); await own().locator('button', {hasText: 'Show the sales report'}).first().click(); let r = ''; await D.wait(async () => { r = L.norm(await own().evaluate(() => { const p = [...document.querySelectorAll('iframe')].map(i => i.contentDocument && i.contentDocument.body ? i.contentDocument.body.innerText : '').join(' '); return p || document.body.innerText; })); return /61\.60/.test(r); }, 60); S.daily = r.slice(0, 2500); c.has('Daily Sales Report', r, S.session); c.has('Daily Sales Report', r, 'Total (RM) 61.60'); for (const w of ['88.22', '-26.62']) c.has('Daily Sales Report', r, w);
}, {limit: 240});
await T.step(12, async c => {
  const l = await c.lines('Sessions', T.need('sessionId'), 'Journal Entries', [{'Type': 'Customer Invoice', 'Status': 'Posted', 'Total': 88.2}, {'Type': 'Customer Credit Note', 'Status': 'Posted', 'Total': 26.6}], {secs: 120}), of = t => (l.find(x => x.Type === t) || {})._rowid, inv = of('Customer Invoice'), cn = of('Customer Credit Note'); if (!inv || !cn) return;
  // the rounding is a line of its own and counts in Untaxed Amount, as in Odoo (seen in E2E-POS-04): 80.20 - 0.02 and 24.20 - 0.02
  await c.until('Invoices', inv, {'Customer / Vendor': N.walkin, 'Untaxed Amount': 80.18, 'Tax': 8.02, 'Payment Status': 'Paid', 'Amount Due': 0}, 120); await c.until('Invoices', cn, {'Customer / Vendor': N.walkin, 'Untaxed Amount': 24.18, 'Tax': 2.42, 'Payment Status': 'Paid', 'Amount Due': 0}, 120);
  const all = await api.find('Journal Items', '', ['Journal Entry', 'Account', 'Debit', 'Credit', 'Matching #'], {where: {'Partner': B.walkin}, pageSize: 300});
  for (const [what, id, side, want] of [['the invoice', inv, 'Credit', '28.60 and 59.60'], ['the credit note', cn, 'Debit', '22.00 and 4.60']]) { const own = (await api.related('Invoices', id, 'Items', ['Account'])).find(x => /Receivable/.test(x.Account)), nr = own && (await api.get('Journal Items', own._rowid, ['Matching #']))['Matching #']; const p = all.filter(x => nr && x['Matching #'] === nr && num(x[side]) && x._rowid !== own._rowid); c.eq(`${what} is settled with`, p.map(x => two(num(x[side]))).sort().join(' and '), want); }
}, {limit: 300});
{ const x = await Till.shut(B.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('end of the flow:', x); }
