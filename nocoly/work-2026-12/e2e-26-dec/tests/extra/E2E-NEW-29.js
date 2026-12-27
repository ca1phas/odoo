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
  for (const [k, name, type, more] of [['sjId', N.sj, 'Sales', {}], ['pjId', N.pj, 'Purchase', {}], ['ejId', N.ej, 'Miscellaneous', {}], ['bjId', N.bj, 'Bank', {'Default Account': S.accName, 'Suspense Account': S.susp}]]) {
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
