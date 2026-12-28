// ═══ part 1


// ═══ part 2
const BM = 'Bills of Materials', TR = 'Transfers', PR = 'Products', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {tube: T.name('Quote Tube'), top: T.name('Quote Top'), frame: T.name('Quote Frame'), desk: T.name('Quote Desk'), bf: T.name('BOM-FRAME'), bd: T.name('BOM-DESK'), weld: T.name('Weld frame'), mount: T.name('Mount desk'), doc: T.name('desk parts')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const bill = async (c, key, name, ref, components, op, mins) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill({'Product': name, 'Reference': ref}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); for (const [p, q] of components) c.saved('component ' + p, await ems.addRow('Components', {'Component': p, 'Quantity': q})); c.saved('operation', await ems.addRow('Operations', {'Operation': op, 'Work Center': M.assembly, 'Manual Duration': mins})); const r = await ems.submit(); c.saved('bill ' + ref, r); S[key] = r.rowId; }
  await c.lines(BM, T.need(key), 'Components', components.map(([p, q]) => ({'Component': p, 'Quantity': q})), {exact: true, secs: 40}); await c.lines(BM, S[key], 'Operations', [{'Operation': op}], {exact: true, secs: 40});
};
// Overview on BOM-DESK for a quantity ('' = left empty); answers the lines as [name, kind, quantity, unit, cost, cost of the product, on hand, free, availability]
const short = s => String(s || '').replace(/TEST 26DEC MRP /g, '');
const overview = async (c, qty, total) => {
  const was = (await api.get(BM, T.need('bd'), ['Worked Out On']))['Worked Out On'];
  await ems.open(BM, S.bd); await ems.press('Overview', {confirm: false}); await ems.fill({'Overview For': qty}); c.saved('Overview', await ems.submit());
  await c.until(BM, S.bd, {'Cost by the Bill': total}, 90); await sleep(3000);
  const l = await api.related(BM, S.bd, 'Overview', ['Name', 'Kind', 'Quantity', 'Unit', 'Cost', 'Cost of the Product', 'On Hand', 'Free to Use', 'Availability']);
  log(l.map(r => [short(r.Name), r.Kind, num(r.Quantity), r.Unit, num(r.Cost), r['Cost of the Product'], r['On Hand'], r['Free to Use'], short(r.Availability)].join('/')).join(' ; '));
  log('Result', short((await api.get(BM, S.bd, ['Result'])).Result)); return l;
};
const line = (l, re) => l.find(r => re.test(r.Name));
const costs = (c, l, w) => { for (const [k, q, cost] of w) { const x = line(l, new RegExp(N[k])); c.ok(`line ${k}: quantity ${q}, cost ${cost}`, x && Math.abs(num(x.Quantity) - q) < 0.005 && Math.abs(num(x.Cost) - cost) < 0.005, x && `${x.Quantity} / ${x.Cost}`); } };
await T.step(1, async c => {
  await product(c, 'tube', {'Cost': 6}); await product(c, 'top', {'Cost': 80}); await product(c, 'frame', {}); await product(c, 'desk', {'Sales Price': 299});
  await bill(c, 'bf', N.frame, N.bf, [[N.tube, 4]], N.weld, 15); await bill(c, 'bd', N.desk, N.bd, [[N.top, 1], [N.frame, 1]], N.mount, 10);
}, {limit: 450});
await T.step(2, async c => {
  const l = await overview(c, '', 149); costs(c, l, [['top', 1, 80], ['frame', 1, 49], ['tube', 4, 24], ['weld', 25, 25], ['mount', 20, 20]]); c.eq('lines (product, top, frame, tube, two operations)', l.length, 6); c.eq('kind of the frame', line(l, new RegExp(N.frame))?.Kind, 'Sub-assembly');
  await ems.open(BM, S.bd); await ems.tab('Overview').catch(() => {}); await sleep(2500); await poll(() => ems.value('Cost by the Bill'), v => /149/.test(v || ''), 30); await ems.shot('ov1'); await c.form({'Cost by the Bill': 149, 'Result': /149\.00/});
}, {limit: 300});
await T.step(3, async c => {
  const l = await overview(c, 10, 131); c.eq('cost of ten', line(l, new RegExp(N.desk))?.Cost, 1310); costs(c, l, [['top', 10, 800], ['frame', 10, 400], ['tube', 40, 240], ['weld', 160, 160], ['mount', 110, 110]]); c.eq('lines, not doubled', l.length, 6); c.eq('result', (await api.get(BM, S.bd, ['Result'])).Result, /131\.00/);
  const a = re => line(l, re)?.Availability || ''; c.eq('tops missing', a(new RegExp(N.top)), /10.*(Not Available|missing)|(Not Available|missing).*10/i); c.eq('frames to make', a(new RegExp(N.frame)), /10.*(make|produce)|(make|produce).*10/i); c.eq('tubes missing', a(new RegExp(N.tube)), /40/);
}, {limit: 300});

// ═══ part 3
const BM = 'Bills of Materials', TR = 'Transfers', PR = 'Products', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {tube: T.name('Quote Tube'), top: T.name('Quote Top'), frame: T.name('Quote Frame'), desk: T.name('Quote Desk'), bf: T.name('BOM-FRAME'), bd: T.name('BOM-DESK'), weld: T.name('Weld frame'), mount: T.name('Mount desk'), doc: T.name('desk parts')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const bill = async (c, key, name, ref, components, op, mins) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill({'Product': name, 'Reference': ref}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); for (const [p, q] of components) c.saved('component ' + p, await ems.addRow('Components', {'Component': p, 'Quantity': q})); c.saved('operation', await ems.addRow('Operations', {'Operation': op, 'Work Center': M.assembly, 'Manual Duration': mins})); const r = await ems.submit(); c.saved('bill ' + ref, r); S[key] = r.rowId; }
  await c.lines(BM, T.need(key), 'Components', components.map(([p, q]) => ({'Component': p, 'Quantity': q})), {exact: true, secs: 40}); await c.lines(BM, S[key], 'Operations', [{'Operation': op}], {exact: true, secs: 40});
};
// Overview on BOM-DESK for a quantity ('' = left empty); answers the lines as [name, kind, quantity, unit, cost, cost of the product, on hand, free, availability]
const short = s => String(s || '').replace(/TEST 26DEC MRP /g, '');
const overview = async (c, qty, total) => {
  const was = (await api.get(BM, T.need('bd'), ['Worked Out On']))['Worked Out On'];
  await ems.open(BM, S.bd); await ems.press('Overview', {confirm: false}); await ems.fill({'Overview For': qty}); c.saved('Overview', await ems.submit());
  await c.until(BM, S.bd, {'Cost by the Bill': total}, 90); await sleep(3000);
  const l = await api.related(BM, S.bd, 'Overview', ['Name', 'Kind', 'Quantity', 'Unit', 'Cost', 'Cost of the Product', 'On Hand', 'Free to Use', 'Availability']);
  log(l.map(r => [short(r.Name), r.Kind, num(r.Quantity), r.Unit, num(r.Cost), r['Cost of the Product'], r['On Hand'], r['Free to Use'], short(r.Availability)].join('/')).join(' ; '));
  log('Result', short((await api.get(BM, S.bd, ['Result'])).Result)); return l;
};
const line = (l, re) => l.find(r => re.test(r.Name));
const costs = (c, l, w) => { for (const [k, q, cost] of w) { const x = line(l, new RegExp(N[k])); c.ok(`line ${k}: quantity ${q}, cost ${cost}`, x && Math.abs(num(x.Quantity) - q) < 0.005 && Math.abs(num(x.Cost) - cost) < 0.005, x && `${x.Quantity} / ${x.Cost}`); } };
await T.step(1, async c => {
  await product(c, 'tube', {'Cost': 6}); await product(c, 'top', {'Cost': 80}); await product(c, 'frame', {}); await product(c, 'desk', {'Sales Price': 299});
  await bill(c, 'bf', N.frame, N.bf, [[N.tube, 4]], N.weld, 15); await bill(c, 'bd', N.desk, N.bd, [[N.top, 1], [N.frame, 1]], N.mount, 10);
}, {limit: 450});
await T.step(2, async c => {
  const l = await overview(c, '', 149); costs(c, l, [['top', 1, 80], ['frame', 1, 49], ['tube', 4, 24], ['weld', 25, 25], ['mount', 20, 20]]); c.eq('lines (product, top, frame, tube, two operations)', l.length, 6); c.eq('kind of the frame', line(l, new RegExp(N.frame))?.Kind, 'Sub-assembly');
  await ems.open(BM, S.bd); await ems.tab('Overview').catch(() => {}); await sleep(2500); await poll(() => ems.value('Cost by the Bill'), v => /149/.test(v || ''), 30); await ems.shot('ov1'); await c.form({'Cost by the Bill': 149, 'Result': /149\.00/});
}, {limit: 300});
await T.step(3, async c => {
  const l = await overview(c, 10, 1310); costs(c, l, [['top', 10, 800], ['frame', 10, 400], ['tube', 40, 240], ['weld', 160, 160], ['mount', 110, 110]]); c.eq('lines, not doubled', l.length, 6); c.eq('result', (await api.get(BM, S.bd, ['Result'])).Result, /131\.00/);
  const a = re => line(l, re)?.Availability || ''; c.eq('tops missing', a(new RegExp(N.top)), /10.*(Not Available|missing)|(Not Available|missing).*10/i); c.eq('frames to make', a(new RegExp(N.frame)), /10.*(make|produce)|(make|produce).*10/i); c.eq('tubes missing', a(new RegExp(N.tube)), /40/);
}, {limit: 300});

// ═══ part 4
// ═══ part 2
const BM = 'Bills of Materials', TR = 'Transfers', PR = 'Products', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {tube: T.name('Quote Tube'), top: T.name('Quote Top'), frame: T.name('Quote Frame'), desk: T.name('Quote Desk'), bf: T.name('BOM-FRAME'), bd: T.name('BOM-DESK'), weld: T.name('Weld frame'), mount: T.name('Mount desk'), doc: T.name('desk parts')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const bill = async (c, key, name, ref, components, op, mins) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill({'Product': name, 'Reference': ref}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); for (const [p, q] of components) c.saved('component ' + p, await ems.addRow('Components', {'Component': p, 'Quantity': q})); c.saved('operation', await ems.addRow('Operations', {'Operation': op, 'Work Center': M.assembly, 'Manual Duration': mins})); const r = await ems.submit(); c.saved('bill ' + ref, r); S[key] = r.rowId; }
  await c.lines(BM, T.need(key), 'Components', components.map(([p, q]) => ({'Component': p, 'Quantity': q})), {exact: true, secs: 40}); await c.lines(BM, S[key], 'Operations', [{'Operation': op}], {exact: true, secs: 40});
};
// Overview on BOM-DESK for a quantity ('' = left empty); answers the lines as [name, kind, quantity, unit, cost, cost of the product, on hand, free, availability]
const short = s => String(s || '').replace(/TEST 26DEC MRP /g, '');
const overview = async (c, qty, total) => {
  const was = (await api.get(BM, T.need('bd'), ['Worked Out On']))['Worked Out On'];
  await ems.open(BM, S.bd); await ems.press('Overview', {confirm: false}); await ems.fill({'Overview For': qty}); c.saved('Overview', await ems.submit());
  await c.until(BM, S.bd, {'Cost by the Bill': total}, 90); await sleep(3000);
  const l = await api.related(BM, S.bd, 'Overview', ['Name', 'Kind', 'Quantity', 'Unit', 'Cost', 'Cost of the Product', 'On Hand', 'Free to Use', 'Availability']);
  log(l.map(r => [short(r.Name), r.Kind, num(r.Quantity), r.Unit, num(r.Cost), r['Cost of the Product'], r['On Hand'], r['Free to Use'], short(r.Availability)].join('/')).join(' ; '));
  log('Result', short((await api.get(BM, S.bd, ['Result'])).Result)); return l;
};
const line = (l, re) => l.find(r => re.test(r.Name));
const costs = (c, l, w) => { for (const [k, q, cost] of w) { const x = line(l, new RegExp(N[k])); c.ok(`line ${k}: quantity ${q}, cost ${cost}`, x && Math.abs(num(x.Quantity) - q) < 0.005 && Math.abs(num(x.Cost) - cost) < 0.005, x && `${x.Quantity} / ${x.Cost}`); } };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
await T.step(4, async c => {
  await ems.open(BM, T.need('bf')); await press(c, 'Compute Cost from Bill'); await c.until(PR, T.need('frame'), {'Cost': 49}, 120); await c.until('Product Variants', T.need('frameV'), {'Cost': 49}, 60);
  await sleep(6000); await ems.open(PR, T.need('desk')); await press(c, 'Compute Cost from Bill'); await c.until(PR, S.desk, {'Cost': 149}, 120); await c.until('Product Variants', T.need('deskV'), {'Cost': 149}, 60);
  await ems.open(PR, T.need('top')); const b = await names(); c.ok('Desk Top does not offer Compute Cost from Bill', b.length && !b.includes('Compute Cost from Bill'), b.join());
}, {limit: 300});
await T.step(5, async c => {
  c.saved('cost of the tube', await ems.edit(PR, T.need('tube'), {'Cost': 7.5}, PR)); await c.until('Product Variants', T.need('tubeV'), {'Cost': 7.5}, 60);
  const l = await overview(c, '', 155); c.eq('frame line', line(l, new RegExp(N.frame))?.Cost, 55); c.eq('tube line', line(l, new RegExp(N.tube))?.Cost, 30); c.eq('desk line', line(l, new RegExp(N.desk))?.Cost, 155); c.eq('Cost of the Product of the frame', line(l, new RegExp(N.frame))?.['Cost of the Product'], 49);
  await c.rec(PR, S.frame, {'Cost': 49}); await c.rec(PR, S.desk, {'Cost': 149});
}, {limit: 300});
await T.step(6, async c => {
  await ems.open(BM, T.need('bf')); const r = await ems.addRow('Components', {'Component': N.desk, 'Quantity': 1}); log('answer', JSON.stringify(r).slice(0, 600)); c.refused('circle', r, /circle|each other|cannot|need/i); await ems.shot('circle'); await ems.cancelNew().catch(() => {}); await ems.closeRow().catch(() => {}); await ems.discard().catch(() => {});
  await sleep(6000); await c.lines(BM, S.bf, 'Components', [{'Component': N.tube, 'Quantity': 4}], {exact: true, secs: 20});
}, {limit: 250});
await T.step(7, async c => {
  if (!S.rec) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.doc}); await ems.idle(500, 4000); await ems.addRow('Operations', {'Product': N.top, 'Demand': 10}); await ems.addRow('Operations', {'Product': N.tube, 'Demand': 20}); const r = await ems.submit(); c.saved('receipt', r); S.rec = r.rowId; }
  if (await state(TR, T.need('rec')) === 'Draft') { await sleep(3000); await ems.open(TR, S.rec); await press(c, 'Mark as To Do'); } await c.until(TR, S.rec, {'Status': /Ready|Done/}, 240); if (await state(TR, S.rec) !== 'Done') { await sleep(5000); await ems.open(TR, S.rec); await press(c, 'Validate'); } await c.until(TR, S.rec, {'Status': 'Done'}, 240);
  await sleep(10000); const l = await overview(c, 10, 137); c.eq('cost of ten', line(l, new RegExp(N.desk))?.Cost, 1370); c.eq('tubes cost', line(l, new RegExp(N.tube))?.Cost, 300);
  const t = line(l, new RegExp(N.top)), u = line(l, new RegExp(N.tube)); c.eq('tops On Hand', t?.['On Hand'], 10); c.eq('tops Free to Use', t?.['Free to Use'], 10); c.not ? c.ok('tops not missing', !/missing|Not Available/i.test(t?.Availability || ''), t?.Availability) : 0; c.eq('tubes On Hand', u?.['On Hand'], 20); c.eq('tubes Free to Use', u?.['Free to Use'], 20); c.eq('tubes missing', u?.Availability, /20.*(missing|Not Available)|(missing|Not Available).*20/i);
}, {limit: 720});
