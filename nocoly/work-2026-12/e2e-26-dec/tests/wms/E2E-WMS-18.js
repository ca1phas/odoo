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
const editLine = async (c, table, child, word, values) => { await openLine(table, child, word);
  // a line that the app has just made gets its Date a moment later (on a busy day more than a minute), and without it the form cannot be saved: open it again when it is there
  if (child === 'Stock Move Lines') for (const t0 = Date.now(); Date.now() - t0 < 180000 && (await ems.value('Date', {ws: child}).catch(() => '-')) === ''; ) { await shutLine(); await sleep(6000); await ems.reload(); await openLine(table, child, word); if ((await ems.value('Date', {ws: child}).catch(() => '-')) !== '') c.saw(`the line got its Date only after ${Math.round((Date.now() - t0) / 1000)} s`); }
  await fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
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
const stockIs = async (c, name, want, secs = 180) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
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
const said = async (wf, from, title, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* (?:[rx][\d.]+[a-z]? )?/, '');      // without the mark of a repeat
const status = async id => (await api.get(TR, id, ['Status'])).Status;
const ref = async id => (await api.get(TR, id, ['Reference'])).Reference;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 180) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = [], secs = 180) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)), undefined, secs)) || [])[0]?._rowid;
const opOf = async (id, name) => (await api.related(TR, id, OPS, ['Product'])).find(x => x.Product === name) || {};
const reservedIs = async (c, id, name, want, secs = 180) => { let q; for (const t0 = Date.now(); ; await sleep(1500)) { q = (await reserved(id, name)).reduce((a, l) => a + num(l.Quantity), 0); if (q === want || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${short(name)} in all`, q, want); return q; };
// the steps of a transfer, each only when it is still to do
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 300); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 300); };
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open(TR, id); await press(c, 'Cancel Transfer'); await c.until(TR, id, {'Status': 'Cancelled'}, 300); };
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
const lotStockIs = async (c, key, want, secs = 180) => { let s; const w = leanest(Object.fromEntries(Object.entries(want).map(([k, v]) => [/ @ /.test(k) ? k : `${k} @ ${st()}`, Array.isArray(v) ? v : [v, 0, v]]))); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotStock(key)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${key} by lot [on hand, reserved, free]`, s, w); };
// what the lines of a transfer hold of a product: {lot: quantity}; lines of 0 do not count
const lotLines = async (id, name) => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Lot/Serial Number'])) if (l.Product === name && num(l.Quantity)) { const k = short(l['Lot/Serial Number'] || '-'); o[k] = (o[k] || 0) + num(l.Quantity); } return o; };
const lotLinesAre = async (c, id, name, want, secs = 180) => { let s; const w = leanest(want); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotLines(id, name)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`lines of ${short(name)} by lot`, s, w); };
const hand = async (c, key, q, value) => { await c.until(VAR, T.need(key + 'V'), {'On Hand': q}, 90); await c.until('Products', T.need(key), value === undefined ? {'On Hand': q} : {'On Hand': q, 'Total Value': value}, 90); };
// the lot of a product: its record id
const lotId = async (name, key) => (await api.find(LOT, '', ['Lot/Serial Number'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})).find(x => x['Lot/Serial Number'] === name)?._rowid;
// a button in the window of an operation, opened from the transfer
const onOperation = async (id, name, work) => { await ems.open(TR, id); await openLine(OPS, MOVE, name); const keep = ems.cur; ems.cur = L.wsMeta(MOVE); try { return await work(); } finally { ems.cur = keep; } };
// Validate that must be refused: the reason stands on the transfer
const refusedValidate = async (c, id, label, rx, stays = 'Ready') => { const from = since(); await ems.open(TR, id); await press(c, 'Validate'); let e = ''; for (const t0 = Date.now(); Date.now() - t0 < 240000; await sleep(1500)) { e = await errOf(id); if (rx.test(e)) break; } if (!rx.test(e)) { const s = await said(VALIDATE, from, '', rx, 20); if (rx.test(s)) e = s; } c.eq(label, e, rx); await sleep(2000); c.eq('status afterwards', await status(id), stays); return e; };
const addDays = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
// a new record on its form, as ems.create, but patient while the page is still being drawn
const create = async (ws, v, view) => { await fresh(ws, view); await fill(v); return ems.submit(); };
const PO = 'Purchase Orders', OR = 'Orders', RR = 'Reordering Rules', MO = 'Manufacturing Orders', BOM = 'Bills of Materials', MTO = 'Replenish on Order (MTO)', LESS = '6b2cc694ffa867db9105f652';
// [on hand, reserved, free] of a product in the stock of the warehouse
const allIs = async (c, key, want, secs = 180) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { const s = Object.values(await stock(S.names[key])); v = [0, 1, 2].map(i => s.reduce((a, x) => a + x[i], 0)); if (String(v) === String(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`${key} [on hand, reserved, free]`, v.join(' '), want.join(' ')); };
const counted = async (c, key, v, q) => { if (!S[key]) { const r = await create(SQ, {...v, 'Counted': q}, 'Stock'); c.saved(`stock line of ${short(v.Product)}`, r); S[key] = r.rowId; } if (!S[key + '_done']) { await sleep(3000); await ems.open(SQ, T.need(key)); await press(c, 'Apply'); await c.until(SQ, S[key], {'On Hand': q}, 90); S[key + '_done'] = 1; } };
// a sales order of one product from the main warehouse, confirmed; its number and its delivery are kept
const order = async (c, key, product, q, more = {}, ships = true) => {
  if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); await ems.addRow('Order Lines', {'Product': product, 'Quantity': q}); await fill({'Warehouse': B.main, 'Customer Reference': T.name(key), ...more}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  if (!S[key + 'no']) { await c.until(OR, T.need(key), {'Warehouse': B.main, 'Untaxed Amount': x => num(x) > 0}, 90); await sleep(2000); S[key + 'no'] = (await api.get(OR, S[key], ['Number'])).Number; }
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
const LOC = 'Locations', RU = 'Stock Rules', RT = 'Routes', SHIP = '6b252af3becccd95cfa9dfd4';
const loc = k => `${st()}/${S.names[k]}`;
const mk = async (c, key, ws, v, view) => { if (!S[key]) { const r = await create(ws, v, view || ws); c.saved(key, r); S[key] = r.rowId; } return S[key]; };
const xf = async no => (await api.find(TR, no, ['Reference', 'Status', 'Source Location', 'Destination Location', 'Scheduled Date', 'Source Document', 'Priority', 'Carrier', 'Operation Type'])).filter(x => String(x['Source Document']).includes(no)).map(x => ({...x, id: x._rowid || x.rowid || x.rowId}));
const xfWait = async (no, good, secs = 120) => { const l = await poll(() => xf(no), good, secs); return l || []; };
const leg = (l, from, to) => l.find(x => x['Source Location'] === from && (!to || x['Destination Location'] === to));
const lean = l => JSON.stringify(l.map(x => [x.Reference, x.Status, x['Source Location'].split('/').pop().slice(-14), x['Destination Location'].split('/').pop().slice(-14)]));
const sq = async (c, key, lines, more = {}) => { // sales order with lines [product, qty, route?], confirmed
  if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); for (const [p, q, rt] of lines) await ems.addRow('Order Lines', {'Product': p, 'Quantity': q, ...(rt ? {'Route': rt} : {})}); await fill({'Warehouse': B.main, 'Customer Reference': T.name(key), ...more}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  await c.until(OR, S[key], {'Warehouse': B.main, 'Untaxed Amount': x => num(x) > 0}, 90); await sleep(1500); S[key + 'no'] = S[key + 'no'] || (await api.get(OR, S[key], ['Number'])).Number; return S[key]; };
const confirmO = async (c, key) => { if ((await api.get(OR, S[key], ['Status'])).Status === 'Quotation') { await ems.open(OR, S[key]); await press(c, 'Confirm'); } await c.until(OR, S[key], {'Status': /Sales Order|Cancelled/}, 90); };
await T.step(1, async c => {
  S.names = S.names || {reserve: T.name('Reserve'), packing: T.name('Packing table'), counter: T.name('Counter'), lamp: T.name('lamp'), via: T.name('Via the counter'), r1: T.name('R1'), r2: T.name('R2'), r3: T.name('R3'), van: T.name('Van charge'), mvan: T.name('Van'), mpost: T.name('Post'), fromRes: T.name('From the reserve'), r4: T.name('R4'), bulb: T.name('bulb'), lantern: T.name('lantern'), resg: T.name('Reserve goods')}; const N = S.names;
  for (const k of ['reserve', 'packing', 'counter']) await mk(c, k, LOC, {'Location Name': N[k], 'Parent Location': st(), 'Location Type': 'Internal'});
  await product(c, 'lamp', {'Cost': 10, 'Sales Price': 50, 'Weight': 2});
  await counted(c, 'qR', {'Product': N.lamp, 'Location': loc('reserve')}, 30); await counted(c, 'qB', {'Product': N.lamp, 'Location': shelf('shelfB')}, 10);
  await mk(c, 'via', RT, {'Route': N.via, 'Sales Order Lines': 'on'});
  const rule = (k, v) => mk(c, k, RU, {'Rule Name': N[k], 'Route': N.via, 'Action': 'Pull From', 'Operation Type': v['Operation Type'], ...v});
  await rule('r1', {'Source Location': loc('reserve'), 'Destination Location': loc('packing'), 'Operation Type': `${B.main}: Internal Transfers`, 'Supply Method': 'Take From Stock', 'Lead Time (Days)': 1, 'Propagate Carrier': 'on', 'Cancel Next Move': 'on'});
  await rule('r2', {'Source Location': loc('packing'), 'Destination Location': loc('counter'), 'Operation Type': `${B.main}: Internal Transfers`, 'Supply Method': 'Trigger Another Rule', 'Lead Time (Days)': 1, 'Cancel Next Move': 'on'});
  await rule('r3', {'Source Location': loc('counter'), 'Destination Location': 'Partners/Customers', 'Operation Type': `${B.main}: Delivery Orders`, 'Supply Method': 'Trigger Another Rule', 'Lead Time (Days)': 2});
  const rs = await poll(() => api.related(RT, S.via, 'Rules', []), l => l && l.length === 3, 40); c.eq('rules on the route', (rs || []).length, 3);
  await c.until('Products', S.lamp, {'On Hand': 40}, 90);
}, {limit: 1200});
await T.step(2, async c => {
  const N = S.names; await product(c, 'van', {'Product Type': 'Service', 'Sales Price': 20});
  await mk(c, 'mvan', 'Delivery Methods', {'Delivery Method': N.mvan, 'Provider': 'Fixed Price', 'Delivery Product': N.van, 'Fixed Price': 20, 'Description': 'our own van'}, 'All');
  await mk(c, 'mpost', 'Delivery Methods', {'Delivery Method': N.mpost, 'Provider': 'Fixed Price', 'Delivery Product': N.van, 'Fixed Price': 5, 'Max Weight': 1}, 'All');
  await sq(c, 'O1', [[N.lamp, 6, N.via]], {'Delivery Date': T.day(10) + ' 09:00'});
  if (!S.shipped) { await sleep(5000); const t = since(); await ems.open(OR, S.O1); const p = await push('Add Shipping', {fill: {'Shipping Method': N.mpost}}); let txt = JSON.stringify([p.errors, p.messages]); if (!/kg/i.test(txt)) txt += await said(SHIP, t, S.O1no, /kg/i, 60); c.ok('Post refused with its reason', /1(\.0+)? ?kg.*12(\.0+)? ?kg|12(\.0+)? ?kg.*1(\.0+)? ?kg/i.test(txt), txt.slice(-240)); await sleep(6000); c.eq('no line added', (await api.related(OR, S.O1, 'Order Lines', ['Product'])).length, 1);
    await ems.open(OR, S.O1); await press(c, 'Add Shipping', {fill: {'Shipping Method': N.mvan}}); S.shipped = 1; }
  await c.lines(OR, S.O1, 'Order Lines', [{'Product': N.lamp, 'Quantity': 6}, {'Product': N.van, 'Unit Price': 20}], {secs: 90});
}, {limit: 1200});
await T.step(3, async c => {
  const N = S.names; T.need('shipped'); await sleep(4000); await confirmO(c, 'O1');
  // since 28 Dec all transfers of a chain are made when the order is confirmed (INVENTORY-2026-12-16.md, part 3A), as in Odoo
  const l = await xfWait(S.O1no, l => l && l.length >= 3); c.saw(lean(l)); const d = leg(l, loc('counter'), 'Partners/Customers'), m = leg(l, loc('packing'), loc('counter')), p = leg(l, loc('reserve'), loc('packing')); c.ok('the whole chain at once: Reserve to Packing table, to Counter, to the customer', d && m && p && l.length === 3, lean(l));
  S.d1 = d.id; S.m1 = m.id; S.p1 = p.id; await c.until(TR, S.p1, {'Status': 'Ready', 'Carrier': N.mvan}, 300); for (const x of [S.m1, S.d1]) await c.until(TR, x, {'Status': 'Waiting Another Operation'}, 300);
  const day = async id => String((await api.get(TR, id, ['Scheduled Date']))['Scheduled Date']).slice(0, 10); c.eq('delivery planned', await day(S.d1), T.day(8)); c.eq('transfer to Counter planned', await day(S.m1), T.day(7)); c.eq('first transfer planned', await day(S.p1), T.day(6));
  for (const x of [S.m1, S.d1]) c.eq('reserved on what waits', (await reserved(x, N.lamp)).reduce((a, x) => a + num(x.Quantity), 0), 0); await stockIs(c, N.lamp, {[loc('reserve')]: [30, 6, 24], [shelf('shelfB')]: [10, 0, 10]});
}, {limit: 1200});
await T.step(4, async c => {
  const N = S.names; T.need('p1'); if ((await status(S.p1)) !== 'Done') { await ems.open(TR, S.p1); c.saved('Priority', await ems.edit(TR, S.p1, {'Priority': 'Urgent'})); await c.until(TR, S.p1, {'Priority': 'Urgent'}, 90); await done(c, S.p1); }
  if ((await status(S.m1)) !== 'Done') { await c.until(TR, S.m1, {'Status': 'Ready'}, 300); await linesAre(c, S.m1, N.lamp, {[loc('packing')]: 6}); await c.rec(TR, S.m1, {'Priority': 'Normal'});      // Urgent was typed on the first transfer only; the next one stood there already (Odoo: the priority belongs to one transfer)
    c.eq('transfers of O1', (await xf(S.O1no)).length, 3); await done(c, S.m1); }
  await c.until(TR, S.d1, {'Status': 'Ready'}, 300); await reservedIs(c, S.d1, N.lamp, 6); await linesAre(c, S.d1, N.lamp, {[loc('counter')]: 6});
}, {limit: 1200});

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
const editLine = async (c, table, child, word, values) => { await openLine(table, child, word);
  // a line that the app has just made gets its Date a moment later (on a busy day more than a minute), and without it the form cannot be saved: open it again when it is there
  if (child === 'Stock Move Lines') for (const t0 = Date.now(); Date.now() - t0 < 180000 && (await ems.value('Date', {ws: child}).catch(() => '-')) === ''; ) { await shutLine(); await sleep(6000); await ems.reload(); await openLine(table, child, word); if ((await ems.value('Date', {ws: child}).catch(() => '-')) !== '') c.saw(`the line got its Date only after ${Math.round((Date.now() - t0) / 1000)} s`); }
  await fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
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
const stockIs = async (c, name, want, secs = 180) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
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
const said = async (wf, from, title, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* (?:[rx][\d.]+[a-z]? )?/, '');      // without the mark of a repeat
const status = async id => (await api.get(TR, id, ['Status'])).Status;
const ref = async id => (await api.get(TR, id, ['Reference'])).Reference;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 180) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = [], secs = 180) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)), undefined, secs)) || [])[0]?._rowid;
const opOf = async (id, name) => (await api.related(TR, id, OPS, ['Product'])).find(x => x.Product === name) || {};
const reservedIs = async (c, id, name, want, secs = 180) => { let q; for (const t0 = Date.now(); ; await sleep(1500)) { q = (await reserved(id, name)).reduce((a, l) => a + num(l.Quantity), 0); if (q === want || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${short(name)} in all`, q, want); return q; };
// the steps of a transfer, each only when it is still to do
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 300); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 300); };
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open(TR, id); await press(c, 'Cancel Transfer'); await c.until(TR, id, {'Status': 'Cancelled'}, 300); };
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
const lotStockIs = async (c, key, want, secs = 180) => { let s; const w = leanest(Object.fromEntries(Object.entries(want).map(([k, v]) => [/ @ /.test(k) ? k : `${k} @ ${st()}`, Array.isArray(v) ? v : [v, 0, v]]))); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotStock(key)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${key} by lot [on hand, reserved, free]`, s, w); };
// what the lines of a transfer hold of a product: {lot: quantity}; lines of 0 do not count
const lotLines = async (id, name) => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Lot/Serial Number'])) if (l.Product === name && num(l.Quantity)) { const k = short(l['Lot/Serial Number'] || '-'); o[k] = (o[k] || 0) + num(l.Quantity); } return o; };
const lotLinesAre = async (c, id, name, want, secs = 180) => { let s; const w = leanest(want); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotLines(id, name)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`lines of ${short(name)} by lot`, s, w); };
const hand = async (c, key, q, value) => { await c.until(VAR, T.need(key + 'V'), {'On Hand': q}, 90); await c.until('Products', T.need(key), value === undefined ? {'On Hand': q} : {'On Hand': q, 'Total Value': value}, 90); };
// the lot of a product: its record id
const lotId = async (name, key) => (await api.find(LOT, '', ['Lot/Serial Number'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})).find(x => x['Lot/Serial Number'] === name)?._rowid;
// a button in the window of an operation, opened from the transfer
const onOperation = async (id, name, work) => { await ems.open(TR, id); await openLine(OPS, MOVE, name); const keep = ems.cur; ems.cur = L.wsMeta(MOVE); try { return await work(); } finally { ems.cur = keep; } };
// Validate that must be refused: the reason stands on the transfer
const refusedValidate = async (c, id, label, rx, stays = 'Ready') => { const from = since(); await ems.open(TR, id); await press(c, 'Validate'); let e = ''; for (const t0 = Date.now(); Date.now() - t0 < 240000; await sleep(1500)) { e = await errOf(id); if (rx.test(e)) break; } if (!rx.test(e)) { const s = await said(VALIDATE, from, '', rx, 20); if (rx.test(s)) e = s; } c.eq(label, e, rx); await sleep(2000); c.eq('status afterwards', await status(id), stays); return e; };
const addDays = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
// a new record on its form, as ems.create, but patient while the page is still being drawn
const create = async (ws, v, view) => { await fresh(ws, view); await fill(v); return ems.submit(); };
const PO = 'Purchase Orders', OR = 'Orders', RR = 'Reordering Rules', MO = 'Manufacturing Orders', BOM = 'Bills of Materials', MTO = 'Replenish on Order (MTO)', LESS = '6b2cc694ffa867db9105f652';
// [on hand, reserved, free] of a product in the stock of the warehouse
const allIs = async (c, key, want, secs = 180) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { const s = Object.values(await stock(S.names[key])); v = [0, 1, 2].map(i => s.reduce((a, x) => a + x[i], 0)); if (String(v) === String(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`${key} [on hand, reserved, free]`, v.join(' '), want.join(' ')); };
const counted = async (c, key, v, q) => { if (!S[key]) { const r = await create(SQ, {...v, 'Counted': q}, 'Stock'); c.saved(`stock line of ${short(v.Product)}`, r); S[key] = r.rowId; } if (!S[key + '_done']) { await sleep(3000); await ems.open(SQ, T.need(key)); await press(c, 'Apply'); await c.until(SQ, S[key], {'On Hand': q}, 90); S[key + '_done'] = 1; } };
// a sales order of one product from the main warehouse, confirmed; its number and its delivery are kept
const order = async (c, key, product, q, more = {}, ships = true) => {
  if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); await ems.addRow('Order Lines', {'Product': product, 'Quantity': q}); await fill({'Warehouse': B.main, 'Customer Reference': T.name(key), ...more}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  if (!S[key + 'no']) { await c.until(OR, T.need(key), {'Warehouse': B.main, 'Untaxed Amount': x => num(x) > 0}, 90); await sleep(2000); S[key + 'no'] = (await api.get(OR, S[key], ['Number'])).Number; }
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
const LOC = 'Locations', RU = 'Stock Rules', RT = 'Routes', SHIP = '6b252af3becccd95cfa9dfd4';
const loc = k => `${st()}/${S.names[k]}`;
const mk = async (c, key, ws, v, view) => { if (!S[key]) { const r = await create(ws, v, view || ws); c.saved(key, r); S[key] = r.rowId; } return S[key]; };
const xf = async no => (await api.find(TR, no, ['Reference', 'Status', 'Source Location', 'Destination Location', 'Scheduled Date', 'Source Document', 'Priority', 'Carrier', 'Operation Type'])).filter(x => String(x['Source Document']).includes(no)).map(x => ({...x, id: x._rowid || x.rowid || x.rowId}));
const xfWait = async (no, good, secs = 120) => { const l = await poll(() => xf(no), good, secs); return l || []; };
const leg = (l, from, to) => l.find(x => x['Source Location'] === from && (!to || x['Destination Location'] === to));
const lean = l => JSON.stringify(l.map(x => [x.Reference, x.Status, x['Source Location'].split('/').pop().slice(-14), x['Destination Location'].split('/').pop().slice(-14)]));
const sq = async (c, key, lines, more = {}) => { // sales order with lines [product, qty, route?], confirmed
  if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); for (const [p, q, rt] of lines) await ems.addRow('Order Lines', {'Product': p, 'Quantity': q, ...(rt ? {'Route': rt} : {})}); await fill({'Warehouse': B.main, 'Customer Reference': T.name(key), ...more}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  await c.until(OR, S[key], {'Warehouse': B.main, 'Untaxed Amount': x => num(x) > 0}, 90); await sleep(1500); S[key + 'no'] = S[key + 'no'] || (await api.get(OR, S[key], ['Number'])).Number; return S[key]; };
const confirmO = async (c, key) => { if ((await api.get(OR, S[key], ['Status'])).Status === 'Quotation') { await ems.open(OR, S[key]); await press(c, 'Confirm'); } await c.until(OR, S[key], {'Status': /Sales Order|Cancelled/}, 90); };
const open_ = l => l.filter(x => !/Done|Cancelled/.test(x.Status));
await T.step(5, async c => {
  const N = S.names; T.need('m1'); if (!S.to8) { await reline(c, 'O1', 8); S.to8 = 1; }
  const l = await xfWait(S.O1no, l => l && open_(l).some(x => x['Source Location'] === loc('reserve'))); c.saw(`after 8: ${lean(open_(l))}`); c.ok('2 more are fetched from Reserve', open_(l).some(x => x['Source Location'] === loc('reserve')), lean(open_(l)));
  await demandIs(c, S.d1, N.lamp, 8);
  // both transfers of the second chain stand there at once; the one that is Ready is next, the other one waits for it
  const rest = async () => open_(await xf(S.O1no)).filter(x => x.id !== S.d1);
  for (let i = 0; i < 4; i++) { const o = (await rest()).length ? await rest() : await poll(rest, v => v && v.length, 20); if (!o || !o.length) break; const r = await poll(async () => (await rest()).find(x => x.Status === 'Ready'), undefined, 300); c.ok('one of the open transfers is Ready', !!r, lean(o)); if (!r) break; c.eq(`demand of ${r.Reference}`, await demand(r.id, N.lamp), 2); await sleep(3000); await done(c, r.id); }
  await c.until(TR, S.d1, {'Status': 'Ready'}, 300); await reservedIs(c, S.d1, N.lamp, 8); await done(c, S.d1);
  await c.lines(OR, S.O1, 'Order Lines', [{'Product': N.lamp, 'Quantity Delivered': 8}], {secs: 90, exact: false}); await c.until(OR, S.O1, {'Delivery Status': 'Fully Delivered'}, 90); await stockIs(c, N.lamp, {[loc('reserve')]: [22, 0, 22], [shelf('shelfB')]: [10, 0, 10]});
}, {limit: 1200});
await T.step(6, async c => {
  const N = S.names; await sq(c, 'O2', [[N.lamp, 5, N.via]]); await confirmO(c, 'O2'); const l = await xfWait(S.O2no, l => l && l.length >= 3); c.saw(lean(l)); const d = leg(l, loc('counter')), m = leg(l, loc('packing')), p = leg(l, loc('reserve')); c.ok('the chain from Reserve over Packing table and Counter to the customer', d && m && p && l.length === 3, lean(l));
  await cancelOrder(c, 'O2'); await c.until(TR, d.id, {'Status': 'Cancelled'}, 300); await c.until(TR, m.id, {'Status': 'Cancelled'}, 300); await c.until(TR, p.id, {'Status': 'Cancelled'}, 300); await stockIs(c, N.lamp, {[loc('reserve')]: [22, 0, 22], [shelf('shelfB')]: [10, 0, 10]});
}, {limit: 1200});
await T.step(7, async c => {
  const N = S.names; await sq(c, 'O3', [[N.lamp, 4, N.via]]); await confirmO(c, 'O3'); let l = await xfWait(S.O3no, l => l && l.length >= 3); const d3 = leg(l, loc('counter')), m3 = leg(l, loc('packing')), p3 = leg(l, loc('reserve')); c.ok('O3 has the whole chain', d3 && m3 && p3 && l.length === 3, lean(l));
  await cancel(c, p3.id); await c.until(TR, m3.id, {'Status': 'Cancelled'}, 300); await c.until(TR, d3.id, {'Status': 'Cancelled'}, 300);      // R1 and R2 both cancel the next move
  if (!S.unticked) { c.saved('Cancel Next Move off', await ems.edit(RU, S.r1, {'Cancel Next Move': 'off'})); await c.until(RU, S.r1, {'Cancel Next Move': 'off'}, 90); S.unticked = 1; }
  await c.rec(RU, S.r1, {'Source Location': loc('reserve'), 'Destination Location': loc('packing')}); await c.rec(RU, S.r2, {'Cancel Next Move': 'on'});
  await sq(c, 'O4', [[N.lamp, 4, N.via]]); await confirmO(c, 'O4'); l = await xfWait(S.O4no, l => l && l.length >= 3); const d4 = leg(l, loc('counter')), m4 = leg(l, loc('packing')), p4 = leg(l, loc('reserve')); c.ok('O4 has the whole chain', d4 && m4 && p4 && l.length === 3, lean(l)); S.d4 = d4.id; S.m4 = m4.id;
  // R1 does not cancel the next move any more: the transfer to Counter stays and takes its goods from the stock at the packing table (Odoo: stock_move.py _action_cancel), the delivery goes on waiting for it
  await cancel(c, p4.id); await sleep(12000); if (!S.moved) { await c.until(TR, m4.id, {'Status': 'Waiting'}, 300); await c.rec(TR, d4.id, {'Status': 'Waiting Another Operation'}); }
  if (!S.moved) { await ems.open(SQ, S.qB); await ems.press('Relocate', {confirm: false}); let hasQty = true; try { await ems.item('Quantity'); } catch (e) { hasQty = false; } c.saw(`Relocate window has a quantity field: ${hasQty}`); await ems.page.keyboard.press('Escape'); await sleep(1000);
    // Relocate moves a whole stock line (Odoo stock.quant.relocate too); 4 of the 10 go by an internal transfer
    await fresh(TR, 'All Transfers'); await fill({'Operation Type': `${B.main}: Internal Transfers`, 'Source Location': shelf('shelfB'), 'Destination Location': loc('packing')}); await ems.idle(500, 4000); await newLine(OPS, MOVE, async () => { await fill({'Product': N.lamp, 'Demand': 4}); return ems.submit(); }); const r = await ems.submit(); c.saved('4 to Packing table', r); S.moved = r.rowId; }
  await toDo(c, S.moved, /Ready|Done/); await done(c, S.moved); if ((await status(m4.id)) === 'Waiting') { await sleep(5000); await ems.open(TR, m4.id); await press(c, 'Check Availability'); } await c.until(TR, m4.id, {'Status': /Ready|Done/}, 300);
  if ((await status(m4.id)) !== 'Done') { await linesAre(c, m4.id, N.lamp, {[loc('packing')]: 4}); await done(c, m4.id); } await c.until(TR, d4.id, {'Status': 'Ready'}, 300); await linesAre(c, d4.id, N.lamp, {[loc('counter')]: 4});
  await cancelOrder(c, 'O3'); await cancelOrder(c, 'O4'); await c.until(TR, d4.id, {'Status': 'Cancelled'}, 300);
}, {limit: 1200});
await T.step(8, async c => {
  const N = S.names; await mk(c, 'fromRes', RT, {'Route': N.fromRes, 'Products': 'on', 'Product Categories': 'on'});
  await mk(c, 'r4', RU, {'Rule Name': N.r4, 'Route': N.fromRes, 'Action': 'Pull From', 'Operation Type': `${B.main}: Delivery Orders`, 'Source Location': loc('reserve'), 'Destination Location': 'Partners/Customers', 'Supply Method': 'Take From Stock'});
  await mk(c, 'resg', 'Product Categories', {'Name': N.resg, 'Routes': N.fromRes}, 'Categories');
  await product(c, 'bulb', {'Cost': 1, 'Routes': N.fromRes}); await product(c, 'lantern', {'Cost': 1, 'Category': N.resg});
  await counted(c, 'qU', {'Product': N.bulb, 'Location': loc('reserve')}, 30); await counted(c, 'qL', {'Product': N.lantern, 'Location': loc('reserve')}, 30);
  await sq(c, 'O5', [[N.bulb, 3], [N.lantern, 2]]); await confirmO(c, 'O5'); const l = await xfWait(S.O5no, l => l && l.length >= 1); await sleep(6000); const now_ = await xf(S.O5no); c.eq('source of the transfers', now_.map(x => x['Source Location']).join(' | '), loc('reserve')); S.d5 = now_[0].id;
  await c.until(TR, S.d5, {'Status': 'Ready'}, 300);
  if (!S.to5) { await ems.open(OR, S.O5); const n = (await ems.rows('Order Lines')).findIndex(r => r.Product === N.bulb) + 1; await ems.editRow('Order Lines', n, {'Quantity': 5}); c.saved('5 bulbs', await ems.save()); S.to5 = 1; }
  await demandIs(c, S.d5, N.bulb, 5); await reservedIs(c, S.d5, N.bulb, 5, 150); await linesAre(c, S.d5, N.bulb, {[loc('reserve')]: 5});
}, {limit: 1200});
await T.step(9, async c => {
  const N = S.names; T.need('d5'); await sq(c, 'O6', [[N.bulb, 1, N.via]]); await confirmO(c, 'O6'); const l = await xfWait(S.O6no, l => l && l.length >= 3, 270); c.ok('the chain of the route on the line: Reserve, Packing table, Counter, customer', l.length === 3 && leg(l, loc('reserve'), loc('packing')) && leg(l, loc('packing'), loc('counter')) && leg(l, loc('counter')), lean(l));
  await cancelOrder(c, 'O6'); const m = await xfWait(S.O6no, l => l && l.length && l.every(x => x.Status === 'Cancelled'), 90); c.ok('all three Cancelled', m.length === 3 && m.every(x => x.Status === 'Cancelled'), lean(m));
}, {limit: 1200});
await T.step(10, async c => {
  const N = S.names; T.need('r4');
  const act = async (ws, id, name, want) => { if ((await api.get(ws, id, ['Active'])).Active !== want) { await ems.open(ws, id, want === 'on' ? 'Archived' : undefined); await press(c, name); } await c.until(ws, id, {'Active': want}, 90); };
  const src = async key => { await sq(c, key, [[N.bulb, 1]]); await confirmO(c, key); await xfWait(S[key + 'no'], l => l && l.length); await sleep(5000); return (await xf(S[key + 'no'])).map(x => x['Source Location']).join(' | '); };
  if (!S.seen10a) { await act(RT, S.fromRes, 'Archive', 'off'); await c.until(RU, S.r4, {'Active': 'off'}, 90); c.eq('O7 leaves from', await src('O7'), st()); S.seen10a = 1; }
  if (!S.seen10b) { await act(RT, S.fromRes, 'Unarchive', 'on'); await c.until(RU, S.r4, {'Active': 'on'}, 90); await act(RU, S.r4, 'Archive', 'off'); c.eq('O8 leaves from', await src('O8'), st()); S.seen10b = 1; }
  await act(RU, S.r4, 'Unarchive', 'on'); await cancelOrder(c, 'O7'); await cancelOrder(c, 'O8');
}, {limit: 1200});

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
const editLine = async (c, table, child, word, values) => { await openLine(table, child, word);
  // a line that the app has just made gets its Date a moment later (on a busy day more than a minute), and without it the form cannot be saved: open it again when it is there
  if (child === 'Stock Move Lines') for (const t0 = Date.now(); Date.now() - t0 < 180000 && (await ems.value('Date', {ws: child}).catch(() => '-')) === ''; ) { await shutLine(); await sleep(6000); await ems.reload(); await openLine(table, child, word); if ((await ems.value('Date', {ws: child}).catch(() => '-')) !== '') c.saw(`the line got its Date only after ${Math.round((Date.now() - t0) / 1000)} s`); }
  await fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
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
const stockIs = async (c, name, want, secs = 180) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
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
const said = async (wf, from, title, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* (?:[rx][\d.]+[a-z]? )?/, '');      // without the mark of a repeat
const status = async id => (await api.get(TR, id, ['Status'])).Status;
const ref = async id => (await api.get(TR, id, ['Reference'])).Reference;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 180) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = [], secs = 180) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)), undefined, secs)) || [])[0]?._rowid;
const opOf = async (id, name) => (await api.related(TR, id, OPS, ['Product'])).find(x => x.Product === name) || {};
const reservedIs = async (c, id, name, want, secs = 180) => { let q; for (const t0 = Date.now(); ; await sleep(1500)) { q = (await reserved(id, name)).reduce((a, l) => a + num(l.Quantity), 0); if (q === want || Date.now() - t0 > secs * 1000) break; } c.eq(`reserved of ${short(name)} in all`, q, want); return q; };
// the steps of a transfer, each only when it is still to do
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 300); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 300); };
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open(TR, id); await press(c, 'Cancel Transfer'); await c.until(TR, id, {'Status': 'Cancelled'}, 300); };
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
const lotStockIs = async (c, key, want, secs = 180) => { let s; const w = leanest(Object.fromEntries(Object.entries(want).map(([k, v]) => [/ @ /.test(k) ? k : `${k} @ ${st()}`, Array.isArray(v) ? v : [v, 0, v]]))); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotStock(key)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${key} by lot [on hand, reserved, free]`, s, w); };
// what the lines of a transfer hold of a product: {lot: quantity}; lines of 0 do not count
const lotLines = async (id, name) => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Lot/Serial Number'])) if (l.Product === name && num(l.Quantity)) { const k = short(l['Lot/Serial Number'] || '-'); o[k] = (o[k] || 0) + num(l.Quantity); } return o; };
const lotLinesAre = async (c, id, name, want, secs = 180) => { let s; const w = leanest(want); for (const t0 = Date.now(); ; await sleep(1500)) { s = leanest(await lotLines(id, name)); if (s === w || Date.now() - t0 > secs * 1000) break; } c.eq(`lines of ${short(name)} by lot`, s, w); };
const hand = async (c, key, q, value) => { await c.until(VAR, T.need(key + 'V'), {'On Hand': q}, 90); await c.until('Products', T.need(key), value === undefined ? {'On Hand': q} : {'On Hand': q, 'Total Value': value}, 90); };
// the lot of a product: its record id
const lotId = async (name, key) => (await api.find(LOT, '', ['Lot/Serial Number'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})).find(x => x['Lot/Serial Number'] === name)?._rowid;
// a button in the window of an operation, opened from the transfer
const onOperation = async (id, name, work) => { await ems.open(TR, id); await openLine(OPS, MOVE, name); const keep = ems.cur; ems.cur = L.wsMeta(MOVE); try { return await work(); } finally { ems.cur = keep; } };
// Validate that must be refused: the reason stands on the transfer
const refusedValidate = async (c, id, label, rx, stays = 'Ready') => { const from = since(); await ems.open(TR, id); await press(c, 'Validate'); let e = ''; for (const t0 = Date.now(); Date.now() - t0 < 240000; await sleep(1500)) { e = await errOf(id); if (rx.test(e)) break; } if (!rx.test(e)) { const s = await said(VALIDATE, from, '', rx, 20); if (rx.test(s)) e = s; } c.eq(label, e, rx); await sleep(2000); c.eq('status afterwards', await status(id), stays); return e; };
const addDays = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
// a new record on its form, as ems.create, but patient while the page is still being drawn
const create = async (ws, v, view) => { await fresh(ws, view); await fill(v); return ems.submit(); };
const PO = 'Purchase Orders', OR = 'Orders', RR = 'Reordering Rules', MO = 'Manufacturing Orders', BOM = 'Bills of Materials', MTO = 'Replenish on Order (MTO)', LESS = '6b2cc694ffa867db9105f652';
// [on hand, reserved, free] of a product in the stock of the warehouse
const allIs = async (c, key, want, secs = 180) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { const s = Object.values(await stock(S.names[key])); v = [0, 1, 2].map(i => s.reduce((a, x) => a + x[i], 0)); if (String(v) === String(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`${key} [on hand, reserved, free]`, v.join(' '), want.join(' ')); };
const counted = async (c, key, v, q) => { if (!S[key]) { const r = await create(SQ, {...v, 'Counted': q}, 'Stock'); c.saved(`stock line of ${short(v.Product)}`, r); S[key] = r.rowId; } if (!S[key + '_done']) { await sleep(3000); await ems.open(SQ, T.need(key)); await press(c, 'Apply'); await c.until(SQ, S[key], {'On Hand': q}, 90); S[key + '_done'] = 1; } };
// a sales order of one product from the main warehouse, confirmed; its number and its delivery are kept
const order = async (c, key, product, q, more = {}, ships = true) => {
  if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); await ems.addRow('Order Lines', {'Product': product, 'Quantity': q}); await fill({'Warehouse': B.main, 'Customer Reference': T.name(key), ...more}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  if (!S[key + 'no']) { await c.until(OR, T.need(key), {'Warehouse': B.main, 'Untaxed Amount': x => num(x) > 0}, 90); await sleep(2000); S[key + 'no'] = (await api.get(OR, S[key], ['Number'])).Number; }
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
const LOC = 'Locations', RU = 'Stock Rules', RT = 'Routes', SHIP = '6b252af3becccd95cfa9dfd4';
const loc = k => `${st()}/${S.names[k]}`;
const mk = async (c, key, ws, v, view) => { if (!S[key]) { const r = await create(ws, v, view || ws); c.saved(key, r); S[key] = r.rowId; } return S[key]; };
const xf = async no => (await api.find(TR, no, ['Reference', 'Status', 'Source Location', 'Destination Location', 'Scheduled Date', 'Source Document', 'Priority', 'Carrier', 'Operation Type'])).filter(x => String(x['Source Document']).includes(no)).map(x => ({...x, id: x._rowid || x.rowid || x.rowId}));
const xfWait = async (no, good, secs = 120) => { const l = await poll(() => xf(no), good, secs); return l || []; };
const leg = (l, from, to) => l.find(x => x['Source Location'] === from && (!to || x['Destination Location'] === to));
const lean = l => JSON.stringify(l.map(x => [x.Reference, x.Status, x['Source Location'].split('/').pop().slice(-14), x['Destination Location'].split('/').pop().slice(-14)]));
const sq = async (c, key, lines, more = {}) => { // sales order with lines [product, qty, route?], confirmed
  if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); for (const [p, q, rt] of lines) await ems.addRow('Order Lines', {'Product': p, 'Quantity': q, ...(rt ? {'Route': rt} : {})}); await fill({'Warehouse': B.main, 'Customer Reference': T.name(key), ...more}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
  await c.until(OR, S[key], {'Warehouse': B.main, 'Untaxed Amount': x => num(x) > 0}, 90); await sleep(1500); S[key + 'no'] = S[key + 'no'] || (await api.get(OR, S[key], ['Number'])).Number; return S[key]; };
const confirmO = async (c, key) => { if ((await api.get(OR, S[key], ['Status'])).Status === 'Quotation') { await ems.open(OR, S[key]); await press(c, 'Confirm'); } await c.until(OR, S[key], {'Status': /Sales Order|Cancelled/}, 90); };
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(4000); await n.screenshot({path: `${ems.dir}/${T.id}-print.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await (await w).saveAs(f);
    return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
await T.step(11, async c => {
  const N = S.names; await ems.open(OR, T.need('O1')); const t = await printed('Quotation / Order'); c.saw(t.slice(0, 700));
  c.ok('8 lamps', new RegExp(N.lamp + '.{0,80}\\b8\\.00').test(t), t.slice(0, 500)); c.ok('the line Van charge 20.00', new RegExp(N.van + '.{0,120}20\\.00').test(t), t.slice(0, 700)); c.ok('Shipping Description with our own van', /Shipping Description.{0,60}our own van/i.test(t), t.slice(-500));
}, {limit: 1200});
await T.step(12, async c => {
  const N = S.names; if ((await status(T.need('d5'))) !== 'Done') { await ems.open(TR, S.d5); await press(c, 'Validate'); } await c.until(TR, S.d5, {'Status': 'Done'}, 240); await stockIs(c, N.bulb, {[loc('reserve')]: [25, 0, 25]}); await stockIs(c, N.lantern, {[loc('reserve')]: [28, 0, 28]});
  for (const id of [S.via, S.fromRes]) { if ((await api.get(RT, id, ['Active'])).Active === 'on') { await ems.open(RT, id); await press(c, 'Archive'); } await c.until(RT, id, {'Active': 'off'}, 90); }
  for (const k of ['r1', 'r2', 'r3', 'r4']) await c.until(RU, S[k], {'Active': 'off'}, 90);
  const open2 = []; for (const k of Object.keys(S).filter(k => /^O\d+no$/.test(k))) open2.push(...(await xf(S[k])).filter(x => !/Done|Cancelled/.test(x.Status))); c.eq('own transfers still open', lean(open2), '[]');
}, {limit: 1200});
