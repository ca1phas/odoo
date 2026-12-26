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
const move = T.name('Office move'), toner = T.name('toner');
// the shares of an order or a bill: how much of which line goes to which account
const shares = async (ws, id) => Promise.all((await api.related(ws, id, 'Analytic Distribution', ['Percentage'])).map(async r => ({...(await api.get('Analytic Distributions', r._rowid, ['Analytic Account', 'Percentage', 'Purchase Order Line', 'Invoice Line']))})));
const sharesAre = async (c, label, ws, id, n, secs = 60) => { let s = []; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(2000)) { s = await shares(ws, id); if (s.length === n) break; } c.eq(label, s.length, n); c.ok(label + ': each 100 % to the project\'s account', s.every(x => x['Analytic Account'] === move && Number(x['Percentage']) === 100), s.map(x => `${x['Analytic Account']} ${x['Percentage']} ${x['Purchase Order Line'] || x['Invoice Line']}`).join(' ; ')); return s; };
await T.step(1, async c => {
  await goods(c, 'toner', {'Name': toner, 'Purchase': 'on', 'Unit': 'Units', 'Cost': 60, 'Purchase Taxes': '10% G', 'Control Policy': 'On ordered quantities'}); await c.rec('Products', S.toner, {'Purchase Taxes': '10% G', 'Control Policy': 'On ordered quantities', 'Cost': 60});
  if (!S.account) { await fresh('Analytic Accounts', 'Analytic Accounts'); await ems.fill({'Analytic Account': move, 'Plan': 'Projects'}); const r = await ems.submit(); c.saved('analytic account', r); S.account = r.rowId; }
  if (!S.project) { await fresh('Projects', 'Projects'); await ems.fill({'Name': move, 'Analytic Account': move}); const r = await ems.submit(); c.saved('project', r); S.project = r.rowId; }
  await c.until('Projects', T.need('project'), {'Name': move, 'Analytic Account': move}, 30); c.eq('items of the account', (await api.find('Analytic Lines', '', ['Amount'], {where: {'Analytic Account': T.need('account')}})).length, 0);
}, {limit: 240});
await T.step(2, async c => {
  if (!S.order) { await fresh(PO, 'Requests for Quotation'); await ems.fill({'Vendor': N.beta, 'Vendor Reference': T.name('Q-10a'), 'Project': move});
    for (const l of [{'Display Type': 'Section', 'Description': 'Fit-out'}, {'Product': N.installation, 'Quantity': 2, 'Unit Price': 150}, {'Display Type': 'Note', 'Description': 'Weekdays only'}, {'Display Type': 'Section', 'Description': 'Goods'}, {'Product': toner, 'Quantity': 5, 'Unit Price': 60}, {'Product': N.chair, 'Quantity': 2, 'Unit Price': 80}]) await ems.addRow('Order Lines', l);
    for (const n of [1, 3, 4]) { await ems.openRow('Order Lines', n); for (const f of ['Product', 'Quantity', 'Unit Price']) c.eq(`line ${n}, a heading or note: ${f} shown`, await ems.visible(f, {ws: 'Purchase Order Lines'}), false); await ems.closeRow(); }
    const r = await ems.submit(); c.saved('request', r); S.order = r.rowId; }
  await c.until(PO, T.need('order'), {'Status': 'RFQ', 'Untaxed Amount': 760, 'Taxes': 70, 'Total': 830}, 90);
  await c.lines(PO, S.order, 'Order Lines', [{'Display Type': 'Section', 'Description': 'Fit-out'}, {'Product': N.installation, 'Quantity': 2, 'Subtotal': 300, 'Total': 324}, {'Display Type': 'Note', 'Description': 'Weekdays only'}, {'Display Type': 'Section', 'Description': 'Goods'}, {'Product': toner, 'Quantity': 5, 'Subtotal': 300, 'Total': 330}, {'Product': N.chair, 'Quantity': 2, 'Subtotal': 160, 'Total': 176}], {secs: 60});
}, {limit: 240});
await T.step(3, async c => { const s = await sharesAre(c, 'three shares', PO, T.need('order'), 3); c.eq('three different lines', new Set(s.map(x => x['Purchase Order Line'])).size, 3); });
await T.step(4, async c => {
  const id = T.need('order'); if (!S.tonerOut) { await calm(PO, id, 5); await open(PO, id); await drawn('Order Lines', 6); await ems.deleteRow('Order Lines', 5); c.saved('toner line deleted', await ems.save()); S.tonerOut = 1; await c.until(PO, id, {'Total': 500}, 60); await sharesAre(c, 'two shares without the toner', PO, id, 2); }
  if (!S.tonerIn) { await calm(PO, id, 5); await open(PO, id); await drawn('Order Lines', 5); await ems.addRow('Order Lines', {'Product': toner, 'Quantity': 5, 'Unit Price': 60}); c.saved('toner line again', await ems.save()); S.tonerIn = 1; }
  await c.until(PO, id, {'Untaxed Amount': 760, 'Taxes': 70, 'Total': 830}, 60); await sharesAre(c, 'three shares again', PO, id, 3);
}, {limit: 300});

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
const move = T.name('Office move'), toner = T.name('toner');
const shares = async (ws, id) => Promise.all((await api.related(ws, id, 'Analytic Distribution', ['Percentage'])).map(async r => ({...(await api.get('Analytic Distributions', r._rowid, ['Analytic Account', 'Percentage', 'Purchase Order Line', 'Invoice Line']))})));
const sharesAre = async (c, label, ws, id, n, secs = 60) => { let s = []; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(2000)) { s = await shares(ws, id); if (s.length === n) break; } c.eq(label, s.length, n); c.ok(label + ': each 100 % to the project\'s account', s.every(x => x['Analytic Account'] === move && Number(x['Percentage']) === 100), s.map(x => `${x['Analytic Account']} ${x['Percentage']} ${x['Purchase Order Line'] || x['Invoice Line']}`).join(' ; ')); return s; };
// the amounts booked on the analytic account
const items = async n => { let a = []; for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(2000)) { a = (await api.find('Analytic Lines', '', ['Amount'], {where: {'Analytic Account': T.need('account')}})).map(x => Number(x['Amount'])).sort((p, q) => p - q); if (a.length >= n) break; } return a; };
const inOrder = async (c, label, id, want) => { await open(INV, id); await drawn('Lines', want.length); const r = (await ems.rows('Lines')).map(x => Object.values(x).join(' ')); c.ok(label, r.length === want.length && want.every((w, i) => w.test(r[i])), r.map(x => x.slice(0, 60)).join(' ; ')); };
await T.step(5, async c => {
  const id = T.need('order'); if (/^RFQ/.test((await api.get(PO, id, ['Status']))['Status'])) { await calm(PO, id, 5); await press(c, PO, id, 'Confirm Order'); await twice(c, PO, id, 'Confirm Order', is(PO, id, 'Status', /^Purchase Order/)); }
  await c.until(PO, id, {'Status': 'Purchase Order', 'Billing Status': 'Waiting Bills'}, 60); S.receipt = S.receipt || await ready(id); await receiptsAre(c, 'one receipt', id, [[T.need('receipt'), /Ready/]]);
  await c.lines(TR, S.receipt, 'Operations', [{'Product': toner, 'Demand': 5}, {'Product': N.chair, 'Demand': 2}], {secs: 60}); await c.lines(PO, id, 'Order Lines', [{'Product': N.installation, 'To Bill': 2}, {'Product': toner, 'To Bill': 5}, {'Product': N.chair, 'To Bill': 0}], {exact: false, secs: 60});
}, {limit: 240});
await T.step(6, async c => {
  const id = T.need('order'); await calm(PO, id, 5); await open(PO, id); const n = await rowOf('Order Lines', N.installation, 6);
  if (!S.serviceDone) { await ems.editRow('Order Lines', n, {'Received Qty': 2}); c.saved('Received Qty 2 on the service', await ems.save()); S.serviceDone = 1; } await c.lines(PO, id, 'Order Lines', [{'Product': N.installation, 'Received Qty': 2}], {exact: false, secs: 30}); await sleep(8000);
  await open(PO, id); await ems.openRow('Order Lines', await rowOf('Order Lines', N.chair, 6)); c.eq('Received Qty of the chairs is closed', (await ems.state('Received Qty', {ws: 'Purchase Order Lines'})).readonly, true); c.eq('Quantity of the chairs is open', (await ems.state('Quantity', {ws: 'Purchase Order Lines'})).readonly, false); await ems.closeRow();
  await c.lines(PO, id, 'Order Lines', [{'Product': N.installation, 'Received Qty': 2}, {'Product': N.chair, 'Received Qty': 0}], {exact: false});
}, {limit: 240});
await T.step(7, async c => {
  const id = T.need('order'); await bill(c, id, 'bill'); await c.until(INV, S.bill, {'Status': 'Draft', 'Total': 654}, 90); await c.lines(INV, S.bill, 'Lines', [{'Label': 'Fit-out'}, {'Product': N.installation, 'Quantity': 2, 'Total': 324}, {'Label': 'Weekdays only'}, {'Label': 'Goods'}, {'Product': toner, 'Quantity': 5, 'Total': 330}], {secs: 60});
  await sharesAre(c, 'two shares on the bill', INV, S.bill, 2); await calm(INV, S.bill); await inOrder(c, 'the lines in their order', S.bill, [/Fit-out/, /installation/, /Weekdays only/, /Goods/, /toner/]);
}, {limit: 240});
await T.step(8, async c => { await post(c, T.need('bill'), T.name('INV-10a'), 654); const a = await items(2); c.eq('items of the account', a.join(' '), '-330 -324'); await c.until('Analytic Accounts', S.account, {'Balance': -654}, 60); }, {limit: 240});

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
const move = T.name('Office move'), toner = T.name('toner');
await T.step(9, async c => {
  const id = T.need('order'); T.need('bill'); await validate(c, T.need('receipt')); if (!S.bill2) await c.lines(PO, id, 'Order Lines', [{'Product': N.chair, 'Received Qty': 2, 'To Bill': 2}], {exact: false, secs: 90});
  await bill(c, id, 'bill2'); await c.until(INV, S.bill2, {'Untaxed Amount': 160, 'Tax': 16, 'Total': 176}, 90); await c.lines(INV, S.bill2, 'Lines', [{'Label': 'Goods'}, {'Product': N.chair, 'Quantity': 2, 'Total': 176}], {secs: 60}); await post(c, S.bill2, T.name('INV-10b'), 176);
  await c.until(PO, id, {'Billing Status': 'Fully Billed', 'Receipt Status': 'Fully Received', 'Bill Count': 2}, 90); c.eq('both bills together', Number((await api.get(INV, S.bill, ['Total']))['Total']) + Number((await api.get(INV, S.bill2, ['Total']))['Total']), 830);
  let a = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && a.length < 3; await sleep(2000)) a = (await api.find('Analytic Lines', '', ['Amount'], {where: {'Analytic Account': T.need('account')}})).map(x => Number(x['Amount'])); c.eq('items of the account add up to', a.reduce((x, y) => x + y, 0), -830); c.saw(a.join(' '));
}, {limit: 240});
await T.step(10, async c => {
  const id = await order(c, 'order2', {'Vendor': N.beta, 'Vendor Reference': T.name('Q-10b')}, [{'Product': N.installation, 'Quantity': 1, 'Unit Price': 150}], 162); if (!S.bill3) await c.until(PO, id, {'Billing Status': 'Waiting Bills'}, 30); await sleep(20000);
  c.eq('receipts of the order', (await api.related(PO, id, 'Receipts', ['Status'])).length, 0); await c.rec(PO, id, {'Receipt Status': ''}); await bill(c, id, 'bill3'); await c.until(INV, S.bill3, {'Status': 'Draft', 'Untaxed Amount': 150, 'Tax': 12, 'Total': 162}, 90); await c.until(PO, id, {'Billing Status': 'Fully Billed', 'Bill Count': 1}, 90);
}, {limit: 240});
