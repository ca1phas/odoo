// ═══ part 1
const B = T.from('E2E-PUR-01'), N = B.names;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const onHand = async () => Number((await api.get('Products', B.chair, ['On Hand']))['On Hand'] || 0);
const order = async (c, key, ref) => {
  if (!S[key]) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name(ref)}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 10}); const r = await ems.submit(); c.saved('order ' + ref, r); S[key] = r.rowId; }
  await c.until('Purchase Orders', S[key], {'Total': 1100}, 90);
  if (/^RFQ/.test((await api.get('Purchase Orders', S[key], ['Status'])).Status)) { await ems.open('Purchase Orders', S[key]); await press(c, 'Confirm Order'); }
  await c.until('Purchase Orders', S[key], {'Status': 'Purchase Order'}, 90);
  S[key + 'In'] = S[key + 'In'] || await born('Purchase Orders', S[key], 'Receipts'); await c.until('Transfers', T.need(key + 'In'), {'Status': 'Ready'}, 90);
};
const receive = async (c, id, qty) => {
  if ((await api.get('Transfers', id, ['Status'])).Status === 'Done') return;
  await ems.open('Transfers', id);
  if (qty !== undefined) { const n = await poll(async () => (await ems.rows('Detailed Operations')).findIndex(r => r.Product === N.chair) + 1); c.saved('quantity that came', await ems.editRow('Detailed Operations', n, {'Quantity': qty})); await ems.open('Transfers', id); }
  await press(c, 'Validate');
};
const orderLine = async id => (await api.related('Purchase Orders', id, 'Order Lines', ['Product'])).find(x => x.Product === N.chair)._rowid;
const bill = async (c, key, po) => { if (!S[key]) { await c.until('Purchase Orders', po, {'Billing Status': 'Waiting Bills'}, 120); const had = (await api.related('Purchase Orders', po, 'Bills', [])).map(x => x._rowid); await ems.open('Purchase Orders', po); await press(c, 'Create Bill'); S[key] = await born('Purchase Orders', po, 'Bills', had); } await c.until('Invoices', T.need(key), {'Type': 'Vendor Bill'}, 90); await calm('Invoices', S[key]); };
const post = async (c, id, ref) => { if ((await api.get('Invoices', id, ['Status'])).Status !== 'Draft') return; await calm('Invoices', id); c.saved('date and reference', await ems.edit('Invoices', id, {'Invoice Date': T.day(0), 'Customer Reference': T.name(ref)}, 'Bills')); await ems.reload(); await press(c, 'Confirm'); await c.until('Invoices', id, {'Status': 'Posted'}, 120); };
const change = async (c, id, qty, ref) => { await ems.open('Invoices', id, 'Bills'); c.saved('date', await ems.edit('Invoices', id, {'Invoice Date': T.day(0), 'Customer Reference': T.name(ref)}, 'Bills')); await ems.open('Invoices', id, 'Bills'); c.saved('quantity', await ems.editRow('Lines', 1, {'Quantity': qty})); const r = await ems.save(); c.saved('bill', r); await sleep(30000); };

await T.step(1, async c => {
  if (S.hand0 === undefined) S.hand0 = await onHand();
  await order(c, 'a', 'Q-14a');
  await receive(c, S.aIn, 12);
  await c.until('Transfers', S.aIn, {'Status': 'Done'}, 120);
  await c.lines('Transfers', S.aIn, 'Detailed Operations', [{'Product': N.chair, 'Quantity': 12}], {secs: 30});
  c.eq('no backorder', (await api.related('Purchase Orders', S.a, 'Receipts', [])).length, 1);
  await c.until('Products', B.chair, {'On Hand': S.hand0 + 12}, 90);
  await c.until('Purchase Orders', S.a, {'Receipt Status': 'Fully Received', 'Billing Status': 'Waiting Bills'}, 120);
  await c.until('Purchase Order Lines', await orderLine(S.a), {'Quantity': 10, 'Received Qty': 12, 'To Bill': 12}, 60);
}, {limit: 300});
await T.step(2, async c => {
  await bill(c, 'aBill', S.a); await post(c, S.aBill, 'INV-14a');
  await c.until('Invoices', S.aBill, {'Status': 'Posted', 'Untaxed Amount': 1200, 'Tax': 120, 'Total': 1320}, 60);
  await c.until('Purchase Order Lines', await orderLine(S.a), {'Billed Qty': 12, 'To Bill': 0}, 60);
  await c.until('Purchase Orders', S.a, {'Billing Status': 'Fully Billed', 'Total': 1100}, 90);
}, {limit: 300});
await T.step(3, async c => {
  await order(c, 'b', 'Q-14b');
  await receive(c, S.bIn, 8);
  if (!S.bBack) { const st = (await api.get('Transfers', S.bIn, ['Status'])).Status; if (st !== 'Done') { await poll(async () => { await ems.reload(); return (await names()).includes('Create Backorder'); }, undefined, 60); await press(c, 'Create Backorder'); } S.bBack = await born('Purchase Orders', S.b, 'Receipts', [S.bIn]); }
  await c.until('Transfers', S.bIn, {'Status': 'Done'}, 120); await c.until('Transfers', T.need('bBack'), {'Status': 'Ready'}, 90);
  await c.until('Purchase Order Lines', await orderLine(S.b), {'Received Qty': 8, 'To Bill': 8}, 90);
  await bill(c, 'bBill', S.b);
  if (!S.bChanged) { await c.until('Invoices', S.bBill, {'Total': 880}, 60); await change(c, S.bBill, 10, 'INV-14b'); S.bChanged = 1; }
  await c.until('Invoices', S.bBill, {'Status': 'Draft', 'Total': 1100}, 60);
  await c.until('Purchase Order Lines', await orderLine(S.b), {'Received Qty': 8, 'Billed Qty': 10, 'To Bill': -2}, 60);
  await c.until('Purchase Orders', S.b, {'Billing Status': 'Waiting Bills'}, 60);
}, {limit: 400});
await T.step(4, async c => {
  await ems.open('Purchase Orders', T.need('b'));
  await ems.openRow('Order Lines', 1);
  const p = await ems.state('Unit Price'), d = await ems.state('Discount (%)');
  c.ok('Unit Price is closed', p.readonly, JSON.stringify(p)); c.ok('Discount is closed', d.readonly, JSON.stringify(d));
  await ems.shot('PUR-14-line');
  await ems.reload();
  await c.until('Purchase Order Lines', await orderLine(S.b), {'Unit Price': 100}, 30);
});

// ═══ part 2
const B = T.from('E2E-PUR-01'), N = B.names;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const onHand = async () => Number((await api.get('Products', B.chair, ['On Hand']))['On Hand'] || 0);
const order = async (c, key, ref) => {
  if (!S[key]) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name(ref)}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 10}); const r = await ems.submit(); c.saved('order ' + ref, r); S[key] = r.rowId; }
  await c.until('Purchase Orders', S[key], {'Total': 1100}, 90);
  if (/^RFQ/.test((await api.get('Purchase Orders', S[key], ['Status'])).Status)) { await ems.open('Purchase Orders', S[key]); await press(c, 'Confirm Order'); }
  await c.until('Purchase Orders', S[key], {'Status': 'Purchase Order'}, 90);
  S[key + 'In'] = S[key + 'In'] || await born('Purchase Orders', S[key], 'Receipts'); await c.until('Transfers', T.need(key + 'In'), {'Status': 'Ready'}, 90);
};
const receive = async (c, id, qty) => {
  if ((await api.get('Transfers', id, ['Status'])).Status === 'Done') return;
  await ems.open('Transfers', id);
  if (qty !== undefined) { const n = await poll(async () => (await ems.rows('Detailed Operations')).findIndex(r => r.Product === N.chair) + 1); c.saved('quantity that came', await ems.editRow('Detailed Operations', n, {'Quantity': qty})); await ems.open('Transfers', id); }
  await press(c, 'Validate');
};
const orderLine = async id => (await api.related('Purchase Orders', id, 'Order Lines', ['Product'])).find(x => x.Product === N.chair)._rowid;
const bill = async (c, key, po) => { if (!S[key]) { await c.until('Purchase Orders', po, {'Billing Status': 'Waiting Bills'}, 120); const had = (await api.related('Purchase Orders', po, 'Bills', [])).map(x => x._rowid); await ems.open('Purchase Orders', po); await press(c, 'Create Bill'); S[key] = await born('Purchase Orders', po, 'Bills', had); } await c.until('Invoices', T.need(key), {'Type': 'Vendor Bill'}, 90); await calm('Invoices', S[key]); };
const post = async (c, id, ref) => { if ((await api.get('Invoices', id, ['Status'])).Status !== 'Draft') return; await calm('Invoices', id); c.saved('date and reference', await ems.edit('Invoices', id, {'Invoice Date': T.day(0), 'Customer Reference': T.name(ref)}, 'Bills')); await ems.reload(); await press(c, 'Confirm'); await c.until('Invoices', id, {'Status': 'Posted'}, 120); };
const change = async (c, id, qty, ref) => { await ems.open('Invoices', id, 'Bills'); c.saved('date', await ems.edit('Invoices', id, {'Invoice Date': T.day(0), 'Customer Reference': T.name(ref)}, 'Bills')); await ems.open('Invoices', id, 'Bills'); c.saved('quantity', await ems.editRow('Lines', 1, {'Quantity': qty})); const r = await ems.save(); c.saved('bill', r); await sleep(30000); };

await T.step(4, async c => {
  await ems.open('Purchase Orders', T.need('b'));
  await ems.openRow('Order Lines', 1);
  const p = await ems.state('Unit Price', {ws: 'Purchase Order Lines'}), d = await ems.state('Discount (%)', {ws: 'Purchase Order Lines'});
  c.ok('Unit Price is closed', p.shown && p.readonly, JSON.stringify(p)); c.ok('Discount is closed', d.shown && d.readonly, JSON.stringify(d));
  await ems.shot('PUR-14-line');
  await ems.reload();
  await c.until('Purchase Order Lines', await orderLine(S.b), {'Unit Price': 100}, 30);
});
await T.step(5, async c => {
  await receive(c, T.need('bBack'));
  await c.until('Transfers', S.bBack, {'Status': 'Done'}, 120);
  await c.until('Purchase Order Lines', await orderLine(S.b), {'Received Qty': 10, 'Billed Qty': 10, 'To Bill': 0}, 90);
  await c.until('Purchase Orders', S.b, {'Receipt Status': 'Fully Received', 'Billing Status': 'Fully Billed'}, 90);
}, {limit: 300});

// ═══ part 3
const B = T.from('E2E-PUR-01'), N = B.names;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const onHand = async () => Number((await api.get('Products', B.chair, ['On Hand']))['On Hand'] || 0);
const order = async (c, key, ref) => {
  if (!S[key]) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name(ref)}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 10}); const r = await ems.submit(); c.saved('order ' + ref, r); S[key] = r.rowId; }
  await c.until('Purchase Orders', S[key], {'Total': 1100}, 90);
  if (/^RFQ/.test((await api.get('Purchase Orders', S[key], ['Status'])).Status)) { await ems.open('Purchase Orders', S[key]); await press(c, 'Confirm Order'); }
  await c.until('Purchase Orders', S[key], {'Status': 'Purchase Order'}, 90);
  S[key + 'In'] = S[key + 'In'] || await born('Purchase Orders', S[key], 'Receipts'); await c.until('Transfers', T.need(key + 'In'), {'Status': 'Ready'}, 90);
};
const receive = async (c, id, qty) => {
  if ((await api.get('Transfers', id, ['Status'])).Status === 'Done') return;
  await ems.open('Transfers', id);
  if (qty !== undefined) { const n = await poll(async () => (await ems.rows('Detailed Operations')).findIndex(r => r.Product === N.chair) + 1); c.saved('quantity that came', await ems.editRow('Detailed Operations', n, {'Quantity': qty})); await ems.open('Transfers', id); }
  await press(c, 'Validate');
};
const orderLine = async id => (await api.related('Purchase Orders', id, 'Order Lines', ['Product'])).find(x => x.Product === N.chair)._rowid;
const bill = async (c, key, po) => { if (!S[key]) { await c.until('Purchase Orders', po, {'Billing Status': 'Waiting Bills'}, 120); const had = (await api.related('Purchase Orders', po, 'Bills', [])).map(x => x._rowid); await ems.open('Purchase Orders', po); await press(c, 'Create Bill'); S[key] = await born('Purchase Orders', po, 'Bills', had); } await c.until('Invoices', T.need(key), {'Type': 'Vendor Bill'}, 90); await calm('Invoices', S[key]); };
const post = async (c, id, ref) => { if ((await api.get('Invoices', id, ['Status'])).Status !== 'Draft') return; await calm('Invoices', id); c.saved('date and reference', await ems.edit('Invoices', id, {'Invoice Date': T.day(0), 'Customer Reference': T.name(ref)}, 'Bills')); await ems.reload(); await press(c, 'Confirm'); await c.until('Invoices', id, {'Status': 'Posted'}, 120); };
const change = async (c, id, qty, ref) => { await ems.open('Invoices', id, 'Bills'); c.saved('date', await ems.edit('Invoices', id, {'Invoice Date': T.day(0), 'Customer Reference': T.name(ref)}, 'Bills')); await ems.open('Invoices', id, 'Bills'); c.saved('quantity', await ems.editRow('Lines', 1, {'Quantity': qty})); const r = await ems.save(); c.saved('bill', r); await sleep(30000); };

await T.step(6, async c => {
  await order(c, 'd', 'Q-14c');
  await receive(c, S.dIn);
  await c.until('Transfers', S.dIn, {'Status': 'Done'}, 120);
  await bill(c, 'dBill', S.d);
  if (!S.dChanged) { await c.until('Invoices', S.dBill, {'Total': 1100}, 60); await change(c, S.dBill, 6, 'INV-14c-draft'); S.dChanged = 1; }
  await c.until('Invoices', S.dBill, {'Status': 'Draft', 'Total': 660}, 60);
  await c.until('Purchase Order Lines', await orderLine(S.d), {'Billed Qty': 6, 'To Bill': 4}, 60);
  await c.until('Purchase Orders', S.d, {'Billing Status': 'Waiting Bills'}, 60);
  await ems.open('Purchase Orders', S.d); const b = await names(); c.ok('Create Bill offered', b.includes('Create Bill'), b.join(', '));
}, {limit: 400});
await T.step(7, async c => {
  if (!S.dEmpty) { await calm('Invoices', T.need('dBill')); await ems.open('Invoices', S.dBill, 'Bills'); await ems.deleteRow('Lines', 1); c.saved('line taken off', await ems.save()); S.dEmpty = 1; await sleep(30000); }
  await c.until('Invoices', S.dBill, {'Total': 0}, 60);
  await c.until('Purchase Order Lines', await orderLine(S.d), {'Billed Qty': 0, 'To Bill': 10}, 90);
  await c.until('Purchase Orders', S.d, {'Billing Status': 'Waiting Bills'}, 60);
}, {limit: 300});
await T.step(8, async c => {
  if ((await api.get('Invoices', T.need('dBill'), ['Status'])).Status !== 'Cancelled') { await ems.open('Invoices', S.dBill, 'Bills'); await press(c, 'Cancel'); }
  await c.until('Invoices', S.dBill, {'Status': 'Cancelled'}, 90);
  if (!S.dNew) { await c.until('Purchase Orders', S.d, {'Billing Status': 'Waiting Bills'}, 60); await ems.open('Purchase Orders', S.d); await press(c, 'Create Bill'); S.dNew = await born('Purchase Orders', S.d, 'Bills', [S.dBill]); }
  await c.until('Invoices', T.need('dNew'), {'Type': 'Vendor Bill', 'Total': 1100}, 90);
  await c.lines('Invoices', S.dNew, 'Lines', [{'Product': N.chair, 'Quantity': 10}], {secs: 60});
  await post(c, S.dNew, 'INV-14c');
  await c.until('Invoices', S.dNew, {'Status': 'Posted', 'Total': 1100}, 60);
  await c.until('Purchase Order Lines', await orderLine(S.d), {'Billed Qty': 10, 'To Bill': 0}, 60);
  await c.until('Purchase Orders', S.d, {'Billing Status': 'Fully Billed'}, 60);
}, {limit: 300});
