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
  const bank = (await api.find(JR, '', ['Journal Name', 'Suspense Account'], {where: {'Journal Name': 'Bank'}})).find(x => x['Journal Name'] === 'Bank'); S.susp = bank['Suspense Account'];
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
  S['d' + k] = S['d' + k] || await born(O, o, 'Deliveries'); await c.until(TR, T.need('d' + k), {'Status': /Ready|Done/}, 120);
  if ((await state(TR, S['d' + k])) !== 'Done') { await sleep(6000); await ems.open(TR, S['d' + k]); await press(c, 'Validate'); } await c.until(TR, S['d' + k], {'Status': 'Done'}, 120); await c.until(O, o, {'Delivery Status': 'Fully Delivered'}, 90);
  if (!S['i' + k]) { await sleep(6000); await ems.open(O, o); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S['i' + k] = await born(O, o, 'Invoices'); }
  const i = S['i' + k]; await c.until(INV, T.need('i' + k), {'Total': tot[2], 'Journal': N.sj}, 90);
  if ((await state(INV, i)) === 'Draft') { await calm(INV, i); await ems.open(INV, i, 'Invoices'); await press(c, 'Confirm'); }
  const r = await c.until(INV, i, {'Status': 'Posted'}, 120); S['no' + k] = r.Number || await state(INV, i, 'Number');
  await entry(c, 'items of the invoice ' + k, i, [`220100 ${tot[2]}/0`, `510000 0/${tot[0]}`, `470200 0/${tot[1]}`]);
  // the cost of the goods sold stands in an entry of its own (a recorded difference from Odoo)
  const e = await poll(() => born(INV, i, 'Cost of Goods Sold Entry'), v => !!v, 60); c.ok('cost of goods sold entry', !!e, e || 'none'); S['cogs' + k] = e;
  if (e) { await entry(c, 'cost of the goods ' + k, e, [`610300 ${qty * 40}/0`, `260400 0/${qty * 40}`]); const x = await c.until(INV, e, {'Status': 'Posted'}, 120); c.saw(`cost entry ${x.Number} in journal ${x.Journal}, ${x.Status}`); S.stockJournal = x.Journal; }
};
await T.step(6, async c => { await sale(c, 1, 6, [1200, 120, 1320]); }, {limit: 600});
await T.step(7, async c => { await sale(c, 2, 2, [400, 40, 440]); c.eq('second invoice', await state(INV, S.i2, 'Payment Status'), 'Not Paid'); }, {limit: 600});
const pay = async (c, key, id, view, amount) => {
  if ((await state(INV, id, 'Payment Status')) === 'Not Paid') { await sleep(6000); await ems.open(INV, id, view); const p = await ems.press('Pay', {fill: {'Payment Method': `Manual Payment (${N.bj})`}, confirm: false}); c.eq('amount proposed', await ems.value('Payment Amount'), amount); c.saw('journal of the window: ' + await ems.value('Journal').catch(() => 'no Journal field')); c.saved('Pay', await ems.submit()); }
  await c.until(INV, id, {'Payment Status': /^(Paid|In Payment)/, 'Amount Due': zero}, 120); S[key] = await born(INV, id, 'Payments'); const x = await api.get('Payments', T.need(key), ['Amount', 'Journal', 'Number', 'Status', 'Payment Type']); c.eq('journal of the payment', x.Journal, N.bj); c.eq('amount of the payment', num(x.Amount), amount); c.saw(`${x.Number} ${x['Payment Type']} ${x.Status}`);
};
await T.step(8, async c => { await pay(c, 'payIn', T.need('i1'), 'Invoices', 1320); await pay(c, 'payOut', T.need('bill'), 'Bills', 1000); c.eq('invoice', await state(INV, S.i1, 'Payment Status'), 'Paid'); c.eq('bill', await state(INV, S.bill, 'Payment Status'), 'Paid'); }, {limit: 500});
await T.step(9, async c => {
  c.saw('the flow books the wages on 450000, but that account is archived (Active off) and is rightly not offered; its sub-account 450100 Accruals is used');
  if (!S.wages) { await fresh(INV, 'Journal Entries'); await ems.fill({'Type': 'Journal Entry'}); await ems.idle(500, 4000); await ems.fill({'Journal': N.ej, 'Accounting Date': today}); await ems.tab('Journal Items'); await ems.addRow('Items', {'Account': '620100', 'Debit': 500}); await ems.addRow('Items', {'Account': '450100', 'Credit': 500}); const r = await ems.submit(); c.saved('entry', r); S.wages = r.rowId; }
  if ((await state(INV, T.need('wages'))) === 'Draft') { await calm(INV, S.wages); await ems.open(INV, S.wages, 'Journal Entries'); await press(c, 'Confirm'); }
  await c.until(INV, S.wages, {'Status': 'Posted', 'Journal': N.ej}, 120); await entry(c, 'items of the wages', S.wages, ['620100 500/0', '450100 0/500']);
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
  await c.until(INV, S.receiptE, {'Payment Status': /^(Paid|In Payment)/, 'Amount Due': zero}, 120); S.payExp = await born(INV, S.receiptE, 'Payments'); c.eq('journal of the payment', (await api.get('Payments', T.need('payExp'), ['Journal'])).Journal, N.bj);
  await c.until(EX, S.claim, {'Status': 'Paid'}, 130);
}, {limit: 600});

// ═══ part 3
const BS = 'Bank Statements', BT = 'Bank Transactions', N = S.names, today = T.day(0);
await T.step(11, async c => {
  const L6 = [['share capital', 3000, ''], ['receipt from customer', 1320, N.cafe], ['transfer to vendor', -1000, N.vendor], ['wages', -500, ''], ['claim refund', -108, N.emp], ['service charge', -5, '']];
  if (!S.stId) { await ems.startNew(BS, 'All'); await ems.fill({'Reference': N.st, 'Date': today, 'Journal': N.bj, 'Starting Balance': 0}); const r = await ems.submit(); c.saved('statement', r); S.stId = r.rowId; }
  const have = async () => api.related(BS, T.need('stId'), 'Statement lines', ['Label']);
  for (const [label, amount, partner] of L6) if (!(await have()).some(x => x.Label === label)) {
    await ems.open(BS, S.stId, 'All'); const p = ems.page; await p.locator('button:visible').filter({hasText: /^\s*Transaction\s*$/}).first().click(); await p.locator('.workSheetNewRecord:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(800, 8000);
    await ems.fill({'Label': label, 'Date': today, 'Amount': amount, ...(partner ? {'Partner': partner} : {})}, {ws: BT}); c.saved(label, await ems.submit()); await sleep(2000); }
  await c.until(BS, S.stId, {'Computed Balance': 2707}, 120);
  S.tx = Object.fromEntries((await have()).map(x => [x.Label, x._rowid])); c.eq('transactions', Object.keys(S.tx).length, 6);
  for (const [label, key] of [['receipt from customer', 'payIn'], ['transfer to vendor', 'payOut'], ['claim refund', 'payExp']]) { const no = (await api.get('Payments', T.need(key), ['Number'])).Number; await c.until(BT, S.tx[label], {'Journal': N.bj, 'Proposal': new RegExp(no.replace(/\//g, '.'))}, 90); }
}, {limit: 600});

// ═══ part 4
const BT = 'Bank Transactions', LN = 'Bank Reconciliation Lines';
const state = async label => (await api.get(BT, S.tx[label], ['Is Reconciled']))['Is Reconciled'];
const wait = async label => { for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) if ((await state(label)) === 'on') return true; return false; };
const open = async label => { await sleep(6000); await ems.open(BT, S.tx[label], 'All'); };
await T.step(12, async c => {
  T.need('tx'); c.saw('the flow books the capital on 310000 and the wages on 450000; both are archived parent accounts (Active off) and are rightly not offered: 310100 and 450100 are used');
  for (const label of Object.keys(S.tx)) await c.until(BT, S.tx[label], {'Journal Entry': /\d/}, 300);      // on a busy day the entry of a transaction comes minutes after it
  for (const label of ['receipt from customer', 'transfer to vendor', 'claim refund']) if ((await state(label)) !== 'on') { await open(label); c.saved('Validate ' + label, await ems.press('Validate')); await c.until(BT, S.tx[label], {'Is Reconciled': 'on'}, 150); }
  for (const [label, code] of [['share capital', '310100'], ['wages', '450100']]) if ((await state(label)) !== 'on') { await open(label);      // a line of your own, then Validate
    if (!(await api.related(BT, S.tx[label], LN, ['Kind'])).length) { const p = ems.page; await p.locator('.recordInfoCon button:visible').filter({hasText: /^\s*Line\s*$/}).first().click(); await p.locator('.workSheetNewRecord:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(800, 8000);
      await ems.fill({'Label': label, 'Kind': 'Write-off', 'Account': code}, {ws: 'Reconciliation Lines'}); c.saved('line ' + label, await ems.submit()); await sleep(8000); await ems.open(BT, S.tx[label], 'All'); }
    c.saved('Validate ' + label, await ems.press('Validate')); await c.until(BT, S.tx[label], {'Is Reconciled': 'on'}, 150); }
  if ((await state('service charge')) !== 'on') { await open('service charge'); c.saved('Bank Charges', await ems.press('Bank Charges')); if (!(await wait('service charge'))) { await ems.reload(); c.saved('Validate', await ems.press('Validate')); } }
  for (const label of Object.keys(S.tx)) await c.until(BT, S.tx[label], {'Is Reconciled': 'on', 'Residual Amount': v => Number(String(v || 0).replace(/[^\d.-]/g, '')) === 0}, 150);
  for (const k of ['payIn', 'payOut', 'payExp']) await c.until('Payments', S[k], {'At the Bank': /^yes/i}, 120);
}, {limit: 1200});

// ═══ part 5
const AR = 'Accounting Reports', N = S.names, today = T.day(0), num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
await T.step(14, async c => {
  if (!S.pl) { await ems.startNew(AR, 'Partner Ledger'); await ems.fill({'Report': 'Partner Ledger', 'Date From': today, 'Date To': today}); const r = await ems.submit(); c.saved('partner ledger', r); S.pl = r.rowId; }
  await c.until(AR, T.need('pl'), {'Status': 'Ready'}, 180); await sleep(8000);
  let rows = [], table = '';
  for (const t of ['Ledger Lines', 'Balances', 'Lines']) { const x = await api.related(AR, S.pl, t, ['Name', 'Debit', 'Credit', 'Balance', 'End Balance'], 1000).catch(() => []); if (x.some(y => (y.Name || '').includes(N.cafe))) { rows = x; table = t; break; } }
  const of = n => rows.filter(x => (x.Name || '').includes(n)); c.saw(`table ${table}: ` + JSON.stringify([...of(N.cafe), ...of(N.vendor), ...of(N.emp)].map(x => [x.Name.replace(/TEST 26DEC NEW /g, ''), x.Debit, x.Credit, x['End Balance'], x.Balance])).slice(0, 800));
  for (const [n, want] of [[N.cafe, 440], [N.vendor, 0], [N.emp, 0]]) { const l = of(n); c.ok('in the ledger: ' + n, l.length > 0, l.length); const sum = l.reduce((s, x) => s + num(x.Debit) - num(x.Credit), 0); c.eq('owes: ' + n, Math.round((table === 'Ledger Lines' ? sum : num((l[0] || {})['End Balance'])) * 100) / 100, want); }
}, {limit: 500});

// ═══ part 6
const AR = 'Accounting Reports', INV = 'Invoices', N = S.names, today = T.day(0), num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100;
const report = async (c, key, type, v) => { if (!S[key]) { await ems.startNew(AR, type); await ems.fill({'Report': type, ...v, 'Journals': [N.sj, N.pj, N.ej, N.bj]}); const r = await ems.submit(); c.saved(type, r); S[key] = r.rowId; } await c.until(AR, T.need(key), {'Status': 'Ready'}, 180); await sleep(6000); };
// what the two cost of goods entries add (they stand in the journal Inventory Valuation, not in an own journal)
const cogs = async () => { const o = {}; for (const id of [S.cogs1, S.cogs2]) for (const x of await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])) { const k = x.Account.slice(0, 6); o[k] = (o[k] || 0) + num(x.Debit) - num(x.Credit); } return o; };
await T.step(15, async c => {
  await report(c, 'tb', 'Trial Balance', {'Date From': today, 'Date To': today});
  const rows = await api.related(AR, S.tb, 'Balances', ['Name', 'Debit', 'Credit', 'End Balance'], 1000), add = await cogs(), of = code => rows.filter(x => x.Name.trim().startsWith(code)).reduce((s, x) => s + num(x['End Balance']), 0);
  c.saw('the cost of goods stands in entries of the journal Inventory Valuation (recorded difference from Odoo, 41-fifo-perpetual.md): they are added here. They give ' + JSON.stringify(add));
  c.saw('lines: ' + rows.map(x => `${x.Name.slice(0, 12).trim()} ${x['End Balance']}`).join(' ; '));
  for (const [code, want] of [[S.code, 2707], ['220100', 440], ['260400', 680], ['610300', 320], ['620100', 500], ['631300', 5], ['440100', 108], ['470200', -160], ['310100', -3000], ['510000', -1600], ['450100', 0], ['210400', 0]]) c.eq(code, r2(of(code) + (add[code] || 0)), want);
  const sum = [...new Set([...rows.map(x => x.Name.trim().slice(0, 6)).filter(k => /^\d{6}$/.test(k)), ...Object.keys(add)])].map(k => r2(of(k) + (add[k] || 0))); c.eq('debit side', r2(sum.filter(v => v > 0).reduce((s, v) => s + v, 0)), 4760); c.eq('credit side', r2(-sum.filter(v => v < 0).reduce((s, v) => s + v, 0)), 4760);
}, {limit: 400});
await T.step(16, async c => {
  await report(c, 'pnl', 'Profit and Loss', {'Date From': today, 'Date To': today});
  const rows = await api.related(AR, S.pnl, 'Lines', ['Name', 'Balance'], 1000); c.saw(rows.map(x => `${x.Name.trim()} ${x.Balance}`).join(' ; ').slice(0, 900)); const add = await cogs(); S.net = num((rows.find(x => /^Net Profit/i.test(x.Name.trim())) || {}).Balance);
  const of = re => num((rows.find(x => re.test(x.Name.trim())) || {}).Balance);
  c.eq('income', of(/^510000/), 1600); c.eq('wages', of(/^620100/), 500); c.eq('bank charges', of(/^631300/), 5); c.eq('net profit of the own journals less the cost of goods', r2(S.net - (add['610300'] || 0)), 775); c.eq('less the claim', r2(S.net - (add['610300'] || 0) - 108), 667);
}, {limit: 400});

// ═══ part 7
const AR = 'Accounting Reports', INV = 'Invoices', JR = 'Journals', N = S.names, today = T.day(0), num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100;
await T.step(17, async c => {
  if (!S.bs) { await ems.startNew(AR, 'Balance Sheet'); await ems.fill({'Report': 'Balance Sheet', 'Date To': today, 'Journals': [N.sj, N.pj, N.ej, N.bj]}); const r = await ems.submit(); c.saved('balance sheet', r); S.bs = r.rowId; }
  await c.until(AR, T.need('bs'), {'Status': 'Ready'}, 180); await sleep(6000);
  const rows = await api.related(AR, S.bs, 'Lines', ['Name', 'Balance'], 1000); c.saw(rows.map(x => `${x.Name.trim().slice(0, 26)} ${x.Balance}`).join(' ; ').slice(0, 1200));
  const of = re => num((rows.find(x => re.test(x.Name.trim())) || {}).Balance); let cogs = 0; for (const id of [S.cogs1, S.cogs2]) for (const x of await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])) if (/^260400/.test(x.Account)) cogs += num(x.Debit) - num(x.Credit);
  const assets = of(/^(TOTAL )?ASSETS$/i), liab = of(/^(TOTAL )?LIABILITIES$/i), eq = of(/^(TOTAL )?EQUITY$/i);
  c.eq('assets, with the stock taken out by the cost entries', r2(assets + cogs), 3827); c.eq('liabilities and equity of the own journals less the cost of goods', r2(liab + eq + cogs), 3827); c.eq('share capital', of(/^310100/), 3000); c.eq('tax', of(/^470200/), 160);
  for (const [k, ws] of [['sjId', N.sj], ['pjId', N.pj], ['ejId', N.ej], ['bjId', N.bj]]) if ((await api.find(JR, '', ['Journal Name'], {where: {'Journal Name': ws}})).some(x => x['Journal Name'] === ws)) { if (!S['arch' + k]) { await sleep(6000); await ems.open(JR, S[k], 'Journals'); c.saved('Archive ' + ws, await ems.press('Archive')); await sleep(3000); S['arch' + k] = 1; } }
  await ems.list(JR, 'Journals'); const left = []; for (const n of [N.sj, N.pj, N.ej, N.bj]) { const l = await ems.listRows(n); if (Array.isArray(l) && l.some(x => Object.values(x).includes(n))) left.push(n); } c.eq('own journals still in the list Journals', left.join(', '), '');
  for (const [k, d] of [['bill', S.bill], ['invoice 1', S.i1], ['invoice 2', S.i2], ['wages', S.wages]]) c.eq(k + ' stays', (await api.get(INV, d, ['Status'])).Status, 'Posted');
}, {limit: 500});
