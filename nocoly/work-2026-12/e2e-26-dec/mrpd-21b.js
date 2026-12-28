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
