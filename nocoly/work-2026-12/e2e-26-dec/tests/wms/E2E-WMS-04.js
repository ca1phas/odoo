// ═══ part 1
const page1 = ems.page;
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { await ems.startNew(ws, view); await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
// the button + of a table of related records: do the work in the window of the new line
const newLine = async (table, child, work) => {
  const keep = ems.cur, { loc } = await ems.item(table), n = await page1.locator('.workSheetNewRecord:visible').count(); await loc.scrollIntoViewIfNeeded().catch(() => {}); await loc.locator('button, .Button, span').filter({has: page1.locator('.icon-plus, .icon-add')}).first().click();
  for (const t0 = Date.now(); Date.now() - t0 < 20000 && await page1.locator('.workSheetNewRecord:visible').count() <= n; await sleep(200)); await page1.locator('.workSheetNewRecord:visible').last().locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000); ems.cur = L.wsMeta(child); try { return await work(); } finally { ems.cur = keep; }
};
// a click on a line of a table opens the window of that line
const openLine = async (table, child, word) => {
  const good = typeof word === 'function' ? word : x => Object.values(x).some(v => v === word); let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 40000 && i < 0; await sleep(1000)) i = (await ems.rows(table).catch(() => [])).findIndex(good);
  if (i < 0) throw new Error(`no such line under ${table}`);
  const { loc } = await ems.item(table), q = L.fieldOf(L.wsMeta(child), child === 'Stock Moves' ? 'Demand' : 'Quantity').controlId; await loc.locator(`[class*="control-val-${q}"].row-${i}`).first().click();
  const w = page1.locator('.workSheetRecordInfo:visible').last(); await w.locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return w;
};
const shutLine = async () => { await page1.locator('.workSheetRecordInfo:visible .recordHeader .icon-close').last().click(); await sleep(700); await ems.idle(400, 4000); };
// change one line in its window, as a user does
const editLine = async (c, table, child, word, values) => { await openLine(table, child, word);
  // a line that the app has just made gets its Date a moment later (on a busy day more than a minute), and without it the form cannot be saved: open it again when it is there
  if (child === 'Stock Move Lines') for (const t0 = Date.now(); Date.now() - t0 < 180000 && (await ems.value('Date', {ws: child}).catch(() => '-')) === ''; ) { await shutLine(); await sleep(6000); await ems.reload(); await openLine(table, child, word); if ((await ems.value('Date', {ws: child}).catch(() => '-')) !== '') c.saw(`the line got its Date only after ${Math.round((Date.now() - t0) / 1000)} s`); }
  await ems.fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
// what a picker offers, without choosing
const offered = async (field, word, opts) => {
  const { loc } = await ems.item(field, opts), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
// the search box of the list itself (the first magnifying glass on the page is the search of the whole app)
const search = async word => { const h = page1.locator('.sheetHeader .searchInputComp').first(); await h.waitFor({timeout: 25000}); if (!(await h.locator('input:visible').count())) { await h.locator('.icon-search').first().click(); await sleep(400); } return ems.listRows(word); };
// the stock lines of one product in the warehouses (as in Odoo vendors, customers and adjustments have lines of their own): {place: [on hand, reserved, free]}
const stock = async name => Object.fromEntries((await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Reserved', 'Free To Use'])).filter(x => x.Product === name && !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location)).map(x => [x.Location, [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]]));
// wait until the stock lines are as wanted: {place: [on hand, reserved, free]}; places with nothing on them do not count
const stockIs = async (c, name, want, secs = 180) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// a button under a menu is now and then not drawn yet when the helper looks for it: look again
const push = async (name, opts) => { for (let i = 0; ; i++) { try { return await ems.press(name, opts); } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const press = async (c, name, opts) => { const p = await push(name, opts); c.ok(`${name}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); return p; };
// a new transfer with its operations, typed on one form as a user does: transfer(c, 'Delivery Orders', customer, [[product, demand], …], {field: value})
const transfer = async (c, type, contact, lines, more = {}) => {
  const B = T.from('E2E-WMS-01').names; await fresh('Transfers', 'All Transfers'); await ems.fill({'Operation Type': /: |^TEST/.test(type) ? type : `${B.main}: ${type}`, 'Contact': contact, ...more}); await ems.idle(500, 4000);
  for (const [product, demand, unit] of lines) await newLine('Operations', 'Stock Moves', async () => { await ems.fill({'Product': product, 'Demand': demand, ...(unit ? {'Unit': unit} : {})}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; });
  const r = await ems.submit(); c.saved(`${type} of ${lines.map(l => l[1]).join(' and ')}`, r); return r.rowId;
};
// a product of this flow; its variant is waited for
const product = async (c, key, v) => {
  const B = T.from('E2E-WMS-01').names; if (!S[key]) { await fresh('Products', 'Products'); await ems.fill({'Name': S.names[key], 'Unit': 'Units', 'Category': B.hardware, ...v}); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; }
  if (!S[key + 'V']) { const r = await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 90}); if (r[0]) S[key + 'V'] = r[0]._rowid; }
};
const st = () => `${T.from('E2E-WMS-01').names.MA}/Stock`, shelf = k => `${st()}/${T.from('E2E-WMS-01').names[k]}`;
const reserved = async (id, name) => (await api.related('Transfers', id, 'Detailed Operations', ['Product', 'Quantity', 'From', 'To', 'Status'])).filter(x => !name || x.Product === name);
// the box Product Availability is a small page of its own inside the form
const availability = async (want, secs = 30) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1000)) { t = (await (await ems.item('Product Availability')).loc.frameLocator('iframe').locator('body').innerText({timeout: 5000}).catch(() => '')).replace(/\s+/g, ' ').trim(); if (want.test(t) || Date.now() - t0 > secs * 1000) return t; } };
// the names of the transfers a view lists, searched by a word
const listed = async (view, word) => { await ems.list('Transfers', view); return (await search(word)).map(x => x.Reference); };
// what a transfer has reserved of a product: {shelf: quantity}. A line of 0 at the transfer's own place stands for what is still missing; it does not count
const linesAre = async (c, id, name, want, secs = 180) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.From] = (o[l.From] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${name.replace(/^TEST 26DEC WMS /, '')}`, lean(o), lean(want)); return o; };
// a radio button that is chosen already is cleared by a second click: choose only what is not chosen yet
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
// the button Add a Product (menu Goods): its picture carries text of its own, so ems.press does not find it by its name; its window makes the operation
const addProduct = async (c, name, demand) => {
  const trg = page1.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn'), li = page1.locator('.hap-dropdown:visible li[role=menuitem][title="Add a Product"]'); let hit = false;
  for (let i = 0; i < await trg.count() && !hit; i++) { if (!(await trg.nth(i).isVisible())) continue; await trg.nth(i).click(); await sleep(600); if (await li.count()) { await li.first().click(); hit = true; } else { await page1.mouse.click(700, 12); await sleep(300); } }
  c.ok('Add a Product is offered', hit); await page1.locator('.workSheetNewRecord:visible .customFormItem, .hap-modal:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000);
  const keep = ems.cur; ems.cur = L.wsMeta('Stock Moves'); try { await ems.fill({'Product': name, 'Demand': demand}); const w = page1.locator('.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible').last(); await w.locator('button, .Button').filter({hasText: /^\s*(OK|Submit|Save|Confirm)\s*$/}).last().click(); await sleep(2500); await ems.idle(800, 9000); } finally { ems.cur = keep; }
};
// what a workflow says on the screen cannot be seen in this browser: the run history has the words
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, from, title, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
const status = async id => (await api.get('Transfers', id, ['Status'])).Status;
// a transfer that is typed and marked as to do
const todo = async (c, key, type, contact, lines, more) => { if (!S[key]) S[key] = await transfer(c, type, contact, lines, more); if ((await status(T.need(key))) === 'Draft') { await ems.open('Transfers', S[key]); await press(c, 'Mark as To Do'); await c.until('Transfers', S[key], {'Status': 'Ready'}, 300); } await ems.open('Transfers', S[key]); };
// Validate that asks: wait for the two buttons
const asks = async c => { let b = []; for (const t0 = Date.now(); Date.now() - t0 < 240000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); } c.ok('Create Backorder and No Backorder appear', b.includes('Create Backorder') && b.includes('No Backorder'), b.join(', ')); };
const backorders = async (c, id, n) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 240000 && r.length < n; await sleep(1500)) r = await api.related('Transfers', id, 'Backorders', ['Reference']); if (!n) { await sleep(6000); r = await api.related('Transfers', id, 'Backorders', ['Reference']); } c.eq('backorders', r.length, n); return r[0] && r[0]._rowid; };
const LINE = 'Stock Move Lines', DET = 'Detailed Operations';
await T.step(1, async c => {
  const B = T.from('E2E-WMS-01').names; if (!S.names) S.names = {valve: T.name('valve'), seal: T.name('seal'), split: T.name('Split receipts')}; const N = S.names; await product(c, 'valve', {'Cost': 4}); await product(c, 'seal', {'Cost': 1});
  await todo(c, 'R1', 'Receipts', B.supplier, [[N.valve, 60]], {'Source Document': T.name('R1')}); await editLine(c, DET, LINE, N.valve, {'Quantity': 40}); await press(c, 'Validate'); await asks(c);
  const m = await ems.value('Stock Validation Message'); c.ok('a message says that not everything is done', /backorder|not everything|less|remaining|not done/i.test(m || ''), m); await c.rec('Transfers', S.R1, {'Status': 'Ready'}); await stockIs(c, N.valve, {}, 5); await c.rec('Product Variants', S.valveV, {'On Hand': zero});
}, {limit: 1200});
await T.step(2, async c => {
  const N = S.names; await ems.open('Transfers', T.need('R1')); if ((await status(S.R1)) !== 'Done') await press(c, 'Create Backorder'); await c.until('Transfers', S.R1, {'Status': 'Done'}, 300); S.R2 = await backorders(c, S.R1, 1);
  const no = (await api.get('Transfers', S.R1, ['Reference'])).Reference, r2 = await c.until('Transfers', T.need('R2'), {'Status': 'Ready', 'Backorder Of': no, 'Reference': new RegExp('^' + T.from('E2E-WMS-01').names.MA + '/IN/')}, 300); await c.rec('Transfers', S.R1, {'Backorder': r2.Reference});
  await c.lines('Transfers', S.R2, 'Operations', [{'Product': N.valve, 'Demand': 20}], {secs: 90}); await c.until('Product Variants', S.valveV, {'On Hand': 40, 'Forecasted': 60}, 90); c.has('view Backorders', (await listed('Backorders', r2.Reference)).join(', '), r2.Reference);
}, {limit: 1200});
await T.step(3, async c => {
  const N = S.names; await ems.open('Transfers', T.need('R2')); if ((await status(S.R2)) !== 'Done') { await editLine(c, DET, LINE, N.valve, {'Quantity': 15}); await press(c, 'Validate'); await asks(c); await press(c, 'No Backorder'); }
  await c.until('Transfers', S.R2, {'Status': 'Done'}, 300); await backorders(c, S.R2, 0); await c.until('Product Variants', S.valveV, {'On Hand': 55, 'Forecasted': 55}, 90); await stockIs(c, N.valve, {[st()]: [55, 0, 55]});
}, {limit: 1200});
await T.step(4, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if (!S.R3 || (await status(S.R3)) !== 'Done') { await todo(c, 'R3', 'Receipts', B.supplier, [[N.valve, 10]], {'Source Document': T.name('R3')}); await editLine(c, DET, LINE, N.valve, {'Quantity': 12}); await press(c, 'Validate'); }
  await c.until('Transfers', S.R3, {'Status': 'Done'}, 300); await backorders(c, S.R3, 0); await c.until('Product Variants', S.valveV, {'On Hand': 67, 'Forecasted': 67}, 90);
}, {limit: 1200});
await T.step(5, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names;
  if (!S.R4 || (await status(S.R4)) !== 'Done') { await todo(c, 'R4', 'Receipts', B.supplier, [[N.valve, 5], [N.seal, 8]], {'Source Document': T.name('R4')}); await editLine(c, DET, LINE, N.seal, {'Quantity': 0}); await press(c, 'Validate'); await asks(c); await press(c, 'Create Backorder'); }
  await c.until('Transfers', S.R4, {'Status': 'Done'}, 300); S.R5 = await backorders(c, S.R4, 1); await c.until('Product Variants', S.valveV, {'On Hand': 72}, 90); await c.rec('Product Variants', S.sealV, {'On Hand': zero}); await c.lines('Transfers', T.need('R5'), 'Operations', [{'Product': N.seal, 'Demand': 8}], {secs: 90});
}, {limit: 1200});

// ═══ part 2
const page1 = ems.page;
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { await ems.startNew(ws, view); await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
// the button + of a table of related records: do the work in the window of the new line
const newLine = async (table, child, work) => {
  const keep = ems.cur, { loc } = await ems.item(table), n = await page1.locator('.workSheetNewRecord:visible').count(); await loc.scrollIntoViewIfNeeded().catch(() => {}); await loc.locator('button, .Button, span').filter({has: page1.locator('.icon-plus, .icon-add')}).first().click();
  for (const t0 = Date.now(); Date.now() - t0 < 20000 && await page1.locator('.workSheetNewRecord:visible').count() <= n; await sleep(200)); await page1.locator('.workSheetNewRecord:visible').last().locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000); ems.cur = L.wsMeta(child); try { return await work(); } finally { ems.cur = keep; }
};
// a click on a line of a table opens the window of that line
const openLine = async (table, child, word) => {
  const good = typeof word === 'function' ? word : x => Object.values(x).some(v => v === word); let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 40000 && i < 0; await sleep(1000)) i = (await ems.rows(table).catch(() => [])).findIndex(good);
  if (i < 0) throw new Error(`no such line under ${table}`);
  const { loc } = await ems.item(table), q = L.fieldOf(L.wsMeta(child), child === 'Stock Moves' ? 'Demand' : 'Quantity').controlId; await loc.locator(`[class*="control-val-${q}"].row-${i}`).first().click();
  const w = page1.locator('.workSheetRecordInfo:visible').last(); await w.locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return w;
};
const shutLine = async () => { await page1.locator('.workSheetRecordInfo:visible .recordHeader .icon-close').last().click(); await sleep(700); await ems.idle(400, 4000); };
// change one line in its window, as a user does
const editLine = async (c, table, child, word, values) => { await openLine(table, child, word);
  // a line that the app has just made gets its Date a moment later (on a busy day more than a minute), and without it the form cannot be saved: open it again when it is there
  if (child === 'Stock Move Lines') for (const t0 = Date.now(); Date.now() - t0 < 180000 && (await ems.value('Date', {ws: child}).catch(() => '-')) === ''; ) { await shutLine(); await sleep(6000); await ems.reload(); await openLine(table, child, word); if ((await ems.value('Date', {ws: child}).catch(() => '-')) !== '') c.saw(`the line got its Date only after ${Math.round((Date.now() - t0) / 1000)} s`); }
  await ems.fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
// what a picker offers, without choosing
const offered = async (field, word, opts) => {
  const { loc } = await ems.item(field, opts), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
// the search box of the list itself (the first magnifying glass on the page is the search of the whole app)
const search = async word => { const h = page1.locator('.sheetHeader .searchInputComp').first(); await h.waitFor({timeout: 25000}); if (!(await h.locator('input:visible').count())) { await h.locator('.icon-search').first().click(); await sleep(400); } return ems.listRows(word); };
// the stock lines of one product in the warehouses (as in Odoo vendors, customers and adjustments have lines of their own): {place: [on hand, reserved, free]}
const stock = async name => Object.fromEntries((await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Reserved', 'Free To Use'])).filter(x => x.Product === name && !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location)).map(x => [x.Location, [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]]));
// wait until the stock lines are as wanted: {place: [on hand, reserved, free]}; places with nothing on them do not count
const stockIs = async (c, name, want, secs = 180) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// a button under a menu is now and then not drawn yet when the helper looks for it: look again
const push = async (name, opts) => { for (let i = 0; ; i++) { try { return await ems.press(name, opts); } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const press = async (c, name, opts) => { const p = await push(name, opts); c.ok(`${name}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); return p; };
// a new transfer with its operations, typed on one form as a user does: transfer(c, 'Delivery Orders', customer, [[product, demand], …], {field: value})
const transfer = async (c, type, contact, lines, more = {}) => {
  const B = T.from('E2E-WMS-01').names; await fresh('Transfers', 'All Transfers'); await ems.fill({'Operation Type': /: |^TEST/.test(type) ? type : `${B.main}: ${type}`, 'Contact': contact, ...more}); await ems.idle(500, 4000);
  for (const [product, demand, unit] of lines) await newLine('Operations', 'Stock Moves', async () => { await ems.fill({'Product': product, 'Demand': demand, ...(unit ? {'Unit': unit} : {})}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; });
  const r = await ems.submit(); c.saved(`${type} of ${lines.map(l => l[1]).join(' and ')}`, r); return r.rowId;
};
// a product of this flow; its variant is waited for
const product = async (c, key, v) => {
  const B = T.from('E2E-WMS-01').names; if (!S[key]) { await fresh('Products', 'Products'); await ems.fill({'Name': S.names[key], 'Unit': 'Units', 'Category': B.hardware, ...v}); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; }
  if (!S[key + 'V']) { const r = await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 90}); if (r[0]) S[key + 'V'] = r[0]._rowid; }
};
const st = () => `${T.from('E2E-WMS-01').names.MA}/Stock`, shelf = k => `${st()}/${T.from('E2E-WMS-01').names[k]}`;
const reserved = async (id, name) => (await api.related('Transfers', id, 'Detailed Operations', ['Product', 'Quantity', 'From', 'To', 'Status'])).filter(x => !name || x.Product === name);
// the box Product Availability is a small page of its own inside the form
const availability = async (want, secs = 30) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1000)) { t = (await (await ems.item('Product Availability')).loc.frameLocator('iframe').locator('body').innerText({timeout: 5000}).catch(() => '')).replace(/\s+/g, ' ').trim(); if (want.test(t) || Date.now() - t0 > secs * 1000) return t; } };
// the names of the transfers a view lists, searched by a word
const listed = async (view, word) => { await ems.list('Transfers', view); return (await search(word)).map(x => x.Reference); };
// what a transfer has reserved of a product: {shelf: quantity}. A line of 0 at the transfer's own place stands for what is still missing; it does not count
const linesAre = async (c, id, name, want, secs = 180) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.From] = (o[l.From] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${name.replace(/^TEST 26DEC WMS /, '')}`, lean(o), lean(want)); return o; };
// a radio button that is chosen already is cleared by a second click: choose only what is not chosen yet
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
// the button Add a Product (menu Goods): its picture carries text of its own, so ems.press does not find it by its name; its window makes the operation
const addProduct = async (c, name, demand) => {
  const trg = page1.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn'), li = page1.locator('.hap-dropdown:visible li[role=menuitem][title="Add a Product"]'); let hit = false;
  for (let i = 0; i < await trg.count() && !hit; i++) { if (!(await trg.nth(i).isVisible())) continue; await trg.nth(i).click(); await sleep(600); if (await li.count()) { await li.first().click(); hit = true; } else { await page1.mouse.click(700, 12); await sleep(300); } }
  c.ok('Add a Product is offered', hit); await page1.locator('.workSheetNewRecord:visible .customFormItem, .hap-modal:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000);
  const keep = ems.cur; ems.cur = L.wsMeta('Stock Moves'); try { await ems.fill({'Product': name, 'Demand': demand}); const w = page1.locator('.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible').last(); await w.locator('button, .Button').filter({hasText: /^\s*(OK|Submit|Save|Confirm)\s*$/}).last().click(); await sleep(2500); await ems.idle(800, 9000); } finally { ems.cur = keep; }
};
// what a workflow says on the screen cannot be seen in this browser: the run history has the words
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, from, title, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
const status = async id => (await api.get('Transfers', id, ['Status'])).Status;
const todo = async (c, key, type, contact, lines, more) => { if (!S[key]) S[key] = await transfer(c, type, contact, lines, more); if ((await status(T.need(key))) === 'Draft') { await ems.open('Transfers', S[key]); await press(c, 'Mark as To Do'); await c.until('Transfers', S[key], {'Status': 'Ready'}, 300); } await ems.open('Transfers', S[key]); };
const backorders = async (c, id, n) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 240000 && r.length < n; await sleep(1500)) r = await api.related('Transfers', id, 'Backorders', ['Reference']); if (!n) { await sleep(6000); r = await api.related('Transfers', id, 'Backorders', ['Reference']); } c.eq('backorders', r.length, n); return r[0] && r[0]._rowid; };
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open('Transfers', id); await press(c, 'Cancel Transfer'); await c.until('Transfers', id, {'Status': 'Cancelled'}, 300); };
const LINE = 'Stock Move Lines', DET = 'Detailed Operations';
await T.step(6, async c => {
  const N = S.names; if ((await status(T.need('R5'))) !== 'Cancelled') { await c.until('Product Variants', S.sealV, {'Forecasted': 8}, 90); await cancel(c, S.R5); }
  const ops = await api.related('Transfers', S.R5, 'Operations', ['Product']); for (const o of ops) await c.until('Stock Moves', o._rowid, {'Status': 'Cancelled'}, 90); await c.until('Product Variants', S.sealV, {'Forecasted': zero, 'On Hand': zero}, 90);
}, {limit: 1200});
await T.step(7, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; await todo(c, 'R6', 'Receipts', B.supplier, [[N.valve, 5]], {'Source Document': T.name('R6')});
  if ((await status(S.R6)) !== 'Cancelled') {
    await openLine(DET, LINE, N.valve); await ems.fill({'Quantity': -5}, {ws: LINE}); const r = await ems.save(); c.refused('-5', r, /negative/i); await ems.discard(); await shutLine(); await editLine(c, DET, LINE, N.valve, {'Quantity': 0}); await press(c, 'Validate');
    let m = ''; for (const t0 = Date.now(); Date.now() - t0 < 45000 && !/quantity|nothing/i.test(m); await sleep(2000)) m = (await api.get('Transfers', S.R6, ['Stock Validation Message']))['Stock Validation Message']; c.ok('Validate is refused and says why', /quantity|nothing/i.test(m), m); await c.rec('Transfers', S.R6, {'Status': 'Ready'}); await c.rec('Product Variants', S.valveV, {'On Hand': 72});
  }
  await cancel(c, S.R6); await c.until('Product Variants', S.valveV, {'On Hand': 72, 'Forecasted': 72}, 90);
}, {limit: 1200});
await T.step(8, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names;
  if (!S.split) { await fresh('Operation Types', 'Operation Types'); await ems.fill({'Operation Type': N.split}); await choose({'Type of Operation': 'Receipt'}); await ems.fill({'Sequence Prefix': `${B.MA}/SPL/`, 'Warehouse': B.main, 'Source Location': 'Vendors', 'Destination Location': st()}); await choose({'Create Backorder': 'Always'}); const r = await ems.submit(); c.saved('operation type', r); S.split = r.rowId; }
  await c.rec('Operation Types', T.need('split'), {'Operation Type': N.split, 'Type of Operation': 'Receipt', 'Sequence Prefix': `${B.MA}/SPL/`, 'Warehouse': B.main});
  if (!S.R7 || (await status(S.R7)) !== 'Done') { await todo(c, 'R7', N.split, B.supplier, [[N.valve, 5]], {'Source Document': T.name('R7')}); await editLine(c, DET, LINE, N.valve, {'Quantity': 3}); await press(c, 'Validate'); }
  await c.until('Transfers', S.R7, {'Status': 'Done', 'Reference': new RegExp(`^${B.MA}/SPL/`)}, 300); S.R8 = await backorders(c, S.R7, 1); await c.lines('Transfers', T.need('R8'), 'Operations', [{'Product': N.valve, 'Demand': 2}], {secs: 90}); await cancel(c, S.R8); await c.until('Product Variants', S.valveV, {'On Hand': 75, 'Forecasted': 75}, 90);
}, {limit: 1200});
await T.step(9, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if ((await api.get('Operation Types', T.need('split'), ['Create Backorder']))['Create Backorder'] !== 'Never') { await ems.open('Operation Types', S.split); await choose({'Create Backorder': 'Never'}); c.saved('Never', await ems.save()); }
  if (!S.R9 || (await status(S.R9)) !== 'Done') { await todo(c, 'R9', N.split, B.supplier, [[N.valve, 5]], {'Source Document': T.name('R9')}); await editLine(c, DET, LINE, N.valve, {'Quantity': 2}); await press(c, 'Validate'); }
  await c.until('Transfers', S.R9, {'Status': 'Done'}, 300); await backorders(c, S.R9, 0); await c.until('Product Variants', S.valveV, {'On Hand': 77, 'Forecasted': 77}, 90);
}, {limit: 1200});

// ═══ part 3
const page1 = ems.page;
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { await ems.startNew(ws, view); await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
// the button + of a table of related records: do the work in the window of the new line
const newLine = async (table, child, work) => {
  const keep = ems.cur, { loc } = await ems.item(table), n = await page1.locator('.workSheetNewRecord:visible').count(); await loc.scrollIntoViewIfNeeded().catch(() => {}); await loc.locator('button, .Button, span').filter({has: page1.locator('.icon-plus, .icon-add')}).first().click();
  for (const t0 = Date.now(); Date.now() - t0 < 20000 && await page1.locator('.workSheetNewRecord:visible').count() <= n; await sleep(200)); await page1.locator('.workSheetNewRecord:visible').last().locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000); ems.cur = L.wsMeta(child); try { return await work(); } finally { ems.cur = keep; }
};
// a click on a line of a table opens the window of that line
const openLine = async (table, child, word) => {
  const good = typeof word === 'function' ? word : x => Object.values(x).some(v => v === word); let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 40000 && i < 0; await sleep(1000)) i = (await ems.rows(table).catch(() => [])).findIndex(good);
  if (i < 0) throw new Error(`no such line under ${table}`);
  const { loc } = await ems.item(table), q = L.fieldOf(L.wsMeta(child), child === 'Stock Moves' ? 'Demand' : 'Quantity').controlId; await loc.locator(`[class*="control-val-${q}"].row-${i}`).first().click();
  const w = page1.locator('.workSheetRecordInfo:visible').last(); await w.locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return w;
};
const shutLine = async () => { await page1.locator('.workSheetRecordInfo:visible .recordHeader .icon-close').last().click(); await sleep(700); await ems.idle(400, 4000); };
// change one line in its window, as a user does
const editLine = async (c, table, child, word, values) => { await openLine(table, child, word);
  // a line that the app has just made gets its Date a moment later (on a busy day more than a minute), and without it the form cannot be saved: open it again when it is there
  if (child === 'Stock Move Lines') for (const t0 = Date.now(); Date.now() - t0 < 180000 && (await ems.value('Date', {ws: child}).catch(() => '-')) === ''; ) { await shutLine(); await sleep(6000); await ems.reload(); await openLine(table, child, word); if ((await ems.value('Date', {ws: child}).catch(() => '-')) !== '') c.saw(`the line got its Date only after ${Math.round((Date.now() - t0) / 1000)} s`); }
  await ems.fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
// what a picker offers, without choosing
const offered = async (field, word, opts) => {
  const { loc } = await ems.item(field, opts), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
// the search box of the list itself (the first magnifying glass on the page is the search of the whole app)
const search = async word => { const h = page1.locator('.sheetHeader .searchInputComp').first(); await h.waitFor({timeout: 25000}); if (!(await h.locator('input:visible').count())) { await h.locator('.icon-search').first().click(); await sleep(400); } return ems.listRows(word); };
// the stock lines of one product in the warehouses (as in Odoo vendors, customers and adjustments have lines of their own): {place: [on hand, reserved, free]}
const stock = async name => Object.fromEntries((await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Reserved', 'Free To Use'])).filter(x => x.Product === name && !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location)).map(x => [x.Location, [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]]));
// wait until the stock lines are as wanted: {place: [on hand, reserved, free]}; places with nothing on them do not count
const stockIs = async (c, name, want, secs = 180) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// a button under a menu is now and then not drawn yet when the helper looks for it: look again
const push = async (name, opts) => { for (let i = 0; ; i++) { try { return await ems.press(name, opts); } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const press = async (c, name, opts) => { const p = await push(name, opts); c.ok(`${name}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); return p; };
// a new transfer with its operations, typed on one form as a user does: transfer(c, 'Delivery Orders', customer, [[product, demand], …], {field: value})
const transfer = async (c, type, contact, lines, more = {}) => {
  const B = T.from('E2E-WMS-01').names; await fresh('Transfers', 'All Transfers'); await ems.fill({'Operation Type': /: |^TEST/.test(type) ? type : `${B.main}: ${type}`, 'Contact': contact, ...more}); await ems.idle(500, 4000);
  for (const [product, demand, unit] of lines) await newLine('Operations', 'Stock Moves', async () => { await ems.fill({'Product': product, 'Demand': demand, ...(unit ? {'Unit': unit} : {})}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; });
  const r = await ems.submit(); c.saved(`${type} of ${lines.map(l => l[1]).join(' and ')}`, r); return r.rowId;
};
// a product of this flow; its variant is waited for
const product = async (c, key, v) => {
  const B = T.from('E2E-WMS-01').names; if (!S[key]) { await fresh('Products', 'Products'); await ems.fill({'Name': S.names[key], 'Unit': 'Units', 'Category': B.hardware, ...v}); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; }
  if (!S[key + 'V']) { const r = await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 90}); if (r[0]) S[key + 'V'] = r[0]._rowid; }
};
const st = () => `${T.from('E2E-WMS-01').names.MA}/Stock`, shelf = k => `${st()}/${T.from('E2E-WMS-01').names[k]}`;
const reserved = async (id, name) => (await api.related('Transfers', id, 'Detailed Operations', ['Product', 'Quantity', 'From', 'To', 'Status'])).filter(x => !name || x.Product === name);
// the box Product Availability is a small page of its own inside the form
const availability = async (want, secs = 30) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1000)) { t = (await (await ems.item('Product Availability')).loc.frameLocator('iframe').locator('body').innerText({timeout: 5000}).catch(() => '')).replace(/\s+/g, ' ').trim(); if (want.test(t) || Date.now() - t0 > secs * 1000) return t; } };
// the names of the transfers a view lists, searched by a word
const listed = async (view, word) => { await ems.list('Transfers', view); return (await search(word)).map(x => x.Reference); };
// what a transfer has reserved of a product: {shelf: quantity}. A line of 0 at the transfer's own place stands for what is still missing; it does not count
const linesAre = async (c, id, name, want, secs = 180) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.From] = (o[l.From] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${name.replace(/^TEST 26DEC WMS /, '')}`, lean(o), lean(want)); return o; };
// a radio button that is chosen already is cleared by a second click: choose only what is not chosen yet
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
// the button Add a Product (menu Goods): its picture carries text of its own, so ems.press does not find it by its name; its window makes the operation
const addProduct = async (c, name, demand) => {
  const trg = page1.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn'), li = page1.locator('.hap-dropdown:visible li[role=menuitem][title="Add a Product"]'); let hit = false;
  for (let i = 0; i < await trg.count() && !hit; i++) { if (!(await trg.nth(i).isVisible())) continue; await trg.nth(i).click(); await sleep(600); if (await li.count()) { await li.first().click(); hit = true; } else { await page1.mouse.click(700, 12); await sleep(300); } }
  c.ok('Add a Product is offered', hit); await page1.locator('.workSheetNewRecord:visible .customFormItem, .hap-modal:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000);
  const keep = ems.cur; ems.cur = L.wsMeta('Stock Moves'); try { await ems.fill({'Product': name, 'Demand': demand}); const w = page1.locator('.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible').last(); await w.locator('button, .Button').filter({hasText: /^\s*(OK|Submit|Save|Confirm)\s*$/}).last().click(); await sleep(2500); await ems.idle(800, 9000); } finally { ems.cur = keep; }
};
// what a workflow says on the screen cannot be seen in this browser: the run history has the words
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, from, title, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
const status = async id => (await api.get('Transfers', id, ['Status'])).Status;
const todo = async (c, key, type, contact, lines, more) => { if (!S[key]) S[key] = await transfer(c, type, contact, lines, more); if ((await status(T.need(key))) === 'Draft') { await ems.open('Transfers', S[key]); await press(c, 'Mark as To Do'); await c.until('Transfers', S[key], {'Status': 'Ready'}, 300); } await ems.open('Transfers', S[key]); };
await T.step(10, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; await todo(c, 'R10', 'Receipts', B.supplier, [[N.valve, 4]], {'Source Document': T.name('R10')}); const no = (await api.get('Transfers', S.R10, ['Reference'])).Reference;
  c.saved('Scheduled Date two days ago', await ems.edit('Transfers', S.R10, {'Scheduled Date': `${T.day(-2)} 09:00`})); await c.until('Transfers', S.R10, {'Scheduled Date': T.day(-2)}, 90); c.has('Late Transfers lists it', (await listed('Late Transfers', no)).join(', '), no);
  const r = await ems.edit('Transfers', S.R10, {'Scheduled Date': ''}); c.refused('empty Scheduled Date', r, /date|required|fill/i); await ems.discard(); await c.rec('Transfers', S.R10, {'Scheduled Date': T.day(-2)});
  c.saved('new dates', await ems.edit('Transfers', S.R10, {'Scheduled Date': `${T.day(3)} 09:00`, 'Deadline': `${T.day(5)} 17:00`})); await c.until('Transfers', S.R10, {'Scheduled Date': T.day(3), 'Deadline': T.day(5)}, 90);
  c.not('it left Late Transfers', (await listed('Late Transfers', no)).join(', '), no); const op = (await api.related('Transfers', S.R10, 'Operations', ['Product']))[0]; await c.until('Stock Moves', op._rowid, {'Scheduled Date': T.day(3), 'Deadline': T.day(5)}, 90);
}, {limit: 1200});
await T.step(11, async c => {
  const N = S.names; await ems.open('Transfers', T.need('R10')); const have = (await api.related('Transfers', S.R10, 'Operations', ['Product'])).map(x => x.Product);
  if (!have.includes(N.seal)) await addProduct(c, N.seal, 6);
  await c.lines('Transfers', S.R10, 'Operations', [{'Product': N.valve, 'Demand': 4}, {'Product': N.seal, 'Demand': 6}], {secs: 90}); await c.lines('Transfers', S.R10, 'Detailed Operations', [{'Product': N.valve, 'Quantity': 4}, {'Product': N.seal, 'Quantity': 6}], {secs: 90});
  if ((await status(S.R10)) !== 'Done') { await c.until('Transfers', S.R10, {'Status': 'Ready'}, 300); await ems.open('Transfers', S.R10); await press(c, 'Validate'); } await c.until('Transfers', S.R10, {'Status': 'Done'}, 300);
  await c.until('Product Variants', S.valveV, {'On Hand': 81}, 90); await c.until('Product Variants', S.sealV, {'On Hand': 6}, 90);
}, {limit: 1200});
await T.step(12, async c => {
  const N = S.names, active = async () => (await api.get('Operation Types', T.need('split'), ['Active'])).Active, flip = async (name, want) => { await ems.open('Operation Types', S.split); await press(c, name); await c.until('Operation Types', S.split, {'Active': want}, 90); };
  const onNew = async () => { await fresh('Transfers', 'All Transfers'); const o = await offered('Operation Type', N.split); await ems.cancelNew(); return o.includes(N.split); };
  if ((await active()) === 'on') await flip('Archive', 'off'); await ems.list('Operation Types', 'Archived'); c.ok('it stands in the view Archived', (await search(N.split)).some(x => Object.values(x).includes(N.split))); c.eq('offered on a new transfer while archived', await onNew(), false);
  await flip('Unarchive', 'on'); c.eq('offered again', await onNew(), true); await flip('Archive', 'off');
}, {limit: 1200});
await T.step(13, async c => {
  const N = S.names; await ems.list('Stock Move Lines', 'Moves History'); const r = (await search(N.valve)).filter(x => x.Product === N.valve); c.saw(`${r.length} rows`); c.eq('quantities', r.map(x => num(x.Quantity)).filter(Boolean).sort((a, b) => b - a).join(' + '), '40 + 15 + 12 + 5 + 4 + 3 + 2');
  await c.rec('Product Variants', S.valveV, {'On Hand': 81}); await stockIs(c, N.valve, {[st()]: [81, 0, 81]}); await ems.open('Products', S.valve); await c.form({'On Hand': 81});
}, {limit: 1200});
