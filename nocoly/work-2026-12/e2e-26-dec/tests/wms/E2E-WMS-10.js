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
const SC = 'Storage Categories', PW = 'Putaway Rules', LOC = 'Locations', SR = 'Stock Rules', row = () => `${st()}/${S.names.row}`, r_ = k => `${row()}/${S.names[k]}`, cold = () => `${B.MA}/${S.names.cold}`;
const lineAt = async (name, place) => { const x = (await api.find(SQ, name, ['Product', 'Location', 'On Hand', 'Reserved'], {pageSize: 60})).find(y => y.Product === name && String(y.Location) === place); return x && {id: x._rowid, hand: num(x['On Hand']), reserved: num(x.Reserved)}; };
const lineIs = async (c, name, place, hand, secs = 180) => { const v = await poll(() => lineAt(name, place), x => (x ? x.hand : 0) === hand, secs); c.eq(`${short(name)} at ${short(place)}`, v ? v.hand : 0, hand); return v; };
// where the lines of a transfer lead for a product: {place: quantity}
const goes = async (c, id, name, want, secs = 180) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.To] = (o[l.To] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`To of ${short(name)}`, lean(o), lean(want)); return o; };
// a receipt up to Ready
const receive = async (c, key, lines, more = {}) => { if (!S[key]) S[key] = await transfer(c, 'Receipts', B.supplier, lines, {'Source Document': T.name(`receipt ${key}`), ...more}); await toDo(c, T.need(key), /Ready|Done/); return S[key]; };
const shut = async () => { await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(700); const q = page1.locator('.hap-modal:visible button').filter({hasText: /^\s*(Discard|Don't Save|Leave|OK|Confirm)\s*$/}); if (await q.count()) await q.last().click().catch(() => {}); await sleep(500); };
const inView = async (ws, view, word, field) => { await ems.list(ws, view); return ((await search(word)) || []).filter(x => x[field] === word).length; };
// a window whose last content was not saved brings it back ("Restored to the last interrupted content"): clear it and open the window anew, so that only what is typed here stands in it
const CAP = 'Storage Capacity Lines';
const addCap = async v => {
  for (let i = 0; i < 4; i++) {
    await ems.press('Add a Capacity', {confirm: false}); const bar = page1.locator('.workSheetNewRecord:visible .editingBar, .hap-modal:visible .editingBar').filter({hasText: /Restored to/}).last();
    let old = false; for (const t0 = Date.now(); Date.now() - t0 < 2500 && !old; await sleep(250)) old = (await bar.count()) > 0 && await ems.inside(bar);
    if (!old) break; await bar.getByText(/^\s*Clear\s*$/).first().click(); await ems.idle(600, 6000); await shut(); await ems.reload();
  }
  await ems.fill(v, {ws: CAP}); return ems.submit();
};
await T.step(1, async c => {
  S.names = S.names || {small: T.name('Small parts'), row: T.name('Row'), r1: T.name('R1'), r2: T.name('R2'), r3: T.name('R3'), dowel: T.name('dowel'), plate: T.name('plate'), brick: T.name('lead brick'), rope: T.name('rope'), crate: T.name('Crate'), cold: T.name('Cold room'), route: T.name('Keep cool'), push: T.name('To the cold room'), vaccine: T.name('vaccine')}; const N = S.names;
  if (!S.small) { const r = await ems.create(SC, {'Storage Category': N.small, 'Allow New Product': 'Allow mixed products', 'Maximum Weight': 10}, SC); c.saved('storage category', r); S.small = r.rowId; }
  for (const [k, v] of [['row', {'Location Name': N.row, 'Parent Location': st(), 'Location Type': 'Internal'}], ...['r1', 'r2', 'r3'].map(x => [x, {'Location Name': N[x], 'Parent Location': row(), 'Location Type': 'Internal', 'Storage Category': N.small}])]) if (!S[k]) { const r = await ems.create(LOC, v, LOC); c.saved(k, r); S[k] = r.rowId; await c.until(LOC, r.rowId, {'Full Location Path': `${v['Parent Location']}/${N[k]}`}, 90); }
  await product(c, 'dowel', {'Weight': 0.1}); await product(c, 'plate', {}); await product(c, 'brick', {'Weight': 3}); await product(c, 'rope', {});
  if (!(await api.related(SC, S.small, 'Capacity Lines', ['Product'])).length) { await ems.open(SC, S.small); c.saved('capacity of the dowel', await addCap({'Product': N.dowel, 'Quantity': 30})); }
  await c.lines(SC, S.small, 'Capacity Lines', [{'Product': N.dowel, 'Quantity': 30}], {secs: 90}); await ems.open(SC, S.small); await ems.press('Locations', {confirm: false}); const v = await poll(() => ems.rows('Locations'), x => x && x.length >= 3, 30); c.eq('places in the window Locations', (v || []).map(x => short(String(Object.values(x).find(y => /R\d$/.test(String(y))) || '?').split('/').pop())).sort().join(', '), [N.r1, N.r2, N.r3].map(short).join(', ')); await shut();
}, {limit: 1200});
await T.step(2, async c => {
  const N = S.names, kinds = (await api.find('Package Types', '', ['Package Type'], {pageSize: 200})).map(x => x['Package Type']).filter(Boolean), any = kinds.find(x => !/^TEST/.test(x)) || kinds[0]; c.ok('a package type is there', !!any, any);
  for (const [what, v, rx] of [['dowel with 0', {'Product': N.dowel, 'Quantity': 0}, /greater than zero/], ['a second line of the dowel', {'Product': N.dowel, 'Quantity': 10}, /already has a capacity|Duplicate/i], ['neither product nor package type', {'Quantity': 5}, /Choose a Product or a Package Type/], ['product and package type', {'Product': N.plate, 'Package Type': any, 'Quantity': 5}, /not both/]]) {
    await ems.open(SC, T.need('small')); c.refused(what, await addCap(v), rx); await shut(); }
  await ems.reload(); c.eq('capacity lines', (await api.related(SC, S.small, 'Capacity Lines', ['Product', 'Quantity'])).filter(x => x.Product).map(x => `${short(x.Product)} ${num(x.Quantity)}`).join(', '), `${short(N.dowel)} 30`);
}, {limit: 1200});
await T.step(3, async c => {
  const N = S.names; if (!S.crate) { await fresh('Package Types', 'Package Types'); await ems.fill({'Package Type': N.crate, 'Size — Length': -1, 'Size — Width': 30, 'Size — Height': 30, 'Weight': 0.4, 'Max Weight': 20}); c.refused('Length -1', await ems.submit(), /must be positive/); await ems.fill({'Size — Length': 40}); const r = await ems.submit(); c.saved('package type', r); S.crate = r.rowId; }
  await c.until('Package Types', T.need('crate'), {'Package Type': N.crate, 'Size — Length': 40, 'Max Weight': 20}, 90); if (!(await api.related('Package Types', S.crate, 'Storage Category Capacity', [])).length) { await ems.open('Package Types', S.crate); c.saved('capacity of the crate', await addCap({'Storage Category': N.small, 'Quantity': 2})); }
  await c.lines('Package Types', S.crate, 'Storage Category Capacity', [{'Storage Category': N.small, 'Quantity': 2}], {secs: 90}); await c.lines(SC, T.need('small'), 'Capacity Lines', [{'Product': N.dowel, 'Quantity': 30}, {'Package Type': N.crate, 'Quantity': 2}], {secs: 90});
}, {limit: 1200});
await T.step(4, async c => {
  const N = S.names; for (const [k, v] of [['dowel', {'Store to': row(), 'Sublocation Strategy': 'Closest Location'}], ['brick', {'Store to': row(), 'Sublocation Strategy': 'Closest Location'}], ['plate', {'Store to': shelf('shelfA'), 'Sublocation Strategy': 'No'}], ['rope', {'Store to': row(), 'Sublocation Strategy': 'Last Used'}]]) {
    if (S['put_' + k]) continue; await fresh(PW, PW); await ems.fill({'When Product Arrives In': st(), 'Product': N[k], ...v}); if (/Closest/.test(v['Sublocation Strategy'])) { c.refused(`${k}: Closest Location without a category`, await ems.submit(), /Having Category/); await ems.fill({'Having Category': N.small}); }
    const r = await ems.submit(); c.saved(`putaway rule of ${k}`, r); S['put_' + k] = r.rowId; }
  for (const [k, s] of [['dowel', 'Closest Location'], ['brick', 'Closest Location'], ['plate', 'No'], ['rope', 'Last Used']]) await c.until(PW, T.need('put_' + k), {'Product': N[k], 'Sublocation Strategy': s, 'When Product Arrives In': st(), 'Store to': k === 'plate' ? shelf('shelfA') : row()}, 90);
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
const SC = 'Storage Categories', PW = 'Putaway Rules', LOC = 'Locations', SR = 'Stock Rules', row = () => `${st()}/${S.names.row}`, r_ = k => `${row()}/${S.names[k]}`, cold = () => `${B.MA}/${S.names.cold}`;
const lineAt = async (name, place) => { const x = (await api.find(SQ, name, ['Product', 'Location', 'On Hand', 'Reserved'], {pageSize: 60})).find(y => y.Product === name && String(y.Location) === place); return x && {id: x._rowid, hand: num(x['On Hand']), reserved: num(x.Reserved)}; };
const lineIs = async (c, name, place, hand, secs = 180) => { const v = await poll(() => lineAt(name, place), x => (x ? x.hand : 0) === hand, secs); c.eq(`${short(name)} at ${short(place)}`, v ? v.hand : 0, hand); return v; };
// where the lines of a transfer lead for a product: {place: quantity}
const goes = async (c, id, name, want, secs = 180) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.To] = (o[l.To] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`To of ${short(name)}`, lean(o), lean(want)); return o; };
// a receipt up to Ready
const receive = async (c, key, lines, more = {}) => { if (!S[key]) S[key] = await transfer(c, 'Receipts', B.supplier, lines, {'Source Document': T.name(`receipt ${key}`), ...more}); await toDo(c, T.need(key), /Ready|Done/); return S[key]; };
const shut = async () => { await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(700); const q = page1.locator('.hap-modal:visible button').filter({hasText: /^\s*(Discard|Don't Save|Leave|OK|Confirm)\s*$/}); if (await q.count()) await q.last().click().catch(() => {}); await sleep(500); };
const inView = async (ws, view, word, field) => { await ems.list(ws, view); return ((await search(word)) || []).filter(x => x[field] === word).length; };
await T.step(5, async c => {
  const N = S.names, id = await receive(c, 'in1', [[N.dowel, 24], [N.plate, 10]]); if ((await status(id)) !== 'Done') { await goes(c, id, N.dowel, {[r_('r1')]: 24}); await goes(c, id, N.plate, {[shelf('shelfA')]: 10}); await done(c, id); await lineIs(c, N.dowel, r_('r1'), 24); await lineIs(c, N.plate, shelf('shelfA'), 10); } c.eq('status', await status(id), 'Done');
}, {limit: 1200});
await T.step(6, async c => {
  const N = S.names, id = await receive(c, 'in2', [[N.dowel, 12]]); if ((await status(id)) !== 'Done') { await goes(c, id, N.dowel, {[r_('r2')]: 12}); await done(c, id); } await lineIs(c, N.dowel, r_('r1'), 24); await lineIs(c, N.dowel, r_('r2'), 12);
}, {limit: 1200});
await T.step(7, async c => {
  const N = S.names, id = await receive(c, 'in3', [[N.brick, 3]]); if ((await status(id)) !== 'Done') { await goes(c, id, N.brick, {[r_('r3')]: 3}); await done(c, id); } await lineIs(c, N.brick, r_('r3'), 3); await sleep(4000);
  const two = await receive(c, 'in4', [[N.brick, 1]]); if ((await status(two)) !== 'Done') { await goes(c, two, N.brick, {[r_('r1')]: 1}); await done(c, two); } await lineIs(c, N.brick, r_('r1'), 1);
}, {limit: 1200});
await T.step(8, async c => {
  const N = S.names, id = await receive(c, 'in5', [[N.rope, 5]]); if ((await status(id)) !== 'Done') { await reservedIs(c, id, N.rope, 5); c.saw(`first proposal: ${(await reserved(id, N.rope)).map(x => short(x.To)).join()}`); await ems.open(TR, id); await editLine(c, DET, LINE, N.rope, {'To': r_('r2')}); await ems.reload(); await done(c, id); } if (!S.in6) await lineIs(c, N.rope, r_('r2'), 5); await sleep(4000);
  const two = await receive(c, 'in6', [[N.rope, 5]]); if ((await status(two)) !== 'Done') { await goes(c, two, N.rope, {[r_('r2')]: 5}); await done(c, two); } await lineIs(c, N.rope, r_('r2'), 10);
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
const SC = 'Storage Categories', PW = 'Putaway Rules', LOC = 'Locations', SR = 'Stock Rules', row = () => `${st()}/${S.names.row}`, r_ = k => `${row()}/${S.names[k]}`, cold = () => `${B.MA}/${S.names.cold}`;
const lineAt = async (name, place) => { const x = (await api.find(SQ, name, ['Product', 'Location', 'On Hand', 'Reserved'], {pageSize: 60})).find(y => y.Product === name && String(y.Location) === place); return x && {id: x._rowid, hand: num(x['On Hand']), reserved: num(x.Reserved)}; };
const lineIs = async (c, name, place, hand, secs = 180) => { const v = await poll(() => lineAt(name, place), x => (x ? x.hand : 0) === hand, secs); c.eq(`${short(name)} at ${short(place)}`, v ? v.hand : 0, hand); return v; };
// where the lines of a transfer lead for a product: {place: quantity}
const goes = async (c, id, name, want, secs = 180) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.To] = (o[l.To] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`To of ${short(name)}`, lean(o), lean(want)); return o; };
// a receipt up to Ready
const receive = async (c, key, lines, more = {}) => { if (!S[key]) S[key] = await transfer(c, 'Receipts', B.supplier, lines, {'Source Document': T.name(`receipt ${key}`), ...more}); await toDo(c, T.need(key), /Ready|Done/); return S[key]; };
const shut = async () => { await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(700); const q = page1.locator('.hap-modal:visible button').filter({hasText: /^\s*(Discard|Don't Save|Leave|OK|Confirm)\s*$/}); if (await q.count()) await q.last().click().catch(() => {}); await sleep(500); };
const inView = async (ws, view, word, field) => { await ems.list(ws, view); return ((await search(word)) || []).filter(x => x[field] === word).length; };
await T.step(9, async c => {
  const N = S.names, a = shelf('shelfA'), id = await receive(c, 'in7b', [[N.plate, 5]]);
  if ((await status(id)) !== 'Done') {
    await goes(c, id, N.plate, {[a]: 5}); await sleep(3000); c.saved('Destination Location Row', await ems.edit(TR, id, {'Destination Location': row()})); await goes(c, id, N.plate, {[row()]: 5}, 120); await c.until(MOVE, (await opOf(id, N.plate))._rowid, {'Destination Location': row()}, 90);
    await sleep(3000); c.saved('Destination Location MA/Stock', await ems.edit(TR, id, {'Destination Location': st()})); await c.until(MOVE, (await opOf(id, N.plate))._rowid, {'Destination Location': st()}, 90); await sleep(15000); await goes(c, id, N.plate, {[row()]: 5}, 10);
    c.saw('the flow expected the line to go to Shelf A again. A line that lies inside the new place stays where it is, as in Odoo (stock_move.py, _set_location_dest_id: a line whose place is below the new one is left alone); workflow 6b2d9739e4b29d3f7d89d8d7 says so in its code. The user sets To by hand');
    await ems.open(TR, id); await editLine(c, DET, LINE, N.plate, {'To': a}); await goes(c, id, N.plate, {[a]: 5}); await ems.reload(); await done(c, id);
  }
  await lineIs(c, N.plate, a, S.in8 ? (await lineAt(N.plate, a)).hand : 15);
}, {limit: 1200});
await T.step(10, async c => {
  const N = S.names, rule = T.need('put_plate'); if (!S.in8) { await ems.open(PW, rule); await press(c, 'Archive'); c.eq('in Archived', await poll(async () => { await ems.list(PW, 'Archived'); return ((await search(N.plate)) || []).filter(x => x.Product === N.plate).length; }, v => v === 1, 60), 1); await sleep(3000); }
  const id = await receive(c, 'in8', [[N.plate, 1]]); if ((await status(id)) !== 'Done') { await goes(c, id, N.plate, {[st()]: 1}); await done(c, id); } await lineIs(c, N.plate, st(), 1);
  if (!S.in9) { await ems.open(PW, rule, 'Archived'); await press(c, 'Unarchive'); await poll(async () => { await ems.list(PW, PW); return ((await search(N.plate)) || []).filter(x => x.Product === N.plate).length; }, v => v === 1, 60); await sleep(3000); }
  const two = await receive(c, 'in9', [[N.plate, 1]]); if ((await status(two)) !== 'Done') { await goes(c, two, N.plate, {[shelf('shelfA')]: 1}); await done(c, two); } await lineIs(c, N.plate, shelf('shelfA'), 16);
}, {limit: 1200});
await T.step(11, async c => {
  const N = S.names, CARD = '6b2eef57e4b29d3f7d0b3fb5'; if (!S.cold) { const r = await ems.create(LOC, {'Location Name': N.cold, 'Parent Location': B.MA, 'Location Type': 'Internal'}, LOC); c.saved('Cold room', r); S.cold = r.rowId; } await c.until(LOC, T.need('cold'), {'Full Location Path': cold()}, 90);
  if (!S.route) { const r = await ems.create('Routes', {'Route': N.route, 'Products': 'on'}, 'Routes'); c.saved('route', r); S.route = r.rowId; }
  // the card itself is not seen in this browser: the run history has the steps that ran
  const ran = async from => { let x = ''; for (const t0 = Date.now(); ; await sleep(3000)) { x = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', CARD, '--since', from, '--title', N.push, '--steps']).toString().split('\n').filter(l => l.slice(0, 19) >= from && /\| done \|/.test(l)).join(' // '); if (x || Date.now() - t0 > 90000) return x.slice(-400); } };      // the history is read by the minute: only runs since the press count
  let t = since(); if (!S.push) { await fresh(SR, SR); await ems.fill({'Rule Name': N.push, 'Action': 'Push To', 'Route': N.route, 'Operation Type': `${B.main}: Internal Transfers`}); await poll(() => ems.value('Source Location'), v => !!v, 20); await ems.fill({'Automatic Move': 'Manual Operation', 'Source Location': st(), 'Destination Location': cold(), 'Push Applicability': 'big ones only'}); const r = await ems.submit(); c.saved('push rule', r); S.push = r.rowId; }
  else if (!S.cardA) c.saved('first text', await ems.edit(SR, S.push, {'Push Applicability': 'big ones only'}));
  if (!S.cardA) { c.has('a card says why the first text cannot be read', await ran(t), 'Say why the text cannot be read'); S.cardA = true; }
  if (!S.cardB) { await sleep(9000); t = since(); c.saved('second text', await ems.edit(SR, T.need('push'), {'Push Applicability': "[('Quantity', '>=', 10)]"})); const x = await ran(t); c.ok('no card about the second text', /Can it be read/.test(x) && !/Say why/.test(x), x); S.cardB = true; }
  if (!S.in12) await c.until(SR, S.push, {'Action': 'Push To', 'Source Location': st(), 'Destination Location': cold(), 'Push Applicability': "[('Quantity', '>=', 10)]", 'Route': N.route}, 90);
}, {limit: 1200});
await T.step(12, async c => {
  const N = S.names; await product(c, 'vaccine', {'Cost': 5, 'Routes': N.route}); const id = await receive(c, 'in10', [[N.vaccine, 4]]); await done(c, id); await lineIs(c, N.vaccine, st(), 4); if (!S.in11) { await sleep(20000); c.eq('what follows the 4', (await api.related(TR, id, 'Next Transfers', ['Reference'])).length, 0); }
  const two = await receive(c, 'in11', [[N.vaccine, 12]], {'Priority': 'Urgent'}); await done(c, two); S.go11 = S.go11 || await born(TR, two, 'Next Transfers'); await c.until(TR, T.need('go11'), {'Status': /Ready|Done/, 'Priority': 'Urgent', 'Operation Type': `${B.main}: Internal Transfers`, 'Source Location': st(), 'Destination Location': cold()}, 300); await c.lines(TR, S.go11, OPS, [{'Product': N.vaccine, 'Demand': 12}], {secs: 90}); await done(c, S.go11); if (!S.in12) { await lineIs(c, N.vaccine, cold(), 12); await lineIs(c, N.vaccine, st(), 4); }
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
const SC = 'Storage Categories', PW = 'Putaway Rules', LOC = 'Locations', SR = 'Stock Rules', row = () => `${st()}/${S.names.row}`, r_ = k => `${row()}/${S.names[k]}`, cold = () => `${B.MA}/${S.names.cold}`;
const lineAt = async (name, place) => { const x = (await api.find(SQ, name, ['Product', 'Location', 'On Hand', 'Reserved'], {pageSize: 60})).find(y => y.Product === name && String(y.Location) === place); return x && {id: x._rowid, hand: num(x['On Hand']), reserved: num(x.Reserved)}; };
const lineIs = async (c, name, place, hand, secs = 180) => { const v = await poll(() => lineAt(name, place), x => (x ? x.hand : 0) === hand, secs); c.eq(`${short(name)} at ${short(place)}`, v ? v.hand : 0, hand); return v; };
// where the lines of a transfer lead for a product: {place: quantity}
const goes = async (c, id, name, want, secs = 180) => { let o; const lean = x => JSON.stringify(Object.entries(x).sort()); for (const t0 = Date.now(); ; await sleep(1500)) { o = {}; for (const l of await reserved(id, name)) if (num(l.Quantity)) o[l.To] = (o[l.To] || 0) + num(l.Quantity); if (lean(o) === lean(want) || Date.now() - t0 > secs * 1000) break; } c.eq(`To of ${short(name)}`, lean(o), lean(want)); return o; };
// a receipt up to Ready
const receive = async (c, key, lines, more = {}) => { if (!S[key]) S[key] = await transfer(c, 'Receipts', B.supplier, lines, {'Source Document': T.name(`receipt ${key}`), ...more}); await toDo(c, T.need(key), /Ready|Done/); return S[key]; };
const shut = async () => { await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(700); const q = page1.locator('.hap-modal:visible button').filter({hasText: /^\s*(Discard|Don't Save|Leave|OK|Confirm)\s*$/}); if (await q.count()) await q.last().click().catch(() => {}); await sleep(500); };
const inView = async (ws, view, word, field) => { await ems.list(ws, view); return ((await search(word)) || []).filter(x => x[field] === word).length; };
const RR = 'Reordering Rules';
await T.step(13, async c => {
  const N = S.names; if (!S.in12) { c.saved('Automatic No Step Added', await ems.edit(SR, T.need('push'), {'Push Applicability': '', 'Automatic Move': 'Automatic No Step Added'})); await sleep(4000); }
  const id = await receive(c, 'in12', [[N.vaccine, 5]]); await done(c, id); if (!S.in13) { await lineIs(c, N.vaccine, cold(), 17); await lineIs(c, N.vaccine, st(), 4); await sleep(15000); c.eq('what follows the 5', (await api.related(TR, id, 'Next Transfers', ['Reference'])).length, 0); c.saved('Pull & Push, Manual Operation', await ems.edit(SR, S.push, {'Action': 'Pull & Push', 'Automatic Move': 'Manual Operation'})); await sleep(4000); }
  const two = await receive(c, 'in13', [[N.vaccine, 6]]); await done(c, two); S.go13 = S.go13 || await born(TR, two, 'Next Transfers'); await c.until(TR, T.need('go13'), {'Status': /Ready|Done/, 'Destination Location': cold()}, 300); await c.lines(TR, S.go13, OPS, [{'Product': N.vaccine, 'Demand': 6}], {secs: 90}); await done(c, S.go13); await lineIs(c, N.vaccine, cold(), 23); if (!S.in14) await lineIs(c, N.vaccine, st(), 4);
}, {limit: 1200});
await T.step(14, async c => {
  const N = S.names; if (!S.vend) { await ems.open('Products', T.need('vaccine')); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': B.supplier, 'Unit Price': 5}); c.saved('vendor', r); S.vend = r.rowId || true; }
  if (!S.ruleV) { await fresh(RR, RR); await ems.fill({'Product': N.vaccine, 'Warehouse': B.main, 'Min': 50, 'Max': 60, 'Trigger': 'Manual'}); const r = await ems.submit(); c.saved('reordering rule', r); S.ruleV = r.rowId; }
  if (!S.ruleVoff) { await c.until(RR, T.need('ruleV'), {'Location': st(), 'Route': /^Buy/, 'On Hand': 4, 'To Order': 56}, 120); await sleep(3000); await ems.open(RR, S.ruleV); await press(c, 'Archive'); S.ruleVoff = true; } c.eq('rule in Archived', await poll(() => inView(RR, 'Archived', N.vaccine, 'Product'), v => v === 1, 60), 1);
}, {limit: 1200});
await T.step(15, async c => {
  const N = S.names; for (const k of ['dowel', 'brick', 'plate', 'rope']) { if (await inView(PW, PW, N[k], 'Product')) { await ems.open(PW, T.need('put_' + k)); await press(c, 'Archive'); } c.eq(`${k}: rules in Archived`, await poll(() => inView(PW, 'Archived', N[k], 'Product'), v => v === 1, 60), 1); }
  if (await inView('Routes', 'Routes', N.route, 'Route')) { await ems.open('Routes', T.need('route')); await press(c, 'Archive'); } c.eq('route in Archived', await poll(() => inView('Routes', 'Archived', N.route, 'Route'), v => v === 1, 60), 1); c.eq('stock rule in Archived', await poll(() => inView(SR, 'Archived', N.push, 'Rule Name'), v => v === 1, 60), 1);
  await sleep(4000); const id = await receive(c, 'in14', [[N.vaccine, 1]]); await done(c, id); await lineIs(c, N.vaccine, st(), 5); await sleep(20000); c.eq('what follows the last one', (await api.related(TR, id, 'Next Transfers', ['Reference'])).length, 0);
}, {limit: 1200});
