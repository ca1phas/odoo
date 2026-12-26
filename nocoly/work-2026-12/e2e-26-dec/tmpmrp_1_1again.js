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
await T.step(3, async c => { // again
  if (!S.press) { const r = await ems.create(WC, {'Work Center': N.press, 'Active': 'off'}, WC); c.saved('Old Press', r); S.press = r.rowId; }
  const back = await poll(async () => (await api.get(WC, S.press, ['Active'])).Active, v => v === 'on', 20); c.eq('Active 20 s after saving the form with the box unticked', back, 'off');
  const turned = (await api.log(WC, S.press)).some(x => /"name":"Active"[^}]*"oldValue":"0"[^}]*"newValue":"1"/.test(x.what || JSON.stringify(x))); c.ok('nobody ticked Active again behind the user', !turned, 'the log of the record says Active 0 to 1, by the automation for records made without the form');
  if (back === 'on') { c.saw('unticked once more on the saved record, so that the rest can be looked at'); c.saved('unticked again', await ems.edit(WC, S.press, {'Active': 'off'}, WC)); await c.until(WC, S.press, {'Active': 'off'}, 30); await sleep(8000); await c.rec(WC, S.press, {'Active': 'off'}); }
  c.eq('in the view Archived', (await found(WC, 'Archived', N.press)).length, 1); c.eq('in the view Work Centers', (await found(WC, WC, N.press)).length, 0);
  await ems.startNew('Operations', 'Operations'); for (const n of [N.cutting, N.assembly]) c.ok(`a new operation offers ${n}`, (await Till.offers('Work Center', n)).includes(n)); const o = await Till.offers('Work Center', N.press); c.ok('a new operation does not offer Old Press', !o.includes(N.press), o.join(' ; ')); await ems.cancelNew();
  await ems.open(WC, S.cutting); const m = await moreMenu(); c.ok('the menu of the work center was read', /Copy ID/i.test(m), m); c.not('no Delete in the menu', m, 'Delete');
}, {limit: 240, again: true});
await T.step(4, async c => {
  if (!S.category) { const r = await ems.create('Product Categories', {'Name': N.category, 'Costing Method': 'Average Cost (AVCO)', 'Inventory Valuation': 'Periodic (at closing)'}, 'Categories'); c.saved('category', r); S.category = r.rowId; }
  await c.rec('Product Categories', T.need('category'), {'Name': N.category, 'Costing Method': 'Average Cost (AVCO)', 'Inventory Valuation': 'Periodic (at closing)'});
  const goods = [['top', {'Cost': 50, 'Purchase': 'on'}], ['leg', {'Cost': 8, 'Purchase': 'on'}], ['screw', {'Cost': 0.1, 'Purchase': 'on'}], ['varnish', {'Unit': 'L', 'Cost': 20, 'Purchase': 'on'}], ['pad', {'Cost': 0.5, 'Purchase': 'on'}], ['offcut', {}], ['table', {'Sales Price': 250}]]; c.saw('parts that are bought need the box Purchase, the form leaves it empty');
  for (const [k, v] of goods) if (!S[k]) { const r = await ems.create('Products', {'Name': N[k], 'Category': N.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(N[k], r); S[k] = r.rowId; }
  for (const [k, v] of goods) { const l = await c.lines('Products', T.need(k), 'Variants', [{'Product': N[k], 'Cost': v.Cost || zero}], {secs: 90}); if (l[0]) S[k + 'V'] = l[0]._rowid; await c.rec('Products', S[k], {'Cost': v.Cost || zero, 'Unit': v.Unit || 'Units', 'Category': N.category, 'Track Inventory': 'on', 'Purchase': v.Purchase || 'off'}); }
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
