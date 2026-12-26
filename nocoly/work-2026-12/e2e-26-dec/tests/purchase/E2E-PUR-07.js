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
const press = async (c, ws, id, name, opt) => { await ems.open(ws, id); const p = await ems.press(name, opt); clean(c, name, p); return p; };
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
const post = async (c, id, ref, total) => { if (total !== undefined) await c.until(INV, id, {'Total': total}, 90); if ((await api.get(INV, id, ['Status']))['Status'] === 'Draft') { await calm(INV, id); const r = await ems.edit(INV, id, {'Invoice Date': today, 'Customer Reference': ref}); c.saved('date and reference', r); clean(c, 'Confirm', await ems.press('Confirm')); } await c.until(INV, id, {'Status': 'Posted'}, 90); };
// On Hand of a product with its finished moves: other people move the same product at the same time, their moves are counted out
const OUT = /Vendors|Customers|Virtual|Partner|Adjust|Scrap|Production|Transit/i;
const stock = async product => { const v = (await api.related('Products', product, 'Variants', []))[0]._rowid; const m = await api.find('Stock Moves', '', ['Quantity', 'Source Location', 'Destination Location', 'Transfer#2'], {where: {'Product': v, 'Status': 'Done'}, pageSize: 200});
  return {hand: Number((await api.get('Products', product, ['On Hand']))['On Hand'] || 0), moves: m.map(x => ({id: x._rowid, t: x['Transfer#2'], q: (OUT.test(x['Destination Location']) ? 0 : Number(x['Quantity'])) - (OUT.test(x['Source Location']) ? 0 : Number(x['Quantity']))}))}; };
const moved = async (c, label, product, before, delta, mine) => { let a, want; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { a = await stock(product); want = before.hand + delta + a.moves.filter(x => !before.moves.some(y => y.id === x.id) && !mine.includes(x.t)).reduce((s, x) => s + x.q, 0); if (Math.abs(a.hand - want) < 0.005) break; } c.eq(label, a.hand, want); return a; };
await T.step(2, async c => {
  const id = T.need('order'), rc = T.need('receipt');
  if (!S.ret) { await press(c, TR, rc, 'Create Return'); for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S.ret; await sleep(1500)) { const x = (await api.related(TR, rc, 'Returns', ['Status']))[0]; if (x) S.ret = x._rowid; } }
  c.ok('a draft return came', !!S.ret); log(JSON.stringify(await api.get(TR, T.need('ret'), ['Reference', 'Status', 'Operation Type', 'Source Location', 'Destination Location', 'Return Of'])), JSON.stringify(await api.related(TR, S.ret, 'Operations', ['Product', 'Demand', 'Quantity', 'Status'])));
  await ems.open(TR, S.ret); log(await page.url()); await ems.tab('Operations'); log(JSON.stringify(await ems.rows('Operations')), JSON.stringify((await ems.buttons()).map(b => b.name + (b.enabled ? '' : ' (grey)')))); throw new Error('look');
}, {limit: 200});
