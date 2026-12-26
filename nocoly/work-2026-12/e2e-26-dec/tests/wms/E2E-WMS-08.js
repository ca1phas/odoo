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
// a button above ticked rows, in the bar itself or in one of its menus: opens its window (or runs at once) and gives the text
const above = async name => { const bar = page1.locator('.customButtonsCon:visible').last(); await bar.waitFor({timeout: 15000}); let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count()) || !(await b.isVisible())) { const g = bar.locator('.hap-dropdown-trigger, .moreBtn'); for (let i = 0; i < await g.count(); i++) { if (!(await g.nth(i).isVisible())) continue; await g.nth(i).click(); await sleep(900); const x = page1.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await x.count()) { b = x; break; } await page1.keyboard.press('Escape'); await sleep(400); } }
  await b.click(); await page1.locator(WIN).last().waitFor({timeout: 8000}).catch(() => {}); await sleep(900); const w = page1.locator(WIN).last(); return (await w.count()) ? (await w.innerText()).replace(/\s+/g, ' ').trim() : ''; };
const agree = async () => { const w = page1.locator(WIN).last(); if (await w.count()) { await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|No)\s*$/}).filter({hasText: /\S/}).last().click(); await sleep(1500); } await ems.idle(900, 8000); };
const moves = async (name, good = () => true) => (await api.find(MOVE, name, ['Product', 'Quantity', 'Value', 'Source Location', 'Destination Location', 'Status', 'Demand'], {pageSize: 60})).filter(x => x.Product === name && good(x));
// the person picker is now and then slow to answer: try again
const person = async field => { for (let i = 0; ; i++) { try { return await ems.fill({[field]: ME}); } catch (e) { if (i >= 3 || !/nobody found/.test(String(e))) throw e; await sleep(1500); } } };
// Apply All has two windows: OK in the first, then the question
const sayYes = async c => { await page1.locator(WIN).last().locator('button, .Button').filter({hasText: /^\s*OK\s*$/}).last().click(); const q = page1.locator('.hap-modal:visible').filter({hasText: 'Apply the counts of the chosen lines'}).last(); await q.waitFor({timeout: 15000}); c.has('the question', (await q.innerText()).replace(/\s+/g, ' '), 'Their stock becomes what was counted'); await q.locator('button, .Button').filter({hasText: /^\s*Apply All\s*$/}).last().click(); await sleep(2000); await ems.idle(900, 8000); };
const RR = 'Reordering Rules', PO = 'Purchase Orders', ONCE = '6b2da331e4b29d3f7d8fea03', BACK = '6b2bcf70f628c04aa3ab6b4d', ORDER = '6ac5be1dacc2cad9b036c5d4';
const ruleName = async id => (await api.get(RR, id, ['Name'])).Name;
// a new reordering rule, typed as a user does; Location is read when the form has filled it
const newRule = async (c, v) => { await fresh(RR, 'Reordering Rules'); await ems.fill(v); let at = ''; if (!v.Location) for (const t0 = Date.now(); Date.now() - t0 < 15000 && !at; await sleep(700)) at = await ems.value('Location'); const r = await ems.submit(); return {...r, at}; };
const listedRules = async (view, name) => { await ems.list(RR, view); const r = await search(name); return (Array.isArray(r) ? r : []).filter(x => x.Product === name); };
const orders = async () => (await api.find(PO, '', ['Order Reference', 'Status', 'Untaxed Amount'], {where: {'Vendor': T.need('vendor')}, pageSize: 50}));
const poOf = async ref => ((await api.find(PO, ref, ['Order Reference'])).find(x => x['Order Reference'] === ref) || {})._rowid;
// press a button of a rule and wait until the rule has the values
const onRule = async (c, id, button, want, secs = 90) => { await ems.open(RR, id); await press(c, button); if (want) await c.until(RR, id, want, secs); };
const buy = async (c, id) => { await c.until(PO, id, {'Status': /RFQ|Purchase Order/}, 30); if (/RFQ/.test((await api.get(PO, id, ['Status'])).Status)) { await ems.open(PO, id); await press(c, 'Confirm Order'); } await c.until(PO, id, {'Status': 'Purchase Order'}, 90); const r = await born(PO, id, 'Receipts'); await c.until(TR, r, {'Status': 'Ready'}, 90); return r; };
await T.step(1, async c => {
  S.names = S.names || {vendor: T.name('Filter vendor'), filter: T.name('filter'), gauge: T.name('gauge'), nozzle: T.name('nozzle'), orphan: T.name('orphan part')}; const N = S.names;
  if (!S.vendor) { const r = await ems.create('Contacts', {'Name': N.vendor, 'Country': 'Malaysia'}, 'Vendors'); c.saved('vendor', r); S.vendor = r.rowId; }
  await product(c, 'filter', {'Purchase': 'on', 'Cost': 6, 'Packagings': B.carton}); if (!S.price) { await ems.open('Products', S.filter); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': N.vendor, 'Unit Price': 6, 'Delivery Lead Time': 3}); c.saved('vendor of the filter', r); S.price = r.rowId || true; }
  const q = await stockLine(c, 'qF', {'Product': N.filter, 'Location': st()}); if (!(await qty(q))) { await typed(c, q, 5); await applied(c, q, 5); }
  if (!S.rule) { const r = await newRule(c, {'Product': N.filter, 'Warehouse': B.main, 'Min': 10, 'Max': 40, 'Trigger': 'Manual'}); c.saved('rule', r); c.eq('Location filled in by the form', r.at, st()); S.rule = r.rowId; }
  await c.until(RR, T.need('rule'), {'Location': st(), 'Route': /^Buy/, 'Vendor': N.vendor, 'On Hand': 5, 'Forecast': 5, 'To Order': 35, 'Deadline': today, 'Trigger': 'Manual'}, 120);
}, {limit: 420});
await T.step(2, async c => {
  const N = S.names, id = T.need('rule'), name = await ruleName(id), base = {'Product': N.filter, 'Warehouse': B.main, 'Trigger': 'Manual'}, mins = async view => (await listedRules(view, N.filter)).map(x => num(x.Min)).sort().join(', ');
  c.refused('Min above Max', await newRule(c, {...base, 'Min': 50, 'Max': 40}), /Min must be less than or equal to Max/); await ems.cancelNew(); c.refused('a second rule for the same product and place', await newRule(c, {...base, 'Min': 1, 'Max': 2}), /has a reordering rule for this location already|rule already exists/i); await ems.cancelNew();
  c.saw('the flow expected the second rule to be saved and then archived by itself; the form refuses it at once now and says where to change the first one, as in Odoo (one rule per product and location)'); c.eq('Min of the rules in Reordering Rules', await mins('Reordering Rules'), '10');
  // an archived rule cannot come back while another one stands at its place
  if (!S.second) { await ems.open(RR, id); await press(c, 'Archive'); c.eq('Min of the rules in Archived', await poll(() => mins('Archived'), v => v === '10', 60), '10'); const r = await newRule(c, {...base, 'Min': 1, 'Max': 2}); c.saved('another rule once the first is archived', r); S.second = r.rowId; }
  if ((await mins('Reordering Rules')) === '1') {
    const two = await ruleName(T.need('second')); await ems.open(RR, id, 'Archived'); await sleep(3000); const u = since(); await press(c, 'Unarchive'); c.has('Unarchive is refused with the other rule named', await said(BACK, u, name, new RegExp(two), 60), two); c.eq('Min of the rules in Reordering Rules', await mins('Reordering Rules'), '1');
    await ems.open(RR, S.second); await press(c, 'Archive'); await poll(() => mins('Reordering Rules'), v => v === '', 60); await sleep(4000); await ems.open(RR, id, 'Archived'); await press(c, 'Unarchive'); c.eq('Min of the rules in Reordering Rules at the end', await poll(() => mins('Reordering Rules'), v => v === '10', 60), '10'); c.eq('Min of the rules in Archived at the end', await mins('Archived'), '1');
  }
  await ems.open(RR, id); const s = await ems.state('Product'); c.ok('Product of a saved rule is closed', s.shown && s.readonly, JSON.stringify(s)); await c.rec(RR, id, {'Min': 10, 'Max': 40});
}, {limit: 480});
await T.step(3, async c => {
  const N = S.names, id = T.need('rule'); if (!S.po1) { c.saved('Multiple', await ems.edit(RR, id, {'Multiple': B.carton})); await sleep(3000); await onRule(c, id, 'Refresh Replenishment', {'To Order': 36, 'Multiple': B.carton}); const v = await listedRules('To Replenish', N.filter); c.eq('rules in To Replenish', v.map(x => `${num(x['To Order'])}`).join(', '), '36'); }
}, {limit: 240});
await T.step(4, async c => {
  const N = S.names, id = T.need('rule'); if (!S.po1) { await onRule(c, id, 'Order'); const no = await poll(async () => (await api.get(RR, id, ['Last Purchase Order']))['Last Purchase Order'], undefined, 120); S.po1 = no && await poOf(no); S.po1no = no; }
  await c.until(PO, T.need('po1'), {'Vendor': N.vendor, 'Status': /RFQ/, 'Deliver To': `${B.main}: Receipts`, 'Untaxed Amount': 216}, 90); await c.lines(PO, S.po1, 'Order Lines', [{'Product': N.filter, 'Quantity': 36, 'Unit Price': 6, 'Unit': 'Units'}], {secs: 60}); c.eq('requests for the vendor', (await orders()).length, 1);
  await onRule(c, id, 'Refresh Replenishment', {'Last Purchase Order': S.po1no, 'Forecast': 41, 'To Order': zero}); await ems.reload(); const b = await names(); c.ok('no Order any more', !b.includes('Order'), b.join(', '));
}, {limit: 300});
await T.step(5, async c => {
  const r = S.rc1 = S.rc1 || await buy(c, T.need('po1')); await done(c, r); await c.until(TR, r, {'Destination Location': st()}, 30); await inAll(c, 'filter', 41, 246); await c.until(RR, T.need('rule'), {'On Hand': 41, 'Forecast': 41, 'To Order': zero}, 90);
}, {limit: 360});
