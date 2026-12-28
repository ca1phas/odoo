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
const above = async name => { const bars = page1.locator('.customButtonsCon:visible'); await bars.first().waitFor({timeout: 15000}); let bar = bars.first(), top = 1e9; for (let i = 0; i < await bars.count(); i++) { const q = await bars.nth(i).boundingBox(); if (q && q.y < top) { top = q.y; bar = bars.nth(i); } } let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const tick = async ids => { for (const id of ids) { const h = page1.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await page1.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
const BT = 'Batch Transfers';
const bst = async id => (await api.get(BT, id, ['Status'])).Status;
const day = async (ws, id, f = 'Scheduled Date') => String((await api.get(ws, id, [f]))[f] || '');
const inBatch = async id => (await api.get(TR, id, ['Batch Transfer']))['Batch Transfer'] || '';
const opres = async (id, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1500)) { t = (await api.get(BT, id, ['Operation Result']))['Operation Result'] || ''; if (rx.test(t) || Date.now() - t0 > secs * 1000) return t; } };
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
const APP = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca3/', PG = {atdate: '6afc10386e43cc3f393393a0', forecast: '6afc10396e43cc3f393393a4', ops: '6ac3cdf32c3553b4049313f5', rep: '6ac3ce082c3553b4049313f7'};
const body = async () => (await page1.locator('body').innerText()).replace(/[ \t]+/g, ' ');
const flat = async () => (await body()).replace(/\s+/g, ' ');
const openPage = async k => { await ems.go(APP + PG[k], true); await sleep(8000); };
// a filter above the page: click it, type, take the option with exactly that text (or containing it)
const pick = async (label, value) => { await page1.evaluate(() => document.querySelectorAll('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0; })); await sleep(1000);
  const it = page1.locator('.conditionItem').filter({has: page1.getByText(label, {exact: true})}).first(); await it.waitFor({timeout: 60000}); await it.scrollIntoViewIfNeeded(); await sleep(500); const box = await it.getByText(label, {exact: true}).first().boundingBox();      // a filter box has its name beside it; the same word can be the header of a column
  await page1.mouse.click(box.x + box.width + 60, box.y + box.height / 2); await sleep(1200); await page1.keyboard.type(value, {delay: 20}); await sleep(3500);
  const o = page1.locator('.rc-trigger-popup:visible, .hap-select-dropdown:visible, .hap-popover:visible, .hap-dropdown:visible, .filterSelectDropdown:visible, .ant-select-dropdown:visible, .ant-dropdown:visible').getByText(value, {exact: false}).last(); await o.click({timeout: 15000}); await sleep(800); await page1.mouse.click(700, 12); await page1.keyboard.press('Escape'); await sleep(5000); };
// the rows of every table of the page as cell texts
const tables = async () => page1.locator('table:visible').evaluateAll(ts => ts.map(t => [...t.querySelectorAll('tr')].map(r => [...r.children].map(c => (c.innerText || '').replace(/\s+/g, ' ').trim()))));
const rowsWith = async word => (await tables()).flatMap((t, i) => t.filter(r => r.some(x => x.includes(word))).map(r => [i, ...r]));
const refresh = async () => { await page1.getByText('Refresh', {exact: true}).filter({visible: true}).first().click(); await sleep(3000); };
const atRows = async item => { const out = {}; for (const [, ...r] of await rowsWith(item)) if (r.length === 4 && /\//.test(r[1])) out[r[1]] = num(r[3]); return out; };
const pivotRow = async (item, wh) => { for (const t of await tables()) { const h = t.find(r => r.includes(wh)); if (!h) continue; const x = t.find(r => r.some(v => v.includes(item))); if (x && h.length === x.length) return num(x[h.indexOf(wh)]); } return null; };
const setDate = async v => { const lab = page1.getByText('Stock as at (date)', {exact: true}).first(), b = await lab.boundingBox(); await page1.mouse.click(b.x + b.width + 50, b.y + b.height / 2); await sleep(800); await page1.keyboard.press('Control+A'); await page1.keyboard.type(v.split('-').reverse().join('/'), {delay: 30}); await page1.keyboard.press('Enter'); await sleep(800); await page1.mouse.click(700, 12); await sleep(6000); };
const br = () => `${B.BR}/Stock`, three = () => ({[shelf('shelfA')]: 30, [st()]: 10, [br()]: 8});
// the report pages hold copies of the records: an old figure gets the button Refresh up to three times, two minutes apart
const ledger = async () => (await api.find('Stock Ledger', S.names.item, ['Product', 'Kind'], {pageSize: 40})).filter(x => x.Product === S.names.item);
const fresher = async (page_, good) => { for (let i = 0; i < 3; i++) { if (await good()) return true; await openPage(page_); await refresh(); await sleep(120000); } return good(); };
await T.step(1, async c => {
  S.names = S.names || {item: T.name('report item'), sold: T.name('sold out item'), rp: T.name('Report deliveries')}; const N = S.names, br = `${B.BR}/Stock`;
  await product(c, 'item', {'Cost': 2}); await counted(c, 'qA', {'Product': N.item, 'Location': shelf('shelfA')}, 30); await counted(c, 'qS', {'Product': N.item, 'Location': st()}, 10); await counted(c, 'qB', {'Product': N.item, 'Location': br}, 8);
  await c.until('Products', S.item, {'On Hand': 48}, 90);
  await openPage('atdate'); S.t0 = since(); await refresh(); await sleep(120000); await openPage('atdate'); await pick('Product', N.item); await ems.shot('s1');
  await fresher('atdate', async () => (await ledger()).filter(x => x.Kind === 'On Hand').length >= 3); await openPage('atdate'); await pick('Product', N.item); c.eq('Inventory at Date: the three places', leanest(await atRows(N.item)), leanest(three())); S.seen1 = 1;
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
const above = async name => { const bars = page1.locator('.customButtonsCon:visible'); await bars.first().waitFor({timeout: 15000}); let bar = bars.first(), top = 1e9; for (let i = 0; i < await bars.count(); i++) { const q = await bars.nth(i).boundingBox(); if (q && q.y < top) { top = q.y; bar = bars.nth(i); } } let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const tick = async ids => { for (const id of ids) { const h = page1.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await page1.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
const BT = 'Batch Transfers';
const bst = async id => (await api.get(BT, id, ['Status'])).Status;
const day = async (ws, id, f = 'Scheduled Date') => String((await api.get(ws, id, [f]))[f] || '');
const inBatch = async id => (await api.get(TR, id, ['Batch Transfer']))['Batch Transfer'] || '';
const opres = async (id, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1500)) { t = (await api.get(BT, id, ['Operation Result']))['Operation Result'] || ''; if (rx.test(t) || Date.now() - t0 > secs * 1000) return t; } };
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
const APP = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca3/', PG = {atdate: '6afc10386e43cc3f393393a0', forecast: '6afc10396e43cc3f393393a4', ops: '6ac3cdf32c3553b4049313f5', rep: '6ac3ce082c3553b4049313f7'};
const body = async () => (await page1.locator('body').innerText()).replace(/[ \t]+/g, ' ');
const flat = async () => (await body()).replace(/\s+/g, ' ');
const openPage = async k => { await ems.go(APP + PG[k], true); await sleep(8000); };
// a filter above the page: click it, type, take the option with exactly that text (or containing it)
const pick = async (label, value) => { await page1.evaluate(() => document.querySelectorAll('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0; })); await sleep(1000);
  const it = page1.locator('.conditionItem').filter({has: page1.getByText(label, {exact: true})}).first(); await it.waitFor({timeout: 60000}); await it.scrollIntoViewIfNeeded(); await sleep(500); const box = await it.getByText(label, {exact: true}).first().boundingBox();      // a filter box has its name beside it; the same word can be the header of a column
  await page1.mouse.click(box.x + box.width + 60, box.y + box.height / 2); await sleep(1200); await page1.keyboard.type(value, {delay: 20}); await sleep(3500);
  const o = page1.locator('.rc-trigger-popup:visible, .hap-select-dropdown:visible, .hap-popover:visible, .hap-dropdown:visible, .filterSelectDropdown:visible, .ant-select-dropdown:visible, .ant-dropdown:visible').getByText(value, {exact: false}).last(); await o.click({timeout: 15000}); await sleep(800); await page1.mouse.click(700, 12); await page1.keyboard.press('Escape'); await sleep(5000); };
// the rows of every table of the page as cell texts
const tables = async () => page1.locator('table:visible').evaluateAll(ts => ts.map(t => [...t.querySelectorAll('tr')].map(r => [...r.children].map(c => (c.innerText || '').replace(/\s+/g, ' ').trim()))));
const rowsWith = async word => (await tables()).flatMap((t, i) => t.filter(r => r.some(x => x.includes(word))).map(r => [i, ...r]));
const refresh = async () => { await page1.getByText('Refresh', {exact: true}).filter({visible: true}).first().click(); await sleep(3000); };
const atRows = async item => { const out = {}; for (const [, ...r] of await rowsWith(item)) if (r.length === 4 && /\//.test(r[1])) out[r[1]] = num(r[3]); return out; };
const pivotRow = async (item, wh) => { for (const t of await tables()) { const h = t.find(r => r.includes(wh)); if (!h) continue; const x = t.find(r => r.some(v => v.includes(item))); if (x && h.length === x.length) return num(x[h.indexOf(wh)]); } return null; };
const setDate = async v => { const lab = page1.getByText('Stock as at (date)', {exact: true}).first(), b = await lab.boundingBox(); await page1.mouse.click(b.x + b.width + 50, b.y + b.height / 2); await sleep(800); await page1.keyboard.press('Control+A'); await page1.keyboard.type(v.split('-').reverse().join('/'), {delay: 30}); await page1.keyboard.press('Enter'); await sleep(800); await page1.mouse.click(700, 12); await sleep(6000); };
const br = () => `${B.BR}/Stock`, three = () => ({[shelf('shelfA')]: 30, [st()]: 10, [br()]: 8});
// the report pages hold copies of the records: an old figure gets the button Refresh up to three times, two minutes apart
const ledger = async () => (await api.find('Stock Ledger', S.names.item, ['Product', 'Kind'], {pageSize: 40})).filter(x => x.Product === S.names.item);
const fresher = async (page_, good) => { for (let i = 0; i < 3; i++) { if (await good()) return true; await openPage(page_); await refresh(); await sleep(120000); } return good(); };
const total = async (ws, view) => { await ems.list(ws, view); await sleep(3500); for (const t0 = Date.now(); ; await sleep(1500)) { const t = await flat(), m = t.match(/Total\s*([\d,]+)\s*row/i) || t.match(/All\s*\(?([\d,]+)\)?\s*(row|record)/i); if (m) return num(m[1]); if (/No records|No data/i.test(t)) return 0; if (Date.now() - t0 > 40000) return null; } };      // a slow page draws its number late
const tabTo = async name => { const b = page1.locator('.tabsHeader .tab').filter({hasText: new RegExp(`^\\s*${name}\\s*$`)}).first(); await b.waitFor({timeout: 60000}); for (const t0 = Date.now(); Date.now() - t0 < 30000; await sleep(1000)) { if (/\bactive\b/.test(await b.getAttribute('class') || '')) break; await b.click(); } await sleep(6000); };      // the tabs of the page: the menu at the left has entries of the same name
// a card and its list: others work in the app, so the list is counted right before and right after the card is read. The card lies between the two, and is the same number when they are the same
const cards = async (c, page_, tab, list) => {
  const count = ([n, ws, v]) => typeof v === 'function' ? v() : total(ws, v);
  const seen_ = {}; let left = list;
  for (let i = 0; i < 4 && left.length; i++) {
    const a = {}, b = {}, g = {}; for (const x of left) a[x[0]] = await count(x); await openPage(page_); await tabTo(tab); const t = await flat(); for (const [n] of left) g[n] = card(t, n); for (const x of left) b[x[0]] = await count(x);
    for (const [n] of left) seen_[n] = {before: a[n], card: g[n], after: b[n]}; left = left.filter(([n]) => [a[n], g[n], b[n]].some(x => x === null) || g[n] < Math.min(a[n], b[n]) || g[n] > Math.max(a[n], b[n]));
  }
  for (const [n, , v] of list) c.ok(`card ${n} = its list ${typeof v === 'function' ? '' : v}`, !left.some(x => x[0] === n), JSON.stringify(seen_[n]));
};
const card = (t, name) => { const m = t.match(new RegExp(name + '\\s*([\\d,]+)')); return m ? num(m[1]) : null; };
const mine = async () => Promise.all(['d1', 'd2', 'd3', 'd4'].map(k => ref(S[k])));
await T.step(2, async c => {
  // the small table Stock figures at the top of both pages (E2E-WMS-B13, 27 Dec): "Figures made at 28/12/2026 10:00 AM"
  const times = async () => [...(await flat()).matchAll(/Figures made at (\d\d)\/(\d\d)\/(\d{4}) (\d\d):(\d\d) (AM|PM)/g)].map(m => ({text: m[0], at: Date.parse(`${m[3]}-${m[2]}-${m[1]}T${String(num(m[4]) % 12 + (m[6] === 'PM' ? 12 : 0)).padStart(2, '0')}:${m[5]}:00+08:00`)}));
  const pressed = Date.parse(T.need('t0').replace(' ', 'T') + '+08:00');
  for (const k of ['atdate', 'forecast']) {
    await openPage(k); const v = await poll(times, x => x && x.length, 60) || [], t = await flat(), s = (t.match(/[^.]*updated every hour[^.]*\.?/i) || [''])[0], all = v.map(x => x.text).join(' · ') || 'no time';
    c.ok(`${k}: says it is updated every hour`, !!s, s); c.ok(`${k}: says when the figures were last made, one time only`, v.length === 1, all);
    const seen_ = v.length ? await page1.getByText(/Figures made at/).first().evaluate(e => { const w = e.closest('.widgetContent'), a = e.getBoundingClientRect(), b = w && w.getBoundingClientRect(); return {inside: !!b && a.height > 0 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1 && a.left >= b.left - 1 && a.right <= b.right + 1, shortened: e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0}; }).catch(e => ({error: String(e).slice(0, 120)})) : {}; await ems.shot(`time-${k}`);
    c.ok(`${k}: the time is not cut off`, seen_.inside === true && !seen_.shortened, JSON.stringify(seen_)); c.ok(`${k}: the time is not older than an hour`, v.length > 0 && v.every(x => Date.now() - x.at < 61 * 60e3), all); c.ok(`${k}: it is new since Refresh was pressed at ${S.t0.slice(11, 16)}`, v.length > 0 && v[0].at >= pressed - 60e3, all);
  }
}, {limit: 1200});
await T.step(3, async c => {
  const N = S.names; T.need('itemV'); await fresher('atdate', async () => (await ledger()).filter(x => x.Kind === 'On Hand').length >= 3); await openPage('atdate'); await pick('Product', N.item); await pick('Warehouse', B.main); const a = await atRows(N.item); c.eq('only Main: its two places', leanest(a), leanest({[shelf('shelfA')]: 30, [st()]: 10})); await allIs(c, 'item', [48, 0, 48], 20);
}, {limit: 1200});
await T.step(4, async c => {
  const N = S.names; T.need('itemV'); await openPage('atdate'); await pick('Product', N.item); await setDate(T.day(-1)); c.eq('yesterday it is 0 or not listed', Object.values(await atRows(N.item)).reduce((a, x) => a + x, 0), 0); await openPage('atdate'); await pick('Product', N.item); await pick('Warehouse', B.main); await setDate(T.day(0)); c.eq('today 40 for Main', Object.values(await atRows(N.item)).reduce((a, x) => a + x, 0), 40); await ems.shot('s4');
}, {limit: 1200});
await T.step(5, async c => {
  const N = S.names; T.need('itemV'); const l = await api.find('Stock Ledger', N.item, ['Product', 'Kind', 'Location', 'Quantity'], {pageSize: 30}); const on = l.filter(x => x.Product === N.item && x.Kind === 'On Hand'); c.eq('rows of the kind On Hand', on.map(x => num(x.Quantity)).sort((a, b) => a - b).join(' '), '8 10 30'); c.eq('together', on.reduce((a, x) => a + num(x.Quantity), 0), 48);
  if (on.length) { await ems.open('Stock Ledger', on[0]._rowid); for (const f of ['Kind', 'Quantity', 'Date']) { const s = await ems.state(f); c.ok(`${f} is read only`, s.readonly, JSON.stringify(s)); } }
  else { const any = await api.find('Stock Ledger', '', ['Kind'], {pageSize: 1}); await ems.open('Stock Ledger', any[0]._rowid); for (const f of ['Kind', 'Quantity', 'Date']) { const s = await ems.state(f); c.ok(`${f} of a ledger row is read only`, s.readonly, JSON.stringify(s)); } }
}, {limit: 1200});
await T.step(6, async c => {
  const N = S.names; T.need('itemV'); for (const [k, type, who, q, d, todo] of [['rc', 'Receipts', B.supplier, 8, 2, 1], ['dl', 'Delivery Orders', B.customer, 5, 4, 1], ['dr', 'Delivery Orders', B.customer, 7, 5, 0]]) { if (!S[k]) S[k] = await transfer(c, type, who, [[N.item, q]], {'Scheduled Date': `${T.day(d)} 10:00`}); if (todo) await toDo(c, S[k], /Ready|Waiting/); }
  await c.until('Products', S.item, {'Forecasted': 51}, 90);
  if (!S.fc) { await fresher('forecast', async () => { const l = await ledger(); return l.some(x => x.Kind === 'Incoming') && l.some(x => x.Kind === 'Outgoing'); }); S.fc = 1; } await openPage('forecast'); await pick('Product', N.item); await pick('Warehouse', B.main); const r = (await rowsWith(N.item)).map(x => x.slice(1)).find(x => x.length === 6) || []; c.eq('On Hand, Outgoing, Incoming, Forecast', r.slice(2).join(' '), '40 -5 8 43'); await ems.shot('s6');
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
const above = async name => { const bars = page1.locator('.customButtonsCon:visible'); await bars.first().waitFor({timeout: 15000}); let bar = bars.first(), top = 1e9; for (let i = 0; i < await bars.count(); i++) { const q = await bars.nth(i).boundingBox(); if (q && q.y < top) { top = q.y; bar = bars.nth(i); } } let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const tick = async ids => { for (const id of ids) { const h = page1.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await page1.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
const BT = 'Batch Transfers';
const bst = async id => (await api.get(BT, id, ['Status'])).Status;
const day = async (ws, id, f = 'Scheduled Date') => String((await api.get(ws, id, [f]))[f] || '');
const inBatch = async id => (await api.get(TR, id, ['Batch Transfer']))['Batch Transfer'] || '';
const opres = async (id, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1500)) { t = (await api.get(BT, id, ['Operation Result']))['Operation Result'] || ''; if (rx.test(t) || Date.now() - t0 > secs * 1000) return t; } };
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
const APP = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca3/', PG = {atdate: '6afc10386e43cc3f393393a0', forecast: '6afc10396e43cc3f393393a4', ops: '6ac3cdf32c3553b4049313f5', rep: '6ac3ce082c3553b4049313f7'};
const body = async () => (await page1.locator('body').innerText()).replace(/[ \t]+/g, ' ');
const flat = async () => (await body()).replace(/\s+/g, ' ');
const openPage = async k => { await ems.go(APP + PG[k], true); await sleep(8000); };
// a filter above the page: click it, type, take the option with exactly that text (or containing it)
const pick = async (label, value) => { await page1.evaluate(() => document.querySelectorAll('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0; })); await sleep(1000);
  const it = page1.locator('.conditionItem').filter({has: page1.getByText(label, {exact: true})}).first(); await it.waitFor({timeout: 60000}); await it.scrollIntoViewIfNeeded(); await sleep(500); const box = await it.getByText(label, {exact: true}).first().boundingBox();      // a filter box has its name beside it; the same word can be the header of a column
  await page1.mouse.click(box.x + box.width + 60, box.y + box.height / 2); await sleep(1200); await page1.keyboard.type(value, {delay: 20}); await sleep(3500);
  const o = page1.locator('.rc-trigger-popup:visible, .hap-select-dropdown:visible, .hap-popover:visible, .hap-dropdown:visible, .filterSelectDropdown:visible, .ant-select-dropdown:visible, .ant-dropdown:visible').getByText(value, {exact: false}).last(); await o.click({timeout: 15000}); await sleep(800); await page1.mouse.click(700, 12); await page1.keyboard.press('Escape'); await sleep(5000); };
// the rows of every table of the page as cell texts
const tables = async () => page1.locator('table:visible').evaluateAll(ts => ts.map(t => [...t.querySelectorAll('tr')].map(r => [...r.children].map(c => (c.innerText || '').replace(/\s+/g, ' ').trim()))));
const rowsWith = async word => (await tables()).flatMap((t, i) => t.filter(r => r.some(x => x.includes(word))).map(r => [i, ...r]));
const refresh = async () => { await page1.getByText('Refresh', {exact: true}).filter({visible: true}).first().click(); await sleep(3000); };
const atRows = async item => { const out = {}; for (const [, ...r] of await rowsWith(item)) if (r.length === 4 && /\//.test(r[1])) out[r[1]] = num(r[3]); return out; };
const pivotRow = async (item, wh) => { for (const t of await tables()) { const h = t.find(r => r.includes(wh)); if (!h) continue; const x = t.find(r => r.some(v => v.includes(item))); if (x && h.length === x.length) return num(x[h.indexOf(wh)]); } return null; };
const setDate = async v => { const lab = page1.getByText('Stock as at (date)', {exact: true}).first(), b = await lab.boundingBox(); await page1.mouse.click(b.x + b.width + 50, b.y + b.height / 2); await sleep(800); await page1.keyboard.press('Control+A'); await page1.keyboard.type(v.split('-').reverse().join('/'), {delay: 30}); await page1.keyboard.press('Enter'); await sleep(800); await page1.mouse.click(700, 12); await sleep(6000); };
const br = () => `${B.BR}/Stock`, three = () => ({[shelf('shelfA')]: 30, [st()]: 10, [br()]: 8});
// the report pages hold copies of the records: an old figure gets the button Refresh up to three times, two minutes apart
const ledger = async () => (await api.find('Stock Ledger', S.names.item, ['Product', 'Kind'], {pageSize: 40})).filter(x => x.Product === S.names.item);
const fresher = async (page_, good) => { for (let i = 0; i < 3; i++) { if (await good()) return true; await openPage(page_); await refresh(); await sleep(120000); } return good(); };
const total = async (ws, view) => { await ems.list(ws, view); await sleep(3500); for (const t0 = Date.now(); ; await sleep(1500)) { const t = await flat(), m = t.match(/Total\s*([\d,]+)\s*row/i) || t.match(/All\s*\(?([\d,]+)\)?\s*(row|record)/i); if (m) return num(m[1]); if (/No records|No data/i.test(t)) return 0; if (Date.now() - t0 > 40000) return null; } };      // a slow page draws its number late
const tabTo = async name => { const b = page1.locator('.tabsHeader .tab').filter({hasText: new RegExp(`^\\s*${name}\\s*$`)}).first(); await b.waitFor({timeout: 60000}); for (const t0 = Date.now(); Date.now() - t0 < 30000; await sleep(1000)) { if (/\bactive\b/.test(await b.getAttribute('class') || '')) break; await b.click(); } await sleep(6000); };      // the tabs of the page: the menu at the left has entries of the same name
// a card and its list: others work in the app, so the list is counted right before and right after the card is read. The card lies between the two, and is the same number when they are the same
const cards = async (c, page_, tab, list) => {
  const count = ([n, ws, v]) => typeof v === 'function' ? v() : total(ws, v);
  const seen_ = {}; let left = list;
  for (let i = 0; i < 4 && left.length; i++) {
    const a = {}, b = {}, g = {}; for (const x of left) a[x[0]] = await count(x); await openPage(page_); await tabTo(tab); const t = await flat(); for (const [n] of left) g[n] = card(t, n); for (const x of left) b[x[0]] = await count(x);
    for (const [n] of left) seen_[n] = {before: a[n], card: g[n], after: b[n]}; left = left.filter(([n]) => [a[n], g[n], b[n]].some(x => x === null) || g[n] < Math.min(a[n], b[n]) || g[n] > Math.max(a[n], b[n]));
  }
  for (const [n, , v] of list) c.ok(`card ${n} = its list ${typeof v === 'function' ? '' : v}`, !left.some(x => x[0] === n), JSON.stringify(seen_[n]));
};
const card = (t, name) => { const m = t.match(new RegExp(name + '\\s*([\\d,]+)')); return m ? num(m[1]) : null; };
const mine = async () => Promise.all(['d1', 'd2', 'd3', 'd4'].map(k => ref(S[k])));
await T.step(7, async c => {
  const N = S.names; T.need('itemV'); if (!S.rp) { await fresh('Operation Types', 'Operation Types'); await fill({'Operation Type': N.rp, 'Type of Operation': 'Delivery', 'Sequence Prefix': `${B.MA}/RP/`, 'Warehouse': B.main, 'Source Location': st(), 'Destination Location': 'Partners/Customers'}); const r = await ems.submit(); c.saved('operation type', r); S.rp = r.rowId; }
  await product(c, 'sold', {'Cost': 1});
  for (const [k, p, todo, d] of [['d1', N.item, 0, 1], ['d2', N.item, 1, 1], ['d3', N.sold, 1, 1], ['d4', N.item, 1, -2]]) { if (!S[k]) S[k] = await transfer(c, N.rp, B.customer, [[p, 1]], {'Scheduled Date': `${T.day(d)} 10:00`}); if (todo) await toDo(c, S[k], /Ready|Waiting/); }
  await c.until(TR, S.d3, {'Status': 'Waiting'}, 300); await c.until(TR, S.d4, {'Status': 'Ready'}, 300);
  await openPage('ops'); await ems.shot('o0'); await tabTo('Operations'); await pick('Operation Type', N.rp); const t = await flat(), refs = await mine(); await ems.shot('o1'); const shown = [...new Set(t.match(new RegExp(`${B.MA}/RP/\\d+`, 'g')) || [])]; c.eq('the list shows exactly the four', shown.sort().join(' '), refs.sort().join(' '));
  await cards(c, 'ops', 'Operations', ['Waiting', 'Ready', 'Late', 'Draft'].map(n => [n, TR, `${n} Transfers`])); await openPage('ops'); await tabTo('Operations'); await ems.shot('o2');
  await openPage('ops'); await tabTo('Operations'); await page1.getByText('New Transfer', {exact: true}).filter({visible: true}).first().click(); await sleep(6000); const f = await flat(); c.ok('New Transfer opens an empty form', /Operation Type/.test(f) && /Submit/.test(f), f.slice(-200)); await ems.shot('o3');
}, {limit: 1200});
await T.step(8, async c => {
  await openPage('ops'); await tabTo('Efficiency'); await ems.shot('e1'); const a = await flat(); c.saw(a.slice(a.indexOf('Efficiency'), a.indexOf('Efficiency') + 500)); await tabTo('Stock Metrics'); await ems.shot('e2'); const t = await flat(); c.saw(t.slice(t.indexOf('Stock Metrics'), t.indexOf('Stock Metrics') + 500));
  await cards(c, 'ops', 'Stock Metrics', [['Counts Due', SQ, 'Counts Due'], ['Reserved Stock Lines', SQ, 'Reserved Stock'], ['Stock Balance Lines', SQ, 'On Hand'], ['To Replenish', 'Reordering Rules', 'To Replenish']]); await cards(c, 'ops', 'Efficiency', [['Open Backorders', TR, 'Backorders']]);
}, {limit: 1200});
// the rows of the list that stands on the page now
const shownRows = async () => page1.evaluate(() => { const el = [...document.querySelectorAll('.sheetViewTable')].find(e => e.offsetHeight > 0); if (!el) return []; const t = e => (e.innerText || '').replace(/\s+/g, ' ').trim(), cols = {}, out = {};
  el.querySelectorAll('.columnHead').forEach(h => { const id = (h.className.match(/control-head-([0-9a-z]+)/) || [])[1]; if (id) cols[id] = (h.querySelector('.text') || h).getAttribute('title') || t(h); });
  el.querySelectorAll('[class*="control-val-"]').forEach(x => { const id = (x.className.match(/control-val-([0-9a-z]+)/) || [])[1], r = (x.className.match(/\brow-(\d+)\b/) || [])[1]; if (id && cols[id] && r !== undefined) (out[r] = out[r] || {})[cols[id]] = t(x); }); return Object.values(out).filter(o => Object.values(o).some(Boolean)); });
await T.step(9, async c => {
  const N = S.names; await done(c, T.need('dl')); await c.until('Products', S.item, {'On Hand': 43}, 90);
  await openPage('rep'); await tabTo('Stock'); await pick('Product', N.item); const own = await poll(shownRows, v => v && v.length && v.every(x => String(x.Product).includes(N.item.slice(0, 14))) && v.reduce((s, x) => s + num(x['On Hand']), 0) === 43, 60) || []; await ems.shot('r1');
  c.eq('On Hand by location of the item, in all', own.reduce((s, x) => s + num(x['On Hand']), 0), 43); c.eq('its places', own.filter(x => num(x['On Hand'])).map(x => x.Location).sort().join(', '), [shelf('shelfA'), st(), `${B.BR}/Stock`].sort().join(', '));
  await cards(c, 'rep', 'Stock', [['Stock Lines', SQ, 'On Hand'], ['Lots / Serial Numbers', LOT, LOT], ['Packages', 'Packages', 'Packages']]);
  await cards(c, 'rep', 'Moves', [['Completed Lines', LINE, 'Completed Moves'], ['Adjustment Lines', LINE, 'Inventory Adjustment History']]);
  const back = L.wsMeta(TR), view = back.views.find(v => v.name === 'Returns').viewId, stat = L.fieldOf(back, 'Status'), doneKey = stat.options.find(o => o.value === 'Done').key;      // Completed Returns: the view Returns, only what is Done
  const doneReturns = async () => num(await api.call('Worksheet/GetFilterRowsTotalNum', {worksheetId: back.id, viewId: view, appId: '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9', searchType: 1, status: 1, pageSize: 50, pageIndex: 1, keyWords: '', filterControls: [{controlId: stat.controlId, dataType: stat.type, spliceType: 1, filterType: 2, values: [doneKey], dynamicSource: []}]}));
  await cards(c, 'rep', 'Returns', [['Return Transfers', TR, 'Returns'], ['Completed Returns', TR, doneReturns]]);
  const inList = async (view, good) => { await ems.list(LINE, view); return ((await search(N.item)) || []).filter(x => x.Product === N.item && good(x)); };
  c.eq('adjustment lines of the item', (await poll(() => inList('Inventory Adjustment History', () => true), v => v && v.length === 3, 60) || []).map(x => num(x.Quantity)).sort((a, b) => b - a).join(', '), '30, 10, 8'); c.eq('delivered lines of the item', (await poll(() => inList('Completed Moves', x => /Customers/.test(x.To)), v => v && v.length === 1, 60) || []).map(x => num(x.Quantity)).join(', '), '5');
}, {limit: 1200});
await T.step(10, async c => {
  // every box of the four pages, tab by tab: drawn, with a name, without an error and without a technical key
  const BAD = /Cannot generate|failed to load|loading failed|no permission|without permission|undefined|\bNaN\b|\[object|something went wrong/i, KEY = /\b[0-9a-f]{24}\b|\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}/;
  for (const [k, tabs] of [['ops', ['Operations', 'Efficiency', 'Stock Metrics']], ['rep', ['Stock', 'Moves', 'Returns']], ['atdate', ['']], ['forecast', ['']]]) { await openPage(k); for (const tab of tabs) {
    if (tab) await tabTo(tab); const w = page1.locator('.widgetContent'), bad = []; let n = 0;
    for (let i = 0; i < await w.count(); i++) {
      const x = w.nth(i); if (!(await x.isVisible().catch(() => false))) continue; n++; await x.scrollIntoViewIfNeeded().catch(() => {}); let s = '';
      for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1000)) { s = (await x.innerText().catch(() => '')).replace(/\s+/g, ' ').trim(); if (s && !/Loading data/i.test(s)) break; }
      if (!s) bad.push(`box ${n} is empty`); else if (/Loading data/i.test(s)) bad.push(`still loading: ${s.slice(0, 40)}`); else if (BAD.test(s)) bad.push(`"${s.match(BAD)[0]}" in ${s.slice(0, 50)}`); else if (KEY.test(s)) bad.push(`technical key ${s.match(KEY)[0]} in ${s.slice(0, 40)}`); else if (/analysis/.test(await x.getAttribute('class') || '') && !/^[A-Z]/.test(s)) bad.push(`no name: ${s.slice(0, 40)}`);
    }
    await ems.shot(`p-${k}-${tab || 'all'}`); c.ok(`${k} ${tab}: every box is drawn and named, no error, no technical key`, n > 2 && !bad.length, bad.join(' · ') || `${n} boxes`);
  } }
}, {limit: 1200});
await T.step(11, async c => {
  for (const k of ['rc', 'dr', 'd1', 'd2', 'd3', 'd4']) if (S[k]) await cancel(c, S[k]); if ((await api.get('Operation Types', T.need('rp'), ['Active'])).Active !== 'off') { await ems.open('Operation Types', S.rp); await press(c, 'Archive'); } await c.until('Operation Types', S.rp, {'Active': 'off'}, 90); await allIs(c, 'item', [43, 0, 43]);
  const good = async () => { const l = await ledger(); return !l.some(x => x.Kind !== 'On Hand') && l.length >= 4; }; await fresher('forecast', good); await openPage('forecast'); await pick('Product', S.names.item); await pick('Warehouse', B.main); c.eq('On Hand and Forecast, no column for Incoming or Outgoing', (await rowsWith(S.names.item)).map(x => x.slice(1)).filter(x => x[0] === B.main).map(x => x.slice(2).join(' '))[0], '35 35');
}, {limit: 1200});
