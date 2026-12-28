// ═══ part 1
const page1 = ems.page;
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { await ems.startNew(ws, view); await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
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
  await ems.fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
// what a picker offers, without choosing
const offered = async (field, word, opts) => {
  const { loc } = await ems.item(field, opts), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
// the search box of the list itself (the first magnifying glass on the page is the search of the whole app)
const search = async word => { const h = page1.locator('.sheetHeader .searchInputComp').first(); await h.waitFor({timeout: 25000}); if (!(await h.locator('input:visible').count())) { await h.locator('.icon-search').first().click(); await sleep(400); } return ems.listRows(word); };
// the stock lines of one product in the warehouses (as in Odoo vendors, customers and adjustments have lines of their own): {place: [on hand, reserved, free]}
const stock = async name => Object.fromEntries((await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Reserved', 'Free To Use'])).filter(x => x.Product === name && !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location)).map(x => [x.Location, [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]]));
// wait until the stock lines are as wanted: {place: [on hand, reserved, free]}; places with nothing on them do not count
const stockIs = async (c, name, want, secs = 180) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// a button under a menu is now and then not drawn yet when the helper looks for it: look again
const push = async (name, opts) => { for (let i = 0; ; i++) { try { return await ems.press(name, opts); } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const press = async (c, name, opts) => { const p = await push(name, opts); c.ok(`${name}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); return p; };
// a new transfer with its operations, typed on one form as a user does: transfer(c, 'Delivery Orders', customer, [[product, demand], …], {field: value})
const transfer = async (c, type, contact, lines, more = {}) => {
  const B = T.from('E2E-WMS-01').names; await fresh('Transfers', 'All Transfers'); await ems.fill({'Operation Type': /: |^TEST/.test(type) ? type : `${B.main}: ${type}`, 'Contact': contact, ...more}); await ems.idle(500, 4000);
  for (const [product, demand, unit] of lines) await newLine('Operations', 'Stock Moves', async () => { await ems.fill({'Product': product, 'Demand': demand, ...(unit ? {'Unit': unit} : {})}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; });
  const r = await ems.submit(); c.saved(`${type} of ${lines.map(l => l[1]).join(' and ')}`, r); return r.rowId;
};
// a product of this flow; its variant is waited for
const product = async (c, key, v) => {
  const B = T.from('E2E-WMS-01').names; if (!S[key]) { await fresh('Products', 'Products'); await ems.fill({'Name': S.names[key], 'Unit': 'Units', 'Category': B.hardware, ...v}); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; }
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
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
// the button Add a Product (menu Goods): its picture carries text of its own, so ems.press does not find it by its name; its window makes the operation
const addProduct = async (c, name, demand) => {
  const trg = page1.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn'), li = page1.locator('.hap-dropdown:visible li[role=menuitem][title="Add a Product"]'); let hit = false;
  for (let i = 0; i < await trg.count() && !hit; i++) { if (!(await trg.nth(i).isVisible())) continue; await trg.nth(i).click(); await sleep(600); if (await li.count()) { await li.first().click(); hit = true; } else { await page1.mouse.click(700, 12); await sleep(300); } }
  c.ok('Add a Product is offered', hit); await page1.locator('.workSheetNewRecord:visible .customFormItem, .hap-modal:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000);
  const keep = ems.cur; ems.cur = L.wsMeta('Stock Moves'); try { await ems.fill({'Product': name, 'Demand': demand}); const w = page1.locator('.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible').last(); await w.locator('button, .Button').filter({hasText: /^\s*(OK|Submit|Save|Confirm)\s*$/}).last().click(); await sleep(2500); await ems.idle(800, 9000); } finally { ems.cur = keep; }
};
// what a workflow says on the screen cannot be seen in this browser: the run history has the words
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, from, title, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* /, '');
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
const SQ = 'Stock', APPLY = '6ac5b679acc2cad9b03625ab', RECORD = '6ac5b655acc2cad9b0361e64', JOIN = '6b2834a3e4b29d3f7dc224b8', today = T.day(0), WIN = '.hap-modal:visible, .mdModal:visible', ME = 'Boon Hong Chai (Travis)';
const bal = async id => (await api.get(SQ, id, ['Balance Reference']))['Balance Reference'], qty = async id => num((await api.get(SQ, id, ['On Hand']))['On Hand']);
const stockLine = async (c, key, v) => { if (!S[key]) { const r = await ems.create(SQ, v, 'Stock'); c.saved(`stock line ${key}`, r); S[key] = r.rowId; } return T.need(key); };
// the button Count, its number, and what stands on the line then
const typed = async (c, id, q) => { await ems.open(SQ, id); const p = await ems.press('Count', {fill: {'Counted': q}}); c.saved(`Count ${q}`, p); await c.until(SQ, id, {'Counted': q}, 90); return p; };
const applied = async (c, id, q) => { await sleep(3000); await ems.open(SQ, id); const p = await press(c, 'Apply'); await c.until(SQ, id, {'On Hand': q, 'Counted': ''}, 90); return p; };
const inAll = async (c, key, hand, value) => { await c.until('Product Variants', T.need(key + 'V'), {'On Hand': hand || zero}, 90); await c.until('Products', S[key], value === undefined ? {'On Hand': hand} : {'On Hand': hand, 'Total Value': value}, 90); };
// the lines of a view of Stock that carry the product
const seen = async (view, name) => { await ems.list(SQ, view); const r = await search(name); return (Array.isArray(r) ? r : []).filter(x => x.Product === name); };
const tick = async ids => { for (const id of ids) { const h = page1.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await page1.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
// a button above ticked rows, in the bar itself or in one of its menus: opens its window (or runs at once) and gives the text. The bar is the topmost one: some lists have buttons in every row too
const above = async name => { const bars = page1.locator('.customButtonsCon:visible'); await bars.first().waitFor({timeout: 15000}); let bar = bars.first(), top = 1e9; for (let i = 0; i < await bars.count(); i++) { const q = await bars.nth(i).boundingBox(); if (q && q.y < top) { top = q.y; bar = bars.nth(i); } } let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const agree = async () => { const w = page1.locator(WIN).last(); if (await w.count()) { await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|No)\s*$/}).filter({hasText: /\S/}).last().click(); await sleep(1500); } await ems.idle(900, 8000); };
const moves = async (name, good = () => true) => (await api.find(MOVE, name, ['Product', 'Quantity', 'Value', 'Source Location', 'Destination Location', 'Status', 'Demand'], {pageSize: 60})).filter(x => x.Product === name && good(x));
// the person picker is now and then slow to answer: try again
const person = async field => { for (let i = 0; ; i++) { try { return await ems.fill({[field]: ME}); } catch (e) { if (i >= 3 || !/nobody found/.test(String(e))) throw e; await sleep(1500); } } };
// Apply All has two windows: OK in the first, then the question
const sayYes = async c => { await page1.locator(WIN).last().locator('button, .Button').filter({hasText: /^\s*OK\s*$/}).last().click(); const q = page1.locator('.hap-modal:visible').filter({hasText: 'Apply the counts of the chosen lines'}).last(); await q.waitFor({timeout: 15000}); c.has('the question', (await q.innerText()).replace(/\s+/g, ' '), 'Their stock becomes what was counted'); await q.locator('button, .Button').filter({hasText: /^\s*Apply All\s*$/}).last().click(); await sleep(2000); await ems.idle(900, 8000); };
const PK = 'Packages', PT = 'Package Types', PW = 'Putaway Rules', OT = 'Operation Types', PIP = 'Put In Pack', RELOCATE = '6b2bc3cffde3866cd887d9d1';
const lineAt = async (name, place, box) => { const x = (await api.find(SQ, name, ['Product', 'Location', 'On Hand', 'Reserved', 'Package'], {pageSize: 60})).find(y => y.Product === name && String(y.Location) === place && (box === undefined || (y.Package || '') === box)); return x && {id: x._rowid, hand: num(x['On Hand']), reserved: num(x.Reserved), box: x.Package || ''}; };
const lineIs = async (c, name, place, hand, box, secs = 180) => { const v = await poll(() => lineAt(name, place, box), x => (x ? x.hand : 0) === hand, secs); c.eq(`${short(name)} at ${short(place)}${box === undefined ? '' : box ? ` in ${box}` : ' loose'}`, v ? v.hand : 0, hand); return v; };
// the packages a transfer packs into, per product: {product: package}
const boxes = async id => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Destination Package', 'To'])) if (num(l.Quantity)) o[l.Product] = l['Destination Package'] || (await api.get(LINE, l._rowid, ['Destination Package']))['Destination Package'] || ''; return o; };
const boxId = async ref => ((await api.find(PK, ref, ['Package Reference'])).find(x => x['Package Reference'] === ref) || {})._rowid;
const boxIs = async (c, ref, want, secs = 180) => { const id = await poll(() => boxId(ref), undefined, 30); return c.until(PK, id, want, secs); };
const contents = async ref => { const o = {}; for (const x of await api.related(PK, await boxId(ref), 'Contents', ['Product', 'On Hand', 'Location'])) if (num(x['On Hand'])) o[x.Product] = num(x['On Hand']); return o; };
const holds = async (c, ref, want, secs = 180) => { const lean = o => JSON.stringify(Object.entries(o).map(([k, v]) => [short(k), v]).sort()); const v = await poll(() => contents(ref), o => o && lean(o) === lean(want), secs); c.eq(`${ref} holds`, lean(v || {}), lean(want)); };
const goes = async (c, id, name, want, secs = 180) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.To] = (o[l.To] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`To of ${short(name)}`, lean(o), lean(want)); return o; };
// Put In Pack: with a type or a package its window asks; without, it packs at once. Waits until every named product has a package that was not there before
const pack = async (c, id, products, fill, had = []) => { await ems.open(TR, id); const p = await push(PIP, fill ? {fill} : {}); c.ok(`${PIP}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); const ok = x => !(fill && fill['Package Type'] === S.names.box) || new RegExp(`^${S.BX}\\d+$`).test(x), o = await poll(() => boxes(id), x => x && products.every(n => x[n] && !had.includes(x[n]) && ok(x[n])), 180); await sleep(3000); return {...p, boxes: o || {}}; };      // a new box first has a common number, then the one of its type
const shut = async () => { await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(700); };
const receipt = async (c, key, lines) => { if (!S[key]) S[key] = await transfer(c, S.names.boxed, B.supplier, lines, {'Source Document': T.name(`receipt ${key}`)}); await toDo(c, T.need(key), /Ready|Done/); return S[key]; };
const inView = async (ws, view, word, field) => { await ems.list(ws, view); return ((await search(word)) || []).filter(x => x[field] === word).length; };
await T.step(1, async c => {
  S.names = S.names || {box: T.name('Box'), pallet: T.name('Pallet box'), packed: T.name('Packed deliveries'), boxed: T.name('Boxed receipts'), mug: T.name('mug'), saucer: T.name('saucer'), few: T.name('Few boxes'), tile: T.name('tile')}; const N = S.names; if (!S.BX) { S.BX = T.code('BX', 3, 'BCDFGHJKLMNPQRSTVWXZ'); c.eq('packages with this code before', (await api.find(PK, S.BX, ['Package Reference'])).filter(x => String(x['Package Reference']).startsWith(S.BX)).length, 0); }
  if (!S.box) { const r = await ems.create(PT, {'Package Type': N.box, 'Sequence Prefix': S.BX, 'Size — Length': 40, 'Size — Width': 30, 'Size — Height': 30, 'Weight': 0.4, 'Max Weight': 20}, PT); c.saved('Box', r); S.box = r.rowId; } if (!S.pallet) { const r = await ems.create(PT, {'Package Type': N.pallet}, PT); c.saved('Pallet box', r); S.pallet = r.rowId; }
  for (const [k, kind, pre, from, to] of [['packed', 'Delivery', 'PD', st(), 'Partners/Customers'], ['boxed', 'Receipt', 'BR', 'Vendors', st()]]) { if (!S[k]) { await fresh(OT, OT); await ems.fill({'Operation Type': N[k]}); await choose({'Type of Operation': kind}); await ems.fill({'Sequence Prefix': `${B.MA}/${pre}/`, 'Warehouse': B.main, 'Source Location': from, 'Destination Location': to, 'Set Package Type': 'on'}); const r = await ems.submit(); c.saved(short(N[k]), r); S[k] = r.rowId; } await c.rec(OT, T.need(k), {'Type of Operation': kind, 'Warehouse': B.main, 'Set Package Type': 'on'}); }
  await product(c, 'mug', {'Cost': 4, 'Weight': 0.3}); await product(c, 'saucer', {'Cost': 2, 'Weight': 0.2}); for (const k of ['mug', 'saucer']) { const id = await stockLine(c, 'q_' + k, {'Product': N[k], 'Location': shelf('shelfA')}); if (!S['done_' + k]) { await typed(c, id, 40); await applied(c, id, 40); S['done_' + k] = true; await inAll(c, k, 40); } }
}, {limit: 1200});
await T.step(2, async c => {
  const N = S.names, a = shelf('shelfA'); if (!S.P) S.P = await transfer(c, 'Delivery Orders', B.customer, [[N.mug, 10], [N.saucer, 6]], {'Source Document': T.name('delivery P')}); await toDo(c, T.need('P'), /Ready|Done/);
  if (!S.pack1) { await reservedIs(c, S.P, N.mug, 10); await reservedIs(c, S.P, N.saucer, 6); const p = await pack(c, S.P, [N.mug, N.saucer]); c.ok('no window', !p.window, p.window); S.pack1 = p.boxes[N.mug]; c.eq('package of the saucers', p.boxes[N.saucer], S.pack1); c.ok('a package was made', !!S.pack1, JSON.stringify(p.boxes)); await lineIs(c, N.mug, a, 40); await lineIs(c, N.saucer, a, 40); }
}, {limit: 1200});
await T.step(3, async c => {
  const N = S.names, a = shelf('shelfA'), id = T.need('P');
  if ((await status(id)) !== 'Done') { await ems.open(TR, id); await editLine(c, DET, LINE, N.saucer, {'Quantity': 0}); await ems.reload(); await press(c, 'Validate'); let b = []; for (const t0 = Date.now(); Date.now() - t0 < 240000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); } c.ok('it asks for a backorder', b.includes('Create Backorder'), b.join(', ')); await press(c, 'Create Backorder'); await c.until(TR, id, {'Status': 'Done'}, 300); }
  if (!S.Q) { await lineIs(c, N.mug, a, 30, ''); await lineIs(c, N.saucer, a, 40, ''); } await boxIs(c, T.need('pack1'), {'Location': 'Partners/Customers', 'Quantity in Package': 10}); await holds(c, S.pack1, {[N.mug]: 10});
  await ems.list('Package History', 'Package History'); const h = ((await poll(() => search(S.pack1), v => Array.isArray(v) && v.length, 60)) || []).filter(x => x['Package Name'] === S.pack1); c.eq('rows in Package History', h.length, 1); const x = h[0] || {}; c.saw(`the row: ${JSON.stringify(x).slice(0, 420)}`);
  c.eq('origin, destination, product', [x['Origin Location'], x['Destination Location'], x.Product].join(' | '), [a, 'Partners/Customers', N.mug].join(' | ')); c.ok('date and operation are filled', !!x.Date && !!x.Operation, `${x.Date} ${x.Operation}`);
  const y = (await api.find('Package History', S.pack1, ['Package Name', 'Quantity', 'Unit'])).filter(z => z['Package Name'] === S.pack1); c.eq('quantity and unit (columns off the screen, read as stored)', y.map(z => `${num(z.Quantity)} ${z.Unit}`).join(', '), '10 Units');
  S.Pback = S.Pback || await born(TR, id, 'Backorders'); await c.lines(TR, T.need('Pback'), OPS, [{'Product': N.saucer, 'Demand': 6}], {secs: 90}); if ((await status(S.Pback)) !== 'Cancelled') c.eq('package on the backorder', Object.values(await boxes(S.Pback)).join(''), ''); await cancel(c, S.Pback);
}, {limit: 1200});

// ═══ part 2
const page1 = ems.page;
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { await ems.startNew(ws, view); await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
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
  await ems.fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
// what a picker offers, without choosing
const offered = async (field, word, opts) => {
  const { loc } = await ems.item(field, opts), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
// the search box of the list itself (the first magnifying glass on the page is the search of the whole app)
const search = async word => { const h = page1.locator('.sheetHeader .searchInputComp').first(); await h.waitFor({timeout: 25000}); if (!(await h.locator('input:visible').count())) { await h.locator('.icon-search').first().click(); await sleep(400); } return ems.listRows(word); };
// the stock lines of one product in the warehouses (as in Odoo vendors, customers and adjustments have lines of their own): {place: [on hand, reserved, free]}
const stock = async name => Object.fromEntries((await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Reserved', 'Free To Use'])).filter(x => x.Product === name && !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location)).map(x => [x.Location, [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]]));
// wait until the stock lines are as wanted: {place: [on hand, reserved, free]}; places with nothing on them do not count
const stockIs = async (c, name, want, secs = 180) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// a button under a menu is now and then not drawn yet when the helper looks for it: look again
const push = async (name, opts) => { for (let i = 0; ; i++) { try { return await ems.press(name, opts); } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const press = async (c, name, opts) => { const p = await push(name, opts); c.ok(`${name}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); return p; };
// a new transfer with its operations, typed on one form as a user does: transfer(c, 'Delivery Orders', customer, [[product, demand], …], {field: value})
const transfer = async (c, type, contact, lines, more = {}) => {
  const B = T.from('E2E-WMS-01').names; await fresh('Transfers', 'All Transfers'); await ems.fill({'Operation Type': /: |^TEST/.test(type) ? type : `${B.main}: ${type}`, 'Contact': contact, ...more}); await ems.idle(500, 4000);
  for (const [product, demand, unit] of lines) await newLine('Operations', 'Stock Moves', async () => { await ems.fill({'Product': product, 'Demand': demand, ...(unit ? {'Unit': unit} : {})}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; });
  const r = await ems.submit(); c.saved(`${type} of ${lines.map(l => l[1]).join(' and ')}`, r); return r.rowId;
};
// a product of this flow; its variant is waited for
const product = async (c, key, v) => {
  const B = T.from('E2E-WMS-01').names; if (!S[key]) { await fresh('Products', 'Products'); await ems.fill({'Name': S.names[key], 'Unit': 'Units', 'Category': B.hardware, ...v}); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; }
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
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
// the button Add a Product (menu Goods): its picture carries text of its own, so ems.press does not find it by its name; its window makes the operation
const addProduct = async (c, name, demand) => {
  const trg = page1.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn'), li = page1.locator('.hap-dropdown:visible li[role=menuitem][title="Add a Product"]'); let hit = false;
  for (let i = 0; i < await trg.count() && !hit; i++) { if (!(await trg.nth(i).isVisible())) continue; await trg.nth(i).click(); await sleep(600); if (await li.count()) { await li.first().click(); hit = true; } else { await page1.mouse.click(700, 12); await sleep(300); } }
  c.ok('Add a Product is offered', hit); await page1.locator('.workSheetNewRecord:visible .customFormItem, .hap-modal:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000);
  const keep = ems.cur; ems.cur = L.wsMeta('Stock Moves'); try { await ems.fill({'Product': name, 'Demand': demand}); const w = page1.locator('.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible').last(); await w.locator('button, .Button').filter({hasText: /^\s*(OK|Submit|Save|Confirm)\s*$/}).last().click(); await sleep(2500); await ems.idle(800, 9000); } finally { ems.cur = keep; }
};
// what a workflow says on the screen cannot be seen in this browser: the run history has the words
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, from, title, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* /, '');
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
const SQ = 'Stock', APPLY = '6ac5b679acc2cad9b03625ab', RECORD = '6ac5b655acc2cad9b0361e64', JOIN = '6b2834a3e4b29d3f7dc224b8', today = T.day(0), WIN = '.hap-modal:visible, .mdModal:visible', ME = 'Boon Hong Chai (Travis)';
const bal = async id => (await api.get(SQ, id, ['Balance Reference']))['Balance Reference'], qty = async id => num((await api.get(SQ, id, ['On Hand']))['On Hand']);
const stockLine = async (c, key, v) => { if (!S[key]) { const r = await ems.create(SQ, v, 'Stock'); c.saved(`stock line ${key}`, r); S[key] = r.rowId; } return T.need(key); };
// the button Count, its number, and what stands on the line then
const typed = async (c, id, q) => { await ems.open(SQ, id); const p = await ems.press('Count', {fill: {'Counted': q}}); c.saved(`Count ${q}`, p); await c.until(SQ, id, {'Counted': q}, 90); return p; };
const applied = async (c, id, q) => { await sleep(3000); await ems.open(SQ, id); const p = await press(c, 'Apply'); await c.until(SQ, id, {'On Hand': q, 'Counted': ''}, 90); return p; };
const inAll = async (c, key, hand, value) => { await c.until('Product Variants', T.need(key + 'V'), {'On Hand': hand || zero}, 90); await c.until('Products', S[key], value === undefined ? {'On Hand': hand} : {'On Hand': hand, 'Total Value': value}, 90); };
// the lines of a view of Stock that carry the product
const seen = async (view, name) => { await ems.list(SQ, view); const r = await search(name); return (Array.isArray(r) ? r : []).filter(x => x.Product === name); };
const tick = async ids => { for (const id of ids) { const h = page1.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await page1.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
// a button above ticked rows, in the bar itself or in one of its menus: opens its window (or runs at once) and gives the text. The bar is the topmost one: some lists have buttons in every row too
const above = async name => { const bars = page1.locator('.customButtonsCon:visible'); await bars.first().waitFor({timeout: 15000}); let bar = bars.first(), top = 1e9; for (let i = 0; i < await bars.count(); i++) { const q = await bars.nth(i).boundingBox(); if (q && q.y < top) { top = q.y; bar = bars.nth(i); } } let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const agree = async () => { const w = page1.locator(WIN).last(); if (await w.count()) { await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|No)\s*$/}).filter({hasText: /\S/}).last().click(); await sleep(1500); } await ems.idle(900, 8000); };
const moves = async (name, good = () => true) => (await api.find(MOVE, name, ['Product', 'Quantity', 'Value', 'Source Location', 'Destination Location', 'Status', 'Demand'], {pageSize: 60})).filter(x => x.Product === name && good(x));
// the person picker is now and then slow to answer: try again
const person = async field => { for (let i = 0; ; i++) { try { return await ems.fill({[field]: ME}); } catch (e) { if (i >= 3 || !/nobody found/.test(String(e))) throw e; await sleep(1500); } } };
// Apply All has two windows: OK in the first, then the question
const sayYes = async c => { await page1.locator(WIN).last().locator('button, .Button').filter({hasText: /^\s*OK\s*$/}).last().click(); const q = page1.locator('.hap-modal:visible').filter({hasText: 'Apply the counts of the chosen lines'}).last(); await q.waitFor({timeout: 15000}); c.has('the question', (await q.innerText()).replace(/\s+/g, ' '), 'Their stock becomes what was counted'); await q.locator('button, .Button').filter({hasText: /^\s*Apply All\s*$/}).last().click(); await sleep(2000); await ems.idle(900, 8000); };
const PK = 'Packages', PT = 'Package Types', PW = 'Putaway Rules', OT = 'Operation Types', PIP = 'Put In Pack', RELOCATE = '6b2bc3cffde3866cd887d9d1';
const lineAt = async (name, place, box) => { const x = (await api.find(SQ, name, ['Product', 'Location', 'On Hand', 'Reserved', 'Package'], {pageSize: 60})).find(y => y.Product === name && String(y.Location) === place && (box === undefined || (y.Package || '') === box)); return x && {id: x._rowid, hand: num(x['On Hand']), reserved: num(x.Reserved), box: x.Package || ''}; };
const lineIs = async (c, name, place, hand, box, secs = 180) => { const v = await poll(() => lineAt(name, place, box), x => (x ? x.hand : 0) === hand, secs); c.eq(`${short(name)} at ${short(place)}${box === undefined ? '' : box ? ` in ${box}` : ' loose'}`, v ? v.hand : 0, hand); return v; };
// the packages a transfer packs into, per product: {product: package}
const boxes = async id => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Destination Package', 'To'])) if (num(l.Quantity)) o[l.Product] = l['Destination Package'] || (await api.get(LINE, l._rowid, ['Destination Package']))['Destination Package'] || ''; return o; };
const boxId = async ref => ((await api.find(PK, ref, ['Package Reference'])).find(x => x['Package Reference'] === ref) || {})._rowid;
const boxIs = async (c, ref, want, secs = 180) => { const id = await poll(() => boxId(ref), undefined, 30); return c.until(PK, id, want, secs); };
const contents = async ref => { const o = {}; for (const x of await api.related(PK, await boxId(ref), 'Contents', ['Product', 'On Hand', 'Location'])) if (num(x['On Hand'])) o[x.Product] = num(x['On Hand']); return o; };
const holds = async (c, ref, want, secs = 180) => { const lean = o => JSON.stringify(Object.entries(o).map(([k, v]) => [short(k), v]).sort()); const v = await poll(() => contents(ref), o => o && lean(o) === lean(want), secs); c.eq(`${ref} holds`, lean(v || {}), lean(want)); };
const goes = async (c, id, name, want, secs = 180) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.To] = (o[l.To] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`To of ${short(name)}`, lean(o), lean(want)); return o; };
// Put In Pack: with a type or a package its window asks; without, it packs at once. Waits until every named product has a package that was not there before
const pack = async (c, id, products, fill, had = []) => { await ems.open(TR, id); const p = await push(PIP, fill ? {fill} : {}); c.ok(`${PIP}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); const ok = x => !(fill && fill['Package Type'] === S.names.box) || new RegExp(`^${S.BX}\\d+$`).test(x), o = await poll(() => boxes(id), x => x && products.every(n => x[n] && !had.includes(x[n]) && ok(x[n])), 180); await sleep(3000); return {...p, boxes: o || {}}; };      // a new box first has a common number, then the one of its type
const shut = async () => { await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(700); };
const receipt = async (c, key, lines) => { if (!S[key]) S[key] = await transfer(c, S.names.boxed, B.supplier, lines, {'Source Document': T.name(`receipt ${key}`)}); await toDo(c, T.need(key), /Ready|Done/); return S[key]; };
const inView = async (ws, view, word, field) => { await ems.list(ws, view); return ((await search(word)) || []).filter(x => x[field] === word).length; };
const pickedOn = async (c, id, name) => { await ems.open(TR, id); await editLine(c, OPS, MOVE, name, {'Picked': 'on'}); await sleep(3000); };
// until the goods have moved the outer package stands in the hidden field Destination Container, afterwards in Container
const outerOf = async box => { const x = await api.get(PK, await boxId(box), ['Container', 'Destination Container']); return x.Container || x['Destination Container'] || ''; };
const inside = async (ref, n = 2) => { const id = await boxId(ref); let v = []; for (const t0 = Date.now(); Date.now() - t0 < 240000 && v.length < n;) { await ems.open(PK, id); const { loc } = await ems.item('Packages Inside'); await loc.scrollIntoViewIfNeeded().catch(() => {}); v = (await poll(() => ems.rows('Packages Inside'), x => x && x.length >= n, 10)) || []; } return v.map(x => x['Package Reference']).sort(); };
await T.step(4, async c => {
  const N = S.names; if (!S.Q) S.Q = await transfer(c, N.packed, B.customer, [[N.mug, 4], [N.saucer, 4]], {'Source Document': T.name('delivery Q')}); const id = T.need('Q'); await toDo(c, id, /Ready|Done/); c.has('number of the type', await ref(id), `${B.MA}/PD/`);
  if (!S.q1) { await reservedIs(c, id, N.saucer, 4); await pickedOn(c, id, N.mug); const p = await pack(c, id, [N.mug], {'Package Type': N.box}); c.has('the window asks for the type', p.window || '', 'Package Type'); c.ok('and for a package', /Package(?! Type)/.test(p.window || ''), p.window); S.q1 = p.boxes[N.mug]; c.eq('package of the saucers after the first press', p.boxes[N.saucer] || '', ''); }
  if (!S.q2) { await pickedOn(c, id, N.saucer); const p = await pack(c, id, [N.saucer], {'Package Type': N.box}); S.q2 = p.boxes[N.saucer]; c.eq('package of the mugs after the second press', p.boxes[N.mug], S.q1); }
  c.ok('two boxes with the code and a number', S.q1 !== S.q2 && [S.q1, S.q2].every(x => new RegExp(`^${S.BX}\\d+$`).test(x || '')), `${S.q1}, ${S.q2}`); for (const b of [S.q1, S.q2]) await boxIs(c, b, {'Package Type': N.box}, 30);
}, {limit: 1200});
await T.step(5, async c => {
  const N = S.names, id = T.need('Q'); if (!S.q3) { await sleep(3000); await ems.open(TR, id); await press(c, PIP, {fill: {'Package Type': N.pallet}}); S.q3 = await poll(() => outerOf(S.q1), undefined, 90); } c.eq('outer package of the second box', await outerOf(S.q2), S.q3); await boxIs(c, T.need('q3'), {'Package Type': N.pallet}, 30);   if ((await status(id)) !== 'Done') await done(c, id); c.eq('Packages Inside of the outer one', (await inside(S.q3)).join(', '), [S.q1, S.q2].sort().join(', ')); for (const b of [S.q1, S.q2, S.q3]) await boxIs(c, b, {'Location': 'Partners/Customers'}, 90); await holds(c, S.q1, {[N.mug]: 4}); await holds(c, S.q2, {[N.saucer]: 4});
  await ems.open(PK, await boxId(S.q1)); const p = await ems.press('Transfers', {confirm: false}); await sleep(2500); const w = (await page1.locator(WIN).last().innerText().catch(() => '')).replace(/\s+/g, ' '); c.has('Transfers of the box', `${p.window || ''} ${w}`, await ref(id)); await shut();
}, {limit: 1200});
await T.step(6, async c => {
  const N = S.names; if (!S.putB) { const r = await ems.create(PW, {'When Product Arrives In': st(), 'Package Types': N.box, 'Store to': shelf('shelfB'), 'Sublocation Strategy': 'No'}, PW); c.saved('putaway rule of the box', r); S.putB = r.rowId; await sleep(3000); }
  const id = await receipt(c, 'in1', [[N.mug, 12], [N.saucer, 12]]); if (!S.b1) { const p = await pack(c, id, [N.mug, N.saucer], {'Package Type': N.box}); S.b1 = p.boxes[N.mug]; c.eq('one box for both', p.boxes[N.saucer], S.b1); }
  if ((await status(id)) !== 'Done') { await goes(c, id, N.mug, {[shelf('shelfB')]: 12}); await goes(c, id, N.saucer, {[shelf('shelfB')]: 12}); await done(c, id); } if (!S.in2) { await boxIs(c, T.need('b1'), {'Location': shelf('shelfB'), 'Quantity in Package': 24}); await holds(c, S.b1, {[N.mug]: 12, [N.saucer]: 12}); }
}, {limit: 1200});
await T.step(7, async c => {
  const N = S.names, id = await receipt(c, 'in2', [[N.mug, 3]]);
  if ((await status(id)) !== 'Done') {
    if (!(await boxes(id))[N.mug]) { await ems.open(TR, id); await ems.press(PIP, {confirm: false}); await ems.idle(700, 6000); const mine = await offered('Package', S.b1), gone = await offered('Package', T.need('pack1')), gone2 = await offered('Package', T.need('q1')); c.ok('the box on Shelf B is offered', mine.includes(S.b1), mine.slice(0, 5).join(', ')); c.ok('packages at a customer are not offered', !gone.includes(S.pack1) && !gone2.includes(S.q1), [...gone, ...gone2].slice(0, 6).join(', '));
      const all = await offered('Package'); c.saw(`offered without a search: ${all.slice(0, 12).join(', ')}`); await ems.fill({'Package': S.b1}); const r = await ems.submit(); c.saved('Put In Pack into the box', r); }
    c.eq('package of the 3 mugs', (await poll(() => boxes(id), x => x && x[N.mug], 90) || {})[N.mug], S.b1); await goes(c, id, N.mug, {[shelf('shelfB')]: 3}); await done(c, id);
  }
  if (!S.moved) { await boxIs(c, S.b1, {'Location': shelf('shelfB'), 'Quantity in Package': 27}); await holds(c, S.b1, {[N.mug]: 15, [N.saucer]: 12}); }
}, {limit: 1200});

// ═══ part 3
const page1 = ems.page;
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { await ems.startNew(ws, view); await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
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
  await ems.fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
// what a picker offers, without choosing
const offered = async (field, word, opts) => {
  const { loc } = await ems.item(field, opts), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
// the search box of the list itself (the first magnifying glass on the page is the search of the whole app)
const search = async word => { const h = page1.locator('.sheetHeader .searchInputComp').first(); await h.waitFor({timeout: 25000}); if (!(await h.locator('input:visible').count())) { await h.locator('.icon-search').first().click(); await sleep(400); } return ems.listRows(word); };
// the stock lines of one product in the warehouses (as in Odoo vendors, customers and adjustments have lines of their own): {place: [on hand, reserved, free]}
const stock = async name => Object.fromEntries((await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Reserved', 'Free To Use'])).filter(x => x.Product === name && !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location)).map(x => [x.Location, [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]]));
// wait until the stock lines are as wanted: {place: [on hand, reserved, free]}; places with nothing on them do not count
const stockIs = async (c, name, want, secs = 180) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// a button under a menu is now and then not drawn yet when the helper looks for it: look again
const push = async (name, opts) => { for (let i = 0; ; i++) { try { return await ems.press(name, opts); } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const press = async (c, name, opts) => { const p = await push(name, opts); c.ok(`${name}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); return p; };
// a new transfer with its operations, typed on one form as a user does: transfer(c, 'Delivery Orders', customer, [[product, demand], …], {field: value})
const transfer = async (c, type, contact, lines, more = {}) => {
  const B = T.from('E2E-WMS-01').names; await fresh('Transfers', 'All Transfers'); await ems.fill({'Operation Type': /: |^TEST/.test(type) ? type : `${B.main}: ${type}`, 'Contact': contact, ...more}); await ems.idle(500, 4000);
  for (const [product, demand, unit] of lines) await newLine('Operations', 'Stock Moves', async () => { await ems.fill({'Product': product, 'Demand': demand, ...(unit ? {'Unit': unit} : {})}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; });
  const r = await ems.submit(); c.saved(`${type} of ${lines.map(l => l[1]).join(' and ')}`, r); return r.rowId;
};
// a product of this flow; its variant is waited for
const product = async (c, key, v) => {
  const B = T.from('E2E-WMS-01').names; if (!S[key]) { await fresh('Products', 'Products'); await ems.fill({'Name': S.names[key], 'Unit': 'Units', 'Category': B.hardware, ...v}); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; }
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
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
// the button Add a Product (menu Goods): its picture carries text of its own, so ems.press does not find it by its name; its window makes the operation
const addProduct = async (c, name, demand) => {
  const trg = page1.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn'), li = page1.locator('.hap-dropdown:visible li[role=menuitem][title="Add a Product"]'); let hit = false;
  for (let i = 0; i < await trg.count() && !hit; i++) { if (!(await trg.nth(i).isVisible())) continue; await trg.nth(i).click(); await sleep(600); if (await li.count()) { await li.first().click(); hit = true; } else { await page1.mouse.click(700, 12); await sleep(300); } }
  c.ok('Add a Product is offered', hit); await page1.locator('.workSheetNewRecord:visible .customFormItem, .hap-modal:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000);
  const keep = ems.cur; ems.cur = L.wsMeta('Stock Moves'); try { await ems.fill({'Product': name, 'Demand': demand}); const w = page1.locator('.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible').last(); await w.locator('button, .Button').filter({hasText: /^\s*(OK|Submit|Save|Confirm)\s*$/}).last().click(); await sleep(2500); await ems.idle(800, 9000); } finally { ems.cur = keep; }
};
// what a workflow says on the screen cannot be seen in this browser: the run history has the words
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, from, title, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* /, '');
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
const SQ = 'Stock', APPLY = '6ac5b679acc2cad9b03625ab', RECORD = '6ac5b655acc2cad9b0361e64', JOIN = '6b2834a3e4b29d3f7dc224b8', today = T.day(0), WIN = '.hap-modal:visible, .mdModal:visible', ME = 'Boon Hong Chai (Travis)';
const bal = async id => (await api.get(SQ, id, ['Balance Reference']))['Balance Reference'], qty = async id => num((await api.get(SQ, id, ['On Hand']))['On Hand']);
const stockLine = async (c, key, v) => { if (!S[key]) { const r = await ems.create(SQ, v, 'Stock'); c.saved(`stock line ${key}`, r); S[key] = r.rowId; } return T.need(key); };
// the button Count, its number, and what stands on the line then
const typed = async (c, id, q) => { await ems.open(SQ, id); const p = await ems.press('Count', {fill: {'Counted': q}}); c.saved(`Count ${q}`, p); await c.until(SQ, id, {'Counted': q}, 90); return p; };
const applied = async (c, id, q) => { await sleep(3000); await ems.open(SQ, id); const p = await press(c, 'Apply'); await c.until(SQ, id, {'On Hand': q, 'Counted': ''}, 90); return p; };
const inAll = async (c, key, hand, value) => { await c.until('Product Variants', T.need(key + 'V'), {'On Hand': hand || zero}, 90); await c.until('Products', S[key], value === undefined ? {'On Hand': hand} : {'On Hand': hand, 'Total Value': value}, 90); };
// the lines of a view of Stock that carry the product
const seen = async (view, name) => { await ems.list(SQ, view); const r = await search(name); return (Array.isArray(r) ? r : []).filter(x => x.Product === name); };
const tick = async ids => { for (const id of ids) { const h = page1.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await page1.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
// a button above ticked rows, in the bar itself or in one of its menus: opens its window (or runs at once) and gives the text. The bar is the topmost one: some lists have buttons in every row too
const above = async name => { const bars = page1.locator('.customButtonsCon:visible'); await bars.first().waitFor({timeout: 15000}); let bar = bars.first(), top = 1e9; for (let i = 0; i < await bars.count(); i++) { const q = await bars.nth(i).boundingBox(); if (q && q.y < top) { top = q.y; bar = bars.nth(i); } } let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const agree = async () => { const w = page1.locator(WIN).last(); if (await w.count()) { await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|No)\s*$/}).filter({hasText: /\S/}).last().click(); await sleep(1500); } await ems.idle(900, 8000); };
const moves = async (name, good = () => true) => (await api.find(MOVE, name, ['Product', 'Quantity', 'Value', 'Source Location', 'Destination Location', 'Status', 'Demand'], {pageSize: 60})).filter(x => x.Product === name && good(x));
// the person picker is now and then slow to answer: try again
const person = async field => { for (let i = 0; ; i++) { try { return await ems.fill({[field]: ME}); } catch (e) { if (i >= 3 || !/nobody found/.test(String(e))) throw e; await sleep(1500); } } };
// Apply All has two windows: OK in the first, then the question
const sayYes = async c => { await page1.locator(WIN).last().locator('button, .Button').filter({hasText: /^\s*OK\s*$/}).last().click(); const q = page1.locator('.hap-modal:visible').filter({hasText: 'Apply the counts of the chosen lines'}).last(); await q.waitFor({timeout: 15000}); c.has('the question', (await q.innerText()).replace(/\s+/g, ' '), 'Their stock becomes what was counted'); await q.locator('button, .Button').filter({hasText: /^\s*Apply All\s*$/}).last().click(); await sleep(2000); await ems.idle(900, 8000); };
const PK = 'Packages', PT = 'Package Types', PW = 'Putaway Rules', OT = 'Operation Types', PIP = 'Put In Pack', RELOCATE = '6b2bc3cffde3866cd887d9d1';
const lineAt = async (name, place, box) => { const x = (await api.find(SQ, name, ['Product', 'Location', 'On Hand', 'Reserved', 'Package'], {pageSize: 60})).find(y => y.Product === name && String(y.Location) === place && (box === undefined || (y.Package || '') === box)); return x && {id: x._rowid, hand: num(x['On Hand']), reserved: num(x.Reserved), box: x.Package || ''}; };
const lineIs = async (c, name, place, hand, box, secs = 180) => { const v = await poll(() => lineAt(name, place, box), x => (x ? x.hand : 0) === hand, secs); c.eq(`${short(name)} at ${short(place)}${box === undefined ? '' : box ? ` in ${box}` : ' loose'}`, v ? v.hand : 0, hand); return v; };
// the packages a transfer packs into, per product: {product: package}
const boxes = async id => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Destination Package', 'To'])) if (num(l.Quantity)) o[l.Product] = l['Destination Package'] || (await api.get(LINE, l._rowid, ['Destination Package']))['Destination Package'] || ''; return o; };
const boxId = async ref => ((await api.find(PK, ref, ['Package Reference'])).find(x => x['Package Reference'] === ref) || {})._rowid;
const boxIs = async (c, ref, want, secs = 180) => { const id = await poll(() => boxId(ref), undefined, 30); return c.until(PK, id, want, secs); };
const contents = async ref => { const o = {}; for (const x of await api.related(PK, await boxId(ref), 'Contents', ['Product', 'On Hand', 'Location'])) if (num(x['On Hand'])) o[x.Product] = num(x['On Hand']); return o; };
const holds = async (c, ref, want, secs = 180) => { const lean = o => JSON.stringify(Object.entries(o).map(([k, v]) => [short(k), v]).sort()); const v = await poll(() => contents(ref), o => o && lean(o) === lean(want), secs); c.eq(`${ref} holds`, lean(v || {}), lean(want)); };
const goes = async (c, id, name, want, secs = 180) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.To] = (o[l.To] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`To of ${short(name)}`, lean(o), lean(want)); return o; };
// Put In Pack: with a type or a package its window asks; without, it packs at once. Waits until every named product has a package that was not there before
const pack = async (c, id, products, fill, had = []) => { await ems.open(TR, id); const p = await push(PIP, fill ? {fill} : {}); c.ok(`${PIP}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); const ok = x => !(fill && fill['Package Type'] === S.names.box) || new RegExp(`^${S.BX}\\d+$`).test(x), o = await poll(() => boxes(id), x => x && products.every(n => x[n] && !had.includes(x[n]) && ok(x[n])), 180); await sleep(3000); return {...p, boxes: o || {}}; };      // a new box first has a common number, then the one of its type
const shut = async () => { await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(700); };
const receipt = async (c, key, lines) => { if (!S[key]) S[key] = await transfer(c, S.names.boxed, B.supplier, lines, {'Source Document': T.name(`receipt ${key}`)}); await toDo(c, T.need(key), /Ready|Done/); return S[key]; };
const inView = async (ws, view, word, field) => { await ems.list(ws, view); return ((await search(word)) || []).filter(x => x[field] === word).length; };
const inside = async (ref, n = 2) => { const id = await boxId(ref); let v = []; for (const t0 = Date.now(); Date.now() - t0 < 240000 && v.length < n;) { await ems.open(PK, id); const { loc } = await ems.item('Packages Inside'); await loc.scrollIntoViewIfNeeded().catch(() => {}); v = (await poll(() => ems.rows('Packages Inside'), x => x && x.length >= n, 10)) || []; } return v.map(x => x['Package Reference']).sort(); };
await T.step(8, async c => {
  const N = S.names, a = shelf('shelfA'), b = shelf('shelfB'), box = T.need('b1');
  if (!S.moved) { const ids = [(await lineAt(N.mug, b, box)).id, (await lineAt(N.saucer, b, box)).id]; await ems.list(SQ, 'On Hand'); await search(box); c.eq('rows ticked', await tick(ids), 2); await above('Relocate'); await ems.fill({'Relocate To': a}); const r = await ems.submit(); c.saw(`answer: ${JSON.stringify(r).slice(0, 120)}`); await boxIs(c, box, {'Location': a, 'Quantity in Package': 27}); await holds(c, box, {[N.mug]: 15, [N.saucer]: 12}); S.moved = true; }
  if (!S.D5) S.D5 = await transfer(c, 'Delivery Orders', B.customer, [[N.mug, 5]], {'Source Document': T.name('delivery out of the box')}); await toDo(c, T.need('D5'), /Ready|Done/);
  if ((await status(S.D5)) !== 'Done') { await reservedIs(c, S.D5, N.mug, 5); await ems.open(TR, S.D5); await editLine(c, DET, LINE, x => x.Product === N.mug && num(x.Quantity) > 0, {'From': a, 'Source Package': box}); await ems.reload(); await done(c, S.D5); }
  if (!S.outOf) { await holds(c, box, {[N.mug]: 10, [N.saucer]: 12}); await boxIs(c, box, {'Location': a, 'Quantity in Package': 22}); } await lineIs(c, N.mug, a, 26, '');
}, {limit: 1200});
await T.step(9, async c => {
  const N = S.names, a = shelf('shelfA'), box = T.need('b1'); if (!S.outOf) { const x = await lineAt(N.saucer, a, box); await ems.open(SQ, x.id); c.saved('Relocate the saucers', await ems.press('Relocate', {fill: {'Relocate To': shelf('bin1')}})); S.outOf = true; } await lineIs(c, N.saucer, shelf('bin1'), 12, ''); await lineIs(c, N.saucer, a, 0, box);
  if (!S.unpacked) { await holds(c, box, {[N.mug]: 10}); await boxIs(c, box, {'Location': a, 'Quantity in Package': 10}); }
}, {limit: 1200});
await T.step(10, async c => {
  const N = S.names, a = shelf('shelfA'), box = T.need('b1'), id = await boxId(box); if (!S.outer) { const r = await ems.create(PK, {'Package Type': N.pallet}, PK); c.saved('empty package', r); S.outer = r.rowId; } const o = S.outerNo = S.outerNo || (await poll(async () => (await api.get(PK, T.need('outer'), ['Package Reference']))['Package Reference'], undefined, 30));
  if (!S.unpacked) {
    await c.rec(PK, S.outer, {'Location': ''}); c.saved('Container of the box', await ems.edit(PK, id, {'Container': o})); await c.until(PK, S.outer, {'Location': a}, 90); await c.until(PK, id, {'Container': o, 'Location': a}, 90); c.eq('Packages Inside of the outer one', (await inside(o, 1)).join(', '), box);
  }
  // the other way round: the box must not become the container of its own container, and the user must learn why
  if ((await api.get(PK, id, ['Container'])).Container !== o) { c.saved('the box into the outer one again', await ems.edit(PK, id, {'Container': o})); await sleep(9000); }
  await ems.open(PK, S.outer); const mine = await offered('Container', box); if (!mine.includes(box)) { c.saw('the box is not offered as container of its own container'); return; }
  const t = since(), r = await ems.edit(PK, S.outer, {'Container': box}); if (!r.ok) { c.refused('the box as container of its own container', r); await ems.discard(); return; }
  c.eq('Container of the outer one a little later', await poll(async () => (await api.get(PK, S.outer, ['Container'])).Container || 'empty', x => x === 'empty', 60), 'empty');
  const h = await poll(async () => process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', '6b2e77b0e4b29d3f7dfd39ac', '--since', t, '--title', o, '--steps']).toString().split('\n').filter(l => l.slice(0, 19) >= t && /\| done \|/.test(l)).pop(), undefined, 60) || '';
  c.ok('the user is told why the box was taken out again (a notice, or a card as the step after)', !!(h.split(' | ')[3] || '-').replace(/^-$/, '') || /Not into a package that lies inside it > (?!Does it stand somewhere)/.test(h), `no word: ${h.slice(-330)}`);
}, {limit: 1200});
await T.step(11, async c => {
  const N = S.names, a = shelf('shelfA'), id = await boxId(T.need('b1')); if (S.mugs === undefined) S.mugs = num((await api.get('Products', S.mug, ['On Hand']))['On Hand']);
  if (!S.unpacked) { await ems.open(PK, id); await press(c, 'Unpack'); await lineIs(c, N.mug, a, 36, ''); await sleep(3000); await ems.open(PK, id); await press(c, 'Refresh Contents'); S.unpacked = true;
    await c.until(PK, T.need('outer'), {'Quantity in Package': zero, 'Location': ''}, 90); }      // the outer package held only this box: it stands nowhere either (Odoo: _compute_package_info)
  await c.until(PK, id, {'Quantity in Package': zero, 'Location': ''}, 90); await holds(c, S.b1, {}); if (!S.in3) { await lineIs(c, N.mug, a, 36, ''); await c.until('Products', S.mug, {'On Hand': S.mugs}, 90); }
}, {limit: 1200});

// ═══ part 4
const page1 = ems.page;
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
// the new form is drawn a moment after its window: wait for its fields
const fresh = async (ws, view) => { await ems.startNew(ws, view); await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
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
  await ems.fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
// what a picker offers, without choosing
const offered = async (field, word, opts) => {
  const { loc } = await ems.item(field, opts), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
// the search box of the list itself (the first magnifying glass on the page is the search of the whole app)
const search = async word => { const h = page1.locator('.sheetHeader .searchInputComp').first(); await h.waitFor({timeout: 25000}); if (!(await h.locator('input:visible').count())) { await h.locator('.icon-search').first().click(); await sleep(400); } return ems.listRows(word); };
// the stock lines of one product in the warehouses (as in Odoo vendors, customers and adjustments have lines of their own): {place: [on hand, reserved, free]}
const stock = async name => Object.fromEntries((await api.find('Stock', name, ['Product', 'Location', 'On Hand', 'Reserved', 'Free To Use'])).filter(x => x.Product === name && !/^(Vendors|Partners|Virtual|Inventory|Production|Scrap)/i.test(x.Location)).map(x => [x.Location, [num(x['On Hand']), num(x.Reserved), num(x['Free To Use'])]]));
// wait until the stock lines are as wanted: {place: [on hand, reserved, free]}; places with nothing on them do not count
const stockIs = async (c, name, want, secs = 180) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// a button under a menu is now and then not drawn yet when the helper looks for it: look again
const push = async (name, opts) => { for (let i = 0; ; i++) { try { return await ems.press(name, opts); } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const press = async (c, name, opts) => { const p = await push(name, opts); c.ok(`${name}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); return p; };
// a new transfer with its operations, typed on one form as a user does: transfer(c, 'Delivery Orders', customer, [[product, demand], …], {field: value})
const transfer = async (c, type, contact, lines, more = {}) => {
  const B = T.from('E2E-WMS-01').names; await fresh('Transfers', 'All Transfers'); await ems.fill({'Operation Type': /: |^TEST/.test(type) ? type : `${B.main}: ${type}`, 'Contact': contact, ...more}); await ems.idle(500, 4000);
  for (const [product, demand, unit] of lines) await newLine('Operations', 'Stock Moves', async () => { await ems.fill({'Product': product, 'Demand': demand, ...(unit ? {'Unit': unit} : {})}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); return r; });
  const r = await ems.submit(); c.saved(`${type} of ${lines.map(l => l[1]).join(' and ')}`, r); return r.rowId;
};
// a product of this flow; its variant is waited for
const product = async (c, key, v) => {
  const B = T.from('E2E-WMS-01').names; if (!S[key]) { await fresh('Products', 'Products'); await ems.fill({'Name': S.names[key], 'Unit': 'Units', 'Category': B.hardware, ...v}); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; }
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
const choose = async v => { for (const [f, w] of Object.entries(v)) { const { loc } = await ems.item(f); if (!(await loc.locator('.hap-radio-wrapper-checked').filter({hasText: w}).count())) await ems.fill({[f]: w}); } };
// the button Add a Product (menu Goods): its picture carries text of its own, so ems.press does not find it by its name; its window makes the operation
const addProduct = async (c, name, demand) => {
  const trg = page1.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn'), li = page1.locator('.hap-dropdown:visible li[role=menuitem][title="Add a Product"]'); let hit = false;
  for (let i = 0; i < await trg.count() && !hit; i++) { if (!(await trg.nth(i).isVisible())) continue; await trg.nth(i).click(); await sleep(600); if (await li.count()) { await li.first().click(); hit = true; } else { await page1.mouse.click(700, 12); await sleep(300); } }
  c.ok('Add a Product is offered', hit); await page1.locator('.workSheetNewRecord:visible .customFormItem, .hap-modal:visible .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000);
  const keep = ems.cur; ems.cur = L.wsMeta('Stock Moves'); try { await ems.fill({'Product': name, 'Demand': demand}); const w = page1.locator('.hap-modal:visible, .mdModal:visible, .workSheetNewRecord:visible').last(); await w.locator('button, .Button').filter({hasText: /^\s*(OK|Submit|Save|Confirm)\s*$/}).last().click(); await sleep(2500); await ems.idle(800, 9000); } finally { ems.cur = keep; }
};
// what a workflow says on the screen cannot be seen in this browser: the run history has the words
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, from, title, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* /, '');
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
const SQ = 'Stock', APPLY = '6ac5b679acc2cad9b03625ab', RECORD = '6ac5b655acc2cad9b0361e64', JOIN = '6b2834a3e4b29d3f7dc224b8', today = T.day(0), WIN = '.hap-modal:visible, .mdModal:visible', ME = 'Boon Hong Chai (Travis)';
const bal = async id => (await api.get(SQ, id, ['Balance Reference']))['Balance Reference'], qty = async id => num((await api.get(SQ, id, ['On Hand']))['On Hand']);
const stockLine = async (c, key, v) => { if (!S[key]) { const r = await ems.create(SQ, v, 'Stock'); c.saved(`stock line ${key}`, r); S[key] = r.rowId; } return T.need(key); };
// the button Count, its number, and what stands on the line then
const typed = async (c, id, q) => { await ems.open(SQ, id); const p = await ems.press('Count', {fill: {'Counted': q}}); c.saved(`Count ${q}`, p); await c.until(SQ, id, {'Counted': q}, 90); return p; };
const applied = async (c, id, q) => { await sleep(3000); await ems.open(SQ, id); const p = await press(c, 'Apply'); await c.until(SQ, id, {'On Hand': q, 'Counted': ''}, 90); return p; };
const inAll = async (c, key, hand, value) => { await c.until('Product Variants', T.need(key + 'V'), {'On Hand': hand || zero}, 90); await c.until('Products', S[key], value === undefined ? {'On Hand': hand} : {'On Hand': hand, 'Total Value': value}, 90); };
// the lines of a view of Stock that carry the product
const seen = async (view, name) => { await ems.list(SQ, view); const r = await search(name); return (Array.isArray(r) ? r : []).filter(x => x.Product === name); };
const tick = async ids => { for (const id of ids) { const h = page1.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await page1.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
// a button above ticked rows, in the bar itself or in one of its menus: opens its window (or runs at once) and gives the text. The bar is the topmost one: some lists have buttons in every row too
const above = async name => { const bars = page1.locator('.customButtonsCon:visible'); await bars.first().waitFor({timeout: 15000}); let bar = bars.first(), top = 1e9; for (let i = 0; i < await bars.count(); i++) { const q = await bars.nth(i).boundingBox(); if (q && q.y < top) { top = q.y; bar = bars.nth(i); } } let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const agree = async () => { const w = page1.locator(WIN).last(); if (await w.count()) { await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|No)\s*$/}).filter({hasText: /\S/}).last().click(); await sleep(1500); } await ems.idle(900, 8000); };
const moves = async (name, good = () => true) => (await api.find(MOVE, name, ['Product', 'Quantity', 'Value', 'Source Location', 'Destination Location', 'Status', 'Demand'], {pageSize: 60})).filter(x => x.Product === name && good(x));
// the person picker is now and then slow to answer: try again
const person = async field => { for (let i = 0; ; i++) { try { return await ems.fill({[field]: ME}); } catch (e) { if (i >= 3 || !/nobody found/.test(String(e))) throw e; await sleep(1500); } } };
// Apply All has two windows: OK in the first, then the question
const sayYes = async c => { await page1.locator(WIN).last().locator('button, .Button').filter({hasText: /^\s*OK\s*$/}).last().click(); const q = page1.locator('.hap-modal:visible').filter({hasText: 'Apply the counts of the chosen lines'}).last(); await q.waitFor({timeout: 15000}); c.has('the question', (await q.innerText()).replace(/\s+/g, ' '), 'Their stock becomes what was counted'); await q.locator('button, .Button').filter({hasText: /^\s*Apply All\s*$/}).last().click(); await sleep(2000); await ems.idle(900, 8000); };
const PK = 'Packages', PT = 'Package Types', PW = 'Putaway Rules', OT = 'Operation Types', PIP = 'Put In Pack', RELOCATE = '6b2bc3cffde3866cd887d9d1';
const lineAt = async (name, place, box) => { const x = (await api.find(SQ, name, ['Product', 'Location', 'On Hand', 'Reserved', 'Package'], {pageSize: 60})).find(y => y.Product === name && String(y.Location) === place && (box === undefined || (y.Package || '') === box)); return x && {id: x._rowid, hand: num(x['On Hand']), reserved: num(x.Reserved), box: x.Package || ''}; };
const lineIs = async (c, name, place, hand, box, secs = 180) => { const v = await poll(() => lineAt(name, place, box), x => (x ? x.hand : 0) === hand, secs); c.eq(`${short(name)} at ${short(place)}${box === undefined ? '' : box ? ` in ${box}` : ' loose'}`, v ? v.hand : 0, hand); return v; };
// the packages a transfer packs into, per product: {product: package}
const boxes = async id => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Destination Package', 'To'])) if (num(l.Quantity)) o[l.Product] = l['Destination Package'] || (await api.get(LINE, l._rowid, ['Destination Package']))['Destination Package'] || ''; return o; };
const boxId = async ref => ((await api.find(PK, ref, ['Package Reference'])).find(x => x['Package Reference'] === ref) || {})._rowid;
const boxIs = async (c, ref, want, secs = 180) => { const id = await poll(() => boxId(ref), undefined, 30); return c.until(PK, id, want, secs); };
const contents = async ref => { const o = {}; for (const x of await api.related(PK, await boxId(ref), 'Contents', ['Product', 'On Hand', 'Location'])) if (num(x['On Hand'])) o[x.Product] = num(x['On Hand']); return o; };
const holds = async (c, ref, want, secs = 180) => { const lean = o => JSON.stringify(Object.entries(o).map(([k, v]) => [short(k), v]).sort()); const v = await poll(() => contents(ref), o => o && lean(o) === lean(want), secs); c.eq(`${ref} holds`, lean(v || {}), lean(want)); };
const goes = async (c, id, name, want, secs = 180) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.To] = (o[l.To] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`To of ${short(name)}`, lean(o), lean(want)); return o; };
// Put In Pack: with a type or a package its window asks; without, it packs at once. Waits until every named product has a package that was not there before
const pack = async (c, id, products, fill, had = []) => { await ems.open(TR, id); const p = await push(PIP, fill ? {fill} : {}); c.ok(`${PIP}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); const ok = x => !(fill && fill['Package Type'] === S.names.box) || new RegExp(`^${S.BX}\\d+$`).test(x), o = await poll(() => boxes(id), x => x && products.every(n => x[n] && !had.includes(x[n]) && ok(x[n])), 180); await sleep(3000); return {...p, boxes: o || {}}; };      // a new box first has a common number, then the one of its type
const shut = async () => { await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(700); };
const receipt = async (c, key, lines) => { if (!S[key]) S[key] = await transfer(c, S.names.boxed, B.supplier, lines, {'Source Document': T.name(`receipt ${key}`)}); await toDo(c, T.need(key), /Ready|Done/); return S[key]; };
const inView = async (ws, view, word, field) => { await ems.list(ws, view); return ((await search(word)) || []).filter(x => x[field] === word).length; };
const inside = async (ref, n = 2) => { const id = await boxId(ref); let v = []; for (const t0 = Date.now(); Date.now() - t0 < 240000 && v.length < n;) { await ems.open(PK, id); const { loc } = await ems.item('Packages Inside'); await loc.scrollIntoViewIfNeeded().catch(() => {}); v = (await poll(() => ems.rows('Packages Inside'), x => x && x.length >= n, 10)) || []; } return v.map(x => x['Package Reference']).sort(); };
const pickedOn = async (c, id, name) => { await ems.open(TR, id); await editLine(c, OPS, MOVE, name, {'Picked': 'on'}); await sleep(3000); };
// until the goods have moved the outer package stands in the hidden field Destination Container, afterwards in Container
const outerOf = async box => { const x = await api.get(PK, await boxId(box), ['Container', 'Destination Container']); return x.Container || x['Destination Container'] || ''; };
await T.step(12, async c => {
  const N = S.names, k = shelf('bin1'); if (!S.putP) { const r = await ems.create(PW, {'When Product Arrives In': st(), 'Package Types': N.pallet, 'Store to': k, 'Sublocation Strategy': 'No'}, PW); c.saved('putaway rule of the pallet box', r); S.putP = r.rowId; await sleep(3000); }
  const id = await receipt(c, 'in3', [[N.mug, 2], [N.saucer, 2]]);
  if (!S.p1) { await pickedOn(c, id, N.mug); S.p1 = (await pack(c, id, [N.mug], {'Package Type': N.box})).boxes[N.mug]; } if (!S.p2) { await pickedOn(c, id, N.saucer); S.p2 = (await pack(c, id, [N.saucer], {'Package Type': N.box})).boxes[N.saucer]; c.ok('two boxes', S.p1 !== S.p2 && !!S.p2, `${S.p1}, ${S.p2}`); await goes(c, id, N.mug, {[shelf('shelfB')]: 2}); }
  if (!S.p3) { await sleep(3000); await ems.open(TR, id); await press(c, PIP, {fill: {'Package Type': N.pallet}}); S.p3 = await poll(() => outerOf(S.p1), undefined, 90); }
  if ((await status(id)) !== 'Done') { await goes(c, id, N.mug, {[k]: 2}); await goes(c, id, N.saucer, {[k]: 2}); await done(c, id); } for (const b of [S.p1, S.p2, T.need('p3')]) await boxIs(c, b, {'Location': k}, 90); c.eq('Packages Inside of the outer one', (await inside(S.p3)).join(', '), [S.p1, S.p2].sort().join(', '));
}, {limit: 1200});
await T.step(13, async c => {
  const N = S.names; if (!S.few) { const r = await ems.create('Product Categories', {'Name': N.few, 'Costing Method': 'Standard Price', 'Force Removal Strategy': 'Least Packages'}, 'Categories'); c.saved('category', r); S.few = r.rowId; } await product(c, 'tile', {'Cost': 1, 'Category': N.few});
  S.tiles = S.tiles || {}; for (const q of [3, 5, 10]) { const id = await receipt(c, 'tile' + q, [[N.tile, q]]); if (!S.tiles[q]) { const p = await pack(c, id, [N.tile], {'Package Type': N.box}); S.tiles = {...S.tiles, [q]: p.boxes[N.tile]}; } if ((await status(id)) !== 'Done') await done(c, id); }
  for (const q of [3, 5, 10]) await holds(c, S.tiles[q], {[N.tile]: q}); if (!S.D10) S.D10 = await transfer(c, 'Delivery Orders', B.customer, [[N.tile, 10]], {'Source Document': T.name('delivery of tiles')}); const id = T.need('D10');
  if ((await status(id)) !== 'Cancelled') { await toDo(c, id); await reservedIs(c, id, N.tile, 10); const o = {}; for (const l of await reserved(id, N.tile)) if (num(l.Quantity)) { const b = (await api.get(LINE, l._rowid, ['Source Package']))['Source Package'] || 'loose'; o[b] = (o[b] || 0) + num(l.Quantity); } c.eq('taken from', JSON.stringify(o), JSON.stringify({[S.tiles[10]]: 10})); await cancel(c, id); }
  const left = (await api.find(SQ, N.tile, ['Product', 'Reserved'], {pageSize: 60})).filter(x => x.Product === N.tile).reduce((a, x) => a + num(x.Reserved), 0); c.eq('still reserved', left, 0);
}, {limit: 1200});
// reads a drawn Code 128 barcode as a scanner does: the widths of bars and gaps in one row of the picture
const scan = async img => img.evaluate(async e => {
  const P = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232'.split(' ');
  const i = new Image(); i.src = e.src; await i.decode(); const k = document.createElement('canvas'); k.width = i.naturalWidth; k.height = i.naturalHeight; const g = k.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, k.width, k.height); g.drawImage(i, 0, 0); const d = g.getImageData(0, Math.floor(k.height * 0.35), k.width, 1).data, bits = []; for (let x = 0; x < k.width; x++) bits.push(d[x * 4] + d[x * 4 + 1] + d[x * 4 + 2] < 384 ? 1 : 0);
  let x = bits.indexOf(1); const runs = []; while (x < bits.length) { let n = 1; while (bits[x + n] === bits[x]) n++; runs.push(n); x += n; } const m = runs.slice(0, 6).reduce((s, v) => s + v, 0) / 11, codes = []; for (let j = 0; j + 6 <= runs.length; j += 6) { const c = P.indexOf(runs.slice(j, j + 6).map(v => Math.round(v / m)).join('')); if (c < 0) break; codes.push(c); }
  let set = {103: 'A', 104: 'B', 105: 'C'}[codes[0]], out = ''; if (!set) return `no start sign (${codes.slice(0, 4)})`; const body = codes.slice(1, -1), sum = codes.slice(1, -1).reduce((s, v, j) => s + v * (j + 1), codes[0]) % 103; if (sum !== codes[codes.length - 1]) return `wrong check sign (${codes.length} signs)`;
  for (const v of body) { if (set === 'C') { if (v < 100) out += String(v).padStart(2, '0'); else set = v === 100 ? 'B' : v === 101 ? 'A' : set; } else if (v === 99) set = 'C'; else if (v === 100 && set === 'A') set = 'B'; else if (v === 101 && set === 'B') set = 'A'; else if (v < 96) out += String.fromCharCode(set === 'A' && v >= 64 ? v - 64 : v + 32); } return out;
});
await T.step(14, async c => {
  const box = T.need('tiles')[10]; await ems.open(PK, await boxId(box)); const { loc } = await ems.item('Package Barcode'); await loc.scrollIntoViewIfNeeded().catch(() => {}); await poll(() => loc.locator('img').count(), v => v > 0, 20); c.eq('what a scanner reads from Package Barcode', await scan(loc.locator('img').first()), box);
  const code = (await api.get(PK, await boxId(box), ['ZPL Label']))['ZPL Label'] || ''; c.eq('ZPL File is shown only when label code was made', await ems.visible('ZPL File'), !!code); await ems.shot('wms11-barcode');
}, {limit: 1200});
await T.step(15, async c => {
  const N = S.names; for (const [k, n] of [['putB', N.box], ['putP', N.pallet]]) { if (await inView(PW, PW, n, 'Package Types')) { await ems.open(PW, T.need(k)); await press(c, 'Archive'); } c.eq(`${k}: rule in Archived`, await poll(() => inView(PW, 'Archived', n, 'Package Types'), v => v === 1, 60), 1); }
  for (const k of ['packed', 'boxed']) { if ((await api.get(OT, T.need(k), ['Active'])).Active === 'on') { await ems.open(OT, S[k]); await press(c, 'Archive'); await c.until(OT, S[k], {'Active': 'off'}, 90); await sleep(3000); } c.eq(`${short(N[k])}: in Archived`, await inView(OT, 'Archived', N[k], 'Operation Type'), 1); }
  for (const n of ['Receipts', 'Delivery Orders']) c.eq(`${n} of the warehouse is still there`, await inView(OT, OT, `${B.main}: ${n}`, 'Operation Type'), 1);
}, {limit: 1200});
