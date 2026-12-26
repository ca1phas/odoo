// ═══ part 1
// An impatient user: every button is pressed twice, first with a real double click in one window, then in two windows at the same moment.
S.names = S.names || {buyer: T.name('Double Buyer'), vendor: T.name('Double Vendor'), desk: T.name('double desk')}; const N = S.names;
const O = 'Orders', TR = 'Transfers', INV = 'Invoices', PO = 'Purchase Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, r2 = v => Math.round(v * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status, ids = async (ws, id, table) => (await api.related(ws, id, table, [])).map(x => x._rowid), born = async (ws, id, table) => ((await poll(() => ids(ws, id, table))) || [])[0];
const fresh = async (e, ws, view) => { for (let i = 0; ; i++) try { await e.startNew(ws, view); return; } catch (x) { if (i >= 2) throw x; await sleep(2500); } };      // a page that a slow machine did not draw in time is opened once more
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
// A real double click: two clicks within a fifth of a second on the same place
const dbl = async loc => { const p = ems.page; await loc.scrollIntoViewIfNeeded().catch(() => {}); await sleep(200); const b = await loc.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await p.mouse.move(x, y); const t = Date.now(); await p.mouse.click(x, y); await sleep(90); await p.mouse.click(x, y); return Date.now() - t; };
const WIN = '.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible', asked = n0 => `${(ems.sent || 0) - n0} request(s) to the server`;
// press a button of the open record twice; in the window it opens (open = true) fill, read, and press OK twice as well
const twice = async (name, {open, fill, look} = {}) => {
  const p = ems.page, heads = p.locator('.recordHeader .recordCustomButton'), at = ((await poll(async () => String(await ems.placeOf(heads, name)), v => Number(v) >= 0, 20)) || '-1'); if (Number(at) < 0) throw new Error(`no button "${name}" in the head of the record`);
  const meta = ((ems.cur && ems.cur.btns) || []).find(x => x.name === name) || {}; let n0 = ems.sent || 0, ms = await dbl(heads.nth(Number(at))), wins = 0;
  if (open) { await p.locator(WIN).last().waitFor({timeout: 25000}); await p.locator(WIN).last().locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 8000); wins = await p.locator('.hap-modal:visible:has(.customFormItem), .hap-drawer-content:visible:has(.customFormItem)').count(); if (fill) await ems.fill(fill); if (look) await look(); n0 = ems.sent || 0; ms = await dbl(ems.okOf(p.locator(WIN).last(), meta)); await p.locator(WIN).last().waitFor({state: 'hidden', timeout: 30000}).catch(() => {}); }
  await sleep(2500); const said = (await ems.msgs().catch(() => [])).join(' '); await ems.idle(600, 6000); return `${name}: two clicks in ${ms} ms, ${asked(n0)}${open ? `, ${wins} window` : ''}${said ? ', it says: ' + said.slice(0, 80) : ''}`; };
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const stock = async () => { const s = await api.get('Stock', T.need('deskQ'), ['On Hand', 'Reserved']); return `on hand ${num(s['On Hand'])}, reserved ${num(s.Reserved)}`; };
const moves = async id => (await api.related(TR, id, 'Operations', ['Quantity', 'Status'])).map(x => `${x.Status} ${num(x.Quantity)}`).join(', ');
const items = async id => { const l = await poll(() => api.related(INV, id, 'Items', ['Debit', 'Credit']), v => v.length >= 2, 60) || []; await sleep(6000); const m = await api.related(INV, id, 'Items', ['Debit', 'Credit']); return `${m.length} items, ${r2(m.reduce((s, x) => s + num(x.Debit), 0))} = ${r2(m.reduce((s, x) => s + num(x.Credit), 0))}`; };
await T.step(1, async c => {
  for (const [k, view] of [['buyer', 'Contacts'], ['vendor', 'Vendors']]) if (!S[k]) { await fresh(ems, 'Contacts', view); await ems.fill({'Name': N[k], 'Country': 'Malaysia'}); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; }
  if (!S.desk) { await fresh(ems, 'Products', 'Products'); await ems.fill({'Name': N.desk, 'Sales Price': 200, 'Cost': 120, 'Sales Taxes': '10% G', 'Track Inventory': 'on', 'Purchase': 'on'}); const t = await ems.value('Purchase Taxes').catch(() => ''); if (t) { c.saw(`a new product starts with the purchase tax ${t}`); await ems.fill({'Purchase Taxes': ''}); } const r = await ems.submit(); c.saved('desk', r); S.desk = r.rowId; }
  await c.rec('Products', T.need('desk'), {'Product Type': 'Goods', 'Track Inventory': 'on', 'Sales Price': 200, 'Sales Taxes': '10% G', 'Purchase Taxes': ''}); await c.lines('Products', S.desk, 'Variants', [{'Product': N.desk}], {secs: 60, exact: true});
  if (!S.price) { await fresh(ems, 'Vendor Pricelists', 'All'); await ems.fill({'Vendor': N.vendor, 'Product': N.desk, 'Quantity': 1, 'Unit Price': 120}); const r = await ems.submit(); c.saved('price of the vendor', r); S.price = r.rowId; }
  if (!S.deskQ) { await fresh(ems, 'Stock', 'Stock'); await ems.fill({'Product': N.desk, 'Location': 'WH/Stock', 'Counted': 10}); const r = await ems.submit(); c.saved('stock line', r); S.deskQ = r.rowId; } if (zero((await api.get('Stock', S.deskQ, ['On Hand']))['On Hand'])) { await ems.open('Stock', S.deskQ); c.saw(await twice('Apply')); }
  await c.until('Stock', S.deskQ, {'On Hand': 10, 'Reserved': zero}, 90); await c.until('Products', S.desk, {'On Hand': 10}, 90);
}, {limit: 600});
await T.step(2, async c => {
  const ref = T.name('click one'), of = async () => (await Promise.all((await api.find(O, '', ['Number'], {where: {'Customer': T.need('buyer')}})).map(x => api.get(O, x._rowid, ['Customer Reference']).then(y => ({...y, _rowid: x._rowid})))));      // the list leaves the reference out, the record has it
  if (!(await of()).length) { await fresh(ems, O, 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': ref}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 2}); const w = ems.page.locator('.workSheetNewRecord:visible').last(), n0 = ems.sent || 0, ms = await dbl(w.locator('button, .Button').filter({hasText: /^\s*Submit\s*$/}).last()); await w.waitFor({state: 'hidden', timeout: 40000}).catch(() => {}); await sleep(5000); c.saw(`Submit: two clicks in ${ms} ms, ${asked(n0)}`); await ems.cancelNew().catch(() => {}); }
  const l = (await poll(of, v => v.length > 0, 40) || []).filter(x => x['Customer Reference'] === ref); c.eq('quotations with this reference', l.length, 1); if (l[0]) S.order = l[0]._rowid; await c.until(O, T.need('order'), {'Status': 'Quotation', 'Untaxed Amount': 400, 'Tax': 40, 'Total': 440}, 60); c.eq('lines', (await ids(O, S.order, 'Order Lines')).length, 1);
}, {limit: 300});
await T.step(3, async c => {
  if ((await status(O, T.need('order'))) === 'Quotation') { await ems.open(O, S.order); c.saw(await twice('Confirm')); } await c.until(O, S.order, {'Status': 'Sales Order'}, 90); S.delivery = await born(O, S.order, 'Deliveries');
  await c.until(TR, T.need('delivery'), {'Status': 'Ready'}, 90); await sleep(12000); c.eq('deliveries', (await ids(O, S.order, 'Deliveries')).length, 1); c.eq('operations of the delivery', await moves(S.delivery), 'Ready 2'); c.eq('stock line', await stock(), 'on hand 10, reserved 2');
}, {limit: 300});
await T.step(4, async c => {
  if ((await status(TR, T.need('delivery'))) === 'Ready') { await ems.open(TR, S.delivery); c.saw(await twice('Validate')); } await c.until(TR, S.delivery, {'Status': 'Done'}, 120); await sleep(15000);
  c.eq('operations of the delivery', await moves(S.delivery), 'Done 2'); c.eq('stock line', await stock(), 'on hand 8, reserved 0'); c.eq('deliveries', (await ids(O, S.order, 'Deliveries')).length, 1); c.eq('backorders', (await ids(TR, S.delivery, 'Backorders')).length, 0); await c.until(O, S.order, {'Delivery Status': 'Fully Delivered'}, 60);
}, {limit: 300});

// ═══ part 2
const N = S.names;
const O = 'Orders', TR = 'Transfers', INV = 'Invoices', PO = 'Purchase Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, r2 = v => Math.round(v * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status, ids = async (ws, id, table) => (await api.related(ws, id, table, [])).map(x => x._rowid), born = async (ws, id, table) => ((await poll(() => ids(ws, id, table))) || [])[0];
const fresh = async (e, ws, view) => { for (let i = 0; ; i++) try { await e.startNew(ws, view); return; } catch (x) { if (i >= 2) throw x; await sleep(2500); } };      // a page that a slow machine did not draw in time is opened once more
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
// A real double click: two clicks within a fifth of a second on the same place
const dbl = async loc => { const p = ems.page; await loc.scrollIntoViewIfNeeded().catch(() => {}); await sleep(200); const b = await loc.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await p.mouse.move(x, y); const t = Date.now(); await p.mouse.click(x, y); await sleep(90); await p.mouse.click(x, y); return Date.now() - t; };
const WIN = '.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible', asked = n0 => `${(ems.sent || 0) - n0} request(s) to the server`;
// press a button of the open record twice; in the window it opens (open = true) fill, read, and press OK twice as well
const twice = async (name, {open, fill, look} = {}) => {
  const p = ems.page, heads = p.locator('.recordHeader .recordCustomButton'), at = ((await poll(async () => String(await ems.placeOf(heads, name)), v => Number(v) >= 0, 20)) || '-1'); if (Number(at) < 0) throw new Error(`no button "${name}" in the head of the record`);
  const meta = ((ems.cur && ems.cur.btns) || []).find(x => x.name === name) || {}; let n0 = ems.sent || 0, ms = await dbl(heads.nth(Number(at))), wins = 0;
  if (open) { await p.locator(WIN).last().waitFor({timeout: 25000}); await p.locator(WIN).last().locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 8000); wins = await p.locator('.hap-modal:visible:has(.customFormItem), .hap-drawer-content:visible:has(.customFormItem)').count(); if (fill) await ems.fill(fill); if (look) await look(); n0 = ems.sent || 0; ms = await dbl(ems.okOf(p.locator(WIN).last(), meta)); await p.locator(WIN).last().waitFor({state: 'hidden', timeout: 30000}).catch(() => {}); }
  await sleep(2500); const said = (await ems.msgs().catch(() => [])).join(' '); await ems.idle(600, 6000); return `${name}: two clicks in ${ms} ms, ${asked(n0)}${open ? `, ${wins} window` : ''}${said ? ', it says: ' + said.slice(0, 80) : ''}`; };
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const stock = async () => { const s = await api.get('Stock', T.need('deskQ'), ['On Hand', 'Reserved']); return `on hand ${num(s['On Hand'])}, reserved ${num(s.Reserved)}`; };
const moves = async id => (await api.related(TR, id, 'Operations', ['Quantity', 'Status'])).map(x => `${x.Status} ${num(x.Quantity)}`).join(', ');
const items = async id => { const l = await poll(() => api.related(INV, id, 'Items', ['Debit', 'Credit']), v => v.length >= 2, 60) || []; await sleep(6000); const m = await api.related(INV, id, 'Items', ['Debit', 'Credit']); return `${m.length} items, ${r2(m.reduce((s, x) => s + num(x.Debit), 0))} = ${r2(m.reduce((s, x) => s + num(x.Credit), 0))}`; };
await T.step(5, async c => {
  if (!S.invoice) { await ems.open(O, T.need('order')); c.saw(await twice('Create Invoice', {open: true, fill: {'One Invoice For': 'Each order'}})); S.invoice = await born(O, S.order, 'Invoices'); }
  await c.until(INV, T.need('invoice'), {'Type': 'Customer Invoice', 'Untaxed Amount': 400, 'Tax': 40, 'Total': 440}, 60); await sleep(12000); c.eq('invoices of the order', (await ids(O, S.order, 'Invoices')).length, 1); await c.lines(O, S.order, 'Order Lines', [{'Product': N.desk, 'Quantity Invoiced': 2}], {secs: 60});
  if ((await status(INV, S.invoice)) === 'Draft') { await ems.open(INV, S.invoice, 'Invoices'); c.saw(await twice('Confirm')); } const v = await c.until(INV, S.invoice, {'Status': 'Posted', 'Number': /^INV\/\d{4}\/\d+$/, 'Amount Due': 440}, 120); S.number = v.Number;
  c.eq('journal items', await items(S.invoice), '3 items, 440 = 440'); c.eq('its number stays', (await api.get(INV, S.invoice, ['Number'])).Number, S.number);
}, {limit: 400});
await T.step(6, async c => {
  if (!(await ids(INV, T.need('invoice'), 'Payments')).length) { await ems.open(INV, S.invoice, 'Invoices'); c.saw(await twice('Pay', {open: true, look: async () => c.eq('amount proposed', await poll(() => ems.value('Payment Amount'), v => num(v) > 0, 20), 440)})); }
  await c.until(INV, S.invoice, {'Payment Status': 'Paid', 'Amount Due': zero}, 120); await sleep(12000); const p = await ids(INV, S.invoice, 'Payments'); c.eq('payments of the invoice', p.length, 1); if (p[0]) await c.rec('Payments', p[0], {'Amount': 440, 'Status': /Paid|Reconciled/});
  const all = await api.find('Payments', '', ['Amount'], {where: {'Customer/Vendor': T.need('buyer')}}); c.eq('payments of the customer in all', all.length, 1); await c.until('Contacts', S.buyer, {'Open on their account': zero}, 40);
}, {limit: 300});

// ═══ part 3
const N = S.names;
const O = 'Orders', TR = 'Transfers', INV = 'Invoices', PO = 'Purchase Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, r2 = v => Math.round(v * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status, ids = async (ws, id, table) => (await api.related(ws, id, table, [])).map(x => x._rowid), born = async (ws, id, table) => ((await poll(() => ids(ws, id, table))) || [])[0];
const fresh = async (e, ws, view) => { for (let i = 0; ; i++) try { await e.startNew(ws, view); return; } catch (x) { if (i >= 2) throw x; await sleep(2500); } };      // a page that a slow machine did not draw in time is opened once more
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
// A real double click: two clicks within a fifth of a second on the same place
const dbl = async loc => { const p = ems.page; await loc.scrollIntoViewIfNeeded().catch(() => {}); await sleep(200); const b = await loc.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await p.mouse.move(x, y); const t = Date.now(); await p.mouse.click(x, y); await sleep(90); await p.mouse.click(x, y); return Date.now() - t; };
const WIN = '.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible', asked = n0 => `${(ems.sent || 0) - n0} request(s) to the server`;
// press a button of the open record twice; in the window it opens (open = true) fill, read, and press OK twice as well
const twice = async (name, {open, fill, look} = {}) => {
  const p = ems.page, heads = p.locator('.recordHeader .recordCustomButton'), at = ((await poll(async () => String(await ems.placeOf(heads, name)), v => Number(v) >= 0, 20)) || '-1'); if (Number(at) < 0) throw new Error(`no button "${name}" in the head of the record`);
  const meta = ((ems.cur && ems.cur.btns) || []).find(x => x.name === name) || {}; let n0 = ems.sent || 0, ms = await dbl(heads.nth(Number(at))), wins = 0;
  if (open) { await p.locator(WIN).last().waitFor({timeout: 25000}); await p.locator(WIN).last().locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 8000); wins = await p.locator('.hap-modal:visible:has(.customFormItem), .hap-drawer-content:visible:has(.customFormItem)').count(); if (fill) await ems.fill(fill); if (look) await look(); n0 = ems.sent || 0; ms = await dbl(ems.okOf(p.locator(WIN).last(), meta)); await p.locator(WIN).last().waitFor({state: 'hidden', timeout: 30000}).catch(() => {}); }
  await sleep(2500); const said = (await ems.msgs().catch(() => [])).join(' '); await ems.idle(600, 6000); return `${name}: two clicks in ${ms} ms, ${asked(n0)}${open ? `, ${wins} window` : ''}${said ? ', it says: ' + said.slice(0, 80) : ''}`; };
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const stock = async () => { const s = await api.get('Stock', T.need('deskQ'), ['On Hand', 'Reserved']); return `on hand ${num(s['On Hand'])}, reserved ${num(s.Reserved)}`; };
const moves = async id => (await api.related(TR, id, 'Operations', ['Quantity', 'Status'])).map(x => `${x.Status} ${num(x.Quantity)}`).join(', ');
const items = async id => { const l = await poll(() => api.related(INV, id, 'Items', ['Debit', 'Credit']), v => v.length >= 2, 60) || []; await sleep(6000); const m = await api.related(INV, id, 'Items', ['Debit', 'Credit']); return `${m.length} items, ${r2(m.reduce((s, x) => s + num(x.Debit), 0))} = ${r2(m.reduce((s, x) => s + num(x.Credit), 0))}`; };
await T.step(7, async c => {
  if (!S.orderC) { S.hand = num((await api.get('Stock', T.need('deskQ'), ['On Hand']))['On Hand']); S.paid0 = (await api.find('Payments', '', ['Amount'], {where: {'Customer/Vendor': T.need('buyer')}})).length; await fresh(ems, O, 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('click two')}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 2}); const r = await ems.submit(); c.saved('second order', r); S.orderC = r.rowId; await c.until(O, S.orderC, {'Total': 440}, 60); }
  const two = await ems.twin();
  // both windows stand on the same record; the button is pressed in both at the same moment; win = what to do in the window that the button opens
  const pair = async (ws, id, view, name, win) => { await Promise.all([ems.open(ws, id, view), two.open(ws, id, view)]); let x;
    if (win) { for (const e of [ems, two]) { await e.press(name, {confirm: false}); await win(e); } x = await together(two, () => ems.submit(), () => two.submit()); } else x = await together(two, () => ems.press(name), () => two.press(name));
    c.saw(`${name} on ${ws}: ${x.gap} ms apart: A ${say(x.r[0])} / B ${say(x.r[1])}`); };
  // the second window, loaded anew: is the button gone?
  const gone = async (ws, id, view, name) => { await two.open(ws, id, view); await two.reload(); c.ok(`${name} is not offered to the second window any more`, !(await two.buttons()).some(b => b.name === name && b.enabled), 'not offered'); };
  const pays = () => ids(INV, S.invoiceC, 'Payments'), due = async () => num((await api.get(INV, S.invoiceC, ['Amount Due']))['Amount Due']);
  try {
    if ((await status(O, S.orderC)) === 'Quotation') await pair(O, S.orderC, undefined, 'Confirm'); await c.until(O, S.orderC, {'Status': 'Sales Order'}, 90); S.deliveryC = await born(O, S.orderC, 'Deliveries'); await c.until(TR, T.need('deliveryC'), {'Status': /Ready|Done/}, 90); await sleep(12000);
    c.eq('deliveries', (await ids(O, S.orderC, 'Deliveries')).length, 1); if ((await status(TR, S.deliveryC)) === 'Ready') { c.eq('stock line', await stock(), `on hand ${S.hand}, reserved 2`); await gone(O, S.orderC, undefined, 'Confirm'); await pair(TR, S.deliveryC, undefined, 'Validate'); }
    await c.until(TR, S.deliveryC, {'Status': 'Done'}, 120); await sleep(12000); c.eq('operations of the delivery', await moves(S.deliveryC), 'Done 2'); c.eq('stock line', await stock(), `on hand ${S.hand - 2}, reserved 0`); c.eq('deliveries still', (await ids(O, S.orderC, 'Deliveries')).length, 1); await gone(TR, S.deliveryC, undefined, 'Validate');
    if (!S.invoiceC) { await pair(O, S.orderC, undefined, 'Create Invoice', e => e.fill({'One Invoice For': 'Each order'})); await born(O, S.orderC, 'Invoices'); await sleep(15000);
      // one press made two invoices 4 of 6 times on 27 December: an empty one, and one with every line twice. The one with the lines goes on, the empty one is cancelled at the end
      const l = await Promise.all((await ids(O, S.orderC, 'Invoices')).map(async i => ({i, n: (await ids(INV, i, 'Lines')).length}))); S.invoiceC = l.sort((a, b) => b.n - a.n)[0]?.i; S.made = l.map(x => x.n).join(' and '); }
    c.eq('invoices made, by their lines', S.made, '1'); await c.until(INV, T.need('invoiceC'), {'Total': 440}, 60); await gone(O, S.orderC, undefined, 'Create Invoice');
    if ((await status(INV, S.invoiceC)) === 'Draft') await pair(INV, S.invoiceC, 'Invoices', 'Confirm'); const v = await c.until(INV, S.invoiceC, {'Status': 'Posted', 'Number': /^INV\/\d{4}\/\d+$/}, 120); c.eq('journal items', await items(S.invoiceC), '3 items, 440 = 440'); c.eq('its number stays', (await api.get(INV, S.invoiceC, ['Number'])).Number, v.Number);
    // Two payments for one press come only sometimes (3 of 10 times on 27 December). So the 440.00 are paid in four parts of 110.00: three typed, the last one as proposed
    for (let i = 1; i <= 4 && (await due()) > 0; i++) { const n0 = (await pays()).length; await pair(INV, S.invoiceC, 'Invoices', 'Pay', async e => { await poll(() => e.value('Payment Amount'), q => num(q) > 0, 20); if (i < 4) await e.fill({'Payment Amount': 110}); else c.eq('amount proposed', await e.value('Payment Amount'), 110); }); await poll(pays, l => l.length > n0, 90); await sleep(15000); c.eq(`part ${i}: payments made`, (await pays()).length - n0, 1); }
    await c.until(INV, S.invoiceC, {'Payment Status': 'Paid', 'Amount Due': zero}, 120); c.eq('payments of the customer in all', (await api.find('Payments', '', ['Amount'], {where: {'Customer/Vendor': S.buyer}})).length, S.paid0 + 4); await gone(INV, S.invoiceC, 'Invoices', 'Pay');
  } finally {
    // a payment too many is taken back, so that the books are right again
    const PAYS = 'Payments', l = S.invoiceC ? (await api.related(INV, S.invoiceC, PAYS, ['Amount', 'Status'])).filter(x => !/Cancel/.test(x.Status)) : []; let over = -(S.invoiceC ? await due() : 0); for (const p of l.reverse()) { if (over < 0.01 || num(p.Amount) > over + 0.01) continue; over -= num(p.Amount); await ems.open(PAYS, p._rowid); await ems.press('Reset to Draft'); await poll(() => status(PAYS, p._rowid), s => s === 'Draft', 60); await ems.open(PAYS, p._rowid); await ems.press('Cancel'); }
    for (const i of S.orderC ? await ids(O, S.orderC, 'Invoices') : []) if (i !== S.invoiceC && (await status(INV, i)) === 'Draft') { await ems.open(INV, i, 'Invoices'); await ems.press('Cancel'); }
    await two.page.close();
  }
}, {limit: 1500});

// ═══ part 4
const N = S.names;
const O = 'Orders', TR = 'Transfers', INV = 'Invoices', PO = 'Purchase Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, r2 = v => Math.round(v * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status, ids = async (ws, id, table) => (await api.related(ws, id, table, [])).map(x => x._rowid), born = async (ws, id, table) => ((await poll(() => ids(ws, id, table))) || [])[0];
const fresh = async (e, ws, view) => { for (let i = 0; ; i++) try { await e.startNew(ws, view); return; } catch (x) { if (i >= 2) throw x; await sleep(2500); } };      // a page that a slow machine did not draw in time is opened once more
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
// A real double click: two clicks within a fifth of a second on the same place
const dbl = async loc => { const p = ems.page; await loc.scrollIntoViewIfNeeded().catch(() => {}); await sleep(200); const b = await loc.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await p.mouse.move(x, y); const t = Date.now(); await p.mouse.click(x, y); await sleep(90); await p.mouse.click(x, y); return Date.now() - t; };
const WIN = '.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible', asked = n0 => `${(ems.sent || 0) - n0} request(s) to the server`;
// press a button of the open record twice; in the window it opens (open = true) fill, read, and press OK twice as well
const twice = async (name, {open, fill, look} = {}) => {
  const p = ems.page, heads = p.locator('.recordHeader .recordCustomButton'), at = ((await poll(async () => String(await ems.placeOf(heads, name)), v => Number(v) >= 0, 20)) || '-1'); if (Number(at) < 0) throw new Error(`no button "${name}" in the head of the record`);
  const meta = ((ems.cur && ems.cur.btns) || []).find(x => x.name === name) || {}; let n0 = ems.sent || 0, ms = await dbl(heads.nth(Number(at))), wins = 0;
  if (open) { await p.locator(WIN).last().waitFor({timeout: 25000}); await p.locator(WIN).last().locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 8000); wins = await p.locator('.hap-modal:visible:has(.customFormItem), .hap-drawer-content:visible:has(.customFormItem)').count(); if (fill) await ems.fill(fill); if (look) await look(); n0 = ems.sent || 0; ms = await dbl(ems.okOf(p.locator(WIN).last(), meta)); await p.locator(WIN).last().waitFor({state: 'hidden', timeout: 30000}).catch(() => {}); }
  await sleep(2500); const said = (await ems.msgs().catch(() => [])).join(' '); await ems.idle(600, 6000); return `${name}: two clicks in ${ms} ms, ${asked(n0)}${open ? `, ${wins} window` : ''}${said ? ', it says: ' + said.slice(0, 80) : ''}`; };
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const stock = async () => { const s = await api.get('Stock', T.need('deskQ'), ['On Hand', 'Reserved']); return `on hand ${num(s['On Hand'])}, reserved ${num(s.Reserved)}`; };
const moves = async id => (await api.related(TR, id, 'Operations', ['Quantity', 'Status'])).map(x => `${x.Status} ${num(x.Quantity)}`).join(', ');
const items = async id => { const l = await poll(() => api.related(INV, id, 'Items', ['Debit', 'Credit']), v => v.length >= 2, 60) || []; await sleep(6000); const m = await api.related(INV, id, 'Items', ['Debit', 'Credit']); return `${m.length} items, ${r2(m.reduce((s, x) => s + num(x.Debit), 0))} = ${r2(m.reduce((s, x) => s + num(x.Credit), 0))}`; };
await T.step(8, async c => {
  const before = num((await api.get('Stock', T.need('deskQ'), ['On Hand']))['On Hand']); if (S.onHand === undefined) S.onHand = before;
  if (!S.po) { await fresh(ems, PO, 'Requests for Quotation'); await ems.fill({'Vendor': N.vendor, 'Vendor Reference': T.name('click three')}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 5}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  await c.until(PO, T.need('po'), {'Untaxed Amount': 600, 'Taxes': zero, 'Total': 600}, 60); await c.lines(PO, S.po, 'Order Lines', [{'Product': N.desk, 'Quantity': 5, 'Unit Price': 120}], {secs: 30});
  if (/^RFQ/.test(await status(PO, S.po))) { await ems.open(PO, S.po); c.saw(await twice('Confirm Order')); } await c.until(PO, S.po, {'Status': 'Purchase Order'}, 90); S.receipt = await born(PO, S.po, 'Receipts'); await c.until(TR, T.need('receipt'), {'Status': /Ready|Done/}, 90); await sleep(12000);
  c.eq('purchase orders from this vendor', (await api.find(PO, '', ['Status'], {where: {'Vendor': T.need('vendor')}})).length, 1); c.eq('receipts', (await ids(PO, S.po, 'Receipts')).length, 1);
  if ((await status(TR, S.receipt)) === 'Ready') { c.eq('operations of the receipt', await moves(S.receipt), /^Ready [05]$/); await ems.open(TR, S.receipt); c.saw(await twice('Validate')); } await c.until(TR, S.receipt, {'Status': 'Done'}, 120); await sleep(15000);
  c.eq('operations of the receipt', await moves(S.receipt), 'Done 5'); c.eq('stock line', await stock(), `on hand ${S.onHand + 5}, reserved 0`); c.eq('receipts still', (await ids(PO, S.po, 'Receipts')).length, 1); await c.until(PO, S.po, {'Receipt Status': 'Fully Received', 'Billing Status': /Waiting Bills|Fully Billed|Nothing/}, 90);
  if (!(await ids(PO, S.po, 'Bills')).length) { await ems.open(PO, S.po); c.saw(await twice('Create Bill')); } const b = await born(PO, S.po, 'Bills'); if (b) S.bill = b; await c.until(INV, T.need('bill'), {'Type': 'Vendor Bill', 'Status': 'Draft', 'Untaxed Amount': 600, 'Total': 600}, 60); await sleep(12000); c.eq('bills', (await ids(PO, S.po, 'Bills')).length, 1); await c.lines(PO, S.po, 'Order Lines', [{'Product': N.desk, 'Received Qty': 5, 'Billed Qty': 5}], {secs: 60});
}, {limit: 500});
