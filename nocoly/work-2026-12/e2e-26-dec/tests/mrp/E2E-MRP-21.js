// ═══ part 1


// ═══ part 2
const MO = 'Manufacturing Orders', TR = 'Transfers', UB = 'Unbuild Orders', BM = 'Bills of Materials', PR = 'Products', LOT = 'Lots & Serial Numbers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {oil: T.name('Palm Oil'), soap: T.name('Soap Bar'), gly: T.name('Glycerine'), bom: T.name('BOM-SOAP'), doc: T.name('soap parts'), mo: T.name('soap 1'), oil1: T.name('OIL-01'), bought: T.name('GLY-BOUGHT'), soap1: T.name('SOAP-01'), gly1: T.name('GLY-01')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', 'Tracking': 'By Lots', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; await c.rec(PR, S[key], {'Tracking': 'By Lots'}); };
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k.replace(/TEST 26DEC MRP /, '')}`, o[k] || 0, want[k] || 0); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || 'no lot: ' + r.Product} ${num(r.Quantity)}`).sort().join(', ').replace(/TEST 26DEC MRP /g, '');
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} x ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const short = x => String(x || '').replace(/TEST 26DEC MRP /g, '');
await T.step(1, async c => {
  await product(c, 'oil', {'Unit': 'L', 'Cost': 5}); await product(c, 'soap', {'Sales Price': 6}); await product(c, 'gly', {'Unit': 'L', 'Cost': 5});
  if (!S.bill) { await ems.startNew(BM, BM); await ems.fill({'Product': N.soap, 'Reference': N.bom, 'Quantity': 10}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); c.saved('component', await ems.addRow('Components', {'Component': N.oil, 'Quantity': 5})); c.saved('by-product', await ems.addRow('By-products', {'By-product': N.gly, 'Quantity': 1, 'Cost Share (%)': 20})); const r = await ems.submit(); c.saved('bill', r); S.bill = r.rowId; }
  await c.until(BM, T.need('bill'), {'Quantity': 10, 'Unit': 'Units'}, 40); await c.lines(BM, S.bill, 'Components', [{'Component': N.oil, 'Quantity': 5, 'Unit': 'L'}], {exact: true, secs: 40}); await c.lines(BM, S.bill, 'By-products', [{'By-product': N.gly, 'Quantity': 1, 'Unit': 'L', 'Cost Share (%)': 20}], {exact: true, secs: 40});
}, {limit: 400});
await T.step(2, async c => {
  if (!S.rec) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.doc}); await ems.idle(500, 4000); await ems.addRow('Operations', {'Product': N.oil, 'Demand': 10}); await ems.addRow('Operations', {'Product': N.gly, 'Demand': 3}); const r = await ems.submit(); c.saved('receipt', r); S.rec = r.rowId; }
  if (await state(TR, T.need('rec')) === 'Draft') { await sleep(3000); await ems.open(TR, S.rec); await press(c, 'Mark as To Do'); } await c.until(TR, S.rec, {'Status': /Ready|Done/}, 200);
  if (await state(TR, S.rec) !== 'Done') { await sleep(5000); for (const [p, lot] of [[N.oil, N.oil1], [N.gly, N.bought]]) { await ems.open(TR, S.rec); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length >= 2, 40) || [], n = rows.findIndex(r => r.Product === p) + 1; if (rows[n - 1]?.['Lot/Serial Number']) continue; c.saved('lot ' + lot, await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': lot})); await sleep(3000); } await poll(async () => (await api.related(TR, S.rec, 'Detailed Operations', ['Lot/Serial Number'])).filter(r => r['Lot/Serial Number']).length === 2, v => v === true, 150); await sleep(10000); await ems.open(TR, S.rec); if (await state(TR, S.rec) !== 'Done') await press(c, 'Validate'); } await c.until(TR, S.rec, {'Status': 'Done'}, 200);
  if (!S.order) { await lotsAre(c, S.oilV, {[N.oil1]: 10}); await lotsAre(c, S.glyV, {[N.bought]: 3}); }
}, {limit: 400});
await T.step(3, async c => {
  if (!S.order) { await ems.startNew(MO, MO); await ems.fill({'Product': N.soap, 'Quantity To Produce': 20, 'Source': N.mo}); await sleep(2500); const r = await ems.submit(); c.saved('order', r); S.order = r.rowId; await c.lines(MO, S.order, 'Components', [{'Product': N.oil, 'To Consume': 10}], {exact: true, secs: 90}); }
  if (await state(MO, T.need('order'), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S.order); await press(c, 'Confirm'); await c.until(MO, S.order, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120); }
  S.moNo = await state(MO, S.order, 'Reference'); await c.lines(MO, S.order, 'By-Products', [{'By-product': N.gly, 'To Produce': 2, 'Unit': 'L'}], {exact: true, secs: 60});
  if (await state(MO, S.order, 'State') !== 'Done') { S.fin = S.fin || await born(MO, S.order, 'Finished Products Transfer'); c.ok('there is a Finished Products Transfer', !!S.fin, S.fin); if (!(await detail(S.fin)).includes('SOAP-01')) await addLot(c, T.need('fin'), N.soap, 20, N.soap1); log('finished detail', await detail(S.fin)); await poll(async () => (await api.find('Stock', '', ['Location', 'Reserved'], {where: {'Product': S.oilV}})).find(r => r.Location === 'WH/Stock'), v => v && num(v.Reserved) === 10, 150); await sleep(45000); await ems.open(MO, S.order); await press(c, 'Produce All'); }
  await c.until(MO, S.order, {'State': 'Done', 'Quantity Producing': 20}, 150); await lotsAre(c, S.soapV, {[N.soap1]: 20}); await lotsAre(c, S.oilV, {[N.oil1]: 0});
}, {limit: 450});
await T.step(4, async c => {
  S.byp = S.byp || await poll(() => born(MO, T.need('order'), 'By-Products Transfer'), v => !!v, 200); c.ok('there is a By-Products Transfer', !!S.byp, S.byp); await sleep(20000);
  const st = await state(TR, T.need('byp')); S.bypWas = S.bypWas || st; log('by-product transfer', st, await detail(S.byp));
  if (st !== 'Done') { await ems.open(TR, S.byp); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length, 40) || [], n = rows.findIndex(r => r.Product === N.gly) + 1;
    if (!(await detail(S.byp)).includes('GLY-01')) { if (n) c.saved('lot on the line that is there', await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': N.gly1})); else await addLot(c, S.byp, N.gly, 2, N.gly1); }
    await sleep(8000); log('before validate', await detail(S.byp)); await ems.open(TR, S.byp); await press(c, 'Validate'); }
  await c.until(TR, S.byp, {'Status': 'Done'}, 200); await lotsAre(c, S.glyV, {[N.gly1]: 2, [N.bought]: 3});
  await sleep(15000); const r = await api.get(MO, S.order, ['Lots Made', 'Lots Used']); log('lots on order', short(r['Lots Made']), '|', short(r['Lots Used']));
  await c.until(MO, S.order, {'Lots Made': v => String(v).includes(N.soap1) && String(v).includes(N.gly1), 'Lots Used': v => String(v).includes(N.oil1)}, 90); await ems.open(MO, S.order); await c.form({'Lots Made': [N.soap1, N.gly1], 'Lots Used': N.oil1});
}, {limit: 450});

// ═══ part 3
const MO = 'Manufacturing Orders', TR = 'Transfers', UB = 'Unbuild Orders', BM = 'Bills of Materials', PR = 'Products', LOT = 'Lots & Serial Numbers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {oil: T.name('Palm Oil'), soap: T.name('Soap Bar'), gly: T.name('Glycerine'), bom: T.name('BOM-SOAP'), doc: T.name('soap parts'), mo: T.name('soap 1'), oil1: T.name('OIL-01'), bought: T.name('GLY-BOUGHT'), soap1: T.name('SOAP-01'), gly1: T.name('GLY-01')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', 'Tracking': 'By Lots', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; await c.rec(PR, S[key], {'Tracking': 'By Lots'}); };
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k.replace(/TEST 26DEC MRP /, '')}`, o[k] || 0, want[k] || 0); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || 'no lot: ' + r.Product} ${num(r.Quantity)}`).sort().join(', ').replace(/TEST 26DEC MRP /g, '');
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} x ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const short = x => String(x || '').replace(/TEST 26DEC MRP /g, '');
await T.step(1, async c => {
  await product(c, 'oil', {'Unit': 'L', 'Cost': 5}); await product(c, 'soap', {'Sales Price': 6}); await product(c, 'gly', {'Unit': 'L', 'Cost': 5});
  if (!S.bill) { await ems.startNew(BM, BM); await ems.fill({'Product': N.soap, 'Reference': N.bom, 'Quantity': 10}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); c.saved('component', await ems.addRow('Components', {'Component': N.oil, 'Quantity': 5})); c.saved('by-product', await ems.addRow('By-products', {'By-product': N.gly, 'Quantity': 1, 'Cost Share (%)': 20})); const r = await ems.submit(); c.saved('bill', r); S.bill = r.rowId; }
  await c.until(BM, T.need('bill'), {'Quantity': 10, 'Unit': 'Units'}, 40); await c.lines(BM, S.bill, 'Components', [{'Component': N.oil, 'Quantity': 5, 'Unit': 'L'}], {exact: true, secs: 40}); await c.lines(BM, S.bill, 'By-products', [{'By-product': N.gly, 'Quantity': 1, 'Unit': 'L', 'Cost Share (%)': 20}], {exact: true, secs: 40});
}, {limit: 400});
await T.step(2, async c => {
  if (!S.rec) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.doc}); await ems.idle(500, 4000); await ems.addRow('Operations', {'Product': N.oil, 'Demand': 10}); await ems.addRow('Operations', {'Product': N.gly, 'Demand': 3}); const r = await ems.submit(); c.saved('receipt', r); S.rec = r.rowId; }
  if (await state(TR, T.need('rec')) === 'Draft') { await sleep(3000); await ems.open(TR, S.rec); await press(c, 'Mark as To Do'); } await c.until(TR, S.rec, {'Status': /Ready|Done/}, 200);
  if (await state(TR, S.rec) !== 'Done') { await sleep(5000); for (const [p, lot] of [[N.oil, N.oil1], [N.gly, N.bought]]) { await ems.open(TR, S.rec); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length >= 2, 40) || [], n = rows.findIndex(r => r.Product === p) + 1; if (rows[n - 1]?.['Lot/Serial Number']) continue; c.saved('lot ' + lot, await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': lot})); await sleep(3000); } await poll(async () => (await api.related(TR, S.rec, 'Detailed Operations', ['Lot/Serial Number'])).filter(r => r['Lot/Serial Number']).length === 2, v => v === true, 150); await sleep(10000); await ems.open(TR, S.rec); if (await state(TR, S.rec) !== 'Done') await press(c, 'Validate'); } await c.until(TR, S.rec, {'Status': 'Done'}, 200);
  await lotsAre(c, S.oilV, {[N.oil1]: 10}); await lotsAre(c, S.glyV, {[N.bought]: 3});
}, {limit: 400});
await T.step(3, async c => {
  if (!S.order) { await ems.startNew(MO, MO); await ems.fill({'Product': N.soap, 'Quantity To Produce': 20, 'Source': N.mo}); await sleep(2500); const r = await ems.submit(); c.saved('order', r); S.order = r.rowId; await c.lines(MO, S.order, 'Components', [{'Product': N.oil, 'To Consume': 10}], {exact: true, secs: 90}); }
  if (await state(MO, T.need('order'), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S.order); await press(c, 'Confirm'); await c.until(MO, S.order, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120); }
  S.moNo = await state(MO, S.order, 'Reference'); await c.lines(MO, S.order, 'By-Products', [{'By-product': N.gly, 'To Produce': 2, 'Unit': 'L'}], {exact: true, secs: 60});
  if (await state(MO, S.order, 'State') !== 'Done') { S.fin = S.fin || await born(MO, S.order, 'Finished Products Transfer'); c.ok('there is a Finished Products Transfer', !!S.fin, S.fin); if (!(await detail(S.fin)).includes('SOAP-01')) await addLot(c, T.need('fin'), N.soap, 20, N.soap1); log('finished detail', await detail(S.fin)); await poll(async () => (await api.find('Stock', '', ['Location', 'Reserved'], {where: {'Product': S.oilV}})).find(r => r.Location === 'WH/Stock'), v => v && num(v.Reserved) === 10, 150); await sleep(45000); await ems.open(MO, S.order); await press(c, 'Produce All'); }
  await c.until(MO, S.order, {'State': 'Done', 'Quantity Producing': 20}, 150); await lotsAre(c, S.soapV, {[N.soap1]: 20}); await lotsAre(c, S.oilV, {[N.oil1]: 0});
}, {limit: 450});
await T.step(4, async c => {
  S.byp = S.byp || await poll(() => born(MO, T.need('order'), 'By-Products Transfer'), v => !!v, 200); c.ok('there is a By-Products Transfer', !!S.byp, S.byp); await sleep(20000);
  const st = await state(TR, T.need('byp')); S.bypWas = S.bypWas || st; log('by-product transfer', st, await detail(S.byp));
  if (st !== 'Done') { await ems.open(TR, S.byp); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length, 40) || [], n = rows.findIndex(r => r.Product === N.gly) + 1;
    if (!(await detail(S.byp)).includes('GLY-01')) { if (n) c.saved('lot on the line that is there', await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': N.gly1})); else await addLot(c, S.byp, N.gly, 2, N.gly1); }
    await sleep(8000); log('before validate', await detail(S.byp)); await ems.open(TR, S.byp); await press(c, 'Validate'); }
  await c.until(TR, S.byp, {'Status': 'Done'}, 200); await lotsAre(c, S.glyV, {[N.gly1]: 2, [N.bought]: 3});
  await sleep(15000); const r = await api.get(MO, S.order, ['Lots Made', 'Lots Used']); log('lots on order', short(r['Lots Made']), '|', short(r['Lots Used']));
  await c.until(MO, S.order, {'Lots Made': v => String(v).includes(N.soap1) && String(v).includes(N.gly1), 'Lots Used': v => String(v).includes(N.oil1)}, 90); await ems.open(MO, S.order); await c.form({'Lots Made': [N.soap1, N.gly1], 'Lots Used': N.oil1});
}, {limit: 450});

// ═══ part 4
const MO = 'Manufacturing Orders', TR = 'Transfers', UB = 'Unbuild Orders', BM = 'Bills of Materials', PR = 'Products', LOT = 'Lots & Serial Numbers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {oil: T.name('Palm Oil'), soap: T.name('Soap Bar'), gly: T.name('Glycerine'), bom: T.name('BOM-SOAP'), doc: T.name('soap parts'), mo: T.name('soap 1'), oil1: T.name('OIL-01'), bought: T.name('GLY-BOUGHT'), soap1: T.name('SOAP-01'), gly1: T.name('GLY-01')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', 'Tracking': 'By Lots', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; await c.rec(PR, S[key], {'Tracking': 'By Lots'}); };
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k.replace(/TEST 26DEC MRP /, '')}`, o[k] || 0, want[k] || 0); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || 'no lot: ' + r.Product} ${num(r.Quantity)}`).sort().join(', ').replace(/TEST 26DEC MRP /g, '');
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} x ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const short = x => String(x || '').replace(/TEST 26DEC MRP /g, '');
await T.step(1, async c => {
  await product(c, 'oil', {'Unit': 'L', 'Cost': 5}); await product(c, 'soap', {'Sales Price': 6}); await product(c, 'gly', {'Unit': 'L', 'Cost': 5});
  if (!S.bill) { await ems.startNew(BM, BM); await ems.fill({'Product': N.soap, 'Reference': N.bom, 'Quantity': 10}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); c.saved('component', await ems.addRow('Components', {'Component': N.oil, 'Quantity': 5})); c.saved('by-product', await ems.addRow('By-products', {'By-product': N.gly, 'Quantity': 1, 'Cost Share (%)': 20})); const r = await ems.submit(); c.saved('bill', r); S.bill = r.rowId; }
  await c.until(BM, T.need('bill'), {'Quantity': 10, 'Unit': 'Units'}, 40); await c.lines(BM, S.bill, 'Components', [{'Component': N.oil, 'Quantity': 5, 'Unit': 'L'}], {exact: true, secs: 40}); await c.lines(BM, S.bill, 'By-products', [{'By-product': N.gly, 'Quantity': 1, 'Unit': 'L', 'Cost Share (%)': 20}], {exact: true, secs: 40});
}, {limit: 400});
await T.step(2, async c => {
  if (!S.rec) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.doc}); await ems.idle(500, 4000); await ems.addRow('Operations', {'Product': N.oil, 'Demand': 10}); await ems.addRow('Operations', {'Product': N.gly, 'Demand': 3}); const r = await ems.submit(); c.saved('receipt', r); S.rec = r.rowId; }
  if (await state(TR, T.need('rec')) === 'Draft') { await sleep(3000); await ems.open(TR, S.rec); await press(c, 'Mark as To Do'); } await c.until(TR, S.rec, {'Status': /Ready|Done/}, 200);
  if (await state(TR, S.rec) !== 'Done') { await sleep(5000); for (const [p, lot] of [[N.oil, N.oil1], [N.gly, N.bought]]) { await ems.open(TR, S.rec); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length >= 2, 40) || [], n = rows.findIndex(r => r.Product === p) + 1; if (rows[n - 1]?.['Lot/Serial Number']) continue; c.saved('lot ' + lot, await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': lot})); await sleep(3000); } await poll(async () => (await api.related(TR, S.rec, 'Detailed Operations', ['Lot/Serial Number'])).filter(r => r['Lot/Serial Number']).length === 2, v => v === true, 150); await sleep(10000); await ems.open(TR, S.rec); await press(c, 'Validate'); } await c.until(TR, S.rec, {'Status': 'Done'}, 200);
  await lotsAre(c, S.oilV, {[N.oil1]: 10}); await lotsAre(c, S.glyV, {[N.bought]: 3});
}, {limit: 400});
await T.step(3, async c => {
  if (!S.order) { await ems.startNew(MO, MO); await ems.fill({'Product': N.soap, 'Quantity To Produce': 20, 'Source': N.mo}); await sleep(2500); const r = await ems.submit(); c.saved('order', r); S.order = r.rowId; await c.lines(MO, S.order, 'Components', [{'Product': N.oil, 'To Consume': 10}], {exact: true, secs: 90}); }
  if (await state(MO, T.need('order'), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S.order); await press(c, 'Confirm'); await c.until(MO, S.order, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120); }
  S.moNo = await state(MO, S.order, 'Reference'); await c.lines(MO, S.order, 'By-Products', [{'By-product': N.gly, 'To Produce': 2, 'Unit': 'L'}], {exact: true, secs: 60});
  if (await state(MO, S.order, 'State') !== 'Done') { S.fin = S.fin || await born(MO, S.order, 'Finished Products Transfer'); c.ok('there is a Finished Products Transfer', !!S.fin, S.fin); if (!(await detail(S.fin)).includes('SOAP-01')) await addLot(c, T.need('fin'), N.soap, 20, N.soap1); log('finished detail', await detail(S.fin)); await poll(async () => (await api.find('Stock', '', ['Location', 'Reserved'], {where: {'Product': S.oilV}})).find(r => r.Location === 'WH/Stock'), v => v && num(v.Reserved) === 10, 150); await sleep(45000); await ems.open(MO, S.order); await press(c, 'Produce All'); }
  await c.until(MO, S.order, {'State': 'Done', 'Quantity Producing': 20}, 150); await lotsAre(c, S.soapV, {[N.soap1]: 20}); await lotsAre(c, S.oilV, {[N.oil1]: 0});
}, {limit: 450});
await T.step(4, async c => {
  S.byp = S.byp || await poll(() => born(MO, T.need('order'), 'By-Products Transfer'), v => !!v, 200); c.ok('there is a By-Products Transfer', !!S.byp, S.byp); await sleep(20000);
  const st = await state(TR, T.need('byp')); S.bypWas = S.bypWas || st; log('by-product transfer', st, await detail(S.byp));
  if (st !== 'Done') { await ems.open(TR, S.byp); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length, 40) || [], n = rows.findIndex(r => r.Product === N.gly) + 1;
    if (!(await detail(S.byp)).includes('GLY-01')) { if (n) c.saved('lot on the line that is there', await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': N.gly1})); else await addLot(c, S.byp, N.gly, 2, N.gly1); }
    await sleep(8000); log('before validate', await detail(S.byp)); await ems.open(TR, S.byp); await press(c, 'Validate'); }
  await c.until(TR, S.byp, {'Status': 'Done'}, 200); await lotsAre(c, S.glyV, {[N.gly1]: 2, [N.bought]: 3});
  await sleep(15000); const r = await api.get(MO, S.order, ['Lots Made', 'Lots Used']); log('lots on order', short(r['Lots Made']), '|', short(r['Lots Used']));
  await c.until(MO, S.order, {'Lots Made': v => String(v).includes(N.soap1) && String(v).includes(N.gly1), 'Lots Used': v => String(v).includes(N.oil1)}, 90); await ems.open(MO, S.order); await c.form({'Lots Made': [N.soap1, N.gly1], 'Lots Used': N.oil1});
}, {limit: 450});

// ═══ part 5
const MO = 'Manufacturing Orders', TR = 'Transfers', UB = 'Unbuild Orders', BM = 'Bills of Materials', PR = 'Products', LOT = 'Lots & Serial Numbers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {oil: T.name('Palm Oil'), soap: T.name('Soap Bar'), gly: T.name('Glycerine'), bom: T.name('BOM-SOAP'), doc: T.name('soap parts'), mo: T.name('soap 1'), oil1: T.name('OIL-01'), bought: T.name('GLY-BOUGHT'), soap1: T.name('SOAP-01'), gly1: T.name('GLY-01')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', 'Tracking': 'By Lots', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; await c.rec(PR, S[key], {'Tracking': 'By Lots'}); };
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k.replace(/TEST 26DEC MRP /, '')}`, o[k] || 0, want[k] || 0); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || 'no lot: ' + r.Product} ${num(r.Quantity)}`).sort().join(', ').replace(/TEST 26DEC MRP /g, '');
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} x ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const short = x => String(x || '').replace(/TEST 26DEC MRP /g, '');
await T.step(1, async c => {
  await product(c, 'oil', {'Unit': 'L', 'Cost': 5}); await product(c, 'soap', {'Sales Price': 6}); await product(c, 'gly', {'Unit': 'L', 'Cost': 5});
  if (!S.bill) { await ems.startNew(BM, BM); await ems.fill({'Product': N.soap, 'Reference': N.bom, 'Quantity': 10}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); c.saved('component', await ems.addRow('Components', {'Component': N.oil, 'Quantity': 5})); c.saved('by-product', await ems.addRow('By-products', {'By-product': N.gly, 'Quantity': 1, 'Cost Share (%)': 20})); const r = await ems.submit(); c.saved('bill', r); S.bill = r.rowId; }
  await c.until(BM, T.need('bill'), {'Quantity': 10, 'Unit': 'Units'}, 40); await c.lines(BM, S.bill, 'Components', [{'Component': N.oil, 'Quantity': 5, 'Unit': 'L'}], {exact: true, secs: 40}); await c.lines(BM, S.bill, 'By-products', [{'By-product': N.gly, 'Quantity': 1, 'Unit': 'L', 'Cost Share (%)': 20}], {exact: true, secs: 40});
}, {limit: 400});
await T.step(2, async c => {
  if (!S.rec) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.doc}); await ems.idle(500, 4000); await ems.addRow('Operations', {'Product': N.oil, 'Demand': 10}); await ems.addRow('Operations', {'Product': N.gly, 'Demand': 3}); const r = await ems.submit(); c.saved('receipt', r); S.rec = r.rowId; }
  if (await state(TR, T.need('rec')) === 'Draft') { await sleep(3000); await ems.open(TR, S.rec); await press(c, 'Mark as To Do'); } await c.until(TR, S.rec, {'Status': /Ready|Done/}, 200);
  if (await state(TR, S.rec) !== 'Done') { await sleep(5000); for (const [p, lot] of [[N.oil, N.oil1], [N.gly, N.bought]]) { await ems.open(TR, S.rec); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length >= 2, 40) || [], n = rows.findIndex(r => r.Product === p) + 1; c.saved('lot ' + lot, await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': lot})); await sleep(3000); } await poll(async () => (await api.related(TR, S.rec, 'Detailed Operations', ['Lot/Serial Number'])).filter(r => r['Lot/Serial Number']).length === 2, v => v === true, 150); await sleep(10000); await ems.open(TR, S.rec); await press(c, 'Validate'); } await c.until(TR, S.rec, {'Status': 'Done'}, 200);
  await lotsAre(c, S.oilV, {[N.oil1]: 10}); await lotsAre(c, S.glyV, {[N.bought]: 3});
}, {limit: 400});
await T.step(3, async c => {
  if (!S.order) { await ems.startNew(MO, MO); await ems.fill({'Product': N.soap, 'Quantity To Produce': 20, 'Source': N.mo}); await sleep(2500); const r = await ems.submit(); c.saved('order', r); S.order = r.rowId; await c.lines(MO, S.order, 'Components', [{'Product': N.oil, 'To Consume': 10}], {exact: true, secs: 90}); }
  if (await state(MO, T.need('order'), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S.order); await press(c, 'Confirm'); await c.until(MO, S.order, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120); }
  S.moNo = await state(MO, S.order, 'Reference'); await c.lines(MO, S.order, 'By-Products', [{'By-product': N.gly, 'To Produce': 2, 'Unit': 'L'}], {exact: true, secs: 60});
  if (await state(MO, S.order, 'State') !== 'Done') { S.fin = S.fin || await born(MO, S.order, 'Finished Products Transfer'); c.ok('there is a Finished Products Transfer', !!S.fin, S.fin); if (!(await detail(S.fin)).includes('SOAP-01')) await addLot(c, T.need('fin'), N.soap, 20, N.soap1); log('finished detail', await detail(S.fin)); await poll(async () => (await api.find('Stock', '', ['Location', 'Reserved'], {where: {'Product': S.oilV}})).find(r => r.Location === 'WH/Stock'), v => v && num(v.Reserved) === 10, 150); await sleep(45000); await ems.open(MO, S.order); await press(c, 'Produce All'); }
  await c.until(MO, S.order, {'State': 'Done', 'Quantity Producing': 20}, 150); await lotsAre(c, S.soapV, {[N.soap1]: 20}); await lotsAre(c, S.oilV, {[N.oil1]: 0});
}, {limit: 450});
await T.step(4, async c => {
  S.byp = S.byp || await poll(() => born(MO, T.need('order'), 'By-Products Transfer'), v => !!v, 200); c.ok('there is a By-Products Transfer', !!S.byp, S.byp); await sleep(20000);
  const st = await state(TR, T.need('byp')); S.bypWas = S.bypWas || st; log('by-product transfer', st, await detail(S.byp));
  if (st !== 'Done') { await ems.open(TR, S.byp); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length, 40) || [], n = rows.findIndex(r => r.Product === N.gly) + 1;
    if (!(await detail(S.byp)).includes('GLY-01')) { if (n) c.saved('lot on the line that is there', await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': N.gly1})); else await addLot(c, S.byp, N.gly, 2, N.gly1); }
    await sleep(8000); log('before validate', await detail(S.byp)); await ems.open(TR, S.byp); await press(c, 'Validate'); }
  await c.until(TR, S.byp, {'Status': 'Done'}, 200); await lotsAre(c, S.glyV, {[N.gly1]: 2, [N.bought]: 3});
  await sleep(15000); const r = await api.get(MO, S.order, ['Lots Made', 'Lots Used']); log('lots on order', short(r['Lots Made']), '|', short(r['Lots Used']));
  await c.until(MO, S.order, {'Lots Made': v => String(v).includes(N.soap1) && String(v).includes(N.gly1), 'Lots Used': v => String(v).includes(N.oil1)}, 90); await ems.open(MO, S.order); await c.form({'Lots Made': [N.soap1, N.gly1], 'Lots Used': N.oil1});
}, {limit: 450});

// ═══ part 6
const MO = 'Manufacturing Orders', TR = 'Transfers', UB = 'Unbuild Orders', BM = 'Bills of Materials', PR = 'Products', LOT = 'Lots & Serial Numbers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {oil: T.name('Palm Oil'), soap: T.name('Soap Bar'), gly: T.name('Glycerine'), bom: T.name('BOM-SOAP'), doc: T.name('soap parts'), mo: T.name('soap 1'), oil1: T.name('OIL-01'), bought: T.name('GLY-BOUGHT'), soap1: T.name('SOAP-01'), gly1: T.name('GLY-01')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', 'Tracking': 'By Lots', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; await c.rec(PR, S[key], {'Tracking': 'By Lots'}); };
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k.replace(/TEST 26DEC MRP /, '')}`, o[k] || 0, want[k] || 0); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || 'no lot: ' + r.Product} ${num(r.Quantity)}`).sort().join(', ').replace(/TEST 26DEC MRP /g, '');
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} x ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const short = x => String(x || '').replace(/TEST 26DEC MRP /g, '');
await T.step(1, async c => {
  await product(c, 'oil', {'Unit': 'L', 'Cost': 5}); await product(c, 'soap', {'Sales Price': 6}); await product(c, 'gly', {'Unit': 'L', 'Cost': 5});
  if (!S.bill) { await ems.startNew(BM, BM); await ems.fill({'Product': N.soap, 'Reference': N.bom, 'Quantity': 10}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); c.saved('component', await ems.addRow('Components', {'Component': N.oil, 'Quantity': 5})); c.saved('by-product', await ems.addRow('By-products', {'By-product': N.gly, 'Quantity': 1, 'Cost Share (%)': 20})); const r = await ems.submit(); c.saved('bill', r); S.bill = r.rowId; }
  await c.until(BM, T.need('bill'), {'Quantity': 10, 'Unit': 'Units'}, 40); await c.lines(BM, S.bill, 'Components', [{'Component': N.oil, 'Quantity': 5, 'Unit': 'L'}], {exact: true, secs: 40}); await c.lines(BM, S.bill, 'By-products', [{'By-product': N.gly, 'Quantity': 1, 'Unit': 'L', 'Cost Share (%)': 20}], {exact: true, secs: 40});
}, {limit: 400});
await T.step(2, async c => {
  if (!S.rec) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.doc}); await ems.idle(500, 4000); await ems.addRow('Operations', {'Product': N.oil, 'Demand': 10}); await ems.addRow('Operations', {'Product': N.gly, 'Demand': 3}); const r = await ems.submit(); c.saved('receipt', r); S.rec = r.rowId; }
  if (await state(TR, T.need('rec')) === 'Draft') { await sleep(3000); await ems.open(TR, S.rec); await press(c, 'Mark as To Do'); } await c.until(TR, S.rec, {'Status': /Ready|Done/}, 200);
  if (await state(TR, S.rec) !== 'Done') { await sleep(5000); for (const [p, lot] of [[N.oil, N.oil1], [N.gly, N.bought]]) { await ems.open(TR, S.rec); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length >= 2, 40) || [], n = rows.findIndex(r => r.Product === p) + 1; c.saved('lot ' + lot, await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': lot})); await sleep(3000); } await ems.open(TR, S.rec); await press(c, 'Validate'); } await c.until(TR, S.rec, {'Status': 'Done'}, 200);
  await lotsAre(c, S.oilV, {[N.oil1]: 10}); await lotsAre(c, S.glyV, {[N.bought]: 3});
}, {limit: 400});
await T.step(3, async c => {
  if (!S.order) { await ems.startNew(MO, MO); await ems.fill({'Product': N.soap, 'Quantity To Produce': 20, 'Source': N.mo}); await sleep(2500); const r = await ems.submit(); c.saved('order', r); S.order = r.rowId; await c.lines(MO, S.order, 'Components', [{'Product': N.oil, 'To Consume': 10}], {exact: true, secs: 90}); }
  if (await state(MO, T.need('order'), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S.order); await press(c, 'Confirm'); await c.until(MO, S.order, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120); }
  S.moNo = await state(MO, S.order, 'Reference'); await c.lines(MO, S.order, 'By-Products', [{'By-product': N.gly, 'To Produce': 2, 'Unit': 'L'}], {exact: true, secs: 60});
  if (await state(MO, S.order, 'State') !== 'Done') { S.fin = S.fin || await born(MO, S.order, 'Finished Products Transfer'); c.ok('there is a Finished Products Transfer', !!S.fin, S.fin); if (!(await detail(S.fin)).includes('SOAP-01')) await addLot(c, T.need('fin'), N.soap, 20, N.soap1); log('finished detail', await detail(S.fin)); await poll(async () => (await api.find('Stock', '', ['Location', 'Reserved'], {where: {'Product': S.oilV}})).find(r => r.Location === 'WH/Stock'), v => v && num(v.Reserved) === 10, 150); await sleep(45000); await ems.open(MO, S.order); await press(c, 'Produce All'); }
  await c.until(MO, S.order, {'State': 'Done', 'Quantity Producing': 20}, 150); await lotsAre(c, S.soapV, {[N.soap1]: 20}); await lotsAre(c, S.oilV, {[N.oil1]: 0});
}, {limit: 450});
await T.step(4, async c => {
  S.byp = S.byp || await poll(() => born(MO, T.need('order'), 'By-Products Transfer'), v => !!v, 200); c.ok('there is a By-Products Transfer', !!S.byp, S.byp); await sleep(20000);
  const st = await state(TR, T.need('byp')); S.bypWas = S.bypWas || st; log('by-product transfer', st, await detail(S.byp));
  if (st !== 'Done') { await ems.open(TR, S.byp); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length, 40) || [], n = rows.findIndex(r => r.Product === N.gly) + 1;
    if (!(await detail(S.byp)).includes('GLY-01')) { if (n) c.saved('lot on the line that is there', await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': N.gly1})); else await addLot(c, S.byp, N.gly, 2, N.gly1); }
    await sleep(8000); log('before validate', await detail(S.byp)); await ems.open(TR, S.byp); await press(c, 'Validate'); }
  await c.until(TR, S.byp, {'Status': 'Done'}, 200); await lotsAre(c, S.glyV, {[N.gly1]: 2, [N.bought]: 3});
  await sleep(15000); const r = await api.get(MO, S.order, ['Lots Made', 'Lots Used']); log('lots on order', short(r['Lots Made']), '|', short(r['Lots Used']));
  await c.until(MO, S.order, {'Lots Made': v => String(v).includes(N.soap1) && String(v).includes(N.gly1), 'Lots Used': v => String(v).includes(N.oil1)}, 90); await ems.open(MO, S.order); await c.form({'Lots Made': [N.soap1, N.gly1], 'Lots Used': N.oil1});
}, {limit: 450});

// ═══ part 7
const MO = 'Manufacturing Orders', TR = 'Transfers', UB = 'Unbuild Orders', BM = 'Bills of Materials', PR = 'Products', LOT = 'Lots & Serial Numbers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {oil: T.name('Palm Oil'), soap: T.name('Soap Bar'), gly: T.name('Glycerine'), bom: T.name('BOM-SOAP'), doc: T.name('soap parts'), mo: T.name('soap 1'), oil1: T.name('OIL-01'), bought: T.name('GLY-BOUGHT'), soap1: T.name('SOAP-01'), gly1: T.name('GLY-01')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', 'Tracking': 'By Lots', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; await c.rec(PR, S[key], {'Tracking': 'By Lots'}); };
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k.replace(/TEST 26DEC MRP /, '')}`, o[k] || 0, want[k] || 0); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || 'no lot: ' + r.Product} ${num(r.Quantity)}`).sort().join(', ').replace(/TEST 26DEC MRP /g, '');
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} x ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const short = x => String(x || '').replace(/TEST 26DEC MRP /g, '');
await T.step(1, async c => {
  await product(c, 'oil', {'Unit': 'L', 'Cost': 5}); await product(c, 'soap', {'Sales Price': 6}); await product(c, 'gly', {'Unit': 'L', 'Cost': 5});
  if (!S.bill) { await ems.startNew(BM, BM); await ems.fill({'Product': N.soap, 'Reference': N.bom, 'Quantity': 10}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); c.saved('component', await ems.addRow('Components', {'Component': N.oil, 'Quantity': 5})); c.saved('by-product', await ems.addRow('By-products', {'By-product': N.gly, 'Quantity': 1, 'Cost Share (%)': 20})); const r = await ems.submit(); c.saved('bill', r); S.bill = r.rowId; }
  await c.until(BM, T.need('bill'), {'Quantity': 10, 'Unit': 'Units'}, 40); await c.lines(BM, S.bill, 'Components', [{'Component': N.oil, 'Quantity': 5, 'Unit': 'L'}], {exact: true, secs: 40}); await c.lines(BM, S.bill, 'By-products', [{'By-product': N.gly, 'Quantity': 1, 'Unit': 'L', 'Cost Share (%)': 20}], {exact: true, secs: 40});
}, {limit: 400});
await T.step(2, async c => {
  if (!S.rec) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.doc}); await ems.idle(500, 4000); await ems.addRow('Operations', {'Product': N.oil, 'Demand': 10}); await ems.addRow('Operations', {'Product': N.gly, 'Demand': 3}); const r = await ems.submit(); c.saved('receipt', r); S.rec = r.rowId; }
  if (await state(TR, T.need('rec')) === 'Draft') { await sleep(3000); await ems.open(TR, S.rec); await press(c, 'Mark as To Do'); } await c.until(TR, S.rec, {'Status': /Ready|Done/}, 200);
  if (await state(TR, S.rec) !== 'Done') { await sleep(5000); for (const [p, lot] of [[N.oil, N.oil1], [N.gly, N.bought]]) { await ems.open(TR, S.rec); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length >= 2, 40) || [], n = rows.findIndex(r => r.Product === p) + 1; c.saved('lot ' + lot, await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': lot})); await sleep(3000); } await ems.open(TR, S.rec); await press(c, 'Validate'); } await c.until(TR, S.rec, {'Status': 'Done'}, 200);
  await lotsAre(c, S.oilV, {[N.oil1]: 10}); await lotsAre(c, S.glyV, {[N.bought]: 3});
}, {limit: 400});
await T.step(3, async c => {
  if (!S.order) { await ems.startNew(MO, MO); await ems.fill({'Product': N.soap, 'Quantity To Produce': 20, 'Source': N.mo}); await sleep(2500); const r = await ems.submit(); c.saved('order', r); S.order = r.rowId; await c.lines(MO, S.order, 'Components', [{'Product': N.oil, 'To Consume': 10}], {exact: true, secs: 90}); }
  if (await state(MO, T.need('order'), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S.order); await press(c, 'Confirm'); await c.until(MO, S.order, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120); }
  S.moNo = await state(MO, S.order, 'Reference'); await c.lines(MO, S.order, 'By-Products', [{'By-product': N.gly, 'To Produce': 2, 'Unit': 'L'}], {exact: true, secs: 60});
  if (await state(MO, S.order, 'State') !== 'Done') { S.fin = S.fin || await born(MO, S.order, 'Finished Products Transfer'); c.ok('there is a Finished Products Transfer', !!S.fin, S.fin); if (!(await detail(S.fin)).includes('SOAP-01')) await addLot(c, T.need('fin'), N.soap, 20, N.soap1); log('finished detail', await detail(S.fin)); await poll(async () => (await api.find('Stock', '', ['Location', 'Reserved'], {where: {'Product': S.oilV}})).find(r => r.Location === 'WH/Stock'), v => v && num(v.Reserved) === 10, 150); await sleep(45000); await ems.open(MO, S.order); await press(c, 'Produce All'); }
  await c.until(MO, S.order, {'State': 'Done', 'Quantity Producing': 20}, 150); await lotsAre(c, S.soapV, {[N.soap1]: 20}); await lotsAre(c, S.oilV, {[N.oil1]: 0});
}, {limit: 450});
await T.step(4, async c => {
  S.byp = S.byp || await born(MO, T.need('order'), 'By-Products Transfer'); c.ok('there is a By-Products Transfer', !!S.byp, S.byp); await sleep(20000);
  const st = await state(TR, T.need('byp')); S.bypWas = S.bypWas || st; log('by-product transfer', st, await detail(S.byp));
  if (st !== 'Done') { if (!(await detail(S.byp)).includes('GLY-01')) await addLot(c, S.byp, N.gly, 2, N.gly1); await sleep(4000); log('before validate', await detail(S.byp)); await ems.open(TR, S.byp); await press(c, 'Validate'); }
  await c.until(TR, S.byp, {'Status': 'Done'}, 120); await lotsAre(c, S.glyV, {[N.gly1]: 2, [N.bought]: 3});
  await sleep(15000); const r = await api.get(MO, S.order, ['Lots Made', 'Lots Used']); log('lots on order', short(r['Lots Made']), '|', short(r['Lots Used']));
  await c.until(MO, S.order, {'Lots Made': v => String(v).includes(N.soap1) && String(v).includes(N.gly1), 'Lots Used': v => String(v).includes(N.oil1)}, 90); await ems.open(MO, S.order); await c.form({'Lots Made': [N.soap1, N.gly1], 'Lots Used': N.oil1});
}, {limit: 450});

// ═══ part 8
const MO = 'Manufacturing Orders', TR = 'Transfers', UB = 'Unbuild Orders', BM = 'Bills of Materials', PR = 'Products', LOT = 'Lots & Serial Numbers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {oil: T.name('Palm Oil'), soap: T.name('Soap Bar'), gly: T.name('Glycerine'), bom: T.name('BOM-SOAP'), doc: T.name('soap parts'), mo: T.name('soap 1'), oil1: T.name('OIL-01'), bought: T.name('GLY-BOUGHT'), soap1: T.name('SOAP-01'), gly1: T.name('GLY-01')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', 'Tracking': 'By Lots', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; await c.rec(PR, S[key], {'Tracking': 'By Lots'}); };
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k.replace(/TEST 26DEC MRP /, '')}`, o[k] || 0, want[k] || 0); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || 'no lot: ' + r.Product} ${num(r.Quantity)}`).sort().join(', ').replace(/TEST 26DEC MRP /g, '');
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} x ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const short = x => String(x || '').replace(/TEST 26DEC MRP /g, '');
await T.step(1, async c => {
  await product(c, 'oil', {'Unit': 'L', 'Cost': 5}); await product(c, 'soap', {'Sales Price': 6}); await product(c, 'gly', {'Unit': 'L', 'Cost': 5});
  if (!S.bill) { await ems.startNew(BM, BM); await ems.fill({'Product': N.soap, 'Reference': N.bom, 'Quantity': 10}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); c.saved('component', await ems.addRow('Components', {'Component': N.oil, 'Quantity': 5})); c.saved('by-product', await ems.addRow('By-products', {'By-product': N.gly, 'Quantity': 1, 'Cost Share (%)': 20})); const r = await ems.submit(); c.saved('bill', r); S.bill = r.rowId; }
  await c.until(BM, T.need('bill'), {'Quantity': 10, 'Unit': 'Units'}, 40); await c.lines(BM, S.bill, 'Components', [{'Component': N.oil, 'Quantity': 5, 'Unit': 'L'}], {exact: true, secs: 40}); await c.lines(BM, S.bill, 'By-products', [{'By-product': N.gly, 'Quantity': 1, 'Unit': 'L', 'Cost Share (%)': 20}], {exact: true, secs: 40});
}, {limit: 400});
await T.step(2, async c => {
  if (!S.rec) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.doc}); await ems.idle(500, 4000); await ems.addRow('Operations', {'Product': N.oil, 'Demand': 10}); await ems.addRow('Operations', {'Product': N.gly, 'Demand': 3}); const r = await ems.submit(); c.saved('receipt', r); S.rec = r.rowId; }
  if (await state(TR, T.need('rec')) === 'Draft') { await sleep(3000); await ems.open(TR, S.rec); await press(c, 'Mark as To Do'); } await c.until(TR, S.rec, {'Status': /Ready|Done/}, 200);
  if (await state(TR, S.rec) !== 'Done') { await sleep(5000); for (const [p, lot] of [[N.oil, N.oil1], [N.gly, N.bought]]) { await ems.open(TR, S.rec); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length >= 2, 40) || [], n = rows.findIndex(r => r.Product === p) + 1; c.saved('lot ' + lot, await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': lot})); await sleep(3000); } await ems.open(TR, S.rec); await press(c, 'Validate'); } await c.until(TR, S.rec, {'Status': 'Done'}, 200);
  await lotsAre(c, S.oilV, {[N.oil1]: 10}); await lotsAre(c, S.glyV, {[N.bought]: 3});
}, {limit: 400});
await T.step(3, async c => {
  if (!S.order) { await ems.startNew(MO, MO); await ems.fill({'Product': N.soap, 'Quantity To Produce': 20, 'Source': N.mo}); await sleep(2500); const r = await ems.submit(); c.saved('order', r); S.order = r.rowId; await c.lines(MO, S.order, 'Components', [{'Product': N.oil, 'To Consume': 10}], {exact: true, secs: 90}); }
  if (await state(MO, T.need('order'), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S.order); await press(c, 'Confirm'); await c.until(MO, S.order, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120); }
  S.moNo = await state(MO, S.order, 'Reference'); await c.lines(MO, S.order, 'By-Products', [{'By-product': N.gly, 'To Produce': 2, 'Unit': 'L'}], {exact: true, secs: 60});
  if (await state(MO, S.order, 'State') !== 'Done') { S.fin = S.fin || await born(MO, S.order, 'Finished Products Transfer'); c.ok('there is a Finished Products Transfer', !!S.fin, S.fin); if (!(await detail(S.fin)).includes('SOAP-01')) await addLot(c, T.need('fin'), N.soap, 20, N.soap1); log('finished detail', await detail(S.fin)); await poll(async () => (await api.find('Stock', '', ['Location', 'Reserved'], {where: {'Product': S.oilV}})).find(r => r.Location === 'WH/Stock'), v => v && num(v.Reserved) === 10, 150); await sleep(45000); await ems.open(MO, S.order); await press(c, 'Produce All'); }
  await c.until(MO, S.order, {'State': 'Done', 'Quantity Producing': 20}, 150); await lotsAre(c, S.soapV, {[N.soap1]: 20}); await lotsAre(c, S.oilV, {[N.oil1]: 0});
}, {limit: 450});
await T.step(4, async c => {
  S.byp = S.byp || await born(MO, T.need('order'), 'By-Products Transfer'); c.ok('there is a By-Products Transfer', !!S.byp, S.byp); await sleep(20000);
  const st = await state(TR, T.need('byp')); S.bypWas = S.bypWas || st; log('by-product transfer', st, await detail(S.byp));
  if (st !== 'Done') { if (!(await detail(S.byp)).includes('GLY-01')) await addLot(c, S.byp, N.gly, 2, N.gly1); await sleep(4000); log('before validate', await detail(S.byp)); await ems.open(TR, S.byp); await press(c, 'Validate'); }
  await c.until(TR, S.byp, {'Status': 'Done'}, 120); await lotsAre(c, S.glyV, {[N.gly1]: 2, [N.bought]: 3});
  await sleep(15000); const r = await api.get(MO, S.order, ['Lots Made', 'Lots Used']); log('lots on order', short(r['Lots Made']), '|', short(r['Lots Used']));
  await c.until(MO, S.order, {'Lots Made': v => String(v).includes(N.soap1) && String(v).includes(N.gly1), 'Lots Used': v => String(v).includes(N.oil1)}, 90); await ems.open(MO, S.order); await c.form({'Lots Made': [N.soap1, N.gly1], 'Lots Used': N.oil1});
}, {limit: 450});

// ═══ part 9
const MO = 'Manufacturing Orders', TR = 'Transfers', UB = 'Unbuild Orders', BM = 'Bills of Materials', PR = 'Products', LOT = 'Lots & Serial Numbers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {oil: T.name('Palm Oil'), soap: T.name('Soap Bar'), gly: T.name('Glycerine'), bom: T.name('BOM-SOAP'), doc: T.name('soap parts'), mo: T.name('soap 1'), oil1: T.name('OIL-01'), bought: T.name('GLY-BOUGHT'), soap1: T.name('SOAP-01'), gly1: T.name('GLY-01')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', 'Tracking': 'By Lots', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; await c.rec(PR, S[key], {'Tracking': 'By Lots'}); };
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k.replace(/TEST 26DEC MRP /, '')}`, o[k] || 0, want[k] || 0); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || 'no lot: ' + r.Product} ${num(r.Quantity)}`).sort().join(', ').replace(/TEST 26DEC MRP /g, '');
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} x ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const short = x => String(x || '').replace(/TEST 26DEC MRP /g, '');
await T.step(1, async c => {
  await product(c, 'oil', {'Unit': 'L', 'Cost': 5}); await product(c, 'soap', {'Sales Price': 6}); await product(c, 'gly', {'Unit': 'L', 'Cost': 5});
  if (!S.bill) { await ems.startNew(BM, BM); await ems.fill({'Product': N.soap, 'Reference': N.bom, 'Quantity': 10}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); c.saved('component', await ems.addRow('Components', {'Component': N.oil, 'Quantity': 5})); c.saved('by-product', await ems.addRow('By-products', {'By-product': N.gly, 'Quantity': 1, 'Cost Share (%)': 20})); const r = await ems.submit(); c.saved('bill', r); S.bill = r.rowId; }
  await c.until(BM, T.need('bill'), {'Quantity': 10, 'Unit': 'Units'}, 40); await c.lines(BM, S.bill, 'Components', [{'Component': N.oil, 'Quantity': 5, 'Unit': 'L'}], {exact: true, secs: 40}); await c.lines(BM, S.bill, 'By-products', [{'By-product': N.gly, 'Quantity': 1, 'Unit': 'L', 'Cost Share (%)': 20}], {exact: true, secs: 40});
}, {limit: 400});
await T.step(2, async c => {
  if (!S.rec) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.doc}); await ems.idle(500, 4000); await ems.addRow('Operations', {'Product': N.oil, 'Demand': 10}); await ems.addRow('Operations', {'Product': N.gly, 'Demand': 3}); const r = await ems.submit(); c.saved('receipt', r); S.rec = r.rowId; }
  if (await state(TR, T.need('rec')) === 'Draft') { await sleep(3000); await ems.open(TR, S.rec); await press(c, 'Mark as To Do'); } await c.until(TR, S.rec, {'Status': /Ready|Done/}, 90);
  if (await state(TR, S.rec) !== 'Done') { await sleep(5000); for (const [p, lot] of [[N.oil, N.oil1], [N.gly, N.bought]]) { await ems.open(TR, S.rec); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length >= 2, 40) || [], n = rows.findIndex(r => r.Product === p) + 1; c.saved('lot ' + lot, await ems.editRow('Detailed Operations', n, {'Lot/Serial Number Name': lot})); await sleep(3000); } await ems.open(TR, S.rec); await press(c, 'Validate'); } await c.until(TR, S.rec, {'Status': 'Done'}, 120);
  await lotsAre(c, S.oilV, {[N.oil1]: 10}); await lotsAre(c, S.glyV, {[N.bought]: 3});
}, {limit: 400});
await T.step(3, async c => {
  if (!S.order) { await ems.startNew(MO, MO); await ems.fill({'Product': N.soap, 'Quantity To Produce': 20, 'Source': N.mo}); await sleep(2500); const r = await ems.submit(); c.saved('order', r); S.order = r.rowId; await c.lines(MO, S.order, 'Components', [{'Product': N.oil, 'To Consume': 10}], {exact: true, secs: 90}); }
  if (await state(MO, T.need('order'), 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S.order); await press(c, 'Confirm'); await c.until(MO, S.order, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120); }
  S.moNo = await state(MO, S.order, 'Reference'); await c.lines(MO, S.order, 'By-Products', [{'By-product': N.gly, 'To Produce': 2, 'Unit': 'L'}], {exact: true, secs: 60});
  if (await state(MO, S.order, 'State') !== 'Done') { S.fin = S.fin || await born(MO, S.order, 'Finished Products Transfer'); c.ok('there is a Finished Products Transfer', !!S.fin, S.fin); if (!(await detail(S.fin)).includes('SOAP-01')) await addLot(c, T.need('fin'), N.soap, 20, N.soap1); await sleep(5000); log('finished detail', await detail(S.fin)); await ems.open(MO, S.order); await press(c, 'Produce All'); }
  await c.until(MO, S.order, {'State': 'Done', 'Quantity Producing': 20}, 150); await lotsAre(c, S.soapV, {[N.soap1]: 20}); await lotsAre(c, S.oilV, {[N.oil1]: 0});
}, {limit: 450});
await T.step(4, async c => {
  S.byp = S.byp || await born(MO, T.need('order'), 'By-Products Transfer'); c.ok('there is a By-Products Transfer', !!S.byp, S.byp); await sleep(20000);
  const st = await state(TR, T.need('byp')); S.bypWas = S.bypWas || st; log('by-product transfer', st, await detail(S.byp));
  if (st !== 'Done') { if (!(await detail(S.byp)).includes('GLY-01')) await addLot(c, S.byp, N.gly, 2, N.gly1); await sleep(4000); log('before validate', await detail(S.byp)); await ems.open(TR, S.byp); await press(c, 'Validate'); }
  await c.until(TR, S.byp, {'Status': 'Done'}, 120); await lotsAre(c, S.glyV, {[N.gly1]: 2, [N.bought]: 3});
  await sleep(15000); const r = await api.get(MO, S.order, ['Lots Made', 'Lots Used']); log('lots on order', short(r['Lots Made']), '|', short(r['Lots Used']));
  await c.until(MO, S.order, {'Lots Made': v => String(v).includes(N.soap1) && String(v).includes(N.gly1), 'Lots Used': v => String(v).includes(N.oil1)}, 90); await ems.open(MO, S.order); await c.form({'Lots Made': [N.soap1, N.gly1], 'Lots Used': N.oil1});
}, {limit: 450});

// ═══ part 10


// ═══ part 11
const MO = 'Manufacturing Orders', TR = 'Transfers', UB = 'Unbuild Orders', BM = 'Bills of Materials', PR = 'Products', LOT = 'Lots & Serial Numbers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {oil: T.name('Palm Oil'), soap: T.name('Soap Bar'), gly: T.name('Glycerine'), bom: T.name('BOM-SOAP'), doc: T.name('soap parts'), mo: T.name('soap 1'), oil1: T.name('OIL-01'), bought: T.name('GLY-BOUGHT'), soap1: T.name('SOAP-01'), gly1: T.name('GLY-01')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', 'Tracking': 'By Lots', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; await c.rec(PR, S[key], {'Tracking': 'By Lots'}); };
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k.replace(/TEST 26DEC MRP /, '')}`, o[k] || 0, want[k] || 0); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || 'no lot: ' + r.Product} ${num(r.Quantity)}`).sort().join(', ').replace(/TEST 26DEC MRP /g, '');
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} x ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const short = x => String(x || '').replace(/TEST 26DEC MRP /g, '');
const moveOf = async (v, secs = 90) => poll(async () => (await api.find('Stock Moves', '', ['Status', 'Value', 'Unit Cost', 'Quantity', 'Production Order for finished products'], {where: {'Product': v}, pageSize: 50})).find(r => r.Status === 'Done' && (r['Production Order for finished products'] === S.moNo || num(r.Quantity) === 2) && r.Value), v => !!v, secs);
await T.step(5, async c => {
  await c.until(MO, T.need('order'), {'Real Cost': 50, 'Real Cost of Components': 50}, 90); await sleep(60000);
  const soap = await moveOf(S.soapV), gly = await moveOf(S.glyV, 120); log('values', JSON.stringify([soap?.Value, soap?.['Unit Cost'], gly?.Value, gly?.['Unit Cost']]));
  c.eq('value of the 20 bars', soap?.Value, 40); c.eq('one bar', soap?.['Unit Cost'], 2); c.eq('value of 2 L glycerine', gly?.Value, 10);
}, {limit: 420});
await T.step(6, async c => {
  if (!S.ub) { await ems.startNew(UB, UB); await ems.fill({'Manufacturing Order': T.need('moNo')}); await poll(() => ems.value('Product'), v => !!v, 30); await sleep(2000); await ems.fill({'Quantity': 10, 'Lot/Serial Number': N.soap1}); await ems.idle(800, 6000); const r = await ems.submit(); c.saved('unbuild order', r); S.ub = r.rowId; }
  if (await state(UB, T.need('ub')) !== 'Done') { await sleep(8000); await ems.open(UB, S.ub); await press(c, 'Unbuild'); }
  await c.until(UB, S.ub, {'Status': 'Done', 'Quantity': 10}, 200); S.ubNo = await state(UB, S.ub, 'Reference');
  await lotsAre(c, S.soapV, {[N.soap1]: 10}, 150); await lotsAre(c, S.glyV, {[N.gly1]: 1, [N.bought]: 3}, 120); await lotsAre(c, S.oilV, {[N.oil1]: 5}, 120);
}, {limit: 450});
await T.step(7, async c => {
  const lotId = async (name, v) => (await api.find(LOT, '', ['Lot/Serial Number', 'Product'], {where: {'Product': v}})).find(r => r['Lot/Serial Number'] === name)?._rowid;
  const listed = async (table, re) => { const r = await poll(() => ems.rows(table), v => v && v.length, 40) || []; return [...new Set(r.map(x => (JSON.stringify(x).match(re) || [''])[0]))].filter(Boolean).sort().join(', '); };
  const ubs = async (lot) => { const r = await poll(() => ems.rows('Unbuild Orders'), v => v && v.length, 40) || []; c.ok(`unbuild order listed on ${short(lot)}`, JSON.stringify(r).includes(T.need('ubNo')), JSON.stringify(r).slice(0, 200)); };
  const MORE = /WH\/MO\/\d+/;
  await ems.open(LOT, await lotId(N.oil1, S.oilV)); c.eq('OIL-01 is used in', await listed('Used In', MORE), S.moNo); await ubs(N.oil1); await ems.shot('lot-oil');
  await ems.open(MO, S.order); await c.form({'Lots Made': [N.soap1, N.gly1], 'Lots Used': N.oil1});
  await ems.open(LOT, await lotId(N.gly1, S.glyV)); c.eq('GLY-01 is made in', await listed('Made In', MORE), S.moNo); await ubs(N.gly1); await ems.shot('lot-gly');
  await ems.open(LOT, await lotId(N.soap1, S.soapV)); c.eq('SOAP-01 is made in', await listed('Made In', MORE), S.moNo); await ubs(N.soap1);
}, {limit: 420});

// ═══ part 12
// ═══ part 2
const MO = 'Manufacturing Orders', TR = 'Transfers', UB = 'Unbuild Orders', BM = 'Bills of Materials', PR = 'Products', LOT = 'Lots & Serial Numbers', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const M = T.from('E2E-MRP-01').names;
S.names = S.names || {oil: T.name('Palm Oil'), soap: T.name('Soap Bar'), gly: T.name('Glycerine'), bom: T.name('BOM-SOAP'), doc: T.name('soap parts'), mo: T.name('soap 1'), oil1: T.name('OIL-01'), bought: T.name('GLY-BOUGHT'), soap1: T.name('SOAP-01'), gly1: T.name('GLY-01')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create(PR, {'Name': N[key], 'Category': M.category, 'Track Inventory': 'on', 'Tracking': 'By Lots', ...v}, PR); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines(PR, T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; await c.rec(PR, S[key], {'Tracking': 'By Lots'}); };
const byLot = async v => { const o = {}; for (const r of await api.find('Stock', '', ['Location', 'Lot/Serial Number', 'On Hand'], {where: {'Product': v}, pageSize: 100})) if (/WH\/Stock/.test(r.Location)) { const k = r['Lot/Serial Number'] || 'no lot'; o[k] = Math.round(((o[k] || 0) + num(r['On Hand'])) * 1e4) / 1e4; } return o; };
const lotsAre = async (c, v, want, secs = 90) => { const all = o => [...new Set([...Object.keys(want), ...Object.keys(o || {})])], good = o => o && all(o).every(k => Math.abs((o[k] || 0) - (want[k] || 0)) < 0.0051), o = await poll(() => byLot(v), good, secs) || {}; for (const k of all(o)) if (k in want || o[k]) c.eq(`On Hand of ${k.replace(/TEST 26DEC MRP /, '')}`, o[k] || 0, want[k] || 0); };
const detail = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity', 'Lot/Serial Number'])).filter(r => num(r.Quantity)).map(r => `${r['Lot/Serial Number'] || 'no lot: ' + r.Product} ${num(r.Quantity)}`).sort().join(', ').replace(/TEST 26DEC MRP /g, '');
const addLot = async (c, id, p, q, lot) => { await ems.open(TR, id); c.saved(`line ${q} x ${lot}`, await ems.addRow('Detailed Operations', {'Product': p, 'Quantity': q, 'Lot/Serial Number Name': lot})); };
const short = x => String(x || '').replace(/TEST 26DEC MRP /g, '');
const moveOf = async (v, secs = 90) => poll(async () => (await api.find('Stock Moves', '', ['Status', 'Value', 'Unit Cost', 'Quantity', 'Production Order for finished products'], {where: {'Product': v}, pageSize: 50})).find(r => r.Status === 'Done' && (r['Production Order for finished products'] === S.moNo || num(r.Quantity) === 2) && r.Value), v => !!v, secs);
await T.step(5, async c => {
  await c.until(MO, T.need('order'), {'Real Cost': 50, 'Real Cost of Components': 50}, 90); await sleep(60000);
  const soap = await moveOf(S.soapV), gly = await moveOf(S.glyV, 120); log('values', JSON.stringify([soap?.Value, soap?.['Unit Cost'], gly?.Value, gly?.['Unit Cost']]));
  c.eq('value of the 20 bars', soap?.Value, 40); c.eq('one bar', soap?.['Unit Cost'], 2); c.eq('value of 2 L glycerine', gly?.Value, 10);
}, {limit: 420});
await T.step(6, async c => {
  if (!S.ub) { await ems.startNew(UB, UB); await ems.fill({'Manufacturing Order': T.need('moNo')}); await poll(() => ems.value('Product'), v => !!v, 30); await sleep(2000); await ems.fill({'Quantity': 10, 'Lot/Serial Number': N.soap1}); await ems.idle(800, 6000); const r = await ems.submit(); c.saved('unbuild order', r); S.ub = r.rowId; }
  if (await state(UB, T.need('ub')) !== 'Done') { await sleep(8000); await ems.open(UB, S.ub); await press(c, 'Unbuild'); }
  await c.until(UB, S.ub, {'Status': 'Done', 'Quantity': 10}, 200); S.ubNo = await state(UB, S.ub, 'Reference');
  await lotsAre(c, S.soapV, {[N.soap1]: 10}, 150); await lotsAre(c, S.glyV, {[N.gly1]: 1, [N.bought]: 3}, 120); await lotsAre(c, S.oilV, {[N.oil1]: 5}, 120);
}, {limit: 450});
await T.step(7, async c => {
  const lotId = async (name, v) => (await api.find(LOT, '', ['Lot/Serial Number', 'Product'], {where: {'Product': v}})).find(r => r['Lot/Serial Number'] === name)?._rowid;
  const listed = async (table, re) => { const r = await poll(() => ems.rows(table), v => v && v.length, 40) || []; return [...new Set(r.map(x => (JSON.stringify(x).match(re) || [''])[0]))].filter(Boolean).sort().join(', '); };
  const ubs = async (lot) => { const r = await poll(() => ems.rows('Unbuild Orders'), v => v && v.length, 40) || []; c.ok(`unbuild order listed on ${short(lot)}`, JSON.stringify(r).includes(T.need('ubNo')), JSON.stringify(r).slice(0, 200)); };
  const MORE = /WH\/MO\/\d+/;
  await ems.open(LOT, await lotId(N.oil1, S.oilV)); c.eq('OIL-01 is used in', await listed('Used In', MORE), S.moNo); await ubs(N.oil1); await ems.shot('lot-oil');
  await ems.open(MO, S.order); await c.form({'Lots Made': [N.soap1, N.gly1], 'Lots Used': N.oil1});
  await ems.open(LOT, await lotId(N.gly1, S.glyV)); c.eq('GLY-01 is made in', await listed('Made In', MORE), S.moNo); await ubs(N.gly1); await ems.shot('lot-gly');
  await ems.open(LOT, await lotId(N.soap1, S.soapV)); c.eq('SOAP-01 is made in', await listed('Made In', MORE), S.moNo); await ubs(N.soap1);
}, {limit: 420});
