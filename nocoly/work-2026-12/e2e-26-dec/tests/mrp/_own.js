// Own goods and own recipe for a flow that lives on stock: the same as E2E-MRP-01 makes, so that no other flow takes its parts.
// The category and the two work centers stay those of E2E-MRP-01.
const GOODS = [['top', 'Top', {'Cost': 50}], ['leg', 'Leg', {'Cost': 8}], ['screw', 'Screw', {'Cost': 0.1}], ['varnish', 'Varnish', {'Unit': 'L', 'Cost': 20}], ['pad', 'Pad', {'Cost': 0.5}], ['offcut', 'Offcut', {}], ['table', 'Table', {'Sales Price': 250}]];
exports.of = (T, S) => { const o = S.own || {names: {}}, B = o.base || T.from('E2E-MRP-01'); return {...B, ...o, names: {...B.names, ...o.names}}; };
exports.make = async ({T, S, ems, api, sleep, log}, no) => {
  if (S.own && S.own.done) return;
  const o = S.own || {names: {}}, keep = () => { S.own = o; }; if (!o.base) { o.base = JSON.parse(JSON.stringify(T.from('E2E-MRP-01'))); keep(); } const B = o.base, G = B.names;      // kept: E2E-MRP-01 may be repeated while this flow runs
  const ok = (r, what) => { if (!r || r.ok === false || (r.errors || []).length) throw new Error(`own goods, ${what}: ${JSON.stringify(r).slice(0, 300)}`); return r; };
  const until = async (what, read, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v) return v; if (Date.now() - t0 > secs * 1000) throw new Error(`own goods: ${what} did not come`); } };
  for (const [k, word] of GOODS) o.names[k] = T.name(word + no);
  o.names.bom = T.name('BOM' + no); keep(); const N = o.names;
  for (const [k, , v] of GOODS) if (!o[k]) { const r = ok(await ems.create('Products', {'Name': N[k], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'), N[k]); o[k] = r.rowId; keep(); }
  for (const [k] of GOODS) { o[k + 'V'] = (await until('variant of ' + N[k], async () => (await api.related('Products', o[k], 'Variants', ['Product'])).find(x => x.Product === N[k])))._rowid; keep(); }
  if (!o.ml) { ok(await ems.edit('Products', o.varnish, {'Packagings': ['ml']}, 'Products'), 'ml'); o.ml = 1; keep(); }
  const BM = 'Bills of Materials';
  if (!o.bill) {
    await sleep(5000); await ems.startNew(BM, BM); await ems.fill({'Product': N.table}); await until('unit of the bill', async () => /Units/.test(await ems.value('Unit') || '')); await ems.fill({'Reference': N.bom, 'Sequence': 1, 'Extra Cost': 3});
    for (const [p, q, u] of [[N.top, 1], [N.leg, 4], [N.screw, 16], [N.varnish, 250, 'ml']]) ok(await ems.addRow('Components', {'Component': p, 'Quantity': q, ...(u ? {'Unit': u} : {})}), 'component ' + p);
    for (const [n, w, s, m] of [[G.cutOp, G.cutting, 10, 12], [G.asmOp, G.assembly, 20, 30]]) ok(await ems.addRow('Operations', {'Operation': n, 'Work Center': w, 'Sequence': s, 'Manual Duration': m}), 'operation ' + n);
    o.bill = o.bom = ok(await ems.submit(), 'bill').rowId; keep();
  }
  await until('lines of the bill', async () => (await api.related(BM, o.bill, 'Components', ['Component'])).length === 4 && (await api.related(BM, o.bill, 'Operations', ['Operation'])).length === 2);
  if (!o.by) { await ems.open(BM, o.bill); ok(await ems.addRow('By-products', {'By-product': N.offcut, 'Quantity': 1, 'Cost Share (%)': 10}), 'by-product'); o.by = 1; keep(); await sleep(3000); }
  if (!o.consumed) {
    await ems.open(BM, o.bill); const n = await until('line of the leg', async () => (await ems.rows('Components')).findIndex(r => r.Component === N.leg) + 1, 40);
    ok(await ems.editRow('Components', n, {'Consumed in Operation': G.asmOp}), 'consumed in'); await until('consumed in', async () => (await api.related(BM, o.bill, 'Components', ['Component', 'Consumed in Operation'])).some(r => r.Component === N.leg && r['Consumed in Operation'] === G.asmOp), 40); o.consumed = 1; keep();
  }
  o.done = 1; keep(); log(`own goods and bill of flow ${no} made`);
};
