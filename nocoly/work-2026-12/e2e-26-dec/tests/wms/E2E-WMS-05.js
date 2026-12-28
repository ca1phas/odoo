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
const LINE = 'Stock Move Lines', DET = 'Detailed Operations';
const status = async id => (await api.get('Transfers', id, ['Status'])).Status;
const sum = o => Object.values(o).reduce((a, x) => a + x, 0);
// how much of a product a transfer has reserved in all, wherever it lies
const reservedIs = async (c, id, name, want, secs = 180) => { let q; for (const t0 = Date.now(); ; await sleep(1500)) { q = (await reserved(id, name)).reduce((a, l) => a + num(l.Quantity), 0); if (q === want || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${name.replace(/^TEST 26DEC WMS /, '')} in all`, q, want); return q; };
const freeIs = async (c, name, want, secs = 180) => { let s; for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (Object.values(s).reduce((a, x) => a + x[2], 0) === want || Date.now() - t0 > secs * 1000) break; } c.eq(`free of ${name.replace(/^TEST 26DEC WMS /, '')} in all`, Object.values(s).reduce((a, x) => a + x[2], 0), want); return s; };
const opOf = async (id, name) => (await api.related('Transfers', id, 'Operations', ['Product'])).find(x => x.Product === name) || {};
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open('Transfers', id); await press(c, 'Cancel Transfer'); await c.until('Transfers', id, {'Status': 'Cancelled'}, 300); };
await T.step(1, async c => {
  const B = T.from('E2E-WMS-01').names; if (!S.names) S.names = {brace: T.name('brace'), pin: T.name('pin')}; const N = S.names; await product(c, 'brace', {'Cost': 8}); await product(c, 'pin', {'Cost': 2.5});
  if (!S.receipt) S.receipt = await transfer(c, 'Receipts', B.supplier, [[N.brace, 80], [N.pin, 30]], {'Source Document': T.name('delivery note 05')}); await ems.open('Transfers', T.need('receipt'));
  if ((await status(S.receipt)) === 'Draft') { await press(c, 'Mark as To Do'); await c.until('Transfers', S.receipt, {'Status': 'Ready'}, 300); await ems.reload(); }
  if ((await status(S.receipt)) !== 'Done') {
    if ((await reserved(S.receipt, N.brace)).length < 2) { await editLine(c, DET, LINE, N.brace, {'Quantity': 40, 'To': shelf('shelfA')}); await newLine(DET, LINE, async () => { await ems.fill({'Product': N.brace, 'Quantity': 40, 'To': shelf('shelfB')}); const r = await ems.submit(); c.saved('second line', r); return r; }); }
    await c.until('Stock Moves', (await opOf(S.receipt, N.brace))._rowid, {'Quantity': 80, 'Demand': 80}, 90); c.eq('operations', (await api.related('Transfers', S.receipt, 'Operations', ['Product'])).length, 2);
    await ems.reload(); await press(c, 'Validate');
  }
  await c.until('Transfers', S.receipt, {'Status': 'Done', 'Backorders': x => zero(x)}, 300); await stockIs(c, N.brace, {[shelf('shelfA')]: [40, 0, 40], [shelf('shelfB')]: [40, 0, 40]}); await stockIs(c, N.pin, {[st()]: [30, 0, 30]});
  await c.until('Product Variants', S.braceV, {'On Hand': 80}, 90); await c.until('Product Variants', S.pinV, {'On Hand': 30}, 90);
}, {limit: 1200});
await T.step(2, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if (!S.D) S.D = await transfer(c, 'Delivery Orders', B.customer, [[N.brace, 20]], {'Source Document': T.name('delivery D')}); await ems.open('Transfers', T.need('D'));
  if ((await status(S.D)) === 'Draft') { await press(c, 'Mark as To Do'); await c.until('Transfers', S.D, {'Status': 'Ready'}, 300); await reservedIs(c, S.D, N.brace, 20); await ems.reload(); }
  await editLine(c, 'Operations', 'Stock Moves', N.brace, {'Demand': 35}); await reservedIs(c, S.D, N.brace, 35); await freeIs(c, N.brace, 45); await c.until('Transfers', S.D, {'Status': 'Ready'}, 300);
}, {limit: 1200});
await T.step(3, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D')); await editLine(c, 'Operations', 'Stock Moves', N.brace, {'Demand': 8}); await reservedIs(c, S.D, N.brace, 8); await freeIs(c, N.brace, 72); await c.until('Stock Moves', (await opOf(S.D, N.brace))._rowid, {'Demand': 8, 'Quantity': 8, 'Status': 'Ready'}, 90);
}, {limit: 1200});
await T.step(4, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D')); await openLine('Operations', 'Stock Moves', N.brace);
  for (const f of ['Product', 'Unit']) { const s = await ems.state(f, {ws: 'Stock Moves'}); c.ok(`${f} is closed`, s.shown && s.readonly, JSON.stringify(s)); } const d = await ems.state('Demand', {ws: 'Stock Moves'}); c.ok('Demand is open', d.shown && !d.readonly, JSON.stringify(d));
  c.eq('Demand', await ems.value('Demand', {ws: 'Stock Moves'}), 8); c.eq('Unit', await ems.value('Unit', {ws: 'Stock Moves'}), 'Units'); await shutLine(); await c.rec('Stock Moves', (await opOf(S.D, N.brace))._rowid, {'Product': N.brace, 'Demand': 8, 'Unit': 'Units'});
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
const LINE = 'Stock Move Lines', DET = 'Detailed Operations';
const status = async id => (await api.get('Transfers', id, ['Status'])).Status;
const sum = o => Object.values(o).reduce((a, x) => a + x, 0);
// how much of a product a transfer has reserved in all, wherever it lies
const reservedIs = async (c, id, name, want, secs = 180) => { let q; for (const t0 = Date.now(); ; await sleep(1500)) { q = (await reserved(id, name)).reduce((a, l) => a + num(l.Quantity), 0); if (q === want || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${name.replace(/^TEST 26DEC WMS /, '')} in all`, q, want); return q; };
const freeIs = async (c, name, want, secs = 180) => { let s; for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (Object.values(s).reduce((a, x) => a + x[2], 0) === want || Date.now() - t0 > secs * 1000) break; } c.eq(`free of ${name.replace(/^TEST 26DEC WMS /, '')} in all`, Object.values(s).reduce((a, x) => a + x[2], 0), want); return s; };
const opOf = async (id, name) => (await api.related('Transfers', id, 'Operations', ['Product'])).find(x => x.Product === name) || {};
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open('Transfers', id); await press(c, 'Cancel Transfer'); await c.until('Transfers', id, {'Status': 'Cancelled'}, 300); };
await T.step(5, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D')); if (!(await opOf(S.D, N.pin))._rowid) await addProduct(c, N.pin, 10);
  await c.lines('Transfers', S.D, 'Operations', [{'Product': N.brace, 'Demand': 8}, {'Product': N.pin, 'Demand': 10}], {secs: 90}); await linesAre(c, S.D, N.pin, {[st()]: 10}, 90); await c.until('Transfers', S.D, {'Status': 'Ready'}, 300); await stockIs(c, N.pin, {[st()]: [30, 10, 20]});
}, {limit: 1200});
await T.step(6, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D')); const first = (await reserved(S.D, N.brace)).filter(x => num(x.Quantity)); c.eq('shelves of the 8', first.length, 1); const here = first[0].From, other = here === shelf('shelfA') ? shelf('shelfB') : shelf('shelfA'); S.here = here; S.other = other;
  await editLine(c, DET, LINE, x => x.Product === N.brace && num(x.Quantity) > 0, {'Quantity': 5});
  await newLine(DET, LINE, async () => { await ems.fill({'Product': N.brace, 'Quantity': 3}); const o = await offered('From'), wh = await offered('From', 'WH/Stock'); c.ok('From offers only places of this warehouse', o.length >= 6 && o.every(x => x === st() || x.startsWith(st() + '/')), o.join(', ')); c.eq('From, searched for WH/Stock', wh.join(', '), ''); await ems.fill({'From': other}); const r = await ems.submit(); c.saved('line of the other shelf', r); return r; });
  await linesAre(c, S.D, N.brace, {[here]: 5, [other]: 3}); await c.until('Stock Moves', (await opOf(S.D, N.brace))._rowid, {'Demand': 8, 'Quantity': 8}, 90); c.eq('operations', (await api.related('Transfers', S.D, 'Operations', ['Product'])).length, 2); await stockIs(c, N.brace, {[here]: [40, 5, 35], [other]: [40, 3, 37]});
}, {limit: 1200});
await T.step(7, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D')); const mine = (await reserved(S.D, N.brace)).some(x => x.From === T.need('other') && num(x.Quantity));
  if (mine) { await openLine(DET, LINE, x => x.Product === N.brace && x.From === S.other); const w = page1.locator('.workSheetRecordInfo:visible').last(); await w.locator('.recordHeader .recordCustomButton').filter({hasText: /^\s*Delete Line\s*$/}).first().click(); await sleep(1500); const ok = page1.locator('.hap-modal:visible button').filter({hasText: /^\s*(Delete|Delete Line|OK|Confirm)\s*$/}).last(); if (await ok.count()) await ok.click(); await sleep(3000); }
  await linesAre(c, S.D, N.brace, {[S.here]: 5}, 90); await c.until('Stock Moves', (await opOf(S.D, N.brace))._rowid, {'Demand': 8, 'Quantity': 5, 'Status': 'Partially Available'}, 90); await stockIs(c, N.brace, {[S.here]: [40, 5, 35], [S.other]: [40, 0, 40]});
}, {limit: 1200});
await T.step(8, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D')); await editLine(c, DET, LINE, N.pin, {'Quantity': 0}); await stockIs(c, N.pin, {[st()]: [30, 0, 30]}, 45); await ems.reload(); await press(c, 'Check Availability');
  await reservedIs(c, S.D, N.pin, 10); await reservedIs(c, S.D, N.brace, 8); await stockIs(c, N.pin, {[st()]: [30, 10, 20]}); await freeIs(c, N.brace, 72); await c.until('Transfers', S.D, {'Status': 'Ready'}, 300);
}, {limit: 1200});
await T.step(9, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D'));
  if ((await status(S.D)) !== 'Done') { await editLine(c, 'Operations', 'Stock Moves', N.brace, {'Picked': 'on'}); await press(c, 'Validate'); let b = []; for (const t0 = Date.now(); Date.now() - t0 < 240000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); } c.ok('it asks for a backorder', b.includes('Create Backorder'), b.join(', ')); await press(c, 'Create Backorder'); }
  await c.until('Transfers', S.D, {'Status': 'Done'}, 300); await c.until('Product Variants', S.braceV, {'On Hand': 72}, 90); await c.until('Product Variants', S.pinV, {'On Hand': 30}, 90); let r = []; for (const t0 = Date.now(); Date.now() - t0 < 240000 && !r.length; await sleep(1500)) r = await api.related('Transfers', S.D, 'Backorders', ['Reference']); S.back = r[0] && r[0]._rowid;
  await c.lines('Transfers', T.need('back'), 'Operations', [{'Product': N.pin, 'Demand': 10}], {secs: 90}); await c.until('Transfers', S.back, {'Status': 'Ready'}, 300); await linesAre(c, S.back, N.pin, {[st()]: 10}); await stockIs(c, N.pin, {[st()]: [30, 10, 20]});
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
const LINE = 'Stock Move Lines', DET = 'Detailed Operations';
const status = async id => (await api.get('Transfers', id, ['Status'])).Status;
const sum = o => Object.values(o).reduce((a, x) => a + x, 0);
// how much of a product a transfer has reserved in all, wherever it lies
const reservedIs = async (c, id, name, want, secs = 180) => { let q; for (const t0 = Date.now(); ; await sleep(1500)) { q = (await reserved(id, name)).reduce((a, l) => a + num(l.Quantity), 0); if (q === want || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${name.replace(/^TEST 26DEC WMS /, '')} in all`, q, want); return q; };
const freeIs = async (c, name, want, secs = 180) => { let s; for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (Object.values(s).reduce((a, x) => a + x[2], 0) === want || Date.now() - t0 > secs * 1000) break; } c.eq(`free of ${name.replace(/^TEST 26DEC WMS /, '')} in all`, Object.values(s).reduce((a, x) => a + x[2], 0), want); return s; };
const opOf = async (id, name) => (await api.related('Transfers', id, 'Operations', ['Product'])).find(x => x.Product === name) || {};
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open('Transfers', id); await press(c, 'Cancel Transfer'); await c.until('Transfers', id, {'Status': 'Cancelled'}, 300); };
await T.step(10, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names;
  // when the step is done a second time, step 11 has cancelled the backorder already: a delivery of the same 10 pins takes its place
  if ((await status(T.need('back'))) === 'Cancelled') { S.back = await transfer(c, 'Delivery Orders', B.customer, [[N.pin, 10]], {'Source Document': T.name('pins again')}); await ems.open('Transfers', T.need('back')); await press(c, 'Mark as To Do'); await c.until('Transfers', S.back, {'Status': 'Ready'}, 300); }
  const op = await opOf(S.back, N.pin); c.saved('Source Location Shelf A', await ems.edit('Transfers', S.back, {'Source Location': shelf('shelfA')}));
  await linesAre(c, S.back, N.pin, {}, 90); await c.until('Transfers', S.back, {'Status': 'Waiting'}, 300); await c.until('Stock Moves', op._rowid, {'Source Location': shelf('shelfA')}, 90); const l = await reserved(S.back, N.pin); c.ok('From of the detailed line follows', l.every(x => x.From === shelf('shelfA')), l.map(x => `${x.From} ${x.Quantity}`).join(', ') || 'no line'); await stockIs(c, N.pin, {[st()]: [30, 0, 30]});
  c.saved('Source Location MA/Stock', await ems.edit('Transfers', S.back, {'Source Location': st()})); await c.until('Stock Moves', op._rowid, {'Source Location': st()}, 90); await sleep(8000);
  if (!(await reserved(S.back, N.pin)).some(x => num(x.Quantity))) {
    c.saw('the flow expected the 10 to be reserved again by themselves. Odoo looks again only for lines that lie outside the new place (addons/stock/models/stock_move.py, write), and workflow 6b2d9789becccd95cf7c017d says so in its code: the worker presses Check Availability'); await c.rec('Transfers', S.back, {'Status': 'Waiting'}); await ems.reload(); await press(c, 'Check Availability');
  }
  await linesAre(c, S.back, N.pin, {[st()]: 10}, 90); await c.until('Transfers', S.back, {'Status': 'Ready'}, 300); await stockIs(c, N.pin, {[st()]: [30, 10, 20]});
}, {limit: 1200});
await T.step(11, async c => {
  const N = S.names, op = await opOf(T.need('back'), N.pin); await cancel(c, S.back); await c.until('Stock Moves', op._rowid, {'Status': 'Cancelled'}, 90); const l = await reserved(S.back, N.pin); c.ok('its line is cancelled', l.every(x => x.Status === 'Cancelled' || !num(x.Quantity)), l.map(x => `${x.Quantity} ${x.Status}`).join(', ') || 'no line');
  await stockIs(c, N.pin, {[st()]: [30, 0, 30]}); await ems.open('Transfers', S.back); const b = await names(); c.ok('Validate is not offered any more', !b.includes('Validate'), b.join(', '));
}, {limit: 300, again: true});
await T.step(12, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if (S.big && (await status(S.big)) === 'Cancelled') { delete S.big; delete S.rest; S.tries = (S.tries || 1) + 1; }      // done a second time: a new delivery
  const have = S.counter ? 70 : 72, doc = T.name('delivery of 100' + (S.tries ? ' ' + S.tries : '')); await freeIs(c, N.brace, have);      // the counter sale of step 13 takes 2; it stands before this step only when the step is done again
  if (!S.big) S.big = await transfer(c, 'Delivery Orders', B.customer, [[N.brace, 100]], {'Source Document': doc}); await ems.open('Transfers', T.need('big'));
  const mates = async () => (await api.find('Transfers', doc, ['Source Document'])).filter(x => x['Source Document'] === doc);
  if ((await status(S.big)) === 'Draft') { await press(c, 'Mark as To Do'); await reservedIs(c, S.big, N.brace, have); await ems.reload(); }
  if (!S.rest) { await press(c, 'Split'); let m = []; for (const t0 = Date.now(); Date.now() - t0 < 240000 && m.length < 2; await sleep(2000)) m = await mates(); const r = m.find(x => x._rowid !== S.big); S.rest = r && r._rowid; }
  await c.lines('Transfers', S.big, 'Operations', [{'Product': N.brace, 'Demand': have}], {secs: 90}); await c.until('Transfers', S.big, {'Status': 'Ready'}, 300); await c.lines('Transfers', T.need('rest'), 'Operations', [{'Product': N.brace, 'Demand': 100 - have}], {secs: 90}); await c.until('Transfers', S.rest, {'Status': 'Waiting', 'Contact': B.customer}, 300);
  const no = (await api.get('Transfers', S.big, ['Reference'])).Reference; await sleep(4000); const t = since(); await ems.open('Transfers', S.big); await press(c, 'Split'); const says = await said('6b2bc838ffa867db914fdcc3', t, no, /Nothing to split/i); c.ok('it says there is nothing to split', /Nothing to split/i.test(says), says); await sleep(5000); c.eq('transfers after the second Split', (await mates()).length, 2);
  await cancel(c, S.big); await cancel(c, S.rest); await freeIs(c, N.brace, have);
}, {limit: 1200});
await T.step(13, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if (!S.counter) S.counter = await transfer(c, 'Delivery Orders', B.customer, [[N.brace, 2]], {'Source Document': T.name('counter sale')}); if ((await status(T.need('counter'))) === 'Draft') { await ems.open('Transfers', S.counter); await press(c, 'Validate'); }
  await c.until('Transfers', S.counter, {'Status': 'Done'}, 300); await c.until('Product Variants', S.braceV, {'On Hand': 70}, 90); const s = await stock(N.brace), out = await reserved(S.counter, N.brace);
  c.ok('no stock line is below zero', Object.values(s).every(x => x[0] >= 0), JSON.stringify(s)); c.eq('on hand in all', Object.values(s).reduce((a, x) => a + x[0], 0), 70); c.ok('taken from a shelf where they lie', out.filter(x => num(x.Quantity)).every(x => [shelf('shelfA'), shelf('shelfB')].includes(x.From)), out.map(x => `${x.From} ${x.Quantity}`).join(', '));
}, {limit: 1200});
