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
// Duplicate on a request: gives back the id of the copy (the newest request of the vendor that carries the table and was not there before)
const copyOf = async (c, id, vendor) => {
  const had = (await api.find('Purchase Orders', '', ['Order Reference'], {where: {'Vendor': vendor}, pageSize: 200})).map(x => x._rowid);
  await ems.open('Purchase Orders', id); const p = await press(c, 'Duplicate'); c.saw('message: ' + (p.messages || []).join(' ').slice(0, 160));
  const r = await wait(async () => { for (const x of await api.find('Purchase Orders', '', ['Order Reference'], {where: {'Vendor': vendor}, pageSize: 200})) if (!had.includes(x._rowid) && (await api.related('Purchase Orders', x._rowid, 'Order Lines', ['Product'])).some(l => l.Product === S.names.table)) return [x]; return null; }, 90); c.eq('a new request', r.length, 1); return r[0] && r[0]._rowid;
};
S.names = {table: T.name('conference table'), gamma: T.name('Gamma Pte')};
await T.step(1, async c => {
  if (!S.table) { await fresh('Products', 'Products'); await ems.fill({'Name': S.names.table, 'Purchase': 'on', 'Unit': 'Units', 'Category': N.furniture, 'Cost': 200, 'Purchase Taxes': '5% G'}); const r = await ems.submit(); c.saved('table', r); S.table = r.rowId; }
  await c.rec('Products', S.table, {'Name': S.names.table, 'Purchase': 'on', 'Unit': 'Units', 'Cost': 200, 'Purchase Taxes': '5% G', 'On Hand': x => Number(x || 0) === 0}); await c.lines('Products', S.table, 'Variants', [{}], {secs: 60});
  if (!S.gamma) { await fresh('Contacts', 'Vendors'); await ems.fill({'Name': S.names.gamma, 'Country': 'Singapore', 'Vendor Payment Terms': '30 Days', 'Supplier Currency': 'USD'}); const r = await ems.submit(); c.saved('Gamma', r); S.gamma = r.rowId; }
  await c.rec('Contacts', S.gamma, {'Name': S.names.gamma, 'Country': 'Singapore', 'Vendor Payment Terms': '30 Days', 'Supplier Currency': 'USD', 'Email': ''});
}, {limit: 200});
await T.step(2, async c => {
  if (!S.r1) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name('Q-04'), 'Source': 'Office move'}); await ems.addRow('Order Lines', {'Product': S.names.table, 'Quantity': 20, 'Unit Price': 210}); const r = await ems.submit(); c.saved('request 1', r); S.r1 = r.rowId; }
  await sleep(15000);                                                            // time for the automation that fills in prices: it must leave the typed one
  const g = await c.until('Purchase Orders', S.r1, {'Status': 'RFQ', 'Untaxed Amount': 4200, 'Taxes': 210, 'Total': 4410, 'Order Reference': /^P\d+/}, 60); S.r1No = g['Order Reference'];
  await c.lines('Purchase Orders', S.r1, 'Order Lines', [{'Product': S.names.table, 'Quantity': 20, 'Unit Price': 210, 'Taxes': '5% G'}]);
}, {limit: 200});
await T.step(3, async c => {
  if (!S.r2) S.r2 = await copyOf(c, T.need('r1'), B.alpha);
  const g = await c.until('Purchase Orders', T.need('r2'), {'Status': 'RFQ', 'Vendor': N.alpha, 'Payment Terms': '30 Days', 'Order Deadline': T.day(0), 'Vendor Reference': '', 'Source': '', 'Untaxed Amount': 4200, 'Taxes': 210, 'Total': 4410, 'Order Reference': /^P\d+/}, 60); S.r2No = g['Order Reference']; c.ok('a number of its own', S.r2No !== S.r1No, `${S.r1No} → ${S.r2No}`);
  const at = Date.parse(g['Order Deadline'].replace(' ', 'T') + '+08:00'); c.ok('Order Deadline is now', Math.abs(Date.now() - at) < 10 * 60e3, g['Order Deadline']);
  await c.lines('Purchase Orders', S.r2, 'Order Lines', [{'Product': S.names.table, 'Quantity': 20, 'Unit Price': 210, 'Taxes': '5% G'}], {secs: 40});
  for (const t of ['Receipts', 'Bills']) c.eq(`${t} of the copy`, (await api.related('Purchase Orders', S.r2, t)).length, 0);
  await c.rec('Purchase Orders', S.r1, {'Status': 'RFQ', 'Vendor Reference': T.name('Q-04'), 'Source': 'Office move', 'Total': 4410});
}, {limit: 240});
await T.step(4, async c => {
  const id = T.need('r2'); await ems.open('Purchase Orders', id); c.eq('vendor chosen', await choose('Vendor', N.beta), N.beta); let r = await ems.save(); c.saved('vendor Beta', r); await c.until('Purchase Orders', id, {'Vendor': N.beta, 'Payment Terms': '15 Days'}, 90);
  await ems.reload(); await ems.editRow('Order Lines', 1, {'Unit Price': 195, 'Discount (%)': 2}); r = await ems.save(); c.saved('the quote of Beta', r); await c.until('Purchase Orders', id, {'Untaxed Amount': 3822, 'Taxes': 191.1, 'Total': 4013.1, 'Payment Terms': '15 Days', 'Status': 'RFQ'}, 60);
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
// Duplicate on a request: gives back the id of the copy (the newest request of the vendor that carries the table and was not there before)
const copyOf = async (c, id, vendor) => {
  const had = (await api.find('Purchase Orders', '', ['Order Reference'], {where: {'Vendor': vendor}, pageSize: 200})).map(x => x._rowid);
  await ems.open('Purchase Orders', id); const p = await press(c, 'Duplicate'); c.saw('message: ' + (p.messages || []).join(' ').slice(0, 160));
  const r = await wait(async () => { for (const x of await api.find('Purchase Orders', '', ['Order Reference'], {where: {'Vendor': vendor}, pageSize: 200})) if (!had.includes(x._rowid) && (await api.related('Purchase Orders', x._rowid, 'Order Lines', ['Product'])).some(l => l.Product === S.names.table)) return [x]; return null; }, 90); c.eq('a new request', r.length, 1); return r[0] && r[0]._rowid;
};
await T.step(5, async c => {
  if (!S.r3) S.r3 = await copyOf(c, T.need('r1'), B.alpha); const id = T.need('r3');
  if ((await api.get('Purchase Orders', id, ['Vendor'])).Vendor !== S.names.gamma) { await ems.open('Purchase Orders', id); c.eq('vendor chosen', await choose('Vendor', S.names.gamma), S.names.gamma); const r = await ems.save(); c.saved('vendor Gamma', r); }
  await c.until('Purchase Orders', id, {'Vendor': S.names.gamma, 'Currency': 'USD', 'Payment Terms': '30 Days', 'Fiscal Position': 'Foreign Trade'}, 90);
  await ems.reload(); await ems.editRow('Order Lines', 1, {'Unit Price': 48}); const r = await ems.save(); c.saved('the quote of Gamma', r);
  const usd = (await api.find('Currencies', 'USD', ['Currency'])).find(x => x.Currency === 'USD'), rates = (await api.find('Currency Rates', '', ['Date', 'MYR per Unit'], {where: {'Currency': usd._rowid}, pageSize: 200})).filter(x => String(x.Date).slice(0, 10) <= T.day(0)).sort((a, b) => String(b.Date).localeCompare(String(a.Date)));
  S.rate = Number(rates[0]['MYR per Unit']); c.saw(`newest USD rate: ${S.rate} of ${rates[0].Date}`);
  const g = await c.until('Purchase Orders', id, {'Untaxed Amount': 960, 'Taxes': 0, 'Total': 960, 'Currency': 'USD', 'Currency Rate': x => Math.abs(Number(x) - S.rate) < 0.00005, 'Total (MYR)': x => Math.abs(Number(x) - 960 * S.rate) < 0.011, 'Order Reference': /^P\d+/}, 90); S.r3No = g['Order Reference'];
  await c.lines('Purchase Orders', id, 'Order Lines', [{'Product': S.names.table, 'Quantity': 20, 'Unit Price': 48, 'Taxes': ''}], {secs: 40}); await ems.reload(); await c.form({'Currency': 'USD', 'Fiscal Position': 'Foreign Trade'});
}, {limit: 330});
await T.step(6, async c => {
  const W = {ws: 'Purchase Order Lines'}; await ems.open('Purchase Orders', T.need('r1')); await ems.openRow('Order Lines', 1); let own = ''; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !own; await sleep(800)) own = await ems.value('Price to Compare (MYR)', W) || ''; c.eq('Price to Compare (MYR)', own, 210);
  let t = ''; for (const t0 = Date.now(); Date.now() - t0 < 30000 && !(t.includes(N.beta) && t.includes(S.names.gamma)); await sleep(1000)) { const it = await ems.item('The Same Product on Other Orders', W); await it.loc.scrollIntoViewIfNeeded().catch(() => {}); t = (await it.loc.innerText().catch(() => '')).replace(/\s+/g, ' '); }
  c.saw(t.slice(0, 330)); const b = t.indexOf(N.beta), g = t.indexOf(S.names.gamma), money = x => x.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  c.ok('Beta first, then Gamma', b >= 0 && g > b, `${b} < ${g}`); c.has('the offer of Beta in ringgit', t, '191.10'); c.has('the offer of Gamma in ringgit', t, money(Math.round(48 * S.rate * 100) / 100)); c.not('the own order', t, S.r1No);
}, {limit: 150});
await T.step(7, async c => {
  const r = await search('Purchase Order Lines', 'Compare Prices', S.names.table, x => x.length > 0 && x.length < 5), txt = r.map(x => `${x.Vendor || ''} ${x['Price to Compare (MYR)']}`).join(' ; '); c.saw(txt || JSON.stringify(r).slice(0, 200)); c.eq('lines side by side', r.length, 3);
  c.ok('the cheapest first', JSON.stringify(r.map(x => cents(x['Price to Compare (MYR)']))) === JSON.stringify([191.1, Math.round(48 * S.rate * 100) / 100, 210]), txt);
}, {limit: 120});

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
await T.step(8, async c => {
  const id = T.need('r2'); await ems.open('Purchase Orders', id); if ((await api.get('Purchase Orders', id, ['Status'])).Status !== 'Purchase Order') await press(c, 'Confirm Order'); await c.until('Purchase Orders', id, {'Status': 'Purchase Order', 'Total': 4013.1}, 90);
  const r = await wait(() => api.related('Purchase Orders', id, 'Receipts', ['Reference'])); c.eq('receipts', r.length, 1); S.in2 = r[0]._rowid; await c.until('Transfers', S.in2, {'Status': 'Ready', 'Source Document': S.r2No}, 90); await c.lines('Transfers', S.in2, 'Operations', [{'Product': S.names.table, 'Demand': 20}], {secs: 40});
  for (const k of ['r1', 'r3']) await c.rec('Purchase Orders', S[k], {'Status': 'RFQ'});
}, {limit: 240});
await T.step(9, async c => {
  for (const k of ['r1', 'r3']) { if ((await api.get('Purchase Orders', T.need(k), ['Status'])).Status === 'Cancelled') continue; await ems.open('Purchase Orders', S[k]); const p = await press(c, 'Cancel'); c.saw('asks: ' + (p.window || '').slice(0, 90)); await c.until('Purchase Orders', S[k], {'Status': 'Cancelled'}, 90); }
  let n = -1; for (const t0 = Date.now(); Date.now() - t0 < 60000 && n !== 0; await sleep(3000)) n = (await search('Purchase Order Lines', 'Compare Prices', S.names.table, x => x.length < 5)).filter(x => Object.values(x).some(v => v.includes(S.names.table))).length; c.eq('lines of the table left in Compare Prices', n, 0);
  await c.rec('Purchase Orders', S.r2, {'Status': 'Purchase Order', 'Total': 4013.1}); await c.rec('Transfers', S.in2, {'Status': 'Ready'});
}, {limit: 300});
await T.step(10, async c => {
  if (!S.r4) { await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.beta}); await ems.addRow('Order Lines', {'Product': S.names.table, 'Quantity': 5}); const r = await ems.submit(); c.saved('the next request', r); S.r4 = r.rowId; }
  await c.until('Purchase Orders', S.r4, {'Status': 'RFQ', 'Untaxed Amount': 955.5, 'Taxes': 47.78, 'Total': 1003.28}, 90); const l = await lineOf(S.r4, S.names.table); await c.rec('Purchase Order Lines', l, {'Quantity': 5, 'Unit Price': 195, 'Discount (%)': 2});
  await ems.open('Purchase Orders', S.r4); await press(c, 'Cancel'); await c.until('Purchase Orders', S.r4, {'Status': 'Cancelled'}, 90);            // the need is put off
}, {limit: 280});
