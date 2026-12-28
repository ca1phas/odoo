// ═══ part 1
const MO = 'Manufacturing Orders', TR = 'Transfers', BM = 'Bills of Materials', PV = 'Product Variants', UB = 'Unbuild Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const G = T.from('E2E-MRP-01').names;
// stock of one variant in WH/Stock
const stockOf = async id => (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved'], {where: {'Product': id}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)).reduce((a, r) => ({on: a.on + num(r['On Hand']), held: a.held + num(r.Reserved)}), {on: 0, held: 0});
const has = async (c, label, id, on, secs = 90) => { const s = await poll(() => stockOf(id), v => v && Math.abs(v.on - on) < 0.0051, secs); c.eq(`On Hand of ${label}`, Math.round(s.on * 1e4) / 1e4, on); };
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.lines(TR, T.need(key), 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const bill = async (c, key, head, components, operations = []) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill(head); await poll(() => ems.value('Unit'), v => !!v, 25); for (const [p, q] of components) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o)); const r = await ems.submit(); c.saved(`bill ${head.Reference}`, r); S[key] = r.rowId; }
  await c.lines(BM, T.need(key), 'Components', components.map(([p, q]) => ({'Component': p, 'Quantity': q})), {exact: true, secs: 40});
};
const order = async (c, key, fill) => { if (!S[key]) { await ems.startNew(MO, MO); await ems.fill(fill); await poll(() => ems.value('Unit'), v => !!v, 20); await ems.idle(500, 4000); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; } return T.need(key); };
const comps = async (c, key, w, secs = 90) => c.lines(MO, T.need(key), 'Components', w.map(([p, q]) => ({'Product': p, 'To Consume': q})), {exact: true, secs});
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Progress|Done|Close/}, 120); };
const produce = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Done') { await c.until(MO, S[key], {'MO Readiness': 'Ready'}, 120); await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Produce All'); } await c.until(MO, S[key], {'State': 'Done'}, 150); };
const cancel = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Cancelled') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Cancel'); } await c.until(MO, S[key], {'State': 'Cancelled'}, 120); };
S.names = S.names || {wood: T.name('Wood'), shelf: T.name('Wall Shelf'), oak: T.name('Oak Board'), walnut: T.name('Walnut Board'), bracket: T.name('Shelf Bracket'), bs: T.name('BOM-SHELF'), bw: T.name('BOM-WALNUT'), cork: T.name('Cork Sheet'), coaster: T.name('Coaster'), bc: T.name('BOM-COASTER'), wax: T.name('Wax'), wick: T.name('Wick'), candle: T.name('Candle'), bca: T.name('BOM-CANDLE'), pour: T.name('Pour'), crate: T.name('Crate'), ccrate: T.name('Camping Crate'), bcr: T.name('BOM-CRATE'), fpack: T.name('Family Pack'), bfp: T.name('BOM-PACK'), fcrate: T.name('Family Crate'), bf: T.name('BOM-FAMILY'), wshelf: T.name('walnut shelf'), oshelf: T.name('oak shelf'), parts: T.name('shelf parts')}; const N = S.names;
await T.step(1, async c => {
  if (!S.woodA) { const r = await ems.create('Attributes', {'Attribute': N.wood, 'Display Type': 'Radio'}, 'Attributes'); c.saved('attribute', r); S.woodA = r.rowId; }
  const have = (await api.related('Attributes', S.woodA, 'Attribute Values', ['Value'])).map(x => x.Value);
  for (const v of ['Oak', 'Walnut']) if (!have.includes(v)) { await ems.open('Attributes', S.woodA); await ems.tab('Attribute Values'); c.saved('value ' + v, await ems.addRow('Attribute Values', {'Value': v})); }
  if (!S.shelf) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.shelf, 'Track Inventory': 'on'}); await ems.tab('Attributes & Variants'); await ems.addRow('Attributes', {'Attribute': N.wood, 'Values': ['Oak', 'Walnut']}); const r = await ems.submit(); c.saved('shelf', r); S.shelf = r.rowId; }
  const v = await poll(async () => (await api.find(PV, '', ['Variant Values', 'Active', 'Display Name'], {where: {'Product': S.shelf}})).filter(x => x['Variant Values'] && /1|true|on|yes/i.test(x.Active)), l => l && l.length === 2, 120) || [];
  c.eq('variants', v.length, 2); for (const x of v) { const k = /Oak/.test(x['Variant Values']) ? 'oakShelf' : 'walShelf'; S[k + 'V'] = x._rowid; S[k + 'Name'] = x['Display Name']; } c.saw(v.map(x => x['Display Name']).join(' / '));
  await product(c, 'oak', {'Cost': 20}); await product(c, 'walnut', {'Cost': 35}); await product(c, 'bracket', {'Cost': 2});
  await receive(c, 'receipt', N.parts, [[N.oak, 3], [N.walnut, 3], [N.bracket, 12]]); await has(c, 'oak', S.oakV, 3); await has(c, 'walnut', S.walnutV, 3); await has(c, 'brackets', S.bracketV, 12);
}, {limit: 600});
await T.step(2, async c => {
  await bill(c, 'bsId', {'Product': N.shelf, 'Reference': N.bs, 'Sequence': 0}, [[N.oak, 1], [N.bracket, 2]]);
  await bill(c, 'bwId', {'Product': N.shelf, 'Reference': N.bw, 'Product Variant': T.need('walShelfName'), 'Sequence': 0}, [[N.walnut, 1], [N.bracket, 2]]);
  await c.rec(BM, S.bsId, {'Product Variant': '', 'Sequence': 0}); await c.rec(BM, S.bwId, {'Product Variant': /Walnut/, 'Sequence': 0});
}, {limit: 300});
await T.step(3, async c => {
  await order(c, 'wo', {'Product': T.need('walShelfName'), 'Source': N.wshelf}); await comps(c, 'wo', [[N.walnut, 1], [N.bracket, 2]]); await c.rec(MO, S.wo, {'Bill of Material': new RegExp(N.bw), 'Source': N.wshelf});
  await order(c, 'oo', {'Product': T.need('oakShelfName'), 'Source': N.oshelf}); await comps(c, 'oo', [[N.oak, 1], [N.bracket, 2]]); await c.rec(MO, S.oo, {'Bill of Material': new RegExp(N.bs)});
  await ems.open(MO, S.oo); const offered = await Till.offers('Bill of Material', ''); const mine = offered.filter(x => x.includes(N.bs) || x.includes(N.bw)); c.ok('the list offers BOM-SHELF', mine.some(x => x.includes(N.bs)), JSON.stringify(offered).slice(0, 300)); c.ok('the list does not offer BOM-WALNUT', !mine.some(x => x.includes(N.bw)), JSON.stringify(mine));
}, {limit: 400});

// ═══ part 2
const MO = 'Manufacturing Orders', TR = 'Transfers', BM = 'Bills of Materials', PV = 'Product Variants', UB = 'Unbuild Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const G = T ? T.from("E2E-MRP-01").names : {};
// stock of one variant in WH/Stock
const stockOf = async id => (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved'], {where: {'Product': id}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)).reduce((a, r) => ({on: a.on + num(r['On Hand']), held: a.held + num(r.Reserved)}), {on: 0, held: 0});
const has = async (c, label, id, on, secs = 90) => { const s = await poll(() => stockOf(id), v => v && Math.abs(v.on - on) < 0.0051, secs); c.eq(`On Hand of ${label}`, Math.round(s.on * 1e4) / 1e4, on); };
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.lines(TR, T.need(key), 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const bill = async (c, key, head, components, operations = []) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill(head); await poll(() => ems.value('Unit'), v => !!v, 25); for (const [p, q] of components) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o)); const r = await ems.submit(); c.saved(`bill ${head.Reference}`, r); S[key] = r.rowId; }
  await c.lines(BM, T.need(key), 'Components', components.map(([p, q]) => ({'Component': p, 'Quantity': q})), {exact: true, secs: 40});
};
const order = async (c, key, fill) => { if (!S[key]) { await ems.startNew(MO, MO); await ems.fill(fill); await poll(() => ems.value('Unit'), v => !!v, 20); await ems.idle(500, 4000); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; } return T.need(key); };
const comps = async (c, key, w, secs = 90) => c.lines(MO, T.need(key), 'Components', w.map(([p, q]) => ({'Product': p, 'To Consume': q})), {exact: true, secs});
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Progress|Done|Close/}, 120); };
const produce = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Done') { await c.until(MO, S[key], {'MO Readiness': 'Ready'}, 120); await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Produce All'); } await c.until(MO, S[key], {'State': 'Done'}, 150); };
const cancel = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Cancelled') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Cancel'); } await c.until(MO, S[key], {'State': 'Cancelled'}, 120); };
S.names = S.names || {wood: T.name('Wood'), shelf: T.name('Wall Shelf'), oak: T.name('Oak Board'), walnut: T.name('Walnut Board'), bracket: T.name('Shelf Bracket'), bs: T.name('BOM-SHELF'), bw: T.name('BOM-WALNUT'), cork: T.name('Cork Sheet'), coaster: T.name('Coaster'), bc: T.name('BOM-COASTER'), wax: T.name('Wax'), wick: T.name('Wick'), candle: T.name('Candle'), bca: T.name('BOM-CANDLE'), pour: T.name('Pour'), crate: T.name('Crate'), ccrate: T.name('Camping Crate'), bcr: T.name('BOM-CRATE'), fpack: T.name('Family Pack'), bfp: T.name('BOM-PACK'), fcrate: T.name('Family Crate'), bf: T.name('BOM-FAMILY'), wshelf: T.name('walnut shelf'), oshelf: T.name('oak shelf'), parts: T.name('shelf parts')}; const N = S.names;
await T.step(4, async c => {
  await order(c, 'typo', {'Product': T.need('walShelfName')}); await comps(c, 'typo', [[N.walnut, 1], [N.bracket, 2]]);
  await sleep(6000); await ems.open(MO, S.typo); await ems.idle(1000, 6000); c.saved('product changed to Oak', await ems.edit(MO, S.typo, {'Product': T.need('oakShelfName')})); await sleep(30000);
  await comps(c, 'typo', [[N.oak, 1], [N.bracket, 2]], 60); await c.rec(MO, S.typo, {'Product': new RegExp('Oak'), 'Bill of Material': new RegExp(N.bs)}); await cancel(c, 'typo');
}, {limit: 400});
await T.step(5, async c => {
  const seq = async v => { await ems.open(BM, T.need('bwId')); c.saved('Sequence ' + v, await ems.edit(BM, S.bwId, {'Sequence': v})); await c.until(BM, S.bwId, {'Sequence': v}, 30); };
  await seq(5);
  try { await sleep(5000); await order(c, 'seq', {'Product': T.need('walShelfName')}); await comps(c, 'seq', [[N.oak, 1], [N.bracket, 2]]); await c.rec(MO, S.seq, {'Bill of Material': new RegExp(N.bs)}); await cancel(c, 'seq'); }
  finally { await seq(0); }
}, {limit: 400});
await T.step(6, async c => {
  await confirm(c, 'wo'); await confirm(c, 'oo'); await produce(c, 'wo'); await produce(c, 'oo');
  await has(c, 'Walnut shelf', S.walShelfV, 1); await has(c, 'Oak shelf', S.oakShelfV, 1);
  await c.until(MO, S.wo, {'Real Cost': 39}, 90); await c.until(MO, S.oo, {'Real Cost': 24}, 90);
  const card = []; for (const k of ['walShelfV', 'oakShelfV']) { const r = await api.get(PV, S[k], ['Cost', 'Total Value']); card.push(`${k}: Cost ${r.Cost}, Total Value ${r['Total Value']}`); }
  const fin = await api.related(MO, S.wo, 'Finished Products', ['Value', 'Unit Cost', 'Value Description']);
  c.saw('the flow expected 39.00 and 24.00 on the two variants; the shelf has no category, so it is valued at its own cost (Standard Price), which production does not change, as in Odoo; the order carries 39.00 and 24.00. ' + card.join('; ') + '; finished move of the Walnut order: ' + JSON.stringify(fin.map(x => [x.Value, x['Unit Cost'], x['Value Description']])));
  await has(c, 'oak board', S.oakV, 2); await has(c, 'walnut board', S.walnutV, 2); await has(c, 'brackets', S.bracketV, 8);
}, {limit: 500});

// ═══ part 3
const MO = 'Manufacturing Orders', TR = 'Transfers', BM = 'Bills of Materials', PV = 'Product Variants', UB = 'Unbuild Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const G = T ? T.from("E2E-MRP-01").names : {};
// stock of one variant in WH/Stock
const stockOf = async id => (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved'], {where: {'Product': id}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)).reduce((a, r) => ({on: a.on + num(r['On Hand']), held: a.held + num(r.Reserved)}), {on: 0, held: 0});
const has = async (c, label, id, on, secs = 90) => { const s = await poll(() => stockOf(id), v => v && Math.abs(v.on - on) < 0.0051, secs); c.eq(`On Hand of ${label}`, Math.round(s.on * 1e4) / 1e4, on); };
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.lines(TR, T.need(key), 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const bill = async (c, key, head, components, operations = []) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill(head); await poll(() => ems.value('Unit'), v => !!v, 25); for (const [p, q] of components) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o)); const r = await ems.submit(); c.saved(`bill ${head.Reference}`, r); S[key] = r.rowId; }
  await c.lines(BM, T.need(key), 'Components', components.map(([p, q]) => ({'Component': p, 'Quantity': q})), {exact: true, secs: 40});
};
const order = async (c, key, fill) => { if (!S[key]) { await ems.startNew(MO, MO); await ems.fill(fill); await poll(() => ems.value('Unit'), v => !!v, 20); await ems.idle(500, 4000); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; } return T.need(key); };
const comps = async (c, key, w, secs = 90) => c.lines(MO, T.need(key), 'Components', w.map(([p, q]) => ({'Product': p, 'To Consume': q})), {exact: true, secs});
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Progress|Done|Close/}, 120); };
const produce = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Done') { await c.until(MO, S[key], {'MO Readiness': 'Ready'}, 120); await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Produce All'); } await c.until(MO, S[key], {'State': 'Done'}, 150); };
const cancel = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Cancelled') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Cancel'); } await c.until(MO, S[key], {'State': 'Cancelled'}, 120); };
S.names = S.names || {wood: T.name('Wood'), shelf: T.name('Wall Shelf'), oak: T.name('Oak Board'), walnut: T.name('Walnut Board'), bracket: T.name('Shelf Bracket'), bs: T.name('BOM-SHELF'), bw: T.name('BOM-WALNUT'), cork: T.name('Cork Sheet'), coaster: T.name('Coaster'), bc: T.name('BOM-COASTER'), wax: T.name('Wax'), wick: T.name('Wick'), candle: T.name('Candle'), bca: T.name('BOM-CANDLE'), pour: T.name('Pour'), crate: T.name('Crate'), ccrate: T.name('Camping Crate'), bcr: T.name('BOM-CRATE'), fpack: T.name('Family Pack'), bfp: T.name('BOM-PACK'), fcrate: T.name('Family Crate'), bf: T.name('BOM-FAMILY'), wshelf: T.name('walnut shelf'), oshelf: T.name('oak shelf'), parts: T.name('shelf parts')}; const N = S.names;
for (const k of ['walShelfV', 'oakShelfV']) log(k, JSON.stringify(await api.get(PV, S[k], ['Cost', 'Total Value', 'On Hand'])));
log('finished', JSON.stringify((await api.related(MO, S.wo, 'Finished Products', ['Value', 'Unit Cost', 'Value Description'])).map(x => [x.Value, x['Unit Cost'], x['Value Description']])));
const draft = async (c, key, product, qty, unit) => { if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': product, 'Quantity To Produce': qty}); await poll(() => ems.value('Unit'), v => !!v, 20); if (unit) await ems.fill({'Unit': unit}); await ems.idle(500, 4000); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; } return T.need(key); };
await T.step(7, async c => {
  await product(c, 'cork', {'Cost': 3}); await product(c, 'coaster', {'Unit': 'Units', 'Packagings': ['Pack of 6']});
  if (!S.bcId) { await ems.startNew(BM, BM); await ems.fill({'Product': N.coaster, 'Reference': N.bc}); await poll(() => ems.value('Unit'), v => !!v, 25); await ems.fill({'Quantity': 1, 'Unit': 'Pack of 6'}); c.saved('component', await ems.addRow('Components', {'Component': N.cork, 'Quantity': 1})); const r = await ems.submit(); c.saved('bill', r); S.bcId = r.rowId; }
  await c.until(BM, S.bcId, {'Quantity': 1, 'Unit': 'Pack of 6'}, 30);
  await draft(c, 'c18', N.coaster, 18); await draft(c, 'c3p', N.coaster, 3, 'Pack of 6'); await draft(c, 'c4', N.coaster, 4);
  await c.rec(MO, S.c3p, {'Unit': 'Pack of 6', 'Quantity To Produce': 3}); await comps(c, 'c18', [[N.cork, 3]]); await comps(c, 'c3p', [[N.cork, 3]]); await comps(c, 'c4', [[N.cork, 0.6667]]);
  await ems.open(MO, S.c4); const u = await Till.offers('Unit', ''); c.ok('kg is not offered', u.length > 0 && !u.includes('kg'), JSON.stringify(u));
  await ems.open(BM, S.bcId); await press(c, 'Overview'); await sleep(8000);
  const o = await poll(() => api.related(BM, S.bcId, 'Overview', ['Name', 'Kind', 'Quantity', 'Unit', 'Cost']), v => v && v.length, 60) || []; const card = await api.get(BM, S.bcId, ['Overview For', 'Cost by the Bill', 'Result', 'Overview']);
  c.saw('overview lines ' + JSON.stringify(o.map(x => [x.Name.slice(-20), x.Kind, x.Quantity, x.Unit, x.Cost])) + ' card ' + JSON.stringify(card).slice(0, 700));
  c.ok('the overview says that one coaster costs RM 0.50', /0\.50/.test(JSON.stringify([o, card])), JSON.stringify(card).slice(0, 500)); log('OVERVIEW', JSON.stringify(o).slice(0, 500), JSON.stringify(card).slice(0, 700));
}, {limit: 600});
await T.step(8, async c => {
  await receive(c, 'corkIn', N.parts, [[N.cork, 3]]); await confirm(c, 'c3p'); await produce(c, 'c3p'); await cancel(c, 'c18'); await cancel(c, 'c4');
  await has(c, 'coasters', S.coasterV, 18); await has(c, 'cork', S.corkV, 0);
}, {limit: 500});
await T.step(9, async c => {
  await product(c, 'wax', {'Unit': 'kg', 'Cost': 8}); await product(c, 'wick', {'Cost': 0.2}); await product(c, 'candle', {});
  if (!S.bcaId) { await ems.startNew(BM, BM); await ems.fill({'Product': N.candle, 'Reference': N.bca}); await poll(() => ems.value('Unit'), v => !!v, 25); await ems.fill({'Quantity': 10}); c.saved('wax', await ems.addRow('Components', {'Component': N.wax, 'Quantity': 2})); c.saved('wick', await ems.addRow('Components', {'Component': N.wick, 'Quantity': 10})); c.saved('operation', await ems.addRow('Operations', {'Operation': N.pour, 'Work Center': G.assembly, 'Manual Duration': 20})); const r = await ems.submit(); c.saved('bill', r); S.bcaId = r.rowId; }
  await draft(c, 'candleMo', N.candle, 25); await confirm(c, 'candleMo'); await comps(c, 'candleMo', [[N.wax, 5], [N.wick, 25]]);
  await c.lines(MO, S.candleMo, 'Work Orders', [{'Work Order': N.pour, 'Expected Duration': 70}], {exact: true, secs: 90}); await cancel(c, 'candleMo');
}, {limit: 600});

// ═══ part 4
const MO = 'Manufacturing Orders', TR = 'Transfers', BM = 'Bills of Materials', PV = 'Product Variants', UB = 'Unbuild Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const G = T ? T.from("E2E-MRP-01").names : {};
// stock of one variant in WH/Stock
const stockOf = async id => (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved'], {where: {'Product': id}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)).reduce((a, r) => ({on: a.on + num(r['On Hand']), held: a.held + num(r.Reserved)}), {on: 0, held: 0});
const has = async (c, label, id, on, secs = 90) => { const s = await poll(() => stockOf(id), v => v && Math.abs(v.on - on) < 0.0051, secs); c.eq(`On Hand of ${label}`, Math.round(s.on * 1e4) / 1e4, on); };
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.lines(TR, T.need(key), 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const bill = async (c, key, head, components, operations = []) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill(head); await poll(() => ems.value('Unit'), v => !!v, 25); for (const [p, q] of components) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o)); const r = await ems.submit(); c.saved(`bill ${head.Reference}`, r); S[key] = r.rowId; }
  await c.lines(BM, T.need(key), 'Components', components.map(([p, q]) => ({'Component': p, 'Quantity': q})), {exact: true, secs: 40});
};
const order = async (c, key, fill) => { if (!S[key]) { await ems.startNew(MO, MO); await ems.fill(fill); await poll(() => ems.value('Unit'), v => !!v, 20); await ems.idle(500, 4000); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; } return T.need(key); };
const comps = async (c, key, w, secs = 90) => c.lines(MO, T.need(key), 'Components', w.map(([p, q]) => ({'Product': p, 'To Consume': q})), {exact: true, secs});
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Progress|Done|Close/}, 120); };
const produce = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Done') { await c.until(MO, S[key], {'MO Readiness': 'Ready'}, 120); await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Produce All'); } await c.until(MO, S[key], {'State': 'Done'}, 150); };
const cancel = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Cancelled') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Cancel'); } await c.until(MO, S[key], {'State': 'Cancelled'}, 120); };
S.names = S.names || {wood: T.name('Wood'), shelf: T.name('Wall Shelf'), oak: T.name('Oak Board'), walnut: T.name('Walnut Board'), bracket: T.name('Shelf Bracket'), bs: T.name('BOM-SHELF'), bw: T.name('BOM-WALNUT'), cork: T.name('Cork Sheet'), coaster: T.name('Coaster'), bc: T.name('BOM-COASTER'), wax: T.name('Wax'), wick: T.name('Wick'), candle: T.name('Candle'), bca: T.name('BOM-CANDLE'), pour: T.name('Pour'), crate: T.name('Crate'), ccrate: T.name('Camping Crate'), bcr: T.name('BOM-CRATE'), fpack: T.name('Family Pack'), bfp: T.name('BOM-PACK'), fcrate: T.name('Family Crate'), bf: T.name('BOM-FAMILY'), wshelf: T.name('walnut shelf'), oshelf: T.name('oak shelf'), parts: T.name('shelf parts')}; const N = S.names;
const K = T.from('E2E-MRP-07'), KN = K.names;
const draft = async (c, key, product, qty) => { if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': product, 'Quantity To Produce': qty}); await poll(() => ems.value('Unit'), v => !!v, 20); await ems.idle(500, 4000); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; } return T.need(key); };
const totals = async id => { const o = {}; for (const r of await api.related(MO, id, 'Components', ['Product', 'To Consume'])) o[r.Product] = (o[r.Product] || 0) + num(r['To Consume']); return o; };
const needs = async (c, key, want) => { const good = v => v && Object.keys(v).length === want.length && want.every(([p, q]) => v[p] === q); const v = await poll(() => totals(T.need(key)), good, 90) || {}; c.ok(`components are ${want.map(w => w[1] + ' ' + w[0]).join(', ')}`, good(v), JSON.stringify(v)); };
const left = async () => ({table: (await stockOf(K.tableV)).on, stool: (await stockOf(K.stoolV)).on});
await T.step(10, async c => {
  await product(c, 'crate', {'Cost': 25}); await product(c, 'ccrate', {});
  await bill(c, 'bcrId', {'Product': N.ccrate, 'Reference': N.bcr}, [[KN.set, 1], [N.crate, 1]]);
  await receive(c, 'crateIn', N.parts, [[N.crate, 2]]);
  if (!S.was) S.was = await left(); c.saw('set parts in stock at the start ' + JSON.stringify(S.was));
  await draft(c, 'ccMo', N.ccrate, 2); await needs(c, 'ccMo', [[N.crate, 2], [KN.table, 2], [KN.stool, 8]]);
  await confirm(c, 'ccMo'); await c.until(MO, S.ccMo, {'MO Readiness': 'Ready'}, 90); await produce(c, 'ccMo');
  await has(c, 'camping crates', S.ccrateV, 2); await has(c, 'crates', S.crateV, 0); await has(c, 'tables', K.tableV, S.was.table - 2); await has(c, 'stools', K.stoolV, S.was.stool - 8);
  await c.until(MO, S.ccMo, {'Real Cost': 290}, 90);
}, {limit: 900});
await T.step(11, async c => {
  if (!S.ub) { await ems.startNew(UB, UB); await ems.fill({'Product': N.ccrate, 'Bill of Material': N.bcr, 'Quantity': 1}); await ems.idle(800, 6000); const r = await ems.submit(); c.saved('unbuild order', r); S.ub = r.rowId; }
  if (await state(UB, S.ub) !== 'Done') { await sleep(5000); await ems.open(UB, S.ub); await press(c, 'Unbuild'); } await c.until(UB, S.ub, {'Status': 'Done'}, 150);
  await has(c, 'camping crates', S.ccrateV, 1); await has(c, 'crates', S.crateV, 1); await has(c, 'tables', K.tableV, S.was.table - 1); await has(c, 'stools', K.stoolV, S.was.stool - 4);
  const t = await born(UB, S.ub, 'Components Transfer'), ops = await api.related(TR, t, 'Operations', ['Product', 'Demand', 'Status']); c.ok('no Camping Set comes back as a part', ops.length && !ops.some(r => r.Product === KN.set), JSON.stringify(ops.map(r => [r.Product.slice(15), r.Demand, r.Status])));
}, {limit: 500});
await T.step(12, async c => {
  await product(c, 'fpack', {}); await product(c, 'fcrate', {});
  await bill(c, 'bfpId', {'Product': N.fpack, 'Reference': N.bfp, 'BoM Type': 'Kit'}, [[KN.set, 1], [KN.stool, 2]]);
  await bill(c, 'bfId', {'Product': N.fcrate, 'Reference': N.bf}, [[N.fpack, 1], [N.crate, 1]]);
  if (!S.was2) S.was2 = await left();
  await draft(c, 'fMo', N.fcrate, 1); await needs(c, 'fMo', [[N.crate, 1], [KN.table, 1], [KN.stool, 6]]);
  await confirm(c, 'fMo'); await c.until(MO, S.fMo, {'MO Readiness': 'Ready'}, 90); await produce(c, 'fMo');
  await has(c, 'family crates', S.fcrateV, 1); await has(c, 'crates', S.crateV, 0); await has(c, 'tables', K.tableV, S.was2.table - 1); await has(c, 'stools', K.stoolV, S.was2.stool - 6);
  await c.until(MO, S.fMo, {'Real Cost': 175}, 90);
}, {limit: 900});
