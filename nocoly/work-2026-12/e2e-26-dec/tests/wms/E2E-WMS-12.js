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
await T.step(1, async c => {
  S.names = S.names || {perish: T.name('Perishables'), glue: T.name('glue'), varnish: T.name('varnish'), L1: T.name('L-1'), L2: T.name('L-2'), L101: T.name('L-101'), L102: T.name('L-102'), L103: T.name('L-103'), LA: T.name('L-A'), LB: T.name('L-B'), LX: T.name('L-X'), known: T.name('Known lots only')}; const N = S.names;
  if (!S.perish) { const r = await ems.create('Product Categories', {'Name': N.perish, 'Costing Method': 'Standard Price', 'Force Removal Strategy': 'First Expiry First Out (FEFO)'}, 'Categories'); c.saved('category', r); S.perish = r.rowId; }
  await product(c, 'glue', {'Cost': 5, 'Category': N.perish, 'Tracking': 'By Lots', 'Use Expiration Date': 'on', 'Expiration Date': 180, 'Best Before Date': 30, 'Removal Date': 15, 'Alert Date': 40});
  await c.rec('Products', S.glue, {'Tracking': 'By Lots', 'Expiration Date': 180, 'Best Before Date': 30, 'Removal Date': 15, 'Alert Date': 40, 'Category': N.perish});
  if (!S.r1) S.r1 = await transfer(c, 'Receipts', B.supplier, [[N.glue, 20]], {'Source Document': T.name('glue 1')}); await toDo(c, T.need('r1'));
  if ((await status(S.r1)) !== 'Done') {
    const l = (await api.related(TR, S.r1, DET, ['Quantity', 'Lot/Serial Number Name', 'Lot/Serial Number'])); c.saw(`lines before typing: ${l.map(x => `${x.Quantity} ${x['Lot/Serial Number Name'] || x['Lot/Serial Number'] || 'no lot'}`).join(', ')}`);
    await ems.open(TR, S.r1); if (l.length < 2) { await editLine(c, DET, LINE, N.glue, {'Quantity': 12, 'Lot/Serial Number Name': N.L1}); await newLine(DET, LINE, async () => { await fill({'Product': N.glue, 'Quantity': 8, 'Lot/Serial Number Name': N.L2}); const r = await ems.submit(); c.saved('second line', r); return r; }); }
    await done(c, S.r1);
  }
  await lotLinesAre(c, S.r1, N.glue, {[short(N.L1)]: 12, [short(N.L2)]: 8}); await lotStockIs(c, 'glue', {[short(N.L1)]: 12, [short(N.L2)]: 8}); await hand(c, 'glue', 20, 100);
  for (const k of ['L1', 'L2']) { const id = S['lot_' + k] = S['lot_' + k] || await lotId(N[k], 'glue'), x = await api.get(LOT, id, ['Creation Time']), d = x['Creation Time']; await c.until(LOT, id, {'Expiration Date': addDays(d, 180), 'Best Before Date': addDays(d, 150), 'Removal Date': addDays(d, 165), 'Alert Date': addDays(d, 140), 'On Hand Quantity': k === 'L1' ? 12 : 8}, 90); }
}, {limit: 1200});
await T.step(2, async c => {
  const N = S.names; if (!S.r2) S.r2 = await transfer(c, 'Receipts', B.supplier, [[N.glue, 5]], {'Source Document': T.name('glue 2')}); if ((await status(S.r2)) !== 'Cancelled') { await toDo(c, S.r2); await refusedValidate(c, S.r2, 'Validate without a lot is refused', /lot/i); await hand(c, 'glue', 20); }
  await cancel(c, S.r2); await hand(c, 'glue', 20);
}, {limit: 1200});
await T.step(3, async c => {
  const N = S.names; if (!S.r3) S.r3 = await transfer(c, 'Receipts', B.supplier, [[N.glue, 25]], {'Source Document': T.name('glue 3')}); await toDo(c, S.r3);
  if ((await status(S.r3)) !== 'Done') {
    for (const turn of ['first', 'second']) { await onOperation(S.r3, N.glue, async () => { const p = await press(c, GEN, {fill: {'First Serial Number / Lot': N.L101, 'Number of SN / Quantity per Lot': 10}}); c.saved(`${GEN}, ${turn} press`, p); }); await sleep(9000); await lotLinesAre(c, S.r3, N.glue, {'L-101': 10, 'L-102': 10, 'L-103': 5}); c.eq(`lines after the ${turn} press`, (await reserved(S.r3, N.glue)).filter(x => num(x.Quantity)).length, 3); }
    await done(c, S.r3);
  }
  for (const k of ['L101', 'L102', 'L103']) { const id = S['lot_' + k] = S['lot_' + k] || await lotId(N[k], 'glue'), x = await api.get(LOT, id, ['Creation Time']), d = x['Creation Time']; await c.until(LOT, id, {'Expiration Date': addDays(d, 180), 'Best Before Date': addDays(d, 150), 'Removal Date': addDays(d, 165), 'Alert Date': addDays(d, 140), 'On Hand Quantity': k === 'L103' ? 5 : 10}, 90); }
  await hand(c, 'glue', 45);
}, {limit: 1200});
await T.step(4, async c => {
  const N = S.names; if (!S.r4) S.r4 = await transfer(c, 'Receipts', B.supplier, [[N.glue, 10]], {'Source Document': T.name('glue 4')}); await toDo(c, S.r4);
  if ((await status(S.r4)) !== 'Done') { await onOperation(S.r4, N.glue, async () => { const p = await press(c, GEN, {fill: {'Lots to Import': `${N.LA};6\n${N.LB};4`}}); c.saved('import of two lots', p); }); await lotLinesAre(c, S.r4, N.glue, {'L-A': 6, 'L-B': 4}); await done(c, S.r4); }
  await lotStockIs(c, 'glue', {'L-1': 12, 'L-2': 8, 'L-101': 10, 'L-102': 10, 'L-103': 5, 'L-A': 6, 'L-B': 4}); await hand(c, 'glue', 55);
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
await T.step(5, async c => {
  const N = S.names; for (const k of ['LA', 'LB']) S['lot_' + k] = S['lot_' + k] || await lotId(N[k], 'glue');
  if (!S.known) { await fresh(OT, 'Operation Types'); await fill({'Operation Type': N.known}); await choose({'Type of Operation': 'Receipt'}); await fill({'Sequence Prefix': `${B.MA}/KL/`, 'Warehouse': B.main, 'Source Location': 'Vendors', 'Destination Location': st(), 'Create New Lots/Serial Numbers': 'off', 'Use Existing Lots/Serial Numbers': 'on'}); const r = await ems.submit(); c.saved('operation type', r); S.known = r.rowId; }
  await c.rec(OT, T.need('known'), {'Operation Type': N.known, 'Type of Operation': 'Receipt', 'Create New Lots/Serial Numbers': 'off', 'Use Existing Lots/Serial Numbers': 'on', 'Warehouse': B.main});
  if (!S.r5) { S.had5 = {lots: await lotStock('glue'), hand: num((await api.get(VAR, S.glueV, ['On Hand']))['On Hand'])}; S.r5 = await transfer(c, N.known, B.supplier, [[N.glue, 2]], {'Source Document': T.name('glue 5')}); } await toDo(c, T.need('r5')); c.eq('number of the transfer', await ref(S.r5), new RegExp(`^${B.MA}/KL/`));
  if ((await status(S.r5)) !== 'Done') {
    await ems.open(TR, S.r5); await editLine(c, DET, LINE, N.glue, {'Lot/Serial Number Name': N.LX}); await sleep(6000);
    // the reason must fit: a number was typed, but no lot has it and this type makes no new one
    await refusedValidate(c, S.r5, 'Validate with an unknown number is refused, and the reason says so', new RegExp('exist|not found|unknown|not known|' + N.LX, 'i'));
    const l = []; for (const x of (await api.related(TR, S.r5, DET, ['Quantity'])).filter(x => num(x.Quantity))) l.push(await api.get(LINE, x._rowid, ['Lot/Serial Number Name', 'Lot/Serial Number'])); c.eq('the typed name stays, without a lot', l.map(x => `${x['Lot/Serial Number Name']}|${x['Lot/Serial Number'] || ''}`).join(', '), `${N.LX}|`); c.eq('lots called L-X', (await api.find(LOT, N.LX, ['Lot/Serial Number'])).filter(x => x['Lot/Serial Number'] === N.LX).length, 0); await hand(c, 'glue', S.had5.hand);
    await ems.open(TR, S.r5); await editLine(c, DET, LINE, N.glue, {'Lot/Serial Number': N.L1}); await sleep(4000); await done(c, S.r5);
  }
  await lotLinesAre(c, S.r5, N.glue, {[short(N.L1)]: 2}); const w = {...S.had5.lots}, k = `${short(N.L1)} @ ${st()}`; w[k] = (w[k] || [0, 0, 0]).map((v, i) => i === 1 ? v : v + 2); await lotStockIs(c, 'glue', w); await hand(c, 'glue', S.had5.hand + 2);
}, {limit: 1200});
await T.step(6, async c => {
  const N = S.names, same = async key => (await api.find(LOT, '', ['Lot/Serial Number'], {where: {'Product': T.need(key + 'V')}, pageSize: 100})).filter(x => x['Lot/Serial Number'] === N.L1).length;
  await fresh(LOT, 'Lots & Serial Numbers'); await fill({'Lot/Serial Number': N.L1, 'Product': N.glue}); const r = await ems.submit(); c.refused('a second L-1 for glue', r, /already|exist|unique|duplicate|same|twice|once/i); await ems.cancelNew(); c.eq('lots L-1 of glue', await same('glue'), 1);
  await product(c, 'varnish', {'Cost': 4, 'Tracking': 'By Lots'}); if (!S.lotV) { await fresh(LOT, 'Lots & Serial Numbers'); await fill({'Lot/Serial Number': N.L1, 'Product': N.varnish}); const v = await ems.submit(); c.saved('L-1 for varnish', v); S.lotV = v.rowId; } c.eq('lots L-1 of varnish', await same('varnish'), 1);
  await ems.open(LOT, S.lot_L1); const s = await ems.state('Product'); c.ok('Product of the lot with stock is read-only', s.shown && s.readonly, JSON.stringify(s)); const v = await (async () => { await ems.open(LOT, S.lotV); return ems.state('Product'); })(); c.ok('Product of the lot without stock is open', v.shown && !v.readonly, JSON.stringify(v));
}, {limit: 1200});
await T.step(7, async c => {
  if (!S.d7) { S.d7 = T.day(60); c.saved('Expiration Date', await ems.edit(LOT, T.need('lot_L2'), {'Expiration Date': `${S.d7} 12:00`})); }
  await c.until(LOT, S.lot_L2, {'Expiration Date': S.d7, 'Best Before Date': addDays(S.d7, -30), 'Removal Date': addDays(S.d7, -15), 'Alert Date': addDays(S.d7, -40)}, 90); await ems.reload(); await c.form({'Expiration Date': S.d7, 'Best Before Date': addDays(S.d7, -30), 'Removal Date': addDays(S.d7, -15), 'Alert Date': addDays(S.d7, -40)});
}, {limit: 1200});
await T.step(8, async c => {
  const N = S.names, next = []; for (const k of ['L1', 'L101', 'L102', 'L103', 'LA', 'LB']) next.push([short(N[k]), (await api.get(LOT, S['lot_' + k], ['Removal Date']))['Removal Date']]); next.sort((a, b) => a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0); S.next = S.next || next[0][0]; c.saw(`next removal dates: ${next.map(x => x.join(' ')).join(', ')}`);
  if (!S.d8) S.d8 = await transfer(c, 'Delivery Orders', B.customer, [[N.glue, 10]], {'Source Document': T.name('glue 8')}); if ((await status(S.d8)) !== 'Done') { await toDo(c, S.d8); await lotLinesAre(c, S.d8, N.glue, {[short(N.L2)]: 8, [S.next]: 2}); await done(c, S.d8); }
  await lotLinesAre(c, S.d8, N.glue, {[short(N.L2)]: 8, [S.next]: 2}); await hand(c, 'glue', 47); await c.until(LOT, S.lot_L2, {'On Hand Quantity': 0}, 90);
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
await T.step(9, async c => {
  const N = S.names; if (!S.d9) { S.d9 = T.day(-1); c.saved('Expiration Date of L-A', await ems.edit(LOT, T.need('lot_LA'), {'Expiration Date': `${S.d9} 12:00`})); } await c.until(LOT, S.lot_LA, {'Expiration Date': S.d9, 'Best Before Date': addDays(S.d9, -30), 'Removal Date': addDays(S.d9, -15), 'Alert Date': addDays(S.d9, -40)}, 90);
  if (!S.t9) S.t9 = await transfer(c, 'Delivery Orders', B.customer, [[N.glue, 47]], {'Source Document': T.name('glue 9')});
  if ((await status(S.t9)) !== 'Cancelled') {
    await toDo(c, S.t9, /Ready|Waiting/); await reservedIs(c, S.t9, N.glue, 41); const l = await lotLines(S.t9, N.glue); c.not('lots on the delivery', JSON.stringify(l), short(N.LA)); await c.until(MOVE, (await opOf(S.t9, N.glue))._rowid, {'Status': 'Partially Available'}, 90);
    await ems.open(TR, S.t9); c.eq('Product Availability', await availability(/Not available/i, 40), /^Not available/i);
  }
  await cancel(c, S.t9); await lotStockIs(c, 'glue', {[short(N.L1)]: S.next === short(N.L1) ? 12 : 14, [short(N.L101)]: 10, [short(N.L102)]: 10, [short(N.L103)]: 5, [short(N.LA)]: [6, 0, 0], [short(N.LB)]: 4});      // goods past their Removal Date are not free since 28 Dec (INVENTORY-2026-12-16.md, part 3A)
}, {limit: 1200});
await T.step(10, async c => {
  const N = S.names; if (!S.t10) S.t10 = await transfer(c, 'Delivery Orders', B.customer, [[N.glue, 2]], {'Source Document': T.name('glue 10')});
  if ((await status(S.t10)) !== 'Done') {
    await toDo(c, S.t10); await ems.open(TR, S.t10); c.eq('the tick box before', await ems.visible('Accept Expired Lots'), false); await editLine(c, DET, LINE, x => x.Product === N.glue && num(x.Quantity) > 0, {'Lot/Serial Number': N.LA}); await lotLinesAre(c, S.t10, N.glue, {[short(N.LA)]: 2}, 30);
    await refusedValidate(c, S.t10, 'Validate with an expired lot is stopped', /expired/i); await ems.open(TR, S.t10); c.eq('the tick box appears', await ems.visible('Accept Expired Lots'), true); await fill({'Accept Expired Lots': 'on'}); c.saved('Accept Expired Lots', await ems.save()); await ems.reload(); await press(c, 'Validate');
  }
  await c.until(TR, S.t10, {'Status': 'Done'}, 300); await lotLinesAre(c, S.t10, N.glue, {[short(N.LA)]: 2}); await c.until(LOT, S.lot_LA, {'On Hand Quantity': 4}, 90); await hand(c, 'glue', 45);
}, {limit: 1200});
await T.step(11, async c => {
  const N = S.names, r1 = await ref(S.r1), d8 = await ref(S.d8); await ems.open(LOT, S.lot_L2); await ems.tab('Traceability').catch(() => {}); let t = []; for (const t0 = Date.now(); Date.now() - t0 < 40000 && t.length < 2; await sleep(1500)) t = await ems.rows('Traceability').catch(() => []);
  c.eq('rows of Traceability', t.length, 2); const a = t.find(x => x.Transfer === r1) || {}, b = t.find(x => x.Transfer === d8) || {}; c.ok('in with the receipt', num(a.Quantity) === 8 && a.From === 'Vendors' && a.To === st(), JSON.stringify(t).slice(0, 400)); c.ok('out with the delivery', num(b.Quantity) === 8 && b.From === st() && /Customers/.test(b.To || ''), JSON.stringify(b)); await c.rec(TR, S.d8, {'Contact': B.customer});
  const p = await ems.press('Location', {confirm: false}); c.has('the window Location', p.window || '', 'Partners/Customers'); const w = page1.locator('.hap-modal:visible').last(); await sleep(1500); const x = await api.related(LOT, S.lot_L2, 'Stock Balances', ['Location', 'On Hand', 'Reserved']); c.saw(`window: ${(await w.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300)}`);
  c.eq('where the lot is', x.filter(y => num(y['On Hand'])).filter(y => !/^Vendors/.test(y.Location)).map(y => `${y.Location} ${num(y['On Hand'])}`).join(', '), 'Partners/Customers 8'); await w.locator('.hap-modal-close').last().click().catch(() => {}); await sleep(500);
}, {limit: 1200});
await T.step(12, async c => {
  const N = S.names, r = await giveBack(c, S.d8, 'back'); await c.until(TR, r, {'Return Of': await ref(S.d8), 'Destination Location': st()}, 90);
  if ((await status(r)) !== 'Done') {
    if ((await status(r)) === 'Draft') { await ems.open(TR, r); await press(c, 'Clear'); await poll(() => demand(r, N.glue), q => q === 0, 60); await ems.reload(); await editLine(c, OPS, MOVE, N.glue, {'Demand': 1}); await toDo(c, r); } await reservedIs(c, r, N.glue, 1); const l = await lotLines(r, N.glue); c.saw(`proposed: ${JSON.stringify(l)}`);
    if (!l[short(N.L2)]) { await ems.open(TR, r); await editLine(c, DET, LINE, x => x.Product === N.glue && num(x.Quantity) > 0, {'Lot/Serial Number': N.L2}); } await done(c, r);
  }
  await lotLinesAre(c, r, N.glue, {[short(N.L2)]: 1}); await c.until(LOT, S.lot_L2, {'On Hand Quantity': 1}, 90); await hand(c, 'glue', 46);
  await ems.open(LOT, S.lot_L2); await ems.tab('Traceability').catch(() => {}); let t = []; for (const t0 = Date.now(); Date.now() - t0 < 40000 && t.length < 3; await sleep(1500)) t = await ems.rows('Traceability').catch(() => []); const no = await ref(r); c.eq('rows of Traceability', t.length, 3); c.ok('the third row is the return', t.some(x => x.Transfer === no && num(x.Quantity) === 1), JSON.stringify(t).slice(0, 400));
}, {limit: 1200});
await T.step(13, async c => {
  const N = S.names, r = await giveBack(c, S.r3, 'toVendor'); if ((await status(r)) !== 'Cancelled') { await toDo(c, r); await lotLinesAre(c, r, N.glue, {[short(N.L101)]: 10, [short(N.L102)]: 10, [short(N.L103)]: 5}); await c.rec(TR, r, {'Destination Location': 'Vendors'}); } await cancel(c, r); await hand(c, 'glue', 46);
}, {limit: 1200});
await T.step(14, async c => {
  const N = S.names; for (const v of ['Expired Lots', 'Expiration Alerts']) { await ems.list(LOT, v); const r = await search(N.glue), l = (Array.isArray(r) ? r : []).filter(x => x.Product === N.glue).map(x => short(x['Lot/Serial Number'])); c.eq(`lots of glue in ${v}`, l.join(', '), short(N.LA)); }
  if ((await api.get(OT, T.need('known'), ['Active'])).Active === 'on') { await ems.open(OT, S.known); await press(c, 'Archive'); } await c.until(OT, S.known, {'Active': 'off'}, 90);
}, {limit: 1200});
