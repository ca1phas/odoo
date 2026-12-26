# EMS cookbook for browser testers

Taken from the scripts in `tests/` whose steps passed (26 Dec 2026, 14:15, 21 flows) and from the code in `lib/`. `SALES-02.7` = flow E2E-SALES-02, step 7; its full code stands in `tests/sales/E2E-SALES-02.js`. Read `GUIDE-TEST.md` first.

## 1. A flow in 3 to 5 runs
- Before the first run: `./fl show <module> <FLOW>` and `./fl forms <module> <FLOW>` for all your flows: steps, views, fields by tab, buttons. Most first runs failed on a name, a hidden field or a form that was not drawn yet.
- Two or three parts a flow. Every new record behind `if (!S.x)`, every press behind the status it changes: a part sent again then makes nothing twice. Add a name with `S.names = {...S.names, car: …}`: `S.names.car = …` alone is not written to the state file at once.
- Give a step with two or more automations `{limit: 240}` or more. The default is 150 s; when it is over, the page is closed and the rest of the part does not run.
- First what is stored (`c.until`; `c.lines` with `secs`), then `await ems.reload()`, then the screen (`c.form`). A `c.form` that is wrong loads the whole app anew and reads once more.

## 2. Toolbox: copy what you use to the head of each part (a function does not live on in the next part)
```js
S.names = S.names || {buyer: T.name('Kilang Maju'), desk: T.name('oak desk')}; const N = S.names;      // in a later flow: const B = T.from('E2E-SALES-01'), N = B.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, today = T.day(0); const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);               // the buttons offered on the open record
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };      // fails when the form or the server refused, when nothing happened, and when the window never closed
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;      // the id of the record that an automation makes under a relation; had = ids that stood there before
const shut = async () => { await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(500); };      // close a window without saving
// a picker whose lines carry another name (Item to Add on a bill): choose by a text of the line
const pickLine = async (field, text) => { await (await ems.item(field)).loc.locator('.customFormItemControl').first().click(); const o = ems.page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText(text, {exact: false}).last(); await o.waitFor({timeout: 15000}); await o.click(); await sleep(600); };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };      // until no workflow has changed the record for 6 s
// the rows of a list that carry the word · a board after a search as {column: [titles of its cards]}
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const board = async (ws, view, word) => { await ems.list(ws, view); await ems.listRows(word); const cols = ems.page.locator('.boardDataRecordListWrap'), out = {}; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i), t = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'; out[t] = []; if (!(await w.locator('.boardDataRecordItemWrap').count())) continue;
  await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700); out[t] = (await w.locator('.boardDataRecordItemWrap .titleText').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()); } return out; };      // a column off the screen draws its cards only when it is scrolled to
// Print › <label> on the open record → the text of the Word file behind it, and a picture for the eye
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(4000); await n.screenshot({path: `${ems.dir}/${T.id}-print.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await (await w).saveAs(f);
    return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);      // serves every module: Till.offers(field, 'word') what a picker offers, chooses nothing · Till.count(stockId, qty) Count and Apply, '' = done
```

## 3. Recipes (inside `await T.step(n, async c => { … }, {limit: 240})`)
They use the helpers as repaired on 26 December, 15:00; the steps named in them did the same with ways round the old faults.
```js
// ═══ CONTACT, PRODUCT, STOCK ═══
// contact: SALES-01.1, .2, PUR-01.1. Country before State. A vendor: view 'Vendors', 'Vendor Payment Terms', 'Buyer': 'Boon Hong Chai (Travis)'
if (!S.buyer) { const r = await ems.create('Contacts', {'Name': N.buyer, 'Street': '12 Jalan Kilang', 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Shah Alam', 'ZIP': '40000', 'Customer Payment Terms': '30 Days'}, 'Contacts'); c.saved('buyer', r); S.buyer = r.rowId; }
await c.rec('Contacts', T.need('buyer'), {'Name': N.buyer, 'State': /^Selangor/, 'Customer Payment Terms': '30 Days'});
if (!S.store) { await ems.open('Contacts', S.buyer); await ems.tab('Contacts'); const r = await ems.addRow('Contacts', {'Name': N.store, 'Address Type': 'Delivery', 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Shah Alam', 'ZIP': '40150'}); c.saved('store', r); S.store = r.rowId; }      // an address of the company; or 'Invoice'
// product: SALES-01.4, .5, SVC-01.2, .3, PUR-01.2, POS-02.3. It can be sold when its variant is there: wait for that, then the pickers find it
const product = async (key, v) => { if (!S[key]) { const r = await ems.create('Products', v, 'Products'); c.saved(key, r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': v.Name}], {secs: 60}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
await product('desk', {'Name': N.desk, 'Sales Price': 500, 'Cost': 300, 'Unit': 'Units', 'Sales Taxes': '10% G', 'Invoicing Policy': 'Ordered quantities', 'Purchase': 'on', 'Purchase Taxes': '10% G'});      // goods: do not choose Product Type, 'Goods' stands there already
await product('honey', {'Name': N.honey, 'Sales Price': 18, 'Cost': 9, 'Sales Taxes': '0% NA', 'Tracking': 'By Lots'});                                        // or 'By Unique Serial Number'
await product('visit', {'Name': N.visit, 'Product Type': 'Service', 'Unit': 'Units', 'Sales Price': 150, 'Sales Taxes': '8% S', 'Invoicing Policy': 'Delivered quantities'});
// stock on hand of an own product: SVC-01.4. A new line in Stock with the count typed, then Apply
if (!S.deskQ) { const r = await ems.create('Stock', {'Product': N.desk, 'Location': 'WH/Stock', 'Counted': 300}, 'Stock'); c.saved('stock line', r); S.deskQ = r.rowId; }
if (zero((await api.get('Stock', T.need('deskQ'), ['On Hand']))['On Hand'])) { await ems.open('Stock', S.deskQ); await press(c, 'Apply'); }
await c.until('Stock', S.deskQ, {'On Hand': 300, 'Reserved': zero, 'Free To Use': 300}, 90); await c.until('Products', S.desk, {'On Hand': 300}, 90);
// with a lot: POS-02.6. The lot first, then the line, then the count
if (!S.lotA) { const r = await ems.create('Lots & Serial Numbers', {'Lot/Serial Number': N.lotA, 'Product': N.honey}, 'Lots & Serial Numbers'); c.saved('lot', r); S.lotA = r.rowId; }
if (!S.honeyQ) { const r = await ems.create('Stock', {'Product': N.honey, 'Location': 'WH/Stock', 'Lot/Serial Number': N.lotA}, 'Stock'); c.saved('line with lot', r); S.honeyQ = r.rowId; } c.eq('count of honey', await Till.count(T.need('honeyQ'), 10), '');
// ═══ SALE: quotation, confirmation, delivery, invoice, journal entry ═══
// quotation: SALES-02.2. The totals come a few seconds after saving
if (!S.order) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('PO-1001')}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 2}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
await c.until('Orders', T.need('order'), {'Status': 'Quotation', 'Untaxed Amount': 1000, 'Tax': 100, 'Total': 1100, 'Expiration': T.day(30)}, 60); S.number = (await api.get('Orders', S.order, ['Number'])).Number;
await c.lines('Orders', S.order, 'Order Lines', [{'Product': N.desk, 'Quantity': 2, 'Unit': 'Units', 'Unit Price': 500, 'Taxes': '10% G', 'Subtotal': 1000}], {secs: 30});
await ems.open('Orders', S.order); await press(c, 'Confirm'); await c.until('Orders', S.order, {'Status': 'Sales Order', 'Invoice Status': 'To Invoice', 'Delivery Status': 'Not Delivered'}, 90); await ems.reload(); await c.form({'Status': 'Sales Order'});      // SALES-02.6
// delivery: SALES-02.7, .8. It comes by itself, and it is reserved by itself when the stock is there
S.delivery = S.delivery || await born('Orders', S.order, 'Deliveries'); await c.until('Transfers', T.need('delivery'), {'Status': 'Ready', 'Source Document': S.number, 'Source Location': 'WH/Stock'}, 90);
await c.lines('Transfers', S.delivery, 'Detailed Operations', [{'Product': N.desk, 'Quantity': 2, 'From': 'WH/Stock'}], {secs: 60});
await ems.open('Transfers', S.delivery); await press(c, 'Validate'); await c.until('Transfers', S.delivery, {'Status': 'Done'}, 90); await c.until('Orders', S.order, {'Delivery Status': 'Fully Delivered'}, 90);
// a service is delivered by typing it on the order line: SALES-02.9
await ems.open('Orders', S.order); await ems.editRow('Order Lines', 2, {'Quantity Delivered': 2}); c.saved('order', await ems.save());
// invoice from the order: SALES-02.10, .11. Confirm gives it today's date
if (!S.invoice) { await ems.open('Orders', S.order); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.invoice = await born('Orders', S.order, 'Invoices'); }
await c.until('Invoices', T.need('invoice'), {'Type': 'Customer Invoice', 'Status': 'Draft', 'Source Document': S.number, 'Total': 1100}, 90); await ems.open('Invoices', S.invoice); await press(c, 'Confirm');
await c.until('Invoices', S.invoice, {'Status': 'Posted', 'Number': /^INV/, 'Invoice Date': today, 'Due Date': T.day(30), 'Amount Due': 1100, 'Payment Status': 'Not Paid'}, 90);
// journal entry of an invoice = its own table Items: receivable 220100, sales 510000, tax 470200; on a bill payable 440100
await c.lines('Invoices', S.invoice, 'Items', [{'Account': /^220100/, 'Debit': 1100, 'Credit': zero}, {'Account': /^510000/, 'Debit': zero, 'Credit': 1000}, {'Account': /^470200/, 'Debit': zero, 'Credit': 100}], {secs: 90});
// ═══ PURCHASE: request, receipt, bill, payment, credit note ═══
// price of the vendor, request, receipt: PUR-01.3, PUR-02.1, .4, .6. Without a price: ems.editRow('Order Lines', 1, {'Unit Price': 98}), ems.save() (PUR-03.9)
if (!S.price) { const r = await ems.create('Vendor Pricelists', {'Vendor': N.alpha, 'Product': N.chair, 'Quantity': 1, 'Unit Price': 100, 'Delivery Lead Time': 7}, 'All'); c.saved('vendor price', r); S.price = r.rowId; }
if (!S.po) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name('Q-02')}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 10}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
await c.until('Purchase Orders', T.need('po'), {'Untaxed Amount': 1000, 'Taxes': 100, 'Total': 1100}, 90); S.poNo = (await api.get('Purchase Orders', S.po, ['Order Reference']))['Order Reference'];
if (/^RFQ/.test((await api.get('Purchase Orders', S.po, ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); await press(c, 'Confirm Order'); } await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order'}, 90);
S.receipt = S.receipt || await born('Purchase Orders', S.po, 'Receipts'); await c.until('Transfers', T.need('receipt'), {'Status': 'Ready', 'Destination Location': /WH\/Stock/}, 90);
await ems.open('Transfers', S.receipt); await press(c, 'Validate'); await c.until('Transfers', S.receipt, {'Status': 'Done'}, 120); await c.until('Purchase Orders', S.po, {'Receipt Status': 'Fully Received', 'Billing Status': 'Waiting Bills'}, 120);
// fewer came than ordered: PUR-03.2, .3, .8. Change the line BEFORE Validate; Validate opens no window, two buttons come on the record instead
await ems.open('Transfers', S.receipt); const n = await poll(async () => (await ems.rows('Detailed Operations')).findIndex(r => r.Product === N.chair) + 1); c.saved('quantity that came', await ems.editRow('Detailed Operations', n, {'Quantity': 6}));
await ems.open('Transfers', S.receipt); await press(c, 'Validate'); await poll(async () => { await ems.reload(); return (await names()).includes('Create Backorder'); }, undefined, 60); await press(c, 'Create Backorder');      // or 'No Backorder'
S.second = await born('Purchase Orders', S.po, 'Receipts', [S.receipt]); await c.until('Transfers', T.need('second'), {'Status': 'Ready'}, 90);
// bill from the order, posted: PUR-02.8, .10. Always through the view Bills, always with Invoice Date
if (!S.bill) { await ems.open('Purchase Orders', S.po); await press(c, 'Create Bill'); S.bill = await born('Purchase Orders', S.po, 'Bills'); }
const post = async (id, ref) => { await calm('Invoices', id); c.saved('date and number of the vendor', await ems.edit('Invoices', id, {'Invoice Date': today, 'Customer Reference': ref}, 'Bills')); await ems.reload(); await press(c, 'Confirm'); return (await c.until('Invoices', id, {'Status': 'Posted', 'Number': /\d/}, 120)).Number; };
await c.until('Invoices', T.need('bill'), {'Type': 'Vendor Bill', 'Status': 'Draft', 'Untaxed Amount': 1000, 'Tax': 100, 'Total': 1100}, 90); S.billNo = await post(S.bill, T.name('INV-02')); await c.until('Invoices', S.bill, {'Due Date': T.day(30), 'Amount Due': 1100, 'Payment Status': 'Not Paid'}, 60);
// a part paid, its entry, then the rest: PUR-02.11, .12, PUR-07.5. The window offers what is still open; the same for a customer invoice: SALES-02.12 (entry: bank in debit, 220100 in credit)
await ems.open('Invoices', S.bill, 'Bills'); await press(c, 'Pay', {fill: {'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': 500, 'Payment Date': today}}); await c.until('Invoices', S.bill, {'Payment Status': 'Partially Paid', 'Amount Due': 600, 'Amount Paid': 500}, 120);
S.pay = await born('Invoices', S.bill, 'Payments'); S.entry = await born('Payments', T.need('pay'), 'Journal Entry'); await c.lines('Invoices', T.need('entry'), 'Items', [{'Account': /440100/, 'Debit': 500, 'Credit': zero}, {'Account': /210100/, 'Debit': zero, 'Credit': 500}], {secs: 60});
await ems.open('Invoices', S.bill, 'Bills'); await ems.press('Pay', {confirm: false}); c.eq('amount offered', await ems.value('Payment Amount'), 600); c.saved('the rest', await ems.submit()); await c.until('Invoices', S.bill, {'Payment Status': 'Paid', 'Amount Due': 0}, 120);
// goods back: PUR-07.6, .7. Create Return on the done receipt, type the Demand, Mark as To Do, Validate
await ems.open('Transfers', S.receipt); await press(c, 'Create Return'); S.ret = await born('Transfers', S.receipt, 'Returns'); await calm('Transfers', T.need('ret')); await ems.open('Transfers', S.ret); await ems.tab('Operations'); c.saved('Demand', await ems.editRow('Operations', 1, {'Demand': 2}));
for (const [b, st] of [['Mark as To Do', 'Ready'], ['Validate', 'Done']]) { await ems.open('Transfers', S.ret); await press(c, b); await c.until('Transfers', S.ret, {'Status': st}, 90); }
// credit note: PUR-07.3, .4. More billed than received: the same button Create Bill makes a Vendor Credit Note. Post it, then set it against a bill that is still open
await c.until('Purchase Orders', S.po, {'Billing Status': 'Waiting Bills'}, 120); await ems.open('Purchase Orders', S.po); await press(c, 'Create Bill'); S.credit = await born('Purchase Orders', S.po, 'Bills', [S.bill]); await c.until('Invoices', T.need('credit'), {'Type': 'Vendor Credit Note', 'Total': 220}, 90);
S.creditNo = await post(S.credit, T.name('CN-02')); await ems.open('Invoices', S.bill, 'Bills'); await ems.press('Add', {confirm: false}); await pickLine('Item to Add', S.creditNo); c.saved('set against the bill', await ems.submit()); await c.until('Invoices', S.bill, {'Amount Due': 880, 'Payment Status': 'Partially Paid'}, 90);
// a document typed by hand: PUR-07.6, FIN-02.2. Type first and alone, then the rest; lines also as 'Display Type': 'Section' or 'Note' with a 'Label'
await ems.startNew('Invoices', 'Bills'); await ems.fill({'Type': 'Vendor Credit Note'}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': N.alpha, 'Invoice Date': today, 'Customer Reference': T.name('CN-1')}); await ems.addRow('Lines', {'Product': N.chair, 'Quantity': 1, 'Unit Price': 100, 'Taxes': '10% G'}); c.saved('credit note', await ems.submit());
// ═══ LISTS, BOARDS, PRINTS, REFUSED FORMS, FIGURES, TILL ═══
c.eq('found in the view To Pay', (await found('Invoices', 'To Pay', S.billNo)).length, 1);                                                                    // PUR-02.11, .12
const b = await board('Vehicles', 'Vehicles', N.car); c.ok('column of the card', (b['Registered'] || []).includes(N.car), JSON.stringify(b).slice(0, 200));      // SVC-14.9
await ems.open('Purchase Orders', S.po); const p = await printed('Purchase Order'); c.has('number', p, S.poNo); c.has('total', p, 'RM 1,100.00');              // PUR-02.5
// Print RFQ makes a PDF and downloads it: PUR-02.2. Its text: execFileSync('pdftotext', ['-layout', file, '-'])
const wait = ems.page.waitForEvent('download', {timeout: 45000}).catch(() => null); await press(c, 'Print RFQ'); const d = await wait; if (d) await d.saveAs(ems.dir + '/rfq.pdf');
// a form that must be refused: PUR-01.4, FIN-01.2. Nothing may be stored; in where a relation takes the row id. On a saved record: ems.edit(…), c.refused(…), ems.discard()
await ems.startNew('Vendor Pricelists', 'All'); await ems.fill({'Vendor': N.beta, 'Product': N.chair, 'Unit Price': 60, 'Start Date': '2026-12-31', 'End Date': '2026-12-01'}); const r = await ems.submit(); c.refused('end before start', r, /The end date cannot be before the start date/i); await ems.cancelNew();
c.eq('stored', (await api.find('Vendor Pricelists', '', ['Vendor'], {where: {'Vendor': T.need('beta')}})).length, 0);
// a figure that others change too: PUR-02.1, .13. Read it before and keep it in S, afterwards "at least one more" and "as many as the list holds"
if (S.orders0 === undefined) S.orders0 = num((await api.get('Contacts', T.need('alpha'), ['Purchase Order Count']))['Purchase Order Count']);
const list = (await api.find('Purchase Orders', '', ['Status'], {where: {'Vendor': S.alpha}, pageSize: 200})).length, v = await c.until('Contacts', S.alpha, {'Purchase Order Count': list}, 45); c.ok('one more', num(v['Purchase Order Count']) >= S.orders0 + 1, `${S.orders0} → ${v['Purchase Order Count']}`);
// the till: POS-01.13. The shop, its till and its payment methods stand in E2E-POS-01 (how they are made: POS-01.1 to .12)
const P = T.from('E2E-POS-01'); await Till.open(P.till); const h = await Till.head(); c.eq('shop on the till', h.shop, P.names.shop); c.eq('top bar', h.says, 'No open session: open one');
```

## 4. Traps: what goes wrong · what the result says · what to do
- The tax total is `Tax` on Orders and Invoices, `Taxes` only on Purchase Orders. Views: Orders `Quotations & Orders`, Contacts `Contacts`, `Customers`, `Vendors`.
- One worksheet *Invoices* holds customer invoices, bills, credit notes and journal entries, the entry of a payment too · partner `Customer / Vendor`, the vendor's own number `Customer Reference`, lines `Lines` (tab *Invoice Lines*), entry `Items` (tab *Journal Items*).
- Stored texts are longer than what was picked · `got "Selangor (MY)" wanted "Selangor"` · `/^Selangor/`; an account starts with its code; an address or person stands behind its company: `new RegExp(name + '$')`; a draft invoice has Number `''` or `Draft`: `/^(Draft)?$/`; the stage of a lead reads `Stage Name New` on the screen.
- `"X" is not on this form now` · X hangs on another field: *Invoicing Policy* on Sales and Product Type, *Tracking* on Track Inventory, *Days Before Receipt* on Receipt Reminder · fill that one first.
- What the app fills in by itself comes late (payment terms after the vendor, e-mail and phone after the contact) · `got ""` · poll `ems.value(field)` up to 20 s before you read or submit (PUR-01.6).
- A line without product or unit is refused only with `Please fill in the record correctly`, without the field's name (SALES-02.1).
- A workflow that still writes the record redraws the form under your typing · `locator.click: Timeout … formItem-…` · `calm(ws, id)` before you type into a record that a button has just made.
- A new product, account or place is not offered yet · `"Product" does not offer "TEST …". It offers: No matching results` · wait for the *Variants* first; then the picker tries on by itself.
- Pickers want the shown name: place `WH/Stock`, operation type `Shah Alam: Receipts`, account `210400 Bank Suspense Account`, variant `t-shirt (S)`; the unit *Dozens* is archived on purpose, `Units`, `Hours` and `Pack of 6` are there. A name can stand twice (*Manual Payment* on a journal, FIN-01.6): take one, read the field beside it, else take the other.
- "Must not be offered": `Till.offers(field, word)`, or `ems.pickWait = 6000` before `ems.fill` and back afterwards.
- A table is drawn a moment after its tab · `ems.rows(table)` gives 0 lines · poll it. `ems.addRow`, `openRow`, `editRow` and `deleteRow` wait by themselves.
- `c.lines` waits only with `{secs: 60}`, and a line too many fails it (`{exact: false}` lets it pass). It leaves some columns empty (*Weight* of a variant, *Discount (%)* of a vendor price, *Partner Address* of a stock rule): read those with `c.rec` on the line's own id.
- *Create Bill* is offered only while the order says *Waiting Bills* · `No button "Create Bill"` · `c.until` on that, then open the record anew.
- *Confirm* on a bill without *Invoice Date* leaves it a draft and says nothing here (PUR-02.9). Opened through another view than `Bills`, its form is closed for typing.
- What a workflow says on the screen is not seen here · `./said.py --wf <workflow id> --since "2026-12-26 13:00:00" --title "<record>" --steps` prints it (FIN-01.7).
- A button that opens the form of another worksheet (Transfers › *Create Repair*) · `"Transfers" has no field …` · `ems.press(name, {fill: {…}})` finds its fields by itself; after `{confirm: false}` name the worksheet: `ems.fill({…}, {ws: 'Repair Orders'})`; for `ems.addRow` set `ems.cur = L.wsMeta('Repair Orders')` and put the old one back afterwards (SVC-02.2).
- Time: `T.day()` is the day in the app; stored times are app time without a zone: `Date.parse(x.replace(' ', 'T') + '+08:00')` (SALES-02.6). Screen and prints say DD/MM/YYYY. Reckon a date from the stored one (*Order Deadline* + 7), not from today (PUR-02.1).
- **How long automations take** after the press came back (1 to 3 tries by day; give 60 to 120 s): totals of a new order 0-5 s · Confirm of an order 5 · Confirm Order → receipt Ready 14 · Validate → Done 5-12, quantities and statuses on the order up to 22 · Create Bill or Create Invoice 5-12 · Confirm of an invoice up to 9 · Pay 7-9 · Print RFQ → RFQ Sent 6, once 63.

## 5. Helpers: what changed on 26 December, 15:00, and what is still missing
Scripts written before carry ways round the old faults (`fresh`, `lit`, `menuPress`, `openLine`, `Till.make` …); they go on working.
- `c.refused(label, r, /words/)` needs proof: the words in an error, a message or the window (field names of a form that merely opened do not count). Without words: an error, a message that says no, or `ok: false` from the form or the server. A form that got no answer is no refusal.
- `ems.press` answers with `ok` too, waits for the fields of its window, and throws without pressing OK when a field to fill is not there after 15 s. It does not press OK again while a call is under way; a window that only turns for 25 s gives `silent`, and `c.saved` fails.
- `ems.press(name, {confirm: false})`, read or fill, then `ems.submit()` ends the window of a button, whatever its OK is called.
- `ems.value` and `c.form` read round buttons, status bars, empty fields and chosen names without help text; a choice that stands already is left as it is (`''` takes it off); a filled relation can be given another record, and lists of records work everywhere.
- `ems.openRow`, `ems.editRow`, `ems.deleteRow` also work in tables of related records. There `editRow` saves the line at once and answers like `ems.save()`. Few worksheets offer Delete; `ems.deleteRow(table, n, {unlink: true})`, then `ems.save()`, takes the line off the record only.
- `ems.startNew`, `ems.create`, `ems.addRow`, `ems.open` wait until the form is drawn; `ems.listRows('word')` uses the magnifier of the list itself. On a board or calendar it searches too, but gives `{notATable}`: read the cards with `board`.
- Still missing: ticking rows, a figure of a dashboard, what a workflow says on the screen. `'Name#2'` counts the visible fields first, then the hidden ones.

## 6. No proven script yet: do not copy blindly
- A button above ticked rows: draft in `tests/crm/E2E-CRM-02.js`, step 13. The button *Credit Note* on a posted document: draft in `tests/purchase/E2E-PUR-07.js`, step 8. A lot on a receipt or delivery: nothing yet.
- A file uploaded: only the helper, `ems.fill({'<attachment field>': '/path/file.pdf'})`; it waits up to 15 s. A figure of a dashboard: no helper and no script; a page of the app is opened with `page.goto` in PUR-07.6.
- A sale on the till: only the code of `lib/till.js` (its head lists the calls): `Till.openSession({cash: 200})`, `Till.sale([[tea, 2]], [[cash, 50]])`, `Till.closeSession({sure: true})`, and `Till.shut(shopId)` in a `finally`.

## Added by testers after 15:00
- `./t` could lose its script when it read the usage meter at that moment (nothing was printed): repaired 15:05. If a run prints nothing at all, send it again.
- `api.related` returns Activities › Document empty; `api.get` has it.
- A person is taken out of a field by a click on `.tagDel` of its item. Board columns off the screen: scroll to them before reading.
- A new equipment category starts with the current user as Responsible, as in Odoo.

## News of 26 December, 17:20 (from the testers before you)
- **Second document within 5 seconds:** a *Confirm*, *Cancel*, *Create Bill*, *Pay*, *Validate* or *Open Session* by the same user less than 5 s after the same press on **another** document was ignored (E2E-SVC-B4, being repaired). Press, wait for the new status with `c.until`, then go on; if a press was lost, press again after 6 s and note it with `c.saw`. Do not report it again.
- **Prints and e-mails have a new look since 17:14:** titles read "Quotation S01028", "Invoice INV/2026/00070", "Work Order …" (no "#", no ":"), dates DD/MM/YYYY, the total stands on blue. The print preview in the app often keeps loading: `print/gen/print.js` (function `one`) prints a record's template and saves the Word file; read its text, and judge the layout only once with a picture.
- `ems.rows` cannot read a table that is itself a tab: `tabRows` in `tests/service/E2E-SVC-15.js` can. `figures` (reads a dashboard) stands in `tests/service/E2E-SVC-18.js`, `removeOpen` (deletes the open record) in `E2E-SVC-16.js`.
- `api.related` leaves *Originator Tax* and *Matching #* of journal items empty: `api.get` on the item has them.
- `ems.submit()` answers `ok: false` after a button above ticked rows although the app says "Changed successfully": check the records.
- `ems.press('Add', …)` on a posted bill finds no button (its icon carries hidden text): use `page` for that one. A menu inside *More* is missed too: widen the page first (`page.setViewportSize`), see `tests/mrp/E2E-MRP-04.js`.
- A closed person field is called open by `ems.state`: look at the picture. `c.has` takes text only; for a pattern use `c.eq(label, got, /…/)`.
- Known already, do not report again: `./vd <module> </dev/null` lists the findings of a module.
- The till: `lib/till.js` drives it. One session per till: open your own, close it at the end.
- `lib/tillmore.js` (26 Dec, 19:00) adds to `Till`: discount, price and note of a line, discount of the sale, tip, customer (old and new), preset, times, price list, gift sets, parked orders, receipt again, refund. Its head lists the calls; load it after `till.js`: `process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L)`. Used in E2E-POS-06 to 10. After a change of the file: `./t <tag> --restart`.
- A record chosen in a picker by your own click: `await ems.closePop()` before `ems.submit()`, or the form says "Please fill in the record correctly" (E2E-POS-09, step 8, *Reconcile With*). `c.lines` answers in the order of the app, not of your list: find a line by its text.
- The goods of a till refund come back with the transfer in *Delivery Transfer* (WH/IN); *Return Transfer* is only for an order that also hands goods over. *Total Receivable* of a contact is not on the page while the company's credit limits are off: `api.get('Contacts', id, ['Open on their account'])` has the sum.
- **One till, several testers (26 Dec, 20:20):** `Till.shut(B.shop)` at the head of a flow closes the session of whoever is selling there right now. Use `const x = await (Till.free || Till.shut)(B.shop); if (x) log('at the start:', x);` instead: it waits while somebody has sold or changed something in the last 4 minutes (up to 8 minutes). Flows 11 to 15 do; 01 to 10 still have `Till.shut`.
- `lib/posdeck.js` (26 Dec, 21:00) drives Dashboards › Operation Deck › Point of Sale: menu, search, lists, forms, windows, and in `Deck.till` the calls of `Till` for the till that opens on that page. Its head lists the calls; used in E2E-POS-12 (step 7) and E2E-POS-15. The page keeps the last page, the last terminal and the filters of the browser: `Deck.go(…)`, `Deck.forget()`, `Deck.clear()` first.
- The window of a button brings back what was typed into it last ("Restored to the last interrupted content"): a field that must be empty has to be emptied by hand (E2E-POS-13, step 4).
- **HAP searches only the first five words of a name**: `api.find` and pickers can return other records whose first five words are the same. Compare the exact name.
- Never press *Unreconcile* on matches that are not yours. Nothing on *Companies* or in Settings is ticked by a test.
