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
// choose another record in a picker that is filled already: its blue name is a link that opens the record, so click beside it
const choose = async (field, name) => {
  const { loc } = await ems.item(field); await loc.scrollIntoViewIfNeeded().catch(() => {}); const sel = loc.locator('.hap-select').first(), inp = sel.locator('input').first(), opts = ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option');
  const b = await sel.boundingBox(); await ems.page.mouse.click(b.x + b.width - 55, b.y + b.height / 2); await sleep(400); let k = -1, texts = [];
  for (const t0 = Date.now(); Date.now() - t0 < 20000; ) { await inp.fill(name); await ems.idle(700, 6000); await sleep(300); texts = await opts.evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim())); k = texts.findIndex(t => t === name); if (k >= 0) break; await inp.fill(''); await sleep(700); }
  if (k < 0) throw new Error(`"${field}" does not offer "${name}": ${texts.slice(0, 8).join(' | ')}`);
  await opts.nth(k).click(); await sleep(400); await ems.closePop(); await ems.idle(600, 5000); return ems.value(field);
};
// a list searched by its own magnifier: the rows it shows then
const search = async (ws, view, word, want = r => r.length < 12) => {
  await ems.list(ws, view); const box = ems.page.locator('.sheetHeader .searchInputComp').first(), ic = box.locator('.icon-search').first(); await ic.waitFor({timeout: 40000}); await ic.click(); await sleep(400);
  await box.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000);
  let r = []; for (const t0 = Date.now(); Date.now() - t0 < 20000; await sleep(1000)) { r = await ems.listRows(); if (Array.isArray(r) && want(r)) break; } return Array.isArray(r) ? r : [];
};
const cents = v => Math.round(Number(String(v ?? '').replace(/[^\d.-]/g, '')) * 100) / 100;
// the page Purchase › Purchase Matching: all lines of the vendor in both lists, over all their pages (the lists draw only the rows in sight)
const matching = async vendor => {
  const id = '6b2a053f234ba14d93ba64ed', sec = JSON.parse(process.getBuiltinModule('fs').readFileSync(L.SNAP + '/pagesection.json'))[id]; await ems.go(`/app/${L.APP}/${sec}/${id}`);
  const p = ems.page, tables = p.locator('.sheetViewTable'); for (const t0 = Date.now(); Date.now() - t0 < 45000 && (await tables.count()) < 2; ) await sleep(500); await ems.idle(1500, 12000); await sleep(1500);
  const read = n => p.evaluate(n => { const el = document.querySelectorAll('.sheetViewTable')[n]; if (!el) return []; const t = e => (e.innerText || '').replace(/\s+/g, ' ').trim(), cols = {}, out = {}; el.querySelectorAll('.columnHead').forEach(h => { const id = (h.className.match(/control-head-([0-9a-z]+)/) || [])[1]; if (id) cols[id] = (h.querySelector('.text') || h).getAttribute('title') || t(h); });
    el.querySelectorAll('[class*="control-val-"]').forEach(c => { const id = (c.className.match(/control-val-([0-9a-z]+)/) || [])[1], r = (c.className.match(/\brow-(\d+)\b/) || [])[1]; if (cols[id] && r !== undefined) (out[r] = out[r] || {})[cols[id]] = t(c); }); return Object.entries(out); }, n);
  const res = []; for (const n of [0, 1]) {
    const all = [], b = await tables.nth(n).boundingBox(), next = p.locator('.icon-arrow-right-border').nth(n);
    for (let page = 0; page < 12; page++) {
      const got = {}; let was = -1; for (let turn = 0; turn < 14; turn++) { for (const [r, x] of await read(n)) if (Object.values(x).some(Boolean)) got[r] = x; const k = Object.keys(got).length; if (k === was && turn > 1) break; was = k; await p.mouse.move(b.x + 200, b.y + 250); await p.mouse.wheel(0, 420); await sleep(450); }
      all.push(...Object.values(got)); const first = JSON.stringify((await read(n))[0] || ''); if (Object.keys(got).length < 50 || !(await next.isVisible().catch(() => false))) break; await next.click().catch(() => {}); await sleep(1200); await ems.idle(900, 7000); if (JSON.stringify((await read(n))[0] || '') === first) break;
    }
    res.push(all);
  }
  const pick = (r, f) => r.filter(x => x[f] === vendor); return {orders: pick(res[0], 'Vendor'), bills: pick(res[1], 'Customer / Vendor'), seen: `${res[0].length} order lines, ${res[1].length} bill lines read`};
};
// an order for Alpha, saved, priced and confirmed; with goods it has one receipt
const order = async (c, key, ref, lines, want, goods = true) => {
  if (!S[key]) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name(ref)}); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('order ' + ref, r); S[key] = r.rowId; }
  await c.until('Purchase Orders', T.need(key), want, 90); S[key + 'No'] = (await api.get('Purchase Orders', S[key], ['Order Reference']))['Order Reference'];
  if ((await api.get('Purchase Orders', S[key], ['Status'])).Status !== 'Purchase Order') { await ems.open('Purchase Orders', S[key]); await press(c, 'Confirm Order'); } await c.until('Purchase Orders', S[key], {'Status': 'Purchase Order'}, 90);
  if (goods) { const r = await wait(() => api.related('Purchase Orders', S[key], 'Receipts', ['Reference'])); c.eq('receipts', r.length, 1); S[key + 'In'] = r[0] && r[0]._rowid; await c.until('Transfers', T.need(key + 'In'), {'Status': 'Ready'}, 90); }
};
// a vendor bill typed from paper: Invoicing › Invoices › Bills › + New
const typeBill = async (c, key, ref, lines) => {
  if (S[key]) return; await fresh('Invoices', 'Bills'); await ems.fill({'Type': 'Vendor Bill', 'Customer / Vendor': N.alpha, 'Invoice Date': T.day(0), 'Customer Reference': T.name(ref)}); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved('bill ' + ref, r); S[key] = r.rowId;
};
// Purchase Matching (or Add to Purchase Order) on the bill: choose the order in its window
const match = async (c, bill, no, button = 'Purchase Matching') => {
  await ems.open('Invoices', bill, 'Bills'); await ems.press(button, {confirm: false}); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last(); await w.locator('.customFormItem').first().waitFor({timeout: 30000}); await ems.idle(500, 5000);
  const got = await ems.fill({'Order to match': no}); c.has(`${button}: the order chosen`, got['Order to match'], no); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/}).filter({hasText: /\S/}).last().click();
  const m = await ems.watch(2000); await w.waitFor({state: 'hidden', timeout: 15000}).catch(() => {}); c.ok(`${button}: no error`, !(await ems.formErrors().catch(() => [])).length, m.join(' ')); c.saw(`message: ${m.join(' ').slice(0, 200) || 'none seen in this browser'}`); await ems.idle(600, 5000);
};
const line = async (c, id, want, secs = 60) => c.until('Purchase Order Lines', id, want, secs);
// how many draft bill lines "chair 10" and "desk 4" of Alpha stand under Bill lines not matched (others may have some too: S.base is what stood there before)
const mine = m => [`${N.chair} 10`, `${N.desk} 4`].map(k => m.bills.filter(r => r.Invoice === 'Draft' && `${r.Product} ${cents(r.Quantity)}` === k).length).join(' and ');
const base = plus => (S.base || '0 and 0').split(' and ').map(x => Number(x) + plus).join(' and ');
await T.step(1, async c => {
  await order(c, 'x', 'Q-06x', [{'Product': N.chair, 'Quantity': 10}, {'Product': N.desk, 'Quantity': 4}], {'Untaxed Amount': 1800, 'Taxes': 140, 'Total': 1940}); S.xChair = await lineOf(S.x, N.chair); S.xDesk = await lineOf(S.x, N.desk);
  await line(c, S.xChair, {'Received Qty': 0, 'Billed Qty': 0, 'To Bill': 0}); const m = await matching(N.alpha); c.saw(m.seen); S.base = mine(m);
  c.eq('lines of X under Order lines to bill', m.orders.filter(r => r['Order Reference'] === S.xNo).map(r => r.Product).sort().join(' + '), [N.chair, N.desk].sort().join(' + '));
}, {limit: 330});
await T.step(2, async c => {
  await typeBill(c, 'bill', 'INV-06x', [{'Product': N.chair, 'Quantity': 10, 'Unit Price': 100}, {'Product': N.desk, 'Quantity': 4, 'Unit Price': 205}]);
  await c.until('Invoices', T.need('bill'), {'Type': 'Vendor Bill', 'Status': 'Draft', 'Untaxed Amount': 1820, 'Tax': 141, 'Total': 1961, 'Purchase Orders': ''}, 90); await c.lines('Invoices', S.bill, 'Lines', [{'Product': N.chair, 'Quantity': 10, 'Unit Price': 100, 'Taxes': '10% G'}, {'Product': N.desk, 'Quantity': 4, 'Unit Price': 205, 'Taxes': '5% G'}]);
  const m = await matching(N.alpha); c.saw(m.seen); c.eq('its lines under Bill lines not matched', mine(m), base(1));
}, {limit: 330});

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
// choose another record in a picker that is filled already: its blue name is a link that opens the record, so click beside it
const choose = async (field, name) => {
  const { loc } = await ems.item(field); await loc.scrollIntoViewIfNeeded().catch(() => {}); const sel = loc.locator('.hap-select').first(), inp = sel.locator('input').first(), opts = ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option');
  const b = await sel.boundingBox(); await ems.page.mouse.click(b.x + b.width - 55, b.y + b.height / 2); await sleep(400); let k = -1, texts = [];
  for (const t0 = Date.now(); Date.now() - t0 < 20000; ) { await inp.fill(name); await ems.idle(700, 6000); await sleep(300); texts = await opts.evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim())); k = texts.findIndex(t => t === name); if (k >= 0) break; await inp.fill(''); await sleep(700); }
  if (k < 0) throw new Error(`"${field}" does not offer "${name}": ${texts.slice(0, 8).join(' | ')}`);
  await opts.nth(k).click(); await sleep(400); await ems.closePop(); await ems.idle(600, 5000); return ems.value(field);
};
// a list searched by its own magnifier: the rows it shows then
const search = async (ws, view, word, want = r => r.length < 12) => {
  await ems.list(ws, view); const box = ems.page.locator('.sheetHeader .searchInputComp').first(), ic = box.locator('.icon-search').first(); await ic.waitFor({timeout: 40000}); await ic.click(); await sleep(400);
  await box.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000);
  let r = []; for (const t0 = Date.now(); Date.now() - t0 < 20000; await sleep(1000)) { r = await ems.listRows(); if (Array.isArray(r) && want(r)) break; } return Array.isArray(r) ? r : [];
};
const cents = v => Math.round(Number(String(v ?? '').replace(/[^\d.-]/g, '')) * 100) / 100;
// the page Purchase › Purchase Matching: all lines of the vendor in both lists, over all their pages (the lists draw only the rows in sight)
const matching = async vendor => {
  const id = '6b2a053f234ba14d93ba64ed', sec = JSON.parse(process.getBuiltinModule('fs').readFileSync(L.SNAP + '/pagesection.json'))[id]; await ems.go(`/app/${L.APP}/${sec}/${id}`);
  const p = ems.page, tables = p.locator('.sheetViewTable'); for (const t0 = Date.now(); Date.now() - t0 < 45000 && (await tables.count()) < 2; ) await sleep(500); await ems.idle(1500, 12000); await sleep(1500);
  const read = n => p.evaluate(n => { const el = document.querySelectorAll('.sheetViewTable')[n]; if (!el) return []; const t = e => (e.innerText || '').replace(/\s+/g, ' ').trim(), cols = {}, out = {}; el.querySelectorAll('.columnHead').forEach(h => { const id = (h.className.match(/control-head-([0-9a-z]+)/) || [])[1]; if (id) cols[id] = (h.querySelector('.text') || h).getAttribute('title') || t(h); });
    el.querySelectorAll('[class*="control-val-"]').forEach(c => { const id = (c.className.match(/control-val-([0-9a-z]+)/) || [])[1], r = (c.className.match(/\brow-(\d+)\b/) || [])[1]; if (cols[id] && r !== undefined) (out[r] = out[r] || {})[cols[id]] = t(c); }); return Object.entries(out); }, n);
  const res = []; for (const n of [0, 1]) {
    const all = [], b = await tables.nth(n).boundingBox(), next = p.locator('.icon-arrow-right-border').nth(n);
    for (let page = 0; page < 12; page++) {
      const got = {}; let was = -1; for (let turn = 0; turn < 14; turn++) { for (const [r, x] of await read(n)) if (Object.values(x).some(Boolean)) got[r] = x; const k = Object.keys(got).length; if (k === was && turn > 1) break; was = k; await p.mouse.move(b.x + 200, b.y + 250); await p.mouse.wheel(0, 420); await sleep(450); }
      all.push(...Object.values(got)); const first = JSON.stringify((await read(n))[0] || ''); if (Object.keys(got).length < 50 || !(await next.isVisible().catch(() => false))) break; await next.click().catch(() => {}); await sleep(1200); await ems.idle(900, 7000); if (JSON.stringify((await read(n))[0] || '') === first) break;
    }
    res.push(all);
  }
  const pick = (r, f) => r.filter(x => x[f] === vendor); return {orders: pick(res[0], 'Vendor'), bills: pick(res[1], 'Customer / Vendor'), seen: `${res[0].length} order lines, ${res[1].length} bill lines read`};
};
// an order for Alpha, saved, priced and confirmed; with goods it has one receipt
const order = async (c, key, ref, lines, want, goods = true) => {
  if (!S[key]) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name(ref)}); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('order ' + ref, r); S[key] = r.rowId; }
  await c.until('Purchase Orders', T.need(key), want, 90); S[key + 'No'] = (await api.get('Purchase Orders', S[key], ['Order Reference']))['Order Reference'];
  if ((await api.get('Purchase Orders', S[key], ['Status'])).Status !== 'Purchase Order') { await ems.open('Purchase Orders', S[key]); await press(c, 'Confirm Order'); } await c.until('Purchase Orders', S[key], {'Status': 'Purchase Order'}, 90);
  if (goods) { const r = await wait(() => api.related('Purchase Orders', S[key], 'Receipts', ['Reference'])); c.eq('receipts', r.length, 1); S[key + 'In'] = r[0] && r[0]._rowid; await c.until('Transfers', T.need(key + 'In'), {'Status': 'Ready'}, 90); }
};
// a vendor bill typed from paper: Invoicing › Invoices › Bills › + New
const typeBill = async (c, key, ref, lines) => {
  if (S[key]) return; await fresh('Invoices', 'Bills'); await ems.fill({'Type': 'Vendor Bill', 'Customer / Vendor': N.alpha, 'Invoice Date': T.day(0), 'Customer Reference': T.name(ref)}); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved('bill ' + ref, r); S[key] = r.rowId;
};
// Purchase Matching (or Add to Purchase Order) on the bill: choose the order in its window
const match = async (c, bill, no, button = 'Purchase Matching') => {
  await ems.open('Invoices', bill, 'Bills'); await ems.press(button, {confirm: false}); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last(); await w.locator('.customFormItem').first().waitFor({timeout: 30000}); await ems.idle(500, 5000);
  const got = await ems.fill({'Order to match': no}); c.has(`${button}: the order chosen`, got['Order to match'], no); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/}).filter({hasText: /\S/}).last().click();
  const m = await ems.watch(2000); await w.waitFor({state: 'hidden', timeout: 15000}).catch(() => {}); c.ok(`${button}: no error`, !(await ems.formErrors().catch(() => [])).length, m.join(' ')); c.saw(`message: ${m.join(' ').slice(0, 200) || 'none seen in this browser'}`); await ems.idle(600, 5000);
};
const line = async (c, id, want, secs = 60) => c.until('Purchase Order Lines', id, want, secs);
// how many draft bill lines "chair 10" and "desk 4" of Alpha stand under Bill lines not matched (others may have some too: S.base is what stood there before)
const mine = m => [`${N.chair} 10`, `${N.desk} 4`].map(k => m.bills.filter(r => r.Invoice === 'Draft' && `${r.Product} ${cents(r.Quantity)}` === k).length).join(' and ');
const base = plus => (S.base || '0 and 0').split(' and ').map(x => Number(x) + plus).join(' and ');
// X as it stands when the bill is matched with it and nothing has arrived
const matched = async c => {
  await line(c, S.xChair, {'Billed Qty': 10, 'To Bill': -10}, 90); await line(c, S.xDesk, {'Billed Qty': 4, 'To Bill': -4}, 60); await c.until('Purchase Orders', S.x, {'Billing Status': 'Waiting Bills', 'Bill Count': 1, 'Total': 1940}, 90);
  await c.until('Invoices', S.bill, {'Status': 'Draft', 'Purchase Orders': S.xNo, 'Total': 1961}, 60); await c.lines('Invoices', S.bill, 'Lines', [{'Product': N.chair, 'Quantity': 10, 'Unit Price': 100}, {'Product': N.desk, 'Quantity': 4, 'Unit Price': 205}], {secs: 30});
  c.eq('its lines left under Bill lines not matched', mine(await matching(N.alpha)), base(0));
};
await T.step(3, async c => {
  await order(c, 'w', 'Q-06w', [{'Product': N.installation, 'Quantity': 1, 'Unit Price': 150}], {'Untaxed Amount': 150, 'Taxes': 12, 'Total': 162}, false); S.wLine = await lineOf(S.w, N.installation); await line(c, S.wLine, {'Billed Qty': 0, 'To Bill': 1});
  await match(c, T.need('bill'), S.wNo); await sleep(20000);                          // nothing may change: time for the automation
  await c.rec('Invoices', S.bill, {'Status': 'Draft', 'Purchase Orders': '', 'Total': 1961}); await c.lines('Invoices', S.bill, 'Lines', [{'Product': N.chair, 'Quantity': 10, 'Unit Price': 100}, {'Product': N.desk, 'Quantity': 4, 'Unit Price': 205}]);
  await c.rec('Purchase Order Lines', S.wLine, {'Billed Qty': 0, 'To Bill': 1}); await c.rec('Purchase Orders', S.w, {'Total': 162, 'Bill Count': x => Number(x || 0) === 0}); await c.rec('Purchase Order Lines', S.xChair, {'Billed Qty': 0}); await c.rec('Purchase Order Lines', S.xDesk, {'Billed Qty': 0}); await c.rec('Purchase Orders', S.x, {'Bill Count': x => Number(x || 0) === 0, 'Total': 1940});
}, {limit: 330});
await T.step(4, async c => { await match(c, T.need('bill'), S.xNo); await matched(c); }, {limit: 330});
await T.step(5, async c => {
  await ems.open('Invoices', T.need('bill'), 'Bills'); const p = await press(c, 'Unmatch'); c.saw('asks: ' + (p.window || '').slice(0, 80));
  await line(c, S.xChair, {'Billed Qty': 0, 'To Bill': 0}, 90); await line(c, S.xDesk, {'Billed Qty': 0, 'To Bill': 0}); await c.until('Purchase Orders', S.x, {'Bill Count': x => Number(x || 0) === 0, 'Total': 1940}, 60); await c.until('Invoices', S.bill, {'Status': 'Draft', 'Purchase Orders': '', 'Total': 1961}, 60);
  c.eq('its lines are back under Bill lines not matched', mine(await matching(N.alpha)), base(1)); await match(c, S.bill, S.xNo); await matched(c);
}, {limit: 420});
await T.step(6, async c => {
  await ems.open('Transfers', T.need('xIn')); await press(c, 'Validate'); await c.until('Transfers', S.xIn, {'Status': 'Done'}, 120);
  await line(c, S.xChair, {'Received Qty': 10, 'Billed Qty': 10, 'To Bill': 0}, 90); await line(c, S.xDesk, {'Received Qty': 4, 'Billed Qty': 4, 'To Bill': 0}); await c.until('Purchase Orders', S.x, {'Receipt Status': 'Fully Received', 'Billing Status': 'Fully Billed'}, 90);
  const m = await matching(N.alpha); c.saw(m.seen); c.eq('lines of X left under Order lines to bill', m.orders.filter(r => r['Order Reference'] === S.xNo).length, 0);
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
// choose another record in a picker that is filled already: its blue name is a link that opens the record, so click beside it
const choose = async (field, name) => {
  const { loc } = await ems.item(field); await loc.scrollIntoViewIfNeeded().catch(() => {}); const sel = loc.locator('.hap-select').first(), inp = sel.locator('input').first(), opts = ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option');
  const b = await sel.boundingBox(); await ems.page.mouse.click(b.x + b.width - 55, b.y + b.height / 2); await sleep(400); let k = -1, texts = [];
  for (const t0 = Date.now(); Date.now() - t0 < 20000; ) { await inp.fill(name); await ems.idle(700, 6000); await sleep(300); texts = await opts.evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim())); k = texts.findIndex(t => t === name); if (k >= 0) break; await inp.fill(''); await sleep(700); }
  if (k < 0) throw new Error(`"${field}" does not offer "${name}": ${texts.slice(0, 8).join(' | ')}`);
  await opts.nth(k).click(); await sleep(400); await ems.closePop(); await ems.idle(600, 5000); return ems.value(field);
};
// a list searched by its own magnifier: the rows it shows then
const search = async (ws, view, word, want = r => r.length < 12) => {
  await ems.list(ws, view); const box = ems.page.locator('.sheetHeader .searchInputComp').first(), ic = box.locator('.icon-search').first(); await ic.waitFor({timeout: 40000}); await ic.click(); await sleep(400);
  await box.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000);
  let r = []; for (const t0 = Date.now(); Date.now() - t0 < 20000; await sleep(1000)) { r = await ems.listRows(); if (Array.isArray(r) && want(r)) break; } return Array.isArray(r) ? r : [];
};
const cents = v => Math.round(Number(String(v ?? '').replace(/[^\d.-]/g, '')) * 100) / 100;
// the page Purchase › Purchase Matching: all lines of the vendor in both lists, over all their pages (the lists draw only the rows in sight)
const matching = async vendor => {
  const id = '6b2a053f234ba14d93ba64ed', sec = JSON.parse(process.getBuiltinModule('fs').readFileSync(L.SNAP + '/pagesection.json'))[id]; await ems.go(`/app/${L.APP}/${sec}/${id}`);
  const p = ems.page, tables = p.locator('.sheetViewTable'); for (const t0 = Date.now(); Date.now() - t0 < 45000 && (await tables.count()) < 2; ) await sleep(500); await ems.idle(1500, 12000); await sleep(1500);
  const read = n => p.evaluate(n => { const el = document.querySelectorAll('.sheetViewTable')[n]; if (!el) return []; const t = e => (e.innerText || '').replace(/\s+/g, ' ').trim(), cols = {}, out = {}; el.querySelectorAll('.columnHead').forEach(h => { const id = (h.className.match(/control-head-([0-9a-z]+)/) || [])[1]; if (id) cols[id] = (h.querySelector('.text') || h).getAttribute('title') || t(h); });
    el.querySelectorAll('[class*="control-val-"]').forEach(c => { const id = (c.className.match(/control-val-([0-9a-z]+)/) || [])[1], r = (c.className.match(/\brow-(\d+)\b/) || [])[1]; if (cols[id] && r !== undefined) (out[r] = out[r] || {})[cols[id]] = t(c); }); return Object.entries(out); }, n);
  const res = []; for (const n of [0, 1]) {
    const all = [], b = await tables.nth(n).boundingBox(), next = p.locator('.icon-arrow-right-border').nth(n);
    for (let page = 0; page < 12; page++) {
      const got = {}; let was = -1; for (let turn = 0; turn < 14; turn++) { for (const [r, x] of await read(n)) if (Object.values(x).some(Boolean)) got[r] = x; const k = Object.keys(got).length; if (k === was && turn > 1) break; was = k; await p.mouse.move(b.x + 200, b.y + 250); await p.mouse.wheel(0, 420); await sleep(450); }
      all.push(...Object.values(got)); const first = JSON.stringify((await read(n))[0] || ''); if (Object.keys(got).length < 50 || !(await next.isVisible().catch(() => false))) break; await next.click().catch(() => {}); await sleep(1200); await ems.idle(900, 7000); if (JSON.stringify((await read(n))[0] || '') === first) break;
    }
    res.push(all);
  }
  const pick = (r, f) => r.filter(x => x[f] === vendor); return {orders: pick(res[0], 'Vendor'), bills: pick(res[1], 'Customer / Vendor'), seen: `${res[0].length} order lines, ${res[1].length} bill lines read`};
};
// an order for Alpha, saved, priced and confirmed; with goods it has one receipt
const order = async (c, key, ref, lines, want, goods = true) => {
  if (!S[key]) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name(ref)}); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('order ' + ref, r); S[key] = r.rowId; }
  await c.until('Purchase Orders', T.need(key), want, 90); S[key + 'No'] = (await api.get('Purchase Orders', S[key], ['Order Reference']))['Order Reference'];
  if ((await api.get('Purchase Orders', S[key], ['Status'])).Status !== 'Purchase Order') { await ems.open('Purchase Orders', S[key]); await press(c, 'Confirm Order'); } await c.until('Purchase Orders', S[key], {'Status': 'Purchase Order'}, 90);
  if (goods) { const r = await wait(() => api.related('Purchase Orders', S[key], 'Receipts', ['Reference'])); c.eq('receipts', r.length, 1); S[key + 'In'] = r[0] && r[0]._rowid; await c.until('Transfers', T.need(key + 'In'), {'Status': 'Ready'}, 90); }
};
// a vendor bill typed from paper: Invoicing › Invoices › Bills › + New
const typeBill = async (c, key, ref, lines) => {
  if (S[key]) return; await fresh('Invoices', 'Bills'); await ems.fill({'Type': 'Vendor Bill', 'Customer / Vendor': N.alpha, 'Invoice Date': T.day(0), 'Customer Reference': T.name(ref)}); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved('bill ' + ref, r); S[key] = r.rowId;
};
// Purchase Matching (or Add to Purchase Order) on the bill: choose the order in its window
const match = async (c, bill, no, button = 'Purchase Matching') => {
  await ems.open('Invoices', bill, 'Bills'); await ems.press(button, {confirm: false}); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last(); await w.locator('.customFormItem').first().waitFor({timeout: 30000}); await ems.idle(500, 5000);
  const got = await ems.fill({'Order to match': no}); c.has(`${button}: the order chosen`, got['Order to match'], no); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/}).filter({hasText: /\S/}).last().click();
  const m = await ems.watch(2000); await w.waitFor({state: 'hidden', timeout: 15000}).catch(() => {}); c.ok(`${button}: no error`, !(await ems.formErrors().catch(() => [])).length, m.join(' ')); c.saw(`message: ${m.join(' ').slice(0, 200) || 'none seen in this browser'}`); await ems.idle(600, 5000);
};
const line = async (c, id, want, secs = 60) => c.until('Purchase Order Lines', id, want, secs);
// how many draft bill lines "chair 10" and "desk 4" of Alpha stand under Bill lines not matched (others may have some too: S.base is what stood there before)
const mine = m => [`${N.chair} 10`, `${N.desk} 4`].map(k => m.bills.filter(r => r.Invoice === 'Draft' && `${r.Product} ${cents(r.Quantity)}` === k).length).join(' and ');
const base = plus => (S.base || '0 and 0').split(' and ').map(x => Number(x) + plus).join(' and ');
const entry = async id => (await api.related('Invoices', id, 'Items', ['Account', 'Debit', 'Credit'])).map(x => `${x.Account} ${cents(x.Debit)}/${cents(x.Credit)}`).sort().join(' ; ');
await T.step(7, async c => {
  const id = T.need('bill'); if ((await api.related('Invoices', id, 'Lines', ['Product'])).length < 3) { await ems.open('Invoices', id, 'Bills'); await ems.addRow('Lines', {'Product': N.installation, 'Quantity': 1, 'Unit Price': 150}); const r = await ems.save(); c.saved('the line for the installation', r); }
  await c.until('Invoices', id, {'Untaxed Amount': 1970, 'Tax': 153, 'Total': 2123, 'Status': 'Draft'}, 90); await c.lines('Invoices', id, 'Lines', [{'Product': N.installation, 'Quantity': 1, 'Unit Price': 150, 'Taxes': '8% S'}], {exact: false, secs: 30});
  if ((await api.related('Purchase Orders', S.x, 'Order Lines', ['Product'])).length < 3) await match(c, id, S.xNo, 'Add to Purchase Order');
  await c.lines('Purchase Orders', S.x, 'Order Lines', [{'Product': N.chair, 'Quantity': 10}, {'Product': N.desk, 'Quantity': 4}, {'Product': N.installation, 'Quantity': 1, 'Unit Price': 150, 'Taxes': '8% S'}], {secs: 90});
  const l = await lineOf(S.x, N.installation); await line(c, l, {'Billed Qty': 1, 'To Bill': 0}, 90); await c.until('Purchase Orders', S.x, {'Total': 2102, 'Billing Status': 'Fully Billed', 'Bill Count': 1}, 90); await c.rec('Invoices', id, {'Total': 2123, 'Purchase Orders': S.xNo});
}, {limit: 330});
await T.step(8, async c => {
  const id = T.need('bill'); await ems.open('Invoices', id, 'Bills'); await press(c, 'Confirm'); await c.until('Invoices', id, {'Status': 'Posted', 'Number': /\d/, 'Total': 2123, 'Amount Due': 2123, 'Untaxed Amount': 1970, 'Tax': 153}, 120);
  const it = await wait(async () => { const x = await api.related('Invoices', id, 'Items', ['Account', 'Debit', 'Credit']); return x.length > 1 ? x : null; }, 60), sum = k => cents(it.reduce((a, x) => a + Number(x[k] || 0), 0)), txt = await entry(id); c.saw(txt);
  c.eq('debit: cost and tax together', sum('Debit'), 2123); c.eq('sum of credit', sum('Credit'), 2123); c.ok('the vendor on 440100', it.some(x => /440100/.test(x.Account) && Number(x.Credit) === 2123), txt);
}, {limit: 240});
await T.step(9, async c => {
  await order(c, 'v', 'Q-06v', [{'Product': N.chair, 'Quantity': 5}], {'Untaxed Amount': 500, 'Taxes': 50, 'Total': 550}); S.vLine = await lineOf(S.v, N.chair);
  if ((await api.get('Transfers', S.vIn, ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.vIn); await press(c, 'Validate'); } await c.until('Transfers', S.vIn, {'Status': 'Done'}, 120);
  await typeBill(c, 'bill2', 'INV-06v', [{'Product': N.chair, 'Quantity': 5, 'Unit Price': 105}]); await c.until('Invoices', T.need('bill2'), {'Untaxed Amount': 525, 'Tax': 52.5, 'Total': 577.5}, 90);
  if ((await api.get('Invoices', S.bill2, ['Status'])).Status === 'Draft') { await ems.open('Invoices', S.bill2, 'Bills'); await press(c, 'Confirm'); } S.bill2No = (await c.until('Invoices', S.bill2, {'Status': 'Posted', 'Number': /\d/, 'Total': 577.5, 'Purchase Orders': ''}, 120)).Number;
  await line(c, S.vLine, {'Received Qty': 5, 'Billed Qty': 0, 'To Bill': 5}); await c.until('Purchase Orders', S.v, {'Billing Status': 'Waiting Bills'}, 60);
  const m = await matching(N.alpha); c.saw(m.seen); c.eq('the line of the posted bill under Bill lines not matched', m.bills.filter(r => r.Invoice === S.bill2No).map(r => `${r.Product} ${cents(r.Quantity)}`).join(' + '), `${N.chair} 5`);
}, {limit: 420});
await T.step(10, async c => {
  const id = T.need('bill2'), before = await entry(id); c.saw('journal items: ' + before);
  const look = async (label, qty, status, no) => { await line(c, S.vLine, {'Billed Qty': qty, 'To Bill': 5 - qty}, 90); await c.until('Purchase Orders', S.v, {'Billing Status': status}, 60); await c.until('Invoices', id, {'Status': 'Posted', 'Total': 577.5, 'Amount Due': 577.5, 'Number': S.bill2No, 'Purchase Orders': no}, 60); c.eq(label + ': the same journal items', await entry(id), before); };
  await match(c, id, S.vNo); await look('matched', 5, 'Fully Billed', S.vNo); await ems.open('Invoices', id, 'Bills'); await press(c, 'Unmatch'); await look('after Unmatch', 0, 'Waiting Bills', ''); await match(c, id, S.vNo); await look('matched again', 5, 'Fully Billed', S.vNo);
}, {limit: 420});
