const _fs = process.mainModule.require('fs');
const FL = JSON.parse(_fs.readFileSync('/tmp/claude-0/s/904649822862/scratchpad/uat/flows/mrp.json')).flows;
const P = 'TEST UAT MRP ';
const step = async (flow, no, seen, result, note, did) => { const s = FL.find(f => f.id === flow).steps[no - 1]; log(await ems.step(flow, no, did || s.do, s.expect, seen, result, note || '')); };
const j = x => JSON.stringify(x);
// a record by its exact title or by one field
const rid = async (ws, word, field) => { const r = await api.find(ws, word, field ? [field] : undefined, { pageSize: 100 }); const k = field || Object.keys(r[0] || {}).find(x => !x.startsWith('_')); const h = r.find(x => L.norm(x[k]) === L.norm(word)) || (r.length === 1 ? r[0] : null); if (!h) throw new Error(`${ws}: no single record "${word}" (${r.length} found: ${r.slice(0, 6).map(x => x[k]).join(' | ')})`); return h._rowid; };
const vid = async n => rid('Product Variants', n, 'Display Name');
const now8 = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// stock of my products: on hand / free / reserved per place, and the variant's own figures
const stock = async (...names) => { const o = {}; for (const n of names) { const nm = n.startsWith('TEST') ? n : P + n; const v = await vid(nm); const s = await api.find('Stock', nm, ['Product', 'Location', 'Lot/Serial Number', 'On Hand', 'Free To Use', 'Reserved'], { where: { Product: v } }); const p = await api.get('Product Variants', v, ['On Hand', 'Forecasted', 'Cost']); o[n] = `on hand ${p['On Hand'] || '-'} forecast ${p['Forecasted'] || '-'} cost ${p.Cost} | ` + s.filter(x => /\//.test(x.Location) && !/^Partners/.test(x.Location)).map(x => `${x.Location}${x['Lot/Serial Number'] ? ' [' + x['Lot/Serial Number'] + ']' : ''}: ${+x['On Hand']} free ${+x['Free To Use']} res ${+x.Reserved}`).join('; '); } return o; };
const MOF = ['Reference', 'State', 'Product', 'Bill of Material', 'Quantity To Produce', 'Unit', 'Quantity Producing', 'MO Readiness', 'Source', 'Sales Order', 'Made For', 'Reordering Rule', 'Backorder of', 'Components Transfer', 'Finished Products Transfer', 'By-Products Transfer', 'Requested action', 'Start', 'End', 'Deadline'];
const mo = async id => { const r = await api.get('Manufacturing Orders', id, MOF); delete r._rowid; for (const k of Object.keys(r)) if (r[k] === '') delete r[k]; return r; };
const comps = async id => (await api.related('Manufacturing Orders', id, 'Components', ['Product', 'To Consume', 'Quantity', 'Unit', 'Status'])).map(c => `${c.Product.replace(P, '')}: ${+c['To Consume']} ${c.Unit}, reserved/used ${+c.Quantity || 0}, ${c.Status || 'no operation'}`);
const wos = async id => (await api.related('Manufacturing Orders', id, 'Work Orders', ['Work Order'])).map(x => x._rowid);
const woOf = async id => { const out = []; for (const w of await wos(id)) { const r = await api.get('Work Orders', w, ['Work Order', 'Status', 'Work Center', 'Sequence', 'Quantity', 'Expected Duration', 'Real Duration', 'Working Since', 'Start', 'End']); out.push(r); } return out.sort((a, b) => a.Sequence - b.Sequence); };
const waitState = async (id, st, secs = 60) => api.wait('Manufacturing Orders', id, 'State', st, secs);
const IDF = '/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/ids.json';
const ID = _fs.existsSync(IDF) ? JSON.parse(_fs.readFileSync(IDF)) : {};
const keep = (k, v) => { const o = _fs.existsSync(IDF) ? JSON.parse(_fs.readFileSync(IDF)) : {}; o[k] = v; ID[k] = v; _fs.writeFileSync(IDF, JSON.stringify(o, null, 1)); return v; };
// the window "Please correct form errors": read it and close it
const errWin = async () => { const w = page.locator('.hap-modal:visible, .mdModal:visible').filter({ hasText: /Please correct form errors|请修正|Edit Now/ }).last(); if (!(await w.count())) return ''; const t = L.norm(await w.innerText()).replace(/Edit Now|Please correct form errors/g, '').trim(); await w.locator('button').filter({ hasText: /Edit Now|OK|确定/ }).last().click().catch(() => {}); await sleep(500); return t; };
// type a value on the open record, try to save, say what came back, throw the change away
const tryVal = async (field, val, opts) => { let shown, r = {}, win = ''; try { shown = await ems.set(field, val, opts); r = await ems.save(); win = await errWin(); } catch (e) { r.threw = String(e.message).split('\n')[0].slice(0, 200); win = await errWin(); } await ems.discard().catch(() => {}); await sleep(300); return { typed: val, shown, saved: !!r.ok, window: win, messages: r.messages, threw: r.threw }; };
const mkProduct = async (key, name, vals = {}) => { const r = await ems.create('Products', { Name: P + name, Category: P + 'Workshop', ...vals }, 'Products'); log(name, j({ ok: r.ok, e: r.errors, m: r.ok ? undefined : r.messages })); if (r.rowId) keep('p_' + key, r.rowId); return r; };
// my workflow notices of the last minutes that contain a word (panel on the right side of the page)
const notices = async (word, n = 6) => {
  const pan = page.locator('.ChatPanel-inbox.ChatPanel-active');
  if (!(await pan.count()) || !(await pan.first().isVisible())) { await page.mouse.click(1575, 209); await sleep(2200); }
  await ems.idle(600, 5000); const t = await pan.first().innerText().catch(() => '');
  await page.mouse.click(1522, 526).catch(() => {}); await sleep(300);
  return t.split(/(?=【)/).slice(1).map(x => x.replace(/\s+/g, ' ').trim()).filter(x => !word || x.includes(word)).slice(0, n);
};
// the "…" menu of line n of a table of related records: read it, or click an item in it
const rowMenu = async (table, n, click) => {
  const { loc } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700);
  const h = loc.locator('.control-rowHead:not(.row-head)').nth(n - 1); await h.hover(); await sleep(300); const m = h.locator('.moreOperate, .icon-more_horiz').first(); await m.click({ force: true }); await sleep(700);
  const items = page.locator('.hap-dropdown:visible li[role=menuitem], .ming.Menu:visible .MenuItem'); const t = (await items.allInnerTexts()).map(L.norm);
  if (!click) { await page.mouse.click(700, 12); await sleep(300); return t; }
  const it = items.filter({ hasText: new RegExp('^\\s*' + click + '\\s*$') }).first(); if (!(await it.count())) { await page.mouse.click(700, 12); throw new Error(`no "${click}" in the menu: ${t.join(' | ')}`); }
  await it.click(); await sleep(900); const ok = page.locator('.hap-modal:visible button, .hap-popover:visible button, .mdModal:visible button').filter({ hasText: /^(Delete|OK|Confirm|删除|确定)$/ }).last(); let q = ''; if (await ok.count()) { q = L.norm(await page.locator('.hap-modal:visible, .mdModal:visible, .hap-popover:visible').last().innerText()); await ok.click(); } const msg = await ems.watch(1500); await ems.idle(500, 4000); return { menu: t, question: q, messages: msg };
};
// open the "+" form of a related table on the open record, fill it, press Submit, report what is refused, and close it when it was not saved
const tryRow = async (table, values) => {
  const { loc, c } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); await loc.locator('button, .Button, span').filter({ has: page.locator('.icon-plus, .icon-add') }).first().click(); await sleep(500);
  await page.waitForSelector('.workSheetNewRecord', { timeout: 8000 }); await ems.idle(600, 6000); const keepCur = ems.cur; ems.cur = L.wsMeta(c.dataSource); let out = {};
  try { try { await ems.fill(values); await sleep(700); } catch (e) { out.threw = String(e.message).slice(0, 220); }
    if (!out.threw) { const r = await ems.submit(); const w = await errWin(); out = { saved: r.ok, rowId: r.rowId, window: w, errors: r.errors }; }
    if (!out.saved) await ems.cancelNew(); } finally { ems.cur = keepCur; }
  return out;
};
// the lines of the bill overview, in order
const over = async id => { const ls = await api.related('Bills of Materials', id, 'Overview', ['Sequence', 'Name', 'Kind', 'Quantity', 'Unit', 'Cost', 'Cost of the Product', 'Free to Use', 'On Hand', 'Availability']); const out = []; for (const l of ls) { const r = await api.get('Bill Overview Lines', l._rowid, ['Sequence', 'Name', 'Kind', 'Quantity', 'Unit', 'Cost', 'Cost of the Product', 'Free to Use', 'On Hand', 'Availability']); out.push(r); } return out.sort((a, b) => a.Sequence - b.Sequence).map(r => `${r.Name.replace(/TEST UAT (MRP )?/g, '')} [${r.Kind}] ${+r.Quantity} ${r.Unit} = ${r.Cost} (card ${r['Cost of the Product'] || '-'}) free ${r['Free to Use'] || '-'} hand ${r['On Hand'] || '-'} ${r.Availability}`); };
const mkBill = async (key, product, vals = {}) => { const r = await ems.create('Bills of Materials', { Product: P + product, ...vals }, 'Bills of Materials'); log('bill', product, j({ ok: r.ok, e: r.errors, m: r.ok ? undefined : r.messages })); if (r.rowId) keep(key, r.rowId); return r; };
const addComp = async (bill, comp, qty, more = {}) => { if (ems.rowId !== bill || !/row\//.test(page.url())) await ems.open('Bills of Materials', bill); const r = await ems.addRow('Components', { Component: P + comp, Quantity: qty, ...more }); if (!r.ok) log('component', comp, j({ e: r.errors, m: r.messages })); ems.rowId = bill; return r; };
// receive goods into WH/Stock: lines [[name, qty, more?], …]; stops before Validate when hold is true
const receiveLines = async (id, lines) => { await ems.open('Transfer', id); for (const [n, q, more] of lines) { const a = await ems.addRow('Operations', { Product: P + n, Demand: q, ...(more || {}) }); if (!a.ok) log('line', n, j({ e: a.errors, m: a.messages })); } };
const validate = async (id, view) => { await ems.open('Transfer', id, view); let b = (await ems.buttons()).map(x => x.name); if (b.includes('Mark as To Do')) { await ems.press('Mark as To Do'); await api.wait('Transfer', id, 'Status', x => /Ready|Waiting/.test(x), 60); await ems.reload(); } const w = await ems.press('Validate'); const s = await api.wait('Transfer', id, 'Status', 'Done', 75); const t = await api.get('Transfer', id, ['Reference', 'Status', 'Stock Validation Message']); log('validate', j(w.window || ''), j(s), j(t)); return s.ok; };
// every transfer made for an order, with its operations
const trOf = async (ref) => { const t = await api.find('Transfer', '', ['Reference', 'Status', 'Operation Type', 'Source Document', 'Source Location', 'Destination Location'], { where: { 'Source Document': ref } }); const out = []; for (const x of t) { const o = await api.related('Transfer', x._rowid, 'Operations', ['Product', 'Demand', 'Quantity', 'Unit', 'Status']); out.push(`${x.Reference} ${x.Status} ${x['Source Location']}→${x['Destination Location']}: ` + o.map(y => `${+y.Quantity || 0}/${+y.Demand} ${y.Unit} ${y.Product.replace(P, '')} ${y.Status}`).join(', ')); } return out; };
// make an order on the screen, wait until its components are there; returns the id
const newMO = async (key, product, qty, more = {}, wait = 40) => { const r = await ems.create('Manufacturing Orders', { Product: P + product, 'Quantity To Produce': qty, ...more }, 'Manufacturing Orders'); if (!r.ok) { log('order not saved', j(r)); return null; } keep(key, r.rowId); const t0 = Date.now(); let c = [], last = -1; while (Date.now() - t0 < wait * 1000) { c = await comps(r.rowId); if (c.length && c.length === last) break; last = c.length; await sleep(3500); } return r.rowId; };
const pressMO = async (id, button, state, secs = 75, opt) => { await ems.open('Manufacturing Orders', id); const p = await ems.press(button, opt || {}); let s = null; if (state) { s = await waitState(id, state, secs); } return { calls: p.calls, window: p.window, errors: p.errors, state: s }; };
const settle = async (id, secs = 40) => { const t0 = Date.now(); let a = '', same = 0; while (Date.now() - t0 < secs * 1000) { const b = j([await mo(id), await comps(id)]); if (b === a) { if (++same >= 2) break; } else same = 0; a = b; await sleep(2500); } };
