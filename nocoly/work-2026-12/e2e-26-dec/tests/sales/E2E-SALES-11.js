// ═══ part 1
const B = T.from('E2E-SALES-01'), N = B.names, ref = T.name('change'); const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, zero = x => num(x) === 0;
const born = async (ws, id, table) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !r.length; await sleep(1500)) r = await api.related(ws, id, table, []); return r[0]?._rowid; };
const lineNo = async p => { let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 30000 && i < 0; await sleep(1000)) i = (await ems.rows('Order Lines')).findIndex(r => r.Product === p); return i + 1; };
const setQty = async (c, p, q) => { await ems.open('Orders', S.order); await ems.editRow('Order Lines', await lineNo(p), {'Quantity': q}); c.saved(`${p} to ${q}`, await ems.save()); };
await T.step(1, async c => {
  S.held0 = S.held0 ?? num((await api.get('Stock', B.deskStock, ['Reserved'])).Reserved);
  if (!S.order) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': ref}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 4}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
  await c.until('Orders', S.order, {'Total': 2200}, 60);
  if ((await api.get('Orders', S.order, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.order); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Orders', S.order, {'Status': 'Sales Order'}, 90); S.del = S.del || await born('Orders', S.order, 'Deliveries'); await c.until('Transfers', S.del, {'Status': 'Ready'}, 300);
  await setQty(c, N.desk, 6);
  await c.lines('Transfers', S.del, 'Operations', [{'Product': N.desk, 'Demand': 6, 'Quantity': 6}], {secs: 90});
  c.eq('deliveries of the order', (await api.related('Orders', S.order, 'Deliveries', [])).length, 1);
}, {limit: 720});
await T.step(2, async c => {
  await setQty(c, N.desk, 3); await c.lines('Transfers', S.del, 'Operations', [{'Product': N.desk, 'Demand': 3, 'Quantity': 3}], {secs: 90});
  await ems.open('Orders', S.order); if (!(await api.related('Orders', S.order, 'Order Lines', ['Product'])).some(r => String(r.Product).includes(N.chair))) { await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 2}); c.saved('chair line', await ems.save()); }
  await c.lines('Transfers', S.del, 'Operations', [{'Product': N.desk, 'Demand': 3, 'Quantity': 3}, {'Product': N.chair, 'Demand': 2, 'Quantity': 2}], {secs: 90});
  await c.until('Orders', S.order, {'Untaxed Amount': 1740, 'Tax': 174, 'Total': 1914}, 60);
  c.eq('deliveries of the order', (await api.related('Orders', S.order, 'Deliveries', [])).length, 1);
}, {limit: 720});
const closed = async f => { const {loc} = await ems.item(f); await loc.scrollIntoViewIfNeeded().catch(() => {}); return !(await loc.locator('.hap-select:not(.hap-select-disabled)').count()) && (await ems.state(f)).readonly; };   // a relation drawn as a dropdown with its card under it reads "readonly" from ems.state even when it is open
await T.step(3, async c => {
  await ems.open('Orders', S.order); const n = await lineNo(N.chair);
  const trash = '.icon-trash, .icon-delete, .icon-delete1, .icon-hr_delete, .icon-task-new-delete, .icon-delete2';
  const h = (await ems.rowHeads('Order Lines')).nth(n - 1); await h.hover(); await sleep(600); c.eq('delete icons on the hovered chair line', await h.locator(trash).locator('visible=true').count(), 0);
  await ems.openRow('Order Lines', n); c.eq('delete icons in the chair line window', await page.locator('.childTableRowDetailDialog:visible').last().locator(trash).locator('visible=true').count(), 0); await ems.shot('11-chairline'); await ems.closeRow();
  for (const f of ['Customer', 'Pricelist', 'Warehouse']) c.eq(`${f} closed`, await closed(f), true);
  await ems.openRow('Order Lines', await lineNo(N.desk)); const st = {}; for (const f of ['Product', 'Unit', 'Quantity', 'Unit Price']) st[f] = await ems.state(f, {ws: 'Order Lines'});
  c.ok('Product closed', st.Product.readonly, JSON.stringify(st.Product)); c.ok('Unit closed', st.Unit.readonly, JSON.stringify(st.Unit)); c.ok('Quantity open', !st.Quantity.readonly, JSON.stringify(st.Quantity)); c.ok('Unit Price open', !st['Unit Price'].readonly, JSON.stringify(st['Unit Price']));
  await ems.shot('11-line'); await ems.open('Orders', S.order);
});

// ═══ part 2
const B = T.from('E2E-SALES-01'), N = B.names, ref = T.name('change'); const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, zero = x => num(x) === 0;
const born = async (ws, id, table) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !r.length; await sleep(1500)) r = await api.related(ws, id, table, []); return r[0]?._rowid; };
const lineNo = async p => { let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 30000 && i < 0; await sleep(1000)) i = (await ems.rows('Order Lines')).findIndex(r => r.Product === p); return i + 1; };
const setQty = async (c, p, q) => { await ems.open('Orders', S.order); await ems.editRow('Order Lines', await lineNo(p), {'Quantity': q}); c.saved(`${p} to ${q}`, await ems.save()); };
const ops = id => api.related('Transfers', id, 'Operations', ['Product', 'Demand', 'Quantity', 'Status', 'Deadline']); const detail = id => api.related('Transfers', id, 'Detailed Operations', ['Product', 'Quantity']);
const of = (rows, p) => rows.filter(r => String(r.Product).includes(p)); const chairRes = async () => num((await api.get('Stock', B.chairStock, ['Reserved'])).Reserved);
await T.step(4, async c => {
  S.chairHand = S.chairHand ?? num((await api.get('Products', B.chair, ['On Hand']))['On Hand']); S.chairRes2 = S.chairRes2 ?? await chairRes(); c.saw(`chair before: On Hand ${S.chairHand}, Reserved ${S.chairRes2}`);
  await setQty(c, N.chair, 0); await c.lines('Orders', S.order, 'Order Lines', [{'Product': N.desk, 'Quantity': 3}, {'Product': N.chair, 'Quantity': 0}], {secs: 30});
  await c.lines('Transfers', S.del, 'Operations', [{'Product': N.desk, 'Demand': 3, 'Quantity': 3, 'Status': 'Ready'}, {'Product': N.chair, 'Status': 'Cancelled'}], {secs: 300});
  c.eq('chair lines under Detailed Operations', of(await detail(S.del), N.chair).length, 0); let res; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { res = await chairRes(); if (res === S.chairRes2 - 2) break; } c.eq('Reserved of the chair', res, S.chairRes2 - 2);
}, {limit: 720});
await T.step(5, async c => {
  const due = T.day(14) + ' 10:00';
  await ems.open('Orders', S.order); const card = (await ems.item('Delivery Address')).loc.locator('.recordCoverCard').first(); if (await card.count()) { await card.hover(); await card.locator('.operateButton .icon-close').click(); await sleep(800); }
  await ems.fill({'Delivery Address': N.buyer, 'Delivery Date': due}); c.saved('address and date', await ems.save());
  await c.until('Transfers', S.del, {'Contact': new RegExp(N.buyer + '$'), 'Deadline': new RegExp('^' + T.day(14) + ' 10:00')}, 90);
  let o; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { o = [await api.get('Stock Moves', of(await ops(S.del), N.desk)[0]._rowid, ['Deadline'])]; if (String(o[0]?.Deadline).startsWith(T.day(14) + ' 10:00')) break; }
  c.eq('deadline of the desk operation', o[0]?.Deadline, new RegExp('^' + T.day(14) + ' 10:00'));
}, {limit: 720});
await T.step(6, async c => {
  await ems.open('Transfers', S.del); await ems.tab('Operations'); let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 40000 && i < 0; await sleep(1000)) i = (await ems.rows('Detailed Operations').catch(() => [])).findIndex(x => Object.values(x).some(v => v.includes(N.desk)));
  c.ok('the desk line stands under Detailed Operations', i >= 0, i); const {loc} = await ems.item('Detailed Operations'), q = L.fieldOf(L.wsMeta('Stock Move Lines'), 'Quantity').controlId;
  if ((await api.get('Transfers', S.del, ['Status'])).Status !== 'Done') {
    await loc.locator(`[class*="control-val-${q}"].row-${i}`).first().click(); const win = page.locator('.workSheetRecordInfo:visible').last(); await win.locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000);
    await ems.fill({'Quantity': 2}, {ws: 'Stock Move Lines'}); c.saved('quantity sent', await ems.save()); await c.lines('Transfers', S.del, 'Operations', [{'Product': N.desk, 'Demand': 3, 'Quantity': 2}, {'Product': N.chair}], {secs: 60});
    await ems.open('Transfers', S.del); c.saved('Validate', await ems.press('Validate')); let b = []; for (const t0 = Date.now(); Date.now() - t0 < 240000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = (await ems.buttons()).map(x => x.name); }
    c.saved('Create Backorder', await ems.press('Create Backorder'));
  }
  await c.until('Transfers', S.del, {'Status': 'Done'}, 300);
  c.eq('chair moved in the done delivery', of(await detail(S.del), N.chair).reduce((a, r) => a + num(r.Quantity), 0), 0); await c.until('Products', B.chair, {'On Hand': S.chairHand}, 30);
  for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S.del2; await sleep(2000)) S.del2 = (await api.related('Orders', S.order, 'Deliveries', [])).find(r => r._rowid !== S.del)?._rowid;
  await c.lines('Transfers', T.need('del2'), 'Operations', [{'Product': N.desk, 'Demand': 1}], {secs: 60});
  await c.lines('Orders', S.order, 'Order Lines', [{'Product': N.desk, 'Quantity Delivered': 2}, {'Product': N.chair, 'Quantity Delivered': 0}], {secs: 90});
}, {limit: 720});

// ═══ part 3
const B = T.from('E2E-SALES-01'), N = B.names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const lineNo = async p => { let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 30000 && i < 0; await sleep(1000)) i = (await ems.rows('Order Lines')).findIndex(r => r.Product === p); return i + 1; };
const names = async () => (await ems.buttons()).map(x => x.name);
const states = async (fields, opts) => { const o = {}; for (const f of fields) o[f] = await ems.state(f, opts); return o; };
await T.step(7, async c => {
  const q = async () => (await api.related('Orders', S.order, 'Order Lines', ['Product', 'Quantity'])).map(r => `${String(r.Product).split(' ').pop()} ${num(r.Quantity)}`).sort().join(', '); const before = await q();
  await ems.open('Orders', S.order); await ems.openRow('Order Lines', await lineNo(N.desk)); await ems.fill({'Quantity': 1}, {ws: 'Order Lines'}); await sleep(1500);
  c.eq('message in the line window', (await ems.state('Quantity', {ws: 'Order Lines'})).error, /cannot be decreased below the amount already delivered/i); await ems.closeRow(); await sleep(800);
  const r = await ems.save(); c.ok('the save is refused', !r.ok, JSON.stringify(r.messages)); await ems.discard(); c.eq('lines unchanged', await q(), before);
});
await T.step(8, async c => {
  await ems.open('Orders', S.order); await ems.editRow('Order Lines', await lineNo(N.chair), {'Quantity': 1}); c.saved('chair 1', await ems.save());
  await sleep(10000);
  await c.lines('Transfers', T.need('del2'), 'Operations', [{'Product': N.desk, 'Demand': 1, 'Quantity': 1, 'Status': 'Ready'}, {'Product': N.chair, 'Demand': 1, 'Quantity': 1, 'Status': 'Ready'}], {secs: 300});
  c.eq('deliveries of the order', (await api.related('Orders', S.order, 'Deliveries', [])).length, 2);
}, {limit: 720});
await T.step(9, async c => {
  await ems.open('Orders', S.order); c.saved('lock', await ems.edit('Orders', S.order, {'Locked': 'on'})); await c.until('Orders', S.order, {'Locked': /1|true|on/i}, 30);
  await ems.open('Orders', S.order); const s = await states(['Invoice Address', 'Delivery Address', 'Delivery Date']); for (const f in s) c.ok(`locked: ${f} closed`, s[f].readonly, JSON.stringify(s[f]).slice(0, 80));
  const b = await names(); c.ok('locked: no Cancel, no Apply Discount', !b.includes('Cancel') && !b.includes('Apply Discount'), b.join(', ')); c.ok('locked: Create Invoice offered', b.includes('Create Invoice'), b.join(', '));
  await ems.openRow('Order Lines', await lineNo(N.desk)); const l = await states(['Quantity', 'Unit Price'], {ws: 'Order Lines'}); for (const f in l) c.ok(`locked: line ${f} closed`, l[f].readonly, JSON.stringify(l[f]).slice(0, 80)); await ems.closeRow();
  await ems.shot('11-locked');
  await ems.open('Orders', S.order); c.saved('unlock', await ems.edit('Orders', S.order, {'Locked': 'off'})); await ems.open('Orders', S.order);
  const u = await states(['Invoice Address', 'Delivery Address', 'Delivery Date']); for (const f in u) c.ok(`unlocked: ${f} open`, !u[f].readonly, JSON.stringify(u[f]).slice(0, 80));
  const b2 = await names(); c.ok('unlocked: Cancel and Apply Discount offered', b2.includes('Cancel') && b2.includes('Apply Discount'), b2.join(', '));
}, {limit: 720});
await T.step(10, async c => {
  if (!S.inv) { await ems.open('Orders', S.order); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S.inv; await sleep(2000)) S.inv = (await api.related('Orders', S.order, 'Invoices', []))[0]?._rowid; }
  await c.until('Invoices', T.need('inv'), {'Status': 'Draft', 'Untaxed Amount': 1500, 'Tax': 150, 'Total': 1650}, 90);
  await ems.open('Orders', S.order); await ems.openRow('Order Lines', await lineNo(N.desk)); const l = await states(['Unit Price', 'Taxes', 'Quantity'], {ws: 'Order Lines'});
  c.ok('invoiced line: Unit Price closed', l['Unit Price'].readonly, JSON.stringify(l['Unit Price']).slice(0, 80)); c.ok('invoiced line: Taxes closed', l.Taxes.readonly, JSON.stringify(l.Taxes).slice(0, 80)); await ems.closeRow();
}, {limit: 720});
await T.step(11, async c => {
  await ems.open('Orders', S.order); await ems.editRow('Order Lines', await lineNo(N.desk), {'Quantity': 5}); c.saved('desk 5', await ems.save());
  await c.until('Orders', S.order, {'Invoice Status': 'To Invoice'}, 90);
  await c.lines('Transfers', S.del2, 'Operations', [{'Product': N.desk, 'Demand': 3}, {'Product': N.chair, 'Demand': 1}], {secs: 90});
  if (!S.inv2) { await ems.open('Orders', S.order); c.saved('Create Invoice again', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S.inv2; await sleep(2000)) S.inv2 = (await api.related('Orders', S.order, 'Invoices', [])).find(r => r._rowid !== S.inv)?._rowid; }
  await c.until('Invoices', T.need('inv2'), {'Status': 'Draft', 'Untaxed Amount': 1000, 'Tax': 100, 'Total': 1100}, 90);
}, {limit: 720});
