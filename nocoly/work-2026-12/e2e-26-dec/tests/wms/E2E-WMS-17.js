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
await T.step(1, async c => {
  S.names = S.names || {vendor: T.name('Order vendor'), engine: T.name('engine'), rare: T.name('rare part'), odd: T.name('odd part'), pump: T.name('pump'), table: T.name('work table'), leg: T.name('leg')}; const N = S.names;
  if (!S.vendor) { const r = await create('Contacts', {'Name': N.vendor, 'Country': 'Malaysia'}, 'Vendors'); c.saved('vendor', r); S.vendor = r.rowId; } await product(c, 'engine', {'Purchase': 'on', 'Cost': 40, 'Sales Price': 70, 'Routes': MTO}); await c.rec('Products', S.engine, {'Routes': MTO}); await priced(c, 'engine', 40); await counted(c, 'qE', {'Product': N.engine, 'Location': st()}, 3);
  const d = await order(c, 'O1', N.engine, 8); if (!S.seen1) { await c.until(TR, T.need('O1d'), {'Status': /^Waiting/, 'Source Document': S.O1no, 'Source Location': st()}, 300); await demandIs(c, d, N.engine, 8); const p = await requestOf(c, 'O1'); await c.until(PO, p, {'Untaxed Amount': 320, 'Vendor': N.vendor, 'Deliver To': `${B.main}: Receipts`}, 90); await poLines(c, p, [{'Product': N.engine, 'Quantity': 8, 'Unit Price': 40}]); c.eq('reserved for it', await heldBy(d, 'engine'), 0); await allIs(c, 'engine', [3, 0, 3], 20); S.seen1 = 1; }
  c.has('Source of the request', (await api.get(PO, T.need('O1po'), ['Source'])).Source, S.O1no);
}, {limit: 1200});
await T.step(2, async c => {
  const N = S.names; T.need('O1po'); for (const [q, sum] of [[5, 200], [7, 280]]) if ((S.asked || 8) !== 7) { await reline(c, 'O1', q); await demandIs(c, S.O1d, N.engine, q); await poLines(c, S.O1po, [{'Product': N.engine, 'Quantity': q, 'Unit Price': 40}]); await c.until(PO, S.O1po, {'Untaxed Amount': sum}, 90); S.asked = q; await sleep(4000); }
  c.eq('requests for this order', (await requests(S.O1no)).length, 1); await c.rec(TR, S.O1d, {'Status': /Waiting|Done/});
}, {limit: 1200});
await T.step(3, async c => {
  const N = S.names; c.eq('the line stands at 7', T.need('asked'), 7); await buy(c, S.O1po); if (!S.hand) { await fresh(PO, 'Requests for Quotation'); await fill({'Vendor': N.vendor, 'Vendor Reference': T.name('typed by hand')}); await ems.idle(500, 5000); await ems.addRow('Order Lines', {'Product': N.engine, 'Quantity': 4}); await fill({'Deliver To': `${B.main}: Receipts`}); const r = await ems.submit(); c.saved('request typed by hand', r); S.hand = r.rowId; }
  await c.until(PO, T.need('hand'), {'Untaxed Amount': 160, 'Deliver To': `${B.main}: Receipts`}, 90); await buy(c, S.hand); S.handIn = S.handIn || await born(PO, S.hand, 'Receipts'); await c.until(TR, T.need('handIn'), {'Status': /Ready|Done/}, 300); await done(c, S.handIn);
  if (!S.O1in) { await allIs(c, 'engine', [7, 0, 7]); await sleep(8000); await c.rec(TR, S.O1d, {'Status': /^Waiting/}); c.eq('reserved for O1', await heldBy(S.O1d, 'engine'), 0); await allIs(c, 'engine', [7, 0, 7], 5); } const l = (await api.related(PO, S.hand, 'Order Lines', ['Product']))[0]; await c.rec('Purchase Order Lines', l._rowid, {'Reordering Rule': '', 'Unit Price': 40, 'Product': N.engine});
}, {limit: 1200});
await T.step(4, async c => {
  const N = S.names; T.need('handIn'); S.O1in = S.O1in || await born(PO, S.O1po, 'Receipts'); await done(c, T.need('O1in')); if ((await status(S.O1d)) !== 'Done') { await c.until(TR, S.O1d, {'Status': 'Ready'}, 300); c.eq('reserved for O1', await heldBy(S.O1d, 'engine'), 7); await allIs(c, 'engine', [14, 7, 7]); } await done(c, S.O1d); await delivered(c, 'O1', N.engine, 7); if (!S.O2) await allIs(c, 'engine', [7, 0, 7]); await c.until(OR, S.O1, {'Delivery Status': 'Fully Delivered'}, 90);
}, {limit: 1200});
await T.step(5, async c => {
  const N = S.names; await order(c, 'O2', N.engine, 4); const p = await requestOf(c, 'O2'), no = (await api.get(PO, p, ['Order Reference']))['Order Reference']; if (!S.less) { await poLines(c, p, [{'Product': N.engine, 'Quantity': 4, 'Unit Price': 40}]); await buy(c, p); await sleep(3000); const t = since(); await reline(c, 'O2', 1); await demandIs(c, T.need('O2d'), N.engine, 1); const s = await said(LESS, t, N.engine, new RegExp(no), 120); S.less = s || 'nothing'; }
  c.has('the notice names the product', S.less, N.engine); c.has('and the purchase order', S.less, no); c.ok('and both quantities', /\b4(\.0+)?\b/.test(S.less.split(' | ').pop().replace(no, '').replace(S.O2no, '')) && /\b1(\.0+)?\b/.test(S.less.split(' | ').pop().replace(no, '').replace(S.O2no, '')), S.less); await c.rec(PO, p, {'Status': /Purchase Order|Cancelled/}); await poLines(c, p, [{'Product': N.engine, 'Quantity': 4}]);
}, {limit: 1200});
await T.step(6, async c => {
  T.need('less'); await cancelOrder(c, 'O2'); await c.until(TR, S.O2d, {'Status': 'Cancelled'}, 300); const p = S.O2po; if ((await api.get(PO, p, ['Status'])).Status !== 'Cancelled') { await c.rec(PO, p, {'Status': 'Purchase Order'}); }
  const a = await poll(() => todos(PO, p), l => l && l.some(x => /still needed/i.test(`${x.Summary} ${x.Notes}`)), 90); const w = (a || []).map(x => `${x['Activity Types']}: ${x.Summary} ${x.Notes}`).join(' / '); c.ok('the to-do asks whether the purchase is still needed', w.includes(S.O2no) && /still needed/i.test(w) && /to-?do/i.test(w), w || 'no activity');
  await cancelRequest(c, p); const r = (await api.related(PO, p, 'Receipts', ['Reference']))[0]; await c.until(TR, r._rowid, {'Status': 'Cancelled'}, 300); if (!S.O3) await allIs(c, 'engine', [7, 0, 7], 30);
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
  if (!S[key]) { await fresh(OR, 'Quotations & Orders'); await fill({'Customer': B.customer}); await ems.idle(500, 5000); for (const [p, n] of Array.isArray(product) ? product : [[product, q]]) await ems.addRow('Order Lines', {'Product': p, 'Quantity': n}); await fill({'Warehouse': B.main, 'Customer Reference': T.name(key), ...more}); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key] = r.rowId; }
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
await T.step(7, async c => {
  const N = S.names; T.need('engineV'); await order(c, 'O3', N.engine, 2); const p = await requestOf(c, 'O3'); if ((await api.get(OR, S.O3, ['Status'])).Status !== 'Cancelled') { await cancelRequest(c, p); await c.until(TR, T.need('O3d'), {'Status': 'Ready'}, 300); c.eq('reserved for O3', await heldBy(S.O3d, 'engine'), 2); await allIs(c, 'engine', [7, 2, 5]); } await cancelOrder(c, 'O3'); await c.until(TR, S.O3d, {'Status': 'Cancelled'}, 300); await allIs(c, 'engine', [7, 0, 7]);
}, {limit: 1200});
await T.step(8, async c => {
  const N = S.names; // a new product can be purchased since 26 Dec (Purchase is ticked), so the order asks for its vendor price; [odd part] is not for purchase, so nothing says where it comes from
  await product(c, 'rare', {'Cost': 9, 'Sales Price': 20, 'Routes': MTO}); await product(c, 'odd', {'Cost': 9, 'Sales Price': 20, 'Routes': MTO, 'Purchase': 'off'}); const d = await order(c, 'O4', [[N.rare, 3], [N.odd, 2]]); if ((await api.get(OR, S.O4, ['Status'])).Status !== 'Cancelled') {
    const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), w = await poll(async () => (await api.get(OR, S.O4, ['Delivery Message']))['Delivery Message'], v => v && v.includes(N.rare) && v.includes(N.odd), 90) || '', of = n => w.slice(Math.max(0, w.indexOf(n)));
    c.has('Delivery Message names the product', w, N.rare); c.eq('and says what to add', of(N.rare), new RegExp(`^${esc(N.rare)} is replenished on order, but 3 Units could not be ordered: it has no vendor price\\. Add one under the Vendors of the product\\.`));
    c.has('it names the second product too', w, N.odd); c.eq('a vendor price or a bill of materials', of(N.odd), new RegExp(`^${esc(N.odd)} is replenished on order, but 2 Units could not be ordered: nothing says where it comes from\\. Add a vendor price to the product to buy it, or a bill of materials to make it\\.`)); await ems.open(OR, S.O4); c.eq('the message on the screen', await ems.value('Delivery Message'), w || 'a message'); await c.until(TR, d, {'Status': /^Waiting/}, 300); await sleep(8000); c.eq('requests that name this order', (await api.find(PO, S.O4no, ['Source'])).filter(x => String(x.Source).includes(S.O4no)).length, 0); }
  await cancelOrder(c, 'O4'); await c.until(TR, d, {'Status': 'Cancelled'}, 300);
}, {limit: 1200});
await T.step(9, async c => {
  const N = S.names; T.need('vendor'); await product(c, 'pump', {'Purchase': 'on', 'Cost': 90, 'Sales Price': 130, 'Routes': 'Dropship'}); await priced(c, 'pump', 90); await order(c, 'O5', N.pump, 2, {}, false); const p = await requestOf(c, 'O5'); await c.until(PO, p, {'Deliver To': /Dropship/, 'Untaxed Amount': 180}, 90); await poLines(c, p, [{'Product': N.pump, 'Quantity': 2, 'Unit Price': 90}]); await buy(c, p);
  S.ds = S.ds || await born(PO, p, 'Receipts', [], 120); await c.until(TR, T.need('ds'), {'Status': /Ready|Done/, 'Reference': /^DS\//, 'Source Location': /Vendors/, 'Destination Location': /Customers/}, 300); await allIs(c, 'pump', [0, 0, 0], 5); await done(c, S.ds); await delivered(c, 'O5', N.pump, 2); await allIs(c, 'pump', [0, 0, 0], 5); await c.rec(VAR, S.pumpV, {'On Hand': zero}); await c.until(OR, S.O5, {'Delivery Status': 'Fully Delivered'}, 90);
}, {limit: 1200});
await T.step(10, async c => {
  const N = S.names; await product(c, 'leg', {'Cost': 5}); 
  c.saw('the flow wanted the route Manufacture beside Replenish on Order. As in Odoo 19 (addons/mrp/data/mrp_data.xml: product_selectable False) a product does not offer Buy and Manufacture: the vendor price or the bill of materials decides');
  await product(c, 'table', {'Cost': 80, 'Sales Price': 200, 'Routes': MTO}); await c.rec('Products', S.table, {'Routes': MTO});
  if (!S.bill) { await fresh(BOM, 'Bills of Materials'); await fill({'Product': N.table, 'Reference': T.name('bill of the work table')}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); const r = await ems.submit(); c.saved('bill of materials', r); S.bill = r.rowId; } if (!S.billLine) { await ems.open(BOM, T.need('bill')); const r = await ems.addRow('Components', {'Component': N.leg, 'Quantity': 4}); c.saved('4 legs', r); S.billLine = r.rowId || true; } await c.lines(BOM, S.bill, 'Components', [{'Component': N.leg, 'Quantity': 4}], {secs: 90});
  const d = await order(c, 'O6', N.table, 1, {'Delivery Date': `${T.day(7)} 12:00`}); S.mo = S.mo || (await poll(async () => (await api.find(MO, S.O6no, ['Source', 'State'])).filter(x => String(x.Source).includes(S.O6no)), undefined, 120))?.[0]?._rowid; await c.until(MO, T.need('mo'), {'Product': N.table, 'Quantity To Produce': 1, 'State': /Confirmed|Draft|Cancelled/, 'Source': new RegExp(S.O6no)}, 90);
  const m = await api.get(MO, S.mo, ['Start', 'Source']), t = await api.get(TR, d, ['Scheduled Date', 'Status']), at = x => Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00'); c.saw(`Start ${m.Start}, delivery ${t['Scheduled Date']}`); c.eq('hours from the start of the order to the delivery', Math.round((at(t['Scheduled Date']) - at(m.Start)) / 36e3) / 100, 1); c.eq('day of the delivery', String(t['Scheduled Date']).slice(0, 10), S.O6day = S.O6day || T.day(7));
}, {limit: 1200});
await T.step(11, async c => {
  T.need('mo'); await cancelOrder(c, 'O6'); await c.until(TR, S.O6d, {'Status': 'Cancelled'}, 300); const no = (await api.get(MO, S.mo, ['Reference'])).Reference;
  const a = await poll(async () => (await todosOf(S.O6no)).filter(x => `${x.Summary} ${x.Notes}`.includes(no)), undefined, 90), w = (a || []).map(x => `${x['Activity Types']}: ${x.Summary} ${x.Notes}`).join(' / '); c.ok('a to-do asks whether the manufacturing order is still needed', w.includes(S.O6no) && /still needed/i.test(w) && /to-?do/i.test(w), w || 'no activity');
  // the purchase order lists its to-do under Activities; who opens the manufacturing order must see it there too
  await ems.open(MO, S.mo); await sleep(2000); const text = async () => (await page1.locator('body').innerText()).replace(/\s+/g, ' '); let t = await text(); if (/Activities/.test(t) && !/still needed/i.test(t)) { await page1.getByText('Activities', {exact: true}).last().click().catch(() => {}); await sleep(2500); t = await text(); } c.ok('the to-do stands on the manufacturing order', /still needed/i.test(t), /Activities/.test(t) ? 'Activities is on the page, without it' : 'the page has no Activities');
  if ((await api.get(MO, S.mo, ['State'])).State !== 'Cancelled') { c.eq('state after the sales order was cancelled', (await api.get(MO, S.mo, ['State'])).State, /Confirmed|Draft/); await press(c, 'Cancel'); } await c.until(MO, S.mo, {'State': 'Cancelled'}, 90);
  // the two to-dos have their answer: tick them off, so that they do not stay on the list of the buyer
  for (const k of ['O2no', 'O6no']) if (S[k]) for (const x of await api.find('Activities', S[k], ['Summary', 'Status'])) if (x.Status !== 'Done' && x.Summary.includes(S[k])) { await sleep(3000); await ems.open('Activities', x._rowid); await press(c, 'Mark Done'); await c.until('Activities', x._rowid, {'Status': 'Done'}, 90); }
  const open = []; for (const k of ['O1d', 'O2d', 'O3d', 'O4d', 'O6d', 'O1in', 'handIn', 'ds']) if (S[k] && /Ready|Waiting|Draft/.test(await status(S[k]))) open.push(k); for (const k of ['O1po', 'O2po', 'O3po', 'O5po', 'hand']) if (S[k] && /RFQ|To Approve/.test((await api.get(PO, S[k], ['Status'])).Status)) open.push(k); for (const x of await api.find(TR, S.O6no, ['Reference', 'Status'])) if (/Ready|Waiting|Draft/.test(x.Status)) open.push(x.Reference); c.eq('what is still open', open.join(', '), '');
}, {limit: 1200});
