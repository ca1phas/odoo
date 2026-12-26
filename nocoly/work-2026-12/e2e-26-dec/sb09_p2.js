S.names = S.names || {van: T.name('Van'), courier: T.name('Courier'), bulky: T.name('Bulky'), fragile: T.name('Fragile'), locker: T.name('Parcel locker'), box: T.name('Box service'), sg: T.name('Singapore post'), bike: T.name('City bike'), glass: T.name('Glass handling'), letter: T.name('Letter service')};
const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const WF = '6b252af3becccd95cfa9dfd4';
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const quote = async (c, ref, buyer, rows) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': buyer, 'Customer Reference': T.name(ref)}); for (const r of rows) await ems.addRow('Order Lines', r); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
const stamp = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = since => process.getBuiltinModule('child_process').execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', WF, '--since', since]).toString();
// Add Shipping with a method that must be refused: the reason comes on the screen or as a card (run history)
const refusedShip = async (c, id, method, rx, lines, total) => { await calm('Orders', id); const number = (await api.get('Orders', id, ['Number'])).Number, since = stamp(); await ems.open('Orders', id); const p = await ems.press('Add Shipping', {fill: {'Shipping Method': method}});
  let text = JSON.stringify([p.errors, p.messages]); for (let i = 0; i < 20 && !rx.test(text); i++) { await sleep(3000); try { text += said(since).split('\n').filter(l => l.includes(number)).join(' '); } catch (e) { text += String(e.message).slice(0, 200); } }
  c.ok(method.replace('TEST 26DEC SALES ', '') + ' refused with its reason', rx.test(text), text.slice(-260)); await calm('Orders', id); await c.rec('Orders', id, {'Total': total, 'Delivery Method': ''}); c.eq('no line added', (await api.related('Orders', id, 'Order Lines', ['Product'])).length, lines); };
const method = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Delivery Methods', {'Delivery Method': P[key], 'Provider': 'Fixed Price', 'Delivery Product': N.charge, ...v}, 'All'); c.saved(key, r); S[key] = r.rowId; } };
await T.step(5, async c => {
  if (!S.q) S.q = await quote(c, 'ship chairs', N.buyer, [{'Product': N.chair, 'Quantity': 4}]); await c.until('Orders', S.q, {'Total': 528}, 75);
  await refusedShip(c, S.q, P.locker, /takes up to 10(\.0+)? kg.*20(\.0+)? kg/i, 1, 528); await refusedShip(c, S.q, P.box, /takes up to 0\.20* m.{0,30}0\.40* m/i, 1, 528);
  await refusedShip(c, S.q, P.glass, /Must Have Tags/i, 1, 528); await refusedShip(c, S.q, P.letter, /Excluded Tags/i, 1, 528);
}, {limit: 290});
await T.step(6, async c => {
  const rx = /not available for this address/i; T.need('q'); await refusedShip(c, S.q, P.sg, rx, 1, 528); await refusedShip(c, S.q, P.bike, rx, 1, 528);
  if (!S.qd) S.qd = await quote(c, 'ship dealer', N.dealer, [{'Product': N.chair, 'Quantity': 1}]); await c.until('Orders', S.qd, {'Total': 125.4}, 75); await refusedShip(c, S.qd, P.van, rx, 1, 125.4);   // the dealer's price list takes 5 % off the chair
}, {limit: 290});
await T.step(7, async c => {
  if (!S.qh) S.qh = await quote(c, 'ship desks', N.buyer, [{'Product': N.desk, 'Quantity': 3}]); await c.until('Orders', S.qh, {'Total': 1650}, 75); await refusedShip(c, S.qh, P.courier, /Not available for current order/i, 1, 1650);
}, {limit: 240});
