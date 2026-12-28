// ═══ part 1
const B = T.from('E2E-PUR-01'), N = B.names;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const errs = p => [...(p.errors || []), ...(p.messages || [])].join(' ');
const wait = async (fn, secs = 90) => { let v = null; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { v = await fn().catch(() => null); if (v && (!Array.isArray(v) || v.length)) return v; } return v || []; };
const plus = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const lineOf = async (order, name) => { const r = await wait(async () => (await api.related('Purchase Orders', order, 'Order Lines', ['Product'])).filter(x => x.Product === name), 40); return r[0] && r[0]._rowid; };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, errs(p)); return p; };
// search a list by its own magnifier: how many rows carry the word
const inList = async (ws, view, word) => {
  await ems.list(ws, view); const box = ems.page.locator('.sheetHeader .searchInputComp').first(), ic = box.locator('.icon-search').first(); await ic.waitFor({timeout: 40000}); await ic.click(); await sleep(400);
  await box.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000);
  let r = []; for (const t0 = Date.now(); Date.now() - t0 < 15000; await sleep(1000)) { r = await ems.listRows(); if (Array.isArray(r) && r.length < 5) break; }
  return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length;
};
// a request for a vendor, saved, priced and confirmed; gives back the ids of the order and of its receipt
const buy = async (c, key, ref, lines, want) => {
  if (!S[key]) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name(ref)}); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('request', r); S[key] = r.rowId; }
  await c.until('Purchase Orders', T.need(key), {'Status': /RFQ|Purchase Order/, ...want}, 90); S[key + 'No'] = (await api.get('Purchase Orders', S[key], ['Order Reference']))['Order Reference'];
  if ((await api.get('Purchase Orders', S[key], ['Status'])).Status !== 'Purchase Order') { await ems.open('Purchase Orders', S[key]); await press(c, 'Confirm Order'); }
  await c.until('Purchase Orders', S[key], {'Status': 'Purchase Order'}, 90); const r = await wait(() => api.related('Purchase Orders', S[key], 'Receipts', ['Reference'])); c.eq('receipts', r.length, 1); S[key + 'In'] = r[0] && r[0]._rowid;
  await c.until('Transfers', T.need(key + 'In'), {'Status': 'Ready'}, 90);
};
// change the quantity of one product on the receipt that is open: Operations › Detailed Operations; a click on a line opens its window
const arrive = async (c, product, qty) => {
  let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 40000 && i < 0; await sleep(1000)) i = (await ems.rows('Detailed Operations').catch(() => [])).findIndex(x => Object.values(x).some(v => v.includes(product)));
  c.ok('the line stands under Detailed Operations', i >= 0, i); const { loc } = await ems.item('Detailed Operations'), q = L.fieldOf(L.wsMeta('Stock Move Lines'), 'Quantity').controlId;
  await loc.locator(`[class*="control-val-${q}"].row-${i}`).first().click(); const win = ems.page.locator('.workSheetRecordInfo:visible').last(); await win.locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000);
  await ems.fill({'Quantity': qty}, {ws: 'Stock Move Lines'}); const r = await ems.save(); c.saved('quantity that came', r);
};
await T.step(1, async c => {
  await buy(c, 'order', 'Q-03a', [{'Product': N.chair, 'Quantity': 10}, {'Product': N.desk, 'Quantity': 4}], {'Untaxed Amount': 1800, 'Taxes': 140, 'Total': 1940});
  await c.lines('Purchase Orders', S.order, 'Order Lines', [{'Product': N.chair, 'Quantity': 10, 'Unit Price': 100, 'Taxes': '10% G'}, {'Product': N.desk, 'Quantity': 4, 'Unit Price': 200, 'Taxes': '5% G'}], {secs: 40});
  await c.lines('Transfers', S.orderIn, 'Operations', [{'Product': N.chair, 'Demand': 10}, {'Product': N.desk, 'Demand': 4}], {secs: 40}); S.lineChair = await lineOf(S.order, N.chair); S.lineDesk = await lineOf(S.order, N.desk);
}, {limit: 330});
await T.step(2, async c => {
  await ems.open('Transfers', T.need('orderIn')); await arrive(c, 'office chair', 6); await ems.open('Transfers', S.orderIn);
  const p = await press(c, 'Validate'); c.saw('window: ' + (p.window || 'none').slice(0, 160));
  let b = []; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(4000)) { await ems.reload(); b = await names(); if (b.includes('Create Backorder')) break; }
  c.ok('Create Backorder and No Backorder are offered', b.includes('Create Backorder') && b.includes('No Backorder'), b.join(', '));
  await c.rec('Transfers', S.orderIn, {'Status': 'Ready'}); await c.rec('Purchase Order Lines', S.lineChair, {'Received Qty': x => Number(x || 0) === 0}); await c.rec('Purchase Order Lines', S.lineDesk, {'Received Qty': x => Number(x || 0) === 0});
}, {limit: 240});
await T.step(3, async c => {
  await ems.open('Transfers', T.need('orderIn')); await press(c, 'Create Backorder'); const first = (await c.until('Transfers', S.orderIn, {'Status': 'Done', 'Reference': /WH\/IN/}, 120)).Reference;
  await c.lines('Transfers', S.orderIn, 'Operations', [{'Product': N.chair, 'Quantity': 6, 'Status': 'Done'}, {'Product': N.desk, 'Quantity': 4, 'Status': 'Done'}], {secs: 60});
  const r = await wait(async () => { const x = await api.related('Purchase Orders', S.order, 'Receipts', ['Reference']); return x.length > 1 ? x : null; }); c.eq('receipts of the order', r.length, 2); const two = r.find(x => x._rowid !== S.orderIn); S.second = two && two._rowid;
  await c.until('Transfers', T.need('second'), {'Status': 'Ready', 'Backorder Of': first}, 90); await c.lines('Transfers', S.second, 'Operations', [{'Product': N.chair, 'Demand': 4}], {secs: 40});
  await c.until('Purchase Orders', S.order, {'Receipt Status': 'Partially Received', 'Acknowledged': 'on'}, 90); await c.until('Purchase Order Lines', S.lineChair, {'Received Qty': 6}, 60); await c.until('Purchase Order Lines', S.lineDesk, {'Received Qty': 4}, 60);
  c.eq('found in the view To Receive', await inList('Purchase Orders', 'To Receive', S.orderNo), 1);
}, {limit: 400});

// ═══ part 2
const B = T.from('E2E-PUR-01'), N = B.names;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const errs = p => [...(p.errors || []), ...(p.messages || [])].join(' ');
const wait = async (fn, secs = 90) => { let v = null; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { v = await fn().catch(() => null); if (v && (!Array.isArray(v) || v.length)) return v; } return v || []; };
const plus = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const lineOf = async (order, name) => { const r = await wait(async () => (await api.related('Purchase Orders', order, 'Order Lines', ['Product'])).filter(x => x.Product === name), 40); return r[0] && r[0]._rowid; };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, errs(p)); return p; };
// search a list by its own magnifier: how many rows carry the word
const inList = async (ws, view, word) => {
  await ems.list(ws, view); const box = ems.page.locator('.sheetHeader .searchInputComp').first(), ic = box.locator('.icon-search').first(); await ic.waitFor({timeout: 40000}); await ic.click(); await sleep(400);
  await box.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000);
  let r = []; for (const t0 = Date.now(); Date.now() - t0 < 15000; await sleep(1000)) { r = await ems.listRows(); if (Array.isArray(r) && r.length < 5) break; }
  return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length;
};
// Create Bill on an order: gives back the id of the new bill
const makeBill = async (c, order, had = []) => {
  await ems.open('Purchase Orders', order); await press(c, 'Create Bill'); const r = await wait(async () => (await api.related('Purchase Orders', order, 'Bills', ['Type'])).filter(x => !had.includes(x._rowid))); c.eq('new bills', r.length, 1); return r[0] && r[0]._rowid;
};
// date the draft today, give it the vendor's number, press Confirm
const post = async (c, bill, ref, want) => {
  const r = await ems.edit('Invoices', bill, {'Invoice Date': T.day(0), 'Customer Reference': T.name(ref)}, 'Bills'); c.saved('date and reference', r); await ems.reload(); await press(c, 'Confirm');
  return c.until('Invoices', bill, {'Status': 'Posted', 'Number': /\d/, 'Invoice Date': T.day(0), 'Due Date': T.day(30), ...want}, 120);
};
await T.step(4, async c => {
  if (!S.bill1) S.bill1 = await makeBill(c, T.need('order')); await c.until('Invoices', T.need('bill1'), {'Type': 'Vendor Bill', 'Status': 'Draft', 'Untaxed Amount': 1400, 'Tax': 100, 'Total': 1500, 'Source Document': S.orderNo}, 90);
  await c.lines('Invoices', S.bill1, 'Lines', [{'Product': N.chair, 'Quantity': 6, 'Unit Price': 100, 'Subtotal': 600, 'Total': 660}, {'Product': N.desk, 'Quantity': 4, 'Unit Price': 200, 'Subtotal': 800, 'Total': 840}], {secs: 40});
  await c.until('Purchase Orders', S.order, {'Billing Status': 'Fully Billed', 'Bill Count': 1}, 90); await c.until('Purchase Order Lines', S.lineChair, {'Billed Qty': 6, 'To Bill': 0}, 60); await c.until('Purchase Order Lines', S.lineDesk, {'Billed Qty': 4, 'To Bill': 0}, 60);
}, {limit: 300});
await T.step(5, async c => { await post(c, T.need('bill1'), 'INV-03a', {'Total': 1500}); }, {limit: 240});
await T.step(6, async c => {
  await ems.open('Transfers', T.need('second')); await press(c, 'Validate'); await c.until('Transfers', S.second, {'Status': 'Done'}, 120);
  await c.until('Purchase Order Lines', S.lineChair, {'Received Qty': 10, 'Billed Qty': 6, 'To Bill': 4}, 90); await c.until('Purchase Orders', S.order, {'Receipt Status': 'Fully Received', 'Billing Status': 'Waiting Bills'}, 90);
  c.eq('found in the view To Receive', await inList('Purchase Orders', 'To Receive', S.orderNo), 0);
}, {limit: 330});
await T.step(7, async c => {
  if (!S.bill2) S.bill2 = await makeBill(c, T.need('order'), [T.need('bill1')]); await c.lines('Invoices', T.need('bill2'), 'Lines', [{'Product': N.chair, 'Quantity': 4, 'Unit Price': 100, 'Subtotal': 400, 'Total': 440}], {secs: 60});
  await post(c, S.bill2, 'INV-03b', {'Untaxed Amount': 400, 'Tax': 40, 'Total': 440});
  const o = await c.until('Purchase Orders', S.order, {'Bill Count': 2, 'Billing Status': 'Fully Billed', 'Total': 1940}, 90); await c.until('Purchase Order Lines', S.lineChair, {'Billed Qty': 10, 'To Bill': 0}, 60);
  const a = Number((await api.get('Invoices', S.bill1, ['Total'])).Total), b = Number((await api.get('Invoices', S.bill2, ['Total'])).Total); c.eq('both bills together', a + b, Number(o.Total));
}, {limit: 330});

// ═══ part 3
const B = T.from('E2E-PUR-01'), N = B.names;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const errs = p => [...(p.errors || []), ...(p.messages || [])].join(' ');
const wait = async (fn, secs = 90) => { let v = null; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1500)) { v = await fn().catch(() => null); if (v && (!Array.isArray(v) || v.length)) return v; } return v || []; };
const plus = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const lineOf = async (order, name) => { const r = await wait(async () => (await api.related('Purchase Orders', order, 'Order Lines', ['Product'])).filter(x => x.Product === name), 40); return r[0] && r[0]._rowid; };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, errs(p)); return p; };
// search a list by its own magnifier: how many rows carry the word
const inList = async (ws, view, word) => {
  await ems.list(ws, view); const box = ems.page.locator('.sheetHeader .searchInputComp').first(), ic = box.locator('.icon-search').first(); await ic.waitFor({timeout: 40000}); await ic.click(); await sleep(400);
  await box.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000);
  let r = []; for (const t0 = Date.now(); Date.now() - t0 < 15000; await sleep(1000)) { r = await ems.listRows(); if (Array.isArray(r) && r.length < 5) break; }
  return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length;
};
// Create Bill on an order: gives back the id of the new bill
const makeBill = async (c, order, had = []) => {
  await ems.open('Purchase Orders', order); await press(c, 'Create Bill'); const r = await wait(async () => (await api.related('Purchase Orders', order, 'Bills', ['Type'])).filter(x => !had.includes(x._rowid))); c.eq('new bills', r.length, 1); return r[0] && r[0]._rowid;
};
// date the draft today, give it the vendor's number, press Confirm
const post = async (c, bill, ref, want) => {
  const r = await ems.edit('Invoices', bill, {'Invoice Date': T.day(0), 'Customer Reference': T.name(ref)}, 'Bills'); c.saved('date and reference', r); await ems.reload(); await press(c, 'Confirm');
  return c.until('Invoices', bill, {'Status': 'Posted', 'Number': /\d/, 'Invoice Date': T.day(0), 'Due Date': T.day(30), ...want}, 120);
};
// a request for a vendor, saved, priced and confirmed; gives back the ids of the order and of its receipt
const buy = async (c, key, ref, lines, want) => {
  if (!S[key]) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name(ref)}); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('request', r); S[key] = r.rowId; }
  await c.until('Purchase Orders', T.need(key), {'Status': /RFQ|Purchase Order/, ...want}, 90); S[key + 'No'] = (await api.get('Purchase Orders', S[key], ['Order Reference']))['Order Reference'];
  if ((await api.get('Purchase Orders', S[key], ['Status'])).Status !== 'Purchase Order') { await ems.open('Purchase Orders', S[key]); await press(c, 'Confirm Order'); }
  await c.until('Purchase Orders', S[key], {'Status': 'Purchase Order'}, 90); const r = await wait(() => api.related('Purchase Orders', S[key], 'Receipts', ['Reference'])); c.eq('receipts', r.length, 1); S[key + 'In'] = r[0] && r[0]._rowid;
  await c.until('Transfers', T.need(key + 'In'), {'Status': 'Ready'}, 90);
};
// change the quantity of one product on the receipt that is open: Operations › Detailed Operations; a click on a line opens its window
const arrive = async (c, product, qty) => {
  let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 40000 && i < 0; await sleep(1000)) i = (await ems.rows('Detailed Operations').catch(() => [])).findIndex(x => Object.values(x).some(v => v.includes(product)));
  c.ok('the line stands under Detailed Operations', i >= 0, i); const { loc } = await ems.item('Detailed Operations'), q = L.fieldOf(L.wsMeta('Stock Move Lines'), 'Quantity').controlId;
  await loc.locator(`[class*="control-val-${q}"].row-${i}`).first().click(); const win = ems.page.locator('.workSheetRecordInfo:visible').last(); await win.locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000);
  await ems.fill({'Quantity': qty}, {ws: 'Stock Move Lines'}); const r = await ems.save(); c.saved('quantity that came', r);
};
await T.step(8, async c => {
  await buy(c, 'order2', 'Q-03b', [{'Product': N.chair, 'Quantity': 10}], {'Untaxed Amount': 1000, 'Taxes': 100, 'Total': 1100}); S.line2 = await lineOf(S.order2, N.chair);
  await ems.open('Transfers', S.order2In); await arrive(c, 'office chair', 7); await ems.open('Transfers', S.order2In); await press(c, 'Validate');
  let b = []; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(4000)) { await ems.reload(); b = await names(); if (b.includes('No Backorder')) break; } c.ok('No Backorder is offered', b.includes('No Backorder'), b.join(', '));
  await press(c, 'No Backorder'); await c.until('Transfers', S.order2In, {'Status': 'Done'}, 120);
  await c.until('Purchase Order Lines', S.line2, {'Quantity': 10, 'Received Qty': 7, 'To Bill': 7}, 90); await c.until('Purchase Orders', S.order2, {'Receipt Status': 'Fully Received', 'Billing Status': 'Waiting Bills'}, 90);
  c.eq('receipts of the order', (await api.related('Purchase Orders', S.order2, 'Receipts', ['Reference'])).length, 1);
}, {limit: 420});
await T.step(9, async c => {
  const id = T.need('order2'); await ems.open('Purchase Orders', id); await ems.editRow('Order Lines', 1, {'Unit Price': 98}); const r = await ems.save(); c.saved('the new price', r);
  await c.until('Purchase Orders', id, {'Untaxed Amount': 980, 'Taxes': 98, 'Total': 1078}, 60);
  let most = 0; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(6000)) most = Math.max(most, (await api.related('Purchase Orders', id, 'Receipts', ['Reference'])).length); c.eq('receipts during the next minute', most, 1);
  await ems.reload(); await c.form({'Status': 'Purchase Order', 'Receipt Status': 'Fully Received', 'Billing Status': 'Waiting Bills', 'Total': 1078}); await c.rec('Purchase Order Lines', S.line2, {'Unit Price': 98, 'Received Qty': 7, 'To Bill': 7}); await c.rec('Transfers', S.order2In, {'Status': 'Done'});
}, {limit: 240});
await T.step(10, async c => {
  if (!S.bill3) S.bill3 = await makeBill(c, T.need('order2')); await c.lines('Invoices', T.need('bill3'), 'Lines', [{'Product': N.chair, 'Quantity': 7, 'Unit Price': 98, 'Subtotal': 686, 'Total': 754.6}], {secs: 60});
  await post(c, S.bill3, 'INV-03c', {'Untaxed Amount': 686, 'Tax': 68.6, 'Total': 754.6}); await c.until('Purchase Orders', S.order2, {'Billing Status': 'Fully Billed', 'Bill Count': 1}, 90); await c.until('Purchase Order Lines', S.line2, {'Billed Qty': 7, 'To Bill': 0}, 60);
}, {limit: 300});
