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
// the request must show these figures, its chair line this price, and its Expected Arrival = Order Deadline + days
const figures = async (c, id, want, days, secs = 90) => {
  await c.until('Purchase Orders', id, want, secs); if (days === undefined) return; const g = await api.get('Purchase Orders', id, ['Order Deadline']);
  await c.until('Purchase Orders', id, {'Expected Arrival': plus(g['Order Deadline'], days)}, secs);
};
const changeLine = async (c, id, n, v, label) => { await ems.open('Purchase Orders', id); await ems.editRow('Order Lines', n, v); const r = await ems.save(); c.saved(label, r); };
S.names = {cosy: T.name('Cosy Seats'), shelf: T.name('bookshelf')};
await T.step(1, async c => {
  if (!S.cosy) { await fresh('Contacts', 'Vendors'); await ems.fill({'Name': S.names.cosy, 'Country': 'Malaysia', 'State': 'Selangor', 'Vendor Payment Terms': '15 Days'}); const r = await ems.submit(); c.saved('Cosy Seats', r); S.cosy = r.rowId; }
  if (!S.price) { await fresh('Vendor Pricelists', 'All'); await ems.fill({'Vendor': S.names.cosy, 'Product': N.chair, 'Quantity': 1, 'Unit Price': 96, 'Delivery Lead Time': 4}); const r = await ems.submit(); c.saved('its price', r); S.price = r.rowId; }
  if (!S.shelf) { await fresh('Products', 'Products'); await ems.fill({'Name': S.names.shelf, 'Purchase': 'on', 'Unit': 'Units', 'Cost': 150, 'Purchase Taxes': '10% G'}); const r = await ems.submit(); c.saved('bookshelf', r); S.shelf = r.rowId; }
  await c.rec('Contacts', S.cosy, {'Vendor Payment Terms': '15 Days', 'Email': ''}); await c.rec('Vendor Pricelists', S.price, {'Vendor': S.names.cosy, 'Product': N.chair, 'Unit Price': 96, 'Delivery Lead Time': 4, 'Vendor Product Code': '', 'Vendor Product Name': ''});
  await c.rec('Products', S.shelf, {'Purchase': 'on', 'Unit': 'Units', 'Cost': 150, 'Purchase Taxes': '10% G'}); await c.lines('Products', S.shelf, 'Variants', [{}], {secs: 60}); c.eq('vendor prices of the bookshelf', (await api.related('Products', S.shelf, 'Vendors')).length, 0);
  await ems.open('Products', B.chair); await ems.tab('Inventory'); let v = []; for (const t0 = Date.now(); Date.now() - t0 < 30000 && !v.includes(S.names.cosy); await sleep(1000)) v = (await ems.rows('Vendors').catch(() => [])).map(x => x.Vendor); c.ok('Cosy Seats beside Alpha under Vendors', v.includes(S.names.cosy) && v.includes(N.alpha), v.join(' ; '));
}, {limit: 240});
await T.step(2, async c => {
  if (!S.rfq) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name('Q-05a')}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 10}); const r = await ems.submit(); c.saved('request', r); S.rfq = r.rowId; }
  await figures(c, S.rfq, {'Status': 'RFQ', 'Untaxed Amount': 1000, 'Taxes': 100, 'Total': 1100}, 7); S.line = await lineOf(S.rfq, N.chair); await c.rec('Purchase Order Lines', S.line, {'Unit Price': 100, 'Discount (%)': x => Number(x || 0) === 0, 'Description': /ALP-CH01/});
}, {limit: 240});
await T.step(3, async c => {
  const id = T.need('rfq'); if ((await api.get('Purchase Orders', id, ['Vendor'])).Vendor !== S.names.cosy) { await ems.open('Purchase Orders', id); c.eq('vendor chosen', await choose('Vendor', S.names.cosy), S.names.cosy); const r = await ems.save(); c.saved('the other vendor', r); }
  await figures(c, id, {'Vendor': S.names.cosy, 'Payment Terms': '15 Days', 'Untaxed Amount': 960, 'Taxes': 96, 'Total': 1056}, 4); await c.until('Purchase Order Lines', S.line, {'Unit Price': 96, 'Description': x => !/ALP-CH01/.test(x)}, 40);
}, {limit: 240});
await T.step(4, async c => {
  const id = T.need('rfq'); if ((await api.get('Purchase Orders', id, ['Vendor'])).Vendor !== N.alpha) { await ems.open('Purchase Orders', id); c.eq('vendor chosen', await choose('Vendor', N.alpha), N.alpha); await ems.editRow('Order Lines', 1, {'Quantity': 60}); const r = await ems.save(); c.saved('Alpha again, 60 chairs', r); }
  await figures(c, id, {'Vendor': N.alpha, 'Payment Terms': '30 Days', 'Untaxed Amount': 5130, 'Taxes': 513, 'Total': 5643}, 14); await c.until('Purchase Order Lines', S.line, {'Quantity': 60, 'Unit Price': 90, 'Discount (%)': 5}, 40);
}, {limit: 240});
await T.step(5, async c => {
  const id = T.need('rfq'); await changeLine(c, id, 1, {'Unit Price': 88}, 'the typed price'); await c.until('Purchase Order Lines', S.line, {'Unit Price': 88, 'Quantity': 60}, 40); await sleep(8000);
  await changeLine(c, id, 1, {'Quantity': 55}, '55 chairs'); await sleep(20000);                 // time for the automation that fills in prices: it must leave the typed one
  await figures(c, id, {'Untaxed Amount': 4598, 'Taxes': 459.8, 'Total': 5057.8}, 14, 60); await c.rec('Purchase Order Lines', S.line, {'Quantity': 55, 'Unit Price': 88, 'Discount (%)': 5});
}, {limit: 240});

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
// the request must show these figures, its chair line this price, and its Expected Arrival = Order Deadline + days
const figures = async (c, id, want, days, secs = 90) => {
  await c.until('Purchase Orders', id, want, secs); if (days === undefined) return; const g = await api.get('Purchase Orders', id, ['Order Deadline']);
  await c.until('Purchase Orders', id, {'Expected Arrival': plus(g['Order Deadline'], days)}, secs);
};
const changeLine = async (c, id, n, v, label) => { await ems.open('Purchase Orders', id); await ems.editRow('Order Lines', n, v); const r = await ems.save(); c.saved(label, r); };
await T.step(6, async c => {
  const id = T.need('rfq'); if ((await api.related('Purchase Orders', id, 'Order Lines', ['Product'])).length < 2) { await ems.open('Purchase Orders', id); await ems.addRow('Order Lines', {'Product': S.names.shelf, 'Quantity': 1}); const r = await ems.save(); c.saved('the bookshelf', r); }
  await figures(c, id, {'Untaxed Amount': 4748, 'Taxes': 474.8, 'Total': 5222.8}, 0); S.line2 = await lineOf(id, S.names.shelf); await c.rec('Purchase Order Lines', S.line2, {'Unit Price': 150, 'Taxes': '10% G'});
  const g = await api.get('Purchase Orders', id, ['Order Deadline']); await c.until('Purchase Order Lines', S.line, {'Expected Arrival': plus(g['Order Deadline'], 14)}, 40); await c.until('Purchase Order Lines', S.line2, {'Expected Arrival': plus(g['Order Deadline'], 0)}, 40);
}, {limit: 330});
await T.step(7, async c => {
  const id = T.need('rfq'); await ems.open('Purchase Orders', id); let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 30000 && i < 0; await sleep(1000)) i = (await ems.rows('Order Lines')).findIndex(x => Object.values(x).some(v => v.includes(S.names.shelf)));
  if (i >= 0) { await ems.deleteRow('Order Lines', i + 1); const r = await ems.save(); c.saved('line deleted', r); }
  await c.lines('Purchase Orders', id, 'Order Lines', [{'Product': N.chair, 'Quantity': 55}], {secs: 40}); await figures(c, id, {'Untaxed Amount': 4598, 'Taxes': 459.8, 'Total': 5057.8}, 14);
}, {limit: 300});
await T.step(8, async c => {
  const id = T.need('rfq'); await ems.open('Purchase Orders', id); c.eq('chosen', await choose('Fiscal Position', 'Foreign Trade'), 'Foreign Trade'); let r = await ems.save(); c.saved('Foreign Trade', r);
  await c.until('Purchase Orders', id, {'Fiscal Position': 'Foreign Trade', 'Untaxed Amount': 4598, 'Taxes': 0, 'Total': 4598}, 90); await c.until('Purchase Order Lines', S.line, {'Taxes': ''}, 30);
  await ems.open('Purchase Orders', id); c.eq('chosen', await choose('Fiscal Position', 'MY Domestic'), 'MY Domestic'); r = await ems.save(); c.saved('MY Domestic', r);
  await c.until('Purchase Orders', id, {'Fiscal Position': 'MY Domestic', 'Untaxed Amount': 4598, 'Taxes': 459.8, 'Total': 5057.8}, 90); await c.until('Purchase Order Lines', S.line, {'Taxes': '10% G'}, 30);
}, {limit: 300});
await T.step(9, async c => {
  const id = T.need('rfq'), day = T.day(30); await ems.open('Purchase Orders', id); await ems.fill({'Expected Arrival': `${day} 09:00`}); const r = await ems.save(); c.saved('the typed day', r); const at = new RegExp('^' + day + '.09:00');
  await c.until('Purchase Orders', id, {'Expected Arrival': at}, 40); await c.until('Purchase Order Lines', S.line, {'Expected Arrival': at}, 90);
  await changeLine(c, id, 1, {'Quantity': 40}, '40 chairs'); await c.until('Purchase Order Lines', S.line, {'Quantity': 40}, 40); await sleep(30000);        // time for the automations: they must leave what was typed
  await c.rec('Purchase Orders', id, {'Expected Arrival': at}); await c.rec('Purchase Order Lines', S.line, {'Expected Arrival': at, 'Unit Price': 88, 'Discount (%)': 5});    // with a typed price the discount stays too, as in Odoo 19 (purchase_order_line.py: the line is not priced again)
  await c.rec('Purchase Orders', id, {'Untaxed Amount': 3344, 'Taxes': 334.4, 'Total': 3678.4}); await ems.reload(); await c.form({'Expected Arrival': new RegExp('^' + day.split('-').reverse().join('/') + ' 09:00')});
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
// the request must show these figures, its chair line this price, and its Expected Arrival = Order Deadline + days
const figures = async (c, id, want, days, secs = 90) => {
  await c.until('Purchase Orders', id, want, secs); if (days === undefined) return; const g = await api.get('Purchase Orders', id, ['Order Deadline']);
  await c.until('Purchase Orders', id, {'Expected Arrival': plus(g['Order Deadline'], days)}, secs);
};
const changeLine = async (c, id, n, v, label) => { await ems.open('Purchase Orders', id); await ems.editRow('Order Lines', n, v); const r = await ems.save(); c.saved(label, r); };
// the open requests: Requests for Quotation, RFQ and RFQ Sent chosen in the filter above the list, then a word searched: how many rows
const open = async word => {
  await ems.list('Purchase Orders', 'Requests for Quotation'); const chip = t => ems.page.getByText(t, {exact: true}).filter({visible: true}).first(); await ems.page.locator('.sheetHeader .searchInputComp .icon-search').first().waitFor({timeout: 40000});
  for (const t of ['RFQ', 'RFQ Sent']) { await chip(t).click(); await sleep(1200); } await ems.idle(900, 8000);
  const st = async () => { const r = await ems.listRows(); return Array.isArray(r) ? r.map(x => x.Status) : []; }; const s = await wait(async () => { const x = await st(); return x.length && x.every(v => /^RFQ( Sent)?$/.test(v)) ? x : null; }, 25);
  const box = ems.page.locator('.sheetHeader .searchInputComp').first(); await box.locator('.icon-search').first().click(); await sleep(400); await box.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(2000); await ems.idle(900, 9000);
  let r = []; for (const t0 = Date.now(); Date.now() - t0 < 12000; await sleep(1000)) { r = await ems.listRows(); if (Array.isArray(r) && r.length < 3) break; } return {statuses: [...new Set(s)].join(', '), rows: Array.isArray(r) ? r.length : -1};
};
await T.step(10, async c => {
  if (!S.rfq2) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name('Q-05b'), 'Order Deadline': '2026-11-15 09:00'}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 10}); const r = await ems.submit(); c.saved('the order given by phone', r); S.rfq2 = r.rowId; }
  await c.until('Purchase Orders', S.rfq2, {'Order Deadline': '2026-11-15', 'Untaxed Amount': 700, 'Taxes': 70, 'Total': 770, 'Expected Arrival': '2026-11-18'}, 90); const l = await lineOf(S.rfq2, N.chair); await c.rec('Purchase Order Lines', l, {'Unit Price': 70, 'Discount (%)': x => Number(x || 0) === 0});
}, {limit: 200});
await T.step(11, async c => {
  await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor Reference': T.name('Q-05c')}); let r = await ems.submit(); c.refused('no vendor', r, /Vendor/);
  await ems.fill({'Vendor': N.alpha}); await ems.addRow('Order Lines', {}); r = await ems.submit(); c.refused('a line without a product', r); c.saw('it says: ' + [...r.errors, ...r.messages].join(' · ').slice(0, 260));
  const ids = await (await ems.item('Order Lines')).loc.locator('[class*="control-val-"][class*="rror"]').evaluateAll(es => es.filter(e => e.offsetWidth > 0).map(e => (e.className.toString().match(/control-val-([0-9a-z]+)/) || [])[1])), F = L.wsMeta('Purchase Order Lines').controls;
  c.eq('cells marked red', [...new Set(ids)].map(i => (F.find(f => f.controlId === i) || {}).controlName).sort().join(', '), 'Product, Unit'); c.has('above the table', (await (await ems.item('Order Lines')).loc.innerText()).replace(/\s+/g, ' '), 'Please enter correct Order Lines'); await ems.cancelNew();
  c.eq('requests made', (await api.find('Purchase Orders', T.name('Q-05c'), ['Order Reference'])).length, 0);
}, {limit: 200});
await T.step(12, async c => {
  const refs = [['rfq', 'Q-05a'], ['rfq2', 'Q-05b']]; const x = (await api.get('Purchase Orders', T.need('rfq'), ['Status'])).Status === 'RFQ' ? await open(T.name('Q-05a')) : null; if (x) { c.eq('statuses shown by the filter', x.statuses, /^RFQ(, RFQ Sent)?$|^RFQ Sent, RFQ$/); c.eq('found before the Cancel', x.rows, 1); }
  for (const [k] of refs) { if ((await api.get('Purchase Orders', T.need(k), ['Status'])).Status === 'Cancelled') continue; await ems.open('Purchase Orders', S[k]); await press(c, 'Cancel'); await c.until('Purchase Orders', S[k], {'Status': 'Cancelled'}, 90); }
  for (const [, ref] of refs) c.eq(`${ref} among the open requests`, (await open(T.name(ref))).rows, 0);
}, {limit: 300});
