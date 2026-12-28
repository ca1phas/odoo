// ═══ part 1
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
// Quantity of the only line, typed on the confirmed sales order; the form may redraw itself while a workflow still writes the order, so it is tried again
const typed = async (c, q) => { for (let i = 0; ; i++) { try { await ems.open(SO, S.order); await ems.editRow('Order Lines', 1, {'Quantity': q}); c.saved(`Quantity ${q} on the order`, await ems.save()); return; } catch (e) { if (i === 2) throw e; log('typed again:', String(e.message || e).slice(0, 90)); } } };
const B = T.from('E2E-MRP-05'), N = B.names, RR = 'Reordering Rules', LESS = '6b2cc694ffa867db9105f652'; S.names = S.names || {reference: T.name('cabinets changed')};
// the orders for cabinets made for this sales order; the orders for drawers that were not there before it
const cabinets = async () => (await api.find(MO, '', ['Reference', 'State', 'Quantity To Produce', 'Source'], {where: {'Product': B.cabinetV}})).filter(r => S.number && String(r.Source).includes(S.number)), drawers = async () => (await api.find(MO, '', ['Reference', 'State', 'Quantity To Produce', 'Made For'], {where: {'Product': B.drawerV}})).filter(r => !S.old.includes(r._rowid));
const forecast = async () => { const o = {}; for (const k of ['cabinet', 'drawer', 'body', 'board']) o[k] = num(await state('Products', B[k], 'Forecasted')); return o; };
// the numbers of manufacturing orders that a field of the open form shows, as a person reads them
const numbers = async (field, n = 1) => { const read = async () => { const { loc } = await ems.item(field); await loc.scrollIntoViewIfNeeded().catch(() => {}); return [...new Set(((await loc.innerText()).match(/WH\/MO\/\d+/g)) || [])].sort(); }; return ((await poll(read, v => v && v.length >= n, 40)) || []).join(', '); };
// Quantity of the only line of the sales order, typed on the confirmed order
const retype = async (c, q) => { const l = await api.related(SO, S.order, 'Order Lines', ['Quantity']); S.line = l[0]._rowid; if (num(l[0].Quantity) !== q) await typed(c, q); await c.until('Order Lines', S.line, {'Quantity': q}, 30); await c.lines(TR, S.delivery, 'Operations', [{'Product': N.cabinet, 'Demand': q}], {exact: true, secs: 120}); };
await T.step(1, async c => {
  if (!S.before) { if (await state(RR, B.rule, 'Active') === 'off') { await ems.open(RR, B.rule, 'Archived'); await press(c, 'Unarchive'); await c.until(RR, B.rule, {'Active': 'on'}, 60); } S.old = (await api.find(MO, '', ['Reference'], {where: {'Product': B.drawerV}})).map(r => r._rowid); S.before = await forecast(); } c.saw(`Forecasted before: ${JSON.stringify(S.before)}`);
  if (!S.order) { await ems.startNew(SO, 'Quotations & Orders'); await ems.fill({'Customer': N.shop, 'Customer Reference': S.names.reference}); await ems.addRow('Order Lines', {'Product': N.cabinet, 'Quantity': 2}); const r = await ems.submit(); c.saved('sales order', r); S.order = r.rowId; }
  await c.until(SO, T.need('order'), {'Untaxed Amount': 960, 'Tax': zero, 'Total': 960}, 60); await c.lines(SO, S.order, 'Order Lines', [{'Product': N.cabinet, 'Quantity': 2, 'Unit Price': 480, 'Subtotal': 960}], {secs: 30}); S.number = await state(SO, S.order, 'Number');
  if (await state(SO, S.order) === 'Quotation') { await ems.open(SO, S.order); await press(c, 'Confirm'); } await c.until(SO, S.order, {'Status': 'Sales Order'}, 90); S.delivery = S.delivery || await born(SO, S.order, 'Deliveries'); await c.until(TR, T.need('delivery'), {'Status': /^Waiting/, 'Source Document': S.number}, 90);
  S.mo1 = S.mo1 || (await poll(cabinets, undefined, 120))?.[0]?._rowid; await c.until(MO, T.need('mo1'), {'State': 'Confirmed', 'MO Readiness': /^Waiting/, 'Quantity To Produce': 2, 'Sales Order': S.number}, 120); S.no1 = await state(MO, S.mo1, 'Reference'); await ems.open(MO, S.mo1); await c.form({'Sales Order': S.number, 'Quantity To Produce': 2});
  S.sub1 = S.sub1 || (await poll(drawers, undefined, 150))?.[0]?._rowid; await c.until(MO, T.need('sub1'), {'State': 'Confirmed', 'Quantity To Produce': 4, 'Made For': S.no1}, 90); c.eq('orders for cabinets', (await cabinets()).length, 1); c.eq('orders for drawers', (await drawers()).length, 1);
}, {limit: 480});
await T.step(2, async c => {
  await retype(c, 5); S.mo2 = S.mo2 || (await poll(async () => (await cabinets()).filter(r => r._rowid !== S.mo1), undefined, 150))?.[0]?._rowid; await c.until(MO, T.need('mo2'), {'State': 'Confirmed', 'Quantity To Produce': 3, 'Sales Order': S.number}, 120); S.no2 = await state(MO, S.mo2, 'Reference'); await c.rec(MO, S.mo1, {'State': 'Confirmed', 'Quantity To Produce': 2});
  c.eq('deliveries of the order', (await api.related(SO, S.order, 'Deliveries', [])).length, 1); await ems.open(SO, S.order); await ems.tab('Other Info'); const seen = await numbers('Manufacturing Orders', 2); c.has('the sales order lists the first', seen, S.no1); c.has('the sales order lists the second', seen, S.no2);
  const d = await poll(drawers, v => v && v.reduce((a, r) => a + num(r['Quantity To Produce']), 0) >= 10, 150) || []; c.eq('drawers on order for five cabinets', d.reduce((a, r) => a + num(r['Quantity To Produce']), 0), 10); c.eq('orders for cabinets', (await cabinets()).length, 2);
}, {limit: 480});
await T.step(3, async c => {
  S.at3 = S.at3 || now(); await retype(c, 4); const m = await told(LESS, S.at3, [S.number]); c.eq('the message', m, /only 4(\.0+)? Units of .* are needed now, not 5|\b1(\.0+)? Units of .* no longer needed/); c.has('names the goods', m, N.cabinet); c.has('names the first order', m, S.no1); c.has('names the second order', m, S.no2); c.saw(m.slice(-330));
  await sleep(20000); for (const [k, q] of [['mo1', 2], ['mo2', 3]]) await c.rec(MO, S[k], {'State': 'Confirmed', 'Quantity To Produce': q}); c.eq('orders for cabinets', (await cabinets()).length, 2);
}, {limit: 300});

// ═══ part 2
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
// Quantity of the only line, typed on the confirmed sales order; the form may redraw itself while a workflow still writes the order, so it is tried again
const typed = async (c, q) => { for (let i = 0; ; i++) { try { await ems.open(SO, S.order); await ems.editRow('Order Lines', 1, {'Quantity': q}); c.saved(`Quantity ${q} on the order`, await ems.save()); return; } catch (e) { if (i === 2) throw e; log('typed again:', String(e.message || e).slice(0, 90)); } } };
const B = T.from('E2E-MRP-05'), N = B.names, RR = 'Reordering Rules', LESS = '6b2cc694ffa867db9105f652'; S.names = S.names || {reference: T.name('cabinets changed')};
// the orders for cabinets made for this sales order; the orders for drawers that were not there before it
const cabinets = async () => (await api.find(MO, '', ['Reference', 'State', 'Quantity To Produce', 'Source'], {where: {'Product': B.cabinetV}})).filter(r => S.number && String(r.Source).includes(S.number)), drawers = async () => (await api.find(MO, '', ['Reference', 'State', 'Quantity To Produce', 'Made For'], {where: {'Product': B.drawerV}})).filter(r => !S.old.includes(r._rowid));
const forecast = async () => { const o = {}; for (const k of ['cabinet', 'drawer', 'body', 'board']) o[k] = num(await state('Products', B[k], 'Forecasted')); return o; };
// the numbers of manufacturing orders that a field of the open form shows, as a person reads them
const numbers = async (field, n = 1) => { const read = async () => { const { loc } = await ems.item(field); await loc.scrollIntoViewIfNeeded().catch(() => {}); return [...new Set(((await loc.innerText()).match(/WH\/MO\/\d+/g)) || [])].sort(); }; return ((await poll(read, v => v && v.length >= n, 40)) || []).join(', '); };
// Quantity of the only line of the sales order, typed on the confirmed order
const retype = async (c, q) => { const l = await api.related(SO, S.order, 'Order Lines', ['Quantity']); S.line = l[0]._rowid; if (num(l[0].Quantity) !== q) await typed(c, q); await c.until('Order Lines', S.line, {'Quantity': q}, 30); await c.lines(TR, S.delivery, 'Operations', [{'Product': N.cabinet, 'Demand': q}], {exact: true, secs: 120}); };
const parts = async (c, id, want) => c.lines(MO, id, 'Components', want.map(([p, q]) => ({'Product': p, 'To Consume': q})), {exact: true, secs: 60});
const transfers = async id => { const o = []; for (const f of ['Components Transfer', 'Finished Products Transfer']) for (const r of await api.related(MO, id, f, [])) o.push(r._rowid); return o; };
const cancel = async (c, id) => { if (await state(MO, id, 'State') !== 'Cancelled') { await sleep(6000); await ems.open(MO, id); await press(c, 'Cancel'); } await c.until(MO, id, {'State': 'Cancelled'}, 120); };
await T.step(4, async c => {
  if (num(await state(MO, T.need('mo2'), 'Quantity To Produce')) === 3) { await parts(c, S.mo2, [[N.body, 3], [N.drawer, 6]]); await ems.open(MO, S.mo2); await press(c, 'Change Quantity', {fill: {'New Quantity': 2}}); }
  await c.until(MO, S.mo2, {'State': 'Confirmed', 'Quantity To Produce': 2}, 90); await parts(c, S.mo2, [[N.body, 2], [N.drawer, 4]]); await c.rec(MO, S.mo1, {'State': 'Confirmed', 'Quantity To Produce': 2}); await ems.open(MO, S.mo2); await c.form({'Quantity To Produce': 2});
}, {limit: 240});
await T.step(5, async c => {
  S.at5 = S.at5 || now(); if (await state(SO, T.need('order')) !== 'Cancelled') { await ems.open(SO, S.order); await press(c, 'Cancel'); } await c.until(SO, S.order, {'Status': 'Cancelled'}, 90); await c.until(TR, S.delivery, {'Status': 'Cancelled'}, 90); await ems.open(SO, S.order); await c.form({'Status': 'Cancelled'});
  const m = await told(LESS, S.at5, [S.number, 'the delivery was cancelled']); c.eq('the message', m, /\b4(\.0+)? Units of .* are no longer needed, the delivery was cancelled/); c.has('names the goods', m, N.cabinet); c.has('names the first order', m, S.no1); c.has('names the second order', m, S.no2); c.saw(m.slice(-330));
  await sleep(20000); for (const k of ['mo1', 'mo2']) await c.rec(MO, S[k], {'State': 'Confirmed', 'Quantity To Produce': 2}); c.eq('orders for cabinets', (await cabinets()).length, 2);
}, {limit: 300});
await T.step(6, async c => {
  for (const k of ['mo1', 'mo2']) await cancel(c, T.need(k)); S.subs = S.subs || (await drawers()).map(r => r._rowid); c.ok('orders for drawers to cancel', S.subs.length > 0, String(S.subs.length)); for (const id of S.subs) await cancel(c, id);
  for (const id of [S.mo1, S.mo2, ...S.subs]) for (const t of await transfers(id)) await c.until(TR, t, {'Status': 'Cancelled'}, 60);
  for (const k of ['cabinetV', 'drawerV', 'bodyV', 'boardV']) { const l = await api.find('Stock', '', ['Reserved'], {where: {'Product': B[k]}}); c.eq(`reserved of ${k}`, l.reduce((a, r) => a + num(r.Reserved), 0), 0); }
  const f = await poll(forecast, v => v && Object.keys(S.before).every(k => v[k] === S.before[k]), 90); for (const k of Object.keys(S.before)) c.eq(`Forecasted of ${k}`, f[k], S.before[k]); await ems.open('Products', B.drawer); await ems.tab('Inventory'); await c.form({'Forecasted': S.before.drawer});
  await sleep(15000); c.eq('open orders for drawers', (await drawers()).filter(r => r.State !== 'Cancelled').length, 0);
}, {limit: 480});
await T.step(7, async c => {
  const found = async (view, word) => { await ems.list(RR, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).some(v => String(v).includes(word))).length; };
  if (await state(RR, B.rule, 'Active') === 'on') { c.eq('in the view Reordering Rules before', await found('Reordering Rules', N.drawer), 1); await ems.open(RR, B.rule, 'Reordering Rules'); await press(c, 'Archive'); } await c.until(RR, B.rule, {'Active': 'off'}, 60);
  c.eq('in the view Reordering Rules', await found('Reordering Rules', N.drawer), 0); c.eq('in the view Archived', await found('Archived', N.drawer), 1);
}, {limit: 200});
