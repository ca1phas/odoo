// ═══ part 1
const PO = 'Purchase Orders', TR = 'Transfers', INV = 'Invoices', B = T.from('E2E-PUR-01'), N = B.names, today = T.day(0);
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const clean = (c, what, p) => c.ok(`${what}: no error`, !(p.errors || []).length && !/cannot|unable|fail|not allowed|must /i.test((p.messages || []).join(' ')), [...(p.errors || []), ...(p.messages || [])].join(' · ') || 'none');
// a bill stands in the view Bills only: opened from another view its form is closed for typing
const open = (ws, id) => ems.open(ws, id, ws === INV ? 'Bills' : undefined);
const press = async (c, ws, id, name, opt) => { await open(ws, id); const p = await ems.press(name, opt); clean(c, name, p); return p; };
// make a request, see its total, confirm it
const order = async (c, key, head, lines, total) => {
  if (!S[key]) { await fresh(PO, 'Requests for Quotation'); await ems.fill(head); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('request', r); S[key] = r.rowId; }
  const id = T.need(key); if (total !== undefined) await c.until(PO, id, {'Total': total}, 90);
  if (/^RFQ/.test((await api.get(PO, id, ['Status']))['Status'])) await press(c, PO, id, 'Confirm Order');
  await c.until(PO, id, {'Status': 'Purchase Order'}, 60); return id;
};
// the one receipt of an order that can be received now
const ready = async (po, secs = 90) => { for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const r = (await api.related(PO, po, 'Receipts', ['Status', 'Operation Type'])).find(x => /Ready/.test(x['Status']) && /Receipts/.test(x['Operation Type'])); if (r) return r._rowid; } return ''; };
const validate = async (c, id) => { if ((await api.get(TR, id, ['Status']))['Status'] !== 'Done') await press(c, TR, id, 'Validate'); await c.until(TR, id, {'Status': 'Done'}, 90); };
const receive = async (c, po, key) => { if (!S[key]) S[key] = await ready(po); c.ok('the order has a Ready receipt', !!S[key]); await validate(c, T.need(key)); };
// Create Bill on an order → the id of the new document
const bill = async (c, po, key) => {
  if (S[key]) return S[key]; const old = (await api.related(PO, po, 'Bills', ['Status'])).map(r => r._rowid); await press(c, PO, po, 'Create Bill');
  for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S[key]; await sleep(1500)) { const b = (await api.related(PO, po, 'Bills', ['Status'])).find(r => !old.includes(r._rowid)); if (b) S[key] = b._rowid; }
  c.ok('a new document came', !!S[key]); return T.need(key);
};
// a workflow that still writes the record redraws the open form under the typing: wait until nothing has changed for a few seconds
const calm = async (ws, id, still = 6, secs = 60) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= still * 1000) return; } };
const post = async (c, id, ref, total) => { if (total !== undefined) await c.until(INV, id, {'Total': total}, 90); if ((await api.get(INV, id, ['Status']))['Status'] === 'Draft') { await calm(INV, id); await open(INV, id); const r = await ems.edit(null, null, {'Invoice Date': today, 'Customer Reference': ref}); c.saved('date and reference', r); clean(c, 'Confirm', await ems.press('Confirm')); } await c.until(INV, id, {'Status': 'Posted'}, 90); };
// On Hand of a product with its finished moves: other people move the same product at the same time, their moves are counted out
const OUT = /Vendors|Customers|Virtual|Partner|Adjust|Scrap|Production|Transit/i;
const stock = async product => { const v = (await api.related('Products', product, 'Variants', []))[0]._rowid; const m = await api.find('Stock Moves', '', ['Quantity', 'Source Location', 'Destination Location', 'Transfer'], {where: {'Product': v, 'Status': 'Done'}, pageSize: 200});
  return {hand: Number((await api.get('Products', product, ['On Hand']))['On Hand'] || 0), moves: m.map(x => ({id: x._rowid, t: x['Transfer'], q: (OUT.test(x['Destination Location']) ? 0 : Number(x['Quantity'])) - (OUT.test(x['Source Location']) ? 0 : Number(x['Quantity']))}))}; };
const moved = async (c, label, product, before, delta, mine) => { let a, want; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { a = await stock(product); want = before.hand + delta + a.moves.filter(x => !before.moves.some(y => y.id === x.id) && !mine.includes(x.t)).reduce((s, x) => s + x.q, 0); if (Math.abs(a.hand - want) < 0.005) break; } c.eq(label, a.hand, want); return a; };
// Create Return on a done receipt, type the Demand, Mark as To Do, Validate
const giveBack = async (c, rc, key, qty) => {
  if (!S[key]) { const old = (await api.related(TR, rc, 'Returns', ['Status'])).map(r => r._rowid); await press(c, TR, rc, 'Create Return');
    for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S[key]; await sleep(1500)) { const x = (await api.related(TR, rc, 'Returns', ['Status'])).find(r => !old.includes(r._rowid)); if (x) S[key] = x._rowid; } }
  c.ok('a draft return came', !!S[key]); const id = T.need(key);
  if ((await api.get(TR, id, ['Status']))['Status'] === 'Draft') {
    await c.lines(TR, id, 'Operations', [{}], {secs: 60}); await calm(TR, id);
    if (qty !== undefined) { await open(TR, id); await ems.tab('Operations'); await ems.openRow('Operations', 1); await ems.fill({'Demand': qty}, {ws: 'Stock Moves'}); c.saved('Demand', await ems.save()); await ems.closeRow(); await c.lines(TR, id, 'Operations', [{'Demand': qty}], {secs: 30}); }
    await press(c, TR, id, 'Mark as To Do'); await c.until(TR, id, {'Status': 'Ready'}, 90);
  }
  await validate(c, id); return id;
};
await T.step(1, async c => {
  const id = await order(c, 'order', {'Vendor': N.alpha, 'Vendor Reference': T.name('Q-07a')}, [{'Product': N.chair, 'Quantity': 10}], 1100);
  await receive(c, id, 'receipt');
  if (!S.bill) await c.lines(PO, id, 'Order Lines', [{'Received Qty': 10, 'To Bill': 10}], {secs: 60});
  await bill(c, id, 'bill'); await post(c, S.bill, T.name('INV-07a'), 1100);
  await c.until(INV, S.bill, {'Type': 'Vendor Bill', 'Total': 1100, 'Amount Due': 1100}, 60);
  await c.until(PO, id, {'Receipt Status': 'Fully Received', 'Billing Status': 'Fully Billed', 'Bill Count': 1}, 90);
  S.before = await stock(B.chair); c.saw(`On Hand of the chair: ${S.before.hand}`);
}, {limit: 400});

// ═══ part 2
const PO = 'Purchase Orders', TR = 'Transfers', INV = 'Invoices', B = T.from('E2E-PUR-01'), N = B.names, today = T.day(0);
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const clean = (c, what, p) => c.ok(`${what}: no error`, !(p.errors || []).length && !/cannot|unable|fail|not allowed|must /i.test((p.messages || []).join(' ')), [...(p.errors || []), ...(p.messages || [])].join(' · ') || 'none');
// a bill stands in the view Bills only: opened from another view its form is closed for typing
const open = (ws, id) => ems.open(ws, id, ws === INV ? 'Bills' : undefined);
const press = async (c, ws, id, name, opt) => { await open(ws, id); const p = await ems.press(name, opt); clean(c, name, p); return p; };
// make a request, see its total, confirm it
const order = async (c, key, head, lines, total) => {
  if (!S[key]) { await fresh(PO, 'Requests for Quotation'); await ems.fill(head); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('request', r); S[key] = r.rowId; }
  const id = T.need(key); if (total !== undefined) await c.until(PO, id, {'Total': total}, 90);
  if (/^RFQ/.test((await api.get(PO, id, ['Status']))['Status'])) await press(c, PO, id, 'Confirm Order');
  await c.until(PO, id, {'Status': 'Purchase Order'}, 60); return id;
};
// the one receipt of an order that can be received now
const ready = async (po, secs = 90) => { for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const r = (await api.related(PO, po, 'Receipts', ['Status', 'Operation Type'])).find(x => /Ready/.test(x['Status']) && /Receipts/.test(x['Operation Type'])); if (r) return r._rowid; } return ''; };
const validate = async (c, id) => { if ((await api.get(TR, id, ['Status']))['Status'] !== 'Done') await press(c, TR, id, 'Validate'); await c.until(TR, id, {'Status': 'Done'}, 90); };
const receive = async (c, po, key) => { if (!S[key]) S[key] = await ready(po); c.ok('the order has a Ready receipt', !!S[key]); await validate(c, T.need(key)); };
// Create Bill on an order → the id of the new document
const bill = async (c, po, key) => {
  if (S[key]) return S[key]; const old = (await api.related(PO, po, 'Bills', ['Status'])).map(r => r._rowid); await press(c, PO, po, 'Create Bill');
  for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S[key]; await sleep(1500)) { const b = (await api.related(PO, po, 'Bills', ['Status'])).find(r => !old.includes(r._rowid)); if (b) S[key] = b._rowid; }
  c.ok('a new document came', !!S[key]); return T.need(key);
};
// a workflow that still writes the record redraws the open form under the typing: wait until nothing has changed for a few seconds
const calm = async (ws, id, still = 6, secs = 60) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= still * 1000) return; } };
const post = async (c, id, ref, total) => { if (total !== undefined) await c.until(INV, id, {'Total': total}, 90); if ((await api.get(INV, id, ['Status']))['Status'] === 'Draft') { await calm(INV, id); await open(INV, id); const r = await ems.edit(null, null, {'Invoice Date': today, 'Customer Reference': ref}); c.saved('date and reference', r); clean(c, 'Confirm', await ems.press('Confirm')); } await c.until(INV, id, {'Status': 'Posted'}, 90); };
// On Hand of a product with its finished moves: other people move the same product at the same time, their moves are counted out
const OUT = /Vendors|Customers|Virtual|Partner|Adjust|Scrap|Production|Transit/i;
const stock = async product => { const v = (await api.related('Products', product, 'Variants', []))[0]._rowid; const m = await api.find('Stock Moves', '', ['Quantity', 'Source Location', 'Destination Location', 'Transfer'], {where: {'Product': v, 'Status': 'Done'}, pageSize: 200});
  return {hand: Number((await api.get('Products', product, ['On Hand']))['On Hand'] || 0), moves: m.map(x => ({id: x._rowid, t: x['Transfer'], q: (OUT.test(x['Destination Location']) ? 0 : Number(x['Quantity'])) - (OUT.test(x['Source Location']) ? 0 : Number(x['Quantity']))}))}; };
const moved = async (c, label, product, before, delta, mine) => { let a, want; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { a = await stock(product); want = before.hand + delta + a.moves.filter(x => !before.moves.some(y => y.id === x.id) && !mine.includes(x.t)).reduce((s, x) => s + x.q, 0); if (Math.abs(a.hand - want) < 0.005) break; } c.eq(label, a.hand, want); return a; };
// open a line of a table of related records with a click on one of its numbers
const openLine = async (table, child, field, n = 1) => { const { loc } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); const id = (await ems.item(field, {ws: child})).c.controlId, cell = loc.locator(`[class*="control-val-${id}"]`).filter({hasText: /\d/}).nth(n - 1);
  await cell.waitFor({timeout: 20000}); await cell.click(); await ems.page.waitForSelector('.hap-modal .recordInfoCon, .recordInfoModal', {timeout: 10000}); await ems.idle(700, 8000); };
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
await T.step(2, async c => {
  const id = T.need('order'), rc = T.need('receipt'); T.need('before');
  await giveBack(c, rc, 'ret', 2);
  const g = await c.rec(TR, S.ret, {'Source Location': 'WH/Stock', 'Destination Location': /Vendors/, 'Reference': /./}); await c.lines(TR, S.ret, 'Operations', [{'Product': N.chair, 'Quantity': 2, 'Status': 'Done'}], {secs: 60});
  S.after2 = await moved(c, 'On Hand is 2 lower', B.chair, S.before, -2, [g['Reference']]);
  await c.lines(PO, id, 'Order Lines', [{'Received Qty': 8, 'Billed Qty': 10, 'To Bill': -2}], {secs: 90}); await c.until(PO, id, {'Billing Status': 'Waiting Bills', 'Receipt Status': 'Fully Received'}, 90);
  await c.lines(PO, id, 'Receipts', [{'Status': 'Done', 'Operation Type': /Receipts/}, {'Status': 'Done', 'Operation Type': /Deliveries/}], {secs: 30});
}, {limit: 330});
await T.step(3, async c => {
  const id = T.need('order'); await bill(c, id, 'credit');
  await c.until(INV, S.credit, {'Type': 'Vendor Credit Note', 'Status': 'Draft', 'Customer / Vendor': N.alpha, 'Untaxed Amount': 200, 'Tax': 20, 'Total': 220}, 90); await c.lines(INV, S.credit, 'Lines', [{'Product': N.chair, 'Quantity': 2, 'Unit Price': 100}], {secs: 30});
  await c.lines(PO, id, 'Order Lines', [{'Received Qty': 8, 'Billed Qty': 8, 'To Bill': 0}], {secs: 90}); await c.until(PO, id, {'Billing Status': 'Fully Billed', 'Bill Count': 2}, 90);
}, {limit: 240});

// ═══ part 3
const PO = 'Purchase Orders', TR = 'Transfers', INV = 'Invoices', B = T.from('E2E-PUR-01'), N = B.names, today = T.day(0);
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const clean = (c, what, p) => c.ok(`${what}: no error`, !(p.errors || []).length && !/cannot|unable|fail|not allowed|must /i.test((p.messages || []).join(' ')), [...(p.errors || []), ...(p.messages || [])].join(' · ') || 'none');
// a bill stands in the view Bills only: opened from another view its form is closed for typing
const open = (ws, id) => ems.open(ws, id, ws === INV ? 'Bills' : undefined);
const press = async (c, ws, id, name, opt) => { await open(ws, id); const p = await ems.press(name, opt); clean(c, name, p); return p; };
// make a request, see its total, confirm it
const order = async (c, key, head, lines, total) => {
  if (!S[key]) { await fresh(PO, 'Requests for Quotation'); await ems.fill(head); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('request', r); S[key] = r.rowId; }
  const id = T.need(key); if (total !== undefined) await c.until(PO, id, {'Total': total}, 90);
  if (/^RFQ/.test((await api.get(PO, id, ['Status']))['Status'])) await press(c, PO, id, 'Confirm Order');
  await c.until(PO, id, {'Status': 'Purchase Order'}, 60); return id;
};
// the one receipt of an order that can be received now
const ready = async (po, secs = 90) => { for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const r = (await api.related(PO, po, 'Receipts', ['Status', 'Operation Type'])).find(x => /Ready/.test(x['Status']) && /Receipts/.test(x['Operation Type'])); if (r) return r._rowid; } return ''; };
const validate = async (c, id) => { if ((await api.get(TR, id, ['Status']))['Status'] !== 'Done') await press(c, TR, id, 'Validate'); await c.until(TR, id, {'Status': 'Done'}, 90); };
const receive = async (c, po, key) => { if (!S[key]) S[key] = await ready(po); c.ok('the order has a Ready receipt', !!S[key]); await validate(c, T.need(key)); };
// Create Bill on an order → the id of the new document
const bill = async (c, po, key) => {
  if (S[key]) return S[key]; const old = (await api.related(PO, po, 'Bills', ['Status'])).map(r => r._rowid); await press(c, PO, po, 'Create Bill');
  for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S[key]; await sleep(1500)) { const b = (await api.related(PO, po, 'Bills', ['Status'])).find(r => !old.includes(r._rowid)); if (b) S[key] = b._rowid; }
  c.ok('a new document came', !!S[key]); return T.need(key);
};
// a workflow that still writes the record redraws the open form under the typing: wait until nothing has changed for a few seconds
const calm = async (ws, id, still = 6, secs = 60) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= still * 1000) return; } };
const post = async (c, id, ref, total) => { if (total !== undefined) await c.until(INV, id, {'Total': total}, 90); if ((await api.get(INV, id, ['Status']))['Status'] === 'Draft') { await calm(INV, id); await open(INV, id); const r = await ems.edit(null, null, ref ? {'Invoice Date': today, 'Customer Reference': ref} : {'Invoice Date': today}); c.saved('date and reference', r); clean(c, 'Confirm', await ems.press('Confirm')); } await c.until(INV, id, {'Status': 'Posted'}, 90); };
// On Hand of a product with its finished moves: other people move the same product at the same time, their moves are counted out
const OUT = /Vendors|Customers|Virtual|Partner|Adjust|Scrap|Production|Transit/i;
const stock = async product => { const v = (await api.related('Products', product, 'Variants', []))[0]._rowid; const m = await api.find('Stock Moves', '', ['Quantity', 'Source Location', 'Destination Location', 'Transfer'], {where: {'Product': v, 'Status': 'Done'}, pageSize: 200});
  return {hand: Number((await api.get('Products', product, ['On Hand']))['On Hand'] || 0), moves: m.map(x => ({id: x._rowid, t: x['Transfer'], q: (OUT.test(x['Destination Location']) ? 0 : Number(x['Quantity'])) - (OUT.test(x['Source Location']) ? 0 : Number(x['Quantity']))}))}; };
const moved = async (c, label, product, before, delta, mine) => { let a, want; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { a = await stock(product); want = before.hand + delta + a.moves.filter(x => !before.moves.some(y => y.id === x.id) && !mine.includes(x.t)).reduce((s, x) => s + x.q, 0); if (Math.abs(a.hand - want) < 0.005) break; } c.eq(label, a.hand, want); return a; };
// open a line of a table of related records with a click on one of its numbers
const openLine = async (table, child, field, n = 1) => { const { loc } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); const id = (await ems.item(field, {ws: child})).c.controlId, cell = loc.locator(`[class*="control-val-${id}"]`).filter({hasText: /\d/}).nth(n - 1);
  await cell.waitFor({timeout: 20000}); await cell.click(); await ems.page.waitForSelector('.hap-modal .recordInfoCon, .recordInfoModal', {timeout: 10000}); await ems.idle(700, 8000); };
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
await T.step(4, async c => {
  await post(c, T.need('credit'), '', 220); S.creditNo = (await api.get(INV, S.credit, ['Number']))['Number'];
  await c.until(INV, T.need('bill'), {'Amount Due': 1100, 'Outstanding Debits': x => Number(x) > 0}, 90);
  await open(INV, S.bill); await menuPress('Match', 'Add'); c.saw('chosen: ' + await pickLine('Item to Add', S.creditNo)); clean(c, 'Add', await windowOk());
  await c.until(INV, S.bill, {'Amount Due': 880, 'Payment Status': 'Partially Paid'}, 90); await c.until(INV, S.credit, {'Status': 'Posted', 'Payment Status': 'Paid', 'Amount Due': 0}, 60);
  await ems.reload(); await c.form({'Amount Due': 880, 'Payment Status': 'Partially Paid'});
}, {limit: 330});
await T.step(5, async c => { await pay(c, T.need('bill'), 880); await ems.reload(); await c.form({'Amount Due': 0, 'Payment Status': 'Paid'}); }, {limit: 200});

// ═══ part 4
const PO = 'Purchase Orders', TR = 'Transfers', INV = 'Invoices', B = T.from('E2E-PUR-01'), N = B.names, today = T.day(0);
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const clean = (c, what, p) => c.ok(`${what}: no error`, !(p.errors || []).length && !/cannot|unable|fail|not allowed|must /i.test((p.messages || []).join(' ')), [...(p.errors || []), ...(p.messages || [])].join(' · ') || 'none');
// a bill stands in the view Bills only: opened from another view its form is closed for typing
const open = (ws, id) => ems.open(ws, id, ws === INV ? 'Bills' : undefined);
const press = async (c, ws, id, name, opt) => { await open(ws, id); const p = await ems.press(name, opt); clean(c, name, p); return p; };
// make a request, see its total, confirm it
const order = async (c, key, head, lines, total) => {
  if (!S[key]) { await fresh(PO, 'Requests for Quotation'); await ems.fill(head); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('request', r); S[key] = r.rowId; }
  const id = T.need(key); if (total !== undefined) await c.until(PO, id, {'Total': total}, 90);
  if (/^RFQ/.test((await api.get(PO, id, ['Status']))['Status'])) await press(c, PO, id, 'Confirm Order');
  await c.until(PO, id, {'Status': 'Purchase Order'}, 60); return id;
};
// the one receipt of an order that can be received now
const ready = async (po, secs = 90) => { for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const r = (await api.related(PO, po, 'Receipts', ['Status', 'Operation Type'])).find(x => /Ready/.test(x['Status']) && /Receipts/.test(x['Operation Type'])); if (r) return r._rowid; } return ''; };
const validate = async (c, id) => { if ((await api.get(TR, id, ['Status']))['Status'] !== 'Done') await press(c, TR, id, 'Validate'); await c.until(TR, id, {'Status': 'Done'}, 90); };
const receive = async (c, po, key) => { if (!S[key]) S[key] = await ready(po); c.ok('the order has a Ready receipt', !!S[key]); await validate(c, T.need(key)); };
// Create Bill on an order → the id of the new document
const bill = async (c, po, key) => {
  if (S[key]) return S[key]; const old = (await api.related(PO, po, 'Bills', ['Status'])).map(r => r._rowid); await press(c, PO, po, 'Create Bill');
  for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S[key]; await sleep(1500)) { const b = (await api.related(PO, po, 'Bills', ['Status'])).find(r => !old.includes(r._rowid)); if (b) S[key] = b._rowid; }
  c.ok('a new document came', !!S[key]); return T.need(key);
};
// a workflow that still writes the record redraws the open form under the typing: wait until nothing has changed for a few seconds
const calm = async (ws, id, still = 6, secs = 60) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= still * 1000) return; } };
const post = async (c, id, ref, total) => { if (total !== undefined) await c.until(INV, id, {'Total': total}, 90); if ((await api.get(INV, id, ['Status']))['Status'] === 'Draft') { await calm(INV, id); await open(INV, id); const r = await ems.edit(null, null, ref ? {'Invoice Date': today, 'Customer Reference': ref} : {'Invoice Date': today}); c.saved('date and reference', r); clean(c, 'Confirm', await ems.press('Confirm')); } await c.until(INV, id, {'Status': 'Posted'}, 90); };
// On Hand of a product with its finished moves: other people move the same product at the same time, their moves are counted out
const OUT = /Vendors|Customers|Virtual|Partner|Adjust|Scrap|Production|Transit/i;
const stock = async product => { const v = (await api.related('Products', product, 'Variants', []))[0]._rowid; const m = await api.find('Stock Moves', '', ['Quantity', 'Source Location', 'Destination Location', 'Transfer'], {where: {'Product': v, 'Status': 'Done'}, pageSize: 200});
  return {hand: Number((await api.get('Products', product, ['On Hand']))['On Hand'] || 0), moves: m.map(x => ({id: x._rowid, t: x['Transfer'], q: (OUT.test(x['Destination Location']) ? 0 : Number(x['Quantity'])) - (OUT.test(x['Source Location']) ? 0 : Number(x['Quantity']))}))}; };
const moved = async (c, label, product, before, delta, mine) => { let a, want; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { a = await stock(product); want = before.hand + delta + a.moves.filter(x => !before.moves.some(y => y.id === x.id) && !mine.includes(x.t)).reduce((s, x) => s + x.q, 0); if (Math.abs(a.hand - want) < 0.005) break; } c.eq(label, a.hand, want); return a; };
// open a line of a table of related records with a click on one of its numbers
const openLine = async (table, child, field, n = 1) => { const { loc } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); const id = (await ems.item(field, {ws: child})).c.controlId, cell = loc.locator(`[class*="control-val-${id}"]`).filter({hasText: /\d/}).nth(n - 1);
  await cell.waitFor({timeout: 20000}); await cell.click(); await ems.page.waitForSelector('.hap-modal .recordInfoCon, .recordInfoModal', {timeout: 10000}); await ems.idle(700, 8000); };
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
  await open(INV, S.credit2); clean(c, 'Confirm', await ems.press('Confirm')); await c.until(INV, S.credit2, {'Status': 'Posted', 'Total': 110}, 90); await c.lines(PO, id, 'Order Lines', [{'Received Qty': 7, 'Billed Qty': 7, 'To Bill': 0}], {secs: 20});
}, {limit: 420});
await T.step(7, async c => {
  const id = await order(c, 'order2', {'Vendor': N.alpha, 'Vendor Reference': T.name('Q-07b')}, [{'Product': N.chair, 'Quantity': 5}], 550);
  await receive(c, id, 'receipt2'); await giveBack(c, S.receipt2, 'ret3', 1);
  if (!S.bill2) await c.lines(PO, id, 'Order Lines', [{'Received Qty': 4, 'Billed Qty': 0, 'To Bill': 4}], {secs: 90});
  await bill(c, id, 'bill2'); await post(c, S.bill2, T.name('INV-07b'), 440);
  await c.until(INV, S.bill2, {'Type': 'Vendor Bill', 'Untaxed Amount': 400, 'Tax': 40, 'Total': 440}, 60); await c.lines(INV, S.bill2, 'Lines', [{'Product': N.chair, 'Quantity': 4, 'Unit Price': 100}], {secs: 30});
  await c.lines(PO, id, 'Order Lines', [{'Received Qty': 4, 'Billed Qty': 4, 'To Bill': 0}], {secs: 90}); await c.until(PO, id, {'Billing Status': 'Fully Billed', 'Bill Count': 1}, 90);
}, {limit: 500});

// ═══ part 5
const PO = 'Purchase Orders', TR = 'Transfers', INV = 'Invoices', B = T.from('E2E-PUR-01'), N = B.names, today = T.day(0);
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const clean = (c, what, p) => c.ok(`${what}: no error`, !(p.errors || []).length && !/cannot|unable|fail|not allowed|must /i.test((p.messages || []).join(' ')), [...(p.errors || []), ...(p.messages || [])].join(' · ') || 'none');
// a bill stands in the view Bills only: opened from another view its form is closed for typing
const open = (ws, id) => ems.open(ws, id, ws === INV ? 'Bills' : undefined);
const press = async (c, ws, id, name, opt) => { await open(ws, id); const p = await ems.press(name, opt); clean(c, name, p); return p; };
// make a request, see its total, confirm it
const order = async (c, key, head, lines, total) => {
  if (!S[key]) { await fresh(PO, 'Requests for Quotation'); await ems.fill(head); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('request', r); S[key] = r.rowId; }
  const id = T.need(key); if (total !== undefined) await c.until(PO, id, {'Total': total}, 90);
  if (/^RFQ/.test((await api.get(PO, id, ['Status']))['Status'])) await press(c, PO, id, 'Confirm Order');
  await c.until(PO, id, {'Status': 'Purchase Order'}, 60); return id;
};
// the one receipt of an order that can be received now
const ready = async (po, secs = 90) => { for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const r = (await api.related(PO, po, 'Receipts', ['Status', 'Operation Type'])).find(x => /Ready/.test(x['Status']) && /Receipts/.test(x['Operation Type'])); if (r) return r._rowid; } return ''; };
const validate = async (c, id) => { if ((await api.get(TR, id, ['Status']))['Status'] !== 'Done') await press(c, TR, id, 'Validate'); await c.until(TR, id, {'Status': 'Done'}, 90); };
const receive = async (c, po, key) => { if (!S[key]) S[key] = await ready(po); c.ok('the order has a Ready receipt', !!S[key]); await validate(c, T.need(key)); };
// Create Bill on an order → the id of the new document
const bill = async (c, po, key) => {
  if (S[key]) return S[key]; const old = (await api.related(PO, po, 'Bills', ['Status'])).map(r => r._rowid); await press(c, PO, po, 'Create Bill');
  for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S[key]; await sleep(1500)) { const b = (await api.related(PO, po, 'Bills', ['Status'])).find(r => !old.includes(r._rowid)); if (b) S[key] = b._rowid; }
  c.ok('a new document came', !!S[key]); return T.need(key);
};
// a workflow that still writes the record redraws the open form under the typing: wait until nothing has changed for a few seconds
const calm = async (ws, id, still = 6, secs = 60) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= still * 1000) return; } };
const post = async (c, id, ref, total) => { if (total !== undefined) await c.until(INV, id, {'Total': total}, 90); if ((await api.get(INV, id, ['Status']))['Status'] === 'Draft') { await calm(INV, id); await open(INV, id); const r = await ems.edit(null, null, ref ? {'Invoice Date': today, 'Customer Reference': ref} : {'Invoice Date': today}); c.saved('date and reference', r); clean(c, 'Confirm', await ems.press('Confirm')); } await c.until(INV, id, {'Status': 'Posted'}, 90); };
// On Hand of a product with its finished moves: other people move the same product at the same time, their moves are counted out
const OUT = /Vendors|Customers|Virtual|Partner|Adjust|Scrap|Production|Transit/i;
const stock = async product => { const v = (await api.related('Products', product, 'Variants', []))[0]._rowid; const m = await api.find('Stock Moves', '', ['Quantity', 'Source Location', 'Destination Location', 'Transfer'], {where: {'Product': v, 'Status': 'Done'}, pageSize: 200});
  return {hand: Number((await api.get('Products', product, ['On Hand']))['On Hand'] || 0), moves: m.map(x => ({id: x._rowid, t: x['Transfer'], q: (OUT.test(x['Destination Location']) ? 0 : Number(x['Quantity'])) - (OUT.test(x['Source Location']) ? 0 : Number(x['Quantity']))}))}; };
const moved = async (c, label, product, before, delta, mine) => { let a, want; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { a = await stock(product); want = before.hand + delta + a.moves.filter(x => !before.moves.some(y => y.id === x.id) && !mine.includes(x.t)).reduce((s, x) => s + x.q, 0); if (Math.abs(a.hand - want) < 0.005) break; } c.eq(label, a.hand, want); return a; };
// open a line of a table of related records with a click on one of its numbers
const openLine = async (table, child, field, n = 1) => { const { loc } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); const id = (await ems.item(field, {ws: child})).c.controlId, cell = loc.locator(`[class*="control-val-${id}"]`).filter({hasText: /\d/}).nth(n - 1);
  await cell.waitFor({timeout: 20000}); await cell.click(); await ems.page.waitForSelector('.hap-modal .recordInfoCon, .recordInfoModal', {timeout: 10000}); await ems.idle(700, 8000); };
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
await T.step(8, async c => {
  const id = T.need('order2'), b = T.need('bill2');
  if (!S.credit3) {
    await open(INV, b); const p = await ems.press('Credit Note', {fill: {'Reason displayed on Credit Note': 'Wrong price', 'Reversal date': today, 'Make a new draft to correct': 'on'}}); clean(c, 'Credit Note', p); c.saw(JSON.stringify(p.shown));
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
    await open(INV, d); await ems.editRow('Lines', 1, {'Unit Price': 95}); await ems.fill({'Invoice Date': today}); c.saved('new price and date', await ems.save()); await c.until(INV, d, {'Total': 418}, 60);
    c.saw('Customer Reference of the new draft: ' + (await api.get(INV, d, ['Customer Reference']))['Customer Reference']); await press(c, INV, d, 'Confirm');
  }
  await c.until(INV, d, {'Status': 'Posted', 'Untaxed Amount': 380, 'Tax': 38, 'Total': 418, 'Amount Due': 418}, 90);
  await c.lines(PO, id, 'Order Lines', [{'Quantity': 5, 'Received Qty': 4, 'Billed Qty': 4, 'To Bill': 0}], {secs: 60}); await c.until(PO, id, {'Billing Status': 'Fully Billed', 'Bill Count': 3}, 60);
}, {limit: 300});
