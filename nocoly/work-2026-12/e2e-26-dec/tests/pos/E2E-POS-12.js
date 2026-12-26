// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100, ready = () => Till.empty(T.need('session')); Till.id = B.till;
const onHand = async k => num((await api.get('Product Variants', P['v_' + k], ['On Hand']))['On Hand']), idOf = async k => S[k + 'Id'] || (S[k + 'Id'] = await Till.order(T.need(k)));
// may a person not change this field? a rule speaks a moment after the form is drawn
const closed = async (field, opts) => { for (const t0 = Date.now(); ; await sleep(500)) { const s = await ems.state(field, opts); if (s.shown) { const {loc} = await ems.item(field, opts); if (s.readonly || (await loc.locator('.customFormItemControl .controlDisabled').count())) return true; } if (Date.now() - t0 > 9000) return s.shown ? false : 'not shown'; } };
const allClosed = async (c, what, fields, opts) => { const out = []; for (const f of fields) { const x = await closed(f, opts); if (x !== true) out.push(`${f}: ${x}`); } c.eq(`${what}: fields that can be changed`, out.join(' ; '), ''); };
const menuText = async () => { const t = await ems.page.locator('.hap-dropdown:visible, .hap-popover:visible, .Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts(); await ems.page.mouse.click(700, 12); await sleep(300); return t.join(' | ').replace(/\s+/g, ' '); };
const moreMenu = async () => { await ems.page.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); return menuText(); };
// the menu … of one row of the list on the screen, and what the bar offers when it is ticked
const rowMenu = async id => { const h = ems.page.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.moreOperate').click(); await sleep(800); return menuText(); };
if (!S.session) { const x = await Till.shut(B.shop); if (x !== 'no session open') log('a session of this shop was still open:', x); }
await T.step(1, async c => {
  if (!S.session) {
    S.left = num((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance']); S.oh = Object.fromEntries(await Promise.all(['mug', 'tea', 'L'].map(async k => [k, await onHand(k)]))); c.saw(`left ${S.left}, on hand ${JSON.stringify(S.oh)}`);
    await Till.open(B.till); const r = await Till.openSession({cash: 'as left'}); c.has('the till says', r.said, 'The session is open.'); S.session = r.head.session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid;
  }
  if (!S.sale) { await ready(); const r = await Till.sale([[N.mug, 1]], [[N.card]]); c.ok('sale saved', r.ok, r.error || r.said); S.sale = r.order; }
  await c.until('POS Orders', await idOf('sale'), {'Status': 'Paid', 'Total': 27.5}, 60); const p = await c.lines('POS Orders', S.saleId, 'POS Payments', [{'Payment Method': N.card, 'Amount': 27.5}], {secs: 30}); if (p[0]) S.pay = p[0]._rowid;
  await c.until('Sessions', T.need('sessionId'), {'Expected Cash in Drawer': S.left, 'Bank Payments Received': 27.5, 'Cash Payments Received': 0}, 90); await c.lines('Sessions', S.sessionId, 'Counted by Method', [{'Name': N.card, 'Expected': 27.5}], {secs: 60});
}, {limit: 360});
await T.step(2, async c => {
  if (!(await api.get('POS Payments', T.need('pay'), ['Payment Method']))['Payment Method'].includes(N.cash)) c.saved('payment', await ems.edit('POS Payments', S.pay, {'Payment Method': N.cash}, 'All'));
  await c.until('POS Payments', S.pay, {'Payment Method': N.cash, 'Amount': 27.5}, 30); await c.until('Sessions', T.need('sessionId'), {'Expected Cash in Drawer': r2(S.left + 27.5), 'Bank Payments Received': 0, 'Cash Payments Received': 27.5}, 90); await c.lines('Sessions', S.sessionId, 'Counted by Method', [{'Name': N.card, 'Expected': v => num(v) === 0}], {secs: 90}); await c.rec('POS Orders', S.saleId, {'Status': 'Paid', 'Amount Paid': 27.5, 'Balance Due': 0});
  await ems.open('Sessions', S.sessionId); await c.form({'Expected Cash in Drawer': r2(S.left + 27.5)});
}, {limit: 300});
await T.step(3, async c => {
  await ems.open('POS Payments', T.need('pay'), 'All'); await allClosed(c, 'the payment', ['Amount', 'POS Order', 'Session']);
  await ems.open('POS Orders', T.need('saleId')); await allClosed(c, 'the order', ['Session', 'Order Date', 'Company', 'POS Preset']);
  const {c: t} = await ems.item('POS Order Lines'); await ems.openRow('POS Order Lines', 1); await allClosed(c, 'its line', ['Product', 'Unit Price', 'Quantity', 'Discount (%)', 'Tax'], {ws: t.dataSource}); await ems.closeRow();
}, {limit: 240});
await T.step(4, async c => {
  S.note = S.note || T.name('asked for his name later'); await ems.open('POS Orders', T.need('saleId')); c.saved('customer and note', await ems.edit(null, null, {'Customer': N.regular, 'Internal Note': S.note})); await sleep(6000);
  await c.until('POS Orders', S.saleId, {'Customer': new RegExp(N.regular + '$'), 'Internal Note': S.note, 'Status': 'Paid', 'Total': 27.5, 'Balance Due': 0}, 40); await ems.reload(); await c.form({'Customer': N.regular, 'Status': 'Paid'});
}, {limit: 200});
await T.step(5, async c => {
  await ems.open('POS Orders', T.need('saleId')); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('no Cancel Order', !b.includes('Cancel Order'), 'buttons: ' + b.join(', ')); let m = await moreMenu(); c.ok('the menu of the order was read', /Copy ID/i.test(m), m); c.not('menu of the order', m, 'Delete');
  let said = 'its line has a Delete'; await ems.deleteRow('POS Payments', 1).catch(e => { said = e.message; }); c.has('the payment in the table of the order', said, 'offers no Delete');
  await ems.open('POS Payments', T.need('pay'), 'All'); m = await moreMenu(); c.ok('the menu of the payment was read', /Copy ID/i.test(m), m); c.not('menu of the payment', m, 'Delete');
  await ems.list('POS Payments', 'All'); const ref = (await api.get('POS Payments', S.pay, ['Payment Reference']))['Payment Reference']; await ems.listRows(ref); m = await rowMenu(S.pay); c.ok('the menu of its row was read', m.length > 5, m); c.not('menu of its row in the list', m, 'Delete'); c.rec && await c.rec('POS Payments', S.pay, {'Amount': 27.5});
}, {limit: 240});

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100; Till.id = B.till;
// a line typed in the back office, in the window of a new line. Answers with what the app filled in when the product was chosen
const newLine = async (product, qty) => {
  const {loc, c: t} = await ems.item('POS Order Lines'), n0 = await page.locator('.workSheetNewRecord:visible').count(); await loc.scrollIntoViewIfNeeded(); await loc.locator('.icon-plus, .icon-add').first().click(); for (const t0 = Date.now(); Date.now() - t0 < 15000 && (await page.locator('.workSheetNewRecord:visible').count()) <= n0;) await sleep(200); await ems.idle(700, 6000);
  const keep = ems.cur; ems.cur = L.wsMeta(t.dataSource); try { await ems.fill({'Product': product}); let v; for (const t0 = Date.now(); Date.now() - t0 < 15000; await sleep(500)) { v = await ems.values(['Unit Price', 'Quantity', 'Tax']); if (num(v['Unit Price']) && v.Tax) break; } if (num(v.Quantity) !== qty) await ems.fill({'Quantity': qty}); return {...await ems.submit(), by: `${v['Unit Price']} ${v.Tax}`}; } finally { ems.cur = keep; }
};
const closed = async (field, opts) => { for (const t0 = Date.now(); ; await sleep(500)) { const s = await ems.state(field, opts); if (s.shown) { const {loc} = await ems.item(field, opts); if (s.readonly || (await loc.locator('.customFormItemControl .controlDisabled').count())) return true; } if (Date.now() - t0 > 9000) return s.shown ? false : 'not shown'; } };
await T.step(6, async c => {
  if (!S.typed) {
    await ems.startNew('POS Orders', 'All'); const offered = await Till.offers('Session', ''), going = (await api.find('Sessions', '', ['Session ID', 'Status'], {pageSize: 300})).filter(x => x.Status === 'In Progress').map(x => x['Session ID']); c.eq('sessions offered', offered.slice().sort().join(' | '), going.sort().join(' | ')); c.ok('this session is among them', offered.includes(T.need('session')), offered.join(' | '));
    await ems.fill({'Session': S.session}); const a = await newLine(N.tea, 1); c.saved('line of the tea', a); c.eq('filled in for the tea', a.by, '4.20 10% G'); const b = await newLine(`${N.tshirt} (L)`, 1); c.saved('line of the T-shirt', b); c.eq('filled in for the T-shirt', b.by, '50.00 10% G'); const r = await ems.submit(); c.saved('order', r); S.typed = r.rowId;
  }
  await c.until('POS Orders', T.need('typed'), {'Status': 'New', 'Session': S.session, 'Untaxed Amount': 54.2, 'Taxes': 5.42, 'Total': 59.62, 'Balance Due': 59.62, 'Amount Paid': 0}, 90); await c.lines('POS Orders', S.typed, 'POS Order Lines', [{'Product': N.tea, 'Quantity': 1, 'Unit Price': 4.2}, {'Product': `${N.tshirt} (L)`, 'Quantity': 1, 'Unit Price': 50}], {secs: 30});
  S.typedNo = (await api.get('POS Orders', S.typed, ['Order Reference']))['Order Reference']; await sleep(12000); await c.rec('POS Orders', S.typed, {'Delivery Transfer': '', 'Status': 'New'}); await ems.open('POS Orders', S.typed); await c.form({'Status': 'New', 'Total': 59.62, 'Balance Due': 59.62});
}, {limit: 300});
await T.step(8, async c => {
  if (!S.gone) { await ems.startNew('POS Orders', 'All'); await ems.fill({'Session': T.need('session')}); const a = await newLine(N.tea, 1); c.saved('line of the tea', a); const r = await ems.submit(); c.saved('order', r); S.gone = r.rowId; }
  if ((await api.get('POS Orders', S.gone, ['Status'])).Status !== 'Cancelled') { await c.until('POS Orders', S.gone, {'Status': 'New', 'Total': 4.62}, 90); await ems.open('POS Orders', S.gone); const p = await ems.press('Cancel Order'); c.saved('Cancel Order', p); }
  await c.until('POS Orders', S.gone, {'Status': 'Cancelled', 'Total': 4.62}, 60); await ems.open('POS Orders', S.gone); const open = []; for (const f of ['Session', 'Order Date', 'Company', 'POS Preset']) { const x = await closed(f); if (x !== true) open.push(`${f}: ${x}`); } c.eq('fields of the cancelled order that can be changed', open.join(' ; '), ''); // the customer stays open, as in Odoo (pos_order_view.xml: partner_id is read-only only once the order has an invoice)
  const {loc, c: t} = await ems.item('POS Order Lines'); await loc.scrollIntoViewIfNeeded(); await sleep(900); c.eq('another line can be added', await loc.locator('.icon-plus:visible, .icon-add:visible').count(), 0); await ems.openRow('POS Order Lines', 1); for (const f of ['Product', 'Quantity', 'Unit Price']) c.eq(`${f} of its line is closed`, await closed(f, {ws: t.dataSource}), true); await ems.closeRow(); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('no way to sell it any more', !b.some(x => /Validate|Payment|Cancel|Deliver/.test(x)), 'buttons: ' + b.join(', '));
  await sleep(8000); await c.rec('POS Orders', S.gone, {'Delivery Transfer': '', 'Status': 'Cancelled'}); await c.until('Sessions', T.need('sessionId'), {'Total Sales': v => [27.5, 87.12].includes(num(v))}, 60);
}, {limit: 300});

// ═══ part 3
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const Deck = rq(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100; Till.id = B.till;
await T.step(7, async c => {
  if ((await api.get('POS Orders', T.need('typed'), ['Status'])).Status === 'New') {
    await Deck.open(); await Deck.go('Orders', 'Orders'); await Deck.search(T.need('typedNo')); const f = await Deck.openRow(S.typedNo); c.eq('the order on the page', f.title, S.typedNo); c.eq('it stands at', f.on, 'New'); c.ok('Take Payment is offered', f.buttons.includes('Take Payment'), f.buttons.join(', '));
    // the page remembers the terminal that was used last in this browser and then does not ask: as in a browser that is new to the shop
    await Deck.forget(); await Deck.press('Take Payment'); const w = await Deck.choose(N.till); c.has('the page asks', w.title, `Choose the terminal for order ${S.typedNo}`); c.ok('this terminal is offered', w.offered.includes(N.till), w.offered.join(' | ')); const t = Deck.till; await t.wait(async () => (await t.screen()) === 'payment', 40, 'the order on the payment screen'); await sleep(500); const d = await t.due(); c.eq('total', d.total, 59.62); c.has('top of the till', (await t.head()).says, `Order ${S.typedNo}`); const says = await t.say(); c.has('the way back', says, '← Back to Orders'); c.ok('the way back leads to no lines', !/← Back to order(?!s)/.test(says), says.slice(-200)); c.eq('Customer can be pressed', await t.can('👤 Customer', false), false);
    const m = await t.method(N.card); c.eq('the card is asked for', (m.pays[0] || {}).amount, 59.62); const r = await t.validate(); c.ok('order paid', r.ok, r.error || r.said); c.has('the till says', r.said, 'Paid.'); c.eq('number on the receipt', r.order, S.typedNo); await t.next(); await t.leave();
  }
  await c.until('POS Orders', S.typed, {'Status': /^(Paid|Posted)$/, 'Total': 59.62, 'Amount Paid': 59.62, 'Balance Due': 0, 'Inventory Status': 'Delivered'}, 90); await c.lines('POS Orders', S.typed, 'POS Payments', [{'Payment Method': N.card, 'Amount': 59.62}], {secs: 20}); const g = await c.lines('POS Orders', S.typed, 'Delivery Transfer', [{'Status': 'Done'}], {secs: 90}); if (g[0]) await c.lines('Transfers', g[0]._rowid, 'Operations', [{'Product': N.tea, 'Quantity': 1, 'Status': 'Done'}, {'Product': `${N.tshirt} (L)`, 'Quantity': 1, 'Status': 'Done'}], {secs: 30});
  await c.until('Product Variants', P.v_tea, {'On Hand': S.oh.tea - 1}, 90); await c.until('Product Variants', P.v_L, {'On Hand': S.oh.L - 1}, 90);
}, {limit: 360});
await T.step(9, async c => {
  const mine = (await api.find('POS Payments', '', ['Payment Reference', 'Payment Method', 'Amount'], {where: {'Session': T.need('sessionId')}})).map(x => x['Payment Reference']); c.eq('payments of this session', mine.length, 2); await ems.list('POS Payments', 'Unpaid Orders'); for (const ref of mine) { const r = await ems.listRows(ref); c.eq(`${ref} in Unpaid Orders`, Array.isArray(r) ? r.length : JSON.stringify(r).slice(0, 80), 0); }
  let said = ''; await ems.newForm('POS Payments', 'All').then(async () => { said = 'New opens a form'; await ems.cancelNew(); }, e => { said = e.message; }); c.has('New above the list All', said, 'no New button'); await ems.listRows(mine[0]); c.eq('the list All finds it', (await ems.listRows(mine[0])).length, 1);
}, {limit: 200});
await T.step(10, async c => {
  await Till.open(B.till); await Till.box(); const f = await Till.figures(), out = r2(S.left + 27.5); c.eq('orders in the window', f.orders, 2); c.eq('Expected in the drawer', f.pairs['Expected in the drawer'], out); c.eq('Cash counted stands at', f.cash, out); c.eq('card expected', (f.counts.find(x => x.name === N.card) || {}).expected, 59.62);
  const r = await Till.closeSession({counts: {[N.card]: 59.62}}); c.eq('asked about a difference', r.asked, ''); c.has('the till says', r.said, `Session ${T.need('session')} is closed.`); await Till.closeWindow(); await c.until('Sessions', T.need('sessionId'), {'Status': 'Closed & Posted', 'Orders Count': 2, 'Total Sales': 87.12, 'Closing Difference': 0, 'Orders to Post': 0, 'Failed Pickings': 0}, 180);
  await c.lines('Sessions', S.sessionId, 'Journal Entries', [{'Type': 'Customer Invoice', 'Status': 'Posted', 'Total': 87.12}], {secs: 90}); await c.until('POS Configs', B.shop, {'Last Closing Cash Balance': out, 'Current Session': ''}, 40);
}, {limit: 420});
{ const x = await Till.shut(B.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('end of the flow:', x); }
