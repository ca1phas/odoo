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
// what a workflow pushes to the screen cannot be seen in this browser: the run history shows which steps ran
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const ran = async (wf, from, title, step) => { let r = {}; for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(3000)) { r = JSON.parse(process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/wms_ran.py', [wf, from, title]).toString()); if ((r.steps || []).includes(step)) break; } return (r.steps || []).join(' > '); };
await T.step(3, async c => {
  const t = since(); await ems.open('Transfers', T.need('receipt')); await ems.press('Mark as To Do');
  c.has('the message was pushed to the screen', await ran('6ac628e0a7d6780599a532b3', t, S.reference, 'Products missing: on the screen'), 'Products missing: on the screen');
  await c.rec('Transfers', S.receipt, {'Status': 'Draft'}); await ems.reload(); await c.form({'Status': 'Draft'});
}, {limit: 200});
