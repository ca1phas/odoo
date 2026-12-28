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
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 360); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 360); };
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
const PV = 'Product Variants', PO = 'Purchase Orders', SM = 'Stock Moves';
const stAt = () => `${B.MA}/Stock`;
// a product of this flow and its variant
const prod = async (c, key, v) => { if (!S[key]) { const r = await create('Products', {'Name': S.names[key], 'Unit': 'Units', 'Purchase': 'on', ...v}, 'Products'); c.saved(key, r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; if ((await api.get('Products', S[key], ['Purchase'])).Purchase === 'off') { await ems.open('Products', S[key]); c.saved('Purchase', await ems.edit('Products', S[key], {'Purchase': 'on'})); await sleep(5000); } };
const moveId = async (t, name) => (await poll(async () => (await opOf(t, name))._rowid)) || '';
// buy and receive: one order to [Main]: Receipts, confirmed, the receipt validated
const buy = async (c, key, vendor, lines) => {
  if (!S[key + 'po']) { await fresh(PO, 'Requests for Quotation'); await fill({'Vendor': vendor, 'Vendor Reference': T.name(key), 'Deliver To': `${B.main}: Receipts`}); for (const [p, q, price] of lines) c.saved('order line', await ems.addRow('Order Lines', {'Product': p, 'Quantity': q, 'Unit Price': price})); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key + 'po'] = r.rowId; }
  const total = lines.reduce((a, l) => a + l[1] * l[2], 0); await c.until(PO, T.need(key + 'po'), {'Untaxed Amount': total}, 90);
  if (/^RFQ/.test((await api.get(PO, S[key + 'po'], ['Status'])).Status)) { await ems.open(PO, S[key + 'po']); await press(c, 'Confirm Order'); }
  await c.until(PO, S[key + 'po'], {'Status': 'Purchase Order'}, 90);
  S[key + 'r'] = S[key + 'r'] || await born(PO, S[key + 'po'], 'Receipts'); await c.until(TR, T.need(key + 'r'), {'Status': /Ready|Done/}, 360); await done(c, S[key + 'r']);
};
// a delivery of one product to [Customer], reserved and validated
const ship = async (c, key, name, qty) => { if (!S[key]) S[key] = await transfer(c, 'Delivery Orders', B.customer, [[name, qty]]); if ((await status(T.need(key))) === 'Waiting') { await ems.open(TR, S[key]); await press(c, 'Check Availability'); } await toDo(c, S[key]); await done(c, S[key]); };
// part of a delivery comes back: Create Return, Clear, Demand, Validate
const back = async (c, key, from, name, qty) => {
  const r = await giveBack(c, from, key); await c.until(TR, r, {'Status': /Draft|Done/}, 300); await c.lines(TR, r, 'Operations', [{'Product': name}], {secs: 90});
  if ((await status(r)) !== 'Done') { const d = async () => num((await api.get(SM, (await opOf(r, name))._rowid, ['Demand'])).Demand); await sleep(3000); await ems.open(TR, r); if (await d() !== qty) { await press(c, 'Clear'); await poll(d, q => q === 0, 60); await ems.reload(); await editLine(c, 'Operations', SM, name, {'Demand': qty}); await ems.reload(); } await press(c, 'Validate'); await c.until(TR, r, {'Status': 'Done'}, 360); }
};
const moveIs = async (c, label, t, name, value, secs = 300) => { const m = await moveId(t, name); const v = await c.until(SM, m, {'Value': value}, secs); c.saw(`${label}: Value ${v.Value}`); return m; };
const prodIs = async (c, key, want, secs = 240) => c.until(PV, T.need(key + 'V'), want, secs);
// the stock lines of a product inside the warehouses
const insideQ = x => !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location);
const quants = async name => (await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Value', 'Owner'])).filter(x => x.Product === name && insideQ(x));
const lineValue = async (c, name, want, secs = 180) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = Math.round((await quants(name)).reduce((a, x) => a + num(x.Value), 0) * 100) / 100; if (v === want || Date.now() - t0 > secs * 1000) break; } c.eq(`Value of the stock lines of ${short(name)}`, v, want); };
S.names = S.names || {vendor: T.name('Import vendor'), freight: T.name('Freight'), duty: T.name('Duty'), handling: T.name('Handling'), storage: T.name('Storage'), insurance: T.name('Insurance'), avg: T.name('Average goods'), perp: T.name('Perpetual goods'), lamp: T.name('desk lamp'), cable: T.name('lamp cable'), bolt: T.name('ledger bolt')}; const N = S.names;
const EXP = '610800 Carriage Inwards', STK = '260400 Stock Valuation Account', LC = 'Landed Costs', ADJ = 'Valuation Adjustments';
const service = async (c, key, method) => { if (!S[key]) { await fresh('Products', 'Products'); await fill({'Name': N[key], 'Product Type': 'Service', 'Purchase': 'on'}); await ems.tab('Accounting'); await fill({'Is a Landed Cost': 'on'}); await sleep(1500); await fill({'Default Split Method': method, 'Expense Account': EXP}); const r = await ems.submit(); c.saved(N[key], r); S[key] = r.rowId; } await c.rec('Products', S[key], {'Is a Landed Cost': /on|1/, 'Default Split Method': method}); const l = await c.lines('Products', S[key], 'Variants', [{}], {secs: 120}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const lc = async (c, key, head, lines) => {
  if (!S[key]) { await fresh(LC, LC); await fill(head); await poll(() => ems.value('Journal'), v => !!v, 30); c.eq('Journal stands there', await ems.value('Journal'), /Inventory Valuation/); for (const [p, cost, more] of lines) c.saved('cost line', await ems.addRow('Additional Costs', {'Product': p, 'Cost': cost, ...more})); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
  await c.until(LC, S[key], {'Status': /Draft|Posted|Cancelled/}, 120);
};
const adj = async (id, n, secs = 240) => (await poll(() => api.related(LC, id, ADJ, ['Product', 'Description', 'Cost Line', 'Additional Landed Cost', 'Original Value', 'New Value', 'Quantity']), v => v && v.length === n, secs)) || [];
const shares = (l, svc) => ['lamp', 'cable', 'bolt'].map(p => l.filter(x => x.Product === N[p] && `${x['Cost Line']} ${x.Description}`.includes(N[svc])).map(x => num(x['Additional Landed Cost'])).join('&'));
const press1 = async (c, id, name) => { await sleep(5000); await ems.open(LC, id); await press(c, name); };
const compute = async (c, id, n) => { await press1(c, id, 'Compute'); return adj(id, n); };
const post = async (c, id) => { if ((await api.get(LC, id, ['Status'])).Status !== 'Posted') await press1(c, id, 'Validate'); await c.until(LC, id, {'Status': 'Posted'}, 360); };
const lamps = async (c, v) => { for (const [k, x] of Object.entries(v)) await moveIs(c, `receipt, ${k}`, S.impr, N[k], x); };
await T.step(1, async c => {
  for (const [k, m] of [['freight', 'By Quantity'], ['duty', 'By Current Cost'], ['handling', 'Equal'], ['storage', 'By Weight'], ['insurance', 'By Volume']]) await service(c, k, m);
  if (!S.avg) { const r = await create('Product Categories', {'Name': N.avg, 'Costing Method': 'Average Cost (AVCO)', 'Inventory Valuation': 'Periodic (at closing)'}, 'Categories'); c.saved('average goods', r); S.avg = r.rowId; }
  if (!S.perp) { const r = await create('Product Categories', {'Name': N.perp, 'Costing Method': 'Average Cost (AVCO)', 'Inventory Valuation': 'Perpetual (at invoicing)', 'Stock Valuation Account': STK, 'Expense Account': EXP}, 'Categories'); c.saved('perpetual goods', r); S.perp = r.rowId; }
  await c.rec('Product Categories', S.perp, {'Inventory Valuation': 'Perpetual (at invoicing)', 'Stock Valuation Account': /260400/, 'Expense Account': /610800/});
  await prod(c, 'lamp', {'Category': N.avg, 'Weight': 2, 'Volume': 0.02}); await prod(c, 'cable', {'Category': N.avg, 'Weight': 0.5, 'Volume': 0.01}); await prod(c, 'bolt', {'Category': N.perp, 'Weight': 2, 'Volume': 0.05});
}, {limit: 1500});
await T.step(2, async c => {
  if (!S.vendor) { const r = await create('Contacts', {'Name': N.vendor, 'Country': 'Malaysia'}, 'Vendors'); c.saved('vendor', r); S.vendor = r.rowId; }
  await buy(c, 'imp', N.vendor, [[N.lamp, 10, 14], [N.cable, 30, 2], [N.bolt, 10, 12]]);
  await c.rec(PO, S.imppo, {'Untaxed Amount': 320}); await lamps(c, {lamp: 140, cable: 60, bolt: 120}); S.imprNo = await ref(S.impr);
}, {limit: 1500});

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
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 360); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 360); };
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
const PV = 'Product Variants', PO = 'Purchase Orders', SM = 'Stock Moves';
const stAt = () => `${B.MA}/Stock`;
// a product of this flow and its variant
const prod = async (c, key, v) => { if (!S[key]) { const r = await create('Products', {'Name': S.names[key], 'Unit': 'Units', 'Purchase': 'on', ...v}, 'Products'); c.saved(key, r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; if ((await api.get('Products', S[key], ['Purchase'])).Purchase === 'off') { await ems.open('Products', S[key]); c.saved('Purchase', await ems.edit('Products', S[key], {'Purchase': 'on'})); await sleep(5000); } };
const moveId = async (t, name) => (await poll(async () => (await opOf(t, name))._rowid)) || '';
// buy and receive: one order to [Main]: Receipts, confirmed, the receipt validated
const buy = async (c, key, vendor, lines) => {
  if (!S[key + 'po']) { await fresh(PO, 'Requests for Quotation'); await fill({'Vendor': vendor, 'Vendor Reference': T.name(key), 'Deliver To': `${B.main}: Receipts`}); for (const [p, q, price] of lines) c.saved('order line', await ems.addRow('Order Lines', {'Product': p, 'Quantity': q, 'Unit Price': price})); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key + 'po'] = r.rowId; }
  const total = lines.reduce((a, l) => a + l[1] * l[2], 0); await c.until(PO, T.need(key + 'po'), {'Untaxed Amount': total}, 90);
  if (/^RFQ/.test((await api.get(PO, S[key + 'po'], ['Status'])).Status)) { await ems.open(PO, S[key + 'po']); await press(c, 'Confirm Order'); }
  await c.until(PO, S[key + 'po'], {'Status': 'Purchase Order'}, 90);
  S[key + 'r'] = S[key + 'r'] || await born(PO, S[key + 'po'], 'Receipts'); await c.until(TR, T.need(key + 'r'), {'Status': /Ready|Done/}, 360); await done(c, S[key + 'r']);
};
// a delivery of one product to [Customer], reserved and validated
const ship = async (c, key, name, qty) => { if (!S[key]) S[key] = await transfer(c, 'Delivery Orders', B.customer, [[name, qty]]); if ((await status(T.need(key))) === 'Waiting') { await ems.open(TR, S[key]); await press(c, 'Check Availability'); } await toDo(c, S[key]); await done(c, S[key]); };
// part of a delivery comes back: Create Return, Clear, Demand, Validate
const back = async (c, key, from, name, qty) => {
  const r = await giveBack(c, from, key); await c.until(TR, r, {'Status': /Draft|Done/}, 300); await c.lines(TR, r, 'Operations', [{'Product': name}], {secs: 90});
  if ((await status(r)) !== 'Done') { const d = async () => num((await api.get(SM, (await opOf(r, name))._rowid, ['Demand'])).Demand); await sleep(3000); await ems.open(TR, r); if (await d() !== qty) { await press(c, 'Clear'); await poll(d, q => q === 0, 60); await ems.reload(); await editLine(c, 'Operations', SM, name, {'Demand': qty}); await ems.reload(); } await press(c, 'Validate'); await c.until(TR, r, {'Status': 'Done'}, 360); }
};
const moveIs = async (c, label, t, name, value, secs = 300) => { const m = await moveId(t, name); const v = await c.until(SM, m, {'Value': value}, secs); c.saw(`${label}: Value ${v.Value}`); return m; };
const prodIs = async (c, key, want, secs = 240) => c.until(PV, T.need(key + 'V'), want, secs);
// the stock lines of a product inside the warehouses
const insideQ = x => !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location);
const quants = async name => (await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Value', 'Owner'])).filter(x => x.Product === name && insideQ(x));
const lineValue = async (c, name, want, secs = 180) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = Math.round((await quants(name)).reduce((a, x) => a + num(x.Value), 0) * 100) / 100; if (v === want || Date.now() - t0 > secs * 1000) break; } c.eq(`Value of the stock lines of ${short(name)}`, v, want); };
const N = S.names; const EXP = '610800 Carriage Inwards', STK = '260400 Stock Valuation Account', LC = 'Landed Costs', ADJ = 'Valuation Adjustments';
const service = async (c, key, method) => { if (!S[key]) { await fresh('Products', 'Products'); await fill({'Name': N[key], 'Product Type': 'Service', 'Purchase': 'on'}); await ems.tab('Accounting'); await fill({'Is a Landed Cost': 'on'}); await sleep(1500); await fill({'Default Split Method': method, 'Expense Account': EXP}); const r = await ems.submit(); c.saved(N[key], r); S[key] = r.rowId; } await c.rec('Products', S[key], {'Is a Landed Cost': /on|1/, 'Default Split Method': method}); const l = await c.lines('Products', S[key], 'Variants', [{}], {secs: 120}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const lc = async (c, key, head, lines) => {
  if (!S[key]) { await fresh(LC, LC); await fill(head); await poll(() => ems.value('Journal'), v => !!v, 30); c.eq('Journal stands there', await ems.value('Journal'), /Inventory Valuation/); for (const [p, cost, more] of lines) c.saved('cost line', await ems.addRow('Additional Costs', {'Product': p, 'Cost': cost, ...more})); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
  await c.until(LC, S[key], {'Status': /Draft|Posted|Cancelled/}, 120);
};
const adj = async (id, n, secs = 240) => (await poll(() => api.related(LC, id, ADJ, ['Product', 'Description', 'Cost Line', 'Additional Landed Cost', 'Original Value', 'New Value', 'Quantity']), v => v && v.length === n, secs)) || [];
const shares = (l, svc) => ['lamp', 'cable', 'bolt'].map(p => l.filter(x => x.Product === N[p] && `${x['Cost Line']} ${x.Description}`.includes(N[svc])).map(x => num(x['Additional Landed Cost'])).join('&'));
const press1 = async (c, id, name) => { await sleep(5000); await ems.open(LC, id); await press(c, name); };
const compute = async (c, id, n) => { await press1(c, id, 'Compute'); return adj(id, n); };
const post = async (c, id) => { if ((await api.get(LC, id, ['Status'])).Status !== 'Posted') await press1(c, id, 'Validate'); await c.until(LC, id, {'Status': 'Posted'}, 360); };
const lamps = async (c, v) => { for (const [k, x] of Object.entries(v)) await moveIs(c, `receipt, ${k}`, S.impr, N[k], x); };
const five = () => [[N.freight, 50], [N.duty, 32], [N.handling, 10], [N.storage, 11], [N.insurance, 20]];
await T.step(3, async c => {
  T.need('imprNo'); await lc(c, 'lc1', {'Apply On': 'Transfers', 'Transfers': [S.imprNo]}, five());
  let l = await adj(S.lc1, 15, 1); if (l.length !== 15) l = await compute(c, S.lc1, 15);
  await c.rec(LC, S.lc1, {'Status': 'Draft', 'Journal': /Inventory Valuation/, 'Total': 123});
  await c.lines(LC, S.lc1, 'Additional Costs', [['freight', 50, 'By Quantity'], ['duty', 32, 'By Current Cost'], ['handling', 10, 'Equal'], ['storage', 11, 'By Weight'], ['insurance', 20, 'By Volume']].map(([k, cost, m]) => ({'Product': N[k], 'Description': new RegExp(k, 'i'), 'Cost': cost, 'Split Method': m})), {secs: 90});
  c.eq('number of shares', l.length, 15);
  for (const [k, w] of [['freight', '10,30,10'], ['duty', '14,6,12'], ['storage', '4,3,4'], ['insurance', '4,6,10']]) c.eq(`${k} for lamp,cable,bolt`, shares(l, k).join(), w);
  const h = shares(l, 'handling'); c.saw('handling: ' + h.join()); c.eq('handling shares', [...h].sort().join(), '3.33,3.33,3.34');
}, {limit: 1200});
await T.step(4, async c => {
  T.need('lc1');
  if ((await api.get(LC, S.lc1, ['Status'])).Status === 'Draft') {
    await ems.open(LC, S.lc1); await ems.tab(ADJ);
    const i = (await poll(() => ems.rows(ADJ), l => l && l.length >= 15, 90)).findIndex(r => r.Product === N.lamp && `${r['Cost Line']} ${r.Description}`.includes(N.freight)); c.ok('the freight share of the lamp is on the form', i >= 0, i);
    c.saved('share 11.00', await ems.editRow(ADJ, i + 1, {'Additional Landed Cost': 11})); c.saved('landed cost', await ems.save());
    await poll(async () => shares(await adj(S.lc1, 15), 'freight')[0], v => v === '11', 90);
    S.t4 = since(); await press1(c, S.lc1, 'Validate');
  }
  S.lc1No = (await api.get(LC, S.lc1, ['Name'])).Name;
  // the refusal is a notice on the screen, which this browser does not get: the run history has its words
  S.t4 = S.t4 || String((await api.get(LC, S.lc1, ['Creation Time']))['Creation Time']).slice(0, 19);
  const t = await said('6b2b1c41ffa867db91da1761', S.t4, S.lc1No, /do not match/i, 240); c.eq('Validate is refused: costs and shares do not agree', t, /do not match/i);
  if ((await api.get(LC, S.lc1, ['Status'])).Status === 'Draft') {
    await c.rec(LC, S.lc1, {'Status': 'Draft'}); await lamps(c, {lamp: 140, cable: 60, bolt: 120});
    await compute(c, S.lc1, 15); c.eq('Compute brings the share back', await poll(async () => shares(await adj(S.lc1, 15), 'freight')[0], v => v === '10', 180), '10');
  }
}, {limit: 1200});
await T.step(5, async c => {
  T.need('lc1'); await post(c, S.lc1);
  await lamps(c, {lamp: 175.33, cable: 108.33, bolt: 159.34});
  for (const [k, cost, v] of [['lamp', 17.53, 175.33], ['cable', 3.61, 108.33], ['bolt', 15.93, 159.34]]) await prodIs(c, k, {'Cost': cost, 'Total Value': v});
  await ems.open(LC, S.lc1); const b = await names(); c.ok('no Cancel on a posted landed cost', !b.includes('Cancel'), b.join(', '));
  S.lc1No = (await api.get(LC, S.lc1, ['Name'])).Name; for (const k of ['lamp', 'bolt']) { const m = await moveId(S.impr, N[k]); const l = await poll(() => api.related(SM, m, 'Landed Costs', ['Landed Cost']), v => v && v.length, 90); c.eq(`the movement of the ${k} names the landed cost`, [...new Set((l || []).map(x => x['Landed Cost']))].join(), S.lc1No); }
}, {limit: 1200});
await T.step(6, async c => {
  T.need('lc1'); S.je1 = S.je1 || await born(LC, S.lc1, 'Journal Entry', [], 240); await c.until('Invoices', T.need('je1'), {'Status': 'Posted'}, 240);
  // one pair of lines per share, as Odoo makes it: the sums are what counts
  const l = await poll(() => api.related('Invoices', S.je1, 'Items', ['Account', 'Debit', 'Credit']), v => v && v.length >= 10, 120), by = {}; for (const x of l || []) { const k = String(x.Account).slice(0, 6) + (num(x.Debit) ? ' debit' : ' credit'); by[k] = Math.round(((by[k] || 0) + num(x.Debit) + num(x.Credit)) * 100) / 100; }
  c.eq('the entry adds up to', Object.entries(by).sort().map(e => e.join(' ')).join(' ; '), '260400 debit 39.34 ; 610800 credit 39.34');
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
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 360); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 360); };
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
const PV = 'Product Variants', PO = 'Purchase Orders', SM = 'Stock Moves';
const stAt = () => `${B.MA}/Stock`;
// a product of this flow and its variant
const prod = async (c, key, v) => { if (!S[key]) { const r = await create('Products', {'Name': S.names[key], 'Unit': 'Units', 'Purchase': 'on', ...v}, 'Products'); c.saved(key, r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; if ((await api.get('Products', S[key], ['Purchase'])).Purchase === 'off') { await ems.open('Products', S[key]); c.saved('Purchase', await ems.edit('Products', S[key], {'Purchase': 'on'})); await sleep(5000); } };
const moveId = async (t, name) => (await poll(async () => (await opOf(t, name))._rowid)) || '';
// buy and receive: one order to [Main]: Receipts, confirmed, the receipt validated
const buy = async (c, key, vendor, lines) => {
  if (!S[key + 'po']) { await fresh(PO, 'Requests for Quotation'); await fill({'Vendor': vendor, 'Vendor Reference': T.name(key), 'Deliver To': `${B.main}: Receipts`}); for (const [p, q, price] of lines) c.saved('order line', await ems.addRow('Order Lines', {'Product': p, 'Quantity': q, 'Unit Price': price})); const r = await ems.submit(); c.saved(`order ${key}`, r); S[key + 'po'] = r.rowId; }
  const total = lines.reduce((a, l) => a + l[1] * l[2], 0); await c.until(PO, T.need(key + 'po'), {'Untaxed Amount': total}, 90);
  if (/^RFQ/.test((await api.get(PO, S[key + 'po'], ['Status'])).Status)) { await ems.open(PO, S[key + 'po']); await press(c, 'Confirm Order'); }
  await c.until(PO, S[key + 'po'], {'Status': 'Purchase Order'}, 90);
  S[key + 'r'] = S[key + 'r'] || await born(PO, S[key + 'po'], 'Receipts'); await c.until(TR, T.need(key + 'r'), {'Status': /Ready|Done/}, 360); await done(c, S[key + 'r']);
};
// a delivery of one product to [Customer], reserved and validated
const ship = async (c, key, name, qty) => { if (!S[key]) S[key] = await transfer(c, 'Delivery Orders', B.customer, [[name, qty]]); if ((await status(T.need(key))) === 'Waiting') { await ems.open(TR, S[key]); await press(c, 'Check Availability'); } await toDo(c, S[key]); await done(c, S[key]); };
// part of a delivery comes back: Create Return, Clear, Demand, Validate
const back = async (c, key, from, name, qty) => {
  const r = await giveBack(c, from, key); await c.until(TR, r, {'Status': /Draft|Done/}, 300); await c.lines(TR, r, 'Operations', [{'Product': name}], {secs: 90});
  if ((await status(r)) !== 'Done') { const d = async () => num((await api.get(SM, (await opOf(r, name))._rowid, ['Demand'])).Demand); await sleep(3000); await ems.open(TR, r); if (await d() !== qty) { await press(c, 'Clear'); await poll(d, q => q === 0, 60); await ems.reload(); await editLine(c, 'Operations', SM, name, {'Demand': qty}); await ems.reload(); } await press(c, 'Validate'); await c.until(TR, r, {'Status': 'Done'}, 360); }
};
const moveIs = async (c, label, t, name, value, secs = 300) => { const m = await moveId(t, name); const v = await c.until(SM, m, {'Value': value}, secs); c.saw(`${label}: Value ${v.Value}`); return m; };
const prodIs = async (c, key, want, secs = 240) => c.until(PV, T.need(key + 'V'), want, secs);
// the stock lines of a product inside the warehouses
const insideQ = x => !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location);
const quants = async name => (await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Value', 'Owner'])).filter(x => x.Product === name && insideQ(x));
const lineValue = async (c, name, want, secs = 180) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = Math.round((await quants(name)).reduce((a, x) => a + num(x.Value), 0) * 100) / 100; if (v === want || Date.now() - t0 > secs * 1000) break; } c.eq(`Value of the stock lines of ${short(name)}`, v, want); };
const N = S.names; const EXP = '610800 Carriage Inwards', STK = '260400 Stock Valuation Account', LC = 'Landed Costs', ADJ = 'Valuation Adjustments';
const service = async (c, key, method) => { if (!S[key]) { await fresh('Products', 'Products'); await fill({'Name': N[key], 'Product Type': 'Service', 'Purchase': 'on'}); await ems.tab('Accounting'); await fill({'Is a Landed Cost': 'on'}); await sleep(1500); await fill({'Default Split Method': method, 'Expense Account': EXP}); const r = await ems.submit(); c.saved(N[key], r); S[key] = r.rowId; } await c.rec('Products', S[key], {'Is a Landed Cost': /on|1/, 'Default Split Method': method}); const l = await c.lines('Products', S[key], 'Variants', [{}], {secs: 120}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
const lc = async (c, key, head, lines) => {
  if (!S[key]) { await fresh(LC, LC); await fill(head); await poll(() => ems.value('Journal'), v => !!v, 30); c.eq('Journal stands there', await ems.value('Journal'), /Inventory Valuation/); for (const [p, cost, more] of lines) c.saved('cost line', await ems.addRow('Additional Costs', {'Product': p, 'Cost': cost, ...more})); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
  await c.until(LC, S[key], {'Status': /Draft|Posted|Cancelled/}, 120);
};
const adj = async (id, n, secs = 240) => (await poll(() => api.related(LC, id, ADJ, ['Product', 'Description', 'Cost Line', 'Additional Landed Cost', 'Original Value', 'New Value', 'Quantity']), v => v && v.length === n, secs)) || [];
const shares = (l, svc) => ['lamp', 'cable', 'bolt'].map(p => l.filter(x => x.Product === N[p] && `${x['Cost Line']} ${x.Description}`.includes(N[svc])).map(x => num(x['Additional Landed Cost'])).join('&'));
const press1 = async (c, id, name) => { await sleep(5000); await ems.open(LC, id); await press(c, name); };
const compute = async (c, id, n) => { await press1(c, id, 'Compute'); return adj(id, n); };
const post = async (c, id) => { if ((await api.get(LC, id, ['Status'])).Status !== 'Posted') await press1(c, id, 'Validate'); await c.until(LC, id, {'Status': 'Posted'}, 360); };
const lamps = async (c, v) => { for (const [k, x] of Object.entries(v)) await moveIs(c, `receipt, ${k}`, S.impr, N[k], x); };
await T.step(7, async c => {
  T.need('lc1'); await ship(c, 'd1', N.lamp, 4); await moveIs(c, 'delivery of 4 lamps', S.d1, N.lamp, -70.13);
  await lc(c, 'lc2', {'Apply On': 'Transfers', 'Transfers': [S.imprNo]}, [[N.freight, 20, {'Apply On': [N.lamp]}]]);
  let l = await adj(S.lc2, 1, 1); if (l.length !== 1) l = await compute(c, S.lc2, 1); c.eq('only the lamp gets a share', l.map(x => x.Product + ' ' + num(x['Additional Landed Cost'])).join(';'), `${N.lamp} 20`);
  await post(c, S.lc2); await prodIs(c, 'lamp', {'On Hand': 6, 'Total Value': 117.2, 'Cost': 19.53}); await lamps(c, {cable: 108.33, bolt: 159.34}); await lineValue(c, N.lamp, 117.2);
}, {limit: 1500});
await T.step(8, async c => {
  T.need('lc2'); await lc(c, 'lc3', {'Apply On': 'Transfers', 'Transfers': [S.imprNo]}, [[N.freight, -50]]);
  let l = await adj(S.lc3, 3, 1); if (l.length !== 3) l = await compute(c, S.lc3, 3); c.eq('shares for lamp,cable,bolt', shares(l, 'freight').join(), '-10,-30,-10');
  await post(c, S.lc3); await lamps(c, {lamp: 185.33, cable: 78.33, bolt: 149.34});
  S.je3 = S.je3 || await born(LC, S.lc3, 'Journal Entry', [], 240); await c.until('Invoices', T.need('je3'), {'Status': 'Posted'}, 240);
  await c.lines('Invoices', S.je3, 'Items', [{'Account': /^260400/, 'Debit': zero, 'Credit': 10}, {'Account': /^610800/, 'Debit': 10, 'Credit': zero}], {secs: 120});
}, {limit: 1200});
await T.step(9, async c => {
  T.need('lc3'); await lc(c, 'lc4', {'Apply On': 'Transfers'}, [[N.freight, 5]]);
  if ((await api.get(LC, S.lc4, ['Status'])).Status === 'Draft') {
    await press1(c, S.lc4, 'Compute'); const m = await poll(() => api.get(LC, S.lc4, ['Message']), v => v && /transfer/i.test(v.Message), 240); c.eq('Compute is refused', m && m.Message, /choose the transfers/i);
    await press1(c, S.lc4, 'Validate'); await sleep(15000); await c.rec(LC, S.lc4, {'Status': 'Draft', 'Message': /choose the transfers/i});
    await press1(c, S.lc4, 'Cancel'); }
  await c.until(LC, S.lc4, {'Status': 'Cancelled'}, 240); await ems.open(LC, S.lc4); const b = await names(); c.eq('buttons on a cancelled one', b.join(', '), '');
  const s = await ems.state('Date'); c.ok('closed for typing', s.readonly, JSON.stringify(s));
}, {limit: 1200});
await T.step(10, async c => {
  if (!S.bill) { await ems.open(PO, T.need('imppo')); await press(c, 'Create Bill'); S.bill = await born(PO, S.imppo, 'Bills', [], 240); }
  await c.until('Invoices', T.need('bill'), {'Type': 'Vendor Bill'}, 120);
  if ((await api.get('Invoices', S.bill, ['Status'])).Status === 'Draft') {
    await sleep(8000); await ems.open('Invoices', S.bill, 'Bills'); await poll(() => ems.rows('Lines'), l => l && l.length >= 3, 120);
    if (!(await api.related('Invoices', S.bill, 'Lines', ['Product'])).some(x => x.Product === N.freight)) { await fill({'Invoice Date': T.day(0), 'Customer Reference': T.name('IMP-1')}); c.saved('freight line', await ems.addRow('Lines', {'Product': N.freight, 'Quantity': 1, 'Unit Price': 25})); c.saved('bill', await ems.save()); await sleep(10000); }
    await c.lines('Invoices', S.bill, 'Lines', [{'Product': N.lamp, 'Landed Costs': /^(0|off|)$/i}, {'Product': N.cable, 'Landed Costs': /^(0|off|)$/i}, {'Product': N.bolt, 'Landed Costs': /^(0|off|)$/i}, {'Product': N.freight, 'Landed Costs': /^(1|on)$/i, 'Unit Price': 25}], {secs: 120});
    await ems.reload(); await press(c, 'Confirm'); }
  await c.until('Invoices', S.bill, {'Status': 'Posted'}, 240);
  if (!S.lc5) { await sleep(6000); await ems.open('Invoices', S.bill, 'Bills'); await press(c, 'Create Landed Costs'); S.lc5 = await born('Invoices', S.bill, 'Landed Costs', [], 240); }
  await c.until(LC, T.need('lc5'), {'Status': 'Draft', 'Transfers': new RegExp(S.imprNo.replace(/\//g, '\\/')), 'Vendor Bill': v => !!v}, 180);
  await c.lines(LC, S.lc5, 'Additional Costs', [{'Product': N.freight, 'Cost': 25}], {secs: 90});
  const vb = await api.related(LC, S.lc5, 'Vendor Bill', []); c.eq('Vendor Bill is this bill', vb[0] && vb[0]._rowid, S.bill);
}, {limit: 1200});
await T.step(11, async c => {
  T.need('lc5'); if ((await api.get(LC, S.lc5, ['Status'])).Status === 'Draft') await press1(c, S.lc5, 'Cancel'); await c.until(LC, S.lc5, {'Status': 'Cancelled'}, 240);
  await sleep(10000); await lamps(c, {lamp: 185.33, cable: 78.33, bolt: 149.34});
}, {limit: 1200});
