// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, money = v => 'RM ' + Number(v).toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ',');
Till.id = B.till; { const x = await Till.shut(B.shop); if (x !== 'no session open') log('a session of this shop was still open:', x); }
if (S.float === undefined) {                                                      // the first session of a shop starts with 200.00; when the shop had sessions before (a replay of this flow alone) the count is what the last closing left
  const b = await api.get('POS Configs', B.shop, ['Last Closing Cash Balance', 'Last Closing Date']); S.first = !b['Last Closing Date']; S.left = Number(b['Last Closing Cash Balance'] || 0); S.float = S.first ? 200 : S.left; log(`first session of the shop: ${S.first}, float ${S.float}`);
}
await T.step(1, async c => {
  await ems.open('POS Configs', B.shop); const p = await ems.press('Open Session'); c.ok('no error', !(p.errors || []).length, (p.errors || []).join(' · ')); const w = await api.wait('POS Configs', B.shop, 'Current Session', v => !!v, 60); c.ok('a session stands in Current Session', w.ok, w.value); S.mistake = w.value; await sleep(8000);
  const l = (await api.find('Sessions', '', ['Session ID', 'Status'], {where: {'POS Configuration': B.shop}})).filter(x => x.Status !== 'Closed & Posted'); c.eq('open sessions of the shop', l.map(x => `${x['Session ID']}: ${x.Status}`).join(' | '), `${S.mistake}: Opening Control`); if (l[0]) S.mistakeId = l[0]._rowid;
  await ems.reload(); c.eq('Current Session on the screen', await Till.chosen('Current Session'), S.mistake); c.ok('Open Session is no longer offered', !(await ems.buttons()).some(b => b.name === 'Open Session'), (await ems.buttons()).map(b => b.name).join(', ')); c.eq('Last Validation Error is gone', (await api.get('POS Configs', B.shop, ['Last Validation Error']))['Last Validation Error'], '');
}, {limit: 240});
await T.step(2, async c => {
  await ems.open('Sessions', T.need('mistakeId')); const p = await ems.press('Cancel Session'); c.ok('no error', !(p.errors || []).length, (p.errors || []).join(' · ')); const w = await api.wait('POS Configs', B.shop, 'Current Session', v => !v, 60); c.ok('Current Session is empty', w.ok, w.value);
  let g; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { g = (await api.find('Sessions', '', ['Session ID', 'Status'], {where: {'POS Configuration': B.shop}})).filter(x => x._rowid === S.mistakeId); if (!g.length) break; } c.eq('the session is gone', g.map(x => x.Status).join(), '');
  await ems.open('POS Configs', B.shop); c.ok('Open Session is offered again', (await ems.buttons()).some(b => b.name === 'Open Session'), (await ems.buttons()).map(b => b.name).join(', '));
  await Till.open(B.till); c.eq('top bar of the till', (await Till.head()).says, 'No open session: open one'); const card = await Till.card(N.shop); c.has('card of the shop', card, `${N.shop} · Closed`); c.not('card of the shop', card, S.mistake);
}, {limit: 300});
await T.step(3, async c => {
  await Till.open(B.till); await Till.tap(N.mug); const d = await Till.toPayment(); await Till.method(N.cash); const e = await Till.due(); c.has('the till says', e.says, 'Open a session for this POS before taking payment.'); c.eq('Validate can be pressed', e.validate, false); c.saw(`${e.state} ${e.amount}, total ${d.total}`);
  await Till.back(); c.eq('lines after Clear', (await Till.clear()).length, 0);
});
await T.step(4, async c => {
  await Till.reload(); const w = await Till.startSession(); c.has('the window', w, 'Cash in the drawer'); c.has('the window', w, `The last closing left ${money(S.left)}.`); c.ok('the button Open the register', await Till.can('Open the register'), w.slice(-60));
});
await T.step(5, async c => {
  if (!/Cash in the drawer/.test(await Till.window())) await Till.startSession();
  let rest = Math.round(S.float * 100); const coins = {}; if (S.first) Object.assign(coins, {[N.rm100]: 1, [N.rm20]: 4, [N.rm10]: 2}); else for (const [k, v] of [['rm100', 10000], ['rm20', 2000], ['rm10', 1000], ['rm1', 100], ['sen5', 5]]) { const n = Math.floor(rest / v); if (n) coins[N[k]] = n; rest -= n * v; }
  for (const [k, n] of Object.entries(coins)) await Till.coin(k, n); S.note = T.name('float from the safe'); await Till.note(S.note); c.eq('the count adds up to', Number(await Till.counted()), S.float); S.coins = coins;
  const r = await Till.register(); c.has('the till says', r.said, 'The session is open.'); c.eq('window left', r.error, ''); c.eq('orders in the top bar', r.head.orders, 0); c.eq('total in the top bar', r.head.total, 0); c.ok('the top bar shows the session', /^POS\//.test(r.head.session), r.head.says);
  S.session = r.head.session; S.sessionId = ((await api.find('Sessions', '', ['Session ID', 'Status'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid; c.ok('the session is in the back office', !!S.sessionId, S.session);
}, {limit: 240});

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}; Till.id = B.till;
// what stands in the books of the drawer since this session was opened
const booked = async () => { const from = (await api.get('Sessions', T.need('sessionId'), ['Opening Date']))['Opening Date'] || ''; const [e, i] = await Promise.all([api.find('Invoices', '', ['Number', 'Total'], {where: {'Journal': B.jrnDrawer}}), api.find('Journal Items', '', ['Label', 'Debit', 'Credit'], {where: {'Account': B.accDrawer}})]); return [...e.filter(x => x._created >= from).map(x => `entry ${x.Number} ${x.Total}`), ...i.filter(x => x._created >= from).map(x => `item ${x.Label} ${x.Debit}/${x.Credit}`)].join(' ; '); };
await T.step(6, async c => {
  await c.until('Sessions', T.need('sessionId'), {'Status': 'In Progress', 'Opened By': 'Boon Hong Chai (Travis)', 'Opening Date': T.day(), 'Opening Cash Counted': S.float, 'Expected Cash in Drawer': S.float}, 60);
  const notes = String((await api.get('Sessions', S.sessionId, ['Opening Notes']))['Opening Notes']); c.has('Opening Notes', notes, S.note); for (const [k, n] of Object.entries(S.coins)) c.has('Opening Notes', notes, `${n} x ${k}`);
  await c.lines('Sessions', S.sessionId, 'Counted by Method', [{'Name': N.card, 'Expected': x => Number(x || 0) === 0}], {secs: 60});
  await ems.open('Sessions', S.sessionId); await c.form({'Status': 'In Progress', 'Opening Cash Counted': S.float, 'Expected Cash in Drawer': S.float});
}, {limit: 300});
await T.step(7, async c => {
  // the workflow behind Confirm Opening books at once; half a minute later nothing stands there
  await sleep(30000); c.eq('entries of the session', (await api.related('Sessions', T.need('sessionId'), 'Journal Entries')).length, 0); c.eq('booked on the drawer since the opening', await booked(), '');
  const gain = (await api.find('Journal Items', S.session, ['Label', 'Account', 'Debit', 'Credit'])).map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; '); c.eq('journal items that name the session', gain, '');
});
await T.step(8, async c => {
  await c.until('POS Payment Methods', B.cash, {'Open Sessions': 1}, 60); await ems.open('POS Configs', B.shop);
  for (const f of ['Payment Methods', 'Company', 'Sales Journal', 'Operation Type', 'Active', 'Rounding Method', 'Current Session']) c.eq(`shop: ${f} is read-only`, await Till.fixed(f), true);
  await ems.tab('Sessions'); await sleep(1500); const plus = await ems.page.evaluate(() => { const v = e => e.offsetWidth > 0, tab = [...document.querySelectorAll('.sectionTabItem, .tabName, [class*=tabItem]')].filter(e => v(e) && /^\s*Sessions/.test(e.innerText)).pop(), y = tab ? tab.getBoundingClientRect().bottom : 1e9, all = [...document.querySelectorAll('.recordInfoCon *, .recordInfoForm *')]; return {tab: !!tab, table: /Session ID/.test(document.body.innerText), plus: [...document.querySelectorAll('.icon-plus, .icon-add')].filter(e => v(e) && e.getBoundingClientRect().top > y && e.getBoundingClientRect().left < 1100).length}; });
  c.ok('shop: the table Sessions offers no new or other session', plus.tab && plus.table && plus.plus === 0, JSON.stringify(plus));
  await ems.open('POS Payment Methods', B.cash); for (const f of ['Method Name', 'Payment Type', 'Journal', 'Active']) c.eq(`method: ${f} is read-only`, await Till.fixed(f), true);
  c.eq('method: Remarks can be edited', await Till.fixed('Remarks', 1), false);
}, {limit: 240});
await T.step(9, async c => {
  await Till.open(B.till); await Till.box(); const f = await Till.figures(); c.eq('orders in the window', f.orders, 0); c.eq('Opening', f.pairs.Opening, S.float); c.eq('Expected in the drawer', f.pairs['Expected in the drawer'], S.float); c.eq('Cash counted stands at', f.cash, S.float); c.eq('card expected', (f.counts.find(x => x.name === N.card) || {}).expected, 0);
  const r = await Till.closeSession({counts: {[N.card]: 0}}); c.eq('asked about a difference', r.asked, ''); c.has('the till says', r.said, `Session ${S.session} is closed.`); await Till.closeWindow(); c.eq('top bar', (await Till.head()).says, 'No open session: open one');
}, {limit: 240});
await T.step(10, async c => {
  await c.until('Sessions', T.need('sessionId'), {'Status': 'Closed & Posted', 'Closing Difference': 0, 'Closing Cash Counted': S.float, 'Orders Count': 0}, 90); await c.until('POS Configs', B.shop, {'Current Session': '', 'Last Closing Cash Balance': S.float, 'Last Closing Date': T.day()}, 60);
  await sleep(20000); c.eq('entries of the session', (await api.related('Sessions', S.sessionId, 'Journal Entries')).length, 0); c.eq('booked on the drawer since the opening', await booked(), '');
  await ems.open('POS Configs', B.shop); c.eq('Payment Methods is read-only', await Till.fixed('Payment Methods', 1), false); c.ok('Open Session is offered again', (await ems.buttons()).some(b => b.name === 'Open Session'));
}, {limit: 360});
{ const x = await Till.shut(B.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('end of the flow:', x); }
