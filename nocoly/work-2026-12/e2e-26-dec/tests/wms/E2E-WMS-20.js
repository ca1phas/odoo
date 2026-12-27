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
const PO = 'Purchase Orders', OR = 'Orders', RR = 'Reordering Rules', MO = 'Manufacturing Orders', BOM = 'Bills of Materials', MTO = 'Replenish on Order (MTO)', LESS = '6b2cc694ffa867db9105f652';
// [on hand, reserved, free] of a product in the stock of the warehouse
const allIs = async (c, key, want, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { const s = Object.values(await stock(S.names[key])); v = [0, 1, 2].map(i => s.reduce((a, x) => a + x[i], 0)); if (String(v) === String(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`${key} [on hand, reserved, free]`, v.join(' '), want.join(' ')); };
const counted = async (c, key, v, q) => { if (!S[key]) { const r = await create(SQ, {...v, 'Counted': q}, 'Stock'); c.saved(`stock line of ${short(v.Product)}`, r); S[key] = r.rowId; } if (!S[key + '_done']) { await sleep(3000); await ems.open(SQ, T.need(key)); await press(c, 'Apply'); await c.until(SQ, S[key], {'On Hand': q}, 90); S[key + '_done'] = 1; } };
// a sales order of one product from the main warehouse, confirmed; its number and its delivery are kept
const order = async (c, key, product, q, more = {}, ships = true) => {
  if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); await ems.addRow('Order Lines', {'Product': product, 'Quantity': q}); await fill({'Warehouse': B.main, 'Customer Reference': T.name(key), ...more}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  if (!S[key + 'no']) { await c.until(OR, T.need(key), {'Warehouse': B.main, 'Untaxed Amount': x => num(x) > 0}, 60); await sleep(2000); S[key + 'no'] = (await api.get(OR, S[key], ['Number'])).Number; }
  if ((await api.get(OR, S[key], ['Status'])).Status === 'Quotation') { await ems.open(OR, S[key]); await press(c, 'Confirm'); } await c.until(OR, S[key], {'Status': /Sales Order|Cancelled/}, 90); if (ships) S[key + 'd'] = S[key + 'd'] || await born(OR, S[key], 'Deliveries', [], 120); return S[key + 'd'];
};
// the quantity of the only line of an order, changed on the order as a salesperson does
const reline = async (c, key, q) => { await ems.open(OR, S[key]); await ems.editRow('Order Lines', 1, {'Quantity': q}); c.saved(`order line ${q}`, await ems.save()); };
const cancelOrder = async (c, key) => { if ((await api.get(OR, S[key], ['Status'])).Status !== 'Cancelled') { await ems.open(OR, S[key]); await press(c, 'Cancel'); } await c.until(OR, S[key], {'Status': 'Cancelled'}, 90); };
// the requests of the vendor whose Source names the order
const requests = async no => (await api.find(PO, '', ['Order Reference', 'Status', 'Source', 'Untaxed Amount'], {where: {'Vendor': T.need('vendor')}, pageSize: 60})).filter(x => String(x.Source).includes(no));
const requestOf = async (c, key) => { S[key + 'po'] = S[key + 'po'] || (await poll(() => requests(S[key + 'no']), undefined, 120))?.[0]?._rowid; return T.need(key + 'po'); };
const buy = async (c, id) => { if (/^(RFQ|Request)/.test((await api.get(PO, id, ['Status'])).Status)) { await ems.open(PO, id); await press(c, 'Confirm Order'); } await c.until(PO, id, {'Status': 'Purchase Order'}, 90); };
const cancelRequest = async (c, id) => { if ((await api.get(PO, id, ['Status'])).Status !== 'Cancelled') { await ems.open(PO, id); await press(c, 'Cancel'); } await c.until(PO, id, {'Status': 'Cancelled'}, 90); };
const poLines = async (c, id, want) => c.lines(PO, id, 'Order Lines', want, {secs: 90});
const demandIs = async (c, id, name, q) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await demand(id, name).catch(() => -1); if (v === q || Date.now() - t0 > 90000) break; } c.eq(`Demand of the delivery`, v, q); };
const delivered = async (c, key, name, q) => c.lines(OR, S[key], 'Order Lines', [{'Product': name, 'Quantity Delivered': q}], {secs: 90});
const todos = async (ws, id) => { const o = []; for (const x of await api.related(ws, id, 'Activities', ['Summary'])) o.push(await api.get('Activities', x._rowid, ['Summary', 'Notes', 'Status', 'Activity Types'])); return o; };
// the activities whose text carries a number, wherever they hang
const todosOf = async no => { const o = []; for (const x of await api.find('Activities', no, ['Summary'])) o.push(await api.get('Activities', x._rowid, ['Summary', 'Notes', 'Status', 'Activity Types', 'Assigned To '])); return o; };
const heldBy = async (id, key) => (await reserved(id, S.names[key])).reduce((a, l) => a + num(l.Quantity), 0);
const priced = async (c, key, price) => { if (!S[key + 'Price']) { await ems.open('Products', S[key]); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': S.names.vendor, 'Unit Price': price}); c.saved(`vendor price of the ${key}`, r); S[key + 'Price'] = r.rowId || true; } };
const above = async name => { const bars = page1.locator('.customButtonsCon:visible'); await bars.first().waitFor({timeout: 15000}); let bar = bars.first(), top = 1e9; for (let i = 0; i < await bars.count(); i++) { const q = await bars.nth(i).boundingBox(); if (q && q.y < top) { top = q.y; bar = bars.nth(i); } } let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const tick = async ids => { for (const id of ids) { const h = page1.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await page1.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
const BT = 'Batch Transfers';
const bst = async id => (await api.get(BT, id, ['Status'])).Status;
const day = async (ws, id, f = 'Scheduled Date') => String((await api.get(ws, id, [f]))[f] || '');
const inBatch = async id => (await api.get(TR, id, ['Batch Transfer']))['Batch Transfer'] || '';
const opres = async (id, rx, secs = 60) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1500)) { t = (await api.get(BT, id, ['Operation Result']))['Operation Result'] || ''; if (rx.test(t) || Date.now() - t0 > secs * 1000) return t; } };
// deliveries of one product to the customer, saved; todo = Mark as To Do
const dlv = async (c, key, product, q, todo = true, more = {}) => { if (!S[key]) S[key] = await transfer(c, 'Delivery Orders', B.customer, [[product, q]], more); if (todo && !/Done|Cancelled/.test(await status(S[key]))) await toDo(c, S[key], /Ready|Waiting/); S[key + 'r'] = S[key + 'r'] || await ref(S[key]); return S[key]; };
// a new batch of an operation type with transfers (by their references); it stays Draft until confirmed
const batch = async (c, key, keys, more = {}, confirm = true, type = 'Delivery Orders') => {
  if (!S[key]) { await fresh(BT, BT); await fill({'Operation Type': `${B.main}: ${type}`, ...more}); if (keys.length) { await ems.idle(500, 5000); await fill({'Transfers to Add': keys.map(k => S[k + 'r'])}); } const r = await ems.submit(); c.saved(`batch ${key}`, r); S[key] = r.rowId; }
  if (keys.length) await poll(async () => (await api.related(BT, S[key], 'Transfers', ['Reference'])).length, n => n >= keys.length, 180);      // the chosen transfers join by a workflow
  if (confirm && (await bst(S[key])) === 'Draft') { await sleep(3000); await ems.open(BT, S[key]); await press(c, 'Confirm'); await c.until(BT, S[key], {'Status': 'In Progress'}, 90); }
  return S[key];
};
const onB = async (c, id, name, opts) => { await ems.open(BT, id); return press(c, name, opts); };
const WIN = '.hap-modal:visible, .mdModal:visible', ME = 'Boon Hong Chai (Travis)';
const OTs = 'Operation Types';
const mk = async (c, key, ws, v, view) => { if (!S[key]) { const r = await create(ws, v, view || ws); c.saved(key, r); S[key] = r.rowId; } return S[key]; };
const lines = async id => (await api.related(TR, id, DET, ['Product', 'Quantity', 'From', 'Status'])).filter(l => num(l.Quantity));
const batchesOf = async type => (await api.find(BT, '', ['Batch Reference', 'Status', 'Operation Type', 'Creation Time'], {where: {'Operation Type': type}, pageSize: 40}));
const tfOf = async b => (await api.related(BT, b, 'Transfers', ['Reference', 'Contact'])).map(x => x.Reference).sort().join(' ');
const two = async (c, key, p1, q1, p2, q2) => { const N = S.names; if (!S[key]) S[key] = await transfer(c, 'Delivery Orders', B.customer, [[p1, q1], [p2, q2]]); await toDo(c, S[key], /Ready|Waiting/); S[key + 'r'] = S[key + 'r'] || await ref(S[key]); };
// the field Select Wave Operations opens a list whose rows carry the record id of the operation line
const pickLines = async (id, ids) => { await ems.open(BT, id); const it = await ems.item('Select Wave Operations'); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Select Record').first().click().catch(async () => { await it.loc.locator('button, .Button, .icon-add, .icon-plus').first().click(); });
  const d = page1.locator('.hap-modal:visible, .mdModal:visible').last(); for (const x of ids) { const h = d.locator(`.control-rowHead.row-id-${x}`).first(); await h.waitFor({timeout: 30000}); await h.hover(); const box = await h.boundingBox(); await page1.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await sleep(600); }
  await d.locator('button, .Button').filter({hasText: /^\s*Confirm\s*$/}).last().click(); await sleep(1500); await ems.idle(500, 5000); return ems.save(); };
const picked = async id => (await api.related(BT, id, 'Select Wave Operations', ['Product', 'Quantity'])).map(x => x._rowid).sort().join(' ');
// the table Detailed Operations of a batch is a query table: read it on the screen
const waveLines = async id => { await ems.open(BT, id); await ems.tab('Operations').catch(() => {}); await sleep(3000); return (await ems.rows(DET)).filter(x => num(x.Quantity)).map(x => `${x.Product.split(' ').slice(-2).join(' ')} ${num(x.Quantity)}`).sort().join(', '); };
const gone = async (c, id, label) => { const t = []; return t; };
const found2 = async (view, word) => { await ems.list(BT, view); await sleep(1500); const r = await search(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length; };
S.names = S.names || {red: T.name('red tin'), blue: T.name('blue tin'), auto: T.name('Auto deliveries'), dock1: T.name('Dock 1'), dock2: T.name('Dock 2'), lorry: T.name('Lorry')};
await T.step(1, async c => {
  const N = S.names; for (const [k, key] of [['red', 'qRed'], ['blue', 'qBlue']]) { await product(c, k, {'Cost': 1, 'Weight': 1, 'Volume': 0.005}); await counted(c, key, {'Product': N[k], 'Location': st()}, 60); }
  await two(c, 'W1', N.red, 4, N.blue, 4); await two(c, 'W2', N.red, 4, N.blue, 4);
  await batch(c, 'wv', [], {}, false);
 T.need('wv'); const red = []; if (!S.picked) { for (const k of ['W1', 'W2']) red.push(...(await lines(S[k])).filter(l => l.Product === N.red).map(l => l._rowid)); c.eq('lines of red tin', red.length, 2); c.saved('Select Wave Operations saved', await pickLines(S.wv, red)); S.picked = 1;
    await c.until(BT, S.wv, {'Status': 'Draft'}, 20); await ems.open(BT, S.wv); c.eq('the two lines are still chosen after Save', await picked(S.wv), red.sort().join(' ')); }
  if (!S.added) { await onB(c, S.wv, 'Add to Wave'); S.added = 1; }
  const w = await poll(() => waveLines(S.wv), v => /red tin 4.*red tin 4/.test(v), 240); c.eq('the wave holds 8 red tin', w, 'red tin 4, red tin 4');
  for (const k of ['W1', 'W2']) c.eq(`${k} keeps its blue tin only`, await poll(async () => (await lines(S[k])).map(l => `${l.Product === N.blue ? 'blue' : 'red'} ${num(l.Quantity)}`).join(','), v => v === 'blue 4', 120), 'blue 4');
  S.wvr = S.wvr || (await api.get(BT, S.wv, ['Batch Reference']))['Batch Reference']; const v = await found2('Wave Transfers', S.wvr); c.eq('Wave Transfers lists it', v, 1);
}, {limit: 700, again: true});
await T.step(2, async c => {
  const N = S.names; T.need('added'); if ((await bst(S.wv)) === 'Draft') { await onB(c, S.wv, 'Confirm'); await c.until(BT, S.wv, {'Status': 'In Progress'}, 90); }
  if ((await bst(S.wv)) !== 'Done') await onB(c, S.wv, 'Validate'); await c.until(BT, S.wv, {'Status': 'Done'}, 240); await c.until('Product Variants', S.redV, {'On Hand': 52}, 90); await c.until('Product Variants', S.blueV, {'On Hand': 60}, 30);
  for (const k of ['W1', 'W2']) { await c.until(TR, S[k], {'Status': /Ready|Waiting/}, 60); c.eq(`${k} is left with blue tin`, (await lines(S[k])).map(l => `${l.Product === N.blue ? 'blue' : 'red'} ${num(l.Quantity)}`).join(','), 'blue 4'); }
}, {limit: 560});
await T.step(3, async c => {
  T.need('added'); await batch(c, 'b2', [], {}, false); if (!S.joined) { c.saved('Transfers to Add', await ems.edit(BT, S.b2, {'Transfers to Add': [S.W1r, S.W2r]})); S.joined = 1; }
  c.eq('both join the saved batch', await poll(() => tfOf(S.b2), v => v === [S.W1r, S.W2r].sort().join(' '), 180), [S.W1r, S.W2r].sort().join(' ')); await sleep(15000); c.eq('and stay in it', await tfOf(S.b2), [S.W1r, S.W2r].sort().join(' '));
  if ((await bst(S.b2)) === 'Draft') { await onB(c, S.b2, 'Confirm'); await c.until(BT, S.b2, {'Status': 'In Progress'}, 180); }
  if ((await bst(S.b2)) !== 'Done') await onB(c, S.b2, 'Validate'); await c.until(BT, S.b2, {'Status': 'Done'}, 240); for (const k of ['W1', 'W2']) await c.until(TR, S[k], {'Status': 'Done'}, 60); await c.until('Product Variants', S.blueV, {'On Hand': 52}, 90);
}, {limit: 640});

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
const PO = 'Purchase Orders', OR = 'Orders', RR = 'Reordering Rules', MO = 'Manufacturing Orders', BOM = 'Bills of Materials', MTO = 'Replenish on Order (MTO)', LESS = '6b2cc694ffa867db9105f652';
// [on hand, reserved, free] of a product in the stock of the warehouse
const allIs = async (c, key, want, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { const s = Object.values(await stock(S.names[key])); v = [0, 1, 2].map(i => s.reduce((a, x) => a + x[i], 0)); if (String(v) === String(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`${key} [on hand, reserved, free]`, v.join(' '), want.join(' ')); };
const counted = async (c, key, v, q) => { if (!S[key]) { const r = await create(SQ, {...v, 'Counted': q}, 'Stock'); c.saved(`stock line of ${short(v.Product)}`, r); S[key] = r.rowId; } if (!S[key + '_done']) { await sleep(3000); await ems.open(SQ, T.need(key)); await press(c, 'Apply'); await c.until(SQ, S[key], {'On Hand': q}, 90); S[key + '_done'] = 1; } };
// a sales order of one product from the main warehouse, confirmed; its number and its delivery are kept
const order = async (c, key, product, q, more = {}, ships = true) => {
  if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); await ems.addRow('Order Lines', {'Product': product, 'Quantity': q}); await fill({'Warehouse': B.main, 'Customer Reference': T.name(key), ...more}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  if (!S[key + 'no']) { await c.until(OR, T.need(key), {'Warehouse': B.main, 'Untaxed Amount': x => num(x) > 0}, 60); await sleep(2000); S[key + 'no'] = (await api.get(OR, S[key], ['Number'])).Number; }
  if ((await api.get(OR, S[key], ['Status'])).Status === 'Quotation') { await ems.open(OR, S[key]); await press(c, 'Confirm'); } await c.until(OR, S[key], {'Status': /Sales Order|Cancelled/}, 90); if (ships) S[key + 'd'] = S[key + 'd'] || await born(OR, S[key], 'Deliveries', [], 120); return S[key + 'd'];
};
// the quantity of the only line of an order, changed on the order as a salesperson does
const reline = async (c, key, q) => { await ems.open(OR, S[key]); await ems.editRow('Order Lines', 1, {'Quantity': q}); c.saved(`order line ${q}`, await ems.save()); };
const cancelOrder = async (c, key) => { if ((await api.get(OR, S[key], ['Status'])).Status !== 'Cancelled') { await ems.open(OR, S[key]); await press(c, 'Cancel'); } await c.until(OR, S[key], {'Status': 'Cancelled'}, 90); };
// the requests of the vendor whose Source names the order
const requests = async no => (await api.find(PO, '', ['Order Reference', 'Status', 'Source', 'Untaxed Amount'], {where: {'Vendor': T.need('vendor')}, pageSize: 60})).filter(x => String(x.Source).includes(no));
const requestOf = async (c, key) => { S[key + 'po'] = S[key + 'po'] || (await poll(() => requests(S[key + 'no']), undefined, 120))?.[0]?._rowid; return T.need(key + 'po'); };
const buy = async (c, id) => { if (/^(RFQ|Request)/.test((await api.get(PO, id, ['Status'])).Status)) { await ems.open(PO, id); await press(c, 'Confirm Order'); } await c.until(PO, id, {'Status': 'Purchase Order'}, 90); };
const cancelRequest = async (c, id) => { if ((await api.get(PO, id, ['Status'])).Status !== 'Cancelled') { await ems.open(PO, id); await press(c, 'Cancel'); } await c.until(PO, id, {'Status': 'Cancelled'}, 90); };
const poLines = async (c, id, want) => c.lines(PO, id, 'Order Lines', want, {secs: 90});
const demandIs = async (c, id, name, q) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await demand(id, name).catch(() => -1); if (v === q || Date.now() - t0 > 90000) break; } c.eq(`Demand of the delivery`, v, q); };
const delivered = async (c, key, name, q) => c.lines(OR, S[key], 'Order Lines', [{'Product': name, 'Quantity Delivered': q}], {secs: 90});
const todos = async (ws, id) => { const o = []; for (const x of await api.related(ws, id, 'Activities', ['Summary'])) o.push(await api.get('Activities', x._rowid, ['Summary', 'Notes', 'Status', 'Activity Types'])); return o; };
// the activities whose text carries a number, wherever they hang
const todosOf = async no => { const o = []; for (const x of await api.find('Activities', no, ['Summary'])) o.push(await api.get('Activities', x._rowid, ['Summary', 'Notes', 'Status', 'Activity Types', 'Assigned To '])); return o; };
const heldBy = async (id, key) => (await reserved(id, S.names[key])).reduce((a, l) => a + num(l.Quantity), 0);
const priced = async (c, key, price) => { if (!S[key + 'Price']) { await ems.open('Products', S[key]); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': S.names.vendor, 'Unit Price': price}); c.saved(`vendor price of the ${key}`, r); S[key + 'Price'] = r.rowId || true; } };
const above = async name => { const bars = page1.locator('.customButtonsCon:visible'); await bars.first().waitFor({timeout: 15000}); let bar = bars.first(), top = 1e9; for (let i = 0; i < await bars.count(); i++) { const q = await bars.nth(i).boundingBox(); if (q && q.y < top) { top = q.y; bar = bars.nth(i); } } let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const tick = async ids => { for (const id of ids) { const h = page1.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await page1.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
const BT = 'Batch Transfers';
const bst = async id => (await api.get(BT, id, ['Status'])).Status;
const day = async (ws, id, f = 'Scheduled Date') => String((await api.get(ws, id, [f]))[f] || '');
const inBatch = async id => (await api.get(TR, id, ['Batch Transfer']))['Batch Transfer'] || '';
const opres = async (id, rx, secs = 60) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1500)) { t = (await api.get(BT, id, ['Operation Result']))['Operation Result'] || ''; if (rx.test(t) || Date.now() - t0 > secs * 1000) return t; } };
// deliveries of one product to the customer, saved; todo = Mark as To Do
const dlv = async (c, key, product, q, todo = true, more = {}) => { if (!S[key]) S[key] = await transfer(c, 'Delivery Orders', B.customer, [[product, q]], more); if (todo && !/Done|Cancelled/.test(await status(S[key]))) await toDo(c, S[key], /Ready|Waiting/); S[key + 'r'] = S[key + 'r'] || await ref(S[key]); return S[key]; };
// a new batch of an operation type with transfers (by their references); it stays Draft until confirmed
const batch = async (c, key, keys, more = {}, confirm = true, type = 'Delivery Orders') => {
  if (!S[key]) { await fresh(BT, BT); await fill({'Operation Type': `${B.main}: ${type}`, ...more}); if (keys.length) { await ems.idle(500, 5000); await fill({'Transfers to Add': keys.map(k => S[k + 'r'])}); } const r = await ems.submit(); c.saved(`batch ${key}`, r); S[key] = r.rowId; }
  if (keys.length) await poll(async () => (await api.related(BT, S[key], 'Transfers', ['Reference'])).length, n => n >= keys.length, 180);      // the chosen transfers join by a workflow
  if (confirm && (await bst(S[key])) === 'Draft') { await sleep(3000); await ems.open(BT, S[key]); await press(c, 'Confirm'); await c.until(BT, S[key], {'Status': 'In Progress'}, 90); }
  return S[key];
};
const onB = async (c, id, name, opts) => { await ems.open(BT, id); return press(c, name, opts); };
const WIN = '.hap-modal:visible, .mdModal:visible', ME = 'Boon Hong Chai (Travis)';
const OTs = 'Operation Types';
const mk = async (c, key, ws, v, view) => { if (!S[key]) { const r = await create(ws, v, view || ws); c.saved(key, r); S[key] = r.rowId; } return S[key]; };
const lines = async id => (await api.related(TR, id, DET, ['Product', 'Quantity', 'From', 'Status'])).filter(l => num(l.Quantity));
const batchesOf = async type => (await api.find(BT, '', ['Batch Reference', 'Status', 'Operation Type', 'Creation Time'], {where: {'Operation Type': type}, pageSize: 40}));
const tfOf = async b => (await api.related(BT, b, 'Transfers', ['Reference', 'Contact'])).map(x => x.Reference).sort().join(' ');
const two = async (c, key, p1, q1, p2, q2) => { const N = S.names; if (!S[key]) S[key] = await transfer(c, 'Delivery Orders', B.customer, [[p1, q1], [p2, q2]]); await toDo(c, S[key], /Ready|Waiting/); S[key + 'r'] = S[key + 'r'] || await ref(S[key]); };
// the field Select Wave Operations opens a list whose rows carry the record id of the operation line
const pickLines = async (id, ids) => { await ems.open(BT, id); const it = await ems.item('Select Wave Operations'); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Select Record').first().click().catch(async () => { await it.loc.locator('button, .Button, .icon-add, .icon-plus').first().click(); });
  const d = page1.locator('.hap-modal:visible, .mdModal:visible').last(); for (const x of ids) { const h = d.locator(`.control-rowHead.row-id-${x}`).first(); await h.waitFor({timeout: 30000}); await h.hover(); const box = await h.boundingBox(); await page1.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await sleep(600); }
  await d.locator('button, .Button').filter({hasText: /^\s*Confirm\s*$/}).last().click(); await sleep(1500); await ems.idle(500, 5000); return ems.save(); };
const picked = async id => (await api.related(BT, id, 'Select Wave Operations', ['Product', 'Quantity'])).map(x => x._rowid).sort().join(' ');
// the table Detailed Operations of a batch is a query table: read it on the screen
const waveLines = async id => { await ems.open(BT, id); await ems.tab('Operations').catch(() => {}); await sleep(3000); return (await ems.rows(DET)).filter(x => num(x.Quantity)).map(x => `${x.Product.split(' ').slice(-2).join(' ')} ${num(x.Quantity)}`).sort().join(', '); };
const gone = async (c, id, label) => { const t = []; return t; };
const found2 = async (view, word) => { await ems.list(BT, view); await sleep(1500); const r = await search(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length; };
const WAVE_ADD = '6b0d36a5d8ba16a402dce1bb';
const tnames = async ids => (await Promise.all(ids.map(async id => (await api.get(TR, id, ['Batch Transfer']))['Batch Transfer'] || ''))).join(',');
const typeForm = () => ({'Operation Type': S.names.auto, 'Type of Operation': 'Delivery', 'Sequence Prefix': `${B.MA}/AD/`, 'Warehouse': B.main, 'Source Location': st(), 'Destination Location': 'Partners/Customers', 'Automatic Batches': 'on'});
const autoDl = async (key, contact, q1, q2) => { if (!S[key]) S[key] = await transfer(c_, S.names.auto, contact, [[S.names.red, q1], ...(q2 ? [[S.names.blue, q2]] : [])]); };
let c_;
await T.step(4, async c => {
  T.need('redV'); if (!S.seen4a) { await batch(c, 'bx', [], {}, false); const from = since(); await onB(c, S.bx, 'Add to Wave'); let t = await opres(S.bx, /choose/i, 60); if (!/choose/i.test(t)) t += await said(WAVE_ADD, from, '', /choose/i); c.eq('Add to Wave says to choose the operations first', t, /choose.{0,60}(operation|line)/i); c.eq('nothing is added', await tfOf(S.bx), ''); S.seen4a = 1; }
  if ((await bst(S.bx)) !== 'Cancelled') await onB(c, S.bx, 'Cancel / Detach'); await c.until(BT, S.bx, {'Status': 'Cancelled'}, 60);
  if (!S.auto) { await fresh(OTs, OTs); await fill(typeForm()); const r = await ems.submit(); c.refused('automatic batches without any group', r, /group|Batch by|Wave by/i); await ems.cancelNew().catch(() => {}); c.eq('nothing saved', (await api.find(OTs, S.names.auto, ['Operation Type'])).filter(x => x['Operation Type'] === S.names.auto).length, 0); }
}, {limit: 420});
await T.step(5, async c => {
  c_ = c; const N = S.names; if (!S.auto) { await fresh(OTs, OTs); await fill({...typeForm(), 'Batch by Contact': 'on', 'Auto-confirm': 'on', 'Maximum transfers': 2}); const r = await ems.submit(); c.saved('operation type', r); S.auto = r.rowId; }
  const who = [['a1', B.customer], ['a2', B.customer], ['a3', B.customer], ['a4', B.owner]];
  for (const [k, w] of who) { await autoDl(k, w, 1); await toDo(c, S[k], /Ready|Waiting/); S[k + 'r'] = S[k + 'r'] || await ref(S[k]); await sleep(15000); }
  const want = v => v.length === 3 && v.every(b => b.Status === 'In Progress'); const l = await poll(async () => (await batchesOf(S.auto)).filter(b => b.Status !== 'Cancelled'), want, 300) || [];
  const got = []; for (const b of l) got.push({id: b._rowid, ref: b['Batch Reference'], st: b.Status, m: await tfOf(b._rowid)}); c.saw(JSON.stringify(got.map(g => [g.ref, g.st, g.m])));
  c.eq('number of batches', got.length, 3); c.ok('all In Progress', got.length && got.every(g => g.st === 'In Progress'), got.map(g => g.st).join()); const sizes = got.map(g => g.m.split(' ').length).sort().join(); c.eq('transfers per batch', sizes, '1,1,2');
  const own = got.find(g => g.m === S.a4r); c.ok('the delivery of the other customer has a batch of its own', !!own, JSON.stringify(got.map(g => g.m))); S.auto5 = got.map(g => g.id);
}, {limit: 700});
await T.step(6, async c => {
  c_ = c; const N = S.names; T.need('auto5'); for (const id of S.auto5) if (!/Cancelled|Done/.test(await bst(id))) { await onB(c, id, 'Cancel / Detach'); await c.until(BT, id, {'Status': 'Cancelled'}, 120); }
  for (const k of ['a1', 'a2', 'a3', 'a4']) await cancel(c, S[k]);
  if (!S.waved) { c.saved('Wave by Product', await ems.edit(OTs, S.auto, {'Batch by Contact': 'off', 'Wave by Product': 'on'})); S.waved = 1; } await c.until(OTs, S.auto, {'Wave by Product': 'on', 'Batch by Contact': 'off'}, 30);
  for (const k of ['v1', 'v2']) { await autoDl(k, B.customer, 2, 3); await toDo(c, S[k], /Ready|Waiting/); await sleep(20000); }
  const had = S.auto5; const read = async () => { const o = []; for (const b of (await batchesOf(S.auto)).filter(x => !had.includes(x._rowid) && x.Status !== 'Cancelled')) o.push({id: b._rowid, ref: b['Batch Reference'], st: b.Status, l: await waveLines(b._rowid)}); return o; };
  const got = await poll(read, v => v.length === 2 && v.map(g => g.l).sort().join(' | ') === 'blue tin 3, blue tin 3 | red tin 2, red tin 2', 300) || []; c.eq('two waves, one per product', got.map(g => g.l).sort().join(' | '), 'blue tin 3, blue tin 3 | red tin 2, red tin 2'); c.saw(JSON.stringify(got.map(g => [g.ref, g.st, g.l]))); S.waves = got.map(g => g.id);
}, {limit: 700});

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
const PO = 'Purchase Orders', OR = 'Orders', RR = 'Reordering Rules', MO = 'Manufacturing Orders', BOM = 'Bills of Materials', MTO = 'Replenish on Order (MTO)', LESS = '6b2cc694ffa867db9105f652';
// [on hand, reserved, free] of a product in the stock of the warehouse
const allIs = async (c, key, want, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { const s = Object.values(await stock(S.names[key])); v = [0, 1, 2].map(i => s.reduce((a, x) => a + x[i], 0)); if (String(v) === String(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`${key} [on hand, reserved, free]`, v.join(' '), want.join(' ')); };
const counted = async (c, key, v, q) => { if (!S[key]) { const r = await create(SQ, {...v, 'Counted': q}, 'Stock'); c.saved(`stock line of ${short(v.Product)}`, r); S[key] = r.rowId; } if (!S[key + '_done']) { await sleep(3000); await ems.open(SQ, T.need(key)); await press(c, 'Apply'); await c.until(SQ, S[key], {'On Hand': q}, 90); S[key + '_done'] = 1; } };
// a sales order of one product from the main warehouse, confirmed; its number and its delivery are kept
const order = async (c, key, product, q, more = {}, ships = true) => {
  if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); await ems.addRow('Order Lines', {'Product': product, 'Quantity': q}); await fill({'Warehouse': B.main, 'Customer Reference': T.name(key), ...more}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  if (!S[key + 'no']) { await c.until(OR, T.need(key), {'Warehouse': B.main, 'Untaxed Amount': x => num(x) > 0}, 60); await sleep(2000); S[key + 'no'] = (await api.get(OR, S[key], ['Number'])).Number; }
  if ((await api.get(OR, S[key], ['Status'])).Status === 'Quotation') { await ems.open(OR, S[key]); await press(c, 'Confirm'); } await c.until(OR, S[key], {'Status': /Sales Order|Cancelled/}, 90); if (ships) S[key + 'd'] = S[key + 'd'] || await born(OR, S[key], 'Deliveries', [], 120); return S[key + 'd'];
};
// the quantity of the only line of an order, changed on the order as a salesperson does
const reline = async (c, key, q) => { await ems.open(OR, S[key]); await ems.editRow('Order Lines', 1, {'Quantity': q}); c.saved(`order line ${q}`, await ems.save()); };
const cancelOrder = async (c, key) => { if ((await api.get(OR, S[key], ['Status'])).Status !== 'Cancelled') { await ems.open(OR, S[key]); await press(c, 'Cancel'); } await c.until(OR, S[key], {'Status': 'Cancelled'}, 90); };
// the requests of the vendor whose Source names the order
const requests = async no => (await api.find(PO, '', ['Order Reference', 'Status', 'Source', 'Untaxed Amount'], {where: {'Vendor': T.need('vendor')}, pageSize: 60})).filter(x => String(x.Source).includes(no));
const requestOf = async (c, key) => { S[key + 'po'] = S[key + 'po'] || (await poll(() => requests(S[key + 'no']), undefined, 120))?.[0]?._rowid; return T.need(key + 'po'); };
const buy = async (c, id) => { if (/^(RFQ|Request)/.test((await api.get(PO, id, ['Status'])).Status)) { await ems.open(PO, id); await press(c, 'Confirm Order'); } await c.until(PO, id, {'Status': 'Purchase Order'}, 90); };
const cancelRequest = async (c, id) => { if ((await api.get(PO, id, ['Status'])).Status !== 'Cancelled') { await ems.open(PO, id); await press(c, 'Cancel'); } await c.until(PO, id, {'Status': 'Cancelled'}, 90); };
const poLines = async (c, id, want) => c.lines(PO, id, 'Order Lines', want, {secs: 90});
const demandIs = async (c, id, name, q) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await demand(id, name).catch(() => -1); if (v === q || Date.now() - t0 > 90000) break; } c.eq(`Demand of the delivery`, v, q); };
const delivered = async (c, key, name, q) => c.lines(OR, S[key], 'Order Lines', [{'Product': name, 'Quantity Delivered': q}], {secs: 90});
const todos = async (ws, id) => { const o = []; for (const x of await api.related(ws, id, 'Activities', ['Summary'])) o.push(await api.get('Activities', x._rowid, ['Summary', 'Notes', 'Status', 'Activity Types'])); return o; };
// the activities whose text carries a number, wherever they hang
const todosOf = async no => { const o = []; for (const x of await api.find('Activities', no, ['Summary'])) o.push(await api.get('Activities', x._rowid, ['Summary', 'Notes', 'Status', 'Activity Types', 'Assigned To '])); return o; };
const heldBy = async (id, key) => (await reserved(id, S.names[key])).reduce((a, l) => a + num(l.Quantity), 0);
const priced = async (c, key, price) => { if (!S[key + 'Price']) { await ems.open('Products', S[key]); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': S.names.vendor, 'Unit Price': price}); c.saved(`vendor price of the ${key}`, r); S[key + 'Price'] = r.rowId || true; } };
const above = async name => { const bars = page1.locator('.customButtonsCon:visible'); await bars.first().waitFor({timeout: 15000}); let bar = bars.first(), top = 1e9; for (let i = 0; i < await bars.count(); i++) { const q = await bars.nth(i).boundingBox(); if (q && q.y < top) { top = q.y; bar = bars.nth(i); } } let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const tick = async ids => { for (const id of ids) { const h = page1.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await page1.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
const BT = 'Batch Transfers';
const bst = async id => (await api.get(BT, id, ['Status'])).Status;
const day = async (ws, id, f = 'Scheduled Date') => String((await api.get(ws, id, [f]))[f] || '');
const inBatch = async id => (await api.get(TR, id, ['Batch Transfer']))['Batch Transfer'] || '';
const opres = async (id, rx, secs = 60) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1500)) { t = (await api.get(BT, id, ['Operation Result']))['Operation Result'] || ''; if (rx.test(t) || Date.now() - t0 > secs * 1000) return t; } };
// deliveries of one product to the customer, saved; todo = Mark as To Do
const dlv = async (c, key, product, q, todo = true, more = {}) => { if (!S[key]) S[key] = await transfer(c, 'Delivery Orders', B.customer, [[product, q]], more); if (todo && !/Done|Cancelled/.test(await status(S[key]))) await toDo(c, S[key], /Ready|Waiting/); S[key + 'r'] = S[key + 'r'] || await ref(S[key]); return S[key]; };
// a new batch of an operation type with transfers (by their references); it stays Draft until confirmed
const batch = async (c, key, keys, more = {}, confirm = true, type = 'Delivery Orders') => {
  if (!S[key]) { await fresh(BT, BT); await fill({'Operation Type': `${B.main}: ${type}`, ...more}); if (keys.length) { await ems.idle(500, 5000); await fill({'Transfers to Add': keys.map(k => S[k + 'r'])}); } const r = await ems.submit(); c.saved(`batch ${key}`, r); S[key] = r.rowId; }
  if (keys.length) await poll(async () => (await api.related(BT, S[key], 'Transfers', ['Reference'])).length, n => n >= keys.length, 180);      // the chosen transfers join by a workflow
  if (confirm && (await bst(S[key])) === 'Draft') { await sleep(3000); await ems.open(BT, S[key]); await press(c, 'Confirm'); await c.until(BT, S[key], {'Status': 'In Progress'}, 90); }
  return S[key];
};
const onB = async (c, id, name, opts) => { await ems.open(BT, id); return press(c, name, opts); };
const WIN = '.hap-modal:visible, .mdModal:visible', ME = 'Boon Hong Chai (Travis)';
const OTs = 'Operation Types';
const mk = async (c, key, ws, v, view) => { if (!S[key]) { const r = await create(ws, v, view || ws); c.saved(key, r); S[key] = r.rowId; } return S[key]; };
const lines = async id => (await api.related(TR, id, DET, ['Product', 'Quantity', 'From', 'Status'])).filter(l => num(l.Quantity));
const batchesOf = async type => (await api.find(BT, '', ['Batch Reference', 'Status', 'Operation Type', 'Creation Time'], {where: {'Operation Type': type}, pageSize: 40}));
const tfOf = async b => (await api.related(BT, b, 'Transfers', ['Reference', 'Contact'])).map(x => x.Reference).sort().join(' ');
const two = async (c, key, p1, q1, p2, q2) => { const N = S.names; if (!S[key]) S[key] = await transfer(c, 'Delivery Orders', B.customer, [[p1, q1], [p2, q2]]); await toDo(c, S[key], /Ready|Waiting/); S[key + 'r'] = S[key + 'r'] || await ref(S[key]); };
// the field Select Wave Operations opens a list whose rows carry the record id of the operation line
const pickLines = async (id, ids) => { await ems.open(BT, id); const it = await ems.item('Select Wave Operations'); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Select Record').first().click().catch(async () => { await it.loc.locator('button, .Button, .icon-add, .icon-plus').first().click(); });
  const d = page1.locator('.hap-modal:visible, .mdModal:visible').last(); for (const x of ids) { const h = d.locator(`.control-rowHead.row-id-${x}`).first(); await h.waitFor({timeout: 30000}); await h.hover(); const box = await h.boundingBox(); await page1.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await sleep(600); }
  await d.locator('button, .Button').filter({hasText: /^\s*Confirm\s*$/}).last().click(); await sleep(1500); await ems.idle(500, 5000); return ems.save(); };
const picked = async id => (await api.related(BT, id, 'Select Wave Operations', ['Product', 'Quantity'])).map(x => x._rowid).sort().join(' ');
// the table Detailed Operations of a batch is a query table: read it on the screen
const waveLines = async id => { await ems.open(BT, id); await ems.tab('Operations').catch(() => {}); await sleep(3000); return (await ems.rows(DET)).filter(x => num(x.Quantity)).map(x => `${x.Product.split(' ').slice(-2).join(' ')} ${num(x.Quantity)}`).sort().join(', '); };
const gone = async (c, id, label) => { const t = []; return t; };
const found2 = async (view, word) => { await ems.list(BT, view); await sleep(1500); const r = await search(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length; };
const LOC = 'Locations';
let c_;
const dockDl = async (c, key, contact, product, q) => { if (!S[key]) S[key] = await transfer(c, S.names.auto, contact, [[product, q]]); await toDo(c, S[key], /Ready|Waiting/); S[key + 'r'] = S[key + 'r'] || await ref(S[key]); };
const from = async id => (await api.get(TR, id, ['Source Location']))['Source Location'];
const boardCols = async (view, word) => { await ems.list(BT, view); await sleep(2000); await search(word).catch(() => {}); await sleep(2000); const cols = page1.locator('.boardDataRecordListWrap'), out = {}; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i), t = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'; if (!(await w.locator('.boardDataRecordItemWrap').count())) continue; await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700); out[t] = (await w.locator('.boardDataRecordItemWrap').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()); } return out; };
const onPage = async (view, word) => { await ems.list(BT, view); await sleep(2500); await search(word).catch(() => {}); await sleep(2500); return (await page1.locator('body').innerText()).replace(/\s+/g, ' '); };
await T.step(7, async c => {
  const N = S.names; T.need('waves'); if (S.tb && (await bst(S.tb)) === 'Cancelled') { S.tb = 0; S.cat = 0; for (const k of ['k1', 'k2']) { S[k] = 0; S[k + 'r'] = 0; } }      // an earlier try was cleaned up
  if (S.auto && (await api.get(OTs, S.auto, ['Active'])).Active === 'off') { await ems.open(OTs, S.auto, 'Archived'); await press(c, 'Unarchive'); await c.until(OTs, S.auto, {'Active': 'on'}, 90); } for (const id of S.waves) if (!/Cancelled|Done/.test(await bst(id))) { await onB(c, id, 'Cancel / Detach'); await c.until(BT, id, {'Status': 'Cancelled'}, 120); }
  for (const k of ['v1', 'v2']) await cancel(c, S[k]); for (const id of (await batchesOf(S.auto)).filter(x => !/Cancelled|Done/.test(x.Status)).map(x => x._rowid)) await onB(c, id, 'Cancel / Detach');
  for (const k of ['dock1', 'dock2']) await mk(c, k, LOC, {'Location Name': N[k], 'Parent Location': st(), 'Location Type': 'Internal'});
  if (!S.dock) { c.saved('Dispatch Management and Docks', await ems.edit(OTs, S.auto, {'Automatic Batches': 'off'})); c.saved('Dispatch', await ems.edit(OTs, S.auto, {'Dispatch Management': 'on'})); c.saved('Docks', await ems.edit(OTs, S.auto, {'Docks': [`${st()}/${N.dock1}`, `${st()}/${N.dock2}`]})); S.dock = 1; }
  await mk(c, 'lorry', 'Model Categories', {'Name': N.lorry, 'Max Weight': 40, 'Max Volume': 1}, 'All');
  await dockDl(c, 'k1', B.customer, N.red, 10); await dockDl(c, 'k2', B.owner, N.red, 10);
  if (!S.veh) { const v = (await api.find('Vehicles', '', ['Name', 'License Plate', 'Driver', 'Category', 'Active'], {pageSize: 100})).filter(x => x.Driver && x.Category && x.Active !== 'off' && /TEST/.test(x['License Plate'] || '')); const pick = v.find(x => x['License Plate'] === 'TEST QA 1234') || v[0]; S.veh = {name: pick.Name, plate: pick['License Plate'], driver: pick.Driver, cat: pick.Category}; }
  if (!S.tb) { await fresh(BT, BT); await fill({'Operation Type': N.auto}); await ems.idle(500, 4000); await fill({'Dock': `${st()}/${N.dock1}`, 'Vehicle': S.veh.name}); const r = await ems.submit(); c.saved('batch for the truck', r); S.tb = r.rowId; }
  if (!S.cat) { await c.until(BT, S.tb, {'Vehicle Category': S.veh.cat, 'Driver': S.veh.driver}, 180); c.saved('Vehicle Category and date', await ems.edit(BT, S.tb, {'Vehicle Category': N.lorry, 'Scheduled Date': `${T.day(1)} 10:00`})); S.cat = 1; }
  if ((await tfOf(S.tb)).split(' ').length < 2) c.saved('Transfers to Add', await ems.edit(BT, S.tb, {'Transfers to Add': [S.k1r, S.k2r]}));
  await poll(() => tfOf(S.tb), v => v.split(' ').length === 2, 240); if ((await bst(S.tb)) === 'Draft') await onB(c, S.tb, 'Confirm'); await c.until(BT, S.tb, {'Status': 'In Progress'}, 180);
  await c.until(BT, S.tb, {'Vehicle Category': N.lorry, 'Weight': 20, 'Volume': 0.2, 'Weight Used': x => Math.abs(num(x) - 50) < 0.01, 'Volume Used': x => Math.abs(num(x) - 20) < 0.01}, 180);
  for (const k of ['k1', 'k2']) { await c.until(TR, S[k], {'Source Location': `${st()}/${N.dock1}`, 'Status': 'Waiting'}, 180); }
}, {limit: 900});
await T.step(8, async c => {
  const N = S.names; T.need('tb'); const dock = `${st()}/${N.dock1}`; c.saw('Relocate moves a whole stock line (as Odoo stock.quant.relocate), so 20 of the tins go to the dock by an internal transfer');
  if (!S.load) { await fresh(TR, 'All Transfers'); await fill({'Operation Type': `${B.main}: Internal Transfers`, 'Source Location': st(), 'Destination Location': dock}); await ems.idle(500, 4000); await newLine(OPS, MOVE, async () => { await fill({'Product': N.red, 'Demand': 20}); return ems.submit(); }); const r = await ems.submit(); c.saved('20 to Dock 1', r); S.load = r.rowId; }
  await toDo(c, S.load); await done(c, S.load); if ((await bst(S.tb)) !== 'Done') { await onB(c, S.tb, 'Check Availability'); for (const k of ['k1', 'k2']) { await c.until(TR, S[k], {'Status': 'Ready'}, 180); await reservedIs(c, S[k], N.red, 10); } }
  S.tbr = S.tbr || (await api.get(BT, S.tb, ['Batch Reference']))['Batch Reference'];
  if (!S.views) { const a = await boardCols('Batches by Dock', S.tbr); c.ok('Batches by Dock: under Dock 1', Object.entries(a).some(([t, l]) => t.includes(N.dock1) && l.some(x => x.includes(S.tbr))), JSON.stringify(a).slice(0, 250)); const b = await boardCols('Batches by Vehicle', S.tbr); c.ok('Batches by Vehicle: under its vehicle', Object.entries(b).some(([t, l]) => t.includes(S.veh.plate) && l.some(x => x.includes(S.tbr))), JSON.stringify(b).slice(0, 250)); for (const v of ['Dock Dispatching', 'Dispatch Calendar']) { const t = await onPage(v, S.tbr); c.ok(`${v} shows the batch`, t.includes(S.tbr), t.slice(t.indexOf(v), t.indexOf(v) + 300)); await ems.shot(`view-${v.split(' ')[1]}`); } S.views = 1; }
  if ((await bst(S.tb)) !== 'Done') await onB(c, S.tb, 'Validate'); await c.until(BT, S.tb, {'Status': 'Done'}, 240); for (const k of ['k1', 'k2']) await c.until(TR, S[k], {'Status': 'Done'}, 90);
  await c.until('Product Variants', S.redV, {'On Hand': 32}, 90); c.eq('stock of red tin', leanest(await stock(N.red)), leanest({[st()]: [32, 0, 32]}));
}, {limit: 900});
await T.step(9, async c => {
  const N = S.names; T.need('auto'); await dockDl(c, 'm9', B.customer, N.blue, 5); if (!S.tc) { await fresh(BT, BT); await fill({'Operation Type': N.auto}); await ems.idle(500, 4000); await fill({'Dock': `${st()}/${N.dock2}`, 'Transfers to Add': [S.m9r]}); const r = await ems.submit(); c.saved('batch at Dock 2', r); S.tc = r.rowId; }
  if (!S.emptied) { await c.until(TR, S.m9, {'Source Location': `${st()}/${N.dock2}`, 'Batch Transfer': x => !!x}, 240); await sleep(5000); c.saved('Dock emptied', await ems.edit(BT, S.tc, {'Dock': ''})); S.emptied = 1; }
  await c.until(TR, S.m9, {'Source Location': st(), 'Status': 'Ready'}, 240); await reservedIs(c, S.m9, N.blue, 5); if ((await bst(S.tc)) !== 'Cancelled') await onB(c, S.tc, 'Cancel / Detach'); await c.until(BT, S.tc, {'Status': 'Cancelled'}, 120); await c.until(TR, S.m9, {'Batch Transfer': x => !x, 'Status': /Ready|Waiting/}, 60);
}, {limit: 900});
await T.step(10, async c => {
  const N = S.names; await cancel(c, T.need('m9')); if ((await api.get(OTs, S.auto, ['Active'])).Active !== 'off') { await ems.open(OTs, S.auto); await press(c, 'Archive'); } await c.until(OTs, S.auto, {'Active': 'off'}, 90);
  if (!S.n1) S.n1 = await transfer(c, 'Delivery Orders', B.customer, [[N.red, 1]]); if ((await status(S.n1)) !== 'Cancelled') { await toDo(c, S.n1, /Ready|Waiting/); await sleep(60000); c.eq('no batch by itself', (await api.get(TR, S.n1, ['Batch Transfer']))['Batch Transfer'] || '', ''); } await cancel(c, S.n1);
  for (const k of ['red', 'blue']) c.eq(`nothing of ${k} tin is reserved`, Object.values(await stock(N[k])).reduce((a, x) => a + x[1], 0), 0);
}, {limit: 560});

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
const PO = 'Purchase Orders', OR = 'Orders', RR = 'Reordering Rules', MO = 'Manufacturing Orders', BOM = 'Bills of Materials', MTO = 'Replenish on Order (MTO)', LESS = '6b2cc694ffa867db9105f652';
// [on hand, reserved, free] of a product in the stock of the warehouse
const allIs = async (c, key, want, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { const s = Object.values(await stock(S.names[key])); v = [0, 1, 2].map(i => s.reduce((a, x) => a + x[i], 0)); if (String(v) === String(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`${key} [on hand, reserved, free]`, v.join(' '), want.join(' ')); };
const counted = async (c, key, v, q) => { if (!S[key]) { const r = await create(SQ, {...v, 'Counted': q}, 'Stock'); c.saved(`stock line of ${short(v.Product)}`, r); S[key] = r.rowId; } if (!S[key + '_done']) { await sleep(3000); await ems.open(SQ, T.need(key)); await press(c, 'Apply'); await c.until(SQ, S[key], {'On Hand': q}, 90); S[key + '_done'] = 1; } };
// a sales order of one product from the main warehouse, confirmed; its number and its delivery are kept
const order = async (c, key, product, q, more = {}, ships = true) => {
  if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); await ems.addRow('Order Lines', {'Product': product, 'Quantity': q}); await fill({'Warehouse': B.main, 'Customer Reference': T.name(key), ...more}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  if (!S[key + 'no']) { await c.until(OR, T.need(key), {'Warehouse': B.main, 'Untaxed Amount': x => num(x) > 0}, 60); await sleep(2000); S[key + 'no'] = (await api.get(OR, S[key], ['Number'])).Number; }
  if ((await api.get(OR, S[key], ['Status'])).Status === 'Quotation') { await ems.open(OR, S[key]); await press(c, 'Confirm'); } await c.until(OR, S[key], {'Status': /Sales Order|Cancelled/}, 90); if (ships) S[key + 'd'] = S[key + 'd'] || await born(OR, S[key], 'Deliveries', [], 120); return S[key + 'd'];
};
// the quantity of the only line of an order, changed on the order as a salesperson does
const reline = async (c, key, q) => { await ems.open(OR, S[key]); await ems.editRow('Order Lines', 1, {'Quantity': q}); c.saved(`order line ${q}`, await ems.save()); };
const cancelOrder = async (c, key) => { if ((await api.get(OR, S[key], ['Status'])).Status !== 'Cancelled') { await ems.open(OR, S[key]); await press(c, 'Cancel'); } await c.until(OR, S[key], {'Status': 'Cancelled'}, 90); };
// the requests of the vendor whose Source names the order
const requests = async no => (await api.find(PO, '', ['Order Reference', 'Status', 'Source', 'Untaxed Amount'], {where: {'Vendor': T.need('vendor')}, pageSize: 60})).filter(x => String(x.Source).includes(no));
const requestOf = async (c, key) => { S[key + 'po'] = S[key + 'po'] || (await poll(() => requests(S[key + 'no']), undefined, 120))?.[0]?._rowid; return T.need(key + 'po'); };
const buy = async (c, id) => { if (/^(RFQ|Request)/.test((await api.get(PO, id, ['Status'])).Status)) { await ems.open(PO, id); await press(c, 'Confirm Order'); } await c.until(PO, id, {'Status': 'Purchase Order'}, 90); };
const cancelRequest = async (c, id) => { if ((await api.get(PO, id, ['Status'])).Status !== 'Cancelled') { await ems.open(PO, id); await press(c, 'Cancel'); } await c.until(PO, id, {'Status': 'Cancelled'}, 90); };
const poLines = async (c, id, want) => c.lines(PO, id, 'Order Lines', want, {secs: 90});
const demandIs = async (c, id, name, q) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await demand(id, name).catch(() => -1); if (v === q || Date.now() - t0 > 90000) break; } c.eq(`Demand of the delivery`, v, q); };
const delivered = async (c, key, name, q) => c.lines(OR, S[key], 'Order Lines', [{'Product': name, 'Quantity Delivered': q}], {secs: 90});
const todos = async (ws, id) => { const o = []; for (const x of await api.related(ws, id, 'Activities', ['Summary'])) o.push(await api.get('Activities', x._rowid, ['Summary', 'Notes', 'Status', 'Activity Types'])); return o; };
// the activities whose text carries a number, wherever they hang
const todosOf = async no => { const o = []; for (const x of await api.find('Activities', no, ['Summary'])) o.push(await api.get('Activities', x._rowid, ['Summary', 'Notes', 'Status', 'Activity Types', 'Assigned To '])); return o; };
const heldBy = async (id, key) => (await reserved(id, S.names[key])).reduce((a, l) => a + num(l.Quantity), 0);
const priced = async (c, key, price) => { if (!S[key + 'Price']) { await ems.open('Products', S[key]); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': S.names.vendor, 'Unit Price': price}); c.saved(`vendor price of the ${key}`, r); S[key + 'Price'] = r.rowId || true; } };
const above = async name => { const bars = page1.locator('.customButtonsCon:visible'); await bars.first().waitFor({timeout: 15000}); let bar = bars.first(), top = 1e9; for (let i = 0; i < await bars.count(); i++) { const q = await bars.nth(i).boundingBox(); if (q && q.y < top) { top = q.y; bar = bars.nth(i); } } let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const tick = async ids => { for (const id of ids) { const h = page1.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await page1.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
const BT = 'Batch Transfers';
const bst = async id => (await api.get(BT, id, ['Status'])).Status;
const day = async (ws, id, f = 'Scheduled Date') => String((await api.get(ws, id, [f]))[f] || '');
const inBatch = async id => (await api.get(TR, id, ['Batch Transfer']))['Batch Transfer'] || '';
const opres = async (id, rx, secs = 60) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1500)) { t = (await api.get(BT, id, ['Operation Result']))['Operation Result'] || ''; if (rx.test(t) || Date.now() - t0 > secs * 1000) return t; } };
// deliveries of one product to the customer, saved; todo = Mark as To Do
const dlv = async (c, key, product, q, todo = true, more = {}) => { if (!S[key]) S[key] = await transfer(c, 'Delivery Orders', B.customer, [[product, q]], more); if (todo && !/Done|Cancelled/.test(await status(S[key]))) await toDo(c, S[key], /Ready|Waiting/); S[key + 'r'] = S[key + 'r'] || await ref(S[key]); return S[key]; };
// a new batch of an operation type with transfers (by their references); it stays Draft until confirmed
const batch = async (c, key, keys, more = {}, confirm = true, type = 'Delivery Orders') => {
  if (!S[key]) { await fresh(BT, BT); await fill({'Operation Type': `${B.main}: ${type}`, ...more}); if (keys.length) { await ems.idle(500, 5000); await fill({'Transfers to Add': keys.map(k => S[k + 'r'])}); } const r = await ems.submit(); c.saved(`batch ${key}`, r); S[key] = r.rowId; }
  if (keys.length) await poll(async () => (await api.related(BT, S[key], 'Transfers', ['Reference'])).length, n => n >= keys.length, 180);      // the chosen transfers join by a workflow
  if (confirm && (await bst(S[key])) === 'Draft') { await sleep(3000); await ems.open(BT, S[key]); await press(c, 'Confirm'); await c.until(BT, S[key], {'Status': 'In Progress'}, 90); }
  return S[key];
};
const onB = async (c, id, name, opts) => { await ems.open(BT, id); return press(c, name, opts); };
const WIN = '.hap-modal:visible, .mdModal:visible', ME = 'Boon Hong Chai (Travis)';
const OTs = 'Operation Types';
const mk = async (c, key, ws, v, view) => { if (!S[key]) { const r = await create(ws, v, view || ws); c.saved(key, r); S[key] = r.rowId; } return S[key]; };
const lines = async id => (await api.related(TR, id, DET, ['Product', 'Quantity', 'From', 'Status'])).filter(l => num(l.Quantity));
const batchesOf = async type => (await api.find(BT, '', ['Batch Reference', 'Status', 'Operation Type', 'Creation Time'], {where: {'Operation Type': type}, pageSize: 40}));
const tfOf = async b => (await api.related(BT, b, 'Transfers', ['Reference', 'Contact'])).map(x => x.Reference).sort().join(' ');
const two = async (c, key, p1, q1, p2, q2) => { const N = S.names; if (!S[key]) S[key] = await transfer(c, 'Delivery Orders', B.customer, [[p1, q1], [p2, q2]]); await toDo(c, S[key], /Ready|Waiting/); S[key + 'r'] = S[key + 'r'] || await ref(S[key]); };
// the field Select Wave Operations opens a list whose rows carry the record id of the operation line
const pickLines = async (id, ids) => { await ems.open(BT, id); const it = await ems.item('Select Wave Operations'); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Select Record').first().click().catch(async () => { await it.loc.locator('button, .Button, .icon-add, .icon-plus').first().click(); });
  const d = page1.locator('.hap-modal:visible, .mdModal:visible').last(); for (const x of ids) { const h = d.locator(`.control-rowHead.row-id-${x}`).first(); await h.waitFor({timeout: 30000}); await h.hover(); const box = await h.boundingBox(); await page1.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await sleep(600); }
  await d.locator('button, .Button').filter({hasText: /^\s*Confirm\s*$/}).last().click(); await sleep(1500); await ems.idle(500, 5000); return ems.save(); };
const picked = async id => (await api.related(BT, id, 'Select Wave Operations', ['Product', 'Quantity'])).map(x => x._rowid).sort().join(' ');
// the table Detailed Operations of a batch is a query table: read it on the screen
const waveLines = async id => { await ems.open(BT, id); await ems.tab('Operations').catch(() => {}); await sleep(3000); return (await ems.rows(DET)).filter(x => num(x.Quantity)).map(x => `${x.Product.split(' ').slice(-2).join(' ')} ${num(x.Quantity)}`).sort().join(', '); };
const gone = async (c, id, label) => { const t = []; return t; };
const found2 = async (view, word) => { await ems.list(BT, view); await sleep(1500); const r = await search(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length; };
await T.step(8, async c => {
  const N = S.names; T.need('tb'); const dock = `${st()}/${N.dock1}`; c.saw('Relocate moves a whole stock line (as Odoo stock.quant.relocate), so 20 of the tins go to the dock by an internal transfer');
  if (!S.load) { await fresh(TR, 'All Transfers'); await fill({'Operation Type': `${B.main}: Internal Transfers`, 'Source Location': st(), 'Destination Location': dock}); await ems.idle(500, 4000); await newLine(OPS, MOVE, async () => { await fill({'Product': N.red, 'Demand': 20}); return ems.submit(); }); const r = await ems.submit(); c.saved('20 to Dock 1', r); S.load = r.rowId; }
  await toDo(c, S.load); await done(c, S.load); if ((await bst(S.tb)) !== 'Done') { await onB(c, S.tb, 'Check Availability'); for (const k of ['k1', 'k2']) { await c.until(TR, S[k], {'Status': 'Ready'}, 180); await reservedIs(c, S[k], N.red, 10); } }
  S.tbr = S.tbr || (await api.get(BT, S.tb, ['Batch Reference']))['Batch Reference'];
  if (!S.views) { const a = await boardCols('Batches by Dock', S.tbr); c.ok('Batches by Dock: under Dock 1', Object.entries(a).some(([t, l]) => t.includes(N.dock1) && l.some(x => x.includes(S.tbr))), JSON.stringify(a).slice(0, 250)); const b = await boardCols('Batches by Vehicle', S.tbr); c.ok('Batches by Vehicle: under its vehicle', Object.entries(b).some(([t, l]) => t.includes(S.veh.plate) && l.some(x => x.includes(S.tbr))), JSON.stringify(b).slice(0, 250)); for (const v of ['Dock Dispatching', 'Dispatch Calendar']) { const t = await onPage(v, S.tbr); c.ok(`${v} shows the batch`, t.includes(S.tbr), t.slice(t.indexOf(v), t.indexOf(v) + 300)); await ems.shot(`view-${v.split(' ')[1]}`); } S.views = 1; }
  if ((await bst(S.tb)) !== 'Done') await onB(c, S.tb, 'Validate'); await c.until(BT, S.tb, {'Status': 'Done'}, 240); for (const k of ['k1', 'k2']) await c.until(TR, S[k], {'Status': 'Done'}, 90);
  await c.until('Product Variants', S.redV, {'On Hand': 32}, 90); c.eq('stock of red tin', leanest(await stock(N.red)), leanest({[st()]: [32, 0, 32]}));
}, {limit: 900});
await T.step(9, async c => {
  const N = S.names; T.need('auto'); await dockDl(c, 'm9', B.customer, N.blue, 5); if (!S.tc) { await fresh(BT, BT); await fill({'Operation Type': N.auto}); await ems.idle(500, 4000); await fill({'Dock': `${st()}/${N.dock2}`, 'Transfers to Add': [S.m9r]}); const r = await ems.submit(); c.saved('batch at Dock 2', r); S.tc = r.rowId; }
  if (!S.emptied) { await c.until(TR, S.m9, {'Source Location': `${st()}/${N.dock2}`, 'Batch Transfer': x => !!x}, 240); await sleep(5000); c.saved('Dock emptied', await ems.edit(BT, S.tc, {'Dock': ''})); S.emptied = 1; }
  await c.until(TR, S.m9, {'Source Location': st(), 'Status': 'Ready'}, 240); await reservedIs(c, S.m9, N.blue, 5); if ((await bst(S.tc)) !== 'Cancelled') await onB(c, S.tc, 'Cancel / Detach'); await c.until(BT, S.tc, {'Status': 'Cancelled'}, 120); await c.until(TR, S.m9, {'Batch Transfer': x => !x, 'Status': /Ready|Waiting/}, 60);
}, {limit: 900});
await T.step(10, async c => {
  const N = S.names; await cancel(c, T.need('m9')); if ((await api.get(OTs, S.auto, ['Active'])).Active !== 'off') { await ems.open(OTs, S.auto); await press(c, 'Archive'); } await c.until(OTs, S.auto, {'Active': 'off'}, 90);
  if (!S.n1) S.n1 = await transfer(c, 'Delivery Orders', B.customer, [[N.red, 1]]); if ((await status(S.n1)) !== 'Cancelled') { await toDo(c, S.n1, /Ready|Waiting/); await sleep(60000); c.eq('no batch by itself', (await api.get(TR, S.n1, ['Batch Transfer']))['Batch Transfer'] || '', ''); } await cancel(c, S.n1);
  for (const k of ['red', 'blue']) c.eq(`nothing of ${k} tin is reserved`, Object.values(await stock(N[k])).reduce((a, x) => a + x[1], 0), 0);
}, {limit: 560});
