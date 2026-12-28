// ═══ part 1
S.names = S.names || {buyer: T.name('Broken Line'), item: T.name('broken item')}; const N = S.names;
const O = 'Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => (await api.related(ws, id, table, [])))) || [])[0]?._rowid;
const quotes = async () => Promise.all((await api.find(O, '', ['Number'], {where: {'Customer': T.need('buyer')}})).map(x => api.get(O, x._rowid, ['Customer Reference', 'Status', 'Total', 'Number']).then(y => ({...y, _rowid: x._rowid}))));
const lines = async () => (await api.find('Order Lines', '', ['Quantity'], {where: {'Product': T.need('itemV')}})).length;
// press a button (and OK of its window) and break the page off within a second after the request has left
const hit = async (e, name, then, fill) => { const p = e.page, heads = p.locator('.recordHeader .recordCustomButton'); const at = await poll(async () => String(await e.placeOf(heads, name)), v => Number(v) >= 0, 20); if (!(Number(at) >= 0)) throw new Error('no button ' + name);
  const meta = ((e.cur && e.cur.btns) || []).find(x => x.name === name) || {}; let t = 0; const req = p.waitForRequest(/\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, {timeout: 40000}).then(r => { t = Date.now(); return r; }).catch(() => null);
  await heads.nth(Number(at)).click(); const top = p.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible'); let win = '';
  for (const t0 = Date.now(); !t && Date.now() - t0 < 12000; await sleep(150)) if (await top.count()) { if (fill || meta.clickType === 3) { await top.last().locator('.customFormItem').first().waitFor({timeout: 20000}); await e.idle(800, 8000); } else await sleep(500); if (t) break; if (fill) await e.fill(fill); win = (await top.last().innerText()).replace(/\s+/g, ' ').slice(0, 250); await e.okOf(top.last(), meta).click(); break; }
  const r = await req; if (!r) throw new Error(name + ': no request left the page' + (win ? '; window: ' + win : ''));
  const res = p.waitForResponse(x => x.request() === r, {timeout: 300}).then(() => 'answered').catch(() => 'not yet answered'); const a = await res; await then(p); return `${name}: page broken off ${Date.now() - t} ms after the request left (${a})${win ? '; window: ' + win.slice(0, 120) : ''}`; };
await T.step(1, async c => {
  if (!S.buyer) { const r = await ems.create('Contacts', {'Name': N.buyer, 'Country': 'Malaysia'}, 'Contacts'); c.saved('customer', r); S.buyer = r.rowId; }
  if (!S.item) { const r = await ems.create('Products', {'Name': N.item, 'Sales Price': 50, 'Sales Taxes': '10% G', 'Track Inventory': 'on'}, 'Products'); c.saved('product', r); S.item = r.rowId; }
  await c.rec('Products', T.need('item'), {'Product Type': 'Goods', 'Track Inventory': 'on', 'Sales Price': 50, 'Sales Taxes': '10% G'}); const v = await c.lines('Products', S.item, 'Variants', [{'Product': N.item}], {secs: 60}); if (v[0]) S.itemV = v[0]._rowid;
  if (!S.q) { const r = await ems.create('Stock', {'Product': N.item, 'Location': 'WH/Stock', 'Counted': 10}, 'Stock'); c.saved('stock line', r); S.q = r.rowId; }
  if (zero((await api.get('Stock', S.q, ['On Hand']))['On Hand'])) { await ems.open('Stock', S.q); c.saved('Apply', await ems.press('Apply')); }
  await c.until('Stock', S.q, {'On Hand': 10}, 90); await c.until('Products', S.item, {'On Hand': 10}, 90);
}, {limit: 300});
const newClick = async () => { await ems.list(O, 'Quotations & Orders'); const b = ems.page.locator('.addRecord, .addRecordBtn, .addNewRecord, [class*=addRecord]').first(); await b.waitFor({timeout: 30000}); await b.click(); await ems.page.waitForSelector('.workSheetNewRecord', {timeout: 15000}); await ems.drawn('.workSheetNewRecord:visible'); await ems.idle(900, 8000); await sleep(1500); };
await T.step(2, async c => {
  await ems.startNew(O, 'Quotations & Orders'); await ems.fill({'Customer': N.buyer}); await ems.addRow('Order Lines', {'Product': N.item, 'Quantity': 2}); await sleep(2000);
  await ems.page.reload({waitUntil: 'domcontentloaded'}); await ems.idle(1500, 30000); await sleep(8000);
  c.eq('quotations of the customer after the reload', (await quotes()).length, 0); c.eq('order lines of the product', await lines(), 0);
  await newClick(); const w = ems.page.locator('.workSheetNewRecord:visible').last(), bar = (await w.locator('.editingBar').allInnerTexts()).join(' ').replace(/\s+/g, ' ').trim(), text = (await w.innerText()).replace(/\s+/g, ' ');
  const has = {customer: text.includes(N.buyer), line: text.includes(N.item)}; c.saw(`New again after the reload: bar "${bar}", customer in the form ${has.customer}, line in the form ${has.line}`); S.offered = {bar, ...has};
  if (/Restored|Recover|interrupted|unsaved|draft/i.test(bar)) c.ok('the offered form shows customer and line', has.customer && has.line, JSON.stringify(has));
  await ems.shot('30-2-offered'); await ems.cancelNew();
}, {limit: 300});
await T.step(3, async c => {
  S.ref = S.ref || T.name('once');
  if (!(await quotes()).length) { await ems.startNew(O, 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': S.ref}); await ems.addRow('Order Lines', {'Product': N.item, 'Quantity': 2}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
  await c.until(O, T.need('order'), {'Status': 'Quotation', 'Untaxed Amount': 100, 'Tax': 10, 'Total': 110}, 60);
  const sent0 = ems.sent || 0, seen = [];
  for (const k of ['goBack', 'goForward', 'goBack']) { await ems.page[k]({timeout: 20000}).catch(e => seen.push(k + ' ' + e.message.slice(0, 60))); await ems.idle(1000, 15000); await sleep(2500); const f = await ems.page.locator('.workSheetNewRecord:visible').count(); seen.push(`${k}: ${ems.page.url().replace(/^https?:\/\/[^/]+/, '').split('/').slice(1, 2)} new form open ${f}`); }
  await sleep(6000); c.saw(seen.join(' | ') + `; writes sent by Back/Forward: ${(ems.sent || 0) - sent0}`);
  const q = (await quotes()).filter(x => x['Customer Reference'] === S.ref); c.eq('quotations with this reference', q.length, 1); c.eq('quotations of the customer', (await quotes()).length, 1); c.eq('order lines', await lines(), 1); S.no = q[0] && q[0].Number;
}, {limit: 300});
await T.step(4, async c => {
  if ((await api.get(O, T.need('order'), ['Status'])).Status === 'Quotation') { await ems.open(O, S.order); c.saw(await hit(ems, 'Confirm', p => p.reload({waitUntil: 'domcontentloaded'}))); }
  await c.until(O, S.order, {'Status': 'Sales Order'}, 120); S.delivery = await born(O, S.order, 'Deliveries'); await c.until('Transfers', T.need('delivery'), {'Status': 'Ready'}, 120);
  await sleep(8000); c.eq('deliveries', (await api.related(O, S.order, 'Deliveries', [])).length, 1); await c.lines('Transfers', S.delivery, 'Operations', [{'Demand': 2}], {secs: 30});
  await ems.open(O, S.order); await c.form({'Status': 'Sales Order'});
}, {limit: 300});

// ═══ part 2
const O = 'Orders', TR = 'Transfers', INV = 'Invoices', N = S.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const hit = async (e, name, then, fill) => { const p = e.page, heads = p.locator('.recordHeader .recordCustomButton'); const at = await poll(async () => String(await e.placeOf(heads, name)), v => Number(v) >= 0, 20); if (!(Number(at) >= 0)) throw new Error('no button ' + name);
  const meta = ((e.cur && e.cur.btns) || []).find(x => x.name === name) || {}; let t = 0; const req = p.waitForRequest(/\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, {timeout: 40000}).then(r => { t = Date.now(); return r; }).catch(() => null);
  await heads.nth(Number(at)).click(); const top = p.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible'); let win = '';
  for (const t0 = Date.now(); !t && Date.now() - t0 < 12000; await sleep(150)) if (await top.count()) { if (fill || meta.clickType === 3) { await top.last().locator('.customFormItem').first().waitFor({timeout: 20000}); await e.idle(1500, 9000); } else await sleep(500); if (t) break; if (fill && Object.keys(fill).length) await e.fill(fill); win = (await top.last().innerText()).replace(/\s+/g, ' ').slice(0, 250); await e.okOf(top.last(), meta).click(); break; }
  const r = await req; if (!r) throw new Error(name + ': no request left the page' + (win ? '; window: ' + win : ''));
  await sleep(150); const gap = Date.now() - t; await then(p); return `${name}: page broken off ${gap} ms after the request left${win ? '; window: ' + win.slice(0, 160) : ''}`; };
const away = async (c, ws, id, name, fill, view) => { const two = await ems.twin(); try { await two.open(ws, id, view); c.saw(await hit(two, name, p => p.close(), fill)); } finally { await two.page.close().catch(() => {}); } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
await T.step(5, async c => {
  if ((await status(TR, T.need('delivery'))) === 'Ready') await away(c, TR, S.delivery, 'Validate');
  const done = await poll(async () => (await status(TR, S.delivery)) === 'Done', v => v, 120);
  if (!done) { c.eq('nothing moved while Ready: On Hand', num((await api.get('Stock', S.q, ['On Hand']))['On Hand']), 10); c.saw('still Ready after two minutes: pressed again'); await ems.open(TR, S.delivery); c.saved('Validate again', await ems.press('Validate')); }
  await c.until(TR, S.delivery, {'Status': 'Done'}, 90); await c.until('Stock', S.q, {'On Hand': 8, 'Reserved': zero}, 90); await c.until(O, T.need('order'), {'Delivery Status': 'Fully Delivered'}, 90);
  await c.lines(TR, S.delivery, 'Operations', [{'Demand': 2, 'Quantity': 2, 'Status': 'Done'}], {secs: 30}); c.eq('deliveries', (await api.related(O, S.order, 'Deliveries', [])).length, 1); c.eq('backorders', (await api.related(TR, S.delivery, 'Backorders', [])).length, 0);
  await ems.open(TR, S.delivery); await c.form({'Status': 'Done'});
}, {limit: 420});
await T.step(6, async c => {
  if (!(await api.related(O, T.need('order'), 'Invoices', [])).length) await away(c, O, S.order, 'Create Invoice', {'One Invoice For': 'Each order'});
  const l = await poll(() => api.related(O, S.order, 'Invoices', []), v => v.length > 0, 120) || []; await sleep(15000); const all = await api.related(O, S.order, 'Invoices', []); c.eq('invoices of the order', all.length, 1); S.invoice = all[0] && all[0]._rowid;
  await c.until(INV, T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 100, 'Tax': 10, 'Total': 110}, 90); await c.lines(INV, S.invoice, 'Lines', [{'Quantity': 2}], {secs: 60});
  const ol = await api.related(O, S.order, 'Order Lines', ['Quantity Invoiced']); c.eq('invoiced on the order line', num(ol[0] && ol[0]['Quantity Invoiced']), 2);
  await ems.open(O, S.order); c.saw('invoice status of the order: ' + (await api.get(O, S.order, ['Invoice Status']))['Invoice Status']);
}, {limit: 420});
await T.step(7, async c => {
  if ((await status(INV, T.need('invoice'))) === 'Draft') { await ems.open(INV, S.invoice, 'Invoices'); c.saw(await hit(ems, 'Confirm', p => p.reload({waitUntil: 'domcontentloaded'}))); }
  const r = await c.until(INV, S.invoice, {'Status': 'Posted', 'Number': /^INV/}, 120); S.invNo = r.Number;
  await c.lines(INV, S.invoice, 'Items', [{'Account': /^220100/, 'Debit': 110, 'Credit': zero}, {'Account': /^510000/, 'Debit': zero, 'Credit': 100}, {'Account': /^470200/, 'Debit': zero, 'Credit': 10}], {secs: 90});
}, {limit: 420});
await T.step(8, async c => {
  const pays = async () => api.related(INV, T.need('invoice'), 'Payments', []);
  if (!(await pays()).length) { await sleep(6000); await away(c, INV, S.invoice, 'Pay', {}, 'Invoices'); }
  const got = await poll(async () => (await api.get(INV, S.invoice, ['Payment Status']))['Payment Status'] === 'Paid', v => v, 120);
  if (!got) { const n = (await pays()).length; c.saw(`not Paid after two minutes, ${n} payment(s)`); c.eq('no payment: still due', num((await api.get(INV, S.invoice, ['Amount Due']))['Amount Due']), 110); if (!n) { await ems.open(INV, S.invoice, 'Invoices'); c.saved('Pay again', await ems.press('Pay')); } }
  await c.until(INV, S.invoice, {'Payment Status': 'Paid', 'Amount Due': zero, 'Amount Paid': 110}, 90); await sleep(10000); const p = await pays(); c.eq('payments', p.length, 1); if (p[0]) { S.pay = p[0]._rowid; const x = await api.get('Payments', S.pay, ['Amount', 'Status', 'Number', 'Journal Entry']); c.eq('amount of the payment', num(x.Amount), 110); c.saw('payment ' + JSON.stringify(x).slice(0, 200)); }
}, {limit: 420});

// ═══ part 3
const O = 'Orders', N = S.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const quotes = async () => Promise.all((await api.find(O, '', ['Number'], {where: {'Customer': T.need('buyer')}})).map(x => api.get(O, x._rowid, ['Customer Reference', 'Status', 'Total', 'Number']).then(y => ({...y, _rowid: x._rowid}))));
await T.step(9, async c => {
  const ref = S.off = T.name('offline') + ' ' + (Date.now() % 100000); const mine = async () => (await quotes()).filter(x => x['Customer Reference'] === ref);
  await ems.startNew(O, 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': ref}); await ems.addRow('Order Lines', {'Product': N.item, 'Quantity': 1}); await sleep(2000);
  const w = ems.page.locator('.workSheetNewRecord:visible').last();
  // every text that appears on the page while it is offline
  await ems.page.evaluate(() => { window.__seen = []; new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) { const t = (n.innerText || n.textContent || '').replace(/\s+/g, ' ').trim(); if (t && t.length < 300) window.__seen.push(t); } }).observe(document.body, {subtree: true, childList: true}); });
  try {
    await ems.ctx.setOffline(true); await w.locator('button, .Button').filter({hasText: /^\s*Submit\s*$/}).last().click(); await sleep(10000);
    const said = await ems.page.evaluate(() => [...new Set(window.__seen)].filter(x => /network|connect|offline|fail|could not|unable|not saved|error|try again|网络|失败/i.test(x)).slice(0, 5));
    await ems.shot('30-9-offline');
    // HAP's own form says nothing when the connection is lost: a limit, closed (E2E-NEW-B25). It must never say that the record was saved, and the form has to stay open
    const all = await ems.page.evaluate(() => [...new Set(window.__seen)]), claims = all.filter(x => /submitted successfully|saved successfully|created successfully/i.test(x)); c.eq('offline the app does not say that the quotation was saved', claims.join(' ; '), ''); c.ok('the form stays open', await w.isVisible(), 'form'); c.saw(said.length ? 'the app says: ' + said[0] : 'the app says nothing about the lost connection');
    const kept = await ems.value('Customer Reference'), text = (await w.innerText().catch(() => '')).replace(/\s+/g, ' ');
    c.eq('the form keeps the reference', kept, ref); const l = await ems.rows('Order Lines'); c.ok('the form keeps customer and line', text.includes(N.buyer) && l.length === 1 && JSON.stringify(l[0]).includes(N.item), 'customer ' + text.includes(N.buyer) + ', lines ' + JSON.stringify(l).slice(0, 150));
  } finally { await ems.ctx.setOffline(false); }
  await sleep(6000); c.eq('stored before the second press', (await mine()).length, 0);
  const r = await ems.submit(); c.saved('second press', r);
  await sleep(8000); const m = await mine(); c.eq('quotations with this reference', m.length, 1); S.offOrder = m[0] && m[0]._rowid; S.offNo = m[0] && m[0].Number;
  await c.until(O, T.need('offOrder'), {'Status': 'Quotation', 'Untaxed Amount': 50, 'Tax': 5, 'Total': 55}, 60);
}, {limit: 300});
await T.step(10, async c => {
  await ems.open(O, T.need('offOrder')); await ems.editRow('Order Lines', 1, {'Quantity': 9}); await sleep(3000);
  await ems.page.reload({waitUntil: 'domcontentloaded'}); await ems.page.waitForSelector('.customFormItem', {timeout: 45000}); await ems.idle(1500, 30000); await sleep(5000);
  const bar = (await ems.page.locator('.editingBar').allInnerTexts()).join(' ').replace(/\s+/g, ' ').trim(); c.saw(`after the reload the page shows the bar "${bar}"`);
  await c.rec(O, S.offOrder, {'Total': 55, 'Untaxed Amount': 50}); await c.lines(O, S.offOrder, 'Order Lines', [{'Quantity': 1}], {secs: 10});
  const rows = await ems.rows('Order Lines'); c.eq('quantity on the screen after the reload', num(rows[0] && rows[0].Quantity), 1);
  await ems.dropRestored(); await sleep(2000);
  const since = (await api.get('Contacts', T.need('buyer'), ['Creation Time']))['Creation Time'].slice(0, 16);
  const refs = [N.buyer, N.item, S.no, S.offNo, S.invNo, (await api.get('Transfers', S.delivery, ['Reference'])).Reference].filter(Boolean);
  const read = () => process.getBuiltinModule('child_process').execFileSync('python3', [path.join(L.ROOT, 'hist.py'), '--since', since, '--status', 'all', '--ws', 'Orders,Order Lines,Transfers,Stock Moves,Stock Move Lines,Invoices,Invoice Lines,Journal Items,Payments,Products,Product Variants,Contacts,Stock,Reconciliations'], {maxBuffer: 3e7, cwd: L.ROOT, timeout: 90000}).toString().split('\n');
  let all, mine; const busy = l => / \| (running|waiting) \| /.test(l);
  for (const t0 = Date.now(); ; await sleep(20000)) { all = read(); mine = all.filter(l => refs.some(x => l.includes(x))); if (!mine.some(busy) || Date.now() - t0 > 130000) break; }
  const count = s => mine.filter(l => l.includes(` | ${s} | `)).length; c.saw(`run history since ${since}: ${mine.length} runs name a record of this flow; ${count('done')} done, ${count('failed')} failed, ${count('stopped')} stopped, ${count('running') + count('waiting')} running or waiting (${all.at(-2) || ''})`);
  c.ok('runs of the flow were found', mine.length > 0, mine.length); c.eq('failed runs', mine.filter(l => / \| failed \| /.test(l)).map(l => l.slice(0, 220)).join(' ;; '), ''); c.eq('still running or waiting', mine.filter(busy).map(l => l.slice(0, 220)).join(' ;; '), '');
}, {limit: 420});
