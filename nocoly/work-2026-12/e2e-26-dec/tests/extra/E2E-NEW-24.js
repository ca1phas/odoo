// ═══ part 1
const cp = process.getBuiltinModule('child_process'); const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
S.names = S.names || {buyer: T.name('Cent Buyer'), g: T.name('odd goods'), s: T.name('odd service')}; const N = S.names;
S.refG = S.refG || T.code('refg', 9, '0123456789'); S.refS = S.refS || T.code('refs', 9, '0123456789');
const today = T.day(0);
const L12 = [['g',3,19.99,39.98],['g',7,0.35,1.63],['g',1,1234.56,823.08],['g',12,2.05,16.40],['g',5,33.33,111.11],['g',9,7.77,46.62],['s',2.5,88.88,148.14],['s',1,0.99,0.66],['s',4,149.95,399.89],['s',11,3.33,24.42],['s',6,12.35,49.40],['s',1,999.99,666.69]];
const lineCheck = async (c, id, field) => { let l = []; for (let k = 0; k < 20; k++) { l = await api.related('Orders', id, 'Order Lines', ['Description', 'Subtotal', 'Total', 'Tax Amount']); if (l.length === 12 && l.every(x => num(x[field]))) break; await sleep(3000); } l.sort((a, b) => num(a.Description) - num(b.Description)); const got = l.map(x => num(x[field])); c.ok('twelve line figures (' + field + ')', JSON.stringify(got) === JSON.stringify(L12.map(x => x[3])), JSON.stringify(got)); };
const quote = async (c, key, mode) => {
  if (S[key]) return; const f = ems.dir + '/' + T.id + '-' + key + '.xlsx';
  cp.execFileSync('python3', ['-I', '-c', 'import sys,json,openpyxl\nwb=openpyxl.Workbook()\nfor r in json.loads(sys.argv[2]):\n  wb.active.append(r)\nwb.save(sys.argv[1])', f, JSON.stringify([['Product', 'Description', 'Quantity', 'Unit Price', 'Discount'], ...L12.map((x, i) => [`[${x[0] === 'g' ? S.refG : S.refS}] ${N[x[0]]}`, String(i + 1), x[1], x[2], 33.33])])]);
  await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer}); await ems.tab('Order Lines').catch(() => {}); if (mode !== 'Tax Excluded') await ems.fill({'Tax Mode': mode}); await sleep(2500);
  const p = page, add = p.locator('.workSheetNewRecord:visible').last().getByRole('button', {name: /Add a row/}).first(); await add.waitFor({timeout: 20000}); await add.scrollIntoViewIfNeeded(); const b = await add.boundingBox();
  await p.mouse.click(b.x + b.width + 61, b.y + b.height / 2); await sleep(1000); await p.getByText('Add records', {exact: true}).last().click(); await sleep(1500); await p.locator('input[type=file]').last().setInputFiles(f); await sleep(8000); await p.getByText('Import', {exact: true}).last().click(); await sleep(3000); for (let k = 0; k < 40 && await p.getByText('Importing data').first().isVisible().catch(() => false); k++) await sleep(2000); await sleep(6000);
  const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId;
};
await T.step(1, async c => {
  if (!S.buyer) { const r = await ems.create('Contacts', {'Name': N.buyer, 'Country': 'Malaysia'}, 'Contacts'); c.saved('buyer', r); S.buyer = r.rowId; }
  if (!S.goods) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.g, 'Sales Price': 1, 'Sales Taxes': '10% G', 'Internal Reference': S.refG, 'Invoicing Policy': 'Ordered quantities'}); await ems.tab('Inventory'); await ems.fill({'Track Inventory': 'off'}); const r = await ems.submit(); c.saved('goods', r); S.goods = r.rowId; }
  if (!S.serv) { const r = await ems.create('Products', {'Name': N.s, 'Product Type': 'Service', 'Sales Price': 1, 'Sales Taxes': '8% S', 'Internal Reference': S.refS, 'Invoicing Policy': 'Ordered quantities'}, 'Products'); c.saved('service', r); S.serv = r.rowId; }
  await c.lines('Products', S.goods, 'Variants', [{'Product': N.g}], {secs: 60}); await c.lines('Products', S.serv, 'Variants', [{'Product': N.s}], {secs: 60});
  if (!S.sst) { const r = await ems.create('Accounting Reports', {'Report': 'SST-02', 'Date From': today, 'Date To': today}, 'SST-02'); c.saved('SST-02 before', r); S.sst = r.rowId; }
  await c.until('Accounting Reports', S.sst, {'Status': 'Ready'}, 120);
  if (!S.b0) S.b0 = (await api.related('Accounting Reports', S.sst, 'Return Lines', ['Name', 'Taxable Sales', 'Tax Payable'])).map(x => [x.Name.trim(), num(x['Taxable Sales']), num(x['Tax Payable'])]).filter(x => x[1] || x[2]);
  c.saw('SST-02 before: ' + JSON.stringify(S.b0));
}, {limit: 300});
await T.step(2, async c => {
  await quote(c, 'qa', 'Tax Excluded');
  await c.until('Orders', T.need('qa'), {'Untaxed Amount': 2328.02, 'Tax': 207.01, 'Total': 2535.03}, 90); await lineCheck(c, S.qa, 'Subtotal');
}, {limit: 300});
await T.step(5, async c => {
  await quote(c, 'qb', 'Tax Included');
  await c.until('Orders', T.need('qb'), {'Untaxed Amount': 2138.09, 'Tax': 189.93, 'Total': 2328.02}, 90); await lineCheck(c, S.qb, 'Total');
}, {limit: 300});
