// ═══ part 1
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', BM = 'Bills of Materials', PV = 'Product Variants', LC = 'Landed Costs', SM = 'Stock Moves', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const G = T ? T.from('E2E-MRP-01').names : {}, cat = T ? T.from('E2E-MRP-01').category : '';
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.lines(TR, T.need(key), 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const draft = async (c, key, product, qty, source) => { if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': product, 'Quantity To Produce': qty, 'Source': source}); await poll(() => ems.value('Unit'), v => !!v, 20); await ems.idle(500, 4000); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; } return T.need(key); };
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(5000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Progress|Done|Close/, 'MO Readiness': /Ready|^$/}, 120); };
const produce = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Done') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Produce All'); } await c.until(MO, S[key], {'State': 'Done'}, 150); };
const costs = {planned: ['Planned Cost of Components', 'Planned Cost of Operations', 'Planned Extra Cost', 'Planned Cost'], real: ['Real Cost of Components', 'Real Cost of Operations', 'Real Extra Cost', 'Real Cost']};
const four = v => Object.fromEntries([...costs.planned.map((f, i) => [f, v[i]]), ...costs.real.map((f, i) => [f, v[i]])]);
// the stock moves of the finished product [0] and of the by-product [1]
const moves = async (c, key, byKey) => {
  const l = await api.related(MO, T.need(key), 'Finished Products', ['Product', 'Value', 'Unit Cost', 'Value Description']); c.saw('table Finished Products: ' + JSON.stringify(l.map(x => [x.Product.slice(15), x.Value, x['Unit Cost']])));
  const fin = l.find(x => x.Product !== N.rest)?._rowid;
  const t = byKey && await born(MO, S[key], 'By-Products Transfer'), by = byKey && (await api.related(TR, t, 'Operations', ['Product']))[0]?._rowid; return [fin, by];
};
const worth = async (c, id, value, unit, secs = 90) => c.until(SM, id, unit === undefined ? {'Value': value} : {'Value': value, 'Unit Cost': unit}, secs);
S.names = S.names || {shade: T.name('Lamp Shade'), foot: T.name('Lamp Foot'), rest: T.name('Cable Rest'), lamp: T.name('Lamp'), bom: T.name('BOM-LAMP'), wire: T.name('Wire the lamp'), parts: T.name('lamp parts'), mo1: T.name('lamps 1'), mo2: T.name('lamps 2'), painting: T.name('Painting'), freight: T.name('Shade Freight'), stdcat: T.name('Standard Goods'), night: T.name('Night Lamp'), bn: T.name('BOM-NIGHT'), mo3: T.name('night lamps')}; const N = S.names;
await T.step(1, async c => {
  const w = {'Category': G.category, 'Track Inventory': 'on'};
  await product(c, 'shade', {...w, 'Cost': 20}); await product(c, 'foot', {...w, 'Cost': 30}); await product(c, 'rest', w); await product(c, 'lamp', {...w, 'Sales Price': 129});
  if (!S.bomId) { await ems.startNew(BM, BM); await ems.fill({'Product': N.lamp, 'Reference': N.bom}); await poll(() => ems.value('Unit'), v => !!v, 25); await ems.fill({'Extra Cost': 2}); for (const p of [N.shade, N.foot]) c.saved('component', await ems.addRow('Components', {'Component': p, 'Quantity': 1})); c.saved('operation', await ems.addRow('Operations', {'Operation': N.wire, 'Work Center': G.assembly, 'Manual Duration': 10})); c.saved('by-product', await ems.addRow('By-products', {'By-product': N.rest, 'Quantity': 1, 'Cost Share (%)': 10})); const r = await ems.submit(); c.saved('bill', r); S.bomId = r.rowId; }
  await c.lines(BM, S.bomId, 'By-products', [{'By-product': N.rest, 'Quantity': 1, 'Cost Share (%)': 10}], {secs: 40}); await c.lines(BM, S.bomId, 'Operations', [{'Operation': N.wire, 'Manual Duration': 10}], {secs: 40});
  await receive(c, 'receipt', N.parts, [[N.shade, 10], [N.foot, 10]]);
  await c.until(PV, S.shadeV, {'Total Value': 200}, 90); await c.until(PV, S.footV, {'Total Value': 300}, 90);
}, {limit: 600});
await T.step(2, async c => {
  await draft(c, 'm1', N.lamp, 5, N.mo1); await confirm(c, 'm1'); await produce(c, 'm1');
  await c.until(MO, S.m1, four([250, 60, 10, 320]), 90);
}, {limit: 500});
await T.step(3, async c => {
  [S.finMove, S.byMove] = await moves(c, 'm1', 1);
  await worth(c, S.finMove, 288, 57.6); await worth(c, S.byMove, 32, 6.4);
  await c.until(SM, S.finMove, {'Value Description': /By-products take/}, 240);
  const d = (await api.get(SM, S.finMove, ['Value Description']))['Value Description'] || ''; c.saw('Value Description: ' + d);
  for (const [l, re] of [['320.00 for 5', /320\.00/], ['components 250.00', /250\.00/], ['work 60.00', /60\.00/], ['extra 10.00', /10\.00/], ['by-products 10 %', /10\s?%/]]) c.ok('the text names ' + l, re.test(d), d);
  await c.until(PV, S.lampV, {'Cost': 57.6}, 60); await c.until(PV, S.restV, {'Cost': 6.4}, 60);
}, {limit: 400});

// ═══ part 2
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', BM = 'Bills of Materials', PV = 'Product Variants', LC = 'Landed Costs', SM = 'Stock Moves', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const G = T ? T.from('E2E-MRP-01').names : {}, cat = T ? T.from('E2E-MRP-01').category : '';
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.lines(TR, T.need(key), 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const draft = async (c, key, product, qty, source) => { if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': product, 'Quantity To Produce': qty, 'Source': source}); await poll(() => ems.value('Unit'), v => !!v, 20); await ems.idle(500, 4000); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; } return T.need(key); };
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(5000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Progress|Done|Close/, 'MO Readiness': /Ready|^$/}, 120); };
const produce = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Done') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Produce All'); } await c.until(MO, S[key], {'State': 'Done'}, 150); };
const costs = {planned: ['Planned Cost of Components', 'Planned Cost of Operations', 'Planned Extra Cost', 'Planned Cost'], real: ['Real Cost of Components', 'Real Cost of Operations', 'Real Extra Cost', 'Real Cost']};
const four = v => Object.fromEntries([...costs.planned.map((f, i) => [f, v[i]]), ...costs.real.map((f, i) => [f, v[i]])]);
// the stock moves of the finished product [0] and of the by-product [1]
const moves = async (c, key, byKey) => {
  const l = await api.related(MO, T.need(key), 'Finished Products', ['Product', 'Value', 'Unit Cost', 'Value Description']); c.saw('table Finished Products: ' + JSON.stringify(l.map(x => [x.Product.slice(15), x.Value, x['Unit Cost']])));
  const fin = l.find(x => x.Product !== N.rest)?._rowid;
  const t = byKey && await born(MO, S[key], 'By-Products Transfer'), by = byKey && (await api.related(TR, t, 'Operations', ['Product']))[0]?._rowid; return [fin, by];
};
const worth = async (c, id, value, unit, secs = 90) => c.until(SM, id, unit === undefined ? {'Value': value} : {'Value': value, 'Unit Cost': unit}, secs);
S.names = S.names || {shade: T.name('Lamp Shade'), foot: T.name('Lamp Foot'), rest: T.name('Cable Rest'), lamp: T.name('Lamp'), bom: T.name('BOM-LAMP'), wire: T.name('Wire the lamp'), parts: T.name('lamp parts'), mo1: T.name('lamps 1'), mo2: T.name('lamps 2'), painting: T.name('Painting'), freight: T.name('Shade Freight'), stdcat: T.name('Standard Goods'), night: T.name('Night Lamp'), bn: T.name('BOM-NIGHT'), mo3: T.name('night lamps')}; const N = S.names;
const service = async (c, key, more = {}) => { if (!S[key]) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N[key], 'Product Type': 'Service', 'Purchase': 'on'}); await ems.tab('Accounting'); await ems.fill({'Is a Landed Cost': 'on'}); await sleep(1500); if (Object.keys(more).length) await ems.fill(more); const r = await ems.submit(); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const landed = async (c, key, head, product, cost) => {
  if (!S[key]) { await ems.startNew(LC, LC); await ems.fill(head); await sleep(2000); if (!(await ems.value('Journal'))) await ems.fill({'Journal': 'Inventory Valuation'}); c.saw('journal of the new landed cost: ' + await ems.value('Journal')); c.saved('cost line', await ems.addRow('Additional Costs', {'Product': product, 'Cost': cost, 'Split Method': 'By Current Cost'})); const r = await ems.submit(); c.saved('landed cost', r); S[key] = r.rowId; }
  if (await state(LC, S[key]) === 'Draft') { await sleep(5000); await ems.open(LC, S[key]); await press(c, 'Compute'); }
};
const adjustments = async (id, n) => await poll(() => api.related(LC, id, 'Valuation Adjustments', ['Product', 'Quantity', 'Original Value', 'Additional Landed Cost', 'New Value']), v => v && v.length >= n, 90) || [];
const short = l => JSON.stringify(l.map(x => [String(x.Product).replace(/^TEST 26DEC MRP /, ''), num(x.Quantity), x.Adjustment]));
await T.step(4, async c => {
  await service(c, 'painting');
  const no = await state(MO, T.need('m1'), 'Reference');
  await landed(c, 'lc1', {'Apply On': 'Manufacturing Orders', 'Manufacturing Orders': no}, N.painting, 50);
  const a = await adjustments(S.lc1, 2); c.saw('adjustments ' + short(a));
  const share = p => Math.round(a.filter(x => x.Product === p).reduce((s, x) => s + num(x['Additional Landed Cost']), 0) * 100) / 100; c.eq('to the lamps', share(N.lamp), 45); c.eq('to the cable rests', share(N.rest), 5);
  if (await state(LC, S.lc1) !== 'Posted') { await sleep(5000); await ems.open(LC, S.lc1); await press(c, 'Validate'); } await c.until(LC, S.lc1, {'Status': 'Posted'}, 120);
  if (S.lc2 && await state(LC, S.lc2) === 'Posted') return;
  await worth(c, S.finMove, 333); await worth(c, S.byMove, 37);
  await c.until(PV, S.lampV, {'Cost': 66.6}, 60); await c.until(PV, S.restV, {'Cost': 7.4}, 60);
}, {limit: 600});
await T.step(5, async c => {
  await service(c, 'freight', {'Apply Landed Cost On': N.shade});
  const rec = await state(TR, T.need('receipt'), 'Reference');
  await landed(c, 'lc2', {'Apply On': 'Transfers', 'Transfers': rec}, N.freight, 20);
  const a = await adjustments(S.lc2, 1); c.saw('adjustments ' + short(a));
  c.eq('to the shades', a.filter(x => x.Product === N.shade).reduce((s, x) => s + num(x['Additional Landed Cost']), 0), 20); c.eq('to the feet', a.filter(x => x.Product === N.foot).reduce((s, x) => s + num(x['Additional Landed Cost']), 0), 0);
  if (await state(LC, S.lc2) !== 'Posted') { await sleep(5000); await ems.open(LC, S.lc2); await press(c, 'Validate'); } await c.until(LC, S.lc2, {'Status': 'Posted'}, 120);
  await c.until(MO, S.m1, {'Real Cost of Components': 260}, 180); await worth(c, S.finMove, 342); await worth(c, S.byMove, 38); await c.until(PV, S.shadeV, {'Cost': 22}, 60);
}, {limit: 700});

// ═══ part 3
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', BM = 'Bills of Materials', PV = 'Product Variants', LC = 'Landed Costs', SM = 'Stock Moves', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const G = T ? T.from('E2E-MRP-01').names : {}, cat = T ? T.from('E2E-MRP-01').category : '';
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.lines(TR, T.need(key), 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const draft = async (c, key, product, qty, source) => { if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': product, 'Quantity To Produce': qty, 'Source': source}); await poll(() => ems.value('Unit'), v => !!v, 20); await ems.idle(500, 4000); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; } return T.need(key); };
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(5000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': /Confirmed|Progress|Done|Close/, 'MO Readiness': /Ready|^$/}, 120); };
const produce = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Done') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Produce All'); } await c.until(MO, S[key], {'State': 'Done'}, 150); };
const costs = {planned: ['Planned Cost of Components', 'Planned Cost of Operations', 'Planned Extra Cost', 'Planned Cost'], real: ['Real Cost of Components', 'Real Cost of Operations', 'Real Extra Cost', 'Real Cost']};
const four = v => Object.fromEntries([...costs.planned.map((f, i) => [f, v[i]]), ...costs.real.map((f, i) => [f, v[i]])]);
// the stock moves of the finished product [0] and of the by-product [1]
const moves = async (c, key, byKey) => {
  const l = await api.related(MO, T.need(key), 'Finished Products', ['Product', 'Value', 'Unit Cost', 'Value Description']); c.saw('table Finished Products: ' + JSON.stringify(l.map(x => [x.Product.slice(15), x.Value, x['Unit Cost']])));
  const fin = l.find(x => x.Product !== N.rest)?._rowid;
  const t = byKey && await born(MO, S[key], 'By-Products Transfer'), by = byKey && (await api.related(TR, t, 'Operations', ['Product']))[0]?._rowid; return [fin, by];
};
const worth = async (c, id, value, unit, secs = 90) => c.until(SM, id, unit === undefined ? {'Value': value} : {'Value': value, 'Unit Cost': unit}, secs);
S.names = S.names || {shade: T.name('Lamp Shade'), foot: T.name('Lamp Foot'), rest: T.name('Cable Rest'), lamp: T.name('Lamp'), bom: T.name('BOM-LAMP'), wire: T.name('Wire the lamp'), parts: T.name('lamp parts'), mo1: T.name('lamps 1'), mo2: T.name('lamps 2'), painting: T.name('Painting'), freight: T.name('Shade Freight'), stdcat: T.name('Standard Goods'), night: T.name('Night Lamp'), bn: T.name('BOM-NIGHT'), mo3: T.name('night lamps')}; const N = S.names;
await T.step(6, async c => {
  const op = (await api.related(BM, T.need('bomId'), 'Operations', ['Operation']))[0]._rowid;
  if (!/Theoretical/.test((await api.get('Operations', op, ['Cost based on']))['Cost based on'])) { await ems.open('Operations', op); c.saved('Cost based on', await ems.edit('Operations', op, {'Cost based on': 'Theoretical time'})); }
  await c.until('Operations', op, {'Cost based on': 'Theoretical time'}, 30); await sleep(5000);
  await draft(c, 'm2', N.lamp, 1, N.mo2); await confirm(c, 'm2');
  S.wo = S.wo || (await born(MO, S.m2, 'Work Orders'));
  if (await state(WO, T.need('wo')) !== 'Finished') { if (await state(WO, S.wo) !== 'In Progress') { await sleep(5000); await ems.open(WO, S.wo); await press(c, 'Start'); } await c.until(WO, S.wo, {'Status': 'In Progress'}, 90); await sleep(62000); await ems.open(WO, S.wo); await press(c, 'Done'); }
  const w = await c.until(WO, S.wo, {'Status': 'Finished'}, 90); c.saw('work order ' + JSON.stringify(await api.get(WO, S.wo, ['Expected Duration', 'Real Duration'])));
  await produce(c, 'm2'); await c.until(MO, S.m2, {'Real Cost of Components': 52, 'Real Cost of Operations': 20, 'Real Extra Cost': 2, 'Real Cost': 74}, 90);
  [S.fin2, S.by2] = await moves(c, 'm2', 1); await worth(c, S.fin2, 66.6); await worth(c, S.by2, 7.4);
}, {limit: 700});
await T.step(7, async c => {
  if (!S.cat) { const r = await ems.create('Product Categories', {'Name': N.stdcat, 'Costing Method': 'Standard Price', 'Inventory Valuation': 'Periodic (at closing)'}, 'Categories'); c.saved('category', r); S.cat = r.rowId; }
  await product(c, 'night', {'Category': N.stdcat, 'Track Inventory': 'on', 'Cost': 60});
  if (!S.bnId) { await ems.startNew(BM, BM); await ems.fill({'Product': N.night, 'Reference': N.bn}); await poll(() => ems.value('Unit'), v => !!v, 25); for (const p of [N.shade, N.foot]) c.saved('component', await ems.addRow('Components', {'Component': p, 'Quantity': 1})); const r = await ems.submit(); c.saved('bill', r); S.bnId = r.rowId; }
  await draft(c, 'm3', N.night, 2, N.mo3); await confirm(c, 'm3'); await produce(c, 'm3');
  await c.until(MO, S.m3, {'Real Cost': 104}, 90);
  [S.fin3] = await moves(c, 'm3'); await worth(c, S.fin3, 120, 60);
  await c.until(SM, S.fin3, {'Value Description': /Valued at the cost of the product/}, 240);      // written by a delayed workflow
  await c.rec(PV, S.nightV, {'Cost': 60});
}, {limit: 700});
await T.step(8, async c => {
  const want = [['lamp', 6, 408.6], ['rest', 6, 45.4], ['night', 2, 120], ['shade', 2, 44], ['foot', 2, 60]];
  for (const [k, q, v] of want) await c.until(PV, S[k + 'V'], {'On Hand': q, 'Total Value': v}, 90);
  await ems.list(PV, 'Stock Valuation'); const shown = []; for (const [k, q, v] of want) { const r = (await ems.listRows(N[k])).filter(x => Object.values(x).some(t => String(t).endsWith(N[k]))); const t = JSON.stringify(r); shown.push(t); c.ok(`Stock Valuation shows ${N[k]} with ${q} and ${v}`, r.length >= 1 && Object.values(r[0]).some(x => Math.abs(num(x) - v) < 0.005), t.slice(0, 300)); }
}, {limit: 500});

// ═══ part 4
// nothing: the second look at the text of step 7 is part of step 7 now
