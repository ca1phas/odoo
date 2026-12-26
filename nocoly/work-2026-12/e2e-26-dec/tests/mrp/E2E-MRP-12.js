// ═══ part 1
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
const B = T.from('E2E-MRP-01'); S.names = S.names || {top: T.name('Side Top'), leg: T.name('Side Leg'), screw: T.name('Small Screw'), tube: T.name('Glue Tube'), foot: T.name('Rubber Foot'), table: T.name('Side Table'), set: T.name('Side Set'), bom1: T.name('BOM-SIDE-1'), bom2: T.name('BOM-SIDE-2'), bomSet: T.name('BOM-SIDE-SET'), fix: T.name('Fix the legs'), parts: T.name('side parts'), s1: T.name('side 1'), s2: T.name('side 2'), s3: T.name('side 3'), s4: T.name('side 4'), s5: T.name('side 5'), s6: T.name('side 6')}; const N = S.names, goods = {top: S.topV, leg: S.legV, screw: S.screwV, tube: S.tubeV, foot: S.footV, table: S.tableV};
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
// a new order for side tables, left as a draft: o1, o2, …; the bill it took by itself
const draft = async (c, k, q) => { const key = 'o' + k; if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': N.table, 'Quantity To Produce': q, 'Source': N['s' + k]}); await ems.idle(1500, 8000); const r = await ems.submit(); c.saved(`order ${k}`, r); S[key] = r.rowId; } S[key + 'No'] = await state(MO, T.need(key), 'Reference'); };
const has = async (c, key, l, secs = 90) => c.lines(MO, T.need(key), 'Components', l.map(([p, q]) => ({'Product': p, 'To Consume': q})), {exact: true, secs});
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Done/}, 120); };
// is the order told that its bill has changed, on the screen too: the tick and the button
const outdated = async (c, key, yes, secs = 90) => { await c.until(MO, T.need(key), {'Outdated BoM': v => (v === 'on') === yes}, secs); await ems.open(MO, S[key]); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.eq(`Update BoM offered on ${key}`, b.includes('Update BoM'), yes); if (yes) c.eq(`Outdated BoM shown on ${key}`, await ems.visible('Outdated BoM'), true); };
const update = async (c, key) => { await sleep(6000); await ems.open(MO, T.need(key)); await press(c, 'Update BoM'); };
// [[product, demand, reserved], …] on the components transfer; cancelled operations are left out
const holds = async (c, id, l, secs = 90) => { const t = await born(MO, id, 'Components Transfer'); const good = v => v && l.every(([p, d, q]) => v.some(r => r.Product === p && num(r.Demand) === d && num(r.Quantity) === (q ?? d) && r.Status !== 'Cancelled')) && v.filter(r => r.Status !== 'Cancelled').length === l.length; const v = await poll(() => api.related(TR, t, 'Operations', ['Product', 'Demand', 'Quantity', 'Status']), good, secs) || []; c.ok(`the components transfer holds ${l.map(x => x[1]).join(', ')}`, good(v), v.map(r => [r.Product.replace(/^TEST 26DEC MRP /, ''), num(r.Demand), num(r.Quantity), r.Status].join('/')).join(', ')); return t; };
// a line of the bill: its number on the screen; take it out
const lineOf = async (id, name) => { await ems.open(BM, id); const rows = await poll(() => ems.rows('Components'), v => v && v.some(r => r.Component === name), 40) || []; return rows.findIndex(r => r.Component === name) + 1; };
const removeLine = async (id, name) => { for (let i = 0; ; i++) { const n = await lineOf(id, name); if (!n) return; await ems.idle(2000, 12000); try { await ems.deleteRow('Components', n); return; } catch (e) { if (i === 2) throw e; log('deleted again:', String(e.message || e).slice(0, 80)); } } };
const onBill = async id => (await api.related(BM, id, 'Components', ['Component', 'Quantity']));
await T.step(1, async c => {
  for (const [k, v] of [['top', {'Cost': 30, 'Purchase': 'on'}], ['leg', {'Cost': 6, 'Purchase': 'on'}], ['screw', {'Cost': 0.05, 'Purchase': 'on'}], ['tube', {'Cost': 1.5, 'Purchase': 'on'}], ['foot', {'Cost': 0.2, 'Purchase': 'on'}], ['table', {'Sales Price': 120}]]) { await product(c, k, v); if (v.Cost) await c.until('Product Variants', S[k + 'V'], {'Cost': v.Cost}, 60); }
}, {limit: 540});
await T.step(2, async c => {
  await bill(c, 'bom1', N.table, N.bom1, [[N.top, 1], [N.leg, 3], [N.screw, 12], [N.tube, 1]], [{'Operation': N.fix, 'Work Center': G.assembly, 'Manual Duration': 10}], {'Sequence': 1}); await receive(c, 'receipt', N.parts, [[N.top, 5], [N.leg, 20], [N.screw, 100], [N.tube, 5]]); await onHand(c, {top: 5, leg: 20, screw: 100, tube: 5});
}, {limit: 400});
await T.step(3, async c => {
  await draft(c, 1, 2); await has(c, 'o1', [[N.top, 2], [N.leg, 6], [N.screw, 24], [N.tube, 2]]); await confirm(c, 'o1'); await c.until(MO, S.o1, {'State': 'Confirmed', 'MO Readiness': 'Ready', 'Bill of Material': new RegExp(N.bom1)}, 120);
  await draft(c, 2, 1); const l = [[N.top, 1], [N.leg, 3], [N.screw, 12], [N.tube, 1]]; if ((await api.related(MO, S.o2, 'Components', ['Product'])).every(r => r.Product !== N.foot)) { await has(c, 'o2', l); await sleep(3000); await ems.open(MO, S.o2); c.saved('rubber feet', await ems.addRow('Components', {'Product': N.foot, 'To Consume': 3})); } await has(c, 'o2', [...l, [N.foot, 3]]); await c.rec(MO, S.o2, {'State': 'Draft'}); for (const k of ['o1', 'o2']) await outdated(c, k, false, 10);
}, {limit: 420});
await T.step(4, async c => {
  const b = (await onBill(T.need('bom1'))).find(r => r.Component === N.screw); if (num(b.Quantity) === 12) c.saved('16 screws on the bill', await ems.editRow('Components', await lineOf(S.bom1, N.screw), {'Quantity': 16})); await c.until('BoM Lines', b._rowid, {'Quantity': 16}, 30); for (const k of ['o1', 'o2']) await outdated(c, k, true); await has(c, 'o1', [[N.top, 2], [N.leg, 6], [N.screw, 24], [N.tube, 2]], 5);
  await draft(c, 3, 1); await has(c, 'o3', [[N.top, 1], [N.leg, 3], [N.screw, 16], [N.tube, 1]]); await sleep(10000); await outdated(c, 'o3', false, 10);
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
const B = T.from('E2E-MRP-01'); S.names = S.names || {top: T.name('Side Top'), leg: T.name('Side Leg'), screw: T.name('Small Screw'), tube: T.name('Glue Tube'), foot: T.name('Rubber Foot'), table: T.name('Side Table'), set: T.name('Side Set'), bom1: T.name('BOM-SIDE-1'), bom2: T.name('BOM-SIDE-2'), bomSet: T.name('BOM-SIDE-SET'), fix: T.name('Fix the legs'), parts: T.name('side parts'), s1: T.name('side 1'), s2: T.name('side 2'), s3: T.name('side 3'), s4: T.name('side 4'), s5: T.name('side 5'), s6: T.name('side 6')}; const N = S.names, goods = {top: S.topV, leg: S.legV, screw: S.screwV, tube: S.tubeV, foot: S.footV, table: S.tableV};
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
// a new order for side tables, left as a draft: o1, o2, …; the bill it took by itself
const draft = async (c, k, q) => { const key = 'o' + k; if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': N.table, 'Quantity To Produce': q, 'Source': N['s' + k]}); await ems.idle(1500, 8000); const r = await ems.submit(); c.saved(`order ${k}`, r); S[key] = r.rowId; } S[key + 'No'] = await state(MO, T.need(key), 'Reference'); };
const has = async (c, key, l, secs = 90) => c.lines(MO, T.need(key), 'Components', l.map(([p, q]) => ({'Product': p, 'To Consume': q})), {exact: true, secs});
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Done/}, 120); };
// is the order told that its bill has changed, on the screen too: the tick and the button
const outdated = async (c, key, yes, secs = 90) => { await c.until(MO, T.need(key), {'Outdated BoM': v => (v === 'on') === yes}, secs); await ems.open(MO, S[key]); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.eq(`Update BoM offered on ${key}`, b.includes('Update BoM'), yes); if (yes) c.eq(`Outdated BoM shown on ${key}`, await ems.visible('Outdated BoM'), true); };
const update = async (c, key) => { await sleep(6000); await ems.open(MO, T.need(key)); await press(c, 'Update BoM'); };
// [[product, demand, reserved], …] on the components transfer; cancelled operations are left out
const holds = async (c, id, l, secs = 90) => { const t = await born(MO, id, 'Components Transfer'); const good = v => v && l.every(([p, d, q]) => v.some(r => r.Product === p && num(r.Demand) === d && num(r.Quantity) === (q ?? d) && r.Status !== 'Cancelled')) && v.filter(r => r.Status !== 'Cancelled').length === l.length; const v = await poll(() => api.related(TR, t, 'Operations', ['Product', 'Demand', 'Quantity', 'Status']), good, secs) || []; c.ok(`the components transfer holds ${l.map(x => x[1]).join(', ')}`, good(v), v.map(r => [r.Product.replace(/^TEST 26DEC MRP /, ''), num(r.Demand), num(r.Quantity), r.Status].join('/')).join(', ')); return t; };
// a line of the bill: its number on the screen; take it out
const lineOf = async (id, name) => { await ems.open(BM, id); const rows = await poll(() => ems.rows('Components'), v => v && v.some(r => r.Component === name), 40) || []; return rows.findIndex(r => r.Component === name) + 1; };
const removeLine = async (id, name) => { for (let i = 0; ; i++) { const n = await lineOf(id, name); if (!n) return; await ems.idle(2000, 12000); try { await ems.deleteRow('Components', n); return; } catch (e) { if (i === 2) throw e; log('deleted again:', String(e.message || e).slice(0, 80)); } } };
const onBill = async id => (await api.related(BM, id, 'Components', ['Component', 'Quantity']));
await T.step(5, async c => {
  if (await state(MO, T.need('o1'), 'Outdated BoM') === 'on') await update(c, 'o1'); await has(c, 'o1', [[N.top, 2], [N.leg, 6], [N.screw, 32], [N.tube, 2]]); await holds(c, S.o1, [[N.top, 2], [N.leg, 6], [N.screw, 32], [N.tube, 2]]); await outdated(c, 'o1', false); await c.rec(MO, S.o1, {'State': 'Confirmed', 'MO Readiness': 'Ready'});
}, {limit: 240});
await T.step(6, async c => {
  if ((await onBill(T.need('bom1'))).some(r => r.Component === N.tube)) { await removeLine(S.bom1, N.tube); await outdated(c, 'o1', true); } if (await state(MO, S.o1, 'Outdated BoM') === 'on') await update(c, 'o1'); await has(c, 'o1', [[N.top, 2], [N.leg, 6], [N.screw, 32]]); await holds(c, S.o1, [[N.top, 2], [N.leg, 6], [N.screw, 32]]); await onHand(c, {tube: 5}, 60, 'free'); await onHand(c, {tube: 0}, 30, 'held');
  if (await state(MO, S.o2, 'Outdated BoM') === 'on') await update(c, 'o2'); await has(c, 'o2', [[N.top, 1], [N.leg, 3], [N.screw, 16], [N.foot, 3]]); await outdated(c, 'o2', false); await c.rec(MO, S.o2, {'State': 'Draft'});
}, {limit: 400});
await T.step(7, async c => {
  await bill(c, 'bom2', N.table, N.bom2, [[N.top, 1], [N.leg, 4]], [], {'Sequence': 2}); const first = !S.o4; await draft(c, 4, 1); if (first) { await c.until(MO, S.o4, {'Bill of Material': new RegExp(N.bom1)}, 60); await has(c, 'o4', [[N.top, 1], [N.leg, 3], [N.screw, 16]]); await sleep(3000); c.saved('the other bill', await ems.edit(MO, S.o4, {'Bill of Material': N.bom2}, MO)); }
  await c.until(MO, S.o4, {'Bill of Material': new RegExp(N.bom2)}, 60); await has(c, 'o4', [[N.top, 1], [N.leg, 4]]);
}, {limit: 330});
await T.step(8, async c => {
  if (!S.o5) { c.saved('Sequence 0', await ems.edit(BM, T.need('bom2'), {'Sequence': 0}, BM)); await c.until(BM, S.bom2, {'Sequence': 0}, 30); } await draft(c, 5, 1); await c.until(MO, S.o5, {'Bill of Material': new RegExp(N.bom2)}, 60); await has(c, 'o5', [[N.top, 1], [N.leg, 4]]);
  if (await state(BM, S.bom2, 'Active') === 'on') c.saved('Active off', await ems.edit(BM, S.bom2, {'Active': 'off'}, BM)); await sleep(12000); await c.rec(BM, S.bom2, {'Active': 'off'}); for (const [view, n] of [['Archived', 1], [BM, 0]]) { await ems.list(BM, view); const r = await ems.listRows(N.bom2); c.eq(`in the view ${view}`, (Array.isArray(r) ? r : []).filter(x => Object.values(x).some(v => String(v).includes(N.bom2))).length, n); }
  await draft(c, 6, 1); await c.until(MO, S.o6, {'Bill of Material': new RegExp(N.bom1)}, 60); await has(c, 'o6', [[N.top, 1], [N.leg, 3], [N.screw, 16]]); await confirm(c, 'o4'); await c.until(MO, S.o4, {'State': 'Confirmed', 'MO Readiness': 'Ready', 'Bill of Material': new RegExp(N.bom2)}, 90); await has(c, 'o4', [[N.top, 1], [N.leg, 4]], 5);
}, {limit: 540});

// ═══ part 3
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
const B = T.from('E2E-MRP-01'); S.names = S.names || {top: T.name('Side Top'), leg: T.name('Side Leg'), screw: T.name('Small Screw'), tube: T.name('Glue Tube'), foot: T.name('Rubber Foot'), table: T.name('Side Table'), set: T.name('Side Set'), bom1: T.name('BOM-SIDE-1'), bom2: T.name('BOM-SIDE-2'), bomSet: T.name('BOM-SIDE-SET'), fix: T.name('Fix the legs'), parts: T.name('side parts'), s1: T.name('side 1'), s2: T.name('side 2'), s3: T.name('side 3'), s4: T.name('side 4'), s5: T.name('side 5'), s6: T.name('side 6')}; const N = S.names, goods = {top: S.topV, leg: S.legV, screw: S.screwV, tube: S.tubeV, foot: S.footV, table: S.tableV};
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
// a new order for side tables, left as a draft: o1, o2, …; the bill it took by itself
const draft = async (c, k, q) => { const key = 'o' + k; if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': N.table, 'Quantity To Produce': q, 'Source': N['s' + k]}); await ems.idle(1500, 8000); const r = await ems.submit(); c.saved(`order ${k}`, r); S[key] = r.rowId; } S[key + 'No'] = await state(MO, T.need(key), 'Reference'); };
const has = async (c, key, l, secs = 90) => c.lines(MO, T.need(key), 'Components', l.map(([p, q]) => ({'Product': p, 'To Consume': q})), {exact: true, secs});
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Done/}, 120); };
// is the order told that its bill has changed, on the screen too: the tick and the button
const outdated = async (c, key, yes, secs = 90) => { await c.until(MO, T.need(key), {'Outdated BoM': v => (v === 'on') === yes}, secs); await ems.open(MO, S[key]); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.eq(`Update BoM offered on ${key}`, b.includes('Update BoM'), yes); if (yes) c.eq(`Outdated BoM shown on ${key}`, await ems.visible('Outdated BoM'), true); };
const update = async (c, key) => { await sleep(6000); await ems.open(MO, T.need(key)); await press(c, 'Update BoM'); };
// [[product, demand, reserved], …] on the components transfer; cancelled operations are left out
const holds = async (c, id, l, secs = 90) => { const t = await born(MO, id, 'Components Transfer'); const good = v => v && l.every(([p, d, q]) => v.some(r => r.Product === p && num(r.Demand) === d && num(r.Quantity) === (q ?? d) && r.Status !== 'Cancelled')) && v.filter(r => r.Status !== 'Cancelled').length === l.length; const v = await poll(() => api.related(TR, t, 'Operations', ['Product', 'Demand', 'Quantity', 'Status']), good, secs) || []; c.ok(`the components transfer holds ${l.map(x => x[1]).join(', ')}`, good(v), v.map(r => [r.Product.replace(/^TEST 26DEC MRP /, ''), num(r.Demand), num(r.Quantity), r.Status].join('/')).join(', ')); return t; };
// a line of the bill: its number on the screen; take it out
const lineOf = async (id, name) => { await ems.open(BM, id); const rows = await poll(() => ems.rows('Components'), v => v && v.some(r => r.Component === name), 40) || []; return rows.findIndex(r => r.Component === name) + 1; };
const removeLine = async (id, name) => { for (let i = 0; ; i++) { const n = await lineOf(id, name); if (!n) return; await ems.idle(2000, 12000); try { await ems.deleteRow('Components', n); return; } catch (e) { if (i === 2) throw e; log('deleted again:', String(e.message || e).slice(0, 80)); } } };
const onBill = async id => (await api.related(BM, id, 'Components', ['Component', 'Quantity']));
await T.step(9, async c => {
  S.fixId = S.fixId || (await api.related(BM, T.need('bom1'), 'Operations', ['Operation'])).find(r => r.Operation === N.fix)?._rowid; if (await state('Operations', T.need('fixId'), 'Active') === 'on') c.saved('the operation is switched off', await ems.edit('Operations', S.fixId, {'Active': 'off'}, 'Operations')); await c.until('Operations', S.fixId, {'Active': 'off'}, 30);
  await confirm(c, 'o6'); await sleep(25000); await c.rec(MO, S.o6, {'State': 'Confirmed'}); c.eq('work orders of order 6', (await api.related(MO, S.o6, 'Work Orders', [])).length, 0); await c.lines(MO, T.need('o1'), 'Work Orders', [{'Work Order': N.fix, 'Expected Duration': 30, 'Work Center': G.assembly}], {exact: true, secs: 20});
}, {limit: 260});
await T.step(10, async c => {
  await product(c, 'set', {}); await bill(c, 'bomSet', N.set, N.bomSet, [[N.table, 2]]); if (!S.circled) {
    if (await state(BM, S.bomSet, 'Active') === 'on') c.saved('Active off', await ems.edit(BM, S.bomSet, {'Active': 'off'}, BM)); await c.until(BM, S.bomSet, {'Active': 'off'}, 30); if (!(await onBill(T.need('bom1'))).some(r => r.Component === N.set)) { await ems.open(BM, S.bom1); c.saved('the set on the bill of the table', await ems.addRow('Components', {'Component': N.set, 'Quantity': 1})); } await sleep(8000);
    S.at10 = now(); c.saved('Active on again', await ems.edit(BM, S.bomSet, {'Active': 'on'}, 'Archived')); await c.until(BM, S.bomSet, {'Active': 'off'}, 90); const m = await told('6b2e511bfde3866cd8e9113b', S.at10, [N.bomSet], 60); c.has('the message', m, 'was switched off, because the bills go round in a circle'); c.has('it names the bill of the set', m, N.bomSet); c.has('it names the bill of the table', m, N.bom1); c.saw(m.slice(-330)); S.circled = 1; }
  await removeLine(S.bom1, N.set); await c.lines(BM, S.bom1, 'Components', [{'Component': N.top}, {'Component': N.leg}, {'Component': N.screw}], {exact: true, secs: 30}); await c.rec(BM, S.bomSet, {'Active': 'off'});
}, {limit: 480});
await T.step(11, async c => {
  if (await state(MO, T.need('o1'), 'State') !== 'Done') { await sleep(6000); await ems.open(MO, S.o1); await press(c, 'Produce All'); } await c.until(MO, S.o1, {'State': 'Done', 'Quantity Producing': 2}, 150); await onHand(c, {table: 2, top: 3, leg: 14, screw: 68, tube: 5});
  for (const k of ['o2', 'o3', 'o4', 'o5', 'o6']) { if (await state(MO, T.need(k), 'State') !== 'Cancelled') { await sleep(6000); await ems.open(MO, S[k]); await press(c, 'Cancel'); } await c.until(MO, S[k], {'State': 'Cancelled'}, 90); } await onHand(c, {top: 0, leg: 0, screw: 0, tube: 0, table: 0}, 90, 'held');
}, {limit: 540});
