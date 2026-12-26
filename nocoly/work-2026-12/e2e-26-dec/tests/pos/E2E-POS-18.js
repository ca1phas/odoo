// ═══ part 1
S.names = S.names || {kDrawer: T.name('kiosk drawer'), kCash: T.name('kiosk cash'), kiosk: T.name('kiosk'), kTill: T.name('kiosk till')};
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), K = S.names, N = {...P.names, ...B.names}, CO = 'NOCOLY SDN. BHD.', num = v => Number(String(v || 0).replace(/[^\d.-]/g, ''));
await T.step(1, async c => {
  if (!S.digits) {                                                                // the time now; when a code or a prefix is taken, the next number that is free
    const now = Number(new Date(Date.now() + 8 * 3600e3).toISOString().slice(11, 16).replace(':', ''));
    for (let i = 0; i < 40; i++) { const d = String((now + i) % 10000).padStart(4, '0'); if (![...await api.find('Chart of Accounts', '2104' + d, ['Code'])].some(x => x.Code === '2104' + d) && ![...await api.find('Journals', 'K' + d, ['Sequence Prefix'])].some(x => x['Sequence Prefix'] === 'K' + d)) { S.digits = d; break; } } }
  c.saw('a prefix takes 1 to 5 signs, as in Odoo: K and the 4 digits, not PK'); const acc = `2104${T.need('digits')} ${K.kDrawer}`;
  if (!S.acc) { const r = await Till.make('Chart of Accounts', {'Code': '2104' + S.digits, 'Account Name': K.kDrawer, 'Type': 'Bank and Cash'}, 'Chart of Accounts'); c.saved('account', r); S.acc = r.rowId; } await c.until('Chart of Accounts', T.need('acc'), {'Display Name': acc, 'Type': 'Bank and Cash'}, 30);
  if (!S.jrn) { await Till.fresh('Journals', 'Journals'); await ems.fill({'Journal Name': K.kDrawer, 'Type': 'Cash', 'Sequence Prefix': 'K' + S.digits}); await ems.fill({'Default Account': acc, 'Suspense Account': '210400 Bank Suspense Account', 'Profit Account': '999001 Cash Difference Gain', 'Loss Account': '999002 Cash Difference Loss'}); const r = await ems.submit(); c.saved('journal', r); S.jrn = r.rowId; }
  await c.rec('Journals', T.need('jrn'), {'Journal Name': K.kDrawer, 'Type': 'Cash', 'Sequence Prefix': 'K' + S.digits, 'Default Account': acc, 'Loss Account': '999002 Cash Difference Loss', 'Profit Account': '999001 Cash Difference Gain'});
  if (!S.cash) { const r = await Till.make('POS Payment Methods', {'Method Name': K.kCash, 'Payment Type': 'Cash', 'Company': CO, 'Journal': K.kDrawer}, 'All'); c.saved('payment method', r); S.cash = r.rowId; }
  await c.until('POS Payment Methods', T.need('cash'), {'Method Name': K.kCash, 'Payment Type': 'Cash', 'Journal': K.kDrawer, 'Active': 'on', 'Is Cash Method (1=Yes, 0=No)': 1}, 90);
}, {limit: 300});
await T.step(2, async c => {
  if (!S.kiosk) {
    await Till.fresh('POS Configs', 'All'); await ems.fill({'Point of Sale Name': K.kiosk}); for (const [f, v] of Object.entries({'Company': CO, 'Operation Type': 'Shah Alam: Deliveries', 'Sales Journal': 'Sales', 'Closing Journal': 'Point of Sale Closing', 'Default Customer': N.walkin})) if ((await Till.chosen(f)) !== v) await ems.fill({[f]: v});
    await ems.fill({'Restrict Categories': 'on'}); await ems.fill({'Available PoS Product Categories': [N.food]});
    const cash = await Till.offers('Payment Methods', N.cash), card = await Till.offers('Payment Methods', N.card); c.ok('the cash method of the other shop is not offered', !cash.includes(N.cash), cash.join(' | ') || 'nothing'); c.ok('its card method is offered', card.includes(N.card), card.join(' | ') || 'nothing'); await Till.choose('Payment Methods', [K.kCash, N.card]);
    for (const f of ['Total Rounding', 'Tips', 'Global Discounts', 'Set Maximum Difference']) c.eq(`${f}, untouched`, await ems.value(f), 'off'); const r = await ems.submit(); c.saved('shop', r); S.kiosk = r.rowId; }
  await c.until('POS Configs', T.need('kiosk'), {'Point of Sale Name': K.kiosk, 'Active': 'on', 'Company': CO, 'Operation Type': /Shah Alam: Deliveries/, 'Restrict Categories': 'on', 'Total Rounding': 'off', 'Global Discounts': 'off', 'Tips': 'off', 'Set Maximum Difference': 'off', 'Closing Journal': 'Point of Sale Closing', 'Default Customer': N.walkin}, 30); await c.lines('POS Configs', S.kiosk, 'Payment Methods', [{'Method Name': K.kCash}, {'Method Name': N.card}], {secs: 20}); await c.lines('POS Configs', S.kiosk, 'Available PoS Product Categories', [{}], {secs: 20});
  if (!S.till) { const r = await Till.make('POS Terminals', {'Terminal Name': K.kTill, 'POS Configuration': K.kiosk}, 'All'); c.saved('till', r); S.till = r.rowId; } await c.rec('POS Terminals', T.need('till'), {'Terminal Name': K.kTill, 'POS Configuration': K.kiosk});
}, {limit: 300});
await T.step(3, async c => {
  await Till.open(T.need('till')); const h = await Till.head(); c.eq('shop on the till', h.shop, K.kiosk); c.eq('top bar', h.says, 'No open session: open one'); const t = (await Till.tiles()).map(x => x.name).sort(); c.eq('tiles', t.join(' | '), [N.tea, N.coffee, N.honey].sort().join(' | ')); c.eq('presets offered', (await Till.presets()).join(' | '), '');
  const all = () => Till.frame().evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetWidth).map(b => b.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean)); await Till.tap(N.tea); const a = await all(); c.ok('no button Discount', !a.some(x => /^\W*Discount/.test(x)), a.filter(x => !/^[\d.+⌫/-]+$/.test(x)).slice(-16).join(' | ')); const d = await Till.toPayment(); c.ok('the payment screen opens', d.total === 4.62, JSON.stringify(d).slice(0, 160)); const b = await all(); c.ok('no button Tip', !b.some(x => /^\W*Tip/.test(x)), b.filter(x => !/^[\d.+⌫/-]+$/.test(x)).slice(-14).join(' | '));
  c.has('its methods', b.join(' | '), K.kCash); c.has('its methods', b.join(' | '), N.card); c.ok('no other method', !b.includes(N.cash) && !b.includes(N.onAccount), b.filter(x => /^TEST/.test(x)).join(' | ')); await Till.back(); await Till.clear();
}, {limit: 150});

// ═══ part 2
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), K = S.names, N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), ready = () => Till.empty(T.need('session')); Till.id = T.need('till');
const tiles = async () => (await Till.tiles()).map(x => `${x.name} ${x.price}`).sort().join(' | '), as = coffee => `${N.coffee} RM ${coffee} | ${N.honey} RM 18.00 | ${N.tea} RM 4.20`;
// the two products as they were: also when a step before ended early
const back = async () => { const c0 = await api.get('Products', P.coffee, ['Sales Price']), h0 = await api.get('Products', P.honey, ['Available in POS']); if (num(c0['Sales Price']) !== 6) { const r = await ems.edit('Products', P.coffee, {'Sales Price': 6}); if (!r.ok) throw new Error('The price of the coffee was not put back: ' + JSON.stringify(r).slice(0, 200)); } if (h0['Available in POS'] !== 'on') { const r = await ems.edit('Products', P.honey, {'Available in POS': 'on'}); if (!r.ok) throw new Error('The honey was not put back: ' + JSON.stringify(r).slice(0, 200)); } };
await T.step(4, async c => {
  if (!S.session) { await Till.open(S.till); const r = await Till.openSession({cash: 50}); c.has('the window', r.window, 'The last closing left RM 0.00'); c.has('the till says', r.said, 'The session is open.'); S.session = r.head.session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': S.kiosk}})).find(x => x['Session ID'] === S.session) || {})._rowid; }
  if (!S.s1) { await ready(); await Till.tap(N.tea); c.eq('Total', (await Till.sums()).Total, 4.62); await Till.toPayment(); const d = await Till.method(K.kCash); c.eq('to pay in cash', (d.pays[0] || {}).amount, 4.62); c.eq('Rounding', d.rounding, 0); const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); c.not('receipt', r.receipt, 'Rounding'); S.s1 = r.order; await Till.next(); }
  S.s1Id = S.s1Id || await Till.order(S.s1); await c.until('POS Orders', S.s1Id, {'Status': 'Paid', 'Total': 4.62, 'Amount Paid': 4.62, 'Balance Due': 0, 'Session': S.session}, 60); await c.until('Sessions', T.need('sessionId'), {'Opening Cash Counted': 50, 'Orders Count': 1, 'Expected Cash in Drawer': 54.62}, 60); c.not('the first shop has no part in it', (await api.get('POS Configs', B.shop, ['Current Session']))['Current Session'] || 'none', S.session);
}, {limit: 300});
await T.step(5, async c => {
  try {
    if (!S.s2) {
      await ready(); c.eq('tiles before', await tiles(), as('6.00')); const r = await ems.edit('Products', P.coffee, {'Sales Price': 6.5}); c.saved('price of the coffee', r); const q = await ems.edit('Products', P.honey, {'Available in POS': 'off'}); c.saved('honey off the till', q); await c.until('Products', P.coffee, {'Sales Price': 6.5}, 30); await c.until('Products', P.honey, {'Available in POS': 'off'}, 30); await sleep(4000);
      await ready(); await Till.reload(); c.eq('tiles after ⟳', await tiles(), `${N.coffee} RM 6.50 | ${N.tea} RM 4.20`); await Till.tap(N.coffee); c.eq('Total', (await Till.sums()).Total, 7.15); await Till.toPayment(); const d = await Till.method(N.card); c.eq('to pay by card', (d.pays[0] || {}).amount, 7.15); const v = await Till.validate(); c.ok('sale saved', v.ok, v.error || v.said); S.s2 = v.order; await Till.next(); }
    S.s2Id = S.s2Id || await Till.order(S.s2); await c.until('POS Orders', S.s2Id, {'Status': 'Paid', 'Total': 7.15, 'Untaxed Amount': 6.5, 'Taxes': 0.65}, 60);
  } catch (e) { await back(); throw e; }
}, {limit: 300});
await T.step(6, async c => {
  await back(); await c.until('Products', P.coffee, {'Sales Price': 6}, 30); await c.until('Products', P.honey, {'Available in POS': 'on'}, 30); await sleep(4000); await ready(); await Till.reload(); c.eq('tiles as before', await tiles(), as('6.00'));
  await c.rec('POS Orders', T.need('s2Id'), {'Untaxed Amount': 6.5, 'Taxes': 0.65, 'Total': 7.15}); await c.lines('POS Orders', S.s2Id, 'POS Order Lines', [{'Product': N.coffee, 'Unit Price': 6.5, 'Total (Tax Incl.)': 7.15}], {secs: 20}); await ems.open('POS Orders', S.s2Id); await c.form({'Total': 7.15});
}, {limit: 240});
