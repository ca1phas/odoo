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
const editLine = async (c, table, child, word, values) => { await openLine(table, child, word); await ems.fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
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
const stockIs = async (c, name, want, secs = 60) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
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
const said = async (wf, from, title, rx, secs = 90) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* /, '');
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
const SQ = 'Stock', APPLY = '6ac5b679acc2cad9b03625ab', RECORD = '6ac5b655acc2cad9b0361e64', JOIN = '6b2834a3e4b29d3f7dc224b8', today = T.day(0), WIN = '.hap-modal:visible, .mdModal:visible', ME = 'Boon Hong Chai (Travis)';
const bal = async id => (await api.get(SQ, id, ['Balance Reference']))['Balance Reference'], qty = async id => num((await api.get(SQ, id, ['On Hand']))['On Hand']);
const stockLine = async (c, key, v) => { if (!S[key]) { const r = await ems.create(SQ, v, 'Stock'); c.saved(`stock line ${key}`, r); S[key] = r.rowId; } return T.need(key); };
// the button Count, its number, and what stands on the line then
const typed = async (c, id, q) => { await ems.open(SQ, id); const p = await ems.press('Count', {fill: {'Counted': q}}); c.saved(`Count ${q}`, p); await c.until(SQ, id, {'Counted': q}, 60); return p; };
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
const lineIs = async (c, name, place, hand, box, secs = 90) => { const v = await poll(() => lineAt(name, place, box), x => (x ? x.hand : 0) === hand, secs); c.eq(`${short(name)} at ${short(place)}${box === undefined ? '' : box ? ` in ${box}` : ' loose'}`, v ? v.hand : 0, hand); return v; };
// the packages a transfer packs into, per product: {product: package}
const boxes = async id => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Destination Package', 'To'])) if (num(l.Quantity)) o[l.Product] = l['Destination Package'] || (await api.get(LINE, l._rowid, ['Destination Package']))['Destination Package'] || ''; return o; };
const boxId = async ref => ((await api.find(PK, ref, ['Package Reference'])).find(x => x['Package Reference'] === ref) || {})._rowid;
const boxIs = async (c, ref, want, secs = 90) => { const id = await poll(() => boxId(ref), undefined, 30); return c.until(PK, id, want, secs); };
const contents = async ref => { const o = {}; for (const x of await api.related(PK, await boxId(ref), 'Contents', ['Product', 'On Hand', 'Location'])) if (num(x['On Hand'])) o[x.Product] = num(x['On Hand']); return o; };
const holds = async (c, ref, want, secs = 90) => { const lean = o => JSON.stringify(Object.entries(o).map(([k, v]) => [short(k), v]).sort()); const v = await poll(() => contents(ref), o => o && lean(o) === lean(want), secs); c.eq(`${ref} holds`, lean(v || {}), lean(want)); };
const goes = async (c, id, name, want, secs = 90) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.To] = (o[l.To] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`To of ${short(name)}`, lean(o), lean(want)); return o; };
// Put In Pack: with a type or a package its window asks; without, it packs at once. Waits until every named product has a package that was not there before
const pack = async (c, id, products, fill, had = []) => { await ems.open(TR, id); const p = await push(PIP, fill ? {fill} : {}); c.ok(`${PIP}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); const o = await poll(() => boxes(id), x => x && products.every(n => x[n] && !had.includes(x[n])), 90); await sleep(3000); return {...p, boxes: o || {}}; };
const shut = async () => { await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(700); };
const receipt = async (c, key, lines) => { if (!S[key]) S[key] = await transfer(c, S.names.boxed, B.supplier, lines, {'Source Document': T.name(`receipt ${key}`)}); await toDo(c, T.need(key), /Ready|Done/); return S[key]; };
const inView = async (ws, view, word, field) => { await ems.list(ws, view); return ((await search(word)) || []).filter(x => x[field] === word).length; };
await T.step(1, async c => {
  S.names = S.names || {box: T.name('Box'), pallet: T.name('Pallet box'), packed: T.name('Packed deliveries'), boxed: T.name('Boxed receipts'), mug: T.name('mug'), saucer: T.name('saucer'), few: T.name('Few boxes'), tile: T.name('tile')}; const N = S.names; if (!S.BX) { S.BX = T.code('BX', 3, 'BCDFGHJKLMNPQRSTVWXZ'); c.eq('packages with this code before', (await api.find(PK, S.BX, ['Package Reference'])).filter(x => String(x['Package Reference']).startsWith(S.BX)).length, 0); }
  if (!S.box) { const r = await ems.create(PT, {'Package Type': N.box, 'Sequence Prefix': S.BX, 'Size — Length': 40, 'Size — Width': 30, 'Size — Height': 30, 'Weight': 0.4, 'Max Weight': 20}, PT); c.saved('Box', r); S.box = r.rowId; } if (!S.pallet) { const r = await ems.create(PT, {'Package Type': N.pallet}, PT); c.saved('Pallet box', r); S.pallet = r.rowId; }
  for (const [k, kind, pre, from, to] of [['packed', 'Delivery', 'PD', st(), 'Partners/Customers'], ['boxed', 'Receipt', 'BR', 'Vendors', st()]]) { if (!S[k]) { await fresh(OT, OT); await ems.fill({'Operation Type': N[k]}); await choose({'Type of Operation': kind}); await ems.fill({'Sequence Prefix': `${B.MA}/${pre}/`, 'Warehouse': B.main, 'Source Location': from, 'Destination Location': to, 'Set Package Type': 'on'}); const r = await ems.submit(); c.saved(short(N[k]), r); S[k] = r.rowId; } await c.rec(OT, T.need(k), {'Type of Operation': kind, 'Warehouse': B.main, 'Set Package Type': 'on'}); }
  await product(c, 'mug', {'Cost': 4, 'Weight': 0.3}); await product(c, 'saucer', {'Cost': 2, 'Weight': 0.2}); for (const k of ['mug', 'saucer']) { const id = await stockLine(c, 'q_' + k, {'Product': N[k], 'Location': shelf('shelfA')}); if (!S['done_' + k]) { await typed(c, id, 40); await applied(c, id, 40); S['done_' + k] = true; await inAll(c, k, 40); } }
}, {limit: 540});
await T.step(2, async c => {
  const N = S.names, a = shelf('shelfA'); if (!S.P) S.P = await transfer(c, 'Delivery Orders', B.customer, [[N.mug, 10], [N.saucer, 6]], {'Source Document': T.name('delivery P')}); await toDo(c, T.need('P'), /Ready|Done/);
  if (!S.pack1) { await reservedIs(c, S.P, N.mug, 10); await reservedIs(c, S.P, N.saucer, 6); const p = await pack(c, S.P, [N.mug, N.saucer]); c.ok('no window', !p.window, p.window); S.pack1 = p.boxes[N.mug]; c.eq('package of the saucers', p.boxes[N.saucer], S.pack1); c.ok('a package was made', !!S.pack1, JSON.stringify(p.boxes)); await lineIs(c, N.mug, a, 40); await lineIs(c, N.saucer, a, 40); }
}, {limit: 360});
await T.step(3, async c => {
  const N = S.names, a = shelf('shelfA'), id = T.need('P');
  if ((await status(id)) !== 'Done') { await ems.open(TR, id); await editLine(c, DET, LINE, N.saucer, {'Quantity': 0}); await ems.reload(); await press(c, 'Validate'); let b = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); } c.ok('it asks for a backorder', b.includes('Create Backorder'), b.join(', ')); await press(c, 'Create Backorder'); await c.until(TR, id, {'Status': 'Done'}, 120); }
  if (!S.Q) { await lineIs(c, N.mug, a, 30, ''); await lineIs(c, N.saucer, a, 40, ''); } await boxIs(c, T.need('pack1'), {'Location': 'Partners/Customers', 'Quantity in Package': 10}); await holds(c, S.pack1, {[N.mug]: 10});
  await ems.list('Package History', 'Package History'); const h = ((await poll(() => search(S.pack1), v => Array.isArray(v) && v.length, 60)) || []).filter(x => x['Package Name'] === S.pack1); c.eq('rows in Package History', h.length, 1); const x = h[0] || {}; c.saw(`the row: ${JSON.stringify(x).slice(0, 420)}`);
  c.eq('origin, destination, product', [x['Origin Location'], x['Destination Location'], x.Product].join(' | '), [a, 'Partners/Customers', N.mug].join(' | ')); c.ok('date and operation are filled', !!x.Date && !!x.Operation, `${x.Date} ${x.Operation}`);
  const y = (await api.find('Package History', S.pack1, ['Package Name', 'Quantity', 'Unit'])).filter(z => z['Package Name'] === S.pack1); c.eq('quantity and unit (columns off the screen, read as stored)', y.map(z => `${num(z.Quantity)} ${z.Unit}`).join(', '), '10 Units');
  S.Pback = S.Pback || await born(TR, id, 'Backorders'); await c.lines(TR, T.need('Pback'), OPS, [{'Product': N.saucer, 'Demand': 6}], {secs: 60}); if ((await status(S.Pback)) !== 'Cancelled') c.eq('package on the backorder', Object.values(await boxes(S.Pback)).join(''), ''); await cancel(c, S.Pback);
}, {limit: 480});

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
const editLine = async (c, table, child, word, values) => { await openLine(table, child, word); await ems.fill(values, {ws: child}); const r = await ems.save(); c.saved(`${Object.entries(values).map(([k, v]) => `${k} ${v}`).join(', ')}`, r); await shutLine(); return r; };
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
const stockIs = async (c, name, want, secs = 60) => { let s; const lean = o => JSON.stringify(Object.entries(o).filter(([, v]) => v.some(Boolean)).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { s = await stock(name); if (lean(s) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`stock of ${name.replace(/^TEST 26DEC WMS /, '')} [on hand, reserved, free]`, lean(s), lean(want)); return s; };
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
const said = async (wf, from, title, rx, secs = 90) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
// ─── more helpers of the flows 06 to 11
const TR = 'Transfers', MOVE = 'Stock Moves', LINE = 'Stock Move Lines', OPS = 'Operations', DET = 'Detailed Operations', B = T.from('E2E-WMS-01').names;
const short = x => String(x).replace(/^TEST 26DEC\w* WMS\w* /, '');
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
const SQ = 'Stock', APPLY = '6ac5b679acc2cad9b03625ab', RECORD = '6ac5b655acc2cad9b0361e64', JOIN = '6b2834a3e4b29d3f7dc224b8', today = T.day(0), WIN = '.hap-modal:visible, .mdModal:visible', ME = 'Boon Hong Chai (Travis)';
const bal = async id => (await api.get(SQ, id, ['Balance Reference']))['Balance Reference'], qty = async id => num((await api.get(SQ, id, ['On Hand']))['On Hand']);
const stockLine = async (c, key, v) => { if (!S[key]) { const r = await ems.create(SQ, v, 'Stock'); c.saved(`stock line ${key}`, r); S[key] = r.rowId; } return T.need(key); };
// the button Count, its number, and what stands on the line then
const typed = async (c, id, q) => { await ems.open(SQ, id); const p = await ems.press('Count', {fill: {'Counted': q}}); c.saved(`Count ${q}`, p); await c.until(SQ, id, {'Counted': q}, 60); return p; };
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
const lineIs = async (c, name, place, hand, box, secs = 90) => { const v = await poll(() => lineAt(name, place, box), x => (x ? x.hand : 0) === hand, secs); c.eq(`${short(name)} at ${short(place)}${box === undefined ? '' : box ? ` in ${box}` : ' loose'}`, v ? v.hand : 0, hand); return v; };
// the packages a transfer packs into, per product: {product: package}
const boxes = async id => { const o = {}; for (const l of await api.related(TR, id, DET, ['Product', 'Quantity', 'Destination Package', 'To'])) if (num(l.Quantity)) o[l.Product] = l['Destination Package'] || (await api.get(LINE, l._rowid, ['Destination Package']))['Destination Package'] || ''; return o; };
const boxId = async ref => ((await api.find(PK, ref, ['Package Reference'])).find(x => x['Package Reference'] === ref) || {})._rowid;
const boxIs = async (c, ref, want, secs = 90) => { const id = await poll(() => boxId(ref), undefined, 30); return c.until(PK, id, want, secs); };
const contents = async ref => { const o = {}; for (const x of await api.related(PK, await boxId(ref), 'Contents', ['Product', 'On Hand', 'Location'])) if (num(x['On Hand'])) o[x.Product] = num(x['On Hand']); return o; };
const holds = async (c, ref, want, secs = 90) => { const lean = o => JSON.stringify(Object.entries(o).map(([k, v]) => [short(k), v]).sort()); const v = await poll(() => contents(ref), o => o && lean(o) === lean(want), secs); c.eq(`${ref} holds`, lean(v || {}), lean(want)); };
const goes = async (c, id, name, want, secs = 90) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.To] = (o[l.To] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`To of ${short(name)}`, lean(o), lean(want)); return o; };
// Put In Pack: with a type or a package its window asks; without, it packs at once. Waits until every named product has a package that was not there before
const pack = async (c, id, products, fill, had = []) => { await ems.open(TR, id); const p = await push(PIP, fill ? {fill} : {}); c.ok(`${PIP}: no error`, !(p.errors || []).length, (p.errors || []).join(' ')); const o = await poll(() => boxes(id), x => x && products.every(n => x[n] && !had.includes(x[n])), 90); await sleep(3000); return {...p, boxes: o || {}}; };
const shut = async () => { await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(700); };
const receipt = async (c, key, lines) => { if (!S[key]) S[key] = await transfer(c, S.names.boxed, B.supplier, lines, {'Source Document': T.name(`receipt ${key}`)}); await toDo(c, T.need(key), /Ready|Done/); return S[key]; };
const inView = async (ws, view, word, field) => { await ems.list(ws, view); return ((await search(word)) || []).filter(x => x[field] === word).length; };
const pickedOn = async (c, id, name) => { await ems.open(TR, id); await editLine(c, OPS, MOVE, name, {'Picked': 'on'}); await sleep(3000); };
// until the goods have moved the outer package stands in the hidden field Destination Container, afterwards in Container
const outerOf = async box => { const x = await api.get(PK, await boxId(box), ['Container', 'Destination Container']); return x.Container || x['Destination Container'] || ''; };
const inside = async (ref, n = 2) => { const id = await boxId(ref); let v = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && v.length < n;) { await ems.open(PK, id); const { loc } = await ems.item('Packages Inside'); await loc.scrollIntoViewIfNeeded().catch(() => {}); v = (await poll(() => ems.rows('Packages Inside'), x => x && x.length >= n, 10)) || []; } return v.map(x => x['Package Reference']).sort(); };
await T.step(4, async c => {
  const N = S.names; if (!S.Q) S.Q = await transfer(c, N.packed, B.customer, [[N.mug, 4], [N.saucer, 4]], {'Source Document': T.name('delivery Q')}); const id = T.need('Q'); await toDo(c, id, /Ready|Done/); c.has('number of the type', await ref(id), `${B.MA}/PD/`);
  if (!S.q1) { await reservedIs(c, id, N.saucer, 4); await pickedOn(c, id, N.mug); const p = await pack(c, id, [N.mug], {'Package Type': N.box}); c.has('the window asks for the type', p.window || '', 'Package Type'); c.ok('and for a package', /Package(?! Type)/.test(p.window || ''), p.window); S.q1 = p.boxes[N.mug]; c.eq('package of the saucers after the first press', p.boxes[N.saucer] || '', ''); }
  if (!S.q2) { await pickedOn(c, id, N.saucer); const p = await pack(c, id, [N.saucer], {'Package Type': N.box}); S.q2 = p.boxes[N.saucer]; c.eq('package of the mugs after the second press', p.boxes[N.mug], S.q1); }
  c.ok('two boxes with the code and a number', S.q1 !== S.q2 && [S.q1, S.q2].every(x => new RegExp(`^${S.BX}\\d+$`).test(x || '')), `${S.q1}, ${S.q2}`); for (const b of [S.q1, S.q2]) await boxIs(c, b, {'Package Type': N.box}, 30);
}, {limit: 480});
await T.step(5, async c => {
  const N = S.names, id = T.need('Q'); if (!S.q3) { await sleep(3000); await ems.open(TR, id); await press(c, PIP, {fill: {'Package Type': N.pallet}}); S.q3 = await poll(() => outerOf(S.q1), undefined, 90); } c.eq('outer package of the second box', await outerOf(S.q2), S.q3); await boxIs(c, T.need('q3'), {'Package Type': N.pallet}, 30);   if ((await status(id)) !== 'Done') await done(c, id); c.eq('Packages Inside of the outer one', (await inside(S.q3)).join(', '), [S.q1, S.q2].sort().join(', ')); for (const b of [S.q1, S.q2, S.q3]) await boxIs(c, b, {'Location': 'Partners/Customers'}, 90); await holds(c, S.q1, {[N.mug]: 4}); await holds(c, S.q2, {[N.saucer]: 4});
  await ems.open(PK, await boxId(S.q1)); const p = await ems.press('Transfers', {confirm: false}); await sleep(2500); const w = (await page1.locator(WIN).last().innerText().catch(() => '')).replace(/\s+/g, ' '); c.has('Transfers of the box', `${p.window || ''} ${w}`, await ref(id)); await shut();
}, {limit: 480});
await T.step(6, async c => {
  const N = S.names; if (!S.putB) { const r = await ems.create(PW, {'When Product Arrives In': st(), 'Package Types': N.box, 'Store to': shelf('shelfB'), 'Sublocation Strategy': 'No'}, PW); c.saved('putaway rule of the box', r); S.putB = r.rowId; await sleep(3000); }
  const id = await receipt(c, 'in1', [[N.mug, 12], [N.saucer, 12]]); if (!S.b1) { const p = await pack(c, id, [N.mug, N.saucer], {'Package Type': N.box}); S.b1 = p.boxes[N.mug]; c.eq('one box for both', p.boxes[N.saucer], S.b1); }
  if ((await status(id)) !== 'Done') { await goes(c, id, N.mug, {[shelf('shelfB')]: 12}); await goes(c, id, N.saucer, {[shelf('shelfB')]: 12}); await done(c, id); } if (!S.in2) { await boxIs(c, T.need('b1'), {'Location': shelf('shelfB'), 'Quantity in Package': 24}); await holds(c, S.b1, {[N.mug]: 12, [N.saucer]: 12}); }
}, {limit: 480});
await T.step(7, async c => {
  const N = S.names, id = await receipt(c, 'in2', [[N.mug, 3]]);
  if ((await status(id)) !== 'Done') {
    if (!(await boxes(id))[N.mug]) { await ems.open(TR, id); await ems.press(PIP, {confirm: false}); await ems.idle(700, 6000); const mine = await offered('Package', S.b1), gone = await offered('Package', T.need('pack1')), gone2 = await offered('Package', T.need('q1')); c.ok('the box on Shelf B is offered', mine.includes(S.b1), mine.slice(0, 5).join(', ')); c.ok('packages at a customer are not offered', !gone.includes(S.pack1) && !gone2.includes(S.q1), [...gone, ...gone2].slice(0, 6).join(', '));
      const all = await offered('Package'); c.saw(`offered without a search: ${all.slice(0, 12).join(', ')}`); await ems.fill({'Package': S.b1}); const r = await ems.submit(); c.saved('Put In Pack into the box', r); }
    c.eq('package of the 3 mugs', (await poll(() => boxes(id), x => x && x[N.mug], 90) || {})[N.mug], S.b1); await goes(c, id, N.mug, {[shelf('shelfB')]: 3}); await done(c, id);
  }
  if (!S.moved) { await boxIs(c, S.b1, {'Location': shelf('shelfB'), 'Quantity in Package': 27}); await holds(c, S.b1, {[N.mug]: 15, [N.saucer]: 12}); }
}, {limit: 420});
