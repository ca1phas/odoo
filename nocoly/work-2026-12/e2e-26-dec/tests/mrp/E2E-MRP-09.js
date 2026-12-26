// ═══ part 1
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
S.names = S.names || {base: T.name('Paint Base'), can: T.name('Tin Can'), tin: T.name('Paint Tin'), bom: T.name('BOM-PAINT'), b1: T.name('BASE-01'), b2: T.name('BASE-02'), p1: T.name('PAINT-01'), p2: T.name('PAINT-02'), p3: T.name('PAINT-03'), parts1: T.name('paint parts 1'), parts2: T.name('paint parts 2'), order1: T.name('paint 1'), order2: T.name('paint 2')}; const N = S.names, goods = {base: S.baseV, can: S.canV, tin: S.tinV}, LOT = 'Lots & Serial Numbers', UB = 'Unbuild Orders', ALL = '6b200e7b7550ca82e61f3b4e';
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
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
  await product(c, 'base', {'Unit': 'L', 'Tracking': 'By Lots', 'Cost': 6, 'Purchase': 'on'}); await product(c, 'can', {'Cost': 2, 'Purchase': 'on'}); await product(c, 'tin', {'Tracking': 'By Lots', 'Sales Price': 45}); await c.rec('Products', S.base, {'Unit': 'L', 'Tracking': 'By Lots'}); await c.rec('Products', S.tin, {'Tracking': 'By Lots'});
  await bill(c, 'bom', N.tin, N.bom, [[N.base, 2, 'L'], [N.can, 1]]);
}, {limit: 330});
await T.step(2, async c => {
  await receiveLots(c, 'receipt1', N.parts1, [[N.base, 10, N.b1], [N.can, 12]]); await receiveLots(c, 'receipt2', N.parts2, [[N.base, 10, N.b2]]); if (!S.mo1) { await lotsAre(c, S.baseV, {[N.b1]: 10, [N.b2]: 10}); await onHand(c, {can: 12, base: 20}); }
}, {limit: 330});
await T.step(3, async c => {
  await order(c, 'mo1', N.tin, 6, N.order1, [[N.base, 12, 'L'], [N.can, 6]]); if (await state(MO, S.mo1, 'State') !== 'Done') await c.until(MO, S.mo1, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120);
  const t = await born(MO, S.mo1, 'Components Transfer'), want = [`${N.b1} 10`, `${N.b2} 2`, `${N.can} 6`].sort().join(', '); c.eq('the components transfer holds', (await poll(() => detail(t), v => v && v.join(', ') === want, 60) || []).join(', '), want);
}, {limit: 300});
await T.step(4, async c => {
  await c.rec(MO, T.need('mo1'), {'State': 'Confirmed'}); S.at4 = now(); await sleep(4000); await ems.open(MO, S.mo1); await ems.press('Produce All'); const m = await told(ALL, S.at4, [S.mo1No]); c.has('the message', m, `${S.mo1No} was not produced: its product goes by lot, and its Finished Products Transfer names one for 0 of 6. Nothing was taken from stock.`);
  await sleep(6000); await c.rec(MO, S.mo1, {'State': 'Confirmed', 'MO Readiness': 'Ready'}); await onHand(c, {base: 20, can: 12, tin: 0}, 10);
}, {limit: 200});
await T.step(5, async c => {
  if (await state(MO, T.need('mo1'), 'State') !== 'Done') { const f = await born(MO, S.mo1, 'Finished Products Transfer'); if (!(await detail(f)).length) await addLot(c, f, N.tin, 6, N.p1); await sleep(6000); await ems.open(MO, S.mo1); await press(c, 'Produce All'); }
  await c.until(MO, S.mo1, {'State': 'Done', 'Quantity Producing': 6}, 150); await lotsAre(c, S.tinV, {[N.p1]: 6}); await lotsAre(c, S.baseV, {[N.b1]: 0, [N.b2]: 8}); await onHand(c, {can: 6}); await names(c, MO, S.mo1, 'Lots Made', [N.p1]); await names(c, MO, S.mo1, 'Lots Used', [N.b1, N.b2]); await ems.open(MO, S.mo1); await c.form({'Lots Made': [N.p1], 'Lots Used': [N.b1, N.b2]});
}, {limit: 330});

// ═══ part 2
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
S.names = S.names || {base: T.name('Paint Base'), can: T.name('Tin Can'), tin: T.name('Paint Tin'), bom: T.name('BOM-PAINT'), b1: T.name('BASE-01'), b2: T.name('BASE-02'), p1: T.name('PAINT-01'), p2: T.name('PAINT-02'), p3: T.name('PAINT-03'), parts1: T.name('paint parts 1'), parts2: T.name('paint parts 2'), order1: T.name('paint 1'), order2: T.name('paint 2')}; const N = S.names, goods = {base: S.baseV, can: S.canV, tin: S.tinV}, LOT = 'Lots & Serial Numbers', UB = 'Unbuild Orders', ALL = '6b200e7b7550ca82e61f3b4e';
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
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
// the manufacturing orders that a query field of a lot lists on its card
const listed = async (field, n) => { const r = await poll(() => ems.rows(field), v => v && v.length >= n, 30) || []; return [...new Set(r.map(x => (JSON.stringify(x).match(/WH\/MO\/\d+/) || [''])[0]))].filter(Boolean).sort().join(', '); };
await T.step(6, async c => {
  await order(c, 'mo2', N.tin, 4, N.order2, [[N.base, 8, 'L'], [N.can, 4]]); if (await state(MO, S.mo2, 'State') !== 'Done') { await c.until(MO, S.mo2, {'MO Readiness': 'Ready'}, 90); const f = await born(MO, S.mo2, 'Finished Products Transfer'); if (!(await detail(f)).length) await addLot(c, f, N.tin, 1, N.p2); await sleep(5000); c.saved('1 typed in Quantity Producing', await ems.edit(MO, S.mo2, {'Quantity Producing': 1}, MO)); await sleep(5000); await ems.open(MO, S.mo2); await press(c, 'Produce'); }
  await c.until(MO, S.mo2, {'State': 'Done', 'Quantity Producing': 1}, 150); S.mo3 = S.mo3 || ((await poll(() => api.find(MO, '', ['Reference'], {where: {'Backorder of': S.mo2}}), undefined, 120)) || [])[0]?._rowid; await c.until(MO, T.need('mo3'), {'Quantity To Produce': 3, 'State': /Confirmed|Done/, 'MO Readiness': 'Ready', 'Source': N.order2}, 120); S.mo3No = await state(MO, S.mo3, 'Reference');
  await ems.list(MO, 'Backorders'); c.ok('it stands in the view Backorders', ((await ems.listRows(S.mo3No)) || []).some(x => Object.values(x).includes(S.mo3No)));
  if (await state(MO, S.mo3, 'State') !== 'Done') { const f = await born(MO, S.mo3, 'Finished Products Transfer'); if (!(await detail(f)).length) await addLot(c, f, N.tin, 3, N.p3); await sleep(6000); await ems.open(MO, S.mo3); await press(c, 'Produce All'); } await c.until(MO, S.mo3, {'State': 'Done', 'Quantity Producing': 3}, 150);
  if (!S.unbuild) { await lotsAre(c, S.tinV, {[N.p1]: 6, [N.p2]: 1, [N.p3]: 3}); await lotsAre(c, S.baseV, {[N.b1]: 0, [N.b2]: 0}); await onHand(c, {can: 2}); } await names(c, MO, S.mo2, 'Lots Made', [N.p2]); await names(c, MO, S.mo3, 'Lots Made', [N.p3]); for (const k of ['mo2', 'mo3']) await names(c, MO, S[k], 'Lots Used', [N.b2]);
}, {limit: 480});
await T.step(7, async c => {
  const all = [S.mo1No, S.mo2No, S.mo3No].sort(); T.need('mo3No'); S.b2Id = S.b2Id || await lotId(N.b2, S.baseV); S.p1Id = S.p1Id || await lotId(N.p1, S.tinV); await ems.open(LOT, T.need('b2Id')); c.eq(`${N.b2} was used in`, await listed('Used In', 3), all.join(', '));
  for (const [k, lot] of [['mo1', N.p1], ['mo2', N.p2], ['mo3', N.p3]]) { await ems.open(MO, S[k]); c.eq(`${S[k + 'No']} made`, await ems.value('Lots Made'), lot); } await ems.open(LOT, T.need('p1Id')); c.eq(`${N.p1} was made in`, await listed('Made In', 1), S.mo1No); await ems.open(MO, S.mo1); await c.form({'Lots Used': [N.b1, N.b2]});
}, {limit: 200});

// ═══ part 3
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
S.names = S.names || {base: T.name('Paint Base'), can: T.name('Tin Can'), tin: T.name('Paint Tin'), bom: T.name('BOM-PAINT'), b1: T.name('BASE-01'), b2: T.name('BASE-02'), p1: T.name('PAINT-01'), p2: T.name('PAINT-02'), p3: T.name('PAINT-03'), parts1: T.name('paint parts 1'), parts2: T.name('paint parts 2'), order1: T.name('paint 1'), order2: T.name('paint 2')}; const N = S.names, goods = {base: S.baseV, can: S.canV, tin: S.tinV}, LOT = 'Lots & Serial Numbers', UB = 'Unbuild Orders', ALL = '6b200e7b7550ca82e61f3b4e';
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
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
// a new unbuild order: typed; `lot` '' leaves the lot out
const UNBUILD = '6b2a005de4b29d3f7d1f9b31', unbuild = async (c, key, v) => { if (!S[key]) { await ems.startNew(UB, UB); await ems.fill(v); await ems.idle(800, 6000); const r = await ems.submit(); c.saved(`unbuild order ${key}`, r); S[key] = r.rowId; if (!r.ok) await ems.cancelNew().catch(() => {}); } return T.need(key); };
const quiet = async (c, what) => { await lotsAre(c, S.tinV, {[N.p1]: 6, [N.p2]: 0, [N.p3]: 3}, 20); await lotsAre(c, S.baseV, {[N.b1]: 0, [N.b2]: 2}, 20); await onHand(c, {can: 3}, 20); c.saw(what); };
await T.step(8, async c => {
  if (!S.unbuild) { await ems.startNew(UB, UB); await ems.fill({'Manufacturing Order': T.need('mo2No')}); await poll(() => Till.chosen('Product'), v => v && v.includes(N.tin), 25); await ems.fill({'Quantity': 1}); c.eq('Product from the order', await Till.chosen('Product'), N.tin); const no = await ems.submit(); c.refused('saved without a lot', no, /lot|serial/i); await ems.fill({'Lot/Serial Number': N.p2}); const r = await ems.submit(); c.saved('unbuild order', r); S.unbuild = r.rowId; }
  if (await state(UB, T.need('unbuild')) !== 'Done') { await ems.open(UB, S.unbuild); await press(c, 'Unbuild'); } await c.until(UB, S.unbuild, {'Status': 'Done', 'Lot/Serial Number': N.p2, 'Quantity': 1}, 120); await lotsAre(c, S.tinV, {[N.p1]: 6, [N.p2]: 0, [N.p3]: 3}); await lotsAre(c, S.baseV, {[N.b1]: 0, [N.b2]: 2}); await onHand(c, {can: 3});
}, {limit: 330});
await T.step(9, async c => {
  const ta = now(); await unbuild(c, 'wrongA', {'Manufacturing Order': T.need('mo3No'), 'Quantity': 1, 'Lot/Serial Number': N.p2}); await sleep(3000); await ems.open(UB, S.wrongA); await ems.press('Unbuild'); c.has('a) the message', await told(UNBUILD, ta, ['Insufficient']), 'Insufficient Quantity To Unbuild'); await sleep(6000); await c.rec(UB, S.wrongA, {'Status': 'Draft'}); await quiet(c, 'a) nothing moved');
  const tb = now(); await unbuild(c, 'wrongB', {'Product': N.tin, 'Bill of Material': N.bom, 'Quantity': 1, 'Lot/Serial Number': N.p3}); await sleep(3000); await c.rec(UB, S.wrongB, {'Manufacturing Order': ''}); await ems.open(UB, S.wrongB); await ems.press('Unbuild'); c.has('b) the message', await told(UNBUILD, tb, ['specify a manufacturing order']), 'Please specify a manufacturing order. Components of this bill have lots or serial numbers'); await sleep(6000); await c.rec(UB, S.wrongB, {'Status': 'Draft'}); await quiet(c, 'b) nothing moved');
}, {limit: 330});
await T.step(10, async c => {
  await names(c, UB, T.need('unbuild'), 'Lots Used', [N.p2]); await names(c, UB, S.unbuild, 'Lots Made', [N.b2]); await ems.open(UB, S.unbuild); await c.form({'Lots Used': N.p2, 'Lots Made': N.b2, 'Status': 'Done'}); S.unbuildNo = await state(UB, S.unbuild, 'Reference'); S.p2Id = S.p2Id || await lotId(N.p2, S.tinV);
  await ems.open(LOT, T.need('p2Id')); const r = await poll(() => ems.rows('Unbuild Orders'), undefined, 30) || []; c.eq('unbuild orders of the lot', r.length, 1); c.has('its reference', JSON.stringify(r), S.unbuildNo); await quiet(c, 'stock of all lots read');
}, {limit: 200});
