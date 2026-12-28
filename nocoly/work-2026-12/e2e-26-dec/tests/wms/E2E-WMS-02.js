// ═══ part 1
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const now = x => Math.abs(Date.parse(String(x).slice(0, 19).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3;
const zero = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0) === 0;
// what a picker offers, without choosing
const offered = async (field, word) => {
  const { loc } = await ems.item(field), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(500); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
await T.step(1, async c => {
  const B = T.from('E2E-WMS-01').names; if (!S.names) S.names = {bracket: T.name('bracket'), hinge: T.name('hinge'), note: T.name('delivery note 1')};
  const N = S.names, make = async (key, v) => { if (S[key]) return; await fresh('Products', 'Products'); await ems.fill(v); const x = await ems.submit(); c.saved(key, x); S[key] = x.rowId; };
  await make('bracket', {'Name': N.bracket, 'Unit': 'Units', 'Category': B.hardware, 'Cost': 8, 'Sales Price': 15, 'Weight': 0.5});
  await make('hinge', {'Name': N.hinge, 'Unit': 'Units', 'Category': B.hardware, 'Cost': 2.5, 'Sales Price': 4, 'Weight': 0.2, 'Packagings': B.carton});
  await c.rec('Products', T.need('bracket'), {'Name': N.bracket, 'Product Type': 'Goods', 'Unit': 'Units', 'Category': B.hardware, 'Cost': 8, 'Sales Price': 15, 'Weight': 0.5, 'Track Inventory': 'on', 'Tracking': 'No Tracking'});
  await c.rec('Products', T.need('hinge'), {'Name': N.hinge, 'Product Type': 'Goods', 'Unit': 'Units', 'Category': B.hardware, 'Cost': 2.5, 'Sales Price': 4, 'Weight': 0.2, 'Packagings': B.carton, 'Track Inventory': 'on', 'Tracking': 'No Tracking'});
  for (const k of ['bracket', 'hinge']) { const v = await c.lines('Products', S[k], 'Variants', [{}], {secs: 90}); if (v[0]) S[k + 'V'] = v[0]._rowid; }
  if (!(await api.get('Product Variants', T.need('bracketV'), ['Barcode'])).Barcode) c.saved('barcode', await ems.edit('Product Variants', S.bracketV, {'Barcode': T.code('bracketBarcode', 13, '0123456789')}));
  await c.rec('Product Variants', S.bracketV, {'Barcode': T.code('bracketBarcode', 13, '0123456789')});
  for (const k of ['bracket', 'hinge']) { await c.rec('Product Variants', T.need(k + 'V'), {'On Hand': zero, 'Forecasted': zero, 'Total Value': zero}); await ems.open('Products', S[k]); await c.form({'On Hand': zero, 'Forecasted': zero, 'Total Value': zero}); }
}, {limit: 1200});
await T.step(2, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names;
  if (!S.receipt) {
    await fresh('Transfers', 'All Transfers'); await ems.fill({'Operation Type': `${B.main}: Receipts`, 'Contact': B.supplier, 'Source Document': N.note}); await ems.idle(700, 5000);
    c.eq('Source Location filled in', await ems.value('Source Location'), /Vendors/); c.eq('Destination Location filled in', await ems.value('Destination Location'), `${B.MA}/Stock`);
    const r = await ems.submit(); c.saved('receipt', r); S.receipt = r.rowId;
  }
  await c.until('Transfers', T.need('receipt'), {'Reference': new RegExp(`^${B.MA}/IN/\\d+`), 'Status': 'Draft', 'Contact': B.supplier, 'Source Document': N.note, 'Source Location': /Vendors/, 'Destination Location': `${B.MA}/Stock`, 'Scheduled Date': now}, 300);
  S.reference = (await api.get('Transfers', S.receipt, ['Reference'])).Reference;
}, {limit: 1200});
// what a workflow says on the screen cannot be seen in this browser: the run history has the words
const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, from, title, rx, secs = 180) => { let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', from, '--title', title]).toString().trim(); if (rx.test(t) || Date.now() - t0 > secs * 1000) return t.slice(-300); } };
await T.step(3, async c => {
  const t = since(); await ems.open('Transfers', T.need('receipt')); await ems.press('Mark as To Do');
  c.ok('it asks for a product and a demand', /product and positive demand/i.test(S.says = await said('6ac628e0a7d6780599a532b3', t, S.reference, /product and positive demand/i)), S.says);
  await c.rec('Transfers', S.receipt, {'Status': 'Draft'}); await ems.reload(); await c.form({'Status': 'Draft'});
}, {limit: 1200});

// ═══ part 2
const page1 = ems.page;
// the button + of a table of related records: do the work in the window of the new line
const newLine = async (table, child, work) => {
  const keep = ems.cur, { loc } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); await loc.locator('button, .Button, span').filter({has: page1.locator('.icon-plus, .icon-add')}).first().click();
  await page1.waitForSelector('.workSheetNewRecord', {timeout: 12000}); await page1.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000); ems.cur = L.wsMeta(child); try { return await work(); } finally { ems.cur = keep; }
};
// what a picker offers, without choosing
const offered = async (field, word) => {
  const { loc } = await ems.item(field), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(400); if (word) await sel.locator('input').first().fill(word);
  await ems.idle(900, 9000); await sleep(600); const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()));
  await ems.closePop(); return t;
};
const zero = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0) === 0;
await T.step(4, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; await ems.open('Transfers', T.need('receipt'));
  const have = (await api.related('Transfers', S.receipt, 'Operations', ['Product'])).map(x => x.Product);
  if (!have.includes(N.bracket)) c.saved('bracket', await newLine('Operations', 'Stock Moves', async () => { await ems.fill({'Product': N.bracket, 'Demand': 100, 'Unit': 'Units'}); return ems.submit(); }));
  if (!have.includes(N.hinge)) await newLine('Operations', 'Stock Moves', async () => {
    await ems.fill({'Product': N.hinge, 'Demand': 2}); S.unitList = (await offered('Unit')).join(', '); await ems.fill({'Unit': B.carton}); const r = await ems.submit(); c.saved('hinge', r); return r;
  });
  c.eq('units offered for the hinge', S.unitList, `Units, ${B.carton}`);
  await c.lines('Transfers', S.receipt, 'Operations', [{'Product': N.bracket, 'Demand': 100, 'Unit': 'Units'}, {'Product': N.hinge, 'Demand': 2, 'Unit': B.carton}], {secs: 90});
  await c.until('Transfers', S.receipt, {'Weight': 54.8}, 90); await ems.reload(); await ems.tab('Additional Info'); await c.form({'Weight': /^54\.80?\b/});
}, {limit: 1200});
await T.step(5, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; await ems.open('Transfers', T.need('receipt'));
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status === 'Draft') { const p = await ems.press('Mark as To Do'); c.ok('no error', !(p.errors || []).length, (p.errors || []).join(' ')); }
  await c.until('Transfers', S.receipt, {'Status': 'Ready'}, 300);
  await c.lines('Transfers', S.receipt, 'Detailed Operations', [{'Product': N.bracket, 'Quantity': 100, 'Unit': 'Units', 'To': `${B.MA}/Stock`}, {'Product': N.hinge, 'Quantity': 2, 'Unit': B.carton, 'To': `${B.MA}/Stock`}], {secs: 90});
  await c.until('Product Variants', S.bracketV, {'On Hand': zero, 'Forecasted': 100}, 90); await c.until('Product Variants', S.hingeV, {'On Hand': zero, 'Forecasted': 24}, 90);
  await ems.reload(); await c.form({'Status': 'Ready'});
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
await T.step(6, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names, line = 'Stock Move Lines', st = `${B.MA}/Stock`; await ems.open('Transfers', T.need('receipt'));
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status !== 'Done') {
    await openLine('Detailed Operations', line, N.bracket); const all = await offered('To', '', {ws: line}), wh = await offered('To', 'WH/Stock', {ws: line}), br = await offered('To', `${B.BR}/Stock`, {ws: line}); S.offers = [all, wh, br];
    await ems.fill({'To': `${st}/${B.shelfA}`}, {ws: line}); c.saved('To of the bracket', await ems.save()); await shutLine();
    await editLine(c, 'Detailed Operations', line, N.hinge, {'To': `${st}/${B.bin1}`});
    await c.lines('Transfers', S.receipt, 'Detailed Operations', [{'Product': N.bracket, 'To': `${st}/${B.shelfA}`}, {'Product': N.hinge, 'To': `${st}/${B.bin1}`}], {secs: 90});
    await press(c, 'Validate');
  }
  const [all, wh, br] = S.offers; c.ok('To offers only places of this warehouse', all.length >= 6 && all.every(x => x === st || x.startsWith(st + '/')), all.join(', ')); c.eq('To, searched for WH/Stock', wh.join(', '), ''); c.eq('To, searched for the branch', br.join(', '), '');
  await c.until('Transfers', S.receipt, {'Status': 'Done', 'Effective Date': now}, 300);
  await stockIs(c, N.bracket, {[`${st}/${B.shelfA}`]: [100, 0, 100]}); await stockIs(c, N.hinge, {[`${st}/${B.bin1}`]: [24, 0, 24]});
  await c.until('Product Variants', S.bracketV, {'On Hand': 100, 'Forecasted': 100}, 90); await c.until('Product Variants', S.hingeV, {'On Hand': 24, 'Forecasted': 24}, 90);
}, {limit: 1200});
await T.step(7, async c => {
  const N = S.names, ops = await api.related('Transfers', T.need('receipt'), 'Operations', ['Product']);
  for (const [k, v] of [['bracket', 800], ['hinge', 60]]) {
    const m = ops.find(x => x.Product === N[k]) || {}; await c.until('Stock Moves', m._rowid, {'Value': v}, 90); await c.until('Product Variants', S[k + 'V'], {'Total Value': v}, 90);
    await ems.list('Stock Moves', 'Valuation'); const a = (await search(N[k])).filter(x => x.Product === N[k]); c.ok(`Valuation shows ${v} for the ${k}`, a.length === 1 && num(a[0].Value) === v, JSON.stringify(a).slice(0, 200));
    await ems.list('Stock', 'On Hand'); const b = (await search(N[k])).filter(x => x.Product === N[k]); c.ok(`stock line shows ${v} for the ${k}`, b.length === 1 && num(b[0].Value) === v, JSON.stringify(b).slice(0, 200));
    await ems.open('Product Variants', S[k + 'V']); await ems.tab('Inventory'); await c.form({'Total Value': v});
  }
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
await T.step(8, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names, st = `${B.MA}/Stock`;
  if (!S.second) S.second = await transfer(c, 'Receipts', B.supplier, [[N.bracket, 10]]);
  await c.lines('Transfers', T.need('second'), 'Operations', [{'Product': N.bracket, 'Demand': 10, 'Unit': 'Units'}], {secs: 90});
  if ((await api.get('Transfers', S.second, ['Status'])).Status === 'Draft') { await ems.open('Transfers', S.second); await press(c, 'Validate'); }
  await c.until('Transfers', S.second, {'Status': 'Done', 'Effective Date': now}, 300); await stockIs(c, N.bracket, {[st]: [10, 0, 10], [`${st}/${B.shelfA}`]: [100, 0, 100]});
  await c.until('Product Variants', S.bracketV, {'On Hand': 110, 'Total Value': 880}, 90);
}, {limit: 1200});
await T.step(9, async c => {
  const N = S.names; await ems.open('Transfers', T.need('receipt')); const b = await names();
  c.ok('Validate and Cancel Transfer are not offered', !b.includes('Validate') && !b.includes('Cancel Transfer'), b.join(', ')); c.ok('Create Return is offered', b.includes('Create Return'), b.join(', '));
  for (const f of ['Contact', 'Scheduled Date', 'Operation Type', 'Source Location', 'Destination Location']) { const s = await ems.state(f); c.ok(`${f} is read-only`, s.shown && s.readonly, JSON.stringify(s)); }
  await openLine('Operations', 'Stock Moves', N.bracket); for (const f of ['Demand', 'Product', 'Unit']) { const s = await ems.state(f, {ws: 'Stock Moves'}); c.ok(`${f} of the operation is read-only`, s.shown && s.readonly, JSON.stringify(s)); } await shutLine();
  await openLine('Detailed Operations', 'Stock Move Lines', N.bracket); for (const f of ['Quantity', 'To']) { const s = await ems.state(f, {ws: 'Stock Move Lines'}); c.ok(`${f} of the detailed line is read-only`, s.shown && s.readonly, JSON.stringify(s)); } await shutLine();
}, {limit: 1200});
await T.step(10, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names, st = `${B.MA}/Stock`; await ems.open('Products', T.need('bracket')); await ems.tab('Stock'); await ems.idle(900, 9000);
  const until = async (f, good) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !good(r); await sleep(800)) r = await ems.rows(f).catch(() => []); return r; };
  const a = await until('Stock by Location', r => r.length >= 2); c.saw('Stock by Location: ' + JSON.stringify(a).slice(0, 260));
  c.ok('Stock by Location shows Shelf A 100', a.some(x => x.Location === `${st}/${B.shelfA}` && num(x['On Hand']) === 100), JSON.stringify(a.map(x => [x.Location, x['On Hand']]))); c.ok('and MA/Stock 10', a.some(x => x.Location === st && num(x['On Hand']) === 10), JSON.stringify(a.map(x => [x.Location, x['On Hand']])));
  const m = await until('Moves History', r => r.length >= 2); c.ok('Moves History shows 100 and 10 from Vendors', m.length === 2 && m.every(x => x.From === 'Vendors') && m.map(x => num(x.Quantity)).sort((p, q) => q - p).join() === '100,10', JSON.stringify(m.map(x => [x.From, x.To, x.Quantity])));
  c.eq('Reordering Rules', (await ems.rows('Reordering Rules').catch(() => [])).length, 0);
  await ems.open('Transfers', S.receipt); await ems.press('Moves', {confirm: false}); const w = page1.locator('.hap-modal:visible, .mdModal:visible').last(); let t = ''; for (const t0 = Date.now(); Date.now() - t0 < 20000; await sleep(600)) { const n = (await w.innerText()).replace(/\s+/g, ' ').trim(); if (n === t && /Total \d+ row/.test(n)) break; t = n; }
  c.has('Moves lists two lines', t, 'Total 2 row'); c.has('the bracket', t, N.bracket); c.has('the hinge', t, N.hinge); c.has('in cartons', t, B.carton); await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {});
}, {limit: 1200});
