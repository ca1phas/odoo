const N = S.names, BOM = 'Bills of Materials', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
// opens the form of a new line and leaves it open; the answer closes it without saving
const newLine = async table => { const { loc, c } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); const plus = loc.locator('.icon-plus, .icon-add').first(); await plus.waitFor({state: 'visible', timeout: 25000}); await ems.idle(500, 5000);
  await loc.locator('button, .Button, span').filter({has: ems.page.locator('.icon-plus, .icon-add')}).first().click(); await sleep(600); const nw = ems.page.locator('.hap-dropdown:visible li[role=menuitem], .ming.Menu:visible .MenuItem').filter({hasText: /New|Create/}).first(); if (await nw.count()) { await nw.click(); await sleep(400); }
  await ems.page.waitForSelector('.workSheetNewRecord', {timeout: 12000}); if (!(await ems.drawn('.workSheetNewRecord:visible'))) throw new Error('the new line did not draw'); await ems.idle(600, 6000); const keep = ems.cur; ems.cur = L.wsMeta(c.dataSource); return async () => { await ems.cancelNew(); ems.cur = keep; }; };
const lineNo = async (table, col, name) => { const n = await poll(async () => (await ems.rows(table)).findIndex(r => r[col] === name) + 1, v => v > 0, 25); if (!n) throw new Error(`${table} shows no line ${name}: ${JSON.stringify(await ems.rows(table)).slice(0, 300)}`); return n; };
const parts = [{'Component': N.top, 'Quantity': 1, 'Unit': 'Units'}, {'Component': N.leg, 'Quantity': 4, 'Unit': 'Units'}, {'Component': N.screw, 'Quantity': 16, 'Unit': 'Units'}, {'Component': N.varnish, 'Quantity': 250, 'Unit': 'ml'}];
await T.step(6, async c => {
  S.lines = S.lines || {}; await ems.open(BOM, T.need('bom'));
  for (const [k, q] of [['top', 1], ['leg', 4], ['screw', 16]]) if (!S.lines[k]) { const r = await ems.addRow('Components', {'Component': N[k], 'Quantity': q}); c.saved(`component ${N[k]}`, r); S.lines = {...S.lines, [k]: r.rowId || true}; }
  if (!S.mlOnCard) {
    const back = await newLine('Components'); await ems.fill({'Component': N.varnish}); c.eq('unit of the varnish line by itself', await poll(() => ems.value('Unit'), v => /^L$/.test(v || ''), 20), 'L'); const u = await Till.offers('Unit', ''); c.eq('units offered before ml stands on the card', u.join(','), 'L'); await back();
    c.saved('ml on the card of the varnish', await ems.edit('Products', S.varnish, {'Packagings': ['ml']}, 'Products')); await c.rec('Products', S.varnish, {'Packagings': 'ml'}); S.mlOnCard = 1; await ems.open(BOM, S.bom);
  }
  if (!S.lines.varnish) {
    const back = await newLine('Components'); await ems.fill({'Component': N.varnish}); const u = await poll(() => Till.offers('Unit', ''), v => v && v.includes('ml'), 60); c.eq('units offered now', [...u].sort().join(','), 'L,ml'); c.ok('kg is never offered', !u.includes('kg'), u.join(',')); await back();
    const r = await ems.addRow('Components', {'Component': N.varnish, 'Quantity': 250, 'Unit': 'ml'}); c.saved('250 ml varnish', r); S.lines = {...S.lines, varnish: r.rowId || true};
  }
  await c.lines(BOM, S.bom, 'Components', parts, {exact: true, secs: 40}); await ems.reload(); c.eq('lines on the screen', await poll(async () => (await ems.rows('Components')).length, v => v === 4, 25), 4);
}, {limit: 300});
await T.step(7, async c => {
  S.ops = S.ops || {}; await ems.open(BOM, T.need('bom'));
  if (!S.ops.cut) { const back = await newLine('Operations'); c.eq('minutes a new operation starts with', await ems.value('Manual Duration'), 60); c.eq('computation', await ems.value('Duration Computation'), 'Fixed'); c.eq('sequence', await ems.value('Sequence'), 100); await back(); }
  for (const [k, v] of [['cut', {'Operation': N.cutOp, 'Work Center': N.cutting, 'Sequence': 10, 'Manual Duration': 12}], ['asm', {'Operation': N.asmOp, 'Work Center': N.assembly, 'Sequence': 20, 'Manual Duration': 30}]]) if (!S.ops[k]) { const r = await ems.addRow('Operations', v); c.saved(v.Operation, r); S.ops = {...S.ops, [k]: r.rowId || true}; }
  await c.lines(BOM, S.bom, 'Operations', [{'Operation': N.cutOp, 'Work Center': N.cutting, 'Sequence': 10}, {'Operation': N.asmOp, 'Work Center': N.assembly, 'Sequence': 20}], {exact: true, secs: 40});
  await c.until('Operations', T.need('ops').cut, {'Duration': 12, 'Duration Computation': 'Fixed', 'Active': 'on'}, 30); await c.until('Operations', S.ops.asm, {'Duration': 30, 'Duration Computation': 'Fixed', 'Active': 'on'}, 30);
  await ems.reload(); const n = await lineNo('Components', 'Component', N.leg); await ems.openRow('Components', n); const keep = ems.cur; ems.cur = L.wsMeta('BoM Lines'); let o = []; try { o = await poll(() => Till.offers('Consumed in Operation', ''), v => v && v.length > 1, 30); } finally { ems.cur = keep; }
  c.eq('operations offered on the line', [...o].sort().join(' | '), [N.asmOp, N.cutOp].sort().join(' | ')); await ems.closeRow();
  if (!(await api.related(BOM, S.bom, 'Components', ['Component', 'Consumed in Operation'])).some(r => r.Component === N.leg && r['Consumed in Operation'] === N.asmOp)) c.saved('consumed in', await ems.editRow('Components', await lineNo('Components', 'Component', N.leg), {'Consumed in Operation': N.asmOp})); await c.lines(BOM, S.bom, 'Components', [{'Component': N.leg, 'Consumed in Operation': N.asmOp}], {exact: false, secs: 30});
}, {limit: 240});
await T.step(8, async c => {
  await ems.open(BOM, T.need('bom')); if (!S.byOff) { const r = await ems.addRow('By-products', {'By-product': N.offcut, 'Quantity': 1, 'Cost Share (%)': 10}); c.saved('by-product Offcut Board', r); S.byOff = r.rowId || true; } await c.lines(BOM, S.bom, 'By-products', [{'By-product': N.offcut, 'Quantity': 1, 'Unit': 'Units', 'Cost Share (%)': 10}], {exact: false, secs: 30}); await sleep(8000);
  if (!S.byPad) { await ems.open(BOM, S.bom); const r = await ems.addRow('By-products', {'By-product': N.pad, 'Quantity': 1, 'Cost Share (%)': 95}); c.saved('by-product Felt Pad with 95 %', r); S.byPad = r.rowId || true; S.byPadAt = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '); }
  await c.lines(BOM, S.bom, 'By-products', [{'By-product': N.offcut, 'Quantity': 1, 'Cost Share (%)': 10}, {'By-product': N.pad, 'Quantity': 1, 'Cost Share (%)': zero}], {exact: true, secs: 90});
  await ems.open(BOM, S.bom); await ems.deleteRow('By-products', await lineNo('By-products', 'By-product', N.pad)); await c.lines(BOM, S.bom, 'By-products', [{'By-product': N.offcut, 'Quantity': 1, 'Unit': 'Units', 'Cost Share (%)': 10}], {exact: true, secs: 40});
}, {limit: 300});
await T.step(9, async c => {
  for (const [label, table, v, words] of [['component -1', 'Components', {'Component': N.pad, 'Quantity': -1}, /All product quantities must be greater or equal to 0\./], ['component Dining Table', 'Components', {'Component': N.table, 'Quantity': 1}, /A component cannot be the product of its own bill of materials\./], ['by-product 0', 'By-products', {'By-product': N.pad, 'Quantity': 0}, /The quantity must be positive\./],
    ['by-product Dining Table', 'By-products', {'By-product': N.table, 'Quantity': 1}, /A by-product should not be the same as the product of the bill of materials\./], ['cost share 120', 'By-products', {'By-product': N.pad, 'Quantity': 1, 'Cost Share (%)': 120}, /A cost share is a percentage from 0 to 100\./]]) {
    await ems.open(BOM, T.need('bom')); const r = await ems.addRow(table, v); c.refused(label, r, words); await ems.cancelNew();
  }
  await sleep(4000); await c.lines(BOM, S.bom, 'Components', parts, {exact: true, secs: 20}); await c.lines(BOM, S.bom, 'By-products', [{'By-product': N.offcut, 'Quantity': 1, 'Cost Share (%)': 10}], {exact: true, secs: 20});
}, {limit: 240});
