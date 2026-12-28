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
const MATCH = '6b2a0550ffa867db911caa42';      // workflow Purchase Matching
const lineOf = async (c, id, ordered, billed, status) => { await c.lines(PO, id, 'Order Lines', [{'Quantity': ordered, 'Received Qty': ordered, 'Billed Qty': billed, 'To Bill': ordered - billed}], {secs: 90}); await c.until(PO, id, {'Billing Status': status}, 60); };
await T.step(1, async c => {
  const y = await order(c, 'y', {'Vendor': N.alpha, 'Vendor Reference': T.name('Q-11y')}, [{'Product': N.chair, 'Quantity': 6}], 660); await receive(c, y, 'receiptY');
  const z = await order(c, 'z', {'Vendor': N.alpha, 'Vendor Reference': T.name('Q-11z')}, [{'Product': N.chair, 'Quantity': 4}], 440); await receive(c, z, 'receiptZ');
  if (!S.typed) { await lineOf(c, y, 6, 0, 'Waiting Bills'); await lineOf(c, z, 4, 0, 'Waiting Bills'); await c.until(PO, y, {'Receipt Status': 'Fully Received', 'Total': 660}); await c.until(PO, z, {'Receipt Status': 'Fully Received', 'Total': 440}); }
}, {limit: 330});
await T.step(2, async c => {
  await typeBill(c, 'typed', 'Vendor Bill', N.alpha, T.name('INV-11'), [{'Product': N.chair, 'Quantity': 6, 'Unit Price': 100}, {'Product': N.chair, 'Quantity': 4, 'Unit Price': 100}]);
  await c.until(INV, S.typed, {'Type': 'Vendor Bill', 'Status': 'Draft', 'Untaxed Amount': 1000, 'Tax': 100, 'Total': 1100}, 60); c.eq('orders on the bill', (await api.related(INV, S.typed, 'Purchase Orders', ['Order Reference'])).length, 0);
}, {limit: 200});
await T.step(3, async c => {
  const y = T.need('y'), z = T.need('z'), no = await poNo(y), since = clock(); await calm(INV, T.need('typed')); await match(c, S.typed, no); S.matchedY = 1;
  await lineOf(c, y, 6, 6, 'Fully Billed'); await lineOf(c, z, 4, 0, 'Waiting Bills'); const m = await said(MATCH, since, new RegExp('Matched with ' + no)); const label = (await api.related(INV, S.typed, 'Lines', ['Label', 'Quantity'])).find(x => Number(x['Quantity']) === 4)['Label'].split('\n').pop();
  // the line is named by its Label; on a bill typed by hand that is the purchase description of the product (workflow 6b2bca73becccd95cf851c49), not its name
  c.ok('the message names the line that is left', /Not matched, because it has no line or nothing left to bill for: /.test(m) && m.includes(label), m);
}, {limit: 240});
await T.step(4, async c => {
  const y = T.need('y'), z = T.need('z'), no = await poNo(z), since = clock(); T.need('matchedY'); await calm(INV, S.typed); await match(c, S.typed, no); S.matchedZ = 1;
  await lineOf(c, z, 4, 4, 'Fully Billed'); await lineOf(c, y, 6, 6, 'Fully Billed'); const m = await said(MATCH, since, new RegExp('Matched with ' + no)); c.ok('the message says that every product line is matched', /every product line/i.test(m), m);
  await c.lines(INV, S.typed, 'Purchase Orders', [{'Order Reference': await poNo(y)}, {'Order Reference': no}], {secs: 60}); for (const id of [y, z]) { await c.until(PO, id, {'Bill Count': 1}, 60); const b = await api.related(PO, id, 'Bills', ['Status']); c.ok('its one bill is this one', b.length === 1 && b[0]._rowid === S.typed, b.length); }
}, {limit: 240});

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
const MATCH = '6b2a0550ffa867db911caa42';
const lineOf = async (c, id, ordered, billed, status) => { await c.lines(PO, id, 'Order Lines', [{'Quantity': ordered, 'Received Qty': ordered, 'Billed Qty': billed, 'To Bill': ordered - billed}], {secs: 90}); await c.until(PO, id, {'Billing Status': status}, 60); };
await T.step(5, async c => {
  const y = T.need('y'), z = T.need('z'), no = await poNo(y), since = clock(); T.need('matchedZ'); await calm(INV, S.typed); await match(c, S.typed, no); const m = await said(MATCH, since, /no product line left to match/); c.ok('message: no product line left to match', /This bill has no product line left to match\./.test(m), m);
  await lineOf(c, y, 6, 6, 'Fully Billed'); await lineOf(c, z, 4, 4, 'Fully Billed');
}, {limit: 200});
await T.step(6, async c => {
  await post(c, T.need('typed'), T.name('INV-11'), 1100); await c.until(INV, S.typed, {'Status': 'Posted', 'Total': 1100}, 30); await lineOf(c, T.need('y'), 6, 6, 'Fully Billed'); await lineOf(c, T.need('z'), 4, 4, 'Fully Billed');
}, {limit: 200});

// ═══ part 3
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
const lineOf = async (c, id, ordered, billed, status) => { await c.lines(PO, id, 'Order Lines', [{'Quantity': ordered, 'Received Qty': ordered, 'Billed Qty': billed, 'To Bill': ordered - billed}], {secs: 90}); await c.until(PO, id, {'Billing Status': status}, 60); };
const billsOf = async id => (await api.related(PO, id, 'Bills', ['Status'])).map(x => x._rowid);
await T.step(7, async c => {
  const o1 = await order(c, 'c', {'Vendor': N.alpha, 'Vendor Reference': T.name('Q-11c')}, [{'Product': N.chair, 'Quantity': 2}], 220); await receive(c, o1, 'receiptC');
  const o2 = await order(c, 'd', {'Vendor': N.alpha, 'Vendor Reference': T.name('Q-11d')}, [{'Product': N.chair, 'Quantity': 3}], 330); await receive(c, o2, 'receiptD');
  const o3 = await order(c, 'e', {'Vendor': N.beta, 'Vendor Reference': T.name('Q-11e')}, [{'Product': N.desk, 'Quantity': 1, 'Unit Price': 190}], 199.5); await receive(c, o3, 'receiptE');
  if (!S.common) { for (const [id, n] of [[o1, 2], [o2, 3], [o3, 1]]) await lineOf(c, id, n, 0, 'Waiting Bills'); await calm(PO, o3, 5); for (let k = 1; k < 3 && !(S.common || S.betaBill); k++) { if (k > 1) c.saw('Create Bill: nothing had happened after 75 s, pressed a second time (see E2E-SVC-B4)'); await ems.list(PO, 'Purchase Orders'); c.eq('rows ticked', await tick([o3, o2, o1]), 3); c.saw('window: ' + (await above('Create Bill') || 'none'));
      for (const t0 = Date.now(); Date.now() - t0 < 75000 && !(S.common && S.betaBill); await sleep(2000)) { const a = await billsOf(o1), b = await billsOf(o3); if (a.length) S.common = a[0]; if (b.length) S.betaBill = b[0]; } } }
  await c.until(INV, T.need('common'), {'Type': 'Vendor Bill', 'Status': 'Draft', 'Customer / Vendor': N.alpha, 'Untaxed Amount': 500, 'Tax': 50, 'Total': 550, 'Source Document': [await poNo(o1), await poNo(o2)]}, 90); await c.lines(INV, S.common, 'Lines', [{'Product': N.chair, 'Quantity': 2}, {'Product': N.chair, 'Quantity': 3}], {secs: 60}); await c.lines(INV, S.common, 'Purchase Orders', [{'Order Reference': await poNo(o1)}, {'Order Reference': await poNo(o2)}], {secs: 60});
  await c.until(INV, T.need('betaBill'), {'Status': 'Draft', 'Customer / Vendor': N.beta, 'Untaxed Amount': 190, 'Tax': 9.5, 'Total': 199.5}, 60); c.ok('two bills, not three', (await billsOf(o2)).join() === S.common && S.betaBill !== S.common);
  for (const [id, n] of [[o1, 2], [o2, 3], [o3, 1]]) { await lineOf(c, id, n, n, 'Fully Billed'); await c.until(PO, id, {'Bill Count': 1}, 60); }
}, {limit: 600});
await T.step(8, async c => {
  const o1 = T.need('c'), o2 = T.need('d'); if ((await api.get(INV, T.need('common'), ['Status']))['Status'] === 'Draft') { await calm(INV, S.common); await press(c, INV, S.common, 'Cancel'); await twice(c, INV, S.common, 'Cancel', is(INV, S.common, 'Status', /^Cancelled/)); }
  await c.until(INV, S.common, {'Status': 'Cancelled'}, 60); if (!S.alone) { await lineOf(c, o1, 2, 0, 'Waiting Bills'); await lineOf(c, o2, 3, 0, 'Waiting Bills'); }
  await bill(c, o1, 'alone'); await c.until(INV, S.alone, {'Status': 'Draft', 'Untaxed Amount': 200, 'Tax': 20, 'Total': 220}, 90); await c.lines(INV, S.alone, 'Lines', [{'Product': N.chair, 'Quantity': 2}], {secs: 60}); await c.lines(INV, S.alone, 'Purchase Orders', [{'Order Reference': await poNo(o1)}], {secs: 60});
  await lineOf(c, o1, 2, 2, 'Fully Billed'); await lineOf(c, o2, 3, 0, 'Waiting Bills');
}, {limit: 400});
