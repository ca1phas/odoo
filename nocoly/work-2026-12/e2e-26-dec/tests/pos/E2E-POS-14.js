// ═══ part 1
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), zero = v => num(v) === 0, r2 = v => Math.round(v * 100) / 100; Till.id = B.till;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
if (!S.sessionId) { const x = await Till.shut(B.shop); if (x !== 'no session open') log('a session of this shop was still open:', x); }
await T.step(1, async c => {
  S.note = S.note || T.name('five short this morning');
  if (!S.sessionId) {
    S.drawer0 = num((await api.get('Chart of Accounts', B.accDrawer, ['Balance'])).Balance); S.bank0 = num((await api.get('Chart of Accounts', B.accBank, ['Balance'])).Balance); S.before = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
    await ems.open('POS Configs', B.shop); await press(c, 'Open Session'); const w = await api.wait('POS Configs', B.shop, 'Current Session', v => !!v, 60); c.ok('a session stands in Current Session', w.ok, w.value); S.session = w.value; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid;
  }
  const s = await c.until('Sessions', T.need('sessionId'), {'Opening Cash Expected': v => num(v) > 5}, 60); S.left = num(s['Opening Cash Expected']); S.open = r2(S.left - 5);
  if ((await api.get('Sessions', S.sessionId, ['Status'])).Status === 'Opening Control') { await ems.open('Sessions', S.sessionId); await press(c, 'Confirm Opening', {fill: {'Opening Cash Counted': S.open, 'Opening Notes': S.note}}); }
  await c.until('Sessions', S.sessionId, {'Status': 'In Progress', 'Opening Cash Expected': S.left, 'Opening Cash Counted': S.open, 'Opening Difference': -5, 'Opening Notes': S.note, 'Expected Cash in Drawer': S.open}, 90); await ems.open('Sessions', S.sessionId); await c.form({'Status': 'In Progress', 'Opening Difference': -5});
}, {limit: 240});
await T.step(2, async c => {
  const e = await c.lines('Sessions', T.need('sessionId'), 'Journal Entries', [{'Status': 'Posted', 'Total': 5}], {secs: 90}); if (!e[0]) return; await c.until('Invoices', e[0]._rowid, {'Journal': new RegExp(N.drawer)}, 20); await c.lines('Invoices', e[0]._rowid, 'Items', [{'Account': /^999002/, 'Debit': 5, 'Credit': zero}, {'Account': new RegExp(N.drawer), 'Debit': zero, 'Credit': 5}], {secs: 30});
}, {limit: 160});
await T.step(3, async c => {
  if (!S.s1 || !S.s2) { await Till.open(B.till); c.eq('the till shows the session', (await Till.head()).session, T.need('session')); if (await Till.can('Clear')) await Till.clear(); }
  if (!S.s1) { const r = await Till.sale([[N.mug, 1]], [[N.cash]]); c.eq('mug in cash', (r.due.pays[0] || {}).amount, 27.5); c.ok('sale saved', r.ok, r.error || r.said); S.s1 = r.order; } if (!S.s2) { const r = await Till.sale([[N.glass, 1]], [[N.card]]); c.eq('glass by card', (r.due.pays[0] || {}).amount, 33); c.ok('sale saved', r.ok, r.error || r.said); S.s2 = r.order; }
  for (const k of ['s1', 's2']) { S[k + 'Id'] = S[k + 'Id'] || await Till.order(S[k]); await c.until('POS Orders', S[k + 'Id'], {'Status': 'Paid'}, 60); } await c.until('Sessions', T.need('sessionId'), {'Expected Cash in Drawer': r2(S.open + 27.5), 'Orders Count': 2, 'Total Sales': 60.5}, 90);
}, {limit: 300});
await T.step(4, async c => {
  S.count = r2(S.open + 7.5); if ((await api.get('Sessions', T.need('sessionId'), ['Status'])).Status === 'In Progress') { await ems.open('Sessions', S.sessionId); const p = await ems.press('Close & Reconcile', {fill: {'Closing Cash Counted': S.count}}); c.saw(`Close & Reconcile: ok ${p.ok} · ${[...(p.errors || []), ...(p.msgs || [])].join(' · ')}`); }
  await c.until('Sessions', S.sessionId, {'Status': 'Closing Control', 'Closing Cash Counted': S.count}, 90); await sleep(10000); await c.rec('Sessions', S.sessionId, {'Status': 'Closing Control', 'Orders to Post': 2}); await c.lines('Sessions', S.sessionId, 'Journal Entries', [{'Total': 5}], {secs: 10}); for (const k of ['s1', 's2']) await c.rec('POS Orders', S[k + 'Id'], {'Status': 'Paid'});
  await ems.reload(); await c.form({'Status': 'Closing Control'}); await ems.shot('closing');
}, {limit: 240});

// ═══ part 2
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), zero = v => num(v) === 0, r2 = v => Math.round(v * 100) / 100; Till.id = B.till;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }, names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const closed = async (field, opts) => { for (const t0 = Date.now(); ; await sleep(500)) { const s = await ems.state(field, opts); if (s.shown) { const {loc} = await ems.item(field, opts); if (s.readonly || (await loc.locator('.customFormItemControl .controlDisabled').count())) return true; } if (Date.now() - t0 > 9000) return s.shown ? false : 'not shown'; } };
await T.step(5, async c => {
  await Till.open(B.till); const h = (await Till.head()).says; c.eq('top bar of the till', h, `${T.need('session')}: being closed`); await Till.tap(N.tea); c.eq('line', (await Till.lines()).map(l => `${l.qty} ${l.name}`).join(' | '), `1 ${N.tea}`); const p = await Till.toPayment(); c.saw(`Payment: ${p.refused || 'the payment screen opens'}`); if (!p.refused) { const m = await Till.method(N.cash).catch(e => ({validate: false, says: e.message})); c.eq('Validate can be pressed', m.validate, false); c.saw(`the payment screen says: ${m.says}`); await ems.shot('nopay'); await Till.back(); }
  await Till.clear(); const w = await Till.box(); c.not('the session window', w, 'Cash in / out'); c.has('the session window', w, 'Sales report'); await Till.closeWindow(); await ems.open('Sessions', T.need('sessionId')); const b = await names(); c.ok('no Cash In / Out on the session', !b.includes('Cash In / Out'), b.join(', ')); c.ok('Accept Difference & Close is offered', b.includes('Accept Difference & Close'), b.join(', '));
}, {limit: 200});
await T.step(6, async c => {
  await ems.open('Sessions', T.need('sessionId')); const {c: t} = await ems.item('Counted by Method'); await c.lines('Sessions', S.sessionId, 'Counted by Method', [{'Name': N.card, 'Expected': 33}], {secs: 30}); let n = 0; for (const t0 = Date.now(); !n && Date.now() - t0 < 20000; await sleep(500)) n = (await ems.rows('Counted by Method')).findIndex(x => Object.values(x).includes(N.card)) + 1;
  const e = await ems.editRow('Counted by Method', n, {'Counted': 30}); if (t.type === 34) c.saved('the count', await ems.save()); else c.saved('the count', e); await c.lines('Sessions', S.sessionId, 'Counted by Method', [{'Name': N.card, 'Expected': 33, 'Counted': 30, 'Difference': -3}], {secs: 40});
}, {limit: 160});
await T.step(7, async c => {
  if ((await api.get('Sessions', T.need('sessionId'), ['Status'])).Status === 'Closing Control') { await ems.open('Sessions', S.sessionId); await press(c, 'Accept Difference & Close'); }
  await c.until('Sessions', S.sessionId, {'Status': 'Closed & Posted', 'Closing Difference': -20, 'Closing Cash Counted': S.count, 'Difference Accepted By': /Boon Hong Chai/, 'Orders to Post': 0, 'Failed Pickings': 0}, 180); for (const k of ['s1', 's2']) await c.until('POS Orders', S[k + 'Id'], {'Status': 'Posted'}, 60); await c.until('POS Configs', B.shop, {'Last Closing Cash Balance': S.count, 'Current Session': ''}, 40);
  await Till.open(B.till); c.eq('top bar of the till', (await Till.head()).says, 'No open session: open one'); await ems.open('Sessions', S.sessionId); await c.form({'Status': 'Closed & Posted', 'Closing Difference': -20});
}, {limit: 360});
await T.step(8, async c => {
  const l = await c.lines('Sessions', T.need('sessionId'), 'Journal Entries', [{'Type': 'Customer Invoice', 'Status': 'Posted', 'Total': 60.5}, {'Status': 'Posted', 'Total': 20}, {'Status': 'Posted', 'Total': 3}, {'Status': 'Posted', 'Total': 5}], {secs: 120}), e = n => (l.find(x => num(x.Total) === n) || {})._rowid; if (e(60.5)) await c.until('Invoices', e(60.5), {'Customer / Vendor': N.walkin, 'Untaxed Amount': 55, 'Tax': 5.5, 'Payment Status': 'Paid', 'Amount Due': 0}, 120);
  if (e(20)) await c.lines('Invoices', e(20), 'Items', [{'Account': /^999002/, 'Debit': 20, 'Credit': zero}, {'Account': new RegExp(N.drawer), 'Debit': zero, 'Credit': 20}], {secs: 30}); if (e(3)) await c.lines('Invoices', e(3), 'Items', [{'Account': /^999002/, 'Debit': 3, 'Credit': zero}, {'Account': new RegExp(N.cardBank), 'Debit': zero, 'Credit': 3}], {secs: 30});
}, {limit: 300});
await T.step(9, async c => {
  for (const [what, acc, was, want] of [['the drawer', B.accDrawer, S.drawer0, 2.5], ['the card bank', B.accBank, S.bank0, 30]]) { const w = await api.wait('Chart of Accounts', acc, 'Balance', v => Math.abs(num(v) - was - want) < 0.005, 60); c.eq(`${what} has moved by`, r2(num(w.value) - was), want); }
  let open; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2500)) { open = (await api.find('Journal Items', '', ['Account', 'Residual Amount', 'Journal Entry'], {where: {'Partner': B.walkin}, pageSize: 300})).filter(x => /Receivable/.test(x.Account) && Math.abs(num(x['Residual Amount'])) > 0.004); if (!open.length) break; } c.eq('open receivable items of the walk-in customer', open.map(x => `${x['Journal Entry']} ${x['Residual Amount']}`).join(' ; '), '');
}, {limit: 200});
await T.step(10, async c => {
  await ems.open('Sessions', T.need('sessionId')); const out = []; for (const f of ['Opening Cash Counted', 'Closing Cash Counted']) { const x = await closed(f); if (x !== true) out.push(`${f}: ${x}`); } c.eq('fields of the session that can be changed', out.join(' ; '), '');
  const {c: t} = await ems.item('Counted by Method'); await ems.openRow('Counted by Method', 1); c.eq('Counted is closed', await closed('Counted', {ws: t.dataSource}), true); await ems.closeRow(); await c.lines('Sessions', S.sessionId, 'Counted by Method', [{'Name': N.card, 'Counted': 30, 'Difference': -3}], {secs: 10});
}, {limit: 160});
{ const x = await Till.shut(B.shop).catch(e => 'NOT CLOSED: ' + e.message); if (x !== 'no session open') log('end of the flow:', x); }
