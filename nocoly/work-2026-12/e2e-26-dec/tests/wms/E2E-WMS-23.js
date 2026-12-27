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
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 360); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 360); };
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
  const r = await giveBack(c, from, key); await c.until(TR, r, {'Status': /Draft|Done/}, 90); await c.lines(TR, r, 'Operations', [{'Product': name}], {secs: 90});
  if ((await status(r)) !== 'Done') { const d = async () => num((await api.get(SM, (await opOf(r, name))._rowid, ['Demand'])).Demand); await sleep(3000); await ems.open(TR, r); if (await d() !== qty) { await press(c, 'Clear'); await poll(d, q => q === 0, 60); await ems.reload(); await editLine(c, 'Operations', SM, name, {'Demand': qty}); await ems.reload(); } await press(c, 'Validate'); await c.until(TR, r, {'Status': 'Done'}, 360); }
};
const moveIs = async (c, label, t, name, value, secs = 300) => { const m = await moveId(t, name); const v = await c.until(SM, m, {'Value': value}, secs); c.saw(`${label}: Value ${v.Value}`); return m; };
const prodIs = async (c, key, want, secs = 240) => c.until(PV, T.need(key + 'V'), want, secs);
// the stock lines of a product inside the warehouses
const insideQ = x => !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location);
const quants = async name => (await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Value', 'Owner'])).filter(x => x.Product === name && insideQ(x));
const lineValue = async (c, name, want, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = Math.round((await quants(name)).reduce((a, x) => a + num(x.Value), 0) * 100) / 100; if (v === want || Date.now() - t0 > secs * 1000) break; } c.eq(`Value of the stock lines of ${short(name)}`, v, want); };
S.names = S.names || {scanR: T.name('Scan receipts'), scanD: T.name('Scan deliveries'), torch: T.name('torch'), paint: T.name('paint pot'), p1: T.name('P-1'), p2: T.name('P-2')}; const N = S.names;
S.bc = S.bc || {torch: T.code('torch', 13, '0123456789'), scanR: 'SCR' + T.code('scr', 8, '0123456789'), scanD: 'SCD' + T.code('scd', 8, '0123456789'), mark: T.code('mark', 3, 'ABCDEFGHJKLMNPQRSTUVWXYZ')};
const files = async id => { try { return JSON.parse((await api.get(TR, id, ['Printed Documents']))['Printed Documents'] || '[]'); } catch (e) { return []; } };
const fileCount = async (c, id, n, label) => { const f = await poll(() => files(id), v => v.length >= n, 180) || []; c.eq(label, f.length, n); return f; };
// HAP searches only the first five words of a name: the operation type is typed by its own words and picked by its full name
const pickType = async name => { const { loc } = await ems.item('Operation Type'), sel = loc.locator('.hap-select').first(); for (let i = 0; ; i++) { await sel.click(); await sleep(500); await sel.locator('input').first().fill(name.replace(/^TEST \S+ WMS\S* (?:r\d+ )?/, '')); await ems.idle(900, 9000); const o = ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').filter({hasText: name}).first(); try { await o.scrollIntoViewIfNeeded({timeout: 15000}); await o.click(); break; } catch (e) { await ems.closePop().catch(() => {}); if (i > 2) throw e; await sleep(4000); } } await sleep(800); };
const newTransfer = async (c, type, contact, lines) => { await fresh(TR, 'All Transfers'); await pickType(type); await fill({'Contact': contact}); await ems.idle(500, 4000); for (const [p, q] of lines) await newLine(OPS, MOVE, async () => { await fill({'Product': p, 'Demand': q}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; }); const r = await ems.submit(); c.saved('transfer', r); return r.rowId; };
await T.step(1, async c => {
  for (const [k, type, prefix, from, to] of [['scanR', 'Receipt', `${B.MA}/SCR${S.bc.mark}/`, 'Vendors', stAt()], ['scanD', 'Delivery', `${B.MA}/SCD${S.bc.mark}/`, stAt(), 'Customers']]) {
    if (!S[k]) { const r = await create(OT, {'Operation Type': N[k], 'Type of Operation': type, 'Sequence Prefix': prefix, 'Warehouse': B.main, 'Barcode': S.bc[k], 'Source Location': from, 'Destination Location': to}, 'Operation Types'); c.saved(N[k], r); S[k] = r.rowId; } }
  await prod(c, 'torch', {'Category': B.hardware, 'Cost': 5, 'Sales Price': 15}); await prod(c, 'paint', {'Category': B.hardware, 'Cost': 1, 'Sales Price': 1, 'Tracking': 'By Lots'});
  if ((await api.get(PV, S.torchV, ['Barcode'])).Barcode !== S.bc.torch) { await ems.open(PV, S.torchV); c.saved('barcode of the torch', await ems.edit(PV, S.torchV, {'Barcode': S.bc.torch})); }
  if (!S.r1) S.r1 = await newTransfer(c, N.scanR, B.supplier, [[N.torch, 6], [N.paint, 10]]);
  await toDo(c, T.need('r1'));
  const lines = async () => await Promise.all((await api.related(TR, S.r1, DET, ['Product'])).filter(x => x.Product === N.paint).map(x => api.get(LINE, x._rowid, ['Quantity', 'Lot/Serial Number Name'])));
  if (!(await lines()).some(x => x['Lot/Serial Number Name'] === N.p2)) { await sleep(5000); await ems.open(TR, S.r1); if (!(await lines()).some(x => x['Lot/Serial Number Name'] === N.p1)) await editLine(c, DET, LINE, N.paint, {'Quantity': 5, 'Lot/Serial Number Name': N.p1}); await newLine(DET, LINE, async () => { await fill({'Product': N.paint, 'Quantity': 5, 'Lot/Serial Number Name': N.p2}); const r = await ems.submit(); c.saved('second lot line', r); return r; }); }
  await sleep(8000); c.eq('lots on the receipt', (await lines()).map(x => `${num(x.Quantity)} ${x['Lot/Serial Number Name']}`).sort().join(' ; '), [`5 ${N.p1}`, `5 ${N.p2}`].sort().join(' ; '));
  const prints = [['products', {'Labels Of': 'Products', 'Label Format': '4 x 12 with price', 'Quantity to Print': 'Operation Quantities'}], ['one per lot', {'Labels Of': 'Lots/Serial Numbers', 'Lot Label Format': '4 x 12 - One per lot/SN'}], ['one per unit', {'Labels Of': 'Lots/Serial Numbers', 'Lot Label Format': '4 x 12 - One per unit'}]];
  for (let i = (await files(S.r1)).length; i < 3; i++) {
    const [label, v] = prints[i]; await sleep(7000); await ems.open(TR, S.r1); await ems.press('Print Labels', {confirm: false}); await sleep(2000); await ems.fill(v); await sleep(1500);
    if (i === 1) { const w = (await ems.page.locator('.hap-modal:visible').last().innerText()).replace(/\s+/g, ' '); c.not('for lots no quantity is asked', w, 'Quantity to Print'); }
    c.saved(`print ${label}`, await ems.submit()); await fileCount(c, S.r1, i + 1, `files after the print of ${label}`);
  }
  await fileCount(c, S.r1, 3, 'Printed Documents of R1 has three files');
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
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 360); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 360); };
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
  const r = await giveBack(c, from, key); await c.until(TR, r, {'Status': /Draft|Done/}, 90); await c.lines(TR, r, 'Operations', [{'Product': name}], {secs: 90});
  if ((await status(r)) !== 'Done') { const d = async () => num((await api.get(SM, (await opOf(r, name))._rowid, ['Demand'])).Demand); await sleep(3000); await ems.open(TR, r); if (await d() !== qty) { await press(c, 'Clear'); await poll(d, q => q === 0, 60); await ems.reload(); await editLine(c, 'Operations', SM, name, {'Demand': qty}); await ems.reload(); } await press(c, 'Validate'); await c.until(TR, r, {'Status': 'Done'}, 360); }
};
const moveIs = async (c, label, t, name, value, secs = 300) => { const m = await moveId(t, name); const v = await c.until(SM, m, {'Value': value}, secs); c.saw(`${label}: Value ${v.Value}`); return m; };
const prodIs = async (c, key, want, secs = 240) => c.until(PV, T.need(key + 'V'), want, secs);
// the stock lines of a product inside the warehouses
const insideQ = x => !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location);
const quants = async name => (await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Value', 'Owner'])).filter(x => x.Product === name && insideQ(x));
const lineValue = async (c, name, want, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = Math.round((await quants(name)).reduce((a, x) => a + num(x.Value), 0) * 100) / 100; if (v === want || Date.now() - t0 > secs * 1000) break; } c.eq(`Value of the stock lines of ${short(name)}`, v, want); };
const N = S.names;
const files = async id => { try { return JSON.parse((await api.get(TR, id, ['Printed Documents']))['Printed Documents'] || '[]'); } catch (e) { return []; } };
const cp = process.getBuiltinModule('child_process');
// the text of a label file: its lines, and the pictures (bar codes) in it
const read = async (a, i) => { const p = `${ems.dir}/${T.id}-label-${i}${a.ext}`, w = ems.page.waitForEvent('download', {timeout: 45000}); await ems.page.evaluate(([h, n]) => { const x = document.createElement('a'); x.href = h; x.download = n; x.target = '_blank'; document.body.appendChild(x); x.click(); x.remove(); }, [a.downloadUrl || a.viewUrl, `label${i}${a.ext}`]); await (await w).saveAs(p);
  const x = cp.execFileSync('unzip', ['-p', p, 'word/document.xml'], {maxBuffer: 2e7}).toString(); return {name: a.originalFilename, lines: x.replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '').split('\n').map(s => s.trim()).filter(Boolean), pictures: (x.match(/<w:drawing/g) || []).length}; };
const count = (f, v) => f.lines.filter(l => l === v).length;
await T.step(2, async c => {
  const f = await files(T.need('r1')); c.eq('files', f.length, 3); const d = []; for (let i = 0; i < f.length; i++) d.push(await read(f[i], i));
  const prod = d.find(x => x.lines.includes(N.torch)), lots = d.filter(x => !x.lines.includes(N.torch)).sort((a, b) => a.pictures - b.pictures);
  c.ok('the product labels', !!prod && lots.length === 2, d.map(x => x.name).join(', '));
  c.eq('torch labels, their prices, paint labels, their prices', [count(prod, N.torch), count(prod, 'RM 15.00'), count(prod, N.paint), count(prod, 'RM 1.00')].join(), '6,6,10,10');
  c.eq('bar codes on the product labels (the torch only)', prod.pictures, 6);
  c.eq('one per lot: P-1, P-2, bar codes', [count(lots[0], N.p1), count(lots[0], N.p2), lots[0].pictures].join(), '1,1,2');
  c.eq('one per unit: P-1, P-2, bar codes', [count(lots[1], N.p1), count(lots[1], N.p2), lots[1].pictures].join(), '5,5,10');
}, {limit: 400});
const LP = 'Label Prints';
const rowsOf = async id => (await api.find('Label Sheet Rows', '', ['Row', 'Name 1', 'Name 2', 'Price 1'], {where: {'Label Print': id}, pageSize: 20}));
const byHand = async (c, key, format) => { if (!S[key]) { await fresh(LP, 'All'); await fill({'Labels Of': 'Products', 'Products': [N.torch], 'Quantity to Print': 'Custom'}); await fill({'Copies': 3, 'Format': format}); const r = await ems.submit(); c.saved(`label print ${format}`, r); S[key] = r.rowId; } };
await T.step(3, async c => {
  await byHand(c, 'lp', '2 x 7 with price'); await c.until(LP, S.lp, {'Message': /3 label/i}, 180);
  const count2 = async () => { const r = await poll(() => rowsOf(S.lp), v => v && v.length >= 2, 90) || []; return r.sort((a, b) => num(a.Row) - num(b.Row)).map(x => [x['Name 1'], x['Name 2']].filter(Boolean).length).join(' + '); };
  c.eq('labels per row', await count2(), '2 + 1');
  S.t3 = S.t3 || (await api.get(LP, S.lp, ['Last Modified Time']))['Last Modified Time']; await sleep(5000); await ems.open(LP, S.lp); await press(c, 'Print'); await sleep(30000); c.eq('rows after the second Print', (await rowsOf(S.lp)).length, 2); c.eq('labels per row after it', await count2(), '2 + 1');
  await byHand(c, 'zpl', 'ZPL Labels with price'); const z = await poll(() => api.get(LP, S.zpl, ['ZPL', 'Label File', 'Message']), v => v && v.ZPL, 180) || {};
  c.ok('label code with name, price and bar code', String(z.ZPL).includes(N.torch) && String(z.ZPL).includes('RM 15.00') && String(z.ZPL).includes(S.bc.torch) && /\^XA/.test(z.ZPL), String(z.ZPL).slice(0, 200)); c.ok('no file', !z['Label File'] || z['Label File'] === '[]', String(z['Label File']).slice(0, 80));
}, {limit: 600});
await T.step(4, async c => {
  if ((await status(T.need('r1'))) !== 'Done') { await ems.open('Operation Types', T.need('scanR')); c.saved('automatic labels', await ems.edit('Operation Types', S.scanR, {'Product Labels': 'on', 'Lot and Serial Labels': 'on'})); await sleep(3000); await ems.reload(); c.saved('their formats', await ems.edit('Operation Types', S.scanR, {'Product Label Format': '4 x 12 with price', 'Lot/Serial Label Format': '4 x 12 - One per lot/SN'})); }
  await c.rec('Operation Types', S.scanR, {'Product Labels': 'on', 'Lot and Serial Labels': 'on', 'Product Label Format': '4 x 12 with price', 'Lot/Serial Label Format': '4 x 12 - One per lot/SN'});
  await done(c, S.r1); const f = await poll(() => files(S.r1), v => v.length >= 5, 240) || []; c.eq('two more files by themselves', f.length, 5); c.saw('files: ' + f.map(x => x.originalFilename).join(', '));
  await prodIs(c, 'torch', {'On Hand': 6}); await prodIs(c, 'paint', {'On Hand': 10});
}, {limit: 900});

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
const toDo = async (c, id, want = 'Ready') => { if ((await status(id)) === 'Draft') { await ems.open(TR, id); await press(c, 'Mark as To Do'); } await c.until(TR, id, {'Status': want}, 360); };
const done = async (c, id) => { if ((await status(id)) !== 'Done') { await ems.open(TR, id); await press(c, 'Validate'); } await c.until(TR, id, {'Status': 'Done'}, 360); };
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
  const r = await giveBack(c, from, key); await c.until(TR, r, {'Status': /Draft|Done/}, 90); await c.lines(TR, r, 'Operations', [{'Product': name}], {secs: 90});
  if ((await status(r)) !== 'Done') { const d = async () => num((await api.get(SM, (await opOf(r, name))._rowid, ['Demand'])).Demand); await sleep(3000); await ems.open(TR, r); if (await d() !== qty) { await press(c, 'Clear'); await poll(d, q => q === 0, 60); await ems.reload(); await editLine(c, 'Operations', SM, name, {'Demand': qty}); await ems.reload(); } await press(c, 'Validate'); await c.until(TR, r, {'Status': 'Done'}, 360); }
};
const moveIs = async (c, label, t, name, value, secs = 300) => { const m = await moveId(t, name); const v = await c.until(SM, m, {'Value': value}, secs); c.saw(`${label}: Value ${v.Value}`); return m; };
const prodIs = async (c, key, want, secs = 240) => c.until(PV, T.need(key + 'V'), want, secs);
// the stock lines of a product inside the warehouses
const insideQ = x => !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location);
const quants = async name => (await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Value', 'Owner'])).filter(x => x.Product === name && insideQ(x));
const lineValue = async (c, name, want, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = Math.round((await quants(name)).reduce((a, x) => a + num(x.Value), 0) * 100) / 100; if (v === want || Date.now() - t0 > secs * 1000) break; } c.eq(`Value of the stock lines of ${short(name)}`, v, want); };
const N = S.names;
// HAP searches only the first five words of a name: the operation type is typed by its own words and picked by its full name
const pickType = async name => { const { loc } = await ems.item('Operation Type'), sel = loc.locator('.hap-select').first(); for (let i = 0; ; i++) { await sel.click(); await sleep(500); await sel.locator('input').first().fill(name.replace(/^TEST \S+ WMS\S* (?:r\d+ )?/, '')); await ems.idle(900, 9000); const o = ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').filter({hasText: name}).first(); try { await o.scrollIntoViewIfNeeded({timeout: 15000}); await o.click(); break; } catch (e) { await ems.closePop().catch(() => {}); if (i > 2) throw e; await sleep(4000); } } await sleep(800); };
const newTransfer = async (c, type, contact, lines) => { await fresh(TR, 'All Transfers'); await pickType(type); await fill({'Contact': contact}); await ems.idle(500, 4000); for (const [p, q] of lines) await newLine(OPS, MOVE, async () => { await fill({'Product': p, 'Demand': q}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; }); const r = await ems.submit(); c.saved('transfer', r); return r.rowId; };
const stationId = async () => (await api.find('Barcode', '', ['Station', 'Warehouse'], {where: {'Warehouse': T.from('E2E-WMS-01').main}, pageSize: 10}))[0]._rowid;
const frame = async () => (await ems.item('Scan Screen')).loc.frameLocator('iframe').first();
const screen = async () => (await (await frame()).locator('body').innerText({timeout: 10000}).catch(() => '')).replace(/\s+/g, ' ').trim();
const openStation = async () => { await ems.open('Barcode', await stationId()); await poll(screen, t => /Count Inventory/.test(t) && !/…/.test(t), 90); };
// scan: the code typed into the field, then Enter; then wait until the screen stands still
const calmScreen = async (secs = 60) => { let last = '', since0 = Date.now(), t = ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1000)) { t = await screen(); if (t !== last) { last = t; since0 = Date.now(); } else if (Date.now() - since0 >= 5000) break; } return t; };
const scan = async code => { const f = await frame(), i = f.locator('input[placeholder^="Scan a barcode"]'); await i.fill(code, {timeout: 30000}); await i.press('Enter'); await sleep(1500); return calmScreen(); };
const tap = async name => { const f = await frame(), b = f.getByRole('button', {name}).first(); await b.click({timeout: 20000}); await sleep(1500); return calmScreen(); };
const shelfCode = () => T.from('E2E-WMS-01').code_shelfBarcode, A = () => shelf('shelfA');
const hand9 = async (c, n) => { await c.until(PV, S.torchV, {'On Hand': n}, 180); };
await T.step(5, async c => {
  if (!S.r2) S.r2 = await newTransfer(c, N.scanR, B.supplier, [[N.torch, 6]]); await toDo(c, T.need('r2')); S.r2no = await ref(S.r2);
  await openStation(); const t = await screen(); c.saw('first screen: ' + t.slice(0, 700));
  c.eq('open transfers of Scan receipts', (t.match(new RegExp(N.scanR + ' Barcode ' + S.bc.scanR + ' (\\d+) to process')) || [])[1], '1');
  c.eq('open transfers of Scan deliveries', (t.match(new RegExp(N.scanD + ' Barcode ' + S.bc.scanD + ' (\\d+) to process')) || [])[1], '0');
  const codes = (t.match(/Barcode (\S+) \d+ to process/g) || []).map(x => x.split(' ')[1]); const types = await api.find('Operation Types', '', ['Barcode', 'Warehouse'], {where: {'Warehouse': T.from('E2E-WMS-01').main}, pageSize: 100}); const own = new Set(types.map(x => x.Barcode)); c.ok('only operation types of [Main]', codes.length && codes.every(x => own.has(x)), codes.join(' '));
  c.has('Batch Transfers is offered', t, 'Batch Transfers'); c.has('Count Inventory is offered', t, 'Count Inventory');
}, {limit: 600});
await T.step(6, async c => {
  T.need('r2no'); await openStation(); let t = await scan(S.r2no); c.has('R2 opens', t, S.r2no); c.saw('opened: ' + t.slice(0, 400));
  for (let i = 1; i <= 3; i++) { t = await scan(S.bc.torch); c.ok(`counts ${i} of 6`, new RegExp(`\\b${i} ?/ ?6\\b`).test(t), t.slice(0, 300)); }
  t = await scan(shelfCode()); c.saw('after the shelf: ' + t.slice(0, 500)); c.has('the destination is Shelf A', t, N.shelfA || T.from('E2E-WMS-01').names.shelfA); await ems.shot('station-r2');
  await sleep(5000); c.eq('nothing posted yet', await status(S.r2), 'Ready'); await hand9(c, 6);
}, {limit: 600});
await T.step(7, async c => {
  await prod(c, 'brush', {'Category': B.hardware, 'Cost': 1}); S.bc.brush = S.bc.brush || T.code('brush', 13, '0123456789'); S.bc = {...S.bc};
  if ((await api.get(PV, S.brushV, ['Barcode'])).Barcode !== S.bc.brush) { await ems.open(PV, S.brushV); c.saved('barcode of the other product', await ems.edit(PV, S.brushV, {'Barcode': S.bc.brush})); }
  const lines = async () => (await api.related(TR, S.r2, DET, ['Product'])).length, had = await lines();
  await openStation(); await scan(S.r2no); let t = await scan('NOSUCHCODE'); c.eq('the unknown code is said', t, /Unknown barcode: NOSUCHCODE/);
  t = await scan(S.bc.brush); c.saw('after the other product: ' + t.slice(0, 500)); c.eq('the product is said not to be on the transfer', t, /not (on|in|part of) (this|the) transfer|not expected/i); await ems.shot('station-other');
  c.ok('the quantity stays 3 of 6', /\b3 ?\/ ?6\b/.test(t), t.slice(0, 300)); await sleep(5000); c.eq('no line is added', await lines(), had); c.not('the other product is not listed', t.split('Scan a')[0], N.brush || 'brush 0');
}, {limit: 600});
await T.step(8, async c => {
  T.need('r2no'); if ((await status(S.r2)) !== 'Done') { await ems.open(TR, S.r2); await press(c, 'Validate'); const b = await poll(async () => { await ems.reload(); return (await names()).includes('Create Backorder'); }, v => v, 120); c.ok('the form asks', b, (await names()).join(', ')); c.eq('nothing is posted before the answer', await status(S.r2), v => v !== 'Done'); await hand9(c, 6); await press(c, 'Create Backorder'); }
  await c.until(TR, S.r2, {'Status': 'Done'}, 240); await hand9(c, 9);
  const q = (await quants(N.torch)).filter(x => num(x['On Hand'])); c.eq('torches by place', q.map(x => `${x.Location} ${num(x['On Hand'])}`).sort().join(' ; '), [`${stAt()} 6`, `${A()} 3`].sort().join(' ; '));
  S.r3 = S.r3 || await born(TR, S.r2, 'Backorder', [], 180); if (!S.r3) { const x = (await api.find(TR, '', ['Reference', 'Backorder Of'], {where: {'Operation Type': S.scanR}, pageSize: 20})).find(y => y['Backorder Of'] === S.r2no); S.r3 = x && x._rowid; }
  c.ok('there is a backorder', !!S.r3); S.r3no = await ref(T.need('r3')); await c.lines(TR, S.r3, OPS, [{'Product': N.torch, 'Demand': 3}], {secs: 60});
}, {limit: 900});
await T.step(9, async c => {
  T.need('r3no'); if ((await status(S.r3)) !== 'Done') { await c.until(TR, S.r3, {'Status': 'Ready'}, 180); await openStation(); let t = await scan(S.r3no); c.has('R3 opens', t, S.r3no); for (let i = 0; i < 3; i++) t = await scan(S.bc.torch); t = await scan(shelfCode()); c.ok('3 of 3', /\b3 ?\/ ?3\b/.test(t), t.slice(0, 300)); t = await tap(/^Validate/); c.saw('after Validate: ' + t.slice(0, 300)); c.not('no question', t, 'Create Backorder'); }
  await c.until(TR, S.r3, {'Status': 'Done'}, 300); await hand9(c, 12);
  const q = (await quants(N.torch)).filter(x => x.Location === A()); c.eq('torches on Shelf A', q.reduce((a, x) => a + num(x['On Hand']), 0), 6);
}, {limit: 900});
