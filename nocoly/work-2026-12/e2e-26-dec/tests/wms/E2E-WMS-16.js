// ═══ part 1
const page1 = ems.page;
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
// a picker that has not found a name in its time is tried again: the pages are slow when many tests run
const fill = async (v, o) => { for (let i = 0; ; i++) { try { return await ems.fill(v, o); } catch (e) { if (i > 1 || !/does not offer/.test(String(e))) throw e; await ems.closePop().catch(() => {}); await sleep(5000); } } };
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { for (let i = 0; ; i++) { try { await ems.startNew(ws, view); break; } catch (e) { if (i > 1 || !/no New button/.test(String(e))) throw e; await sleep(5000); } } await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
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
const editLine = async (c, table, child, word, values) => { await openLine(table, child, word); await fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
// what a picker offers, without choosing
const offered = async (field, word, opts) => {
  const { loc } = await ems.item(field, opts), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
// the search box of the list itself (the first magnifying glass on the page is the search of the whole app)
const search1 = async word => { const h = page1.locator('.sheetHeader .searchInputComp').first(); await h.waitFor({timeout: 25000}); if (!(await h.locator('input:visible').count())) { await h.locator('.icon-search').first().click(); await sleep(400); } return ems.listRows(word); };
const search = async word => { for (let i = 0; ; i++) { try { return await search1(word); } catch (e) { if (i > 1) throw e; await sleep(4000); } } };
// the stock lines of one product in the warehouses (as in Odoo vendors, customers and adjustments have lines of their own): {place: [on hand, reserved, free]}
const stock = async name => Object.fromEntries((await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Reserved', 'Free To Use'])).filter(x => x.Product === name && !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location)).map(x => [x.Location, [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]]));
// wait until the stock lines are as wanted: {place: [on hand, reserved, free]}; places with nothing on them do not count
const stockIs = async (c, name, want, secs = 60) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// a button under a menu is now and then not drawn yet when the helper looks for it: look again
// the same button on another document within 5 seconds is not heard by the app: wait between two presses of one name
const lastPress = {};
const push = async (name, opts) => { const w = 6500 - (Date.now() - (lastPress[name] || 0)); if (w > 0) await sleep(w); lastPress[name] = Date.now(); for (let i = 0; ; i++) { try { return await ems.press(name, opts); } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const press = async (c, name, opts) => { const p = await push(name, opts); c.ok(`${name}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); return p; };
// a new transfer with its operations, typed on one form as a user does: transfer(c, 'Delivery Orders', customer, [[product, demand], …], {field: value})
const transfer = async (c, type, contact, lines, more = {}) => {
  const B = T.from('E2E-WMS-01').names; await fresh('Transfers', 'All Transfers'); await fill({'Operation Type': /: |^TEST/.test(type) ? type : `${B.main}: ${type}`, 'Contact': contact, ...more}); await ems.idle(500, 4000);
  for (const [product, demand, unit] of lines) await newLine('Operations', 'Stock Moves', async () => { await fill({'Product': product, 'Demand': demand, ...(unit ? {'Unit': unit} : {})}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; });
  const r = await ems.submit(); c.saved(`${type} of ${lines.map(l => l[1]).join(' and ')}`, r); return r.rowId;
};
// a product of this flow; its variant is waited for
const product = async (c, key, v) => {
  const B = T.from('E2E-WMS-01').names; if (!S[key]) { await fresh('Products', 'Products'); await fill({'Name': S.names[key], 'Unit': 'Units', 'Category': B.hardware, ...v}); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; }
  if (!S[key + 'V']) { const r = await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 60}); if (r[0]) S[key + 'V'] = r[0]._rowid; }
};
const st = () => `${T.from('E2E-WMS-01').names.MA}/Stock`, shelf = k => `${st()}/${T.from('E2E-WMS-01').names[k]}`;
const reserved = async (id, name) => (await api.related('Transfers', id, 'Detailed Operations', ['Product', 'Quantity', 'From', 'To', 'Status'])).filter(x => !name || x.Product === name);
// the box Product Availability is a small page of its own inside the form
const availability = async (want, secs = 30) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1000)) { t = (await (await ems.item('Product Availability')).loc.frameLocator('iframe').locator('body').innerText({timeout: 5000}).catch(() => '')).replace(/\s+/g, ' ').trim(); if (want.test(t) || Date.now() - t0 > secs * 1000) return t; } };
// the names of the transfers a view lists, searched by a word
const listed = async (view, word) => { await ems.list('Transfers', view); return (await search(word)).map(x => x.Reference); };
// what a transfer has reserved of a product: {shelf: quantity}. A line of 0 at the transfer's own place stands for what is still missing; it does not count
const linesAre = async (c, id, name, want, secs = 60) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.From] = (o[l.From] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${name.replace(/^TEST 26DEC WMS /, '')}`, lean(o), lean(want)); return o; };
// a radio button that is chosen already is cleared by a second click: choose only what is not chosen yet
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await fill({[f]: w}); } };
// the button Add a Product (menu Goods): its picture carries text of its own, so ems.press does not find it by its name; its window makes the operation
const addProduct = async (c, name, demand) => {
  const trg = page1.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn'), li = page1.locator('.hap-dropdown:visible li[role=menuitem][title="Add a Product"]'); let hit = false;
  for (let i = 0; i < await trg.count() && !hit; i++) { if (!(await trg.nth(i).isVisible())) continue; await trg.nth(i).click(); await sleep(600); if (await li.count()) { await li.first().click(); hit = true; } else { await page1.mouse.click(700, 12); await sleep(300); } }
  c.ok('Add a Product is offered', hit); await page1.locator('.workSheetNewRecord:visible .customFormItem, .hap-modal:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000);
  const keep = ems.cur; ems.cur = L.wsMeta('Stock Moves'); try { await fill({'Product': name, 'Demand': demand}); const w = page1.locator('.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible').last(); await w.locator('button, .Button').filter({hasText: /^\s*(OK|Submit|Save|Confirm)\s*$/}).last().click(); await sleep(2500); await ems.idle(800, 9000); } finally { ems.cur = keep; }
};
// what a workflow says on the screen cannot be seen in this browser: the run history has the words
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, from, title, rx, secs = 90) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* (?:[rx]\d+[a-z]? )?/, '');      // without the mark of a repeat
const status = async id => (await api.get(TR, id, ['Status'])).Status;
const ref = async id => (await api.get(TR, id, ['Reference'])).Reference;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = [], secs = 90) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)), undefined, secs)) || [])[0]?._rowid;
const opOf = async (id, name) => (await api.related(TR, id, OPS, ['Product'])).find(x => x.Product === name) || {};
const reservedIs = async (c, id, name, want, secs = 90) => { let q; for (const t0 = Date.now(); ; await sleep(1500)) { q = (await reserved(id, name)).reduce((a, l) => a + num(l.Quantity), 0); if (q === want || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${short(name)} in all`, q, want); return q; };
// the steps of a transfer, each only when it is still to do
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 90); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 120); };
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open(TR, id); await press(c, 'Cancel Transfer'); await c.until(TR, id, {'Status': 'Cancelled'}, 90); };
const errOf = async id => (await api.get(TR, id, ['Stock Validation Message']))['Stock Validation Message'] || '';
const CR = '6ac62016c95312eaa177115e';
// Create Return on a done transfer: gives the id of the new return
const giveBack = async (c, from, key) => { if (!S[key]) { const had = (await api.related(TR, from, 'Returns', [])).map(r => r._rowid); await ems.open(TR, from); await press(c, 'Create Return'); const id = await born(TR, from, 'Returns', had); if (id) S[key] = id; } return T.need(key); };
const demand = async (id, name) => num((await api.get(MOVE, (await opOf(id, name))._rowid, ['Demand'])).Demand);
const worth = async (c, hand, value) => { await c.until('Product Variants', T.need('stoolV'), {'On Hand': hand}, 90); await c.until('Products', S.stool, value === undefined ? {'On Hand': hand} : {'On Hand': hand, 'Total Value': value}, 90); };
// ─── helpers of the flows 12 to 17: lots and serial numbers
const VAR = 'Product Variants', LOT = 'Lots & Serial Numbers', SQ = 'Stock', OT = 'Operation Types', GEN = 'Generate Serials / Lots', VALIDATE = '6ac5a9a7a7d67805999c1b2e';
const inside = x => !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x), leanest = o => JSON.stringify(Object.entries(o).filter(([, v]) => Array.isArray(v) ? v.some(Boolean) : v).sort());
// the stock of a product by lot: {'lot @ place': [on hand, reserved, free]}; vendors, customers and scrap do not count
const lotStock = async key => { const o = {}; for (const x of await api.find(SQ, '', ['Location', 'Lot/Serial Number', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})) if (inside(x.Location)) { const k = `${short(x['Lot/Serial Number'] || '-')} @ ${x.Location}`, v = [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]; o[k] = o[k] ? o[k].map((a, i) => a + v[i]) : v; } return o; };
const lotStockIs = async (c, key, want, secs = 90) => { let s; const w = leanest(Object.fromEntries(Object.entries(want).map(([k, v]) => [/ @ /.test(k) ? k : `${k} @ ${st()}`, Array.isArray(v) ? v : [v, 0, v]]))); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotStock(key)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${key} by lot [on hand, reserved, free]`, s, w); };
// what the lines of a transfer hold of a product: {lot: quantity}; lines of 0 do not count
const lotLines = async (id, name) => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Lot/Serial Number'])) if (l.Product === name && num(l.Quantity)) { const k = short(l['Lot/Serial Number'] || '-'); o[k] = (o[k] || 0) + num(l.Quantity); } return o; };
const lotLinesAre = async (c, id, name, want, secs = 90) => { let s; const w = leanest(want); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotLines(id, name)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`lines of ${short(name)} by lot`, s, w); };
const hand = async (c, key, q, value) => { await c.until(VAR, T.need(key + 'V'), {'On Hand': q}, 90); await c.until('Products', T.need(key), value === undefined ? {'On Hand': q} : {'On Hand': q, 'Total Value': value}, 90); };
// the lot of a product: its record id
const lotId = async (name, key) => (await api.find(LOT, '', ['Lot/Serial Number'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})).find(x => x['Lot/Serial Number'] === name)?._rowid;
// a button in the window of an operation, opened from the transfer
const onOperation = async (id, name, work) => { await ems.open(TR, id); await openLine(OPS, MOVE, name); const keep = ems.cur; ems.cur = L.wsMeta(MOVE); try { return await work(); } finally { ems.cur = keep; } };
// Validate that must be refused: the reason stands on the transfer
const refusedValidate = async (c, id, label, rx, stays = 'Ready') => { const from = since(); await ems.open(TR, id); await press(c, 'Validate'); let e = ''; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { e = await errOf(id); if (rx.test(e)) break; } if (!rx.test(e)) { const s = await said(VALIDATE, from, '', rx, 20); if (rx.test(s)) e = s; } c.eq(label, e, rx); await sleep(2000); c.eq('status afterwards', await status(id), stays); return e; };
const addDays = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
// a new record on its form, as ems.create, but patient while the page is still being drawn
const create = async (ws, v, view) => { await fresh(ws, view); await fill(v); return ems.submit(); };

// ═══ part 2
const page1 = ems.page;
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
// a picker that has not found a name in its time is tried again: the pages are slow when many tests run
const fill = async (v, o) => { for (let i = 0; ; i++) { try { return await ems.fill(v, o); } catch (e) { if (i > 1 || !/does not offer/.test(String(e))) throw e; await ems.closePop().catch(() => {}); await sleep(5000); } } };
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { for (let i = 0; ; i++) { try { await ems.startNew(ws, view); break; } catch (e) { if (i > 1 || !/no New button/.test(String(e))) throw e; await sleep(5000); } } await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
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
const editLine = async (c, table, child, word, values) => { await openLine(table, child, word); await fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
// what a picker offers, without choosing
const offered = async (field, word, opts) => {
  const { loc } = await ems.item(field, opts), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
// the search box of the list itself (the first magnifying glass on the page is the search of the whole app)
const search1 = async word => { const h = page1.locator('.sheetHeader .searchInputComp').first(); await h.waitFor({timeout: 25000}); if (!(await h.locator('input:visible').count())) { await h.locator('.icon-search').first().click(); await sleep(400); } return ems.listRows(word); };
const search = async word => { for (let i = 0; ; i++) { try { return await search1(word); } catch (e) { if (i > 1) throw e; await sleep(4000); } } };
// the stock lines of one product in the warehouses (as in Odoo vendors, customers and adjustments have lines of their own): {place: [on hand, reserved, free]}
const stock = async name => Object.fromEntries((await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Reserved', 'Free To Use'])).filter(x => x.Product === name && !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location)).map(x => [x.Location, [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]]));
// wait until the stock lines are as wanted: {place: [on hand, reserved, free]}; places with nothing on them do not count
const stockIs = async (c, name, want, secs = 60) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// a button under a menu is now and then not drawn yet when the helper looks for it: look again
// the same button on another document within 5 seconds is not heard by the app: wait between two presses of one name
const lastPress = {};
const push = async (name, opts) => { const w = 6500 - (Date.now() - (lastPress[name] || 0)); if (w > 0) await sleep(w); lastPress[name] = Date.now(); for (let i = 0; ; i++) { try { return await ems.press(name, opts); } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const press = async (c, name, opts) => { const p = await push(name, opts); c.ok(`${name}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); return p; };
// a new transfer with its operations, typed on one form as a user does: transfer(c, 'Delivery Orders', customer, [[product, demand], …], {field: value})
const transfer = async (c, type, contact, lines, more = {}) => {
  const B = T.from('E2E-WMS-01').names; await fresh('Transfers', 'All Transfers'); await fill({'Operation Type': /: |^TEST/.test(type) ? type : `${B.main}: ${type}`, 'Contact': contact, ...more}); await ems.idle(500, 4000);
  for (const [product, demand, unit] of lines) await newLine('Operations', 'Stock Moves', async () => { await fill({'Product': product, 'Demand': demand, ...(unit ? {'Unit': unit} : {})}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; });
  const r = await ems.submit(); c.saved(`${type} of ${lines.map(l => l[1]).join(' and ')}`, r); return r.rowId;
};
// a product of this flow; its variant is waited for
const product = async (c, key, v) => {
  const B = T.from('E2E-WMS-01').names; if (!S[key]) { await fresh('Products', 'Products'); await fill({'Name': S.names[key], 'Unit': 'Units', 'Category': B.hardware, ...v}); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; }
  if (!S[key + 'V']) { const r = await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 60}); if (r[0]) S[key + 'V'] = r[0]._rowid; }
};
const st = () => `${T.from('E2E-WMS-01').names.MA}/Stock`, shelf = k => `${st()}/${T.from('E2E-WMS-01').names[k]}`;
const reserved = async (id, name) => (await api.related('Transfers', id, 'Detailed Operations', ['Product', 'Quantity', 'From', 'To', 'Status'])).filter(x => !name || x.Product === name);
// the box Product Availability is a small page of its own inside the form
const availability = async (want, secs = 30) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1000)) { t = (await (await ems.item('Product Availability')).loc.frameLocator('iframe').locator('body').innerText({timeout: 5000}).catch(() => '')).replace(/\s+/g, ' ').trim(); if (want.test(t) || Date.now() - t0 > secs * 1000) return t; } };
// the names of the transfers a view lists, searched by a word
const listed = async (view, word) => { await ems.list('Transfers', view); return (await search(word)).map(x => x.Reference); };
// what a transfer has reserved of a product: {shelf: quantity}. A line of 0 at the transfer's own place stands for what is still missing; it does not count
const linesAre = async (c, id, name, want, secs = 60) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.From] = (o[l.From] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${name.replace(/^TEST 26DEC WMS /, '')}`, lean(o), lean(want)); return o; };
// a radio button that is chosen already is cleared by a second click: choose only what is not chosen yet
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await fill({[f]: w}); } };
// the button Add a Product (menu Goods): its picture carries text of its own, so ems.press does not find it by its name; its window makes the operation
const addProduct = async (c, name, demand) => {
  const trg = page1.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn'), li = page1.locator('.hap-dropdown:visible li[role=menuitem][title="Add a Product"]'); let hit = false;
  for (let i = 0; i < await trg.count() && !hit; i++) { if (!(await trg.nth(i).isVisible())) continue; await trg.nth(i).click(); await sleep(600); if (await li.count()) { await li.first().click(); hit = true; } else { await page1.mouse.click(700, 12); await sleep(300); } }
  c.ok('Add a Product is offered', hit); await page1.locator('.workSheetNewRecord:visible .customFormItem, .hap-modal:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000);
  const keep = ems.cur; ems.cur = L.wsMeta('Stock Moves'); try { await fill({'Product': name, 'Demand': demand}); const w = page1.locator('.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible').last(); await w.locator('button, .Button').filter({hasText: /^\s*(OK|Submit|Save|Confirm)\s*$/}).last().click(); await sleep(2500); await ems.idle(800, 9000); } finally { ems.cur = keep; }
};
// what a workflow says on the screen cannot be seen in this browser: the run history has the words
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, from, title, rx, secs = 90) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* (?:[rx]\d+[a-z]? )?/, '');      // without the mark of a repeat
const status = async id => (await api.get(TR, id, ['Status'])).Status;
const ref = async id => (await api.get(TR, id, ['Reference'])).Reference;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = [], secs = 90) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)), undefined, secs)) || [])[0]?._rowid;
const opOf = async (id, name) => (await api.related(TR, id, OPS, ['Product'])).find(x => x.Product === name) || {};
const reservedIs = async (c, id, name, want, secs = 90) => { let q; for (const t0 = Date.now(); ; await sleep(1500)) { q = (await reserved(id, name)).reduce((a, l) => a + num(l.Quantity), 0); if (q === want || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${short(name)} in all`, q, want); return q; };
// the steps of a transfer, each only when it is still to do
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 90); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 120); };
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open(TR, id); await press(c, 'Cancel Transfer'); await c.until(TR, id, {'Status': 'Cancelled'}, 90); };
const errOf = async id => (await api.get(TR, id, ['Stock Validation Message']))['Stock Validation Message'] || '';
const CR = '6ac62016c95312eaa177115e';
// Create Return on a done transfer: gives the id of the new return
const giveBack = async (c, from, key) => { if (!S[key]) { const had = (await api.related(TR, from, 'Returns', [])).map(r => r._rowid); await ems.open(TR, from); await press(c, 'Create Return'); const id = await born(TR, from, 'Returns', had); if (id) S[key] = id; } return T.need(key); };
const demand = async (id, name) => num((await api.get(MOVE, (await opOf(id, name))._rowid, ['Demand'])).Demand);
const worth = async (c, hand, value) => { await c.until('Product Variants', T.need('stoolV'), {'On Hand': hand}, 90); await c.until('Products', S.stool, value === undefined ? {'On Hand': hand} : {'On Hand': hand, 'Total Value': value}, 90); };
// ─── helpers of the flows 12 to 17: lots and serial numbers
const VAR = 'Product Variants', LOT = 'Lots & Serial Numbers', SQ = 'Stock', OT = 'Operation Types', GEN = 'Generate Serials / Lots', VALIDATE = '6ac5a9a7a7d67805999c1b2e';
const inside = x => !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x), leanest = o => JSON.stringify(Object.entries(o).filter(([, v]) => Array.isArray(v) ? v.some(Boolean) : v).sort());
// the stock of a product by lot: {'lot @ place': [on hand, reserved, free]}; vendors, customers and scrap do not count
const lotStock = async key => { const o = {}; for (const x of await api.find(SQ, '', ['Location', 'Lot/Serial Number', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})) if (inside(x.Location)) { const k = `${short(x['Lot/Serial Number'] || '-')} @ ${x.Location}`, v = [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]; o[k] = o[k] ? o[k].map((a, i) => a + v[i]) : v; } return o; };
const lotStockIs = async (c, key, want, secs = 90) => { let s; const w = leanest(Object.fromEntries(Object.entries(want).map(([k, v]) => [/ @ /.test(k) ? k : `${k} @ ${st()}`, Array.isArray(v) ? v : [v, 0, v]]))); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotStock(key)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${key} by lot [on hand, reserved, free]`, s, w); };
// what the lines of a transfer hold of a product: {lot: quantity}; lines of 0 do not count
const lotLines = async (id, name) => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Lot/Serial Number'])) if (l.Product === name && num(l.Quantity)) { const k = short(l['Lot/Serial Number'] || '-'); o[k] = (o[k] || 0) + num(l.Quantity); } return o; };
const lotLinesAre = async (c, id, name, want, secs = 90) => { let s; const w = leanest(want); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotLines(id, name)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`lines of ${short(name)} by lot`, s, w); };
const hand = async (c, key, q, value) => { await c.until(VAR, T.need(key + 'V'), {'On Hand': q}, 90); await c.until('Products', T.need(key), value === undefined ? {'On Hand': q} : {'On Hand': q, 'Total Value': value}, 90); };
// the lot of a product: its record id
const lotId = async (name, key) => (await api.find(LOT, '', ['Lot/Serial Number'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})).find(x => x['Lot/Serial Number'] === name)?._rowid;
// a button in the window of an operation, opened from the transfer
const onOperation = async (id, name, work) => { await ems.open(TR, id); await openLine(OPS, MOVE, name); const keep = ems.cur; ems.cur = L.wsMeta(MOVE); try { return await work(); } finally { ems.cur = keep; } };
// Validate that must be refused: the reason stands on the transfer
const refusedValidate = async (c, id, label, rx, stays = 'Ready') => { const from = since(); await ems.open(TR, id); await press(c, 'Validate'); let e = ''; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { e = await errOf(id); if (rx.test(e)) break; } if (!rx.test(e)) { const s = await said(VALIDATE, from, '', rx, 20); if (rx.test(s)) e = s; } c.eq(label, e, rx); await sleep(2000); c.eq('status afterwards', await status(id), stays); return e; };
const addDays = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
// a new record on its form, as ems.create, but patient while the page is still being drawn
const create = async (ws, v, view) => { await fresh(ws, view); await fill(v); return ems.submit(); };
const RR = 'Reordering Rules', PO = 'Purchase Orders', OR = 'Orders', WHS = 'Warehouses', LOC = 'Locations', SC = 'Scrap';
const hb = x => `${S.names.HB}/${x}`, hubShelf = () => hb(`Stock/${S.names.shelf}`), hubType = x => `${S.names.hub}: ${x}`;
const motors = async (c, want, secs = 90) => stockIs(c, S.names.motor, Object.fromEntries(Object.entries(want).map(([k, v]) => [k, Array.isArray(v) ? v : [v, 0, v]])), secs);
const have = async (c, q, value) => { await c.until(VAR, T.need('motorV'), {'On Hand': q}, 90); await c.until('Products', S.motor, value === undefined ? {'On Hand': q} : {'On Hand': q, 'Total Value': value}, 90); };
// the transfer that follows a done one by itself
const next = async (c, id, key, want, had = []) => { S[key] = S[key] || await born(TR, id, 'Next Transfers', had, 120); await c.until(TR, T.need(key), {'Status': /Ready|Done|Cancelled/, ...want}, 120); return S[key]; };
const asked = async c => { let b = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); } c.ok('it asks about the rest', b.includes('Create Backorder') && b.includes('No Backorder'), b.join(', ')); };
const PICK = () => ({'Operation Type': hubType('Pick'), 'Source Location': hb('Stock'), 'Destination Location': hb('Packing Zone')}), PACK = () => ({'Operation Type': hubType('Pack'), 'Source Location': hb('Packing Zone'), 'Destination Location': hb('Output')}), SHIP = () => ({'Operation Type': hubType('Delivery Orders'), 'Source Location': hb('Output'), 'Destination Location': /Customers/});
// a sales order of motors from the hub, confirmed
const order = async (c, key, q) => {
  const N = S.names; if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); await ems.addRow('Order Lines', {'Product': N.motor, 'Quantity': q}); await fill({'Warehouse': N.hub, 'Customer Reference': T.name(key)}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  const o = await c.until(OR, T.need(key), {'Warehouse': N.hub, 'Untaxed Amount': 60 * q}, 90); if ((await api.get(OR, S[key], ['Status'])).Status === 'Quotation') { await ems.open(OR, S[key]); await press(c, 'Confirm'); } await c.until(OR, S[key], {'Status': /Sales Order|Cancelled/}, 90); S[key + 'no'] = (await api.get(OR, S[key], ['Number'])).Number;
};
const deliveries = async key => (await api.related(OR, S[key], 'Deliveries', ['Reference', 'Operation Type', 'Status']));
const sent = async (c, key, q) => c.lines(OR, S[key], 'Order Lines', [{'Product': S.names.motor, 'Quantity Delivered': q}], {secs: 90});
// a short name of three letters that stands nowhere yet
const free = async key => { if (S.names[key]) return S.names[key]; for (let i = 0; i < 10; i++) { const x = T.code(key, 3, 'BCDFGHJKLMNPQRSTVWXZ'), hits = await Promise.all([['Warehouses', 'Short Name'], ['Locations', 'Location Name'], ['Operation Types', 'Operation Type'], ['Stock Rules', 'Rule Name'], ['Routes', 'Route']].map(([w, f]) => api.find(w, x, [f], {pageSize: 5}))); if (hits.every(h => !h.length)) { S.names = {...S.names, [key]: x}; return x; } delete S['code_' + key]; } throw new Error('no free short name found'); };
await T.step(1, async c => {
  S.names = S.names || {hub: T.name('Hub'), shelf: T.name('Hub shelf'), vendor: T.name('Hub vendor'), motor: T.name('motor')}; const HB = await free('HB'), N = S.names;
  if (!S.hub) { await fresh(WHS, 'Warehouses'); await fill({'Warehouse': N.hub, 'Short Name': HB, 'Buy to Resupply': 'on'}); await choose({'Incoming Shipments': 'Receive, Quality Control, then Store (3 steps)', 'Outgoing Shipments': 'Pick, Pack, then Deliver (3 steps)'}); const r = await ems.submit(); c.saved('warehouse', r); S.hub = r.rowId; }
  await c.rec(WHS, T.need('hub'), {'Warehouse': N.hub, 'Short Name': HB, 'Incoming Shipments': /3 steps/, 'Outgoing Shipments': /3 steps/, 'Buy to Resupply': 'on'});
  const p = await poll(() => api.find(LOC, HB, ['Full Location Path', 'Active']), l => l && l.length >= 6 && l.every(x => x['Full Location Path']) && l.filter(x => x.Active === 'on').length >= 6, 120); c.eq('active places', p.filter(x => x.Active === 'on' && x['Full Location Path'] !== hubShelf()).map(x => x['Full Location Path']).sort().join(', '), [HB, ...['Input', 'Output', 'Packing Zone', 'Quality Control', 'Stock'].map(hb)].join(', '));
  const t = await poll(() => api.find(OT, N.hub, ['Operation Type', 'Active', 'Source Location', 'Destination Location']), l => l && l.filter(x => x.Active === 'on').length >= 8, 120), one = n => t.find(x => x['Operation Type'] === hubType(n)) || {}; c.eq('active types', t.filter(x => x.Active === 'on').map(x => x['Operation Type'].replace(N.hub + ': ', '')).filter(x => x !== 'Repairs').sort().join(', '), 'Delivery Orders, Internal Transfers, Manufacturing, Pack, Pick, Quality Control, Receipts, Storage');
  c.eq('Receipts bring goods to', one('Receipts')['Destination Location'], hb('Input')); c.eq('Delivery Orders take them from', one('Delivery Orders')['Source Location'], hb('Output'));
  const ro = await poll(() => api.find('Routes', N.hub, ['Route', 'Active']), l => l && l.filter(x => /3 steps/i.test(x.Route)).length >= 2, 90); c.ok('the names of its two routes say 3 steps', ro.filter(x => /3 steps/i.test(x.Route)).length === 2, ro.map(x => short(x.Route)).join(' · '));
  if (!S.shelf) { await fresh(LOC, 'Locations'); await fill({'Location Name': N.shelf, 'Parent Location': hb('Stock')}); await choose({'Location Type': 'Internal'}); const r = await ems.submit(); c.saved('Hub shelf', r); S.shelf = r.rowId; } await c.until(LOC, T.need('shelf'), {'Full Location Path': hubShelf(), 'Location Type': 'Internal', 'Active': 'on'}, 60);
}, {limit: 480});
await T.step(2, async c => {
  const N = S.names; T.need('shelf'); if (!S.vendor) { const r = await create('Contacts', {'Name': N.vendor, 'Country': 'Malaysia'}, 'Vendors'); c.saved('vendor', r); S.vendor = r.rowId; }
  await product(c, 'motor', {'Purchase': 'on', 'Cost': 40, 'Sales Price': 60}); if (!S.price) { await ems.open('Products', S.motor); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': N.vendor, 'Unit Price': 40}); c.saved('vendor price', r); S.price = r.rowId || true; }
  if (!S.rule) { await fresh(RR, 'Reordering Rules'); await fill({'Product': N.motor, 'Warehouse': N.hub}); await sleep(3000); await fill({'Location': hubShelf(), 'Min': 5, 'Max': 20, 'Trigger': 'Manual'}); const r = await ems.submit(); c.saved('rule', r); S.rule = r.rowId; }
  await c.until(RR, T.need('rule'), {'Location': hubShelf(), 'Route': /^Buy/, 'Vendor': N.vendor, ...(S.po ? {} : {'Forecast': 0, 'To Order': 20})}, 120);
  if (!S.po) { await sleep(3000); await ems.open(RR, S.rule); await press(c, 'Order'); S.po = (await poll(() => api.find(PO, '', ['Status'], {where: {'Vendor': S.vendor}}), undefined, 120))?.[0]?._rowid; }
  await c.until(PO, T.need('po'), {'Untaxed Amount': 800, 'Deliver To': hubType('Receipts')}, 90); await c.lines(PO, S.po, 'Order Lines', [{'Product': N.motor, 'Quantity': 20, 'Unit Price': 40}], {secs: 30});
  if (/^(RFQ|Request)/.test((await api.get(PO, S.po, ['Status'])).Status)) { await ems.open(PO, S.po); await press(c, 'Confirm Order'); } await c.until(PO, S.po, {'Status': 'Purchase Order'}, 90); S.receipt = S.receipt || await born(PO, S.po, 'Receipts');
  await c.until(TR, T.need('receipt'), {'Status': /Ready|Done/, 'Operation Type': hubType('Receipts'), 'Source Location': /Vendors/, 'Destination Location': hb('Input')}, 90);
}, {limit: 600});
await T.step(3, async c => {
  if ((await status(T.need('receipt'))) !== 'Done') { await ems.open(TR, S.receipt); if ((await ems.value('Priority')) !== 'Urgent') { await fill({'Priority': 'Urgent'}); c.saved('Priority', await ems.save()); } await done(c, S.receipt); }
  await next(c, S.receipt, 'qc', {'Priority': 'Urgent', 'Operation Type': hubType('Quality Control'), 'Source Location': hb('Input'), 'Destination Location': hb('Quality Control')});
  if ((await status(S.qc)) === 'Ready') { await reservedIs(c, S.qc, S.names.motor, 20); await motors(c, {[hb('Input')]: [20, 20, 0]}); await sleep(3000); await ems.open(RR, S.rule); await press(c, 'Refresh Replenishment'); await c.until(RR, S.rule, {'Forecast': 20, 'To Order': 0}, 90); }
}, {limit: 420});
await T.step(4, async c => {
  const N = S.names; await done(c, T.need('qc')); S.store = S.store || await born(TR, S.qc, 'Next Transfers', [], 120); let empty = 0; const turns = []; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1000)) { const s = await status(T.need('store')), q = (await reserved(S.store, N.motor)).reduce((a, l) => a + num(l.Quantity), 0); if (turns[turns.length - 1] !== `${s} ${q}`) turns.push(`${s} ${q}`); if (s === 'Ready' && !q) empty++; if (s !== 'Waiting' && s !== 'Draft' && q) break; }
  c.eq('times it stood on Ready with nothing reserved', empty, 0); c.saw(`what it went through: ${turns.join(' > ')}`); await c.until(TR, S.store, {'Status': /Ready|Done/, 'Operation Type': hubType('Storage'), 'Source Location': hb('Quality Control')}, 90);
  if ((await status(S.store)) === 'Ready') { await reservedIs(c, S.store, N.motor, 20); await motors(c, {[hb('Quality Control')]: [20, 20, 0]}); } c.eq('its line goes to', (await reserved(S.store, N.motor)).filter(x => num(x.Quantity)).map(x => x.To).join(', '), hubShelf());
}, {limit: 420});
await T.step(5, async c => {
  const N = S.names; if ((await status(T.need('store'))) !== 'Done') { await ems.open(TR, S.store); await editLine(c, DET, LINE, x => x.Product === N.motor && num(x.Quantity) === 20, {'Quantity': 18}); await sleep(3000); await ems.open(TR, S.store); await press(c, 'Validate'); await asked(c); await press(c, 'No Backorder'); } await c.until(TR, S.store, {'Status': 'Done'}, 90);
  if (!S.broken) { await motors(c, {[hubShelf()]: 18, [hb('Quality Control')]: 2}); const r = await create(SC, {'Product': N.motor, 'Quantity': 2, 'Source Location': hb('Quality Control'), 'Scrap Reason': B.forklift}, 'Scrap Orders'); c.saved('scrap', r); S.broken = r.rowId; }
  if ((await api.get(SC, T.need('broken'), ['Status'])).Status !== 'Done') { await ems.open(SC, S.broken); await press(c, 'Confirm'); } await c.until(SC, S.broken, {'Status': 'Done', 'Source Location': hb('Quality Control')}, 90);
  if (!S.O1) { await motors(c, {[hubShelf()]: 18}); await have(c, 18, 720); } const open = (await api.find(TR, N.motor, ['Reference', 'Status', 'Purchase Orders', 'Source Document'])).concat(await api.find(TR, (await api.get(PO, S.po, ['Order Reference']))['Order Reference'], ['Reference', 'Status'])).filter(x => /Ready|Waiting|Draft/.test(x.Status)); c.eq('open transfers of this purchase', [...new Set(open.map(x => x.Reference))].join(', '), '');
}, {limit: 480});

// ═══ part 3
const page1 = ems.page;
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
// a picker that has not found a name in its time is tried again: the pages are slow when many tests run
const fill = async (v, o) => { for (let i = 0; ; i++) { try { return await ems.fill(v, o); } catch (e) { if (i > 1 || !/does not offer/.test(String(e))) throw e; await ems.closePop().catch(() => {}); await sleep(5000); } } };
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { for (let i = 0; ; i++) { try { await ems.startNew(ws, view); break; } catch (e) { if (i > 1 || !/no New button/.test(String(e))) throw e; await sleep(5000); } } await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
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
const editLine = async (c, table, child, word, values) => { await openLine(table, child, word); await fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
// what a picker offers, without choosing
const offered = async (field, word, opts) => {
  const { loc } = await ems.item(field, opts), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
// the search box of the list itself (the first magnifying glass on the page is the search of the whole app)
const search1 = async word => { const h = page1.locator('.sheetHeader .searchInputComp').first(); await h.waitFor({timeout: 25000}); if (!(await h.locator('input:visible').count())) { await h.locator('.icon-search').first().click(); await sleep(400); } return ems.listRows(word); };
const search = async word => { for (let i = 0; ; i++) { try { return await search1(word); } catch (e) { if (i > 1) throw e; await sleep(4000); } } };
// the stock lines of one product in the warehouses (as in Odoo vendors, customers and adjustments have lines of their own): {place: [on hand, reserved, free]}
const stock = async name => Object.fromEntries((await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Reserved', 'Free To Use'])).filter(x => x.Product === name && !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location)).map(x => [x.Location, [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]]));
// wait until the stock lines are as wanted: {place: [on hand, reserved, free]}; places with nothing on them do not count
const stockIs = async (c, name, want, secs = 60) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// a button under a menu is now and then not drawn yet when the helper looks for it: look again
// the same button on another document within 5 seconds is not heard by the app: wait between two presses of one name
const lastPress = {};
const push = async (name, opts) => { const w = 6500 - (Date.now() - (lastPress[name] || 0)); if (w > 0) await sleep(w); lastPress[name] = Date.now(); for (let i = 0; ; i++) { try { return await ems.press(name, opts); } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const press = async (c, name, opts) => { const p = await push(name, opts); c.ok(`${name}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); return p; };
// a new transfer with its operations, typed on one form as a user does: transfer(c, 'Delivery Orders', customer, [[product, demand], …], {field: value})
const transfer = async (c, type, contact, lines, more = {}) => {
  const B = T.from('E2E-WMS-01').names; await fresh('Transfers', 'All Transfers'); await fill({'Operation Type': /: |^TEST/.test(type) ? type : `${B.main}: ${type}`, 'Contact': contact, ...more}); await ems.idle(500, 4000);
  for (const [product, demand, unit] of lines) await newLine('Operations', 'Stock Moves', async () => { await fill({'Product': product, 'Demand': demand, ...(unit ? {'Unit': unit} : {})}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; });
  const r = await ems.submit(); c.saved(`${type} of ${lines.map(l => l[1]).join(' and ')}`, r); return r.rowId;
};
// a product of this flow; its variant is waited for
const product = async (c, key, v) => {
  const B = T.from('E2E-WMS-01').names; if (!S[key]) { await fresh('Products', 'Products'); await fill({'Name': S.names[key], 'Unit': 'Units', 'Category': B.hardware, ...v}); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; }
  if (!S[key + 'V']) { const r = await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 60}); if (r[0]) S[key + 'V'] = r[0]._rowid; }
};
const st = () => `${T.from('E2E-WMS-01').names.MA}/Stock`, shelf = k => `${st()}/${T.from('E2E-WMS-01').names[k]}`;
const reserved = async (id, name) => (await api.related('Transfers', id, 'Detailed Operations', ['Product', 'Quantity', 'From', 'To', 'Status'])).filter(x => !name || x.Product === name);
// the box Product Availability is a small page of its own inside the form
const availability = async (want, secs = 30) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1000)) { t = (await (await ems.item('Product Availability')).loc.frameLocator('iframe').locator('body').innerText({timeout: 5000}).catch(() => '')).replace(/\s+/g, ' ').trim(); if (want.test(t) || Date.now() - t0 > secs * 1000) return t; } };
// the names of the transfers a view lists, searched by a word
const listed = async (view, word) => { await ems.list('Transfers', view); return (await search(word)).map(x => x.Reference); };
// what a transfer has reserved of a product: {shelf: quantity}. A line of 0 at the transfer's own place stands for what is still missing; it does not count
const linesAre = async (c, id, name, want, secs = 60) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.From] = (o[l.From] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${name.replace(/^TEST 26DEC WMS /, '')}`, lean(o), lean(want)); return o; };
// a radio button that is chosen already is cleared by a second click: choose only what is not chosen yet
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await fill({[f]: w}); } };
// the button Add a Product (menu Goods): its picture carries text of its own, so ems.press does not find it by its name; its window makes the operation
const addProduct = async (c, name, demand) => {
  const trg = page1.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn'), li = page1.locator('.hap-dropdown:visible li[role=menuitem][title="Add a Product"]'); let hit = false;
  for (let i = 0; i < await trg.count() && !hit; i++) { if (!(await trg.nth(i).isVisible())) continue; await trg.nth(i).click(); await sleep(600); if (await li.count()) { await li.first().click(); hit = true; } else { await page1.mouse.click(700, 12); await sleep(300); } }
  c.ok('Add a Product is offered', hit); await page1.locator('.workSheetNewRecord:visible .customFormItem, .hap-modal:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000);
  const keep = ems.cur; ems.cur = L.wsMeta('Stock Moves'); try { await fill({'Product': name, 'Demand': demand}); const w = page1.locator('.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible').last(); await w.locator('button, .Button').filter({hasText: /^\s*(OK|Submit|Save|Confirm)\s*$/}).last().click(); await sleep(2500); await ems.idle(800, 9000); } finally { ems.cur = keep; }
};
// what a workflow says on the screen cannot be seen in this browser: the run history has the words
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, from, title, rx, secs = 90) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* (?:[rx]\d+[a-z]? )?/, '');      // without the mark of a repeat
const status = async id => (await api.get(TR, id, ['Status'])).Status;
const ref = async id => (await api.get(TR, id, ['Reference'])).Reference;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = [], secs = 90) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)), undefined, secs)) || [])[0]?._rowid;
const opOf = async (id, name) => (await api.related(TR, id, OPS, ['Product'])).find(x => x.Product === name) || {};
const reservedIs = async (c, id, name, want, secs = 90) => { let q; for (const t0 = Date.now(); ; await sleep(1500)) { q = (await reserved(id, name)).reduce((a, l) => a + num(l.Quantity), 0); if (q === want || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${short(name)} in all`, q, want); return q; };
// the steps of a transfer, each only when it is still to do
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 90); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 120); };
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open(TR, id); await press(c, 'Cancel Transfer'); await c.until(TR, id, {'Status': 'Cancelled'}, 90); };
const errOf = async id => (await api.get(TR, id, ['Stock Validation Message']))['Stock Validation Message'] || '';
const CR = '6ac62016c95312eaa177115e';
// Create Return on a done transfer: gives the id of the new return
const giveBack = async (c, from, key) => { if (!S[key]) { const had = (await api.related(TR, from, 'Returns', [])).map(r => r._rowid); await ems.open(TR, from); await press(c, 'Create Return'); const id = await born(TR, from, 'Returns', had); if (id) S[key] = id; } return T.need(key); };
const demand = async (id, name) => num((await api.get(MOVE, (await opOf(id, name))._rowid, ['Demand'])).Demand);
const worth = async (c, hand, value) => { await c.until('Product Variants', T.need('stoolV'), {'On Hand': hand}, 90); await c.until('Products', S.stool, value === undefined ? {'On Hand': hand} : {'On Hand': hand, 'Total Value': value}, 90); };
// ─── helpers of the flows 12 to 17: lots and serial numbers
const VAR = 'Product Variants', LOT = 'Lots & Serial Numbers', SQ = 'Stock', OT = 'Operation Types', GEN = 'Generate Serials / Lots', VALIDATE = '6ac5a9a7a7d67805999c1b2e';
const inside = x => !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x), leanest = o => JSON.stringify(Object.entries(o).filter(([, v]) => Array.isArray(v) ? v.some(Boolean) : v).sort());
// the stock of a product by lot: {'lot @ place': [on hand, reserved, free]}; vendors, customers and scrap do not count
const lotStock = async key => { const o = {}; for (const x of await api.find(SQ, '', ['Location', 'Lot/Serial Number', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})) if (inside(x.Location)) { const k = `${short(x['Lot/Serial Number'] || '-')} @ ${x.Location}`, v = [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]; o[k] = o[k] ? o[k].map((a, i) => a + v[i]) : v; } return o; };
const lotStockIs = async (c, key, want, secs = 90) => { let s; const w = leanest(Object.fromEntries(Object.entries(want).map(([k, v]) => [/ @ /.test(k) ? k : `${k} @ ${st()}`, Array.isArray(v) ? v : [v, 0, v]]))); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotStock(key)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${key} by lot [on hand, reserved, free]`, s, w); };
// what the lines of a transfer hold of a product: {lot: quantity}; lines of 0 do not count
const lotLines = async (id, name) => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Lot/Serial Number'])) if (l.Product === name && num(l.Quantity)) { const k = short(l['Lot/Serial Number'] || '-'); o[k] = (o[k] || 0) + num(l.Quantity); } return o; };
const lotLinesAre = async (c, id, name, want, secs = 90) => { let s; const w = leanest(want); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotLines(id, name)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`lines of ${short(name)} by lot`, s, w); };
const hand = async (c, key, q, value) => { await c.until(VAR, T.need(key + 'V'), {'On Hand': q}, 90); await c.until('Products', T.need(key), value === undefined ? {'On Hand': q} : {'On Hand': q, 'Total Value': value}, 90); };
// the lot of a product: its record id
const lotId = async (name, key) => (await api.find(LOT, '', ['Lot/Serial Number'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})).find(x => x['Lot/Serial Number'] === name)?._rowid;
// a button in the window of an operation, opened from the transfer
const onOperation = async (id, name, work) => { await ems.open(TR, id); await openLine(OPS, MOVE, name); const keep = ems.cur; ems.cur = L.wsMeta(MOVE); try { return await work(); } finally { ems.cur = keep; } };
// Validate that must be refused: the reason stands on the transfer
const refusedValidate = async (c, id, label, rx, stays = 'Ready') => { const from = since(); await ems.open(TR, id); await press(c, 'Validate'); let e = ''; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { e = await errOf(id); if (rx.test(e)) break; } if (!rx.test(e)) { const s = await said(VALIDATE, from, '', rx, 20); if (rx.test(s)) e = s; } c.eq(label, e, rx); await sleep(2000); c.eq('status afterwards', await status(id), stays); return e; };
const addDays = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
// a new record on its form, as ems.create, but patient while the page is still being drawn
const create = async (ws, v, view) => { await fresh(ws, view); await fill(v); return ems.submit(); };
const RR = 'Reordering Rules', PO = 'Purchase Orders', OR = 'Orders', WHS = 'Warehouses', LOC = 'Locations', SC = 'Scrap';
const hb = x => `${S.names.HB}/${x}`, hubShelf = () => hb(`Stock/${S.names.shelf}`), hubType = x => `${S.names.hub}: ${x}`;
const motors = async (c, want, secs = 90) => stockIs(c, S.names.motor, Object.fromEntries(Object.entries(want).map(([k, v]) => [k, Array.isArray(v) ? v : [v, 0, v]])), secs);
const have = async (c, q, value) => { await c.until(VAR, T.need('motorV'), {'On Hand': q}, 90); await c.until('Products', S.motor, value === undefined ? {'On Hand': q} : {'On Hand': q, 'Total Value': value}, 90); };
// the transfer that follows a done one by itself
const next = async (c, id, key, want, had = []) => { S[key] = S[key] || await born(TR, id, 'Next Transfers', had, 120); await c.until(TR, T.need(key), {'Status': /Ready|Done|Cancelled/, ...want}, 120); return S[key]; };
const asked = async c => { let b = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); } c.ok('it asks about the rest', b.includes('Create Backorder') && b.includes('No Backorder'), b.join(', ')); };
const PICK = () => ({'Operation Type': hubType('Pick'), 'Source Location': hb('Stock'), 'Destination Location': hb('Packing Zone')}), PACK = () => ({'Operation Type': hubType('Pack'), 'Source Location': hb('Packing Zone'), 'Destination Location': hb('Output')}), SHIP = () => ({'Operation Type': hubType('Delivery Orders'), 'Source Location': hb('Output'), 'Destination Location': /Customers/});
// a sales order of motors from the hub, confirmed
const order = async (c, key, q) => {
  const N = S.names; if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); await ems.addRow('Order Lines', {'Product': N.motor, 'Quantity': q}); await fill({'Warehouse': N.hub, 'Customer Reference': T.name(key)}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  const o = await c.until(OR, T.need(key), {'Warehouse': N.hub, 'Untaxed Amount': 60 * q}, 90); if ((await api.get(OR, S[key], ['Status'])).Status === 'Quotation') { await ems.open(OR, S[key]); await press(c, 'Confirm'); } await c.until(OR, S[key], {'Status': /Sales Order|Cancelled/}, 90); S[key + 'no'] = (await api.get(OR, S[key], ['Number'])).Number;
};
const deliveries = async key => (await api.related(OR, S[key], 'Deliveries', ['Reference', 'Operation Type', 'Status']));
const sent = async (c, key, q) => c.lines(OR, S[key], 'Order Lines', [{'Product': S.names.motor, 'Quantity Delivered': q}], {secs: 90});
await T.step(6, async c => {
  const N = S.names; T.need('broken'); await order(c, 'O1', 10); S.p1 = S.p1 || await born(OR, S.O1, 'Deliveries', [], 120); await c.until(TR, T.need('p1'), {'Status': /Ready|Done/, ...PICK(), 'Source Document': S.O1no}, 120);
  if ((await status(S.p1)) === 'Ready') { await reservedIs(c, S.p1, N.motor, 10); await sleep(8000); const d = await deliveries('O1'); c.eq('what the order shows first', d.map(x => x['Operation Type'].replace(N.hub + ': ', '')).join(', '), 'Pick'); }
  await done(c, S.p1); await next(c, S.p1, 'k1', PACK()); await done(c, S.k1); await next(c, S.k1, 's1', SHIP()); await done(c, S.s1); await c.until(OR, S.O1, {'Delivery Status': 'Fully Delivered'}, 90); await sent(c, 'O1', S.ret10 ? 7 : 10); if (!S.O2) await have(c, 8, 320);
}, {limit: 540});
await T.step(7, async c => {
  const N = S.names, SR = 'Stock References', r = await poll(async () => (await api.find(SR, T.need('O1no'), ['Reference'])).find(x => x.Reference === S.O1no), undefined, 40); c.ok('there is a reference with the number of the order', !!r, r ? r.Reference : 'none'); if (!r) return;
  const m = []; for (const x of await api.related(SR, r._rowid, 'Stock Moves', ['Product'])) m.push(await api.get(MOVE, x._rowid, ['Product', 'Quantity', 'Status', 'Source Location', 'Destination Location'])); const own = m.filter(x => /^(Done)$/.test(x.Status) && num(x.Quantity) === 10);
  c.eq('its operations', own.map(x => `${x['Source Location']} > ${x['Destination Location']}`).sort().join(', '), [`${hb('Output')} > Partners/Customers`, `${hb('Packing Zone')} > ${hb('Output')}`, `${hb('Stock')} > ${hb('Packing Zone')}`].join(', ')); c.saw(`operations in all: ${m.length}`);
  // three operations with the same goods and the same number: the window has to say which transfer (or which places) each one belongs to
  const refs = await Promise.all([S.p1, S.k1, S.s1].map(ref)); await ems.open(SR, r._rowid); const p = await ems.press('Stock Moves', {confirm: false}); let w = p.window || ''; for (const t0 = Date.now(); Date.now() - t0 < 15000 && !/Total \d/.test(w); await sleep(1000)) w = (await page1.locator('.hap-modal:visible').last().innerText({timeout: 800}).catch(() => '')).replace(/\s+/g, ' ');
  c.eq('lines of the window: Done with 10', (w.match(/10 10 Done/g) || []).length, 3); c.ok('it names the Pick, the Pack and the delivery', refs.every(x => w.includes(x)) || w.includes(hb('Packing Zone')) && w.includes(hb('Output')), w.slice(0, 260) || 'no window'); await page1.locator('.hap-modal:visible .hap-modal-close').last().click({timeout: 3000}).catch(() => {}); await sleep(500);
}, {limit: 240});
await T.step(8, async c => {
  const N = S.names; T.need('s1'); await order(c, 'O2', 6); S.p2 = S.p2 || await born(OR, S.O2, 'Deliveries', [], 120); await c.until(TR, T.need('p2'), {'Status': /Ready|Done/, ...PICK()}, 120);
  if ((await status(S.p2)) !== 'Done') { await reservedIs(c, S.p2, N.motor, 6); await ems.open(TR, S.p2); await editLine(c, DET, LINE, x => x.Product === N.motor && num(x.Quantity) > 0, {'Quantity': 4}); await sleep(3000); await ems.open(TR, S.p2); await press(c, 'Validate'); await asked(c); await press(c, 'Create Backorder'); await c.until(TR, S.p2, {'Status': 'Done'}, 120); }
  S.p2b = S.p2b || await born(TR, S.p2, 'Backorders', [], 90); await next(c, S.p2, 'k2', PACK()); if ((await status(S.k2)) === 'Ready') { await reservedIs(c, S.k2, N.motor, 4); c.eq('left to pick', await status(T.need('p2b')), 'Ready'); } await done(c, S.k2); await next(c, S.k2, 's2', SHIP()); if ((await status(S.s2)) === 'Ready') await reservedIs(c, S.s2, N.motor, 4); await done(c, S.s2);
  if (!S.p2bdone) { await sent(c, 'O2', 4); S.p2bdone = 1; } await c.until(TR, T.need('p2b'), {'Status': /Ready|Done/, ...PICK()}, 90); if ((await status(S.p2b)) === 'Ready') await reservedIs(c, S.p2b, N.motor, 2); await done(c, S.p2b); await next(c, S.p2b, 'k2b', PACK()); await done(c, S.k2b); await next(c, S.k2b, 's2b', SHIP()); await done(c, S.s2b); await sent(c, 'O2', 6); await c.until(OR, S.O2, {'Delivery Status': 'Fully Delivered'}, 90); if (!S.O3) await have(c, 2, 80);
}, {limit: 900});
await T.step(9, async c => {
  const N = S.names; T.need('s2b'); await order(c, 'O3', 2); S.p3 = S.p3 || await born(OR, S.O3, 'Deliveries', [], 120); await c.until(TR, T.need('p3'), {'Status': /Ready|Done/, ...PICK()}, 120); await done(c, S.p3); await next(c, S.p3, 'k3', PACK());
  if ((await api.get(OR, S.O3, ['Status'])).Status !== 'Cancelled') { await sleep(3000); await ems.open(OR, S.O3); await press(c, 'Cancel'); } await c.until(OR, S.O3, {'Status': 'Cancelled'}, 90); await c.until(TR, S.k3, {'Status': 'Cancelled'}, 90);
  if (!S.home) { await motors(c, {[hb('Packing Zone')]: 2}); await have(c, 2); S.home = await transfer(c, hubType('Internal Transfers'), B.branchAddress, [[N.motor, 2]], {'Source Location': hb('Packing Zone'), 'Destination Location': hubShelf(), 'Source Document': T.name('back to the shelf')}); } await toDo(c, T.need('home')); await done(c, S.home); if (!S.ret10) await motors(c, {[hubShelf()]: 2}); if (!S.ret10) await have(c, 2, 80);
}, {limit: 540});
await T.step(10, async c => {
  const N = S.names; T.need('home'); const r = await giveBack(c, T.need('s1'), 'ret10'); await c.until(TR, r, {'Destination Location': hb('Input'), 'Operation Type': hubType('Receipts')}, 60);
  if ((await status(r)) !== 'Done') { await ems.open(TR, r); await press(c, 'Clear'); await poll(() => demand(r, N.motor), q => q === 0, 60); await ems.reload(); await editLine(c, OPS, MOVE, N.motor, {'Demand': 3}); await ems.reload(); await press(c, 'Validate'); } await c.until(TR, r, {'Status': 'Done'}, 120);
  await next(c, r, 'qc10', {'Operation Type': hubType('Quality Control'), 'Source Location': hb('Input'), 'Destination Location': hb('Quality Control')}); if ((await status(S.qc10)) === 'Ready') await reservedIs(c, S.qc10, N.motor, 3); await done(c, S.qc10); await next(c, S.qc10, 'st10', {'Operation Type': hubType('Storage'), 'Source Location': hb('Quality Control')}); if ((await status(S.st10)) === 'Ready') await reservedIs(c, S.st10, N.motor, 3); await done(c, S.st10);
  if (!S.simple) { await motors(c, {[hubShelf()]: 2, [hb('Stock')]: 3}); await have(c, 5, 200); } await sent(c, 'O1', 7);
}, {limit: 600});

// ═══ part 4
const page1 = ems.page;
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
// a picker that has not found a name in its time is tried again: the pages are slow when many tests run
const fill = async (v, o) => { for (let i = 0; ; i++) { try { return await ems.fill(v, o); } catch (e) { if (i > 1 || !/does not offer/.test(String(e))) throw e; await ems.closePop().catch(() => {}); await sleep(5000); } } };
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { for (let i = 0; ; i++) { try { await ems.startNew(ws, view); break; } catch (e) { if (i > 1 || !/no New button/.test(String(e))) throw e; await sleep(5000); } } await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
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
const editLine = async (c, table, child, word, values) => { await openLine(table, child, word); await fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
// what a picker offers, without choosing
const offered = async (field, word, opts) => {
  const { loc } = await ems.item(field, opts), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
// the search box of the list itself (the first magnifying glass on the page is the search of the whole app)
const search1 = async word => { const h = page1.locator('.sheetHeader .searchInputComp').first(); await h.waitFor({timeout: 25000}); if (!(await h.locator('input:visible').count())) { await h.locator('.icon-search').first().click(); await sleep(400); } return ems.listRows(word); };
const search = async word => { for (let i = 0; ; i++) { try { return await search1(word); } catch (e) { if (i > 1) throw e; await sleep(4000); } } };
// the stock lines of one product in the warehouses (as in Odoo vendors, customers and adjustments have lines of their own): {place: [on hand, reserved, free]}
const stock = async name => Object.fromEntries((await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Reserved', 'Free To Use'])).filter(x => x.Product === name && !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location)).map(x => [x.Location, [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]]));
// wait until the stock lines are as wanted: {place: [on hand, reserved, free]}; places with nothing on them do not count
const stockIs = async (c, name, want, secs = 60) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// a button under a menu is now and then not drawn yet when the helper looks for it: look again
// the same button on another document within 5 seconds is not heard by the app: wait between two presses of one name
const lastPress = {};
const push = async (name, opts) => { const w = 6500 - (Date.now() - (lastPress[name] || 0)); if (w > 0) await sleep(w); lastPress[name] = Date.now(); for (let i = 0; ; i++) { try { return await ems.press(name, opts); } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const press = async (c, name, opts) => { const p = await push(name, opts); c.ok(`${name}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); return p; };
// a new transfer with its operations, typed on one form as a user does: transfer(c, 'Delivery Orders', customer, [[product, demand], …], {field: value})
const transfer = async (c, type, contact, lines, more = {}) => {
  const B = T.from('E2E-WMS-01').names; await fresh('Transfers', 'All Transfers'); await fill({'Operation Type': /: |^TEST/.test(type) ? type : `${B.main}: ${type}`, 'Contact': contact, ...more}); await ems.idle(500, 4000);
  for (const [product, demand, unit] of lines) await newLine('Operations', 'Stock Moves', async () => { await fill({'Product': product, 'Demand': demand, ...(unit ? {'Unit': unit} : {})}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; });
  const r = await ems.submit(); c.saved(`${type} of ${lines.map(l => l[1]).join(' and ')}`, r); return r.rowId;
};
// a product of this flow; its variant is waited for
const product = async (c, key, v) => {
  const B = T.from('E2E-WMS-01').names; if (!S[key]) { await fresh('Products', 'Products'); await fill({'Name': S.names[key], 'Unit': 'Units', 'Category': B.hardware, ...v}); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; }
  if (!S[key + 'V']) { const r = await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 60}); if (r[0]) S[key + 'V'] = r[0]._rowid; }
};
const st = () => `${T.from('E2E-WMS-01').names.MA}/Stock`, shelf = k => `${st()}/${T.from('E2E-WMS-01').names[k]}`;
const reserved = async (id, name) => (await api.related('Transfers', id, 'Detailed Operations', ['Product', 'Quantity', 'From', 'To', 'Status'])).filter(x => !name || x.Product === name);
// the box Product Availability is a small page of its own inside the form
const availability = async (want, secs = 30) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1000)) { t = (await (await ems.item('Product Availability')).loc.frameLocator('iframe').locator('body').innerText({timeout: 5000}).catch(() => '')).replace(/\s+/g, ' ').trim(); if (want.test(t) || Date.now() - t0 > secs * 1000) return t; } };
// the names of the transfers a view lists, searched by a word
const listed = async (view, word) => { await ems.list('Transfers', view); return (await search(word)).map(x => x.Reference); };
// what a transfer has reserved of a product: {shelf: quantity}. A line of 0 at the transfer's own place stands for what is still missing; it does not count
const linesAre = async (c, id, name, want, secs = 60) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.From] = (o[l.From] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${name.replace(/^TEST 26DEC WMS /, '')}`, lean(o), lean(want)); return o; };
// a radio button that is chosen already is cleared by a second click: choose only what is not chosen yet
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await fill({[f]: w}); } };
// the button Add a Product (menu Goods): its picture carries text of its own, so ems.press does not find it by its name; its window makes the operation
const addProduct = async (c, name, demand) => {
  const trg = page1.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn'), li = page1.locator('.hap-dropdown:visible li[role=menuitem][title="Add a Product"]'); let hit = false;
  for (let i = 0; i < await trg.count() && !hit; i++) { if (!(await trg.nth(i).isVisible())) continue; await trg.nth(i).click(); await sleep(600); if (await li.count()) { await li.first().click(); hit = true; } else { await page1.mouse.click(700, 12); await sleep(300); } }
  c.ok('Add a Product is offered', hit); await page1.locator('.workSheetNewRecord:visible .customFormItem, .hap-modal:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000);
  const keep = ems.cur; ems.cur = L.wsMeta('Stock Moves'); try { await fill({'Product': name, 'Demand': demand}); const w = page1.locator('.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible').last(); await w.locator('button, .Button').filter({hasText: /^\s*(OK|Submit|Save|Confirm)\s*$/}).last().click(); await sleep(2500); await ems.idle(800, 9000); } finally { ems.cur = keep; }
};
// what a workflow says on the screen cannot be seen in this browser: the run history has the words
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, from, title, rx, secs = 90) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* (?:[rx]\d+[a-z]? )?/, '');      // without the mark of a repeat
const status = async id => (await api.get(TR, id, ['Status'])).Status;
const ref = async id => (await api.get(TR, id, ['Reference'])).Reference;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = [], secs = 90) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)), undefined, secs)) || [])[0]?._rowid;
const opOf = async (id, name) => (await api.related(TR, id, OPS, ['Product'])).find(x => x.Product === name) || {};
const reservedIs = async (c, id, name, want, secs = 90) => { let q; for (const t0 = Date.now(); ; await sleep(1500)) { q = (await reserved(id, name)).reduce((a, l) => a + num(l.Quantity), 0); if (q === want || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${short(name)} in all`, q, want); return q; };
// the steps of a transfer, each only when it is still to do
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 90); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 120); };
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open(TR, id); await press(c, 'Cancel Transfer'); await c.until(TR, id, {'Status': 'Cancelled'}, 90); };
const errOf = async id => (await api.get(TR, id, ['Stock Validation Message']))['Stock Validation Message'] || '';
const CR = '6ac62016c95312eaa177115e';
// Create Return on a done transfer: gives the id of the new return
const giveBack = async (c, from, key) => { if (!S[key]) { const had = (await api.related(TR, from, 'Returns', [])).map(r => r._rowid); await ems.open(TR, from); await press(c, 'Create Return'); const id = await born(TR, from, 'Returns', had); if (id) S[key] = id; } return T.need(key); };
const demand = async (id, name) => num((await api.get(MOVE, (await opOf(id, name))._rowid, ['Demand'])).Demand);
const worth = async (c, hand, value) => { await c.until('Product Variants', T.need('stoolV'), {'On Hand': hand}, 90); await c.until('Products', S.stool, value === undefined ? {'On Hand': hand} : {'On Hand': hand, 'Total Value': value}, 90); };
// ─── helpers of the flows 12 to 17: lots and serial numbers
const VAR = 'Product Variants', LOT = 'Lots & Serial Numbers', SQ = 'Stock', OT = 'Operation Types', GEN = 'Generate Serials / Lots', VALIDATE = '6ac5a9a7a7d67805999c1b2e';
const inside = x => !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x), leanest = o => JSON.stringify(Object.entries(o).filter(([, v]) => Array.isArray(v) ? v.some(Boolean) : v).sort());
// the stock of a product by lot: {'lot @ place': [on hand, reserved, free]}; vendors, customers and scrap do not count
const lotStock = async key => { const o = {}; for (const x of await api.find(SQ, '', ['Location', 'Lot/Serial Number', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})) if (inside(x.Location)) { const k = `${short(x['Lot/Serial Number'] || '-')} @ ${x.Location}`, v = [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]; o[k] = o[k] ? o[k].map((a, i) => a + v[i]) : v; } return o; };
const lotStockIs = async (c, key, want, secs = 90) => { let s; const w = leanest(Object.fromEntries(Object.entries(want).map(([k, v]) => [/ @ /.test(k) ? k : `${k} @ ${st()}`, Array.isArray(v) ? v : [v, 0, v]]))); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotStock(key)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${key} by lot [on hand, reserved, free]`, s, w); };
// what the lines of a transfer hold of a product: {lot: quantity}; lines of 0 do not count
const lotLines = async (id, name) => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Lot/Serial Number'])) if (l.Product === name && num(l.Quantity)) { const k = short(l['Lot/Serial Number'] || '-'); o[k] = (o[k] || 0) + num(l.Quantity); } return o; };
const lotLinesAre = async (c, id, name, want, secs = 90) => { let s; const w = leanest(want); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotLines(id, name)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`lines of ${short(name)} by lot`, s, w); };
const hand = async (c, key, q, value) => { await c.until(VAR, T.need(key + 'V'), {'On Hand': q}, 90); await c.until('Products', T.need(key), value === undefined ? {'On Hand': q} : {'On Hand': q, 'Total Value': value}, 90); };
// the lot of a product: its record id
const lotId = async (name, key) => (await api.find(LOT, '', ['Lot/Serial Number'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})).find(x => x['Lot/Serial Number'] === name)?._rowid;
// a button in the window of an operation, opened from the transfer
const onOperation = async (id, name, work) => { await ems.open(TR, id); await openLine(OPS, MOVE, name); const keep = ems.cur; ems.cur = L.wsMeta(MOVE); try { return await work(); } finally { ems.cur = keep; } };
// Validate that must be refused: the reason stands on the transfer
const refusedValidate = async (c, id, label, rx, stays = 'Ready') => { const from = since(); await ems.open(TR, id); await press(c, 'Validate'); let e = ''; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { e = await errOf(id); if (rx.test(e)) break; } if (!rx.test(e)) { const s = await said(VALIDATE, from, '', rx, 20); if (rx.test(s)) e = s; } c.eq(label, e, rx); await sleep(2000); c.eq('status afterwards', await status(id), stays); return e; };
const addDays = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
// a new record on its form, as ems.create, but patient while the page is still being drawn
const create = async (ws, v, view) => { await fresh(ws, view); await fill(v); return ems.submit(); };
const RR = 'Reordering Rules', PO = 'Purchase Orders', OR = 'Orders', WHS = 'Warehouses', LOC = 'Locations', SC = 'Scrap';
const hb = x => `${S.names.HB}/${x}`, hubShelf = () => hb(`Stock/${S.names.shelf}`), hubType = x => `${S.names.hub}: ${x}`;
const motors = async (c, want, secs = 90) => stockIs(c, S.names.motor, Object.fromEntries(Object.entries(want).map(([k, v]) => [k, Array.isArray(v) ? v : [v, 0, v]])), secs);
const have = async (c, q, value) => { await c.until(VAR, T.need('motorV'), {'On Hand': q}, 90); await c.until('Products', S.motor, value === undefined ? {'On Hand': q} : {'On Hand': q, 'Total Value': value}, 90); };
// the transfer that follows a done one by itself
const next = async (c, id, key, want, had = []) => { S[key] = S[key] || await born(TR, id, 'Next Transfers', had, 120); await c.until(TR, T.need(key), {'Status': /Ready|Done|Cancelled/, ...want}, 120); return S[key]; };
const asked = async c => { let b = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); } c.ok('it asks about the rest', b.includes('Create Backorder') && b.includes('No Backorder'), b.join(', ')); };
const PICK = () => ({'Operation Type': hubType('Pick'), 'Source Location': hb('Stock'), 'Destination Location': hb('Packing Zone')}), PACK = () => ({'Operation Type': hubType('Pack'), 'Source Location': hb('Packing Zone'), 'Destination Location': hb('Output')}), SHIP = () => ({'Operation Type': hubType('Delivery Orders'), 'Source Location': hb('Output'), 'Destination Location': /Customers/});
// a sales order of motors from the hub, confirmed
const order = async (c, key, q) => {
  const N = S.names; if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); await ems.addRow('Order Lines', {'Product': N.motor, 'Quantity': q}); await fill({'Warehouse': N.hub, 'Customer Reference': T.name(key)}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  const o = await c.until(OR, T.need(key), {'Warehouse': N.hub, 'Untaxed Amount': 60 * q}, 90); if ((await api.get(OR, S[key], ['Status'])).Status === 'Quotation') { await ems.open(OR, S[key]); await press(c, 'Confirm'); } await c.until(OR, S[key], {'Status': /Sales Order|Cancelled/}, 90); S[key + 'no'] = (await api.get(OR, S[key], ['Number'])).Number;
};
const deliveries = async key => (await api.related(OR, S[key], 'Deliveries', ['Reference', 'Operation Type', 'Status']));
const sent = async (c, key, q) => c.lines(OR, S[key], 'Order Lines', [{'Product': S.names.motor, 'Quantity Delivered': q}], {secs: 90});
const ARCHLOC = '6b2bcf95becccd95cf8bce5d', ARCHWH = '6b2bd16cbecccd95cf90968c', ARCHTYPE = '6b2bcf4ce4b29d3f7dab9531';
const flag = async (ws, id) => (await api.get(ws, id, ['Active'])).Active;
const places = async () => Object.fromEntries((await api.find(LOC, S.names.HB, ['Full Location Path', 'Active'])).map(x => [x['Full Location Path'].replace(S.names.HB + '/', '').replace(S.names.shelf, 'shelf'), x.Active])), kinds = async () => Object.fromEntries((await api.find(OT, S.names.hub, ['Operation Type', 'Active'])).map(x => [x['Operation Type'].replace(S.names.hub + ': ', ''), x.Active]));
const onOnly = o => Object.entries(o).filter(([k, v]) => v === 'on' && k !== 'Repairs' && k !== S.names.HB).map(([k]) => k).sort().join(', ');
const steps = async (c, v) => { await ems.open(WHS, S.hub); await choose(v); const r = await ems.save(); c.saved(Object.values(v).join(', '), r); };
await T.step(11, async c => {
  const N = S.names; T.need('st10'); if (!S.simple) { await steps(c, {'Incoming Shipments': 'Receive and Store (1 step)', 'Outgoing Shipments': 'Deliver (1 step)'}); S.simple = 1; } await c.rec(WHS, S.hub, {'Incoming Shipments': /1 step/, 'Outgoing Shipments': /1 step/});
  await poll(async () => [onOnly(await places()), onOnly(await kinds())].join('|'), v => v === 'Stock, Stock/shelf|Delivery Orders, Internal Transfers, Manufacturing, Receipts', 150); c.eq('active places', onOnly(await places()), 'Stock, Stock/shelf'); c.eq('active types', onOnly(await kinds()), 'Delivery Orders, Internal Transfers, Manufacturing, Receipts');
  if (!S.in11) S.in11 = await transfer(c, hubType('Receipts'), B.supplier, [[N.motor, 1]], {'Source Document': T.name('one motor in')}); await c.until(TR, S.in11, {'Destination Location': hb('Stock')}, 30); await toDo(c, S.in11); await done(c, S.in11); if (!S.out11) S.out11 = await transfer(c, hubType('Delivery Orders'), B.customer, [[N.motor, 1]], {'Source Document': T.name('one motor out')}); await c.until(TR, S.out11, {'Source Location': hb('Stock')}, 30); await toDo(c, S.out11); await done(c, S.out11);
  await sleep(15000); c.eq('what follows the receipt', (await api.related(TR, S.in11, 'Next Transfers', ['Reference'])).length, 0); c.eq('what follows the delivery', (await api.related(TR, S.out11, 'Next Transfers', ['Reference'])).length, 0); if (!S.closing) await have(c, 5, 200);
}, {limit: 600});
await T.step(12, async c => {
  const N = S.names, asks = async () => (await api.find(PO, '', ['Status'], {where: {'Vendor': S.vendor}})).length; T.need('simple'); if ((await flag(RR, S.rule)) === 'on') {
    if (!S.min10) { c.saved('Min 10', await ems.edit(RR, S.rule, {'Min': 10})); S.min10 = 1; await c.until(RR, S.rule, {'Min': 10, 'Forecast': 2}, 60); }
    const n = await asks(); if ((await api.get(WHS, S.hub, ['Buy to Resupply']))['Buy to Resupply'] === 'on') { c.saved('Buy to Resupply off', await ems.edit(WHS, S.hub, {'Buy to Resupply': 'off'})); await sleep(15000); }
    await ems.open(RR, S.rule); await press(c, 'Order'); const w = (await poll(async () => (await api.get(RR, S.rule, ['Replenishment Result']))['Replenishment Result'], v => /rule|suppl/i.test(v || ''), 90)); c.eq('Replenishment Result', w, /no (rule|route)|no .*(rule|route)|not .*suppl/i); await sleep(10000); c.eq('requests of this vendor', await asks(), n);
    c.saved('Buy to Resupply on', await ems.edit(WHS, S.hub, {'Buy to Resupply': 'on'})); await sleep(8000); await ems.open(RR, S.rule); await press(c, 'Archive'); }
  await c.until(RR, S.rule, {'Active': 'off'}, 60); await c.rec(WHS, S.hub, {'Buy to Resupply': 'on'}); await ems.list(RR, 'Archived'); c.ok('the rule stands in the view Archived', (await search(N.motor)).some(x => x.Product === N.motor), 'read');
}, {limit: 420});
await T.step(13, async c => {
  const N = S.names, stay = async (label, ws, id, wf, rx) => { const t = since(); await ems.open(ws, id); await press(c, 'Archive'); const s = await said(wf, t, '', rx, 60); c.eq(`Archive on ${label} is refused`, s, rx); c.eq(`${label} is still active`, await flag(ws, id), 'on'); };
  if (S.closing) return c.saw('done before'); const st1 = (await api.find(LOC, S.names.HB, ['Full Location Path'])).find(x => x['Full Location Path'] === hb('Stock')), dt = (await api.find(OT, N.hub, ['Operation Type'])).find(x => x['Operation Type'] === hubType('Delivery Orders'));
  await stay('Hub shelf', LOC, S.shelf, ARCHLOC, /still contains products/); await stay('HB/Stock', LOC, st1._rowid, ARCHLOC, /used by warehouse|stock location of a warehouse/); await stay('Delivery Orders', OT, dt._rowid, ARCHTYPE, /used by a point of sale or an active stock rule/); await stay('Hub', WHS, S.hub, ARCHWH, /still contain products|ongoing operations/);
  await ems.open(LOC, S.shelf); const s = await ems.state('Location Type'); if (s.readonly) c.ok('Location Type of a place with stock is read-only', true, JSON.stringify(s)); else { await choose({'Location Type': 'Virtual'}); const r = await ems.save(); c.refused('Location Type Virtual', r, /products|stock|goods|type/i); await ems.discard(); } await c.rec(LOC, S.shelf, {'Location Type': 'Internal'});
}, {limit: 540});
await T.step(14, async c => {
  const N = S.names; T.need('out11'); if (!S.closing) { S.closing = await transfer(c, hubType('Internal Transfers'), B.branchAddress, [[N.motor, 5]], {'Source Location': hb('Stock'), 'Destination Location': st(), 'Source Document': T.name('closing the hub')}); } await toDo(c, S.closing); await done(c, S.closing); await motors(c, {[st()]: 5});
  if (!S.shelfOff) { await sleep(4000); await ems.open(LOC, S.shelf); await press(c, 'Archive'); await c.until(LOC, S.shelf, {'Active': 'off'}, 60); await ems.list(LOC, 'Archived'); c.ok('the shelf stands in the view Archived', (await search(N.shelf)).length > 0, 'read'); await sleep(3000); await ems.open(LOC, S.shelf); await press(c, 'Unarchive'); await c.until(LOC, S.shelf, {'Active': 'on', 'Full Location Path': hubShelf()}, 60); S.shelfOff = 1; }
  if (!S.closed) { await sleep(4000); await ems.open(WHS, S.hub); await press(c, 'Archive'); await c.until(WHS, S.hub, {'Active': 'off'}, 120); S.closed = 1; } if (S.closed === 1) {
    await poll(async () => onOnly(await places()) + onOnly(await kinds()), v => v === '', 120); c.eq('active places and types', onOnly(await places()) + onOnly(await kinds()), ''); const rest = async (ws, f) => (await api.find(ws, N.hub, [f, 'Active'])).filter(x => x.Active === 'on').map(x => short(x[f])).join(', '); await poll(async () => (await rest('Routes', 'Route')) + (await rest('Stock Rules', 'Rule Name')), v => v === '', 60); c.eq('active routes', await rest('Routes', 'Route'), ''); c.eq('active rules', await rest('Stock Rules', 'Rule Name'), '');
    await ems.list(WHS, 'Archived'); c.ok('the warehouse stands in the view Archived', (await search(N.hub)).some(x => Object.values(x).includes(N.hub)), 'read'); await fresh(OR, 'Quotations & Orders'); const o = await offered('Warehouse', N.hub); c.eq('offered on a new order', o.filter(x => x.includes(N.hub)).join(', '), ''); await ems.cancelNew(); }
  await have(c, 5, 200);
}, {limit: 720});
await T.step(15, async c => {
  const N = S.names; T.need('closed'); if (S.closed === 1) { await sleep(4000); await ems.open(WHS, S.hub); await press(c, 'Unarchive'); await c.until(WHS, S.hub, {'Active': 'on'}, 120); await poll(async () => [onOnly(await places()), onOnly(await kinds())].join('|'), v => v === 'Stock, Stock/shelf|Delivery Orders, Internal Transfers, Manufacturing, Receipts', 120); await sleep(15000); c.eq('active places', onOnly(await places()), 'Stock, Stock/shelf'); c.eq('active types', onOnly(await kinds()), 'Delivery Orders, Internal Transfers, Manufacturing, Receipts'); S.closed = 2; }
  if ((await flag(WHS, S.hub)) === 'on') { await sleep(4000); await ems.open(WHS, S.hub); await press(c, 'Archive'); } await c.until(WHS, S.hub, {'Active': 'off'}, 120); await poll(async () => onOnly(await places()) + onOnly(await kinds()), v => v === '', 120); c.eq('active places and types at the end', onOnly(await places()) + onOnly(await kinds()), '');
}, {limit: 480});
