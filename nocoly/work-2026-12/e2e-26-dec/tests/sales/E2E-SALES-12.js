// ═══ part 1
const B = T.from('E2E-SALES-01'), N = B.names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const names = async () => (await ems.buttons()).map(x => x.name);
const born = async (ws, id, table, had = []) => { for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(2000)) { const x = (await api.related(ws, id, table, [])).find(r => !had.includes(r._rowid)); if (x) return x._rowid; } };
const newOrder = async (c, key, qty) => { if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name(key)}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': qty}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } await c.until('Orders', S[key], {'Total': qty * 550}, 60); };
const press = async (c, ws, id, name, opt) => { await ems.open(ws, id); const p = await ems.press(name, opt); c.saved(name, p); return p; };
const reserved = async () => num((await api.get('Stock', B.deskStock, ['Reserved'])).Reserved);
const invoice = async (c, order, had = []) => { await press(c, 'Orders', order, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); return born('Orders', order, 'Invoices', had); };
const closed = async f => { const {loc} = await ems.item(f); await loc.scrollIntoViewIfNeeded().catch(() => {}); return !(await loc.locator('.hap-select:not(.hap-select-disabled)').count()) && (await ems.state(f)).readonly; };   // a relation drawn as a dropdown with its card under it reads "readonly" from ems.state even when it is open
await T.step(1, async c => {
  await newOrder(c, 'q', 1); await ems.open('Orders', S.q); const p = await ems.press('Cancel'); c.saved('Cancel', p); c.ok('Cancel asks first', /cancel/i.test(p.window || ''), String(p.window || 'no window').slice(0, 200)); await c.until('Orders', S.q, {'Status': 'Cancelled'}, 60);
  await ems.open('Orders', S.q); for (const f of ['Customer', 'Expiration', 'Quotation/Order Date']) c.eq(`cancelled: ${f} closed`, await closed(f), true);
  c.saw('the flow expected Salesperson closed too, but Odoo keeps it open on a cancelled order (sale_order_views.xml: user_id has no readonly)');
  await ems.openRow('Order Lines', 1); const l = await ems.state('Quantity', {ws: 'Order Lines'}); c.ok('cancelled: line closed', l.readonly, JSON.stringify(l).slice(0, 80)); await ems.closeRow();
  await ems.open('Orders', S.q); const b = await names(); c.ok('no Confirm, Send, Create Invoice; Set to Quotation offered', !b.includes('Confirm') && !b.includes('Send') && !b.includes('Create Invoice') && b.includes('Set to Quotation'), b.join(', '));
  await press(c, 'Orders', S.q, 'Set to Quotation'); await c.until('Orders', S.q, {'Status': 'Quotation'}, 60); await ems.open('Orders', S.q); c.eq('set back: Customer open', await closed('Customer'), false); c.eq('set back: Expiration open', (await ems.state('Expiration')).readonly, false);
}, {limit: 240});
await T.step(2, async c => {
  S.res0 = S.res0 ?? await reserved(); await newOrder(c, 'o', 5); if ((await api.get('Orders', S.o, ['Status'])).Status !== 'Sales Order') await press(c, 'Orders', S.o, 'Confirm'); await c.until('Orders', S.o, {'Status': 'Sales Order'}, 90);
  S.d1 = S.d1 || await born('Orders', S.o, 'Deliveries'); await c.until('Transfers', T.need('d1'), {'Status': 'Ready'}, 90); S.i1 = S.i1 || await invoice(c, S.o); await c.until('Invoices', T.need('i1'), {'Status': 'Draft', 'Total': 2750}, 90);
  await ems.open('Orders', S.o); const p = await ems.press('Cancel'); c.saved('Cancel', p); c.has('the question', p.window || 'no window', 'Draft invoices and open deliveries are cancelled too.');
  await c.until('Orders', S.o, {'Status': 'Cancelled', 'Delivery Status': 'Cancelled', 'Invoice Status': 'Nothing to Invoice'}, 90); await c.until('Transfers', S.d1, {'Status': 'Cancelled'}, 90); await c.until('Invoices', S.i1, {'Status': 'Cancelled'}, 90);
  let r; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { r = await reserved(); if (r === S.res0) break; } c.eq('Reserved of the desk as before', r, S.res0);
}, {limit: 300});
await T.step(3, async c => {
  await press(c, 'Orders', S.o, 'Set to Quotation'); await c.until('Orders', S.o, {'Status': 'Quotation'}, 60); await sleep(6000); await press(c, 'Orders', S.o, 'Confirm'); await c.until('Orders', S.o, {'Status': 'Sales Order'}, 90);
  S.d2 = S.d2 || await born('Orders', S.o, 'Deliveries', [S.d1]); await c.until('Transfers', T.need('d2'), {'Status': 'Ready'}, 90); await c.lines('Transfers', S.d2, 'Operations', [{'Product': N.desk, 'Demand': 5}], {secs: 60}); await c.until('Transfers', S.d1, {'Status': 'Cancelled'}, 10);
  S.i2 = S.i2 || await invoice(c, S.o, [S.i1]); await c.until('Invoices', T.need('i2'), {'Status': 'Draft', 'Untaxed Amount': 2500, 'Tax': 250, 'Total': 2750}, 90);
}, {limit: 300});
await T.step(4, async c => {
  await press(c, 'Invoices', S.i2, 'Confirm'); await c.until('Invoices', S.i2, {'Status': 'Posted'}, 90);
  await ems.open('Transfers', S.d2); await ems.tab('Operations'); let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 40000 && i < 0; await sleep(1000)) i = (await ems.rows('Detailed Operations').catch(() => [])).findIndex(x => Object.values(x).some(v => v.includes(N.desk)));
  const {loc} = await ems.item('Detailed Operations'), q = L.fieldOf(L.wsMeta('Stock Move Lines'), 'Quantity').controlId; await loc.locator(`[class*="control-val-${q}"].row-${i}`).first().click(); await page.locator('.workSheetRecordInfo:visible').last().locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000);
  await ems.fill({'Quantity': 2}, {ws: 'Stock Move Lines'}); c.saved('quantity sent', await ems.save()); await c.lines('Transfers', S.d2, 'Operations', [{'Product': N.desk, 'Demand': 5, 'Quantity': 2}], {secs: 60});
  await press(c, 'Transfers', S.d2, 'Validate'); let b = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); }
  c.saved('Create Backorder', await ems.press('Create Backorder')); await c.until('Transfers', S.d2, {'Status': 'Done'}, 90); S.d3 = S.d3 || await born('Orders', S.o, 'Deliveries', [S.d1, S.d2]); await c.until('Transfers', T.need('d3'), {'Status': /Ready|Waiting/}, 60);
  await press(c, 'Orders', S.o, 'Cancel'); await c.until('Orders', S.o, {'Status': 'Cancelled'}, 90); await c.until('Transfers', S.d3, {'Status': 'Cancelled'}, 90);
  await sleep(8000); await c.until('Transfers', S.d2, {'Status': 'Done'}, 10); await c.until('Invoices', S.i2, {'Status': 'Posted', 'Total': 2750}, 10);
}, {limit: 300});

// ═══ part 2
const B = T.from('E2E-SALES-01'), N = B.names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const names = async () => (await ems.buttons()).map(x => x.name);
const born = async (ws, id, table, had = []) => { for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(2000)) { const x = (await api.related(ws, id, table, [])).find(r => !had.includes(r._rowid)); if (x) return x._rowid; } };
const newOrder = async (c, key, qty) => { if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name(key)}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': qty}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } await c.until('Orders', S[key], {'Total': qty * 550}, 60); };
const press = async (c, ws, id, name, opt) => { await ems.open(ws, id); const p = await ems.press(name, opt); c.saved(name, p); return p; };
const reserved = async () => num((await api.get('Stock', B.deskStock, ['Reserved'])).Reserved);
const invoice = async (c, order, had = []) => { await press(c, 'Orders', order, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); return born('Orders', order, 'Invoices', had); };
const closed = async f => { const {loc} = await ems.item(f); await loc.scrollIntoViewIfNeeded().catch(() => {}); return !(await loc.locator('.hap-select:not(.hap-select-disabled)').count()) && (await ems.state(f)).readonly; };   // a relation drawn as a dropdown with its card under it reads "readonly" from ems.state even when it is open
const today = T.day(0);
const creditNote = async (c, key, inv, reason) => { if (!S[key]) { await press(c, 'Invoices', inv, 'Credit Note', {fill: {'Reason displayed on Credit Note': reason, 'Reversal date': today}}); S[key] = await born('Invoices', inv, 'Credit Notes'); } await c.until('Invoices', T.need(key), {'Type': 'Customer Credit Note', 'Status': /Draft|Posted/}, 90); };
const pay = async (c, inv) => { await press(c, 'Invoices', inv, 'Pay', {fill: {'Payment Method': 'Manual Payment (Bank)', 'Payment Date': today}}); await c.until('Invoices', inv, {'Payment Status': 'Paid', 'Amount Due': 0}, 120); };
await T.step(5, async c => {
  await creditNote(c, 'cn1', S.i2, 'order cancelled, 2 kept');
  if ((await api.get('Invoices', S.cn1, ['Status'])).Status === 'Draft') { await sleep(6000); await ems.open('Invoices', S.cn1); await ems.editRow('Lines', 1, {'Quantity': 3}); c.saved('quantity 3', await ems.save()); await c.until('Invoices', S.cn1, {'Total': 1650}, 60); await press(c, 'Invoices', S.cn1, 'Confirm'); }
  await c.until('Invoices', S.cn1, {'Status': 'Posted', 'Untaxed Amount': 1500, 'Tax': 150, 'Total': 1650, 'Reversal of': /INV/}, 90);
  await c.until('Invoices', S.i2, {'Amount Due': 1100}, 90);
}, {limit: 300});
await T.step(6, async c => {
  await newOrder(c, 'dp', 1); if ((await api.get('Orders', S.dp, ['Status'])).Status === 'Quotation') await press(c, 'Orders', S.dp, 'Confirm'); await c.until('Orders', S.dp, {'Status': /Sales Order|Cancelled/}, 90);
  if (!S.dpi) { await press(c, 'Orders', S.dp, 'Down Payment', {fill: {'Down Payment Type': 'Percentage', 'Down Payment Value': 30}}); S.dpi = await born('Orders', S.dp, 'Invoices'); }
  await c.until('Invoices', T.need('dpi'), {'Untaxed Amount': 150, 'Tax': 15, 'Total': 165}, 90);
  if ((await api.get('Invoices', S.dpi, ['Status'])).Status === 'Draft') { await press(c, 'Invoices', S.dpi, 'Confirm'); await c.until('Invoices', S.dpi, {'Status': 'Posted'}, 90); }
  if ((await api.get('Invoices', S.dpi, ['Payment Status']))['Payment Status'] !== 'Paid') await pay(c, S.dpi);
  S.dpd = S.dpd || await born('Orders', S.dp, 'Deliveries'); await c.until('Transfers', T.need('dpd'), {'Status': /./}, 30);
  if ((await api.get('Orders', S.dp, ['Status'])).Status !== 'Cancelled') await press(c, 'Orders', S.dp, 'Cancel');
  await c.until('Orders', S.dp, {'Status': 'Cancelled'}, 90); await c.until('Transfers', S.dpd, {'Status': 'Cancelled'}, 90); await sleep(8000); await c.until('Invoices', S.dpi, {'Status': 'Posted', 'Payment Status': 'Paid', 'Total': 165}, 10);
}, {limit: 300});
await T.step(7, async c => {
  await creditNote(c, 'cn2', T.need('dpi'), 'deposit returned');
  if ((await api.get('Invoices', S.cn2, ['Status'])).Status === 'Draft') { await sleep(6000); await press(c, 'Invoices', S.cn2, 'Confirm'); }
  await c.until('Invoices', S.cn2, {'Status': 'Posted', 'Total': 165}, 90);
  if ((await api.get('Invoices', S.cn2, ['Payment Status']))['Payment Status'] !== 'Paid') { c.eq('open until it is paid: Amount Due', (await api.get('Invoices', S.cn2, ['Amount Due']))['Amount Due'], 165); await pay(c, S.cn2); }
  const p = await born('Invoices', S.cn2, 'Payments'); await c.until('Payments', p, {'Payment Type': 'Send', 'Amount': 165}, 60);
  await c.lines('Invoices', S.cn2, 'Items', [{'Account': /^440400/, 'Debit': 150}], {exact: false, secs: 30});
}, {limit: 300});
await T.step(8, async c => {
  await newOrder(c, 'lk', 1); if ((await api.get('Orders', S.lk, ['Status'])).Status === 'Quotation') await press(c, 'Orders', S.lk, 'Confirm'); await c.until('Orders', S.lk, {'Status': 'Sales Order'}, 90);
  await ems.open('Orders', S.lk); c.saved('lock', await ems.edit('Orders', S.lk, {'Locked': 'on'})); await ems.open('Orders', S.lk); let b = await names(); c.ok('locked: no Cancel', !b.includes('Cancel'), b.join(', '));
  c.saved('unlock', await ems.edit('Orders', S.lk, {'Locked': 'off'})); await ems.open('Orders', S.lk); b = await names(); c.ok('unlocked: Cancel offered', b.includes('Cancel'), b.join(', '));
  await press(c, 'Orders', S.lk, 'Cancel'); await c.until('Orders', S.lk, {'Status': 'Cancelled'}, 90);
}, {limit: 300});

// ═══ part 3
const B = T.from('E2E-SALES-01'), N = B.names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const names = async () => (await ems.buttons()).map(x => x.name);
const born = async (ws, id, table, had = []) => { for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(2000)) { const x = (await api.related(ws, id, table, [])).find(r => !had.includes(r._rowid)); if (x) return x._rowid; } };
const newOrder = async (c, key, qty) => { if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name(key)}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': qty}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } await c.until('Orders', S[key], {'Total': qty * 550}, 60); };
const press = async (c, ws, id, name, opt) => { await ems.open(ws, id); const p = await ems.press(name, opt); c.saved(name, p); return p; };
const reserved = async () => num((await api.get('Stock', B.deskStock, ['Reserved'])).Reserved);
const invoice = async (c, order, had = []) => { await press(c, 'Orders', order, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); return born('Orders', order, 'Invoices', had); };
const closed = async f => { const {loc} = await ems.item(f); await loc.scrollIntoViewIfNeeded().catch(() => {}); return !(await loc.locator('.hap-select:not(.hap-select-disabled)').count()) && (await ems.state(f)).readonly; };   // a relation drawn as a dropdown with its card under it reads "readonly" from ems.state even when it is open
const ref = T.name('bulk'); const sold = async () => num((await api.get('Products', B.desk, ['Sold']))['Sold']);
const WIN = '.hap-modal:visible, .mdModal:visible';
// tick the two rows in the list and press a button above them (itself or in one of its menus), answer its question
const above = async (c, name) => { const p = ems.page, ids = [S.b1, S.b2]; await ems.list('Orders', 'Quotations & Orders'); await ems.listRows(ref);
  for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); }
  let n = 0; for (let k = 0; k < 12 && n !== 2; k++) { await sleep(500); n = Number((await p.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } c.eq(`rows ticked for ${name}`, n, 2);
  const bar = p.locator('.customButtonsCon:visible').last(); await bar.waitFor({timeout: 15000}); let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count())) for (const g of ['Other Ways to Send', 'Undo or Stop', 'More']) { const m = bar.getByText(g, {exact: true}).first(); if (!(await m.count())) continue; await m.click(); await sleep(900); const i = p.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await i.count()) { b = i; break; } await p.keyboard.press('Escape'); await sleep(400); }
  await b.click(); await sleep(1500); const w = p.locator(WIN).last(); if (await w.count()) { c.saw(`${name} asks: ` + (await w.innerText()).replace(/\s+/g, ' ').slice(0, 160)); await w.locator('button').filter({hasNotText: /^\s*(Cancel|Back)\s*$/}).filter({hasText: /\S/}).last().click(); }
  await sleep(2500); };
await T.step(9, async c => {
  for (const k of ['b1', 'b2']) if (S[k] && (await api.get('Orders', S[k], ['Status'])).Status === 'Cancelled') { S[k] = null; }
  { let a = await sold(), same = 0; for (let i = 0; i < 14 && same < 3; i++) { await sleep(12000); const b = await sold(); same = a === b ? same + 1 : 0; a = b; } S.sold0 = a; }      // cancels of the earlier steps may still be taken off Sold
  for (const k of ['b1', 'b2']) if (!S[k]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': ref}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; }
  for (const k of ['b1', 'b2']) await c.until('Orders', S[k], {'Total': 550}, 60);
  if ((await api.get('Orders', S.b1, ['Status'])).Status === 'Quotation') await above(c, 'Mark as Sent'); for (const k of ['b1', 'b2']) await c.until('Orders', S[k], {'Status': /Quotation Sent|Sales Order/}, 90);
  if ((await api.get('Orders', S.b1, ['Status'])).Status !== 'Sales Order') await above(c, 'Confirm'); for (const k of ['b1', 'b2']) await c.until('Orders', S[k], {'Status': 'Sales Order'}, 90);
  const d = []; for (const k of ['b1', 'b2']) { d.push(await born('Orders', S[k], 'Deliveries')); c.eq(`deliveries of ${k}`, (await api.related('Orders', S[k], 'Deliveries', [])).length, 1); } c.ok('each has its own delivery', d[0] && d[1] && d[0] !== d[1], d.join(' '));
  let v; for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(2000)) { v = await sold(); if (v === S.sold0 + 2) break; } c.eq('Sold of the desk 2 higher', v, S.sold0 + 2);
}, {limit: 420});
await T.step(10, async c => {
  for (const k of ['b1', 'b2']) { if ((await api.get('Orders', S[k], ['Status'])).Status !== 'Cancelled') await press(c, 'Orders', S[k], 'Cancel'); await c.until('Orders', S[k], {'Status': 'Cancelled'}, 90); for (const d of await api.related('Orders', S[k], 'Deliveries', [])) await c.until('Transfers', d._rowid, {'Status': 'Cancelled'}, 90); await sleep(6000); }
  let v; for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(2000)) { v = await sold(); if (v === S.sold0) break; } c.eq('Sold of the desk back', v, S.sold0);
}, {limit: 300});
