// ═══ part 1
const PO = 'Purchase Orders', TR = 'Transfers', INV = 'Invoices', B = T.from('E2E-PUR-01'), N = B.names, today = T.day(0);
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const clean = (c, what, p) => c.ok(`${what}: no error`, !(p.errors || []).length && !/cannot|unable|fail|not allowed|must /i.test((p.messages || []).join(' ')), [...(p.errors || []), ...(p.messages || [])].join(' · ') || 'none');
// a bill stands in the view Bills only: opened from another view its form is closed for typing
const open = (ws, id) => ems.open(ws, id, ws === INV ? 'Bills' : undefined);
const press = async (c, ws, id, name, opt) => { await open(ws, id); const p = await ems.press(name, opt); clean(c, name, p); return p; };
// finding E2E-SVC-B4: when another window of the same user pressed the same button less than 5 s before, the app ignores the press without a word. Then press once more and say so
const twice = async (c, ws, id, name, good, opt) => { for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) if (await good()) return; await open(ws, id); if (await good() || !(await names()).includes(name)) return; c.saw(`${name}: nothing had happened after 60 s, pressed a second time (see E2E-SVC-B4)`); clean(c, name, await ems.press(name, opt)); };
const is = (ws, id, field, rx) => async () => rx.test((await api.get(ws, id, [field]))[field]);
// make a request, see its total, confirm it
const order = async (c, key, head, lines, total) => {
  if (!S[key]) { await fresh(PO, 'Requests for Quotation'); await ems.fill(head); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('request', r); S[key] = r.rowId; }
  const id = T.need(key); if (total !== undefined) await c.until(PO, id, {'Total': total}, 90);
  if (/^RFQ/.test((await api.get(PO, id, ['Status']))['Status'])) { await press(c, PO, id, 'Confirm Order'); await twice(c, PO, id, 'Confirm Order', is(PO, id, 'Status', /^Purchase Order/)); }
  await c.until(PO, id, {'Status': 'Purchase Order'}, 60); return id;
};
// the one receipt of an order that can be received now
const ready = async (po, secs = 90) => { for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const r = (await api.related(PO, po, 'Receipts', ['Status', 'Operation Type'])).find(x => /Ready/.test(x['Status']) && /Receipts/.test(x['Operation Type'])); if (r) return r._rowid; } return ''; };
const validate = async (c, id) => { if ((await api.get(TR, id, ['Status']))['Status'] !== 'Done') await press(c, TR, id, 'Validate'); await c.until(TR, id, {'Status': 'Done'}, 90); };
const receive = async (c, po, key) => { if (!S[key]) S[key] = await ready(po); c.ok('the order has a Ready receipt', !!S[key]); await validate(c, T.need(key)); };
// Create Bill on an order → the id of the new document
const bill = async (c, po, key) => {
  if (S[key]) return S[key]; const old = (await api.related(PO, po, 'Bills', ['Status'])).map(r => r._rowid); await c.until(PO, po, {'Billing Status': 'Waiting Bills'}, 90); const came = async () => { const b = (await api.related(PO, po, 'Bills', ['Status'])).find(r => !old.includes(r._rowid)); if (b) S[key] = b._rowid; return !!b; };
  await press(c, PO, po, 'Create Bill'); await twice(c, PO, po, 'Create Bill', came); for (const t0 = Date.now(); Date.now() - t0 < 60000 && !S[key] && !(await came()); await sleep(1500));
  c.ok('a new document came', !!S[key]); return T.need(key);
};
// a workflow that still writes the record redraws the open form under the typing: wait until nothing has changed for a few seconds
const calm = async (ws, id, still = 6, secs = 60) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= still * 1000) return; } };
const post = async (c, id, ref, total) => { if (total !== undefined) await c.until(INV, id, {'Total': total}, 90); if ((await api.get(INV, id, ['Status']))['Status'] === 'Draft') { await calm(INV, id); await open(INV, id); const g = await api.get(INV, id, ['Invoice Date', 'Customer Reference']); if (String(g['Invoice Date']).slice(0, 10) !== today || (ref && g['Customer Reference'] !== ref)) c.saved('date and reference', await ems.edit(null, null, ref ? {'Invoice Date': today, 'Customer Reference': ref} : {'Invoice Date': today})); clean(c, 'Confirm', await ems.press('Confirm')); await twice(c, INV, id, 'Confirm', is(INV, id, 'Status', /^Posted/)); } await c.until(INV, id, {'Status': 'Posted'}, 90); };
// On Hand of a product with its finished moves: other people move the same product at the same time, their moves are counted out
const OUT = /Vendors|Customers|Virtual|Partner|Adjust|Scrap|Production|Transit/i;
const stock = async product => { const v = (await api.related('Products', product, 'Variants', []))[0]._rowid; const m = await api.find('Stock Moves', '', ['Quantity', 'Source Location', 'Destination Location', 'Transfer'], {where: {'Product': v, 'Status': 'Done'}, pageSize: 200});
  return {hand: Number((await api.get('Products', product, ['On Hand']))['On Hand'] || 0), moves: m.map(x => ({id: x._rowid, t: x['Transfer'], q: (OUT.test(x['Destination Location']) ? 0 : Number(x['Quantity'])) - (OUT.test(x['Source Location']) ? 0 : Number(x['Quantity']))}))}; };
const moved = async (c, label, product, before, delta, mine) => { let a, want; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { a = await stock(product); want = before.hand + delta + a.moves.filter(x => !before.moves.some(y => y.id === x.id) && !mine.includes(x.t)).reduce((s, x) => s + x.q, 0); if (Math.abs(a.hand - want) < 0.005) break; } c.eq(label, a.hand, want); return a; };
// open a line of a table of related records with a click on one of its numbers
const openLine = async (table, child, field, n = 1) => { const { loc } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); const id = (await ems.item(field, {ws: child})).c.controlId, cell = loc.locator(`[class*="control-val-${id}"]`).filter({hasText: /\d/}).nth(n - 1);
  await cell.waitFor({timeout: 20000}); await cell.click(); await ems.page.locator(`.hap-modal:visible [id$="-${id}"].customFormItem`).last().waitFor({timeout: 25000}); await ems.idle(700, 8000); };
// Create Return on a done receipt, type the Demand, Mark as To Do, Validate
const giveBack = async (c, rc, key, qty) => {
  if (!S[key]) { const old = (await api.related(TR, rc, 'Returns', ['Status'])).map(r => r._rowid); await press(c, TR, rc, 'Create Return');
    for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S[key]; await sleep(1500)) { const x = (await api.related(TR, rc, 'Returns', ['Status'])).find(r => !old.includes(r._rowid)); if (x) S[key] = x._rowid; } }
  c.ok('a draft return came', !!S[key]); const id = T.need(key);
  if ((await api.get(TR, id, ['Status']))['Status'] === 'Draft') {
    await c.lines(TR, id, 'Operations', [{}], {secs: 60}); await calm(TR, id);
    if (qty !== undefined) { await open(TR, id); await ems.tab('Operations'); await openLine('Operations', 'Stock Moves', 'Demand'); await ems.fill({'Demand': qty}, {ws: 'Stock Moves'}); c.saved('Demand', await ems.save()); await c.lines(TR, id, 'Operations', [{'Demand': qty}], {secs: 30}); }
    await press(c, TR, id, 'Mark as To Do'); await c.until(TR, id, {'Status': 'Ready'}, 90);
  }
  await validate(c, id); return id;
};
// the icon of some menu lines carries hidden text and ems.press does not find them: open the menu and click the line a person reads
const menuPress = async (under, name) => { await ems.page.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger').filter({hasText: under}).first().click(); await sleep(700); const li = ems.page.locator('.hap-dropdown:visible li[role=menuitem]'), k = (await li.evaluateAll(es => es.map(e => (e.getAttribute('title') || e.innerText).trim()))).indexOf(name);
  if (k < 0) throw new Error(`No "${name}" under ${under}`); await li.nth(k).click({timeout: 5000}); await ems.page.locator('.hap-modal:visible, .mdModal:visible').last().waitFor({timeout: 8000}); await ems.idle(600, 5000); };
// press the blue button of the open window
const windowOk = async () => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(), t = (await w.innerText()).replace(/\s+/g, ' ').slice(0, 400); await w.locator('button').filter({hasText: /^\s*(OK|Confirm|Submit|Yes)\s*$/}).last().click(); const messages = await ems.watch(2500), errors = await ems.formErrors().catch(() => []); await ems.idle(600, 5000); return {window: t, errors, messages}; };
// choose a record in a relation of the open window by a text of its line
const pickLine = async (field, text) => { const { loc } = await ems.item(field); await loc.locator('.customFormItemControl').first().click(); const o = ems.page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText(text, {exact: false}).last(); await o.waitFor({timeout: 15000}); await o.click(); await sleep(600); return ems.value(field); };
// Pay a posted document: read what is offered, pay it by bank
const pay = async (c, id, offered) => { await open(INV, id); await ems.press('Pay', {confirm: false}); c.eq('amount offered', await ems.value('Payment Amount'), offered); await ems.fill({'Payment Method': 'Manual Payment (Bank)', 'Payment Date': today}); clean(c, 'Pay', await windowOk()); await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': 0}, 90); };
// type a vendor document by hand (view Bills)
const typeBill = async (c, key, type, vendor, ref, lines) => { if (!S[key]) { await fresh(INV, 'Bills'); await ems.fill({'Type': type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': vendor, 'Invoice Date': today, 'Customer Reference': ref}); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(type, r); S[key] = r.rowId; } return T.need(key); };
// Purchase Matching on a bill: choose the order by its number
const match = async (c, id, no) => { await open(INV, id); await menuPress('Match', 'Purchase Matching'); c.saw('chosen: ' + await pickLine('Order to match', no)); const p = await windowOk(); clean(c, 'Purchase Matching', p); return p; };
const poNo = async id => (await api.get(PO, id, ['Order Reference']))['Order Reference'];
// is this bill line in the list "Bill lines not matched" of the page Purchase › Purchase Matching?
const notMatched = async line => { await ems.page.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b1fa86eaf1ecb19308211b1/6b2a053f234ba14d93ba64ed', {waitUntil: 'domcontentloaded'}); const t = ems.page.locator('.sheetViewTable').nth(1); await t.locator('[class*="row-id-"]').first().waitFor({timeout: 45000}); await sleep(2500); return (await t.locator(`.row-id-${line}`).count()) > 0; };
// press a button that opens a form, wait until the form is drawn, fill it, confirm it
const pressFill = async (c, ws, id, name, values) => { await open(ws, id); await ems.press(name, {confirm: false}); await ems.page.locator('.hap-modal:visible .customFormItem, .mdModal:visible .customFormItem').first().waitFor({timeout: 15000}); await ems.idle(500, 5000); c.saw(`${name}: ` + JSON.stringify(await ems.fill(values))); const p = await windowOk(); clean(c, name, p); return p; };
// change the lines of an order that is saved already: n = line 1, 2 …
// the lines of a table are drawn a moment after the form
const drawn = async (table, n = 1) => { for (const t0 = Date.now(); Date.now() - t0 < 25000; await sleep(700)) if ((await ems.rows(table).catch(() => [])).length >= n) return; };
const change = async (c, label, id, n, values) => { const now = (await api.related(PO, id, 'Order Lines', Object.keys(values)))[n - 1] || {}; if (Object.entries(values).every(([f, v]) => Number(now[f]) === v)) return; await calm(PO, id, 5); await open(PO, id); await drawn('Order Lines', n); await ems.editRow('Order Lines', n, values); c.saved(label, await ems.save()); };
// the order has these receipts and no other: [[id or '', status], …]
const receiptsAre = async (c, label, id, want, secs = 120) => { let r, good; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(2000)) { r = await api.related(PO, id, 'Receipts', ['Reference', 'Status']); good = r.length === want.length && want.every(([k, s]) => r.some(x => (!k || x._rowid === k) && s.test(x['Status']))); if (good) break; } c.ok(label, good, r.map(x => x['Reference'] + ' ' + x['Status']).join(', ')); return r; };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
// goods of this run
const goods = async (c, key, v) => { if (!S[key]) { await fresh('Products', 'Products'); await ems.fill(v); const r = await ems.submit(); c.saved(v['Name'], r); S[key] = r.rowId; } await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 60}); return S[key]; };
// the lines of the menu … at the top right of the open record
const moreMenu = async () => { const b = ems.page.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last(); await b.click(); await sleep(900); const t = await ems.page.locator('.hap-dropdown:visible, .hap-popover:visible, .Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts(); await ems.page.mouse.click(700, 12); await sleep(300); return t.join(' | ').replace(/\s+/g, ' '); };
// press a button of the order whose window asks "are you sure"
const cancelOrder = async (c, id) => { await open(PO, id); const p = await ems.press('Cancel'); clean(c, 'Cancel', p); if (p.window) c.saw('asked: ' + p.window.slice(0, 120)); await twice(c, PO, id, 'Cancel', is(PO, id, 'Status', /^Cancelled/)); };
// the number of the line of a table that shows a word
const rowOf = async (table, word, n = 1) => { await drawn(table, n); return (await ems.rows(table)).findIndex(x => JSON.stringify(x).includes(word)) + 1; };
// what a workflow told the user is read in the run history: the line that shows the words
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, since, rx, secs = 90) => { let o = ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(3000)) { o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString(); const l = o.split('\n').find(x => rx.test(x)); if (l) return l; } return 'not said: ' + o.slice(-250); };
// tick rows of the open list and press a button above them
const tick = async ids => { const p = ems.page; for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(250); } return Number((await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1] || 0); };
const above = async name => { const b = ems.page.locator('.customButtonsCon:visible').last().getByText(name, {exact: true}).first(); await b.click(); await sleep(1200); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); let t = ''; if (await w.count()) { t = (await w.innerText()).replace(/\s+/g, ' '); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|No)\s*$/}).filter({hasText: /\S/}).last().click(); } await ems.idle(900, 8000); return t; };
await T.step(1, async c => {
  const id = await order(c, 'order', {'Vendor': N.alpha, 'Vendor Reference': T.name('Q-07a')}, [{'Product': N.chair, 'Quantity': 10}], 1100);
  await receive(c, id, 'receipt');
  if (!S.bill) await c.lines(PO, id, 'Order Lines', [{'Received Qty': 10, 'To Bill': 10}], {secs: 60});
  await bill(c, id, 'bill'); await post(c, S.bill, T.name('INV-07a'), 1100);
  await c.until(INV, S.bill, {'Type': 'Vendor Bill', 'Total': 1100, 'Amount Due': 1100}, 60);
  await c.until(PO, id, {'Receipt Status': 'Fully Received', 'Billing Status': 'Fully Billed', 'Bill Count': 1}, 90);
  S.before = await stock(B.chair); c.saw(`On Hand of the chair: ${S.before.hand}`);
}, {limit: 400});
await T.step(2, async c => {
  const id = T.need('order'), rc = T.need('receipt'); T.need('before');
  await giveBack(c, rc, 'ret', 2); S.gone = (await api.get(TR, S.ret, ['Status']))['Status'] === 'Done' ? 1 : '';
  const g = await c.rec(TR, S.ret, {'Source Location': 'WH/Stock', 'Destination Location': /Vendors/, 'Reference': /./}); await c.lines(TR, S.ret, 'Operations', [{'Product': N.chair, 'Quantity': 2, 'Status': 'Done'}], {secs: 60});
  S.after2 = await moved(c, 'On Hand is 2 lower', B.chair, S.before, -2, [g['Reference']]);
  await c.lines(PO, id, 'Order Lines', [{'Received Qty': 8, 'Billed Qty': 10, 'To Bill': -2}], {secs: 90}); await c.until(PO, id, {'Billing Status': 'Waiting Bills', 'Receipt Status': 'Fully Received'}, 90);
  await c.lines(PO, id, 'Receipts', [{'Status': 'Done', 'Operation Type': /Receipts/}, {'Status': 'Done', 'Operation Type': /Deliveries/}], {secs: 30});
}, {limit: 330});
await T.step(3, async c => {
  const id = T.need('order'); T.need('gone'); await bill(c, id, 'credit');
  await c.until(INV, S.credit, {'Type': 'Vendor Credit Note', 'Status': 'Draft', 'Customer / Vendor': N.alpha, 'Untaxed Amount': 200, 'Tax': 20, 'Total': 220}, 90); await c.lines(INV, S.credit, 'Lines', [{'Product': N.chair, 'Quantity': 2, 'Unit Price': 100}], {secs: 30});
  await c.lines(PO, id, 'Order Lines', [{'Received Qty': 8, 'Billed Qty': 8, 'To Bill': 0}], {secs: 90}); await c.until(PO, id, {'Billing Status': 'Fully Billed', 'Bill Count': 2}, 90);
}, {limit: 240});
await T.step(4, async c => {
  await post(c, T.need('credit'), '', 220); S.creditNo = (await api.get(INV, S.credit, ['Number']))['Number'];
  await c.until(INV, T.need('bill'), {'Amount Due': 1100, 'Outstanding Debits': x => Number(x) > 0}, 90);
  await open(INV, S.bill); await menuPress('Match', 'Add'); c.saw('chosen: ' + await pickLine('Item to Add', S.creditNo)); clean(c, 'Add', await windowOk());
  await c.until(INV, S.bill, {'Amount Due': 880, 'Payment Status': 'Partially Paid'}, 90); await c.until(INV, S.credit, {'Status': 'Posted', 'Payment Status': 'Paid', 'Amount Due': 0}, 60);
  await ems.reload(); await c.form({'Amount Due': 880, 'Payment Status': 'Partially Paid'}); S.added = 1;
}, {limit: 330});
await T.step(5, async c => { T.need('added'); await pay(c, T.need('bill'), 880); await ems.reload(); await c.form({'Amount Due': 0, 'Payment Status': 'Paid'}); }, {limit: 200});

// ═══ part 2
const PO = 'Purchase Orders', TR = 'Transfers', INV = 'Invoices', B = T.from('E2E-PUR-01'), N = B.names, today = T.day(0);
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const clean = (c, what, p) => c.ok(`${what}: no error`, !(p.errors || []).length && !/cannot|unable|fail|not allowed|must /i.test((p.messages || []).join(' ')), [...(p.errors || []), ...(p.messages || [])].join(' · ') || 'none');
// a bill stands in the view Bills only: opened from another view its form is closed for typing
const open = (ws, id) => ems.open(ws, id, ws === INV ? 'Bills' : undefined);
const press = async (c, ws, id, name, opt) => { await open(ws, id); const p = await ems.press(name, opt); clean(c, name, p); return p; };
// finding E2E-SVC-B4: when another window of the same user pressed the same button less than 5 s before, the app ignores the press without a word. Then press once more and say so
const twice = async (c, ws, id, name, good, opt) => { for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) if (await good()) return; await open(ws, id); if (await good() || !(await names()).includes(name)) return; c.saw(`${name}: nothing had happened after 60 s, pressed a second time (see E2E-SVC-B4)`); clean(c, name, await ems.press(name, opt)); };
const is = (ws, id, field, rx) => async () => rx.test((await api.get(ws, id, [field]))[field]);
// make a request, see its total, confirm it
const order = async (c, key, head, lines, total) => {
  if (!S[key]) { await fresh(PO, 'Requests for Quotation'); await ems.fill(head); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('request', r); S[key] = r.rowId; }
  const id = T.need(key); if (total !== undefined) await c.until(PO, id, {'Total': total}, 90);
  if (/^RFQ/.test((await api.get(PO, id, ['Status']))['Status'])) { await press(c, PO, id, 'Confirm Order'); await twice(c, PO, id, 'Confirm Order', is(PO, id, 'Status', /^Purchase Order/)); }
  await c.until(PO, id, {'Status': 'Purchase Order'}, 60); return id;
};
// the one receipt of an order that can be received now
const ready = async (po, secs = 90) => { for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const r = (await api.related(PO, po, 'Receipts', ['Status', 'Operation Type'])).find(x => /Ready/.test(x['Status']) && /Receipts/.test(x['Operation Type'])); if (r) return r._rowid; } return ''; };
const validate = async (c, id) => { if ((await api.get(TR, id, ['Status']))['Status'] !== 'Done') await press(c, TR, id, 'Validate'); await c.until(TR, id, {'Status': 'Done'}, 90); };
const receive = async (c, po, key) => { if (!S[key]) S[key] = await ready(po); c.ok('the order has a Ready receipt', !!S[key]); await validate(c, T.need(key)); };
// Create Bill on an order → the id of the new document
const bill = async (c, po, key) => {
  if (S[key]) return S[key]; const old = (await api.related(PO, po, 'Bills', ['Status'])).map(r => r._rowid); await c.until(PO, po, {'Billing Status': 'Waiting Bills'}, 90); const came = async () => { const b = (await api.related(PO, po, 'Bills', ['Status'])).find(r => !old.includes(r._rowid)); if (b) S[key] = b._rowid; return !!b; };
  await press(c, PO, po, 'Create Bill'); await twice(c, PO, po, 'Create Bill', came); for (const t0 = Date.now(); Date.now() - t0 < 60000 && !S[key] && !(await came()); await sleep(1500));
  c.ok('a new document came', !!S[key]); return T.need(key);
};
// a workflow that still writes the record redraws the open form under the typing: wait until nothing has changed for a few seconds
const calm = async (ws, id, still = 6, secs = 60) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= still * 1000) return; } };
const post = async (c, id, ref, total) => { if (total !== undefined) await c.until(INV, id, {'Total': total}, 90); if ((await api.get(INV, id, ['Status']))['Status'] === 'Draft') { await calm(INV, id); await open(INV, id); const g = await api.get(INV, id, ['Invoice Date', 'Customer Reference']); if (String(g['Invoice Date']).slice(0, 10) !== today || (ref && g['Customer Reference'] !== ref)) c.saved('date and reference', await ems.edit(null, null, ref ? {'Invoice Date': today, 'Customer Reference': ref} : {'Invoice Date': today})); clean(c, 'Confirm', await ems.press('Confirm')); await twice(c, INV, id, 'Confirm', is(INV, id, 'Status', /^Posted/)); } await c.until(INV, id, {'Status': 'Posted'}, 90); };
// On Hand of a product with its finished moves: other people move the same product at the same time, their moves are counted out
const OUT = /Vendors|Customers|Virtual|Partner|Adjust|Scrap|Production|Transit/i;
const stock = async product => { const v = (await api.related('Products', product, 'Variants', []))[0]._rowid; const m = await api.find('Stock Moves', '', ['Quantity', 'Source Location', 'Destination Location', 'Transfer'], {where: {'Product': v, 'Status': 'Done'}, pageSize: 200});
  return {hand: Number((await api.get('Products', product, ['On Hand']))['On Hand'] || 0), moves: m.map(x => ({id: x._rowid, t: x['Transfer'], q: (OUT.test(x['Destination Location']) ? 0 : Number(x['Quantity'])) - (OUT.test(x['Source Location']) ? 0 : Number(x['Quantity']))}))}; };
const moved = async (c, label, product, before, delta, mine) => { let a, want; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { a = await stock(product); want = before.hand + delta + a.moves.filter(x => !before.moves.some(y => y.id === x.id) && !mine.includes(x.t)).reduce((s, x) => s + x.q, 0); if (Math.abs(a.hand - want) < 0.005) break; } c.eq(label, a.hand, want); return a; };
// open a line of a table of related records with a click on one of its numbers
const openLine = async (table, child, field, n = 1) => { const { loc } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); const id = (await ems.item(field, {ws: child})).c.controlId, cell = loc.locator(`[class*="control-val-${id}"]`).filter({hasText: /\d/}).nth(n - 1);
  await cell.waitFor({timeout: 20000}); await cell.click(); await ems.page.locator(`.hap-modal:visible [id$="-${id}"].customFormItem`).last().waitFor({timeout: 25000}); await ems.idle(700, 8000); };
// Create Return on a done receipt, type the Demand, Mark as To Do, Validate
const giveBack = async (c, rc, key, qty) => {
  if (!S[key]) { const old = (await api.related(TR, rc, 'Returns', ['Status'])).map(r => r._rowid); await press(c, TR, rc, 'Create Return');
    for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S[key]; await sleep(1500)) { const x = (await api.related(TR, rc, 'Returns', ['Status'])).find(r => !old.includes(r._rowid)); if (x) S[key] = x._rowid; } }
  c.ok('a draft return came', !!S[key]); const id = T.need(key);
  if ((await api.get(TR, id, ['Status']))['Status'] === 'Draft') {
    await c.lines(TR, id, 'Operations', [{}], {secs: 60}); await calm(TR, id);
    if (qty !== undefined) { await open(TR, id); await ems.tab('Operations'); await openLine('Operations', 'Stock Moves', 'Demand'); await ems.fill({'Demand': qty}, {ws: 'Stock Moves'}); c.saved('Demand', await ems.save()); await c.lines(TR, id, 'Operations', [{'Demand': qty}], {secs: 30}); }
    await press(c, TR, id, 'Mark as To Do'); await c.until(TR, id, {'Status': 'Ready'}, 90);
  }
  await validate(c, id); return id;
};
// the icon of some menu lines carries hidden text and ems.press does not find them: open the menu and click the line a person reads
const menuPress = async (under, name) => { await ems.page.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger').filter({hasText: under}).first().click(); await sleep(700); const li = ems.page.locator('.hap-dropdown:visible li[role=menuitem]'), k = (await li.evaluateAll(es => es.map(e => (e.getAttribute('title') || e.innerText).trim()))).indexOf(name);
  if (k < 0) throw new Error(`No "${name}" under ${under}`); await li.nth(k).click({timeout: 5000}); await ems.page.locator('.hap-modal:visible, .mdModal:visible').last().waitFor({timeout: 8000}); await ems.idle(600, 5000); };
// press the blue button of the open window
const windowOk = async () => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(), t = (await w.innerText()).replace(/\s+/g, ' ').slice(0, 400); await w.locator('button').filter({hasText: /^\s*(OK|Confirm|Submit|Yes)\s*$/}).last().click(); const messages = await ems.watch(2500), errors = await ems.formErrors().catch(() => []); await ems.idle(600, 5000); return {window: t, errors, messages}; };
// choose a record in a relation of the open window by a text of its line
const pickLine = async (field, text) => { const { loc } = await ems.item(field); await loc.locator('.customFormItemControl').first().click(); const o = ems.page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText(text, {exact: false}).last(); await o.waitFor({timeout: 15000}); await o.click(); await sleep(600); return ems.value(field); };
// Pay a posted document: read what is offered, pay it by bank
const pay = async (c, id, offered) => { await open(INV, id); await ems.press('Pay', {confirm: false}); c.eq('amount offered', await ems.value('Payment Amount'), offered); await ems.fill({'Payment Method': 'Manual Payment (Bank)', 'Payment Date': today}); clean(c, 'Pay', await windowOk()); await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': 0}, 90); };
// type a vendor document by hand (view Bills)
const typeBill = async (c, key, type, vendor, ref, lines) => { if (!S[key]) { await fresh(INV, 'Bills'); await ems.fill({'Type': type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': vendor, 'Invoice Date': today, 'Customer Reference': ref}); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(type, r); S[key] = r.rowId; } return T.need(key); };
// Purchase Matching on a bill: choose the order by its number
const match = async (c, id, no) => { await open(INV, id); await menuPress('Match', 'Purchase Matching'); c.saw('chosen: ' + await pickLine('Order to match', no)); const p = await windowOk(); clean(c, 'Purchase Matching', p); return p; };
const poNo = async id => (await api.get(PO, id, ['Order Reference']))['Order Reference'];
// is this bill line in the list "Bill lines not matched" of the page Purchase › Purchase Matching?
const notMatched = async line => { await ems.page.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b1fa86eaf1ecb19308211b1/6b2a053f234ba14d93ba64ed', {waitUntil: 'domcontentloaded'}); const t = ems.page.locator('.sheetViewTable').nth(1); await t.locator('[class*="row-id-"]').first().waitFor({timeout: 45000}); await sleep(2500); return (await t.locator(`.row-id-${line}`).count()) > 0; };
// press a button that opens a form, wait until the form is drawn, fill it, confirm it
const pressFill = async (c, ws, id, name, values) => { await open(ws, id); await ems.press(name, {confirm: false}); await ems.page.locator('.hap-modal:visible .customFormItem, .mdModal:visible .customFormItem').first().waitFor({timeout: 15000}); await ems.idle(500, 5000); c.saw(`${name}: ` + JSON.stringify(await ems.fill(values))); const p = await windowOk(); clean(c, name, p); return p; };
// change the lines of an order that is saved already: n = line 1, 2 …
// the lines of a table are drawn a moment after the form
const drawn = async (table, n = 1) => { for (const t0 = Date.now(); Date.now() - t0 < 25000; await sleep(700)) if ((await ems.rows(table).catch(() => [])).length >= n) return; };
const change = async (c, label, id, n, values) => { const now = (await api.related(PO, id, 'Order Lines', Object.keys(values)))[n - 1] || {}; if (Object.entries(values).every(([f, v]) => Number(now[f]) === v)) return; await calm(PO, id, 5); await open(PO, id); await drawn('Order Lines', n); await ems.editRow('Order Lines', n, values); c.saved(label, await ems.save()); };
// the order has these receipts and no other: [[id or '', status], …]
const receiptsAre = async (c, label, id, want, secs = 120) => { let r, good; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(2000)) { r = await api.related(PO, id, 'Receipts', ['Reference', 'Status']); good = r.length === want.length && want.every(([k, s]) => r.some(x => (!k || x._rowid === k) && s.test(x['Status']))); if (good) break; } c.ok(label, good, r.map(x => x['Reference'] + ' ' + x['Status']).join(', ')); return r; };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
// goods of this run
const goods = async (c, key, v) => { if (!S[key]) { await fresh('Products', 'Products'); await ems.fill(v); const r = await ems.submit(); c.saved(v['Name'], r); S[key] = r.rowId; } await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 60}); return S[key]; };
// the lines of the menu … at the top right of the open record
const moreMenu = async () => { const b = ems.page.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last(); await b.click(); await sleep(900); const t = await ems.page.locator('.hap-dropdown:visible, .hap-popover:visible, .Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts(); await ems.page.mouse.click(700, 12); await sleep(300); return t.join(' | ').replace(/\s+/g, ' '); };
// press a button of the order whose window asks "are you sure"
const cancelOrder = async (c, id) => { await open(PO, id); const p = await ems.press('Cancel'); clean(c, 'Cancel', p); if (p.window) c.saw('asked: ' + p.window.slice(0, 120)); await twice(c, PO, id, 'Cancel', is(PO, id, 'Status', /^Cancelled/)); };
// the number of the line of a table that shows a word
const rowOf = async (table, word, n = 1) => { await drawn(table, n); return (await ems.rows(table)).findIndex(x => JSON.stringify(x).includes(word)) + 1; };
// what a workflow told the user is read in the run history: the line that shows the words
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, since, rx, secs = 90) => { let o = ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(3000)) { o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString(); const l = o.split('\n').find(x => rx.test(x)); if (l) return l; } return 'not said: ' + o.slice(-250); };
// tick rows of the open list and press a button above them
const tick = async ids => { const p = ems.page; for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(250); } return Number((await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1] || 0); };
const above = async name => { const b = ems.page.locator('.customButtonsCon:visible').last().getByText(name, {exact: true}).first(); await b.click(); await sleep(1200); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); let t = ''; if (await w.count()) { t = (await w.innerText()).replace(/\s+/g, ' '); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|No)\s*$/}).filter({hasText: /\S/}).last().click(); } await ems.idle(900, 8000); return t; };
await T.step(6, async c => {
  const id = T.need('order'), fresh1 = !S.credit2;
  await giveBack(c, T.need('receipt'), 'ret2', 1);
  if (fresh1) await c.lines(PO, id, 'Order Lines', [{'Received Qty': 7, 'Billed Qty': 8, 'To Bill': -1}], {secs: 90});
  await typeBill(c, 'credit2', 'Vendor Credit Note', N.alpha, T.name('CN-07a'), [{'Product': N.chair, 'Quantity': 1, 'Unit Price': 100}]);
  await c.until(INV, S.credit2, {'Type': 'Vendor Credit Note', 'Untaxed Amount': 100, 'Tax': 10, 'Total': 110}, 60);
  const line = (await api.related(INV, S.credit2, 'Lines', ['Quantity']))[0]._rowid; c.eq('stands under Bill lines not matched', await notMatched(line), true);
  await open(INV, S.credit2); const b = (await ems.buttons()).map(x => x.name); c.ok('Add to Purchase Order is not offered on a credit note', !b.includes('Add to Purchase Order'), b.join(', '));
  await match(c, S.credit2, await poNo(id));
  await c.lines(PO, id, 'Order Lines', [{'Received Qty': 7, 'Billed Qty': 7, 'To Bill': 0}], {secs: 90}); await c.until(PO, id, {'Billing Status': 'Fully Billed', 'Bill Count': 3}, 90);
  const d = (await api.related(PO, id, 'Bills', ['Status'])).map(x => x._rowid); c.ok('the credit note is one of the bills of the order', d.includes(S.credit2), d.length);
  c.eq('still under Bill lines not matched', await notMatched(line), false);
  await open(INV, S.credit2); clean(c, 'Confirm', await ems.press('Confirm')); await twice(c, INV, S.credit2, 'Confirm', is(INV, S.credit2, 'Status', /^Posted/)); await c.until(INV, S.credit2, {'Status': 'Posted', 'Total': 110}, 90); await c.lines(PO, id, 'Order Lines', [{'Received Qty': 7, 'Billed Qty': 7, 'To Bill': 0}], {secs: 20});
}, {limit: 420});
await T.step(7, async c => {
  const id = await order(c, 'order2', {'Vendor': N.alpha, 'Vendor Reference': T.name('Q-07b')}, [{'Product': N.chair, 'Quantity': 5}], 550);
  await receive(c, id, 'receipt2'); await giveBack(c, S.receipt2, 'ret3', 1);
  if (!S.bill2) await c.lines(PO, id, 'Order Lines', [{'Received Qty': 4, 'Billed Qty': 0, 'To Bill': 4}], {secs: 90});
  await bill(c, id, 'bill2'); await post(c, S.bill2, T.name('INV-07b'), 440);
  await c.until(INV, S.bill2, {'Type': 'Vendor Bill', 'Untaxed Amount': 400, 'Tax': 40, 'Total': 440}, 60); await c.lines(INV, S.bill2, 'Lines', [{'Product': N.chair, 'Quantity': 4, 'Unit Price': 100}], {secs: 30});
  await c.lines(PO, id, 'Order Lines', [{'Received Qty': 4, 'Billed Qty': 4, 'To Bill': 0}], {secs: 90}); await c.until(PO, id, {'Billing Status': 'Fully Billed', 'Bill Count': 1}, 90);
}, {limit: 500});
await T.step(8, async c => {
  const id = T.need('order2'), b = T.need('bill2');
  if (!S.credit3) {
    await pressFill(c, INV, b, 'Credit Note', {'Reason displayed on Credit Note': 'Wrong price', 'Reversal date': today, 'Make a new draft to correct': 'on'});
    for (const t0 = Date.now(); Date.now() - t0 < 120000 && !(S.credit3 && S.draft3); await sleep(2000)) for (const x of (await api.related(PO, id, 'Bills', ['Status'])).filter(x => x._rowid !== b)) { const g = await api.get(INV, x._rowid, ['Type']); if (g['Type'] === 'Vendor Credit Note') S.credit3 = x._rowid; if (g['Type'] === 'Vendor Bill') S.draft3 = x._rowid; }
  }
  c.ok('the order lists the credit note', !!S.credit3); c.ok('the order lists the new draft', !!S.draft3);
  await c.until(INV, T.need('credit3'), {'Status': 'Posted', 'Total': 440, 'Customer / Vendor': N.alpha, 'Invoice Date': today}, 90); await c.until(INV, b, {'Status': 'Posted', 'Payment Status': 'Reversed', 'Amount Due': 0}, 90);
  await c.until(INV, T.need('draft3'), {'Status': 'Draft', 'Type': 'Vendor Bill', 'Untaxed Amount': 400, 'Tax': 40, 'Total': 440}, 60);
  const no = await poNo(id); for (const k of ['credit3', 'draft3']) await c.lines(INV, S[k], 'Purchase Orders', [{'Order Reference': no}], {secs: 30});
  await c.until(PO, id, {'Bill Count': 3, 'Billing Status': 'Fully Billed'}, 90); await c.lines(PO, id, 'Order Lines', [{'Received Qty': 4, 'Billed Qty': 4, 'To Bill': 0}], {secs: 60});
  await open(INV, b); await c.form({'Payment Status': 'Reversed', 'Amount Due': 0});
}, {limit: 400});
await T.step(9, async c => {
  const id = T.need('order2'), d = T.need('draft3'); await calm(INV, d);
  if ((await api.get(INV, d, ['Status']))['Status'] === 'Draft') {
    await open(INV, d); await drawn('Lines'); await ems.editRow('Lines', 1, {'Unit Price': 95}); await ems.fill({'Invoice Date': today}); c.saved('new price and date', await ems.save()); await c.until(INV, d, {'Total': 418}, 60);
    c.saw('Customer Reference of the new draft: ' + (await api.get(INV, d, ['Customer Reference']))['Customer Reference']); await press(c, INV, d, 'Confirm'); await twice(c, INV, d, 'Confirm', is(INV, d, 'Status', /^Posted/));
  }
  await c.until(INV, d, {'Status': 'Posted', 'Untaxed Amount': 380, 'Tax': 38, 'Total': 418, 'Amount Due': 418}, 90);
  await c.lines(PO, id, 'Order Lines', [{'Quantity': 5, 'Received Qty': 4, 'Billed Qty': 4, 'To Bill': 0}], {secs: 60}); await c.until(PO, id, {'Billing Status': 'Fully Billed', 'Bill Count': 3}, 60);
}, {limit: 300});
