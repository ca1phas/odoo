// ═══ part 1
const INV = 'Invoices', COA = 'Chart of Accounts', JR = 'Journals', PV = 'Product Variants', PO = 'Purchase Orders', MO = 'Manufacturing Orders', O = 'Orders', TR = 'Transfers', EX = 'Expenses', BS = 'Bank Statements', BT = 'Bank Transactions', AR = 'Accounting Reports', today = T.day(0);
S.names = S.names || {bankAcc: T.name('month bank account'), sj: T.name('month sales'), pj: T.name('month purchases'), ej: T.name('month entries'), bj: T.name('month bank'), cat: T.name('month goods'), wood: T.name('month wood'), table: T.name('month table'), vendor: T.name('Month Timber'), cafe: T.name('Month Cafe'), emp: T.name('Month Carpenter'), travel: T.name('month travel'), taxi: T.name('taxi and parking'), st: T.name('month statement')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, r2 = v => Math.round(v * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const fresh = async (ws, view) => { for (let i = 0; ; i++) try { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return; } catch (e) { if (i >= 2) throw e; await sleep(2500); } };
const make = async (c, key, ws, view, vals, after) => { if (S[key]) return; await fresh(ws, view); await ems.fill(vals); if (after) await after(); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
// the journal items of a document, as account-code debit/credit, sorted
const items = async id => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)).map(x => `${x.Account.slice(0, 6)} ${num(x.Debit)}/${num(x.Credit)}`).sort().join(' ; ');
const entry = async (c, label, id, want) => { const w = [...want].sort().join(' ; '); const got = await poll(() => items(id), v => v === w, 90); c.eq(label, got || '', w); };
await T.step(1, async c => {
  if (!S.code) S.code = '9' + T.code('acc_month', 5, '0123456789');
  await make(c, 'acc', COA, 'Chart of Accounts', {'Account Name': N.bankAcc, 'Code': S.code, 'Type': 'Bank and Cash'}); await c.until(COA, T.need('acc'), {'Type': 'Bank and Cash'}, 30); S.accName = `${S.code} ${N.bankAcc}`;
  const bank = (await api.find(JR, 'Bank', ['Journal Name', 'Suspense Account'])).find(x => x['Journal Name'] === 'Bank'); S.susp = bank['Suspense Account'];
  for (const [k, name, type, more] of [['sjId', N.sj, 'Sales', {'Default Account': '510000'}], ['pjId', N.pj, 'Purchase', {'Default Account': '610300'}], ['ejId', N.ej, 'Miscellaneous', {}], ['bjId', N.bj, 'Bank', {'Default Account': S.accName, 'Suspense Account': S.susp}]]) {
    if (S[k]) continue; await fresh(JR, 'Journals'); await ems.fill({'Journal Name': name, 'Type': type, 'Sequence Prefix': T.code('pfx_' + k)}); if (Object.keys(more).length) await ems.fill(more); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; }
  await c.until(JR, S.bjId, {'Default Account': new RegExp('^' + S.code), 'Suspense Account': /^210400/}, 30);
}, {limit: 400});
await T.step(2, async c => {
  await make(c, 'catId', 'Product Categories', 'Categories', {'Name': N.cat, 'Costing Method': 'Average Cost (AVCO)', 'Inventory Valuation': 'Perpetual (at invoicing)', 'Stock Valuation Account': '260400', 'Expense Account': '610300', 'Income Account': '510000'});
  await c.until('Product Categories', T.need('catId'), {'Stock Valuation Account': /^260400/, 'Expense Account': /^610300/, 'Income Account': /^510000/, 'Inventory Valuation': /Perpetual/}, 30);
  const clear = f => async () => { for (const x of f) if (await ems.value(x).catch(() => '')) await ems.fill({[x]: ''}); };
  await make(c, 'woodP', 'Products', 'Products', {'Name': N.wood, 'Category': N.cat, 'Track Inventory': 'on', 'Purchase': 'on'}, clear(['Sales Taxes', 'Purchase Taxes']));
  await make(c, 'tableP', 'Products', 'Products', {'Name': N.table, 'Category': N.cat, 'Track Inventory': 'on', 'Sales Price': 200, 'Sales Taxes': '10% G'}, clear(['Purchase Taxes']));
  await c.rec('Products', T.need('woodP'), {'Sales Taxes': '', 'Purchase Taxes': ''}); await c.rec('Products', T.need('tableP'), {'Sales Taxes': '10% G', 'Sales Price': 200});
  for (const [p, v, n] of [['woodP', 'woodV', N.wood], ['tableP', 'tableV', N.table]]) { const l = await c.lines('Products', S[p], 'Variants', [{'Product': n}], {secs: 60}); S[v] = l[0] && l[0]._rowid; }
  if (!S.bom) { await fresh('Bills of Materials', 'Bills of Materials'); await ems.fill({'Product': N.table}); await poll(() => ems.value('Unit'), v => !!v, 25); c.saved('component', await ems.addRow('Components', {'Component': N.wood, 'Quantity': 4})); const r = await ems.submit(); c.saved('bom', r); S.bom = r.rowId; }
  await c.lines('Bills of Materials', T.need('bom'), 'Components', [{'Component': N.wood, 'Quantity': 4}], {secs: 30, exact: true});
  await make(c, 'vendorId', 'Contacts', 'Vendors', {'Name': N.vendor, 'Country': 'Malaysia'}); await make(c, 'cafeId', 'Contacts', 'Contacts', {'Name': N.cafe, 'Country': 'Malaysia'});
  await make(c, 'empId', 'Employees', 'Employees', {'Employee Name': N.emp, 'Expense Approver': 'Boon Hong Chai (Travis)'}); await c.until('Employees', T.need('empId'), {'Work Contact': new RegExp(N.emp)}, 90);
}, {limit: 600});
await T.step(3, async c => {
  if (!S.po) { await fresh(PO, 'Requests for Quotation'); await ems.fill({'Vendor': N.vendor}); await ems.addRow('Order Lines', {'Product': N.wood, 'Quantity': 100, 'Unit Price': 10}); const r = await ems.submit(); c.saved('purchase order', r); S.po = r.rowId; }
  await c.until(PO, T.need('po'), {'Untaxed Amount': 1000, 'Taxes': zero, 'Total': 1000}, 90);
  if (/^RFQ/.test(await state(PO, S.po))) { await ems.open(PO, S.po); await press(c, 'Confirm Order'); } await c.until(PO, S.po, {'Status': 'Purchase Order'}, 90);
  S.receipt = S.receipt || await born(PO, S.po, 'Receipts'); await c.until(TR, T.need('receipt'), {'Status': 'Ready'}, 90);
  if ((await state(TR, S.receipt)) !== 'Done') { await ems.open(TR, S.receipt); await press(c, 'Validate'); } await c.until(TR, S.receipt, {'Status': 'Done'}, 120);
  await c.until('Products', S.woodP, {'On Hand': 100, 'Total Value': 1000}, 90); await c.until(PV, S.woodV, {'Cost': 10}, 60);
}, {limit: 400});
await T.step(4, async c => {
  if (!S.bill) { await c.until(PO, T.need('po'), {'Billing Status': 'Waiting Bills'}, 120); await ems.open(PO, S.po); await press(c, 'Create Bill'); S.bill = await born(PO, S.po, 'Bills'); }
  await c.until(INV, T.need('bill'), {'Type': 'Vendor Bill', 'Total': 1000}, 90);
  if ((await state(INV, S.bill)) === 'Draft') { await calm(INV, S.bill); c.saved('journal and date', await ems.edit(INV, S.bill, {'Journal': N.pj, 'Invoice Date': today}, 'Bills')); await ems.reload(); await press(c, 'Confirm'); }
  const r = await c.until(INV, S.bill, {'Status': 'Posted', 'Journal': N.pj, 'Total': 1000}, 120); S.billNo = r.Number;
  await entry(c, 'items of the bill', S.bill, ['260400 1000/0', '440100 0/1000']);
}, {limit: 400});

// ═══ part 2
const INV = 'Invoices', COA = 'Chart of Accounts', JR = 'Journals', PV = 'Product Variants', PO = 'Purchase Orders', MO = 'Manufacturing Orders', O = 'Orders', TR = 'Transfers', EX = 'Expenses', BS = 'Bank Statements', BT = 'Bank Transactions', AR = 'Accounting Reports', today = T.day(0);
S.names = S.names || {bankAcc: T.name('month bank account'), sj: T.name('month sales'), pj: T.name('month purchases'), ej: T.name('month entries'), bj: T.name('month bank'), cat: T.name('month goods'), wood: T.name('month wood'), table: T.name('month table'), vendor: T.name('Month Timber'), cafe: T.name('Month Cafe'), emp: T.name('Month Carpenter'), travel: T.name('month travel'), taxi: T.name('taxi and parking'), st: T.name('month statement')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, r2 = v => Math.round(v * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const fresh = async (ws, view) => { for (let i = 0; ; i++) try { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return; } catch (e) { if (i >= 2) throw e; await sleep(2500); } };
const make = async (c, key, ws, view, vals, after) => { if (S[key]) return; await fresh(ws, view); await ems.fill(vals); if (after) await after(); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
// the journal items of a document, as account-code debit/credit, sorted
const items = async id => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)).map(x => `${x.Account.slice(0, 6)} ${num(x.Debit)}/${num(x.Credit)}`).sort().join(' ; ');
const entry = async (c, label, id, want) => { const w = [...want].sort().join(' ; '); const got = await poll(() => items(id), v => v === w, 90); c.eq(label, got || '', w); };
await T.step(5, async c => {
  if (!S.mo) { await fresh(MO, MO); await ems.fill({'Product': N.table, 'Quantity To Produce': 10}); await poll(() => ems.value('Unit'), v => !!v, 25); await ems.idle(500, 4000); const r = await ems.submit(); c.saved('manufacturing order', r); S.mo = r.rowId; }
  await c.lines(MO, T.need('mo'), 'Components', [{'Product': N.wood}], {secs: 60});
  if ((await state(MO, S.mo, 'State')) === 'Draft') { await ems.open(MO, S.mo); await press(c, 'Confirm'); await c.until(MO, S.mo, {'State': /Confirmed|Progress|Done/}, 90); }
  if ((await state(MO, S.mo, 'State')) !== 'Done') { await sleep(6000); await ems.open(MO, S.mo); if ((await ems.buttons()).some(b => b.name === 'Check availability')) { await press(c, 'Check availability'); await sleep(6000); await ems.reload(); } await press(c, 'Produce All'); }
  await c.until(MO, S.mo, {'State': 'Done'}, 150);
  await c.until('Products', S.woodP, {'On Hand': 60, 'Total Value': 600}, 90); await c.until('Products', S.tableP, {'On Hand': 10, 'Total Value': 400}, 90); await c.until(PV, S.tableV, {'Cost': 40}, 60);
}, {limit: 500});
const sale = async (c, k, qty, tot) => {
  if (!S['o' + k]) { await fresh(O, 'Quotations & Orders'); await ems.fill({'Customer': N.cafe, 'Journal': N.sj}); await ems.tab('Order Lines'); await ems.addRow('Order Lines', {'Product': N.table, 'Quantity': qty}); const r = await ems.submit(); c.saved('quotation ' + k, r); S['o' + k] = r.rowId; }
  const o = S['o' + k]; await c.until(O, T.need('o' + k), {'Untaxed Amount': tot[0], 'Tax': tot[1], 'Total': tot[2]}, 90);
  if ((await state(O, o)) === 'Quotation') { await sleep(6000); await ems.open(O, o); await press(c, 'Confirm'); } await c.until(O, o, {'Status': 'Sales Order'}, 90);
  S['d' + k] = S['d' + k] || await born(O, o, 'Deliveries'); await c.until(TR, T.need('d' + k), {'Status': 'Ready'}, 120);
  if ((await state(TR, S['d' + k])) !== 'Done') { await sleep(6000); await ems.open(TR, S['d' + k]); await press(c, 'Validate'); } await c.until(TR, S['d' + k], {'Status': 'Done'}, 120); await c.until(O, o, {'Delivery Status': 'Fully Delivered'}, 90);
  if (!S['i' + k]) { await sleep(6000); await ems.open(O, o); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S['i' + k] = await born(O, o, 'Invoices'); }
  const i = S['i' + k]; await c.until(INV, T.need('i' + k), {'Total': tot[2], 'Journal': N.sj}, 90);
  if ((await state(INV, i)) === 'Draft') { await calm(INV, i); await ems.open(INV, i, 'Invoices'); await press(c, 'Confirm'); }
  const r = await c.until(INV, i, {'Status': 'Posted'}, 120); S['no' + k] = r.Number || await state(INV, i, 'Number');
  await entry(c, 'items of the invoice ' + k, i, [`220100 ${tot[2]}/0`, `510000 0/${tot[0]}`, `470200 0/${tot[1]}`]);
  // the cost of the goods sold stands in an entry of its own (a recorded difference from Odoo)
  const e = await poll(() => born(INV, i, 'Cost of Goods Sold Entry'), v => !!v, 60); c.ok('cost of goods sold entry', !!e, e || 'none'); S['cogs' + k] = e;
  if (e) { await entry(c, 'cost of the goods ' + k, e, [`610300 ${qty * 40}/0`, `260400 0/${qty * 40}`]); const x = await api.get(INV, e, ['Journal', 'Status', 'Number']); c.saw(`cost entry ${x.Number} in journal ${x.Journal}, ${x.Status}`); S.stockJournal = x.Journal; c.eq('the cost entry is posted', x.Status, 'Posted'); }
};
await T.step(6, async c => { await sale(c, 1, 6, [1200, 120, 1320]); }, {limit: 600});
await T.step(7, async c => { await sale(c, 2, 2, [400, 40, 440]); c.eq('second invoice', await state(INV, S.i2, 'Payment Status'), 'Not Paid'); }, {limit: 600});
const pay = async (c, key, id, view, amount) => {
  if ((await state(INV, id, 'Payment Status')) === 'Not Paid') { await sleep(6000); await ems.open(INV, id, view); const p = await ems.press('Pay', {fill: {'Payment Method': `Manual Payment (${N.bj})`}, confirm: false}); c.eq('amount proposed', await ems.value('Payment Amount'), amount); c.saw('journal of the window: ' + await ems.value('Journal').catch(() => 'no Journal field')); c.saved('Pay', await ems.submit()); }
  await c.until(INV, id, {'Payment Status': /Paid|In Payment/, 'Amount Due': zero}, 120); S[key] = await born(INV, id, 'Payments'); const x = await api.get('Payments', T.need(key), ['Amount', 'Journal', 'Number', 'Status', 'Payment Type']); c.eq('journal of the payment', x.Journal, N.bj); c.eq('amount of the payment', num(x.Amount), amount); c.saw(`${x.Number} ${x['Payment Type']} ${x.Status}`);
};
await T.step(8, async c => { await pay(c, 'payIn', T.need('i1'), 'Invoices', 1320); await pay(c, 'payOut', T.need('bill'), 'Bills', 1000); c.eq('invoice', await state(INV, S.i1, 'Payment Status'), 'Paid'); c.eq('bill', await state(INV, S.bill, 'Payment Status'), 'Paid'); }, {limit: 500});
await T.step(9, async c => {
  if (!S.wages) { await fresh(INV, 'Journal Entries'); await ems.fill({'Type': 'Journal Entry'}); await ems.idle(500, 4000); await ems.fill({'Journal': N.ej, 'Accounting Date': today}); await ems.tab('Journal Items'); await ems.addRow('Items', {'Account': '620100', 'Debit': 500}); await ems.addRow('Items', {'Account': '450000', 'Credit': 500}); const r = await ems.submit(); c.saved('entry', r); S.wages = r.rowId; }
  if ((await state(INV, T.need('wages'))) === 'Draft') { await calm(INV, S.wages); await ems.open(INV, S.wages, 'Journal Entries'); await press(c, 'Confirm'); }
  await c.until(INV, S.wages, {'Status': 'Posted', 'Journal': N.ej}, 120); await entry(c, 'items of the wages', S.wages, ['620100 500/0', '450000 0/500']);
}, {limit: 300});
await T.step(10, async c => {
  await make(c, 'travelId', 'Products', 'Expense Categories', {'Name': N.travel, 'Product Type': 'Service', 'Expenses': 'on', 'Purchase Taxes': '8% S', 'Expense Account': '660600'});
  await sleep(S.claim ? 0 : 10000);
  await make(c, 'claim', EX, 'All', {'Description': N.taxi, 'Category': N.travel, 'Employee': N.emp, 'Unit Price': 108});
  await c.until(EX, T.need('claim'), {'Total': 108, 'Tax': 8}, 90);
  if ((await state(EX, S.claim)) === 'Draft') { await sleep(6000); await ems.open(EX, S.claim, 'All'); await press(c, 'Submit'); } await c.until(EX, S.claim, {'Status': /Submitted|Approved|Posted|Paid/}, 60);
  if ((await state(EX, S.claim)) === 'Submitted') { await sleep(6000); await ems.open(EX, S.claim, 'To Approve'); await press(c, 'Approve'); } await c.until(EX, S.claim, {'Status': /Approved|Posted|Paid/}, 60);
  if ((await state(EX, S.claim)) === 'Approved') { await sleep(6000); await ems.open(EX, S.claim, 'To Post'); await press(c, 'Post Journal Entries', {fill: {'Posting Date': today}}); }
  await c.until(EX, S.claim, {'Status': /Posted|Paid/}, 120); S.receiptE = S.receiptE || await born(EX, S.claim, 'Journal Entry');
  const x = await c.until(INV, T.need('receiptE'), {'Status': 'Posted', 'Total': 108, 'Journal': /^Purchases/}, 90); await entry(c, 'items of the claim', S.receiptE, ['660600 100/0', '660600 8/0', '440100 0/108']);
  if ((await state(INV, S.receiptE, 'Payment Status')) === 'Not Paid') { await sleep(6000); await ems.open(INV, S.receiptE, 'Purchase Receipts'); await press(c, 'Pay', {fill: {'Payment Method': `Manual Payment (${N.bj})`}}); }
  await c.until(INV, S.receiptE, {'Payment Status': /Paid|In Payment/, 'Amount Due': zero}, 120); S.payExp = await born(INV, S.receiptE, 'Payments'); c.eq('journal of the payment', (await api.get('Payments', T.need('payExp'), ['Journal'])).Journal, N.bj);
  await c.until(EX, S.claim, {'Status': 'Paid'}, 130);
}, {limit: 600});
