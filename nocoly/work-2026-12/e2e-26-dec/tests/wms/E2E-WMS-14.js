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
const SC = 'Scrap', WIN = '.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible';
// stock with a count: a new line on the form of Stock with the number counted, then Apply
const counted = async (c, key, v, q) => { if (!S[key]) { const r = await create(SQ, {...v, 'Counted': q}, 'Stock'); c.saved(`stock line of ${short(v.Product)}`, r); S[key] = r.rowId; } if (!S[key + '_done']) { await sleep(3000); await ems.open(SQ, T.need(key)); const a = (await names()).includes('Apply'); if (!a) { const p = await push('Count', {fill: {'Counted': q}}); c.saved(`Count ${q}`, p); await ems.reload(); } await press(c, 'Apply'); await c.until(SQ, S[key], {'On Hand': q}, 90); S[key + '_done'] = 1; } };
// the count of a place of a product, as a user corrects it: Count, then Apply
const recount = async (c, id, q) => { await ems.open(SQ, id); const p = await push('Count', {fill: {'Counted': q}}); c.saved(`Count ${q}`, p); await sleep(3000); await ems.open(SQ, id); await press(c, 'Apply'); await c.until(SQ, id, {'On Hand': q}, 90); };
// a new scrap on its form
const scrap = async (c, label, v) => { const r = await create(SC, {...v}, 'Scrap Orders'); c.saved(label, r); return r.rowId; };
const scStatus = async id => (await api.get(SC, id, ['Status'])).Status, why = async id => (await api.get(SC, id, ['Validation Message']))['Validation Message'] || '';
const confirm = async (c, id) => { if ((await scStatus(id)) !== 'Done') { await ems.open(SC, id); const p = await press(c, 'Confirm'); c.has('it asks first', p.window || '', 'Take this quantity out of stock as scrap'); } await c.until(SC, id, {'Status': 'Done', 'Effective Date': now}, 90); };
const onB = async key => { const l = (await stock(S.names[key]))[shelf('shelfB')]; return l || [0, 0, 0]; };
const onBis = async (c, key, want, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await onB(key); if (String(v) === String(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`${key} on Shelf B [on hand, reserved, free]`, v.join(' '), want.join(' ')); };
const moreMenu = async () => { await page1.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); const t = await page1.locator('.hap-dropdown:visible, .hap-popover:visible, .Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts(); await page1.mouse.click(700, 12); await sleep(300); return t.join(' | ').replace(/\s+/g, ' '); };
// the stock move of a scrap, read on its own record (the related list leaves Value empty)
const moveOf = async (c, id, want) => { const r = await poll(() => api.related(SC, id, 'Stock Move', ['Product'])), m = r && r[0] && r[0]._rowid; if (!m) { c.ok('the scrap has a stock move', false, 'none'); return {}; } await c.until(MOVE, m, want, 60); return m; };
await T.step(1, async c => {
  S.names = S.names || {vendor: T.name('Washer vendor'), washer: T.name('washer'), resin: T.name('resin'), nail: T.name('nail'), RS1: T.name('RS-1'), note: T.name('scrap note 1')}; const N = S.names;
  if (!S.vendor) { const r = await create('Contacts', {'Name': N.vendor, 'Country': 'Malaysia'}, 'Vendors'); c.saved('vendor', r); S.vendor = r.rowId; }
  await product(c, 'washer', {'Purchase': 'on', 'Cost': 2}); if (!S.price) { await ems.open('Products', S.washer); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': N.vendor, 'Unit Price': 1.5}); c.saved('vendor price', r); S.price = r.rowId || true; }
  await counted(c, 'qW', {'Product': N.washer, 'Location': shelf('shelfB')}, 40);
  if (!S.s1) { await fresh(SC, 'Scrap Orders'); await ems.fill({'Product': N.washer}); let u = ''; for (const t0 = Date.now(); Date.now() - t0 < 15000 && !u; await sleep(700)) u = await ems.value('Unit'); c.eq('Unit fills in', u, 'Units'); await ems.fill({'Quantity': 3, 'Source Location': shelf('shelfB'), 'Scrap Reason': B.forklift, 'Source Document': N.note}); const r = await ems.submit(); c.saved('scrap', r); S.s1 = r.rowId; }
  await confirm(c, T.need('s1')); S.s1at = S.s1at || Date.now(); await onBis(c, 'washer', [37, 0, 37]); await c.rec(SC, S.s1, {'Scrap Reason': B.forklift, 'Source Document': N.note, 'Quantity': 3});
  await moveOf(c, S.s1, {'Product': N.washer, 'Quantity': 3, 'Value': -6, 'Source Location': shelf('shelfB'), 'Destination Location': /Scrap/, 'Status': 'Done'});
  await ems.open(SC, S.s1); const p = await ems.press('Stock Operation', {confirm: false}); let w = p.window || ''; for (const t0 = Date.now(); Date.now() - t0 < 15000 && !/Scrap/.test(w); await sleep(1000)) w = (await page1.locator('.hap-modal:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' '); c.has('the window Stock Operation', w, 'Scrap'); c.saw(`window: ${w.slice(0, 250)}`); await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(500);
}, {limit: 540});
await T.step(2, async c => {
  const N = S.names; T.need('washerV'); for (const q of [0, -1]) { await fresh(SC, 'Scrap Orders'); await ems.fill({'Product': N.washer, 'Source Location': shelf('shelfB'), 'Quantity': q}); const r = await ems.submit(); c.refused(`Quantity ${q}`, r, /positive|greater|more than|above/i); await ems.cancelNew(); }
  c.eq('scraps of the washer', (await api.find(SC, '', ['Quantity'], {where: {'Product': S.washerV}})).filter(x => num(x.Quantity) <= 0).length, 0);
}, {limit: 240});
await T.step(3, async c => {
  const N = S.names; if (!S.s3) S.s3 = await scrap(c, 'scrap of 39', {'Product': N.washer, 'Quantity': 39, 'Source Location': shelf('shelfB'), 'Scrap Reason': B.forklift});
  if ((await scStatus(T.need('s3'))) !== 'Done') {
    await ems.open(SC, S.s3); await press(c, 'Confirm'); const w = await poll(() => why(S.s3), v => /37/.test(v || ''), 60); c.eq('Confirm only warns', w, /37.*39|39.*37/); c.eq('status', await scStatus(S.s3), 'Draft'); await onBis(c, 'washer', [37, 0, 37], 5);
    await ems.open(SC, S.s3); const p = await press(c, 'Continue Scrap'); c.has('it asks once more', p.window || '', 'Scrap anyway');
  }
  await c.until(SC, S.s3, {'Status': 'Done'}, 90); if (!S.zeroed) { await onBis(c, 'washer', [-2, 0, -2]); await recount(c, S.qW, 0); S.zeroed = 1; } await onBis(c, 'washer', [0, 0, 0]);
}, {limit: 420});
await T.step(4, async c => {
  const N = S.names; T.need('washerV'); if (!S.r4) S.r4 = await transfer(c, 'Receipts', B.supplier, [[N.washer, 10]], {'Source Document': T.name('washers 4')}); await toDo(c, S.r4); if ((await status(S.r4)) !== 'Done') { await ems.open(TR, S.r4); await editLine(c, DET, LINE, N.washer, {'To': shelf('shelfB')}); await done(c, S.r4); await onBis(c, 'washer', [10, 0, 10]); }
  if (!S.s4) {
    await ems.open(TR, S.r4); await push('Scrap', {confirm: false}); const keep = ems.cur; ems.cur = L.wsMeta(SC); try { let v = {}; for (const t0 = Date.now(); Date.now() - t0 < 20000; await sleep(1000)) { v = await ems.values(['Product', 'Quantity', 'Unit', 'Source Location']).catch(() => ({})); if (v['Source Location'] === shelf('shelfB')) break; } c.saw(`the window opens with ${JSON.stringify(v)}`); if (v.Product !== N.washer) { await ems.fill({'Product': N.washer}); await ems.idle(800, 6000); } await ems.fill({'Quantity': 1, 'Scrap Reason': B.forklift}); await sleep(2500); c.eq('Source Location that the window proposes', await ems.value('Source Location'), shelf('shelfB')); const r = await ems.submit(); c.saved('scrap from the receipt', r); } finally { ems.cur = keep; }
    S.s4 = await born(TR, S.r4, 'Scraps');
  }
  await confirm(c, T.need('s4')); await onBis(c, 'washer', [9, 0, 9]); const no = (await api.get(SC, S.s4, ['Reference'])).Reference; await c.rec(SC, S.s4, {'Transfer': await ref(S.r4), 'Quantity': 1, 'Source Location': shelf('shelfB')});
  await ems.open(TR, S.r4); await ems.tab('Traceability'); let t = []; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !t.length; await sleep(1000)) t = await ems.rows('Scraps').catch(() => []); c.ok('the receipt lists it under Scraps', t.length === 1 && Object.values(t[0]).includes(no), JSON.stringify(t).slice(0, 200));
}, {limit: 480});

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
const SC = 'Scrap', WIN = '.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible';
// stock with a count: a new line on the form of Stock with the number counted, then Apply
const counted = async (c, key, v, q) => { if (!S[key]) { const r = await create(SQ, {...v, 'Counted': q}, 'Stock'); c.saved(`stock line of ${short(v.Product)}`, r); S[key] = r.rowId; } if (!S[key + '_done']) { await sleep(3000); await ems.open(SQ, T.need(key)); const a = (await names()).includes('Apply'); if (!a) { const p = await push('Count', {fill: {'Counted': q}}); c.saved(`Count ${q}`, p); await ems.reload(); } await press(c, 'Apply'); await c.until(SQ, S[key], {'On Hand': q}, 90); S[key + '_done'] = 1; } };
// the count of a place of a product, as a user corrects it: Count, then Apply
const recount = async (c, id, q) => { await ems.open(SQ, id); const p = await push('Count', {fill: {'Counted': q}}); c.saved(`Count ${q}`, p); await sleep(3000); await ems.open(SQ, id); await press(c, 'Apply'); await c.until(SQ, id, {'On Hand': q}, 90); };
// a new scrap on its form
const scrap = async (c, label, v) => { const r = await create(SC, {...v}, 'Scrap Orders'); c.saved(label, r); return r.rowId; };
const scStatus = async id => (await api.get(SC, id, ['Status'])).Status, why = async id => (await api.get(SC, id, ['Validation Message']))['Validation Message'] || '';
const confirm = async (c, id) => { if ((await scStatus(id)) !== 'Done') { await ems.open(SC, id); const p = await press(c, 'Confirm'); c.has('it asks first', p.window || '', 'Take this quantity out of stock as scrap'); } await c.until(SC, id, {'Status': 'Done', 'Effective Date': now}, 90); };
const onB = async key => { const l = (await stock(S.names[key]))[shelf('shelfB')]; return l || [0, 0, 0]; };
const onBis = async (c, key, want, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await onB(key); if (String(v) === String(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`${key} on Shelf B [on hand, reserved, free]`, v.join(' '), want.join(' ')); };
const moreMenu = async () => { await page1.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); const t = await page1.locator('.hap-dropdown:visible, .hap-popover:visible, .Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts(); await page1.mouse.click(700, 12); await sleep(300); return t.join(' | ').replace(/\s+/g, ' '); };
// the stock move of a scrap, read on its own record (the related list leaves Value empty)
const moveOf = async (c, id, want) => { const r = await poll(() => api.related(SC, id, 'Stock Move', ['Product'])), m = r && r[0] && r[0]._rowid; if (!m) { c.ok('the scrap has a stock move', false, 'none'); return {}; } await c.until(MOVE, m, want, 60); return m; };
// the button Scrap on a transfer: its window, what it proposes, then its own button
const scrapFrom = async (c, id, key, q) => {
  const had = (await api.related(TR, id, 'Scraps', [])).map(r => r._rowid), N = S.names; await ems.open(TR, id); await push('Scrap', {confirm: false}); const keep = ems.cur; ems.cur = L.wsMeta(SC);
  try { let v = {}; for (const t0 = Date.now(); Date.now() - t0 < 20000; await sleep(1000)) { v = await ems.values(['Product', 'Quantity', 'Unit', 'Source Location']).catch(() => ({})); if (v['Source Location'] === shelf('shelfB')) break; } c.saw(`the window opens with ${JSON.stringify(v)}`); if (v.Product !== N[key]) { await fill({'Product': N[key]}); await ems.idle(800, 6000); } await fill({'Quantity': q}); await sleep(2500); c.eq('Source Location that the window proposes', await ems.value('Source Location'), shelf('shelfB')); const r = await ems.submit(); c.saved('scrap from the transfer', r); } finally { ems.cur = keep; }
  return born(TR, id, 'Scraps', had);
};
await T.step(5, async c => {
  const N = S.names; if (!S.d5) S.d5 = await transfer(c, 'Delivery Orders', B.customer, [[N.washer, 9]], {'Source Document': T.name('washers 5')});
  if ((await status(S.d5)) !== 'Cancelled') {
    await toDo(c, S.d5); if (!S.s5) { await linesAre(c, S.d5, N.washer, {[shelf('shelfB')]: 9}); S.s5 = await scrapFrom(c, S.d5, 'washer', 2); } await confirm(c, T.need('s5')); await onBis(c, 'washer', [7, 7, 0], 90); await reservedIs(c, S.d5, N.washer, 7); await sleep(20000); await onBis(c, 'washer', [7, 7, 0], 30); await c.rec(MOVE, (await opOf(S.d5, N.washer))._rowid, {'Demand': 9, 'Quantity': 7});
  }
  await cancel(c, S.d5); await onBis(c, 'washer', [7, 0, 7]);
}, {limit: 480});
await T.step(6, async c => {
  const N = S.names; await product(c, 'resin', {'Cost': 1, 'Tracking': 'By Lots'}); if (!S.lotR) { const r = await create(LOT, {'Lot/Serial Number': N.RS1, 'Product': N.resin}, 'Lots & Serial Numbers'); c.saved('lot', r); S.lotR = r.rowId; } await counted(c, 'qR', {'Product': N.resin, 'Location': shelf('shelfB'), 'Lot/Serial Number': N.RS1}, 5);
  if (!S.s6) S.s6 = await scrap(c, 'scrap of resin', {'Product': N.resin, 'Quantity': 1, 'Source Location': shelf('shelfB')});
  if ((await scStatus(T.need('s6'))) !== 'Done') { await ems.open(SC, S.s6); await press(c, 'Confirm'); const w = await poll(() => why(S.s6), v => /lot|serial/i.test(v || ''), 60); c.eq('without a lot it is refused', w, /lot|serial/i); c.eq('status', await scStatus(S.s6), 'Draft'); await onBis(c, 'resin', [5, 0, 5], 5); await ems.open(SC, S.s6); await fill({'Lot/Serial Number': N.RS1}); c.saved('lot chosen', await ems.save()); }
  await confirm(c, S.s6); await c.until(LOT, S.lotR, {'On Hand Quantity': 4}, 60); await onBis(c, 'resin', [4, 0, 4]);
}, {limit: 480});
await T.step(7, async c => {
  const N = S.names; await product(c, 'nail', {'Cost': 2.5, 'Packagings': B.carton}); await counted(c, 'qN', {'Product': N.nail, 'Location': shelf('shelfB')}, 24);
  if (!S.s7) S.s7 = await scrap(c, 'scrap of a carton', {'Product': N.nail, 'Quantity': 1, 'Unit': B.carton, 'Source Location': shelf('shelfB')}); await confirm(c, T.need('s7')); await onBis(c, 'nail', [12, 0, 12]); await hand(c, 'nail', 12, 30);
  await moveOf(c, S.s7, {'Product': N.nail, 'Value': -30, 'Status': 'Done'}); await c.rec(SC, S.s7, {'Unit': B.carton, 'Quantity': 1});
}, {limit: 480});
await T.step(8, async c => {
  const N = S.names, PO = 'Purchase Orders', RR = 'Reordering Rules', asks = async () => (await api.find(PO, '', ['Order Reference', 'Status', 'Untaxed Amount'], {where: {'Vendor': T.need('vendor')}})); T.need('washerV');
  if (!S.s8a) S.s8a = await scrap(c, 'scrap of 4', {'Product': N.washer, 'Quantity': 4, 'Source Location': shelf('shelfB'), 'Should Replenish': 'on'}); await confirm(c, T.need('s8a')); await poll(asks, l => l && l.length > 0, 120); S.po = S.po || (await asks())[0]?._rowid;
  if (!S.s8b) { await c.lines(PO, T.need('po'), 'Order Lines', [{'Product': N.washer, 'Quantity': 4, 'Unit Price': 1.5}], {secs: 90}); S.s8b = await scrap(c, 'scrap of 1', {'Product': N.washer, 'Quantity': 1, 'Source Location': shelf('shelfB'), 'Should Replenish': 'on'}); } await confirm(c, T.need('s8b')); await onBis(c, 'washer', [2, 0, 2]);
  await c.lines(PO, S.po, 'Order Lines', [{'Product': N.washer, 'Quantity': 5, 'Unit Price': 1.5}], {secs: 120}); await c.until(PO, S.po, {'Untaxed Amount': 7.5}, 60); c.eq('requests of this vendor', (await asks()).length, 1); c.saw(`the scrap says: ${await why(S.s8b)}`);
  await sleep(8000); const rules = (await api.find(RR, '', ['Product', 'Active', 'Location'], {where: {'Product': S.washerV}})); c.eq('active reordering rules of the washer', rules.filter(x => x.Active === 'on').length, 0); c.saw(`rules in all: ${rules.length}`);
  if ((await api.get(PO, S.po, ['Status'])).Status !== 'Cancelled') { await ems.open(PO, S.po); await press(c, 'Cancel'); } await c.until(PO, S.po, {'Status': 'Cancelled'}, 90);
}, {limit: 540});
await T.step(9, async c => {
  await ems.open(SC, T.need('s1')); const q = await ems.state('Quantity'), d = await ems.state('Source Document'); c.ok('Quantity is read-only', q.shown && q.readonly, JSON.stringify(q)); c.ok('Source Document is read-only', d.shown && d.readonly, JSON.stringify(d));
  const wait = 390000 - (Date.now() - T.need('s1at')); if (wait > 0) await sleep(wait); await ems.reload(true); const m = await moreMenu(), q2 = await ems.state('Quantity'); c.ok('the menu was read', /Copy|Share|Print|Refresh|Log/i.test(m), m.slice(0, 200)); c.ok('no Delete', !/\bDelete\b/.test(m), m.slice(0, 200)); c.ok('no editing', q2.readonly, JSON.stringify(q2)); await c.rec(SC, S.s1, {'Quantity': 3, 'Status': 'Done'});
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
const SC = 'Scrap', WIN = '.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible';
// stock with a count: a new line on the form of Stock with the number counted, then Apply
const counted = async (c, key, v, q) => { if (!S[key]) { const r = await create(SQ, {...v, 'Counted': q}, 'Stock'); c.saved(`stock line of ${short(v.Product)}`, r); S[key] = r.rowId; } if (!S[key + '_done']) { await sleep(3000); await ems.open(SQ, T.need(key)); const a = (await names()).includes('Apply'); if (!a) { const p = await push('Count', {fill: {'Counted': q}}); c.saved(`Count ${q}`, p); await ems.reload(); } await press(c, 'Apply'); await c.until(SQ, S[key], {'On Hand': q}, 90); S[key + '_done'] = 1; } };
// the count of a place of a product, as a user corrects it: Count, then Apply
const recount = async (c, id, q) => { await ems.open(SQ, id); const p = await push('Count', {fill: {'Counted': q}}); c.saved(`Count ${q}`, p); await sleep(3000); await ems.open(SQ, id); await press(c, 'Apply'); await c.until(SQ, id, {'On Hand': q}, 90); };
// a new scrap on its form
const scrap = async (c, label, v) => { const r = await create(SC, {...v}, 'Scrap Orders'); c.saved(label, r); return r.rowId; };
const scStatus = async id => (await api.get(SC, id, ['Status'])).Status, why = async id => (await api.get(SC, id, ['Validation Message']))['Validation Message'] || '';
const confirm = async (c, id) => { if ((await scStatus(id)) !== 'Done') { await ems.open(SC, id); const p = await press(c, 'Confirm'); c.has('it asks first', p.window || '', 'Take this quantity out of stock as scrap'); } await c.until(SC, id, {'Status': 'Done', 'Effective Date': now}, 90); };
const onB = async key => { const l = (await stock(S.names[key]))[shelf('shelfB')]; return l || [0, 0, 0]; };
const onBis = async (c, key, want, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await onB(key); if (String(v) === String(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`${key} on Shelf B [on hand, reserved, free]`, v.join(' '), want.join(' ')); };
const moreMenu = async () => { await page1.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); const t = await page1.locator('.hap-dropdown:visible, .hap-popover:visible, .Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts(); await page1.mouse.click(700, 12); await sleep(300); return t.join(' | ').replace(/\s+/g, ' '); };
// the stock move of a scrap, read on its own record (the related list leaves Value empty)
const moveOf = async (c, id, want) => { const r = await poll(() => api.related(SC, id, 'Stock Move', ['Product'])), m = r && r[0] && r[0]._rowid; if (!m) { c.ok('the scrap has a stock move', false, 'none'); return {}; } await c.until(MOVE, m, want, 60); return m; };
// the button Scrap on a transfer: its window, what it proposes, then its own button
const scrapFrom = async (c, id, key, q) => {
  const had = (await api.related(TR, id, 'Scraps', [])).map(r => r._rowid), N = S.names; await ems.open(TR, id); await push('Scrap', {confirm: false}); const keep = ems.cur; ems.cur = L.wsMeta(SC);
  try { let v = {}; for (const t0 = Date.now(); Date.now() - t0 < 20000; await sleep(1000)) { v = await ems.values(['Product', 'Quantity', 'Unit', 'Source Location']).catch(() => ({})); if (v['Source Location'] === shelf('shelfB')) break; } c.saw(`the window opens with ${JSON.stringify(v)}`); if (v.Product !== N[key]) { await fill({'Product': N[key]}); await ems.idle(800, 6000); } await fill({'Quantity': q}); await sleep(2500); c.eq('Source Location that the window proposes', await ems.value('Source Location'), shelf('shelfB')); const r = await ems.submit(); c.saved('scrap from the transfer', r); } finally { ems.cur = keep; }
  return born(TR, id, 'Scraps', had);
};
await T.step(5, async c => {
  const N = S.names; if (!S.d5) S.d5 = await transfer(c, 'Delivery Orders', B.customer, [[N.washer, 9]], {'Source Document': T.name('washers 5')});
  if ((await status(S.d5)) !== 'Cancelled') {
    await toDo(c, S.d5); if (!S.s5) { await linesAre(c, S.d5, N.washer, {[shelf('shelfB')]: 9}); S.s5 = await scrapFrom(c, S.d5, 'washer', 2); } await confirm(c, T.need('s5')); await onBis(c, 'washer', [7, 7, 0], 90); await reservedIs(c, S.d5, N.washer, 7); await sleep(20000); await onBis(c, 'washer', [7, 7, 0], 30); await c.rec(MOVE, (await opOf(S.d5, N.washer))._rowid, {'Demand': 9, 'Quantity': 7});
  }
  await cancel(c, S.d5); await onBis(c, 'washer', [7, 0, 7]);
}, {limit: 480});
await T.step(6, async c => {
  const N = S.names; await product(c, 'resin', {'Cost': 1, 'Tracking': 'By Lots'}); if (!S.lotR) { const r = await create(LOT, {'Lot/Serial Number': N.RS1, 'Product': N.resin}, 'Lots & Serial Numbers'); c.saved('lot', r); S.lotR = r.rowId; } await counted(c, 'qR', {'Product': N.resin, 'Location': shelf('shelfB'), 'Lot/Serial Number': N.RS1}, 5);
  if (!S.s6) S.s6 = await scrap(c, 'scrap of resin', {'Product': N.resin, 'Quantity': 1, 'Source Location': shelf('shelfB')});
  if ((await scStatus(T.need('s6'))) !== 'Done') { await ems.open(SC, S.s6); await press(c, 'Confirm'); const w = await poll(() => why(S.s6), v => /lot|serial/i.test(v || ''), 60); c.eq('without a lot it is refused', w, /lot|serial/i); c.eq('status', await scStatus(S.s6), 'Draft'); await onBis(c, 'resin', [5, 0, 5], 5); await ems.open(SC, S.s6); await fill({'Lot/Serial Number': N.RS1}); c.saved('lot chosen', await ems.save()); }
  await confirm(c, S.s6); await c.until(LOT, S.lotR, {'On Hand Quantity': 4}, 60); await onBis(c, 'resin', [4, 0, 4]);
}, {limit: 480});
await T.step(7, async c => {
  const N = S.names; await product(c, 'nail', {'Cost': 2.5, 'Packagings': B.carton}); await counted(c, 'qN', {'Product': N.nail, 'Location': shelf('shelfB')}, 24);
  if (!S.s7) S.s7 = await scrap(c, 'scrap of a carton', {'Product': N.nail, 'Quantity': 1, 'Unit': B.carton, 'Source Location': shelf('shelfB')}); await confirm(c, T.need('s7')); await onBis(c, 'nail', [12, 0, 12]); await hand(c, 'nail', 12, 30);
  await moveOf(c, S.s7, {'Product': N.nail, 'Value': -30, 'Status': 'Done'}); await c.rec(SC, S.s7, {'Unit': B.carton, 'Quantity': 1});
}, {limit: 480});
await T.step(8, async c => {
  const N = S.names, PO = 'Purchase Orders', RR = 'Reordering Rules', asks = async () => (await api.find(PO, '', ['Order Reference', 'Status', 'Untaxed Amount'], {where: {'Vendor': T.need('vendor')}})); T.need('washerV');
  if (!S.s8a) S.s8a = await scrap(c, 'scrap of 4', {'Product': N.washer, 'Quantity': 4, 'Source Location': shelf('shelfB'), 'Should Replenish': 'on'}); await confirm(c, T.need('s8a')); await poll(asks, l => l && l.length > 0, 120); S.po = S.po || (await asks())[0]?._rowid;
  if (!S.s8b) { await c.lines(PO, T.need('po'), 'Order Lines', [{'Product': N.washer, 'Quantity': 4, 'Unit Price': 1.5}], {secs: 90}); S.s8b = await scrap(c, 'scrap of 1', {'Product': N.washer, 'Quantity': 1, 'Source Location': shelf('shelfB'), 'Should Replenish': 'on'}); } await confirm(c, T.need('s8b')); await onBis(c, 'washer', [2, 0, 2]);
  await c.lines(PO, S.po, 'Order Lines', [{'Product': N.washer, 'Quantity': 5, 'Unit Price': 1.5}], {secs: 120}); await c.until(PO, S.po, {'Untaxed Amount': 7.5}, 60); c.eq('requests of this vendor', (await asks()).length, 1); c.saw(`the scrap says: ${await why(S.s8b)}`);
  await sleep(8000); const rules = (await api.find(RR, '', ['Product', 'Active', 'Location'], {where: {'Product': S.washerV}})); c.eq('active reordering rules of the washer', rules.filter(x => x.Active === 'on').length, 0); c.saw(`rules in all: ${rules.length}`);
  if ((await api.get(PO, S.po, ['Status'])).Status !== 'Cancelled') { await ems.open(PO, S.po); await press(c, 'Cancel'); } await c.until(PO, S.po, {'Status': 'Cancelled'}, 90);
}, {limit: 540});
await T.step(9, async c => {
  await ems.open(SC, T.need('s1')); const q = await ems.state('Quantity'), d = await ems.state('Source Document'); c.ok('Quantity is read-only', q.shown && q.readonly, JSON.stringify(q)); c.ok('Source Document is read-only', d.shown && d.readonly, JSON.stringify(d));
  const wait = 390000 - (Date.now() - T.need('s1at')); if (wait > 0) await sleep(wait); await ems.reload(true); const m = await moreMenu(), q2 = await ems.state('Quantity'); c.ok('the menu was read', /Copy|Share|Print|Refresh|Log/i.test(m), m.slice(0, 200)); c.ok('no Delete', !/\bDelete\b/.test(m), m.slice(0, 200)); c.ok('no editing', q2.readonly, JSON.stringify(q2)); await c.rec(SC, S.s1, {'Quantity': 3, 'Status': 'Done'});
}, {limit: 480});
