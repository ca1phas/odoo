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
S.names = S.names || {vendor: T.name('Bolt vendor'), avg: T.name('Average cost'), fif: T.name('First in'), abolt: T.name('average bolt'), fbolt: T.name('fifo bolt'), nut: T.name('average nut'), sbolt: T.name('standard bolt')}; const N = S.names;
await T.step(1, async c => {
  if (!S.vendor) { const r = await create('Contacts', {'Name': N.vendor, 'Country': 'Malaysia'}, 'Vendors'); c.saved('vendor', r); S.vendor = r.rowId; }
  for (const [k, m] of [['avg', 'Average Cost (AVCO)'], ['fif', 'First In First Out (FIFO)']]) { if (!S[k]) { const r = await create('Product Categories', {'Name': N[k], 'Costing Method': m, 'Inventory Valuation': 'Periodic (at closing)'}, 'Categories'); c.saved(k, r); S[k] = r.rowId; } await c.rec('Product Categories', S[k], {'Costing Method': m, 'Inventory Valuation': 'Periodic (at closing)'}); }
  await prod(c, 'abolt', {'Category': N.avg});
  await buy(c, 'a1', N.vendor, [[N.abolt, 10, 10]]);
  await moveIs(c, 'first receipt', S.a1r, N.abolt, 100); await prodIs(c, 'abolt', {'Cost': 10, 'On Hand': 10, 'Total Value': 100});
  await buy(c, 'a2', N.vendor, [[N.abolt, 10, 14]]);
  await moveIs(c, 'second receipt', S.a2r, N.abolt, 140); await prodIs(c, 'abolt', {'Cost': 12, 'On Hand': 20, 'Total Value': 240}); await lineValue(c, N.abolt, 240);
}, {limit: 1500});
await T.step(2, async c => {
  if (!S.bill) { await ems.open(PO, T.need('a2po')); await press(c, 'Create Bill'); S.bill = await born(PO, S.a2po, 'Bills'); }
  await c.until('Invoices', T.need('bill'), {'Type': 'Vendor Bill', 'Status': /Draft|Posted/, 'Untaxed Amount': v => true}, 90);
  if ((await api.get('Invoices', S.bill, ['Status'])).Status === 'Draft') { await sleep(6000); await ems.open('Invoices', S.bill, 'Bills'); if (num((await api.get('Invoices', S.bill, ['Untaxed Amount']))['Untaxed Amount']) !== 160) { await poll(() => ems.rows('Lines'), l => l && l.length, 120); await ems.fill({'Invoice Date': T.day(0), 'Customer Reference': T.name('BILL-A2')}); c.saved('price 16.00', await ems.editRow('Lines', 1, {'Unit Price': 16})); c.saved('bill with date and new price', await ems.save()); await sleep(5000); await ems.reload(); }
    else if (!(await api.get('Invoices', S.bill, ['Invoice Date']))['Invoice Date']) { await ems.fill({'Invoice Date': T.day(0)}); c.saved('bill date', await ems.save()); await ems.reload(); }
    await press(c, 'Confirm'); }
  await c.until('Invoices', S.bill, {'Status': 'Posted', 'Untaxed Amount': 160}, 120);
  await moveIs(c, 'second receipt after the bill', S.a2r, N.abolt, 160); await prodIs(c, 'abolt', {'Cost': 13, 'Total Value': 260}); await lineValue(c, N.abolt, 260); S.billed = 1;
}, {limit: 1500});
await T.step(3, async c => {
  T.need('billed'); await ship(c, 'ad1', N.abolt, 5); await moveIs(c, 'delivery', S.ad1, N.abolt, -65); await prodIs(c, 'abolt', {'On Hand': 15, 'Total Value': 195, 'Cost': 13});
  await back(c, 'aret', S.ad1, N.abolt, 2); await moveIs(c, 'return', S.aret, N.abolt, 26); await prodIs(c, 'abolt', {'On Hand': 17, 'Total Value': 221, 'Cost': 13}); await lineValue(c, N.abolt, 221);
}, {limit: 1500});
await T.step(4, async c => {
  T.need('aret'); const q = (await quants(N.abolt)).find(x => x.Location === stAt()); c.ok('stock line in MA/Stock', !!q, JSON.stringify(q)); S.aq = S.aq || q._rowid;
  if (num((await api.get('Stock', S.aq, ['On Hand']))['On Hand']) === 17) { await ems.open('Stock', S.aq); c.saved('Count 16', await push('Count', {fill: {'Counted': 16}})); await sleep(3000); await ems.open('Stock', S.aq); await press(c, 'Apply'); }
  await c.until('Stock', S.aq, {'On Hand': 16}, 90); await prodIs(c, 'abolt', {'On Hand': 16, 'Total Value': 208, 'Cost': 13});
  if (!S.scrap) { const r = await create('Scrap', {'Product': N.abolt, 'Quantity': 1, 'Source Location': stAt(), 'Scrap Reason': B.forklift}, 'Scrap Orders'); c.saved('scrap', r); S.scrap = r.rowId; }
  if ((await api.get('Scrap', S.scrap, ['Status'])).Status !== 'Done') { await ems.open('Scrap', S.scrap); await press(c, 'Confirm'); }
  await c.until('Scrap', S.scrap, {'Status': 'Done', 'Source Location': stAt()}, 90); await prodIs(c, 'abolt', {'On Hand': 15, 'Total Value': 195, 'Cost': 13}); await lineValue(c, N.abolt, 195);
  const sm = await api.related('Scrap', S.scrap, 'Stock Move', ['Product']); if (sm[0]) await c.until(SM, sm[0]._rowid, {'Value': -13}, 90); else c.ok('the scrap has a stock move', false, 'none');
  // since 27 Dec a scrap goes to Inventory adjustment too (INVENTORY-2026-12-16.md): the count has an Inventory Reference, the scrap names its Scrap operation
  const gone = (await api.find(SM, '', ['Value', 'Destination Location', 'Inventory Reference', 'Scrap operation'], {where: {'Product': S.aboltV}, pageSize: 50})).filter(x => x['Destination Location'] === 'Inventory adjustment'), sum = l => l.reduce((a, x) => a + num(x.Value), 0), lost = gone.filter(x => x['Scrap operation']), counts = gone.filter(x => !x['Scrap operation']);
  c.eq('moves to Inventory adjustment', gone.length, 2); c.eq('the count is worth', sum(counts), -13); c.eq('reference of the count', counts.map(x => x['Inventory Reference']).join(', '), 'Physical Inventory Count'); c.eq('the scrap is worth', sum(lost), -13);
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
const N = S.names;
await T.step(5, async c => {
  await prod(c, 'fbolt', {'Category': N.fif});
  await buy(c, 'f1', N.vendor, [[N.fbolt, 10, 10]]); await moveIs(c, 'first receipt', S.f1r, N.fbolt, 100); await prodIs(c, 'fbolt', {'Cost': 10, 'On Hand': 10});
  await buy(c, 'f2', N.vendor, [[N.fbolt, 10, 20]]); await moveIs(c, 'second receipt', S.f2r, N.fbolt, 200); await prodIs(c, 'fbolt', {'Cost': 15, 'On Hand': 20, 'Total Value': 300});
  await ship(c, 'fd1', N.fbolt, 12); await moveIs(c, 'delivery of 12', S.fd1, N.fbolt, -140); await prodIs(c, 'fbolt', {'Cost': 20, 'On Hand': 8, 'Total Value': 160}); await lineValue(c, N.fbolt, 160);
}, {limit: 1500});
await T.step(6, async c => {
  await back(c, 'fret', S.fd1, N.fbolt, 3); await moveIs(c, 'return of 3', S.fret, N.fbolt, 35); await prodIs(c, 'fbolt', {'On Hand': 11, 'Total Value': 195, 'Cost': 17.73}); await lineValue(c, N.fbolt, 195);
  await ship(c, 'fd2', N.fbolt, 8); await moveIs(c, 'delivery of 8', S.fd2, N.fbolt, -160); await prodIs(c, 'fbolt', {'On Hand': 3, 'Total Value': 35, 'Cost': 11.67}); await lineValue(c, N.fbolt, 35);
  await ems.open(PV, S.fboltV); await ems.tab('Inventory'); await c.form({'Total Value': 35, 'On Hand': 3});
  const raw = await api.get(PV, S.fboltV, ['Total Value']); c.saw('Total Value stored: ' + raw['Total Value']); c.saw('stock lines: ' + JSON.stringify((await quants(N.fbolt)).map(x => [x.Location, x['On Hand'], x.Value])));
}, {limit: 1500});
await T.step(7, async c => {
  await prod(c, 'nut', {'Category': N.avg});
  await buy(c, 'n1', N.vendor, [[N.nut, 10, 15]]); await prodIs(c, 'nut', {'Cost': 15, 'On Hand': 10, 'Total Value': 150});
  await buy(c, 'n2', N.vendor, [[N.nut, 3, 10], [N.nut, 3, 11]]);
  await prodIs(c, 'nut', {'On Hand': 16, 'Total Value': 213, 'Cost': 13.31}); await lineValue(c, N.nut, 213);
  const ops = await api.related(TR, S.n2r, 'Operations', ['Product']), v = []; for (const o of ops) v.push(num((await api.get(SM, o._rowid, ['Value'])).Value)); c.eq('the two lines of the receipt are worth', v.sort((a, b) => a - b).join(' + '), '30 + 33');
}, {limit: 1500});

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
const N = S.names;
const moves = async key => (await api.find(SM, '', ['Value', 'Status', 'Source Location', 'Destination Location'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})).filter(x => x.Status === 'Done');
const sum = l => Math.round(l.reduce((a, x) => a + num(x.Value), 0) * 100) / 100;
const adjust = async () => await api.find('Valuation Adjustments', '', ['Quantity', 'Old Value', 'New Value', 'Adjustment'], {where: {'Product': T.need('sboltV')}, pageSize: 50});
await T.step(8, async c => {
  await prod(c, 'sbolt', {'Category': B.hardware, 'Cost': 8});
  if (!S.sq) { const r = await create('Stock', {'Product': N.sbolt, 'Location': stAt(), 'Counted': 10}, 'Stock'); c.saved('count 10', r); S.sq = r.rowId; }
  if (!num((await api.get('Stock', S.sq, ['On Hand']))['On Hand'])) { await sleep(3000); await ems.open('Stock', S.sq); await press(c, 'Apply'); }
  await c.until('Stock', S.sq, {'On Hand': 10}, 90); await prodIs(c, 'sbolt', {'On Hand': 10, 'Total Value': 80});
  const m = await poll(async () => (await moves('sbolt')), l => l.length === 1 && num(l[0].Value) === 80); c.eq('the count movement is worth', sum(m), 80); S.sm = m[0]._rowid;
  if (num((await api.get('Products', S.sbolt, ['Cost'])).Cost) !== 9) { await ems.open('Products', S.sbolt); c.saved('Cost 9.00', await ems.edit('Products', S.sbolt, {'Cost': 9})); }
  await prodIs(c, 'sbolt', {'Cost': 9, 'Total Value': 90}); await lineValue(c, N.sbolt, 90);
  const a = await poll(adjust); c.eq('one Valuation Adjustments line of', (a || []).map(x => num(x.Adjustment)).join(','), '10'); c.saw('adjustment: ' + JSON.stringify((a || []).map(x => [x.Quantity, x['Old Value'], x['New Value'], x.Adjustment])));
  await c.rec(SM, S.sm, {'Value': 80});
}, {limit: 1500});
await T.step(9, async c => {
  if (!S.own) S.own = await transfer(c, 'Receipts', B.owner, [[N.sbolt, 10]], {'Assign Owner': B.owner});
  await toDo(c, T.need('own')); await done(c, S.own);
  await prodIs(c, 'sbolt', {'On Hand': 20}); await sleep(15000); await prodIs(c, 'sbolt', {'Total Value': 90, 'Cost': 9});
  const q = await quants(N.sbolt); c.eq('stock lines [owner, on hand, value]', q.map(x => `${x.Owner || '-'}|${num(x['On Hand'])}|${num(x.Value)}`).sort().join(' ; '), [`-|10|90`, `${B.owner}|10|0`].sort().join(' ; '));
  const m = await moveId(S.own, N.sbolt), v = await api.get(SM, m, ['Value']); c.eq('the operation has no value', num(v.Value), 0);
  const r = await giveBack(c, S.own, 'ownret'); await c.lines(TR, r, 'Operations', [{'Product': N.sbolt, 'Demand': 10}], {secs: 90});
  if ((await status(r)) !== 'Done') { await sleep(3000); await ems.open(TR, r); await press(c, 'Validate'); } await c.until(TR, r, {'Status': 'Done'}, 360);
  await prodIs(c, 'sbolt', {'On Hand': 10}); await sleep(15000); await prodIs(c, 'sbolt', {'Total Value': 90, 'Cost': 9});
  const q2 = (await quants(N.sbolt)).filter(x => num(x['On Hand']) || num(x.Value)); c.eq('stock lines afterwards', q2.map(x => `${x.Owner || '-'}|${num(x['On Hand'])}|${num(x.Value)}`).join(' ; '), '-|10|90');
  c.eq('the return operation is worth', num((await api.get(SM, await moveId(r, N.sbolt), ['Value'])).Value), 0);
}, {limit: 1500});
await T.step(10, async c => {
  for (const [key, want] of [['abolt', 195], ['fbolt', 35], ['nut', 213], ['sbolt', 90]]) {
    let mv = sum(await moves(key)); if (key === 'sbolt') mv = Math.round((mv + (await adjust()).reduce((a, x) => a + num(x.Adjustment), 0)) * 100) / 100;
    c.eq(`${key}: done movements add up to`, mv, want); await lineValue(c, N[key], want, 20); await prodIs(c, key, {'Total Value': want}, 20);
  }
}, {limit: 1200});
