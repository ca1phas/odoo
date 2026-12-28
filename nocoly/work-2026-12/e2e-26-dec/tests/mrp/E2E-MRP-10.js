// ═══ part 1
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
S.names = S.names || {motor: T.name('Motor'), box: T.name('Drill Case'), drill: T.name('Drill'), bom: T.name('BOM-DRILL'), m1: T.name('M-01'), m2: T.name('M-02'), m3: T.name('M-03'), m4: T.name('M-04'), d1: T.name('D-01'), d2: T.name('D-02'), d3: T.name('D-03'), parts: T.name('drill parts'), order1: T.name('drills 1'), order2: T.name('drills 2')}; const N = S.names, goods = {motor: S.motorV, box: S.boxV, drill: S.drillV}, LOT = 'Lots & Serial Numbers', UB = 'Unbuild Orders', ALL = '6b200e7b7550ca82e61f3b4e', PRODUCE = '6b2939bee4b29d3f7dd88f2f', SERIAL = 'By Unique Serial Number', Mn = [N.m1, N.m2, N.m3, N.m4];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
// the numbers of motors that stand in WH/Stock
const motors = async () => Object.entries(await byLot(S.motorV)).filter(([, q]) => q).map(([k, q]) => `${k} ${q}`).sort();
const G = T.from('E2E-MRP-01').names, BM = 'Bills of Materials';
// what stands in WH/Stock of the goods {key: id of the variant} → {key: {on, held, free}}
const stock = async (at = /WH\/Stock/) => { const o = {}; await Promise.all(Object.entries(goods).filter(([, id]) => id).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => at.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// On Hand (or another figure) of the goods in WH/Stock, waited for
const onHand = async (c, want, secs = 90, f = 'on') => { const s = await poll(stock, v => v && Object.keys(want).every(k => v[k] && Math.abs(v[k][f] - want[k]) < 0.0051), secs); for (const k of Object.keys(want)) c.eq(`${f === 'on' ? 'On Hand' : f} of ${k}`, s[k]?.[f], want[k]); };
// Inventory › Transfers › New, Shah Alam: Receipts, into WH/Stock, then Mark as To Do and Validate; lines = [[name, quantity], …]
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.rec(TR, T.need(key), {'Operation Type': 'Shah Alam: Receipts', 'Destination Location': 'WH/Stock', 'Source Document': source}); await c.lines(TR, S[key], 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// a product of this flow in the category Workshop; its variant is waited for
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) goods[key] = S[key + 'V'] = l[0]._rowid; };
// a bill of materials: head, components [[name, quantity, unit], …] and operations [{…}, …] typed in the new form and saved together, as a person does it
const bill = async (c, key, name, ref, components, operations = [], more = {}) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill({'Product': name, 'Reference': ref, ...more}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); for (const [p, q] of components) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o)); const r = await ems.submit(); c.saved(`bill ${ref}`, r); S[key] = r.rowId; }
  await c.until(BM, T.need(key), {'Product': name, 'Reference': ref, 'Quantity': 1, 'Unit': 'Units', 'Active': 'on', 'BoM Type': 'Manufacture this product', ...more}, 30); await c.lines(BM, S[key], 'Components', components.map(([p, q, u]) => ({'Component': p, 'Quantity': q, 'Unit': u || 'Units'})), {exact: true, secs: 40}); if (operations.length) await c.lines(BM, S[key], 'Operations', operations, {exact: true, secs: 40});
};
// a line under Detailed Operations of a transfer: the lot typed on the line that is there, or a new line {quantity, lot}
const giveLot = async (c, id, p, lot) => { await ems.open(TR, id); const rows = await poll(() => ems.rows('Detailed Operations'), undefined, 40) || [], n = rows.findIndex(r => r.Product === p) + 1; c.saved(`lot ${lot}`, await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': lot})); };
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} × ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || r.Product} ${num(r.Quantity)}`).sort();
// Inventory › Transfers › New, Shah Alam: Receipts; lines = [[name, quantity, lot], …]: Mark as To Do, the lots, Validate
const receiveLots = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  if (await state(TR, T.need(key)) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/, 'Source Document': source, 'Destination Location': 'WH/Stock'}, 90);
  if (await state(TR, S[key]) !== 'Done') { for (const [p, , lot] of lines) if (lot) await giveLot(c, S[key], p, lot); await sleep(6000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// On Hand in WH/Stock lot by lot; every other lot must hold nothing
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k}`, o[k] || 0, want[k] || 0); };
const lotId = async (name, v) => (await api.find('Lots & Serial Numbers', name, ['Lot/Serial Number', 'Product'], {where: {'Product': v}})).find(r => r['Lot/Serial Number'] === name)?._rowid;
// a new manufacturing order, confirmed; parts = [[name, quantity, unit], …]
const order = async (c, key, name, q, source, parts) => {
  if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': name, 'Quantity To Produce': q, 'Source': source}); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; }
  await c.lines(MO, T.need(key), 'Components', parts.map(([p, n, u]) => ({'Product': p, 'To Consume': n, 'Unit': u || 'Units'})), {exact: true, secs: 90}); if (await state(MO, S[key], 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Done/}, 120); S[key + 'No'] = await state(MO, S[key], 'Reference');
};
// the lots an order or an unbuild order names, stored and on its form
const names = async (c, ws, id, field, want) => { const text = want.slice().sort(); await c.until(ws, id, {[field]: v => text.every(x => String(v).includes(x)) && (String(v).match(/TEST 26DEC/g) || []).length === text.length}, 90); };
await T.step(1, async c => {
  await product(c, 'motor', {'Tracking': SERIAL, 'Cost': 40, 'Purchase': 'on'}); await product(c, 'box', {'Cost': 10, 'Purchase': 'on'}); await product(c, 'drill', {'Tracking': SERIAL, 'Sales Price': 129}); for (const k of ['motor', 'drill']) await c.rec('Products', S[k], {'Tracking': SERIAL, 'Unit': 'Units'}); await bill(c, 'bom', N.drill, N.bom, [[N.motor, 1], [N.box, 1]]);
}, {limit: 400});
await T.step(2, async c => {
  if (!S.receipt) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.parts}); await ems.idle(500, 4000); for (const p of [N.motor, N.box]) await ems.addRow('Operations', {'Product': p, 'Demand': 4}); const r = await ems.submit(); c.saved('receipt', r); S.receipt = r.rowId; }
  if (await state(TR, T.need('receipt')) === 'Draft') { await ems.open(TR, S.receipt); await press(c, 'Mark as To Do'); } await c.until(TR, S.receipt, {'Status': /Ready|Done/, 'Source Document': N.parts}, 90); const want = [...Mn.map(x => `${x} 1`), `${N.box} 4`].sort().join(', ');
  if (await state(TR, S.receipt) !== 'Done') {
    if ((await detail(S.receipt)).join(', ') !== want) { const m = (await api.related(TR, S.receipt, 'Operations', ['Product'])).find(r => r.Product === N.motor); await ems.open('Stock Moves', m._rowid); await press(c, 'Generate Serials / Lots', {fill: {'First Serial Number / Lot': N.m1, 'Number of SN / Quantity per Lot': 4}}); }
    c.eq('lines of the receipt', (await poll(() => detail(S.receipt), v => v && v.join(', ') === want, 90) || []).join(', '), want); await sleep(6000); await ems.open(TR, S.receipt); await press(c, 'Validate'); }
  await c.until(TR, S.receipt, {'Status': 'Done'}, 120); if (!S.mo1) { await lotsAre(c, S.motorV, Object.fromEntries(Mn.map(x => [x, 1]))); await onHand(c, {box: 4}); }
}, {limit: 330});
await T.step(3, async c => {
  await order(c, 'mo1', N.drill, 2, N.order1, [[N.motor, 2], [N.box, 2]]); if (await state(MO, S.mo1, 'State') !== 'Done') await c.until(MO, S.mo1, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120); const t = await born(MO, S.mo1, 'Components Transfer'), l = await poll(() => detail(t), v => v && v.length === 3, 60) || [];
  c.ok('two motors with two different numbers and two cases', l.length === 3 && l.includes(`${N.box} 2`) && Mn.filter(x => l.includes(`${x} 1`)).length === 2, l.join(', '));
}, {limit: 300});
await T.step(4, async c => {
  await c.rec(MO, T.need('mo1'), {'State': 'Confirmed'}); const f = await born(MO, S.mo1, 'Finished Products Transfer'); if (!(await detail(f)).length) await addLot(c, f, N.drill, 2, N.d1); await sleep(6000); S.at4 = now(); await ems.open(MO, S.mo1); await ems.press('Produce All'); const m = await told(ALL, S.at4, [S.mo1No]);
  c.has('the message', m, `${S.mo1No} was not produced: its product goes by unique serial number: each number takes a line of its own with quantity 1 on its Finished Products Transfer. Nothing was taken from stock.`); await sleep(6000); await c.rec(MO, S.mo1, {'State': 'Confirmed'}); await onHand(c, {motor: 4, box: 4, drill: 0}, 10);
}, {limit: 240});

// ═══ part 2
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
S.names = S.names || {motor: T.name('Motor'), box: T.name('Drill Case'), drill: T.name('Drill'), bom: T.name('BOM-DRILL'), m1: T.name('M-01'), m2: T.name('M-02'), m3: T.name('M-03'), m4: T.name('M-04'), d1: T.name('D-01'), d2: T.name('D-02'), d3: T.name('D-03'), parts: T.name('drill parts'), order1: T.name('drills 1'), order2: T.name('drills 2')}; const N = S.names, goods = {motor: S.motorV, box: S.boxV, drill: S.drillV}, LOT = 'Lots & Serial Numbers', UB = 'Unbuild Orders', ALL = '6b200e7b7550ca82e61f3b4e', PRODUCE = '6b2939bee4b29d3f7dd88f2f', SERIAL = 'By Unique Serial Number', Mn = [N.m1, N.m2, N.m3, N.m4];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
// the numbers of motors that stand in WH/Stock
const motors = async () => Object.entries(await byLot(S.motorV)).filter(([, q]) => q).map(([k, q]) => `${k} ${q}`).sort();
const G = T.from('E2E-MRP-01').names, BM = 'Bills of Materials';
// what stands in WH/Stock of the goods {key: id of the variant} → {key: {on, held, free}}
const stock = async (at = /WH\/Stock/) => { const o = {}; await Promise.all(Object.entries(goods).filter(([, id]) => id).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => at.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// On Hand (or another figure) of the goods in WH/Stock, waited for
const onHand = async (c, want, secs = 90, f = 'on') => { const s = await poll(stock, v => v && Object.keys(want).every(k => v[k] && Math.abs(v[k][f] - want[k]) < 0.0051), secs); for (const k of Object.keys(want)) c.eq(`${f === 'on' ? 'On Hand' : f} of ${k}`, s[k]?.[f], want[k]); };
// Inventory › Transfers › New, Shah Alam: Receipts, into WH/Stock, then Mark as To Do and Validate; lines = [[name, quantity], …]
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.rec(TR, T.need(key), {'Operation Type': 'Shah Alam: Receipts', 'Destination Location': 'WH/Stock', 'Source Document': source}); await c.lines(TR, S[key], 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// a product of this flow in the category Workshop; its variant is waited for
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) goods[key] = S[key + 'V'] = l[0]._rowid; };
// a bill of materials: head, components [[name, quantity, unit], …] and operations [{…}, …] typed in the new form and saved together, as a person does it
const bill = async (c, key, name, ref, components, operations = [], more = {}) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill({'Product': name, 'Reference': ref, ...more}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); for (const [p, q] of components) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o)); const r = await ems.submit(); c.saved(`bill ${ref}`, r); S[key] = r.rowId; }
  await c.until(BM, T.need(key), {'Product': name, 'Reference': ref, 'Quantity': 1, 'Unit': 'Units', 'Active': 'on', 'BoM Type': 'Manufacture this product', ...more}, 30); await c.lines(BM, S[key], 'Components', components.map(([p, q, u]) => ({'Component': p, 'Quantity': q, 'Unit': u || 'Units'})), {exact: true, secs: 40}); if (operations.length) await c.lines(BM, S[key], 'Operations', operations, {exact: true, secs: 40});
};
// a line under Detailed Operations of a transfer: the lot typed on the line that is there, or a new line {quantity, lot}
const giveLot = async (c, id, p, lot) => { await ems.open(TR, id); const rows = await poll(() => ems.rows('Detailed Operations'), undefined, 40) || [], n = rows.findIndex(r => r.Product === p) + 1; c.saved(`lot ${lot}`, await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': lot})); };
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} × ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || r.Product} ${num(r.Quantity)}`).sort();
// Inventory › Transfers › New, Shah Alam: Receipts; lines = [[name, quantity, lot], …]: Mark as To Do, the lots, Validate
const receiveLots = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  if (await state(TR, T.need(key)) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/, 'Source Document': source, 'Destination Location': 'WH/Stock'}, 90);
  if (await state(TR, S[key]) !== 'Done') { for (const [p, , lot] of lines) if (lot) await giveLot(c, S[key], p, lot); await sleep(6000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// On Hand in WH/Stock lot by lot; every other lot must hold nothing
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k}`, o[k] || 0, want[k] || 0); };
const lotId = async (name, v) => (await api.find('Lots & Serial Numbers', name, ['Lot/Serial Number', 'Product'], {where: {'Product': v}})).find(r => r['Lot/Serial Number'] === name)?._rowid;
// a new manufacturing order, confirmed; parts = [[name, quantity, unit], …]
const order = async (c, key, name, q, source, parts) => {
  if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': name, 'Quantity To Produce': q, 'Source': source}); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; }
  await c.lines(MO, T.need(key), 'Components', parts.map(([p, n, u]) => ({'Product': p, 'To Consume': n, 'Unit': u || 'Units'})), {exact: true, secs: 90}); if (await state(MO, S[key], 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Done/}, 120); S[key + 'No'] = await state(MO, S[key], 'Reference');
};
// the lots an order or an unbuild order names, stored and on its form
const names = async (c, ws, id, field, want) => { const text = want.slice().sort(); await c.until(ws, id, {[field]: v => text.every(x => String(v).includes(x)) && (String(v).match(/TEST 26DEC/g) || []).length === text.length}, 90); };
await T.step(5, async c => {
  if (await state(MO, T.need('mo1'), 'State') !== 'Done') { const f = await born(MO, S.mo1, 'Finished Products Transfer'); if ((await detail(f)).includes(`${N.d1} 2`)) { await ems.open(TR, f); await poll(() => ems.rows('Detailed Operations'), undefined, 40); c.saved('the line has 1 piece', await ems.editRow('Detailed Operations', 1, {'Quantity': 1})); } if (!(await detail(f)).some(x => x.startsWith(N.d2))) await addLot(c, f, N.drill, 1, N.d2); c.eq('lines of the drills', (await poll(() => detail(f), v => v && v.join(', ') === `${N.d1} 1, ${N.d2} 1`, 90) || []).join(', '), `${N.d1} 1, ${N.d2} 1`); await sleep(6000); await ems.open(MO, S.mo1); await press(c, 'Produce All'); }
  await c.until(MO, S.mo1, {'State': 'Done', 'Quantity Producing': 2}, 150); await lotsAre(c, S.drillV, S.mo2 ? {[N.d1]: 1, [N.d2]: 1, ...(await byLot(S.drillV))} : {[N.d1]: 1, [N.d2]: 1}); if (!S.mo2) await onHand(c, {motor: 2, box: 2}); await names(c, MO, S.mo1, 'Lots Made', [N.d1, N.d2]); const u = String(await state(MO, S.mo1, 'Lots Used')); c.eq('motors in Lots Used', Mn.filter(x => u.includes(x)).length, 2);
}, {limit: 330});
await T.step(6, async c => {
  await order(c, 'mo2', N.drill, 1, N.order2, [[N.motor, 1], [N.box, 1]]); await c.until(MO, S.mo2, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120); const f = await born(MO, S.mo2, 'Finished Products Transfer'); if (!(await detail(f)).length) await addLot(c, f, N.drill, 1, N.d1); await sleep(6000);
  const why = `serial number ${N.d1} is in stock already, and a serial number can be made only once`, same = async () => { await sleep(6000); await c.rec(MO, S.mo2, {'State': 'Confirmed'}); await onHand(c, {motor: 2, box: 2}, 10); await lotsAre(c, S.drillV, {[N.d1]: 1, [N.d2]: 1}, 10); };
  S.at6 = now(); await ems.open(MO, S.mo2); await ems.press('Produce All'); c.has('Produce All: the message', await told(ALL, S.at6, [S.mo2No]), why); await same();
  S.at6b = now(); c.saved('1 typed in Quantity Producing', await ems.edit(MO, S.mo2, {'Quantity Producing': 1}, MO)); await sleep(5000); await ems.open(MO, S.mo2); await ems.press('Produce'); let m = await told(PRODUCE, S.at6b, [S.mo2No, 'serial'], 45); if (!/in stock already/.test(m)) m = await told(ALL, S.at6b, [S.mo2No], 30); c.has('Produce: the message', m, why); await same();
}, {limit: 480});

// ═══ part 3
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
S.names = S.names || {motor: T.name('Motor'), box: T.name('Drill Case'), drill: T.name('Drill'), bom: T.name('BOM-DRILL'), m1: T.name('M-01'), m2: T.name('M-02'), m3: T.name('M-03'), m4: T.name('M-04'), d1: T.name('D-01'), d2: T.name('D-02'), d3: T.name('D-03'), parts: T.name('drill parts'), order1: T.name('drills 1'), order2: T.name('drills 2')}; const N = S.names, goods = {motor: S.motorV, box: S.boxV, drill: S.drillV}, LOT = 'Lots & Serial Numbers', UB = 'Unbuild Orders', ALL = '6b200e7b7550ca82e61f3b4e', PRODUCE = '6b2939bee4b29d3f7dd88f2f', SERIAL = 'By Unique Serial Number', Mn = [N.m1, N.m2, N.m3, N.m4];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
// the numbers of motors that stand in WH/Stock
const motors = async () => Object.entries(await byLot(S.motorV)).filter(([, q]) => q).map(([k, q]) => `${k} ${q}`).sort();
const G = T.from('E2E-MRP-01').names, BM = 'Bills of Materials';
// what stands in WH/Stock of the goods {key: id of the variant} → {key: {on, held, free}}
const stock = async (at = /WH\/Stock/) => { const o = {}; await Promise.all(Object.entries(goods).filter(([, id]) => id).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => at.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// On Hand (or another figure) of the goods in WH/Stock, waited for
const onHand = async (c, want, secs = 90, f = 'on') => { const s = await poll(stock, v => v && Object.keys(want).every(k => v[k] && Math.abs(v[k][f] - want[k]) < 0.0051), secs); for (const k of Object.keys(want)) c.eq(`${f === 'on' ? 'On Hand' : f} of ${k}`, s[k]?.[f], want[k]); };
// Inventory › Transfers › New, Shah Alam: Receipts, into WH/Stock, then Mark as To Do and Validate; lines = [[name, quantity], …]
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.rec(TR, T.need(key), {'Operation Type': 'Shah Alam: Receipts', 'Destination Location': 'WH/Stock', 'Source Document': source}); await c.lines(TR, S[key], 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// a product of this flow in the category Workshop; its variant is waited for
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) goods[key] = S[key + 'V'] = l[0]._rowid; };
// a bill of materials: head, components [[name, quantity, unit], …] and operations [{…}, …] typed in the new form and saved together, as a person does it
const bill = async (c, key, name, ref, components, operations = [], more = {}) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill({'Product': name, 'Reference': ref, ...more}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); for (const [p, q] of components) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o)); const r = await ems.submit(); c.saved(`bill ${ref}`, r); S[key] = r.rowId; }
  await c.until(BM, T.need(key), {'Product': name, 'Reference': ref, 'Quantity': 1, 'Unit': 'Units', 'Active': 'on', 'BoM Type': 'Manufacture this product', ...more}, 30); await c.lines(BM, S[key], 'Components', components.map(([p, q, u]) => ({'Component': p, 'Quantity': q, 'Unit': u || 'Units'})), {exact: true, secs: 40}); if (operations.length) await c.lines(BM, S[key], 'Operations', operations, {exact: true, secs: 40});
};
// a line under Detailed Operations of a transfer: the lot typed on the line that is there, or a new line {quantity, lot}
const giveLot = async (c, id, p, lot) => { await ems.open(TR, id); const rows = await poll(() => ems.rows('Detailed Operations'), undefined, 40) || [], n = rows.findIndex(r => r.Product === p) + 1; c.saved(`lot ${lot}`, await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': lot})); };
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} × ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || r.Product} ${num(r.Quantity)}`).sort();
// Inventory › Transfers › New, Shah Alam: Receipts; lines = [[name, quantity, lot], …]: Mark as To Do, the lots, Validate
const receiveLots = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  if (await state(TR, T.need(key)) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/, 'Source Document': source, 'Destination Location': 'WH/Stock'}, 90);
  if (await state(TR, S[key]) !== 'Done') { for (const [p, , lot] of lines) if (lot) await giveLot(c, S[key], p, lot); await sleep(6000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// On Hand in WH/Stock lot by lot; every other lot must hold nothing
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k}`, o[k] || 0, want[k] || 0); };
const lotId = async (name, v) => (await api.find('Lots & Serial Numbers', name, ['Lot/Serial Number', 'Product'], {where: {'Product': v}})).find(r => r['Lot/Serial Number'] === name)?._rowid;
// a new manufacturing order, confirmed; parts = [[name, quantity, unit], …]
const order = async (c, key, name, q, source, parts) => {
  if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': name, 'Quantity To Produce': q, 'Source': source}); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; }
  await c.lines(MO, T.need(key), 'Components', parts.map(([p, n, u]) => ({'Product': p, 'To Consume': n, 'Unit': u || 'Units'})), {exact: true, secs: 90}); if (await state(MO, S[key], 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Done/}, 120); S[key + 'No'] = await state(MO, S[key], 'Reference');
};
// the lots an order or an unbuild order names, stored and on its form
const names = async (c, ws, id, field, want) => { const text = want.slice().sort(); await c.until(ws, id, {[field]: v => text.every(x => String(v).includes(x)) && (String(v).match(/TEST 26DEC/g) || []).length === text.length}, 90); };
await T.step(7, async c => {
  if (await state(MO, T.need('mo2'), 'State') !== 'Done') { const f = await born(MO, S.mo2, 'Finished Products Transfer'); if (!(await detail(f)).includes(`${N.d3} 1`)) { await ems.open(TR, f); await poll(() => ems.rows('Detailed Operations'), undefined, 40); c.saved('another number', await ems.editRow('Detailed Operations', 1, {'Lot/Serial Number Name': N.d3})); } c.eq('the line names', (await poll(() => detail(f), v => v && v.join() === `${N.d3} 1`, 40) || []).join(', '), `${N.d3} 1`); await sleep(6000); await ems.open(MO, S.mo2); await press(c, 'Produce All'); }
  await c.until(MO, S.mo2, {'State': 'Done', 'Quantity Producing': 1}, 150); if (!S.unbuild) { await lotsAre(c, S.drillV, {[N.d1]: 1, [N.d2]: 1, [N.d3]: 1}); await onHand(c, {motor: 1, box: 1}); }
}, {limit: 330});
const listed = async (field, n) => { const r = await poll(() => ems.rows(field), v => v && v.length >= n, 30) || []; return [...new Set(r.map(x => (JSON.stringify(x).match(/WH\/MO\/\d+/) || [''])[0]))].filter(Boolean).sort().join(', '); };
await T.step(8, async c => {
  await names(c, MO, T.need('mo2'), 'Lots Made', [N.d3]); S.d3Id = S.d3Id || await lotId(N.d3, S.drillV); await ems.open(LOT, T.need('d3Id')); c.eq(`${N.d3} was made in`, await listed('Made In', 1), S.mo2No); await c.until(MO, S.mo2, {'Lots Used': v => Mn.filter(x => String(v).includes(x)).length === 1}, 60); await ems.open(MO, S.mo2); const u = await ems.value('Lots Used'), m = Mn.filter(x => String(u).includes(x)); c.eq('motors in this drill', m.length, 1); S.motorIn = m[0]; await c.form({'Lots Made': N.d3});
  S.mId = S.mId || await lotId(T.need('motorIn'), S.motorV); await ems.open(LOT, T.need('mId')); c.eq(`${S.motorIn} was used in`, await listed('Used In', 1), S.mo2No);
}, {limit: 200});
await T.step(9, async c => {
  if (!S.unbuild) { S.had9 = await motors(); c.ok('the motor of the drill is not in stock before', !S.had9.some(x => x.startsWith(T.need('motorIn'))), S.had9.join(', ')); await ems.startNew(UB, UB); await ems.fill({'Manufacturing Order': S.mo2No}); await poll(() => Till.chosen('Product'), v => v && v.includes(N.drill), 25); await ems.fill({'Quantity': 1, 'Lot/Serial Number': N.d3}); const r = await ems.submit(); c.saved('unbuild order', r); S.unbuild = r.rowId; }
  if (await state(UB, T.need('unbuild')) !== 'Done') { await ems.open(UB, S.unbuild); await press(c, 'Unbuild'); } await c.until(UB, S.unbuild, {'Status': 'Done', 'Lot/Serial Number': N.d3}, 120); await lotsAre(c, S.drillV, {[N.d1]: 1, [N.d2]: 1, [N.d3]: 0});
  const m = await poll(motors, v => v && v.includes(`${S.motorIn} 1`), 60) || []; c.ok('the same motor is back', m.includes(`${S.motorIn} 1`) && m.length === 2, m.join(', ')); await onHand(c, {motor: 2, box: 2}); await names(c, UB, S.unbuild, 'Lots Used', [N.d3]); await names(c, UB, S.unbuild, 'Lots Made', [S.motorIn]);
}, {limit: 330});
