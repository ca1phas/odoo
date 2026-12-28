// ═══ part 1
// Evening half: steps 1 to 4, between 16:00 and 23:00. The jobs of 04:00 and 05:50 work on what it leaves; part 2 (steps 5 to 8) is for the next morning after 09:00.
S.names = S.names || {journal: T.name('night till cash'), cash: T.name('night cash'), walkin: T.name('Night Walk-in'), candy: T.name('night candy'), shop: T.name('night shop'), till: T.name('night terminal'), bench: T.name('night bench')};
S.days = S.days || {evening: T.day(0), morning: T.day(1)};
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const N = S.names, CO = 'NOCOLY SDN. BHD.', WC = 'Work Centers', num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, r2 = v => Math.round((v + 1e-9) * 100) / 100;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
// the lines of time of the work center, oldest first
const lines = async () => (await api.related(WC, S.bench, 'Time', ['Start Date', 'End Date', 'Duration', 'Loss Reason', 'Effectiveness'])).sort((a, b) => a['Start Date'] < b['Start Date'] ? -1 : 1);
// the entries of the session and those of the drawer's own journal: {number: total}
const booked = async () => { const o = {}; for (const x of await api.related('Sessions', S.session, 'Journal Entries', ['Type'])) { const e = await api.get('Invoices', x._rowid, ['Number', 'Type', 'Status', 'Untaxed Amount', 'Tax', 'Total']); o['session ' + x._rowid] = [e.Number, e.Type, e.Status, num(e['Untaxed Amount']), num(e.Tax), num(e.Total)]; } for (const e of await api.find('Invoices', '', ['Number', 'Status'], {where: {'Journal': S.journal}})) o['drawer ' + e._rowid] = [e.Number, e.Status, (await api.related('Invoices', e._rowid, 'Items', ['Account', 'Debit', 'Credit'])).map(i => `${i.Account.slice(0, 6)} ${num(i.Debit)}/${num(i.Credit)}`).sort().join(', ')]; return o; };

// POS System › Point of Sale: the page with the cards of the terminals, and one card as a person reads it
const terminals = async () => { const m = L.wsMeta('POS Terminals'), v = m.views.find(x => x.name === 'Point of Sale'); await ems.page.goto(`${L.BASE}/worksheet/${m.id}/view/${v.viewId}`, {waitUntil: 'domcontentloaded', timeout: 45000}); return Till.wait(async () => { const x = ems.page.frames().find(y => /widgetview/.test(y.url())); return x && /Open register/.test(await x.evaluate(() => document.body.innerText)) ? x : null; }, 60, 'the cards of the terminals'); };
const cardOf = async name => { let t = ''; for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(1500)) { const f = await terminals(); t = (await f.evaluate(() => document.body.innerText)).replace(/\s*\n\s*/g, ' · '); const i = t.indexOf(name + ' · '); if (i >= 0) return t.slice(i, t.indexOf('· Edit', i)); } return ''; };

await T.step(1, async c => {
  if (!S.journal) {
    const old = (await api.find('Journals', '', ['Journal Name', 'Type', 'Default Account', 'Suspense Account', 'Profit Account', 'Loss Account'], {where: {'Journal Name': 'Cash'}})).find(x => x['Journal Name'] === 'Cash'); c.ok('the journal Cash is there to copy from', old && old.Type === 'Cash', JSON.stringify(old)); S.accounts = {}; for (const f of ['Default Account', 'Suspense Account', 'Profit Account', 'Loss Account']) if (old[f]) S.accounts = {...S.accounts, [f]: old[f]};
    await Till.fresh('Journals', 'Journals'); await ems.fill({'Journal Name': N.journal, 'Type': 'Cash', 'Sequence Prefix': T.code('pfx', 4)}); await ems.fill(S.accounts); const r = await ems.submit(); c.saved('journal', r); S.journal = r.rowId;
  }
  await c.rec('Journals', T.need('journal'), {'Journal Name': N.journal, 'Type': 'Cash', 'Sequence Prefix': T.code('pfx', 4), ...S.accounts});
  if (!S.cash) { const r = await Till.make('POS Payment Methods', {'Method Name': N.cash, 'Payment Type': 'Cash', 'Company': CO, 'Journal': N.journal}, 'All'); c.saved('payment method', r); S.cash = r.rowId; }
  if (!S.walkin) { const r = await ems.create('Contacts', {'Name': N.walkin, 'Country': 'Malaysia'}, 'Contacts'); c.saved('customer', r); S.walkin = r.rowId; }
  if (!S.candy) { const r = await ems.create('Products', {'Name': N.candy, 'Sales Price': 10, 'Cost': 4, 'Sales Taxes': '10% G', 'Available in POS': 'on', 'Track Inventory': 'off'}, 'Products'); c.saved('product', r); S.candy = r.rowId; }
  await c.rec('Products', T.need('candy'), {'Product Type': 'Goods', 'Track Inventory': 'off', 'Sales Price': 10, 'Sales Taxes': '10% G', 'Available in POS': 'on'}); await c.lines('Products', S.candy, 'Variants', [{'Product': N.candy}], {secs: 60});
  if (!S.shop) {
    await Till.fresh('POS Configs', 'All'); await ems.fill({'Point of Sale Name': N.shop}); for (const [f, v] of Object.entries({'Company': CO, 'Operation Type': 'Shah Alam: Deliveries', 'Sales Journal': 'Sales', 'Closing Journal': 'Point of Sale Closing', 'Default Customer': N.walkin})) if ((await Till.chosen(f)) !== v) await ems.fill({[f]: v});
    await Till.choose('Payment Methods', [N.cash]); const r = await ems.submit(); c.saved('shop', r); S.shop = r.rowId;
  }
  await c.rec('POS Configs', T.need('shop'), {'Point of Sale Name': N.shop, 'Active': 'on', 'Sales Journal': 'Sales', 'Closing Journal': 'Point of Sale Closing', 'Default Customer': N.walkin, 'Operation Type': 'Shah Alam: Deliveries', 'Current Session': ''}); await c.lines('POS Configs', S.shop, 'Payment Methods', [{'Method Name': N.cash}], {secs: 20});
  const f = await terminals(); if (!S.till) {
    await f.getByText('+ New terminal').first().click(); await f.getByText('Terminal Name', {exact: false}).last().waitFor({timeout: 10000}); await sleep(600); await f.locator('input[type=text]:visible:not([placeholder])').first().fill(N.till).catch(() => f.locator('input[type=text]:visible').nth(1).fill(N.till));
    await f.getByText('+ Choose', {exact: true}).first().click(); await f.locator('input[placeholder="Search POS Configs"]').fill(N.shop); await sleep(1500); await f.getByText(N.shop, {exact: true}).last().click(); await sleep(800); await f.getByText('Create', {exact: true}).last().click();
    for (const t0 = Date.now(); Date.now() - t0 < 30000 && !S.till; await sleep(1500)) { const x = await Till.byName('POS Terminals', N.till); if (x) S.till = x._rowid; }
  }
  await c.rec('POS Terminals', T.need('till'), {'Terminal Name': N.till, 'POS Configuration': N.shop}); const t = await cardOf(N.till); c.has('the card of the terminal', t, `${N.till} · ${N.shop} · Closed · Session · —`); c.has('the card of the terminal', t, '0 orders · RM 0.00');
}, {limit: 420});

await T.step(2, async c => {
  if (!S.session) {
    await Till.open(T.need('till')); const r = await Till.openSession({cash: 100}); c.has('the till says', r.said, 'The session is open.'); S.sessionNo = r.head.session;
    S.session = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': T.need('shop')}})).find(x => x['Session ID'] === S.sessionNo) || {})._rowid;
  }
  await c.until('Sessions', T.need('session'), {'Status': 'In Progress', 'Opening Cash Counted': 100}, 40);
  if (!S.order) { await Till.open(S.till); const r = await Till.sale([[N.candy, 3]], [[N.cash]]); c.eq('Untaxed', r.sums.Untaxed, 30); c.eq('tax', r.sums['10% G'], 3); c.eq('Total', r.sums.Total, 33); c.ok('validated', r.ok, r.said); S.orderNo = r.order; S.order = await Till.order(r.order); }
  await c.until('POS Orders', T.need('order'), {'Status': /Paid|Posted/, 'Total': 33}, 60); await c.until('Sessions', S.session, {'Status': 'In Progress', 'Orders Count': 1, 'Total Sales': 33, 'Expected Cash in Drawer': 133, 'Orders to Post': 1}, 60);
}, {limit: 300});

await T.step(3, async c => {
  if ((await api.get('Sessions', T.need('session'), ['Status'])).Status === 'In Progress') { await Till.open(S.till); const r = await Till.closeSession({cash: 133}); c.eq('asked about a difference', r.asked, ''); c.has('the till says', r.said, `Session ${S.sessionNo} is closed.`); await Till.closeWindow(); }
  await c.until('Sessions', S.session, {'Status': 'Closed & Posted', 'Closing Cash Counted': 133, 'Closing Difference': zero, 'Orders to Post': zero}, 120); await c.until('POS Orders', S.order, {'Status': 'Posted'}, 60); await c.until('POS Configs', S.shop, {'Current Session': '', 'Last Closing Cash Balance': 133}, 40);
  const l = await c.lines('Sessions', S.session, 'Journal Entries', [{'Type': /Invoice|Receipt/, 'Status': 'Posted', 'Total': 33}], {secs: 90});
  if (l[0]) { await c.until('Invoices', l[0]._rowid, {'Journal': 'Point of Sale Closing', 'Customer / Vendor': N.walkin, 'Untaxed Amount': 30, 'Tax': 3, 'Total': 33, 'Payment Status': 'Paid', 'Amount Due': zero, 'Number': /\d/}, 90); await c.lines('Invoices', l[0]._rowid, 'Items', [{'Account': /^220/, 'Debit': 33, 'Credit': zero}, {'Account': /^5/, 'Debit': zero, 'Credit': 30}, {'Account': /^470200/, 'Debit': zero, 'Credit': 3}], {secs: 60}); }
  let e = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !e.length; await sleep(2000)) e = await api.find('Invoices', '', ['Number', 'Status'], {where: {'Journal': S.journal}}); c.eq('entries in the journal of the drawer', e.length, 1);
  if (e[0]) await c.lines('Invoices', e[0]._rowid, 'Items', [{'Account': S.accounts['Default Account'], 'Debit': 33, 'Credit': zero}, {'Account': /^220/, 'Debit': zero, 'Credit': 33}], {secs: 60});
  await sleep(4000); S.booked = await booked(); c.saw('written down for the morning: ' + JSON.stringify(Object.values(S.booked)));
}, {limit: 360});
{ const x = await Till.shut(S.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('the till at the end:', x); }

await T.step(4, async c => {
  if (!S.bench) { const r = await ems.create(WC, {'Work Center': N.bench, 'Cost per hour': 60, 'OEE Target': 90}, WC); c.saved('work center', r); S.bench = r.rowId; }
  await c.rec(WC, T.need('bench'), {'Work Center': N.bench, 'Cost per hour': 60, 'OEE Target': 90, 'Active': 'on'});
  if (!(await lines()).length) { await sleep(6000); await ems.open(WC, S.bench); await press(c, 'Block', {fill: {'Blocking Reason': 'Equipment Failure'}}); }
  if (!(await lines())[0]?.['End Date']) {
    await c.until(WC, S.bench, {'Open blocking lines': 1}, 60); await ems.open(WC, S.bench); await c.form({'Status': 'Blocked'});
    const start = Date.parse((await lines())[0]['Start Date'].replace(' ', 'T') + '+08:00'); while (Date.now() - start < 185000) await sleep(2000);                    // the machine stands still for three minutes: this wait is the test itself
    await ems.open(WC, S.bench); await press(c, 'Unblock');
  }
  let l; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !((l = await lines())[0] || {})['End Date']; await sleep(2000)); const one = l[0], mins = (Date.parse(one['End Date'].replace(' ', 'T')) - Date.parse(one['Start Date'].replace(' ', 'T'))) / 60000;
  c.eq('reason of the first block', one['Loss Reason'], 'Equipment Failure'); c.ok('its Duration is the time between start and end', Math.abs(num(one.Duration) - mins) <= 1, `${one.Duration} min, ${one['Start Date']} to ${one['End Date']}`); c.ok('about three minutes', num(one.Duration) >= 2.9 && num(one.Duration) < 8, one.Duration);
  S.minutes1 = num(one.Duration); S.lost1 = r2(S.minutes1 / 60); await c.until(WC, S.bench, {'Lost Time (hours)': S.lost1, 'OEE (%)': zero, 'Productive Time (hours)': zero}, 90);
  if (l.length < 2) { await ems.open(WC, S.bench); await c.form({'Status': 'Normal'}); await sleep(6000); await press(c, 'Block', {fill: {'Blocking Reason': 'Equipment Failure'}}); for (const t0 = Date.now(); Date.now() - t0 < 60000 && (l = await lines()).length < 2; await sleep(2000)); }
  c.eq('lines of time', l.length, 2); c.eq('the second line has no end', (l[1] || {})['End Date'] || '', ''); S.start2 = (l[1] || {})['Start Date'];
  await sleep(15000); await c.rec(WC, S.bench, {'Open blocking lines': 1, 'Lost Time (hours)': S.lost1, 'OEE (%)': zero}); await ems.open(WC, S.bench); await c.form({'Status': 'Blocked', 'Lost Time (hours)': S.lost1}); S.figuresFrom = (await api.get(WC, S.bench, ['Figures From']))['Figures From'];
}, {limit: 560});

// ═══ part 2
// Morning half: steps 5 to 8, on the day after the evening half, after 09:00. All it needs stands in S (names, days, ids, and what was written down in the evening).
// Run it, with the same tag:  sed '1,/═══ part 2$/d' tests/extra/E2E-NEW-07.js | ./t extra2b E2E-NEW-07 --part 2 -s 230
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const N = S.names, D = S.days, WC = 'Work Centers', night = `${D.morning} 00:00`, num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, r2 = v => Math.round((v + 1e-9) * 100) / 100;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const lines = async () => (await api.related(WC, S.bench, 'Time', ['Start Date', 'End Date', 'Duration', 'Loss Reason'])).sort((a, b) => a['Start Date'] < b['Start Date'] ? -1 : 1);
const booked = async () => { const o = {}; for (const x of await api.related('Sessions', S.session, 'Journal Entries', ['Type'])) { const e = await api.get('Invoices', x._rowid, ['Number', 'Type', 'Status', 'Untaxed Amount', 'Tax', 'Total']); o['session ' + x._rowid] = [e.Number, e.Type, e.Status, num(e['Untaxed Amount']), num(e.Tax), num(e.Total)]; } for (const e of await api.find('Invoices', '', ['Number', 'Status'], {where: {'Journal': S.journal}})) o['drawer ' + e._rowid] = [e.Number, e.Status, (await api.related('Invoices', e._rowid, 'Items', ['Account', 'Debit', 'Credit'])).map(i => `${i.Account.slice(0, 6)} ${num(i.Debit)}/${num(i.Credit)}`).sort().join(', ')]; return o; };
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length; };
// the run history (read only): the runs of a job since midnight
const sh = (file, ...args) => process.getBuiltinModule('child_process').execFileSync('python3', [`${L.ROOT}/${file}`, ...args], {maxBuffer: 2e7}).toString().split('\n').filter(l => /^\d{4}-\d\d-\d\d \d\d:/.test(l));
const once = (c, what, wf, hour) => { const r = sh('hist.py', '--since', night, '--wf', wf, '--status', 'all'); c.eq(`${what}: runs since midnight`, r.length, 1); c.ok(`${what}: at ${hour} and done`, (r[0] || '').startsWith(`${D.morning} ${hour}`) && / \| done \| /.test(r[0] || ''), r.map(l => l.slice(0, 26)).join(' ; ')); };
// the card of the shop on the shop manager's page (Dashboards › Operation Deck › Point of Sale): its text, or 'gone' when other cards stand there but this one does not
const onDeck = async () => { try { return await Till.card(N.shop, 25); } catch (e) { const f = ems.page.frames().find(y => /widgetview/.test(y.url())), n = f ? await f.locator('.pos-card').count() : 0; return n ? `gone; ${n} other cards` : 'the page did not load: ' + String(e.message).slice(0, 120); } };
if (!T.upto && T.day(0) < D.morning) throw new Error(`this half is for ${D.morning}, after 09:00`);

await T.step(5, async c => {
  const now = await booked(); c.eq('the entries of the session and of its drawer, as in the evening', JSON.stringify(Object.entries(now).sort()), JSON.stringify(Object.entries(T.need('booked')).sort())); c.eq('entries', Object.keys(now).length, 2);
  await c.rec('Sessions', T.need('session'), {'Status': 'Closed & Posted', 'Orders to Post': zero, 'Closing Difference': zero}); await c.rec('POS Orders', T.need('order'), {'Status': 'Posted'}); await ems.open('Sessions', S.session); await c.form({'Status': 'Closed & Posted', 'Orders to Post': zero});
  once(c, 'POS - Post the sessions each night', '6b175b417550ca82e60bb2b0', '04:00'); c.eq('runs of its sub-process about this session', sh('hist.py', '--since', night, '--wf', '6b175b4d7550ca82e60bc6d1', '--status', 'all', '--title', T.need('sessionNo'), '--grep', T.need('sessionNo')).length, 0);
}, {limit: 240});

await T.step(6, async c => {
  const l = await lines(); c.eq('lines of time', l.length, 2); c.eq('the second line has no end', (l[1] || {})['End Date'] || '', ''); c.eq('the second line started', (l[1] || {})['Start Date'], T.need('start2'));
  await c.rec(WC, T.need('bench'), {'Lost Time (hours)': T.need('lost1'), 'OEE (%)': zero, 'Open blocking lines': 1}); await ems.open(WC, S.bench); await c.form({'Status': 'Blocked', 'Lost Time (hours)': S.lost1});
  once(c, "Manufacturing - Every work center's last month, each night", '6b2b887affa867db9118c36f', '05:50');
  const from = (await api.get(WC, S.bench, ['Figures From']))['Figures From'], d = new Date(Date.parse(D.morning + 'T00:00:00Z')), y = d.getUTCFullYear(), m = d.getUTCMonth(), day = Math.min(d.getUTCDate(), new Date(Date.UTC(y, m, 0)).getUTCDate()), want = new Date(Date.UTC(y, m - 1, day)).toISOString().slice(0, 10); c.ok('the job of 05:50 has worked on this work center: it counts from a month before that moment', from.startsWith(`${want} 05:5`), from);
}, {limit: 240});

await T.step(7, async c => {
  if (!(await lines())[1]?.['End Date']) { await ems.open(WC, T.need('bench')); await press(c, 'Unblock'); }
  let l; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !((l = await lines())[1] || {})['End Date']; await sleep(2000)); const x = l[1] || {}, mins = (Date.parse(String(x['End Date']).replace(' ', 'T')) - Date.parse(String(x['Start Date']).replace(' ', 'T'))) / 60000;
  c.eq('the second line started', x['Start Date'], S.start2); c.ok('its Duration is the time from yesterday evening until now', Math.abs(num(x.Duration) - mins) <= 1 && mins > 540, `${x.Duration} min, ${x['Start Date']} to ${x['End Date']}`); S.lost2 = r2((S.minutes1 + num(x.Duration)) / 60);
  await c.until(WC, S.bench, {'Lost Time (hours)': S.lost2, 'OEE (%)': zero, 'Open blocking lines': zero}, 90); c.ok('more than 9 hours', S.lost2 > 9, S.lost2); await ems.open(WC, S.bench); await c.form({'Status': 'Normal', 'Lost Time (hours)': S.lost2, 'OEE (%)': zero});
}, {limit: 240});

await T.step(8, async c => {
  if ((await api.get('POS Configs', T.need('shop'), ['Active'])).Active === 'on') { c.has('the shop has its card on the deck before', await onDeck(), N.shop); c.saved('shop without Active', await ems.edit('POS Configs', S.shop, {'Active': 'off'})); await c.until('POS Configs', S.shop, {'Active': 'off'}, 40); }
  // The flow says "nothing refuses it", but Odoo 19.0 does, and so does the app: a product sold at the till cannot be archived while ANY till session is open (point_of_sale/models/product_template.py action_archive),
  // and a journal not while an active payment method is set on it (account_journal.py _check_no_active_payments). The way of a user: take the product off the till, archive the payment method, then Archive.
  const archive = async (ws, k) => { await sleep(5500); await ems.open(ws, S[k]); await press(c, 'Archive'); };
  if ((await api.get('Products', T.need('candy'), ['Active'])).Active === 'on') {
    const open = (await api.find('Sessions', '', ['Status'], {pageSize: 1000})).filter(x => !/Closed/.test(x.Status)).length;                    // sessions of other users: only looked at
    await archive('Products', 'candy'); await sleep(15000); const still = (await api.get('Products', S.candy, ['Active'])).Active === 'on';
    c.ok('refused only while a till session is open somewhere', still === (open > 0), `open sessions ${open}, product still active: ${still}`);
    if (still) { c.saved('off the till', await ems.edit('Products', S.candy, {'Available in POS': 'off'})); await c.until('Products', S.candy, {'Available in POS': 'off'}, 40); await archive('Products', 'candy'); }
    await c.until('Products', S.candy, {'Active': 'off'}, 60);
  }
  if ((await api.get('Journals', T.need('journal'), ['Active'])).Active === 'on') {
    if ((await api.get('POS Payment Methods', T.need('cash'), ['Active'])).Active === 'on') { c.saved('payment method without Active', await ems.edit('POS Payment Methods', S.cash, {'Active': 'off'})); await c.until('POS Payment Methods', S.cash, {'Active': 'off'}, 40); }
    await archive('Journals', 'journal'); await c.until('Journals', S.journal, {'Active': 'off'}, 60);
  }
  await sleep(12000); for (const [ws, k] of [['POS Configs', 'shop'], ['Products', 'candy'], ['Journals', 'journal']]) await c.rec(ws, S[k], {'Active': 'off'});                    // still off a moment later: no automation ticks it again
  c.eq('the product in the list', await found('Products', 'List', N.candy), 0); c.eq('the product under Archived', await found('Products', 'Archived', N.candy), 1); c.eq('the journal in the list', await found('Journals', 'Journals', N.journal), 0); c.eq('the journal under Archived', await found('Journals', 'Archived', N.journal), 1);
  const card = await onDeck(); c.ok('the shop has left the page Point of Sale of the deck', /^gone/.test(card), card); c.saw(`POS Configs has one view, All, without a filter: there the shop stays (${await found('POS Configs', 'All', N.shop)} line), unticked. The list of open shops is the page Point of Sale of the deck, which leaves inactive shops out`);
}, {limit: 420});
