// ═══ part 1
S.names = S.names || {tag: T.name('Woodwork'), cutting: T.name('Cutting'), assembly: T.name('Assembly'), press: T.name('Old Press'), category: T.name('Workshop'), top: T.name('Table Top'), leg: T.name('Table Leg'), screw: T.name('Screw'), varnish: T.name('Varnish'), pad: T.name('Felt Pad'), offcut: T.name('Offcut Board'), table: T.name('Dining Table'), bom: T.name('BOM-TABLE'), cutOp: T.name('Cut the top'), asmOp: T.name('Assemble the table')}; const N = S.names;
const WC = 'Work Centers', BOM = 'Bills of Materials', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const moreMenu = async () => { const b = ems.page.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last(); await b.click(); await sleep(900); const t = await ems.page.locator('.hap-dropdown:visible, .hap-popover:visible, .Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts(); await ems.page.mouse.click(700, 12); await sleep(300); return t.join(' | ').replace(/\s+/g, ' '); };
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
await T.step(1, async c => {
  if (!S.tag) { const r = await ems.create('Work Center Tags', {'Tag Name': N.tag}, 'Work Center Tags'); c.saved('tag', r); S.tag = r.rowId; }
  await ems.startNew(WC, WC); await c.form({'Time Efficiency': 100, 'OEE Target': 90, 'Cost per hour': 0, 'Active': 'on'});
  if (!S.cutting) { await ems.fill({'Work Center': N.cutting, 'Code': 'CUT', 'Tags': [N.tag], 'Time Efficiency': 80, 'Cost per hour': 90, 'Setup Time': 10, 'Cleanup Time': 5, 'OEE Target': 85}); const r = await ems.submit(); c.saved('Cutting', r); S.cutting = r.rowId; } else await ems.cancelNew();
  if (!S.assembly) { const r = await ems.create(WC, {'Work Center': N.assembly, 'Code': 'ASM', 'Tags': [N.tag], 'Cost per hour': 60, 'Setup Time': 5, 'Cleanup Time': 5}, WC); c.saved('Assembly', r); S.assembly = r.rowId; }
  await c.until(WC, T.need('cutting'), {'Work Center': N.cutting, 'Code': 'CUT', 'Tags': N.tag, 'Time Efficiency': 80, 'Cost per hour': 90, 'Setup Time': 10, 'Cleanup Time': 5, 'OEE Target': 85, 'Status': 'Normal'}, 40);
  await c.until(WC, T.need('assembly'), {'Work Center': N.assembly, 'Code': 'ASM', 'Tags': N.tag, 'Time Efficiency': 100, 'Cost per hour': 60, 'Setup Time': 5, 'Cleanup Time': 5, 'OEE Target': 90, 'Status': 'Normal'}, 40);
  for (const n of [N.cutting, N.assembly]) c.eq(`${n} in the view Work Centers`, (await found(WC, WC, n)).length, 1);
  for (const id of [S.cutting, S.assembly]) { await ems.open(WC, id); await c.form({'Status': 'Normal'}); } c.saw('the view shows name, code, cost, efficiency and target; Status stands on the record itself, as in Odoo');
}, {limit: 240});
await T.step(2, async c => {
  const id = T.need('cutting');
  for (const [label, v, words] of [['Time Efficiency 0', {'Time Efficiency': 0}, /Time efficiency must be strictly positive/i], ['Cost per hour -1', {'Cost per hour': -1}, /fill in the record correctly|0|minimum|less|range/i], ['OEE Target 120', {'OEE Target': 120}, /fill in the record correctly|100|maximum|more|range/i]]) {
    const r = await ems.edit(WC, id, v, WC); c.saw(`${label}: ${JSON.stringify({ok: r.ok, errors: r.errors, msgs: r.msgs, shown: r.shown}).slice(0, 260)}`); c.refused(label, r, words); await ems.discard(); await ems.reload();
  }
  await c.form({'Time Efficiency': 80, 'Cost per hour': 90, 'OEE Target': 85}); await c.rec(WC, id, {'Time Efficiency': 80, 'Cost per hour': 90, 'OEE Target': 85});
}, {limit: 240});
await T.step(3, async c => {
  if (!S.press) { const r = await ems.create(WC, {'Work Center': N.press, 'Active': 'off'}, WC); c.saved('Old Press', r); S.press = r.rowId; }
  const back = await poll(async () => (await api.get(WC, S.press, ['Active'])).Active, v => v === 'on', 20); c.eq('Active 20 s after saving the form with the box unticked', back, 'off');
  const turned = (await api.log(WC, S.press)).some(x => /"name":"Active"[^}]*"oldValue":"0"[^}]*"newValue":"1"/.test(x.what || JSON.stringify(x))); c.ok('nobody ticked Active again behind the user', !turned, 'the log of the record says Active 0 to 1, by the automation for records made without the form');
  if (back === 'on') { c.saw('unticked once more on the saved record, so that the rest can be looked at'); c.saved('unticked again', await ems.edit(WC, S.press, {'Active': 'off'}, WC)); await c.until(WC, S.press, {'Active': 'off'}, 30); await sleep(8000); await c.rec(WC, S.press, {'Active': 'off'}); }
  c.eq('in the view Archived', (await found(WC, 'Archived', N.press)).length, 1); c.eq('in the view Work Centers', (await found(WC, WC, N.press)).length, 0);
  await ems.startNew('Operations', 'Operations'); for (const n of [N.cutting, N.assembly]) c.ok(`a new operation offers ${n}`, (await Till.offers('Work Center', n)).includes(n)); const o = await Till.offers('Work Center', N.press); c.ok('a new operation does not offer Old Press', !o.includes(N.press), o.join(' ; ')); await ems.cancelNew();
  await ems.open(WC, S.cutting); const m = await moreMenu(); c.ok('the menu of the work center was read', /Copy ID/i.test(m), m); c.not('no Delete in the menu', m, 'Delete');
}, {limit: 240});
await T.step(4, async c => {
  if (!S.category) { const r = await ems.create('Product Categories', {'Name': N.category, 'Costing Method': 'Average Cost (AVCO)', 'Inventory Valuation': 'Periodic (at closing)'}, 'Categories'); c.saved('category', r); S.category = r.rowId; }
  await c.rec('Product Categories', T.need('category'), {'Name': N.category, 'Costing Method': 'Average Cost (AVCO)', 'Inventory Valuation': 'Periodic (at closing)'});
  const goods = [['top', {'Cost': 50, 'Purchase': 'on'}], ['leg', {'Cost': 8, 'Purchase': 'on'}], ['screw', {'Cost': 0.1, 'Purchase': 'on'}], ['varnish', {'Unit': 'L', 'Cost': 20, 'Purchase': 'on'}], ['pad', {'Cost': 0.5, 'Purchase': 'on'}], ['offcut', {}], ['table', {'Sales Price': 250}]]; c.saw('a new product has Purchase ticked, as in Odoo (since 27 December)');
  for (const [k, v] of goods) if (!S[k]) { const r = await ems.create('Products', {'Name': N[k], 'Category': N.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(N[k], r); S[k] = r.rowId; }
  for (const [k, v] of goods) { const l = await c.lines('Products', T.need(k), 'Variants', [{'Product': N[k], 'Cost': v.Cost || zero}], {secs: 90}); if (l[0]) S[k + 'V'] = l[0]._rowid; await c.rec('Products', S[k], {'Cost': v.Cost || zero, 'Unit': v.Unit || 'Units', 'Category': N.category, 'Track Inventory': 'on', 'Purchase': 'on'}); }
}, {limit: 400});
await T.step(5, async c => {
  if (!S.bom) {
    await ems.startNew(BOM, BOM); await c.form({'BoM Type': 'Manufacture this product', 'Quantity': 1, 'Active': 'on'}); await ems.fill({'Product': N.table}); c.eq('Unit by itself', await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25), 'Units');
    await ems.fill({'Reference': N.bom, 'Sequence': 1, 'Extra Cost': 3});
    for (const q of [0, -1]) { await ems.fill({'Quantity': q}); const r = await ems.submit(); c.refused(`Quantity ${q}`, r, /The quantity to produce must be positive!/); }
    await ems.fill({'Quantity': 1}); const r = await ems.submit(); c.saved('bill', r); S.bom = r.rowId;
  }
  await c.until(BOM, T.need('bom'), {'Product': N.table, 'Reference': N.bom, 'BoM Type': 'Manufacture this product', 'Quantity': 1, 'Unit': 'Units', 'Sequence': 1, 'Extra Cost': 3, 'Active': 'on'}, 30);
  c.eq('in the view Bills of Materials', (await found(BOM, BOM, N.bom)).length, 1);
}, {limit: 240});

// ═══ part 2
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
  for (let i = 0; ; i++) { if (i && !(await api.related(BOM, S.bom, 'By-products', ['By-product'])).some(r => r['By-product'] === N.pad)) break; await ems.open(BOM, S.bom); try { await ems.deleteRow('By-products', await lineNo('By-products', 'By-product', N.pad)); break; } catch (e) { if (i === 2) throw e; log('deleted again:', String(e.message || e).slice(0, 80)); } } await c.lines(BOM, S.bom, 'By-products', [{'By-product': N.offcut, 'Quantity': 1, 'Unit': 'Units', 'Cost Share (%)': 10}], {exact: true, secs: 40});
}, {limit: 300});
await T.step(9, async c => {
  for (const [label, table, v, words] of [['component -1', 'Components', {'Component': N.pad, 'Quantity': -1}, /All product quantities must be greater or equal to 0\./], ['component Dining Table', 'Components', {'Component': N.table, 'Quantity': 1}, /A component cannot be the product of its own bill of materials\./], ['by-product 0', 'By-products', {'By-product': N.pad, 'Quantity': 0}, /The quantity must be positive\./],
    ['by-product Dining Table', 'By-products', {'By-product': N.table, 'Quantity': 1}, /A by-product should not be the same as the product of the bill of materials\./], ['cost share 120', 'By-products', {'By-product': N.pad, 'Quantity': 1, 'Cost Share (%)': 120}, /A cost share is a percentage from 0 to 100\./]]) {
    await ems.open(BOM, T.need('bom')); const r = await ems.addRow(table, v); c.refused(label, r, words); await ems.cancelNew();
  }
  await sleep(4000); await c.lines(BOM, S.bom, 'Components', parts, {exact: true, secs: 20}); await c.lines(BOM, S.bom, 'By-products', [{'By-product': N.offcut, 'Quantity': 1, 'Cost Share (%)': 10}], {exact: true, secs: 20});
}, {limit: 240});

// ═══ part 3
const N = S.names, BOM = 'Bills of Materials', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
await T.step(10, async c => {
  await ems.open(BOM, T.need('bom')); const p = await ems.press('Overview'); c.saved('Overview', p);
  await c.until(BOM, S.bom, {'Cost by the Bill': 158.94, 'Result': /158\.94/}, 120);
  const l = [['top', 1, 50], ['leg', 4, 32], ['screw', 16, 1.6], ['varnish', 250, 5]].map(([k, q, m]) => ({'Name': new RegExp(N[k] + '$'), 'Quantity': q, 'Cost': m})), ops = [[N.cutOp, N.cutting, 30, 45], [N.asmOp, N.assembly, 40, 40]].map(([o, w, q, m]) => ({'Name': new RegExp(o + '.*' + w), 'Quantity': q, 'Unit': 'minutes', 'Cost': m}));
  await c.lines(BOM, S.bom, 'Overview', [...l, ...ops, {'Kind': 'Extra Cost', 'Cost': 3}, {'Kind': 'By-product', 'Name': new RegExp(N.offcut + '$'), 'Cost': x => Math.abs(Math.abs(num(x)) - 17.66) < 0.005}], {exact: false, secs: 60});
  c.saw(JSON.stringify((await api.related(BOM, S.bom, 'Overview', ['Name', 'Kind', 'Quantity', 'Unit', 'Cost'])).map(r => [r.Name.replace(/^.*MRP /, ''), r.Kind, r.Quantity, r.Unit, r.Cost].join('/'))).slice(0, 700)); await ems.reload(); await c.form({'Cost by the Bill': 158.94, 'Result': /RM 158\.94/});
}, {limit: 240});
await T.step(11, async c => {
  await ems.open(BOM, T.need('bom')); const w = await ems.press('Compute Cost from Bill', {confirm: false}); c.saw('the question: ' + (w.window || '').slice(0, 260)); c.ok('it says that the cost of the product is replaced', /cost/i.test(w.window || '') && /replace|overwrit/i.test(w.window || ''), (w.window || '').slice(0, 200));
  await ems.open(BOM, S.bom); c.saved('Compute Cost from Bill', await ems.press('Compute Cost from Bill')); await c.until('Products', T.need('table'), {'Cost': 158.94}, 120); await c.until('Product Variants', T.need('tableV'), {'Cost': 158.94}, 60); await ems.open('Products', S.table); await c.form({'Cost': 158.94});
}, {limit: 240});
