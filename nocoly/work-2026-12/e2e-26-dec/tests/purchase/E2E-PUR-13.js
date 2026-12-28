// ═══ part 1
const B = T.from('E2E-PUR-01'), N = B.names;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
await T.step(1, async c => {
  if (!S.po) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name('Q-13')}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 10}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  await c.until('Purchase Orders', T.need('po'), {'Untaxed Amount': 1000, 'Taxes': 100, 'Total': 1100}, 90);
  S.poNo = (await api.get('Purchase Orders', S.po, ['Order Reference']))['Order Reference'];
  if (/^RFQ/.test((await api.get('Purchase Orders', S.po, ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); await press(c, 'Confirm Order'); }
  await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order', 'Billing Status': 'Nothing to Bill'}, 90);
  S.receipt = S.receipt || await born('Purchase Orders', S.po, 'Receipts'); await c.until('Transfers', T.need('receipt'), {'Status': 'Ready'}, 90);
  await c.lines('Transfers', S.receipt, 'Detailed Operations', [{'Product': N.chair, 'Quantity': 10}], {secs: 60});
  c.eq('receipts of the order', (await api.related('Purchase Orders', S.po, 'Receipts', [])).length, 1);
}, {limit: 240});
await T.step(2, async c => {
  if (!S.dep) { await fresh('Invoices', 'Bills'); await ems.fill({'Type': 'Vendor Bill'}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': N.alpha, 'Invoice Date': T.day(0), 'Customer Reference': T.name('DEP-13')}); await ems.addRow('Lines', {'Label': '30 % deposit', 'Quantity': 1, 'Unit Price': 300}); const r = await ems.submit(); c.saved('deposit bill', r); S.dep = r.rowId; }
  await c.until('Invoices', T.need('dep'), {'Type': 'Vendor Bill', 'Status': 'Draft', 'Untaxed Amount': 300, 'Tax': 0, 'Total': 300, 'Purchase Orders': ''}, 90);
});
await T.step(3, async c => {
  if (!(await api.get('Invoices', T.need('dep'), ['Purchase Orders']))['Purchase Orders']) {
    await ems.open('Invoices', S.dep, 'Bills'); await ems.press('Add to Purchase Order', {confirm: false}); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last(); await w.locator('.customFormItem').first().waitFor({timeout: 30000}); await ems.idle(500, 5000);
    const names = await w.locator('.customFormItem').allInnerTexts(); c.saw('window: ' + names.join(' | ').replace(/\s+/g, ' ').slice(0, 200));
    const field = /Order to match/.test(names.join(' ')) ? 'Order to match' : names[0].split('\n')[0].replace('*', '').trim();
    const got = await ems.fill({[field]: S.poNo}); c.has('the order chosen', got[field], S.poNo);
    const r = await ems.submit(); const m = await ems.watch(2000); c.saw(`message: ${m.join(' ').slice(0, 200) || 'none seen'}; answer ok ${r && r.ok}`);
  }
  await c.until('Invoices', S.dep, {'Purchase Orders': S.poNo}, 60);
  await c.until('Purchase Orders', S.po, {'Total': 1100, 'Bill Count': 1, 'Billing Status': 'Waiting Bills'}, 90);
  await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Product': N.chair, 'Quantity': 10, 'Billed Qty': 0}, {'Display Type': 'Section', 'Description': /Down Payments/}, {'Quantity': 0, 'Unit Price': 300, 'Billed Qty': 1, 'To Bill': -1}], {secs: 60});
  c.eq('receipts unchanged', (await api.related('Purchase Orders', S.po, 'Receipts', [])).length, 1);
  await c.lines('Transfers', S.receipt, 'Detailed Operations', [{'Product': N.chair, 'Quantity': 10}], {secs: 30});
}, {limit: 240});
await T.step(4, async c => {
  if ((await api.get('Invoices', T.need('dep'), ['Status'])).Status === 'Draft') { await ems.open('Invoices', S.dep, 'Bills'); await press(c, 'Confirm'); }
  await c.until('Invoices', S.dep, {'Status': 'Posted'}, 120);
  if ((await api.get('Invoices', S.dep, ['Payment Status']))['Payment Status'] !== 'Paid') { await c.until('Invoices', S.dep, {'Amount Due': 300}, 90); await ems.open('Invoices', S.dep, 'Bills'); await ems.press('Pay', {confirm: false}); for (let i = 0; i < 30 && !String(await ems.value('Payment Amount') || ''); i++) await sleep(1000); /* the window fills the amount a moment after it opens */ c.eq('amount offered', await ems.value('Payment Amount'), 300); await ems.fill({'Payment Method': 'Manual Payment (Bank)', 'Payment Date': T.day(0)}); c.saved('payment', await ems.submit()); }
  await c.until('Invoices', S.dep, {'Payment Status': 'Paid', 'Amount Due': 0}, 120);
}, {limit: 300});

// ═══ part 2
const B = T.from('E2E-PUR-01'), N = B.names;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
await T.step(5, async c => {
  if ((await api.get('Transfers', T.need('receipt'), ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.receipt); await press(c, 'Validate'); }
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 120);
  await c.until('Purchase Orders', S.po, {'Receipt Status': 'Fully Received', 'Billing Status': 'Waiting Bills'}, 120);
  await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Product': N.chair, 'Received Qty': 10, 'To Bill': 10}, {'Display Type': 'Section'}, {'Quantity': 0, 'To Bill': -1}], {secs: 60});
}, {limit: 300});
await T.step(6, async c => {
  if (!S.bill) { await ems.open('Purchase Orders', T.need('po')); await press(c, 'Create Bill'); S.bill = await born('Purchase Orders', S.po, 'Bills', [S.dep]); }
  await c.until('Invoices', T.need('bill'), {'Type': 'Vendor Bill', 'Untaxed Amount': 700, 'Tax': 100, 'Total': 800}, 90);
  await c.lines('Invoices', S.bill, 'Lines', [{'Product': N.chair, 'Quantity': 10, 'Unit Price': 100, 'Subtotal': 1000}, {'Display Type': 'Section', 'Label': /Down Payments/}, {'Quantity': -1, 'Unit Price': 300, 'Subtotal': -300}], {secs: 60});
  await c.until('Purchase Orders', S.po, {'Billing Status': 'Fully Billed', 'Bill Count': 2}, 90);
  await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Product': N.chair, 'To Bill': 0}, {'Display Type': 'Section'}, {'Quantity': 0, 'To Bill': 0}], {secs: 60});
}, {limit: 300});
await T.step(7, async c => {
  await calm('Invoices', T.need('bill'));
  if ((await api.get('Invoices', S.bill, ['Status'])).Status === 'Draft') { c.saved('date and reference', await ems.edit('Invoices', S.bill, {'Invoice Date': T.day(0), 'Customer Reference': T.name('INV-13')}, 'Bills')); await ems.reload(); await press(c, 'Confirm'); }
  await c.until('Invoices', S.bill, {'Status': 'Posted', 'Total': 800}, 120);
  const items = async id => (await poll(async () => { const r = await api.related('Invoices', id, 'Items', ['Account', 'Debit', 'Credit']); return r.length >= 2 ? r : null; })) || [];
  const d = await items(S.dep), l = await items(S.bill); const n = v => Number(v || 0);
  const acc = (d.find(x => n(x.Debit) === 300) || {}).Account; c.ok('deposit bill debits an account', !!acc, JSON.stringify(d.map(x => [x.Account, x.Debit, x.Credit])));
  const lines = JSON.stringify(l.map(x => [x.Account, x.Debit, x.Credit]));
  c.ok('last bill credits the same account 300', l.some(x => x.Account === acc && n(x.Credit) === 300), lines);
  c.ok('440100 gets 800 credit', l.filter(x => /440100/.test(x.Account)).reduce((s, x) => s + n(x.Credit), 0) === 800, lines);
  if ((await api.get('Invoices', S.bill, ['Payment Status']))['Payment Status'] !== 'Paid') { await c.until('Invoices', S.bill, {'Amount Due': 800}, 90); await ems.open('Invoices', S.bill, 'Bills'); await ems.press('Pay', {confirm: false}); for (let i = 0; i < 30 && !String(await ems.value('Payment Amount') || ''); i++) await sleep(1000); /* the window fills the amount a moment after it opens */ c.eq('amount offered', await ems.value('Payment Amount'), 800); await ems.fill({'Payment Method': 'Manual Payment (Bank)', 'Payment Date': T.day(0)}); c.saved('payment', await ems.submit()); }
  await c.until('Invoices', S.bill, {'Payment Status': 'Paid', 'Amount Due': 0}, 120); await c.until('Invoices', S.dep, {'Payment Status': 'Paid', 'Total': 300}, 30);
  await c.until('Purchase Orders', S.po, {'Total': 1100, 'Billing Status': 'Fully Billed'}, 30);
}, {limit: 300});
