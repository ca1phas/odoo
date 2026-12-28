// ═══ part 1
const cp = process.getBuiltinModule('child_process'); const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
S.names = S.names || {buyer: T.name('Cent Buyer'), g: T.name('odd goods'), s: T.name('odd service')}; const N = S.names;
S.refG = S.refG || T.code('refg', 9, '0123456789'); S.refS = S.refS || T.code('refs', 9, '0123456789');
const today = T.day(0);
const L12 = [['g',3,19.99,39.98],['g',7,0.35,1.63],['g',1,1234.56,823.08],['g',12,2.05,16.40],['g',5,33.33,111.11],['g',9,7.77,46.62],['s',2.5,88.88,148.14],['s',1,0.99,0.66],['s',4,149.95,399.89],['s',11,3.33,24.42],['s',6,12.35,49.40],['s',1,999.99,666.69]];
const lineCheck = async (c, id, field) => { let l = []; for (let k = 0; k < 20; k++) { l = await api.related('Orders', id, 'Order Lines', ['Description', 'Subtotal', 'Total', 'Tax Amount']); if (l.length === 12 && l.every(x => num(x.Subtotal))) break; await sleep(3000); } l.sort((a, b) => num(a.Description) - num(b.Description)); const got = []; for (const x of l) got.push(num((await api.get('Order Lines', x._rowid, [field]))[field])); c.ok('twelve line figures (' + field + ')', JSON.stringify(got) === JSON.stringify(L12.map(x => x[3])), JSON.stringify(got)); };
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

// ═══ part 2
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), r2 = x => Math.round(x * 100) / 100; const N = S.names;
const born = async (ws, id, table, had = []) => { for (let i = 0; i < 60; i++) { const l = (await api.related(ws, id, table, []).catch(() => [])).filter(r => !had.includes(r._rowid)); if (l[0]) return l[0]._rowid; await sleep(2500); } };
const items = async id => { const l = await api.related('Invoices', id, 'Items', ['Account', 'Debit', 'Credit'], 200); const out = []; for (const x of l) { const g = await api.get('Journal Items', x._rowid, ['Originator Tax', 'Base Amount', 'Tax Grids']); out.push({a: String(x.Account), d: num(x.Debit), c: num(x.Credit), tax: String(g['Originator Tax'] || ''), base: num(g['Base Amount']), grid: String(g['Tax Grids'] || '')}); } return out; };
const sum = (l, f, k) => r2(l.filter(f).reduce((s, x) => s + x[k], 0));
const invoice = async (c, ok, ik, total) => {
  if ((await api.get('Orders', T.need(ok), ['Status'])).Status === 'Quotation') { await ems.open('Orders', S[ok]); c.saved('Confirm order', await ems.press('Confirm')); }
  await c.until('Orders', S[ok], {'Status': 'Sales Order'}, 90);
  if (!S[ik]) { await c.until('Orders', S[ok], {'Invoice Status': 'To Invoice'}, 90); await ems.open('Orders', S[ok]); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S[ik] = await born('Orders', S[ok], 'Invoices'); }
  await c.until('Invoices', T.need(ik), {'Total': total}, 120);
  if ((await api.get('Invoices', S[ik], ['Status'])).Status === 'Draft') { await sleep(6000); await ems.open('Invoices', S[ik]); c.saved('Confirm invoice', await ems.press('Confirm')); }
  await c.until('Invoices', S[ik], {'Status': 'Posted', 'Total': total}, 120); await sleep(8000);
};
const entry = async (c, ik, total, net, t10, t8) => {
  const l = await items(S[ik]); c.saw(ik + ' items: ' + JSON.stringify(l.map(x => [x.a.slice(0, 6), x.d, x.c, x.tax, x.base, x.grid])).slice(0, 700));
  c.eq('debit receivable', sum(l, x => /^220100/.test(x.a), 'd'), total); c.eq('credit income', sum(l, x => !x.tax && /^5/.test(x.a), 'c'), net); c.eq('tax 10% G', sum(l, x => /10% G/.test(x.tax), 'c'), t10); c.eq('tax 8% S', sum(l, x => /8% S/.test(x.tax), 'c'), t8); c.eq('debit equals credit', sum(l, () => true, 'd'), sum(l, () => true, 'c'));
};
await T.step(3, async c => {
  await invoice(c, 'qa', 'ia', 2535.03); await c.until('Invoices', S.ia, {'Untaxed Amount': 2328.02, 'Tax': 207.01}, 30); await entry(c, 'ia', 2535.03, 2328.02, 103.88, 103.13);
}, {limit: 420});
await T.step(4, async c => {
  if ((await api.get('Invoices', T.need('ia'), ['Payment Status']))['Payment Status'] !== 'Paid') { await ems.open('Invoices', S.ia); await ems.press('Pay', {confirm: false}); c.eq('proposed', await ems.value('Payment Amount'), 2535.03); c.saved('pay', await ems.submit()); }
  await c.until('Invoices', S.ia, {'Payment Status': 'Paid', 'Amount Due': 0}, 120);
}, {limit: 240});
await T.step(6, async c => {
  await invoice(c, 'qb', 'ib', 2328.02); await c.until('Invoices', S.ib, {'Untaxed Amount': 2138.09, 'Tax': 189.93}, 30); await entry(c, 'ib', 2328.02, 2138.09, 94.44, 95.49);
}, {limit: 420});
await T.step(7, async c => {
  if (!S.cn) { await ems.open('Invoices', T.need('ib')); c.saved('Credit Note', await ems.press('Credit Note')); S.cn = await born('Invoices', S.ib, 'Credit Notes'); }
  await c.until('Invoices', T.need('cn'), {'Untaxed Amount': 2138.09, 'Tax': 189.93, 'Total': 2328.02}, 120);
  if ((await api.get('Invoices', S.cn, ['Status'])).Status === 'Draft') { await sleep(6000); await ems.open('Invoices', S.cn, 'Credit Notes'); c.saved('Confirm credit note', await ems.press('Confirm')); }
  await c.until('Invoices', S.cn, {'Status': 'Posted'}, 120); await c.until('Invoices', S.cn, {'Amount Due': 0}, 90); await c.until('Invoices', S.ib, {'Amount Due': 0}, 90);
}, {limit: 420});
await T.step(8, async c => {
  const a = await items(T.need('ia')), b = [...await items(T.need('ib')), ...await items(T.need('cn'))];
  for (const [n, t, base, tax] of [['10% G', /10% G/, 1038.82, 103.88], ['8% S', /8% S/, 1289.2, 103.13]]) { c.eq('A base ' + n + ' (negative on a sale, as the balance)', Math.abs(sum(a, x => t.test(x.tax), 'base')), base); c.eq('A tax ' + n, sum(a, x => t.test(x.tax), 'c'), tax); c.eq('B and credit note cancel ' + n, r2(sum(b, x => t.test(x.tax), 'c') - sum(b, x => t.test(x.tax), 'd')), 0); }
  const was = (await api.get('Accounting Reports', T.need('sst'), ['Computed On']))['Computed On']; await ems.open('Accounting Reports', S.sst, 'SST-02'); c.saved('Compute', await ems.press('Compute'));
  for (let i = 0; i < 60; i++) { const g = await api.get('Accounting Reports', S.sst, ['Status', 'Computed On']); if (g.Status === 'Ready' && g['Computed On'] !== was) break; await sleep(2500); }
  await sleep(3000); const now = (await api.related('Accounting Reports', S.sst, 'Return Lines', ['Name', 'Taxable Sales', 'Tax Payable'])).map(x => [x.Name.trim(), num(x['Taxable Sales']), num(x['Tax Payable'])]).filter(x => x[1] || x[2]);
  const delta = now.map(x => { const o = S.b0.find(y => y[0] === x[0]) || [x[0], 0, 0]; return [x[0], r2(x[1] - o[1]), r2(x[2] - o[2])]; }).filter(x => x[1] || x[2]); c.saw('SST-02 now ' + JSON.stringify(now)); c.saw('change since before the invoices ' + JSON.stringify(delta));
  c.ok('report holds at least what A adds', delta.some(x => x[1] >= 1038.82 - 0.005) && delta.some(x => x[1] >= 1289.2 - 0.005), JSON.stringify(delta));
}, {limit: 420});
