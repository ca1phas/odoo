// ═══ part 1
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
await T.step(1, async c => {
  if (!S.van) { await ems.startNew('Delivery Methods', 'All'); await ems.fill({'Delivery Method': P.van, 'Provider': 'Fixed Price'}); ems.pickWait = 6000; let how = 'chosen'; try { await ems.fill({'Delivery Product': N.desk}); } catch (e) { how = String(e.message).slice(0, 100); } ems.pickWait = undefined; c.ok('goods are not offered as Delivery Product', /does not offer/.test(how), how);
    await ems.fill({'Delivery Product': N.charge, 'Fixed Price': 30, 'Free if order amount is above': 'on'}); await ems.fill({'Amount': 1000, 'States': ['Selangor'], 'Description': 'Our own van, Monday to Friday.'}); const r = await ems.submit(); c.saved('van', r); S.van = r.rowId; }
  await c.rec('Delivery Methods', T.need('van'), {'Fixed Price': 30, 'Amount': 1000, 'States': /Selangor/});
}, {limit: 200});
await T.step(2, async c => {
  if (!S.courier) { await ems.startNew('Delivery Methods', 'All'); await ems.fill({'Delivery Method': P.courier, 'Provider': 'Based on Rules', 'Delivery Product': N.charge}); c.ok('no Fixed Price for rules', !(await ems.visible('Fixed Price')), 'Fixed Price shown'); await ems.fill({'Margin on Rate': 10, 'Fixed Margin': 2, 'Description': 'Collected every day at 4 pm.'}); const r = await ems.submit(); c.saved('courier', r); S.courier = r.rowId; }
  if ((await api.related('Delivery Methods', S.courier, 'Pricing', ['Name'])).length < 2) { await ems.open('Delivery Methods', S.courier);
    for (const x of [{'Sale Base Price': 12, 'Maximum Value': 10}, {'Sale Base Price': 15, 'Maximum Value': 50, 'Sale Price': 1}]) c.saved('rule ' + x['Maximum Value'], await ems.addRow('Pricing', {'Variable': 'Weight', 'Operator': '<=', 'Variable Factor': 'Weight', ...x})); await ems.save().catch(() => {}); }
  await c.lines('Delivery Methods', S.courier, 'Pricing', [{'Name': 'if weight <= 10.00 then fixed price 12.00'}, {'Name': 'if weight <= 50.00 then fixed price 15.00 plus 1.00 times weight'}], {secs: 60});
}, {limit: 240});
await T.step(3, async c => {
  T.need('courier'); let r = await ems.edit('Delivery Methods', S.courier, {'Margin on Rate': -150}); c.refused('margin -150', r, /Margin cannot be lower than -100%/); await ems.discard().catch(() => {});
  await ems.open('Delivery Methods', S.courier); r = await ems.addRow('Pricing', {'Variable': 'Weight', 'Operator': '<=', 'Variable Factor': 'Weight', 'Sale Base Price': 20}); c.refused('rule without Maximum Value', r, /Maximum Value|fill in/i);
  await ems.reload(); await ems.startNew('Delivery Methods', 'All'); await ems.fill({'Delivery Method': T.name('No amount'), 'Provider': 'Fixed Price', 'Delivery Product': N.charge, 'Fixed Price': 5, 'Free if order amount is above': 'on'}); r = await ems.submit(); c.refused('free above without Amount', r, /Amount|fill in/i); await ems.cancelNew();
  await c.rec('Delivery Methods', S.courier, {'Margin on Rate': 10}); c.eq('rules', (await api.related('Delivery Methods', S.courier, 'Pricing', ['Name'])).length, 2); c.eq('no method without amount', (await api.find('Delivery Methods', T.name('No amount'), ['Delivery Method'])).length, 0);
}, {limit: 240});
await T.step(4, async c => {
  for (const k of ['bulky', 'fragile']) if (!S[k]) { const r = await ems.create('Product Tags', {'Name': P[k]}, 'Product Tags'); c.saved(k, r); S[k] = r.rowId; }
  if (!S.tagged) { c.saved('chair', await ems.edit('Products', B.chair, {'Volume': 0.1, 'Tags': [P.bulky]}, 'Products')); S.tagged = 1; }
  await c.rec('Products', B.chair, {'Volume': 0.1, 'Tags': /Bulky/});
  await method(c, 'locker', {'Fixed Price': 8, 'Max Weight': 10}); await method(c, 'box', {'Fixed Price': 12, 'Max Volume': 0.2}); await method(c, 'sg', {'Fixed Price': 60, 'Countries': ['Singapore']}); await method(c, 'bike', {'Fixed Price': 15, 'Zip Prefixes': '50'}); await method(c, 'glass', {'Fixed Price': 90, 'Must Have Tags': [P.fragile]}); await method(c, 'letter', {'Fixed Price': 5, 'Excluded Tags': [P.bulky]});
  const all = (await api.find('Delivery Methods', 'TEST', ['Delivery Method'], {pageSize: 200})).map(r => r['Delivery Method']); c.ok('all six saved', ['locker', 'box', 'sg', 'bike', 'glass', 'letter'].every(k => all.includes(P[k])), all.slice(-8).join(' ; '));
}, {limit: 290});
// ═══ part 2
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
// ═══ part 3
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
const offered = async name => { await ems.open('Orders', S.q); await ems.press('Add Shipping', {confirm: false}); ems.pickWait = 6000; let yes = true; try { await ems.fill({'Shipping Method': name}); } catch (e) { yes = !/does not offer/.test(e.message); } ems.pickWait = undefined; await ems.page.keyboard.press('Escape'); await ems.page.reload(); await sleep(4000); return yes; };
const view = async v => { await ems.list('Delivery Methods', v); const r = await ems.listRows(P.locker); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(P.locker)).length; };
await T.step(8, async c => {
  T.need('q'); await ems.open('Delivery Methods', T.need('locker')); c.saved('Archive', await ems.press('Archive')); await c.until('Delivery Methods', S.locker, {'Active': 'off'}, 30);
  c.eq('in view Archived', await view('Archived'), 1); c.eq('offered while archived', await offered(P.locker), false);
  await ems.open('Delivery Methods', S.locker, 'Archived'); c.saved('Unarchive', await ems.press('Unarchive')); await c.until('Delivery Methods', S.locker, {'Active': 'on'}, 30);
  c.eq('back in view All', await view('All'), 1); c.eq('offered again', await offered(P.locker), true);
  for (const k of ['locker', 'box', 'sg', 'bike', 'glass', 'letter']) { await ems.open('Delivery Methods', S[k]); c.saved('archive ' + k, await ems.press('Archive')); await c.until('Delivery Methods', S[k], {'Active': 'off'}, 30); }
}, {limit: 290});
