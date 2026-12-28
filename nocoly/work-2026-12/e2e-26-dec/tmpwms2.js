const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const zero = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0) === 0;
// what a picker offers, without choosing
const offered = async (field, word) => {
  const { loc } = await ems.item(field), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(500); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
await T.step(1, async c => {
  const B = T.from('E2E-WMS-01').names; if (!S.names) S.names = {bracket: T.name('bracket'), hinge: T.name('hinge'), note: T.name('delivery note 1')};
  const N = S.names, make = async (key, v) => { if (S[key]) return; await fresh('Products', 'Products'); await ems.fill(v); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; };
  await make('bracket', {'Name': N.bracket, 'Unit': 'Units', 'Category': B.hardware, 'Cost': 8, 'Sales Price': 15, 'Weight': 0.5});
  await make('hinge', {'Name': N.hinge, 'Unit': 'Units', 'Category': B.hardware, 'Cost': 2.5, 'Sales Price': 4, 'Weight': 0.2, 'Packagings': B.carton});
  await c.rec('Products', T.need('bracket'), {'Name': N.bracket, 'Product Type': 'Goods', 'Unit': 'Units', 'Category': B.hardware, 'Cost': 8, 'Sales Price': 15, 'Weight': 0.5, 'Track Inventory': 'on', 'Tracking': 'No Tracking'});
  await c.rec('Products', T.need('hinge'), {'Name': N.hinge, 'Product Type': 'Goods', 'Unit': 'Units', 'Category': B.hardware, 'Cost': 2.5, 'Sales Price': 4, 'Weight': 0.2, 'Packagings': B.carton, 'Track Inventory': 'on', 'Tracking': 'No Tracking'});
  for (const k of ['bracket', 'hinge']) { const v = await c.lines('Products', S[k], 'Variants', [{}], {secs: 60}); if (v[0]) S[k + 'V'] = v[0]._rowid; }
  if (!(await api.get('Product Variants', T.need('bracketV'), ['Barcode'])).Barcode) c.saved('barcode', await ems.edit('Product Variants', S.bracketV, {'Barcode': T.code('bracketBarcode', 13, '0123456789')}));
  await c.rec('Product Variants', S.bracketV, {'Barcode': T.code('bracketBarcode', 13, '0123456789')});
  for (const k of ['bracket', 'hinge']) { await c.rec('Product Variants', T.need(k + 'V'), {'On Hand': zero, 'Forecasted': zero, 'Total Value': zero}); await ems.open('Products', S[k]); await c.form({'On Hand': zero, 'Forecasted': zero, 'Total Value': zero}); }
}, {limit: 300});
await T.step(2, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names;
  if (!S.receipt) {
    await fresh('Transfers', 'All Transfers'); await ems.fill({'Operation Type': `${B.main}: Receipts`, 'Contact': B.supplier, 'Source Document': N.note}); await ems.idle(700, 5000);
    c.eq('Source Location filled in', await ems.value('Source Location'), /Vendors/); c.eq('Destination Location filled in', await ems.value('Destination Location'), `${B.MA}/Stock`);
    const r = await ems.submit(); c.saved('receipt', r); S.receipt = r.rowId;
  }
  await c.until('Transfers', T.need('receipt'), {'Reference': new RegExp(`^${B.MA}/IN/\\d+`), 'Status': 'Draft', 'Contact': B.supplier, 'Source Document': N.note, 'Source Location': /Vendors/, 'Destination Location': `${B.MA}/Stock`, 'Scheduled Date': now}, 60);
  S.reference = (await api.get('Transfers', S.receipt, ['Reference'])).Reference;
}, {limit: 150});
await T.step(3, async c => {
  await ems.open('Transfers', T.need('receipt')); const p = await ems.press('Mark as To Do'); await c.until('Transfers', S.receipt, {'Stock Validation Message': /product|demand/i}, 60);
  await sleep(3000); await c.rec('Transfers', S.receipt, {'Status': 'Draft'}); await ems.reload(); await c.form({'Status': 'Draft'}); c.saw('said: ' + [await ems.value('Stock Validation Message'), ...(p.messages || [])].join(' · '));
}, {limit: 150});
await T.step(4, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; await ems.open('Transfers', T.need('receipt'));
  const have = await api.related('Transfers', S.receipt, 'Operations', ['Product']);
  if (!have.some(x => x.Product.includes('bracket'))) c.saved('bracket', await ems.addRow('Operations', {'Product': N.bracket, 'Demand': 100, 'Unit': 'Units'}));
  if (!have.some(x => x.Product.includes('hinge'))) {
    // by hand up to the unit, to read what its list offers
    const keep = ems.cur, { loc } = await ems.item('Operations'); await loc.locator('button, .Button, span').filter({has: ems.page.locator('.icon-plus, .icon-add')}).first().click(); await ems.page.waitForSelector('.workSheetNewRecord', {timeout: 9000}); await ems.idle(700, 6000);
    const o = await (async () => { try { await ems.fill.call(Object.assign(ems, {}), {}); return null; } catch (e) { return null; } })();
    await ems.item('Product', {ws: 'Stock Moves'}); await ems.set('Product', N.hinge, {ws: 'Stock Moves'}); await ems.set('Demand', 2, {ws: 'Stock Moves'});
  }
}, {limit: 200});
