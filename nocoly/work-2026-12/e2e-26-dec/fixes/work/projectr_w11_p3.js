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
const inside = async (ref, n = 2) => { const id = await boxId(ref); let v = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && v.length < n;) { await ems.open(PK, id); const { loc } = await ems.item('Packages Inside'); await loc.scrollIntoViewIfNeeded().catch(() => {}); v = (await poll(() => ems.rows('Packages Inside'), x => x && x.length >= n, 10)) || []; } return v.map(x => x['Package Reference']).sort(); };
await T.step(8, async c => {
  const N = S.names, a = shelf('shelfA'), b = shelf('shelfB'), box = T.need('b1');
  if (!S.moved) { const ids = [(await lineAt(N.mug, b, box)).id, (await lineAt(N.saucer, b, box)).id]; await ems.list(SQ, 'On Hand'); await search(box); c.eq('rows ticked', await tick(ids), 2); await above('Relocate'); await ems.fill({'Relocate To': a}); const r = await ems.submit(); c.saw(`answer: ${JSON.stringify(r).slice(0, 120)}`); await boxIs(c, box, {'Location': a, 'Quantity in Package': 27}); await holds(c, box, {[N.mug]: 15, [N.saucer]: 12}); S.moved = true; }
  if (!S.D5) S.D5 = await transfer(c, 'Delivery Orders', B.customer, [[N.mug, 5]], {'Source Document': T.name('delivery out of the box')}); await toDo(c, T.need('D5'), /Ready|Done/);
  if ((await status(S.D5)) !== 'Done') { await reservedIs(c, S.D5, N.mug, 5); await ems.open(TR, S.D5); await editLine(c, DET, LINE, x => x.Product === N.mug && num(x.Quantity) > 0, {'From': a, 'Source Package': box}); await ems.reload(); await done(c, S.D5); }
  if (!S.outOf) { await holds(c, box, {[N.mug]: 10, [N.saucer]: 12}); await boxIs(c, box, {'Location': a, 'Quantity in Package': 22}); } await lineIs(c, N.mug, a, 26, '');
}, {limit: 480});
await T.step(9, async c => {
  const N = S.names, a = shelf('shelfA'), box = T.need('b1'); if (!S.outOf) { const x = await lineAt(N.saucer, a, box); await ems.open(SQ, x.id); c.saved('Relocate the saucers', await ems.press('Relocate', {fill: {'Relocate To': shelf('bin1')}})); S.outOf = true; } await lineIs(c, N.saucer, shelf('bin1'), 12, ''); await lineIs(c, N.saucer, a, 0, box);
  if (!S.unpacked) { await holds(c, box, {[N.mug]: 10}); await boxIs(c, box, {'Location': a, 'Quantity in Package': 10}); }
}, {limit: 300});
await T.step(10, async c => {
  const N = S.names, a = shelf('shelfA'), box = T.need('b1'), id = await boxId(box); if (!S.outer) { const r = await ems.create(PK, {'Package Type': N.pallet}, PK); c.saved('empty package', r); S.outer = r.rowId; } const o = S.outerNo = S.outerNo || (await poll(async () => (await api.get(PK, T.need('outer'), ['Package Reference']))['Package Reference'], undefined, 30));
  if (!S.unpacked) {
    await c.rec(PK, S.outer, {'Location': ''}); c.saved('Container of the box', await ems.edit(PK, id, {'Container': o})); await c.until(PK, S.outer, {'Location': a}, 90); await c.until(PK, id, {'Container': o, 'Location': a}, 30); c.eq('Packages Inside of the outer one', (await inside(o, 1)).join(', '), box);
  }
  // the other way round: the box must not become the container of its own container, and the user must learn why
  if ((await api.get(PK, id, ['Container'])).Container !== o) { c.saved('the box into the outer one again', await ems.edit(PK, id, {'Container': o})); await sleep(9000); }
  await ems.open(PK, S.outer); const mine = await offered('Container', box); if (!mine.includes(box)) { c.saw('the box is not offered as container of its own container'); return; }
  const t = since(), r = await ems.edit(PK, S.outer, {'Container': box}); if (!r.ok) { c.refused('the box as container of its own container', r); await ems.discard(); return; }
  c.eq('Container of the outer one a little later', await poll(async () => (await api.get(PK, S.outer, ['Container'])).Container || 'empty', x => x === 'empty', 60), 'empty');
  const h = await poll(async () => process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', '6b2e77b0e4b29d3f7dfd39ac', '--since', t, '--title', o, '--steps']).toString().split('\n').filter(l => l.slice(0, 19) >= t && /\| done \|/.test(l)).pop(), undefined, 60) || '';
  c.ok('the user is told why the box was taken out again (a notice, or a card as the step after)', !!(h.split(' | ')[3] || '-').replace(/^-$/, '') || /Not into a package that lies inside it > (?!Does it stand somewhere)/.test(h), `no word: ${h.slice(-330)}`);
}, {limit: 360});
await T.step(11, async c => {
  const N = S.names, a = shelf('shelfA'), id = await boxId(T.need('b1')); if (S.mugs === undefined) S.mugs = num((await api.get('Products', S.mug, ['On Hand']))['On Hand']);
  if (!S.unpacked) { await ems.open(PK, id); await press(c, 'Unpack'); await lineIs(c, N.mug, a, 36, ''); await sleep(3000); await ems.open(PK, id); await press(c, 'Refresh Contents'); S.unpacked = true;
    await c.until(PK, T.need('outer'), {'Quantity in Package': zero, 'Location': ''}, 60); }      // the outer package held only this box: it stands nowhere either (Odoo: _compute_package_info)
  await c.until(PK, id, {'Quantity in Package': zero, 'Location': ''}, 90); await holds(c, S.b1, {}); if (!S.in3) { await lineIs(c, N.mug, a, 36, ''); await c.until('Products', S.mug, {'On Hand': S.mugs}, 60); }
}, {limit: 300});

