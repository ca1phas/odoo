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
}, {limit: 1200});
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
}, {limit: 1200});
await T.step(4, async c => {
  if ((await status(T.need('r1'))) !== 'Done') { await ems.open('Operation Types', T.need('scanR')); c.saved('automatic labels', await ems.edit('Operation Types', S.scanR, {'Product Labels': 'on', 'Lot and Serial Labels': 'on'})); await sleep(3000); await ems.reload(); c.saved('their formats', await ems.edit('Operation Types', S.scanR, {'Product Label Format': '4 x 12 with price', 'Lot/Serial Label Format': '4 x 12 - One per lot/SN'})); }
  await c.rec('Operation Types', S.scanR, {'Product Labels': 'on', 'Lot and Serial Labels': 'on', 'Product Label Format': '4 x 12 with price', 'Lot/Serial Label Format': '4 x 12 - One per lot/SN'});
  await done(c, S.r1); const f = await poll(() => files(S.r1), v => v.length >= 5, 240) || []; c.eq('two more files by themselves', f.length, 5); c.saw('files: ' + f.map(x => x.originalFilename).join(', '));
  await prodIs(c, 'torch', {'On Hand': 6}); await prodIs(c, 'paint', {'On Hand': 10});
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
const N = S.names;
// HAP searches only the first five words of a name: the operation type is typed by its own words and picked by its full name
const pickType = async name => { const { loc } = await ems.item('Operation Type'), sel = loc.locator('.hap-select').first(); for (let i = 0; ; i++) { await sel.click(); await sleep(500); await sel.locator('input').first().fill(name.replace(/^TEST \S+ WMS\S* (?:r\d+ )?/, '')); await ems.idle(900, 9000); const o = ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').filter({hasText: name}).first(); try { await o.scrollIntoViewIfNeeded({timeout: 15000}); await o.click(); break; } catch (e) { await ems.closePop().catch(() => {}); if (i > 2) throw e; await sleep(4000); } } await sleep(800); };
const newTransfer = async (c, type, contact, lines) => { await fresh(TR, 'All Transfers'); await pickType(type); await fill({'Contact': contact}); await ems.idle(500, 4000); for (const [p, q] of lines) await newLine(OPS, MOVE, async () => { await fill({'Product': p, 'Demand': q}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; }); const r = await ems.submit(); c.saved('transfer', r); return r.rowId; };
const stationId = async () => (await api.find('Barcode', '', ['Station', 'Warehouse'], {where: {'Warehouse': T.from('E2E-WMS-01').main}, pageSize: 10}))[0]._rowid;
const frame = async () => (await ems.item('Scan Screen')).loc.frameLocator('iframe').first();
const screen = async () => (await (await frame()).locator('body').innerText({timeout: 10000}).catch(() => '')).replace(/\s+/g, ' ').trim();
const openStation = async () => { await ems.open('Barcode', await stationId()); await poll(screen, t => /Count Inventory/.test(t) && !/…/.test(t), 90); };
// scan: the code typed into the field, then Enter; then wait until the screen stands still
const BUSY = /Marking as To Do…|Starting the transfer…|Validating…|Saving…|Loading…/;
const calmScreen = async (secs = 120) => { let last = '', since0 = Date.now(), t = ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1000)) { t = await screen(); if (t !== last || BUSY.test(t)) { last = t; since0 = Date.now(); } else if (Date.now() - since0 >= 5000) break; } return t; };
// a scan made while the station is still working is refused with "Not counted … scan it again": do as it says
const scan = async code => { const f = await frame(), i = f.locator('input[placeholder^="Scan a barcode"]'); let t = ''; for (let n = 0; n < 5; n++) { await i.fill(code, {timeout: 30000}); await i.press('Enter'); await sleep(1500); t = await calmScreen(); if (!t.includes('Not counted: ' + code + '. Please wait')) break; await sleep(4000); } return t; };
const tap = async name => { const f = await frame(), b = f.getByRole('button', {name}).first(); await b.click({timeout: 20000}); await sleep(1500); return calmScreen(); };
const shelfCode = async () => (await api.get('Locations', T.from('E2E-WMS-01').shelfA, ['Barcode Value']))['Barcode Value'], A = () => shelf('shelfA');
const hand9 = async (c, n) => { await c.until(PV, S.torchV, {'On Hand': n}, 180); };
await T.step(5, async c => {
  if (!S.r2) S.r2 = await newTransfer(c, N.scanR, B.supplier, [[N.torch, 6]]); await toDo(c, T.need('r2')); S.r2no = await ref(S.r2);
  await openStation(); const t = await screen(); c.saw('first screen: ' + t.slice(0, 700));
  c.eq('open transfers of Scan receipts', (t.match(new RegExp(N.scanR + ' Barcode ' + S.bc.scanR + ' (\\d+) to process')) || [])[1], '1');
  c.eq('open transfers of Scan deliveries', (t.match(new RegExp(N.scanD + ' Barcode ' + S.bc.scanD + ' (\\d+) to process')) || [])[1], '0');
  const codes = (t.match(/Barcode (\S+) \d+ to process/g) || []).map(x => x.split(' ')[1]); const types = await api.find('Operation Types', '', ['Barcode', 'Warehouse'], {where: {'Warehouse': T.from('E2E-WMS-01').main}, pageSize: 100}); const own = new Set(types.map(x => x.Barcode)); c.ok('only operation types of [Main]', codes.length && codes.every(x => own.has(x)), codes.join(' '));
  c.has('Batch Transfers is offered', t, 'Batch Transfers'); c.has('Count Inventory is offered', t, 'Count Inventory');
}, {limit: 1200});
await T.step(6, async c => {
  T.need('r2no'); await openStation(); let t = await scan(S.r2no); c.has('R2 opens', t, S.r2no); c.saw('opened: ' + t.slice(0, 400));
  for (let i = 1; i <= 3; i++) { t = await scan(S.bc.torch); c.ok(`counts ${i} of 6`, new RegExp(`\\b${i} ?/ ?6\\b`).test(t), t.slice(0, 300)); }
  t = await scan(await shelfCode()); c.saw('after the shelf: ' + t.slice(0, 500)); c.has('the destination is Shelf A', t, N.shelfA || T.from('E2E-WMS-01').names.shelfA); await ems.shot('station-r2');
  await sleep(5000); c.eq('nothing posted yet', await status(S.r2), 'Ready'); await hand9(c, 6);
}, {limit: 1200});
await T.step(7, async c => {
  S.names = {...S.names, brush: S.names.brush || T.name('brush')}; await prod(c, 'brush', {'Category': B.hardware, 'Cost': 1}); S.bc.brush = S.bc.brush || T.code('brush', 13, '0123456789'); S.bc = {...S.bc};
  if ((await api.get(PV, S.brushV, ['Barcode'])).Barcode !== S.bc.brush) { await ems.open(PV, S.brushV); c.saved('barcode of the other product', await ems.edit(PV, S.brushV, {'Barcode': S.bc.brush})); }
  const allow = async v => { await ems.open('Operation Types', S.scanR); c.saved(`Allow Extra Products ${v}`, await ems.edit('Operation Types', S.scanR, {'Allow Extra Products': v})); await sleep(3000); };
  // with Allow Extra Products ticked (the default, as in Odoo) the station adds the product: its message must name it
  if (!S.rx) S.rx = await newTransfer(c, N.scanR, B.supplier, [[N.torch, 1]]); await toDo(c, S.rx);
  if ((await status(S.rx)) !== 'Cancelled') { await openStation(); await scan(await ref(S.rx)); const x = await scan(S.bc.brush); c.saw('with extra products allowed: ' + x.slice(0, 400)); c.eq('the message names the product that was added', (x.match(/Enter (.*?) added \(extra product\)/) || [])[1], /brush/); await ems.shot('station-extra'); await cancel(c, S.rx); }
  // run again after R2 was validated: another receipt with 3 of 6 scanned takes its place
  if ((await status(S.r2)) === 'Done') { if (!S.r7) { S.r7 = await newTransfer(c, N.scanR, B.supplier, [[N.torch, 6]]); await toDo(c, S.r7); await openStation(); await scan(await ref(S.r7)); for (let i = 0; i < 3; i++) await scan(S.bc.torch); } }
  const under = S.r7 || S.r2;
  // the flow wants a refusal: that is what the type does when Allow Extra Products is not ticked
  await allow('off');
  try {
    const lines = async () => (await api.related(TR, under, DET, ['Product'])).length, had = await lines();
    await openStation(); await scan(await ref(under)); let t = await scan('NOSUCHCODE'); c.eq('the unknown code is said', t, /Unknown barcode: NOSUCHCODE/);
    t = await scan(S.bc.brush); c.saw('after the other product: ' + t.slice(0, 500)); c.eq('the product is said not to be on the transfer', t, /is not in this transfer/); await ems.shot('station-other');
    c.ok('the quantity stays 3 of 6', /\b3 ?\/ ?6\b/.test(t), t.slice(0, 300)); await sleep(5000); c.eq('no line is added', await lines(), had);
  } finally { await allow('on'); }
  if (S.r7) await cancel(c, S.r7);
}, {limit: 1200});
await T.step(8, async c => {
  T.need('r2no'); if ((await status(S.r2)) !== 'Done') { await ems.open(TR, S.r2); await press(c, 'Validate'); const b = await poll(async () => { await ems.reload(); return (await names()).includes('Create Backorder'); }, v => v, 120); c.ok('the form asks', b, (await names()).join(', ')); c.eq('nothing is posted before the answer', await status(S.r2), v => v !== 'Done'); await hand9(c, 6); await press(c, 'Create Backorder'); }
  await c.until(TR, S.r2, {'Status': 'Done'}, 240); await hand9(c, 9);
  const q = (await quants(N.torch)).filter(x => num(x['On Hand'])); c.eq('torches by place', q.map(x => `${x.Location} ${num(x['On Hand'])}`).sort().join(' ; '), [`${stAt()} 6`, `${A()} 3`].sort().join(' ; '));
  S.r3 = S.r3 || await born(TR, S.r2, 'Backorder', [], 180); if (!S.r3) { const x = (await api.find(TR, '', ['Reference', 'Backorder Of'], {where: {'Operation Type': S.scanR}, pageSize: 20})).find(y => y['Backorder Of'] === S.r2no); S.r3 = x && x._rowid; }
  c.ok('there is a backorder', !!S.r3); S.r3no = await ref(T.need('r3')); await c.lines(TR, S.r3, OPS, [{'Product': N.torch, 'Demand': 3}], {secs: 90});
}, {limit: 1200});
await T.step(9, async c => {
  T.need('r3no'); if ((await status(S.r3)) !== 'Done') { await c.until(TR, S.r3, {'Status': 'Ready'}, 300); await openStation(); let t = await scan(S.r3no); c.has('R3 opens', t, S.r3no); for (let i = 0; i < 3; i++) t = await scan(S.bc.torch); t = await scan(await shelfCode()); c.ok('3 of 3', /\b3 ?\/ ?3\b/.test(t), t.slice(0, 300)); t = await tap(/^Validate/); c.saw('after Validate: ' + t.slice(0, 300)); c.not('no question', t, 'Create Backorder'); }
  await c.until(TR, S.r3, {'Status': 'Done'}, 300); await hand9(c, 12);
  const q = (await quants(N.torch)).filter(x => x.Location === A()); c.eq('torches on Shelf A', q.reduce((a, x) => a + num(x['On Hand']), 0), 6);
}, {limit: 1200});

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
// HAP searches only the first five words of a name: the operation type is typed by its own words and picked by its full name
const pickType = async name => { const { loc } = await ems.item('Operation Type'), sel = loc.locator('.hap-select').first(); for (let i = 0; ; i++) { await sel.click(); await sleep(500); await sel.locator('input').first().fill(name.replace(/^TEST \S+ WMS\S* (?:r\d+ )?/, '')); await ems.idle(900, 9000); const o = ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').filter({hasText: name}).first(); try { await o.scrollIntoViewIfNeeded({timeout: 15000}); await o.click(); break; } catch (e) { await ems.closePop().catch(() => {}); if (i > 2) throw e; await sleep(4000); } } await sleep(800); };
const newTransfer = async (c, type, contact, lines) => { await fresh(TR, 'All Transfers'); await pickType(type); await fill({'Contact': contact}); await ems.idle(500, 4000); for (const [p, q] of lines) await newLine(OPS, MOVE, async () => { await fill({'Product': p, 'Demand': q}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; }); const r = await ems.submit(); c.saved('transfer', r); return r.rowId; };
const stationId = async () => (await api.find('Barcode', '', ['Station', 'Warehouse'], {where: {'Warehouse': T.from('E2E-WMS-01').main}, pageSize: 10}))[0]._rowid;
const frame = async () => (await ems.item('Scan Screen')).loc.frameLocator('iframe').first();
const screen = async () => (await (await frame()).locator('body').innerText({timeout: 10000}).catch(() => '')).replace(/\s+/g, ' ').trim();
const openStation = async () => { await ems.open('Barcode', await stationId()); await poll(screen, t => /Count Inventory/.test(t) && !/…/.test(t), 90); };
// scan: the code typed into the field, then Enter; then wait until the screen stands still
const BUSY = /Marking as To Do…|Starting the transfer…|Validating…|Saving…|Loading…/;
const calmScreen = async (secs = 120) => { let last = '', since0 = Date.now(), t = ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(1000)) { t = await screen(); if (t !== last || BUSY.test(t)) { last = t; since0 = Date.now(); } else if (Date.now() - since0 >= 5000) break; } return t; };
// a scan made while the station is still working is refused with "Not counted … scan it again": do as it says
const scan = async code => { const f = await frame(), i = f.locator('input[placeholder^="Scan a barcode"]'); let t = ''; for (let n = 0; n < 5; n++) { await i.fill(code, {timeout: 30000}); await i.press('Enter'); await sleep(1500); t = await calmScreen(); if (!t.includes('Not counted: ' + code + '. Please wait')) break; await sleep(4000); } return t; };
const tap = async name => { const f = await frame(), b = f.getByRole('button', {name}).first(); await b.click({timeout: 20000}); await sleep(1500); return calmScreen(); };
const tick = async ids => { for (const id of ids) { const h = page1.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await page1.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
const above = async name => { const bars = page1.locator('.customButtonsCon:visible'); await bars.first().waitFor({timeout: 15000}); let bar = bars.first(), top = 1e9; for (let i = 0; i < await bars.count(); i++) { const q = await bars.nth(i).boundingBox(); if (q && q.y < top) { top = q.y; bar = bars.nth(i); } } let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const hand9 = async (c, n) => { await c.until(PV, S.torchV, {'On Hand': n}, 180); };
const shelfCode = async () => (await api.get('Locations', T.from('E2E-WMS-01').shelfA, ['Barcode Value']))['Barcode Value'], A = () => shelf('shelfA');
const ofType = async k => await api.find(TR, '', ['Reference', 'Status', 'Source Location', 'Destination Location'], {where: {'Operation Type': S[k]}, pageSize: 50});
const WIN = '.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible';
const home = async () => { await openStation(); };
await T.step(10, async c => {
  if (!S.d10) { const had = (await ofType('scanD')).map(x => x._rowid); await home(); let t = await scan(S.bc.scanD); c.saw('after the operation type: ' + t.slice(0, 300)); t = await scan(S.bc.torch); t = await scan(S.bc.torch); c.saw('after two torches: ' + t.slice(0, 400)); c.ok('it counts 2', /\b2 ?\/ ?\d\b|\b2\b/.test(t), t.slice(0, 300)); t = await tap(/^Validate/); c.saw('after Validate: ' + t.slice(0, 300));
    const l = await poll(() => ofType('scanD'), v => v.some(x => !had.includes(x._rowid)), 120); const n = (l || []).find(x => !had.includes(x._rowid)); c.ok('a new delivery is made', !!n); if (n) S.d10 = n._rowid; }
  const v = await c.until(TR, T.need('d10'), {'Status': 'Done'}, 300); c.eq('its reference', await ref(S.d10), new RegExp(`^${B.MA}/SCD${S.bc.mark}/`)); await hand9(c, 10);
  const m = (await api.related(TR, S.d10, DET, ['Quantity'])).reduce((a, x) => a + num(x.Quantity), 0); c.eq('quantity on it', m, 2);
}, {limit: 1200});
await T.step(11, async c => {
  await home(); let t = await scan(S.bc.torch); c.saw('torch: ' + t.slice(0, 500)); c.has('stock per place', t, 'Shelf A'); c.ok('10 in all', /\b10\b/.test(t), t.slice(0, 300)); await ems.shot('station-torch');
  await home(); t = await scan(N.p1); c.saw('lot: ' + t.slice(0, 400)); c.has('the lot', t, N.p1); c.ok('5 of it', /\b5\b/.test(t.split(N.p1).pop()) || /\b5 Units/.test(t), t.slice(0, 300));
  await home(); const before = (await api.find(TR, '', ['Reference'], {where: {'Source Location': T.from('E2E-WMS-01').shelfA}, pageSize: 50})).map(x => x._rowid);
  t = await scan(await shelfCode()); c.saw('shelf: ' + t.slice(0, 500)); c.has('a transfer from Shelf A', t, A());
  const made = async () => (await api.find(TR, '', ['Reference', 'Status', 'Destination Location'], {where: {'Source Location': T.from('E2E-WMS-01').shelfA}, pageSize: 50})).filter(x => !before.includes(x._rowid));
  const l = await poll(made, v => v.length, 60) || []; c.saw('made: ' + JSON.stringify(l.map(x => [x.Reference, x.Status])));
  c.eq('it is a draft', l.map(x => x.Status).join(), 'Draft'); await hand9(c, 10);
  if (l[0]) { S.d11 = l[0]._rowid; await cancel(c, S.d11); }
}, {limit: 1200});
await T.step(12, async c => {
  await home(); await tap(/Count Inventory/); let t = await scan(await shelfCode()); c.saw('count, shelf: ' + t.slice(0, 500)); c.has('the torch is known there', t, N.torch);
  if (num(((await quants(N.torch)).find(x => x.Location === A()) || {})['On Hand']) === 6) { for (let i = 0; i < 5; i++) t = await scan(S.bc.torch); c.saw('counted: ' + t.slice(0, 500)); c.ok('it counts 5', /\b5\b/.test(t), t.slice(0, 300)); await ems.shot('station-count'); t = await tap(/^Apply/); c.saw('after Apply: ' + t.slice(0, 400)); }
  const at = async () => (await quants(N.torch)).filter(x => x.Location === A()); const q = await poll(at, v => v.length && num(v[0]['On Hand']) === 5, 180) || await at();
  c.eq('lines for the torch on Shelf A', q.length, 1); c.eq('on Shelf A', num(q[0]['On Hand']), 5); await hand9(c, 9); await c.rec(SQ, q[0]._rowid, {'Last Count Date': T.day(0)});
}, {limit: 1200});
await T.step(13, async c => {
  const opts = async v => { await ems.open('Operation Types', S.scanD); c.saved('options ' + JSON.stringify(v), await ems.edit('Operation Types', S.scanD, v)); await sleep(3000); };
  await opts({'Require All Products to Be Packed': 'on', 'Require Product Scan': 'on', 'Allow Full Picking Validation': 'off'});
  try {
    if (!S.d13) S.d13 = await newTransfer(c, N.scanD, B.customer, [[N.torch, 2]]); await toDo(c, T.need('d13'));
    const refused = async (label, rx) => { const from = since(); await sleep(6000); await ems.open(TR, S.d13); await press(c, 'Validate'); let e = ''; for (const t0 = Date.now(); Date.now() - t0 < 240000; await sleep(2000)) { e = await errOf(S.d13); if (rx.test(e)) break; } if (!rx.test(e)) e = await said('6ac5a9a7a7d67805999c1b2e', from, await ref(S.d13), rx, 90); c.eq(label, e, rx); await c.rec(TR, S.d13, {'Status': 'Ready'}); };
    if ((await status(S.d13)) !== 'Done') {
      if (!S.packed) { await refused('refused: all products must be packed', /pack/i); await sleep(6000); await ems.open(TR, S.d13); await press(c, 'Put In Pack'); const p = await poll(async () => (await Promise.all((await api.related(TR, S.d13, DET, ['Product'])).map(x => api.get(LINE, x._rowid, ['Destination Package'])))).filter(x => x['Destination Package']), v => v.length, 180); c.ok('the line is packed', p && p.length, JSON.stringify(p)); S.packed = 1; }
      await refused('refused: nothing has been scanned', /scan/i);
      await home(); await scan(await ref(S.d13)); await scan(S.bc.torch); let t = await scan(S.bc.torch); c.saw('scanned: ' + t.slice(0, 400)); t = await tap(/^Validate/); c.saw('after Validate: ' + t.slice(0, 300)); }
    await c.until(TR, S.d13, {'Status': 'Done'}, 300); await hand9(c, 7);
  } finally { await opts({'Require All Products to Be Packed': 'off', 'Require Product Scan': 'off', 'Allow Full Picking Validation': 'on'}); }
}, {limit: 1200});
await T.step(14, async c => {
  for (const [k, q] of [['d141', 1], ['d142', 2]]) { if (!S[k]) S[k] = await newTransfer(c, N.scanD, B.customer, [[N.torch, q]]); await toDo(c, T.need(k)); }
  const inBatch = async k => (await api.get(TR, S[k], ['Batch Transfer']))['Batch Transfer']; let no = await inBatch('d141');
  if (!no) { await page1.setViewportSize({width: 2800, height: 1100}); try { await ems.list(TR, 'Deliveries'); await ems.listRows(`SCD${S.bc.mark}`); c.eq('deliveries ticked', await tick([S.d141, S.d142]), 2); const w = await above('Add to Batch'); c.has('the window', w, 'Batch'); const r = await ems.submit(); c.saw(`answer: ${JSON.stringify(r).slice(0, 160)}`); } finally { await page1.setViewportSize({width: 1600, height: 1100}); } no = await poll(() => inBatch('d141'), undefined, 180); }
  c.ok('both are in one batch', !!no && await poll(() => inBatch('d142'), v => v === no, 60) === no, no); S.batchNo = no;
  if ((await status(S.d141)) !== 'Done') { await home(); let t = await scan(T.need('batchNo')); c.saw('batch: ' + t.slice(0, 500)); for (let i = 0; i < 3; i++) t = await scan(S.bc.torch); c.saw('scanned: ' + t.slice(0, 500)); await ems.shot('station-batch'); t = await tap(/^Validate/); c.saw('after Validate: ' + t.slice(0, 300)); }
  for (const [k, q] of [['d141', 1], ['d142', 2]]) { await c.until(TR, S[k], {'Status': 'Done'}, 300); c.eq(`delivered on the delivery of ${q}`, (await api.related(TR, S[k], DET, ['Quantity'])).reduce((a, x) => a + num(x.Quantity), 0), q); }
  const b = await poll(() => api.find('Batch Transfers', S.batchNo, ['Status']), v => v.some(x => x.Status === 'Done'), 180); c.ok('the batch is Done', (b || []).some(x => x.Status === 'Done'), JSON.stringify(b).slice(0, 200)); await hand9(c, 4);
}, {limit: 1500});
await T.step(15, async c => {
  for (const k of ['scanR', 'scanD']) if ((await api.get('Operation Types', S[k], ['Active'])).Active !== 'off') { await sleep(6000); await ems.open('Operation Types', S[k]); await press(c, 'Archive'); await c.until('Operation Types', S[k], {'Active': /off|0/}, 120); }
  await home(); const t = await screen(); c.not('Scan receipts is gone', t, N.scanR); c.not('Scan deliveries is gone', t, N.scanD); for (const x of ['Receipts Barcode', 'Delivery Orders Barcode', 'Internal Transfers Barcode']) c.has(x, t, x);
}, {limit: 1200});
