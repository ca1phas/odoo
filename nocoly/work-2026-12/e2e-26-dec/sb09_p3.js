S.names = S.names || {van: T.name('Van'), courier: T.name('Courier'), bulky: T.name('Bulky'), fragile: T.name('Fragile'), locker: T.name('Parcel locker'), box: T.name('Box service'), sg: T.name('Singapore post'), bike: T.name('City bike'), glass: T.name('Glass handling'), letter: T.name('Letter service')};
const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const WF = '6b252af3becccd95cfa9dfd4';
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const quote = async (c, ref, buyer, rows) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': buyer, 'Customer Reference': T.name(ref)}); for (const r of rows) await ems.addRow('Order Lines', r); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
const stamp = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = since => process.getBuiltinModule('child_process').execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', WF, '--since', since]).toString();
// Add Shipping with a method that must be refused: the reason comes on the screen or as a card (run history)
const refusedShip = async (c, id, method, rx, lines, total) => { await calm('Orders', id); const number = (await api.get('Orders', id, ['Number'])).Number, since = stamp(); await ems.open('Orders', id); const p = await ems.press('Add Shipping', {fill: {'Delivery Method': method}});
  let text = JSON.stringify([p.errors, p.messages]); for (let i = 0; i < 20 && !rx.test(text); i++) { await sleep(3000); try { text += said(since).split('\n').filter(l => l.includes(number)).join(' '); } catch (e) { text += String(e.message).slice(0, 200); } }
  c.ok(method.replace('TEST 26DEC SALES ', '') + ' refused with its reason', rx.test(text), text.slice(-260)); await calm('Orders', id); await c.rec('Orders', id, {'Total': total, 'Delivery Method': ''}); c.eq('no line added', (await api.related('Orders', id, 'Order Lines', ['Product'])).length, lines); };
const method = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Delivery Methods', {'Delivery Method': P[key], 'Provider': 'Fixed Price', 'Delivery Product': N.charge, ...v}, 'All'); c.saved(key, r); S[key] = r.rowId; } };
const offered = async name => { await ems.open('Orders', S.q); await ems.press('Add Shipping', {confirm: false}); ems.pickWait = 6000; let yes = true; try { await ems.fill({'Delivery Method': name}); } catch (e) { yes = !/does not offer/.test(e.message); } ems.pickWait = undefined; await ems.page.keyboard.press('Escape'); await ems.page.reload(); await sleep(4000); return yes; };
const view = async v => { await ems.list('Delivery Methods', v); const r = await ems.listRows(P.locker); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(P.locker)).length; };
await T.step(8, async c => {
  T.need('q'); await ems.open('Delivery Methods', T.need('locker')); c.saved('Archive', await ems.press('Archive')); await c.until('Delivery Methods', S.locker, {'Active': 'off'}, 30);
  c.eq('in view Archived', await view('Archived'), 1); c.eq('offered while archived', await offered(P.locker), false);
  await ems.open('Delivery Methods', S.locker, 'Archived'); c.saved('Unarchive', await ems.press('Unarchive')); await c.until('Delivery Methods', S.locker, {'Active': 'on'}, 30);
  c.eq('back in view All', await view('All'), 1); c.eq('offered again', await offered(P.locker), true);
  for (const k of ['locker', 'box', 'sg', 'bike', 'glass', 'letter']) { await ems.open('Delivery Methods', S[k]); c.saved('archive ' + k, await ems.press('Archive')); await c.until('Delivery Methods', S[k], {'Active': 'off'}, 30); }
}, {limit: 290});
