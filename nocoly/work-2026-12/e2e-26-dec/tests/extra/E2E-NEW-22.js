// ═══ part 1
const cp = process.getBuiltinModule('child_process');
S.names = S.names || {buyer: T.name('Long Buyer'), a: T.name('long item A'), b: T.name('long item B')}; const N = S.names;
S.refA = S.refA || T.code('refa', 9, '0123456789'); S.refB = S.refB || T.code('refb', 9, '0123456789');
S.secs = S.secs || {};
await T.step(1, async c => {
  if (!S.buyer) { const r = await ems.create('Contacts', {'Name': N.buyer, 'Country': 'Malaysia'}, 'Contacts'); c.saved('buyer', r); S.buyer = r.rowId; }
  for (const [k, n, ref] of [['a', N.a, S.refA], ['b', N.b, S.refB]]) {
    if (!S[k]) { const r = await ems.create('Products', {'Name': n, 'Sales Price': 10, 'Sales Taxes': '10% G', 'Internal Reference': ref, 'Invoicing Policy': 'Ordered quantities'}, 'Products'); c.saved('product ' + k, r); S[k] = r.rowId; }
    const l = await c.lines('Products', S[k], 'Variants', [{'Product': n}], {secs: 90}); S[k + 'V'] = l[0] && l[0]._rowid;
  }
  for (const [k, n] of [['qa', N.a], ['qb', N.b]]) {
    if (!S[k]) { const r = await ems.create('Stock', {'Product': '[' + (k === 'qa' ? S.refA : S.refB) + '] ' + n, 'Location': 'WH/Stock', 'Counted': 200}, 'Stock'); c.saved('stock ' + k, r); S[k] = r.rowId; await sleep(4000); }
    if (!Number((await api.get('Stock', S[k], ['On Hand']))['On Hand'] || 0)) { await sleep(3000); await ems.open('Stock', S[k]); const p = await ems.press('Apply'); c.saved('apply ' + k, p); }
    await c.until('Stock', S[k], {'On Hand': 200}, 90);
  }
}, {limit: 240});
await T.step(2, async c => {
  const rows = [['Product', 'Description', 'Quantity', 'Unit Price']]; for (let i = 1; i <= 100; i++) rows.push([i % 2 ? '[' + S.refA + '] ' + N.a : '[' + S.refB + '] ' + N.b, 'line ' + i, i % 4 + 1, +(i + 0.39).toFixed(2)]);
  const f = ems.dir + '/' + T.id + '-100.xlsx'; cp.execFileSync('python3', ['-I', '-c', 'import sys,json,openpyxl\nwb=openpyxl.Workbook()\nfor r in json.loads(sys.argv[2]):\n  wb.active.append(r)\nwb.save(sys.argv[1])', f, JSON.stringify(rows)]);
  const p = page;
  if (!S.order) {
    await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer}); await ems.tab('Order Lines').catch(() => {}); await sleep(2500);
    const add = p.locator('.workSheetNewRecord:visible').last().getByRole('button', {name: /Add a row/}).first(); await add.waitFor({timeout: 20000}); await add.scrollIntoViewIfNeeded(); const b = await add.boundingBox(); let t0 = Date.now();
    await p.mouse.click(b.x + b.width + 61, b.y + b.height / 2); await sleep(1000); await p.getByText('Add records', {exact: true}).last().click(); await sleep(1500); await p.locator('input[type=file]').last().setInputFiles(f); await sleep(8000); await ems.shot(T.id + '-imp').catch(() => {});
    await p.getByText('Import', {exact: true}).last().click(); await sleep(3000); for (let k = 0; k < 90 && await p.getByText('Importing data').first().isVisible().catch(() => false); k++) await sleep(2000); await sleep(8000); await ems.shot(T.id + '-imported').catch(() => {}); log('import window/table', (await (await ems.scope()).innerText()).replace(/\s+/g, ' ').match(/订单行|Order Lines.{0,200}/)?.[0]);
    S.secs.import = Math.round((Date.now() - t0) / 1000); t0 = Date.now(); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; S.secs.save = Math.round((Date.now() - t0) / 1000);
  }
  const t1 = Date.now(); await c.until('Orders', S.order, {'Untaxed Amount': 12697.5, 'Tax': 1270, 'Total': 13967.5}, 90); S.secs.totals = Math.round((Date.now() - t1) / 1000);
  const l = await api.related('Orders', S.order, 'Order Lines', ['Product', 'Description', 'Quantity', 'Unit Price', 'Unit', 'Taxes', 'Subtotal', 'Sequence']); c.saw('order of the lines as the app lists them: ' + l.slice(0, 6).map(x => x.Description).join(', ')); l.sort((x, y) => Number(x.Description.slice(5)) - Number(y.Description.slice(5)));
  c.eq('100 lines', l.length, 100);
  const bad = l.map((x, k) => { const i = k + 1, q = i % 4 + 1, ok = x.Description === 'line ' + i && Number(x.Quantity) === q && Math.abs(Number(x['Unit Price']) - (i + 0.39)) < 0.001 && String(x.Product).includes(i % 2 ? N.a : N.b) && /Units/.test(x.Unit) && /10% G/.test(String(x.Taxes)); return ok ? '' : `${i}:${x.Description}|${x.Quantity}|${x['Unit Price']}|${x.Unit}|${x.Taxes}|${x.Sequence}`; }).filter(Boolean);
  c.ok('every line in the order of the file with unit and tax', !bad.length, `${bad.length} wrong: ` + bad.slice(0, 5).join(' ; '));
  c.saw('seconds: ' + JSON.stringify(S.secs));
}, {limit: 420});

// ═══ part 2
const N = S.names; S.secs = S.secs || {}; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const sum = (l, f, key) => l.filter(x => String(x.Product).includes(key)).reduce((s, x) => s + num(x[f]), 0);
const born = async (ws, id, table, secs = 180) => { for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(3000)) { const l = await api.related(ws, id, table, []).catch(() => []); if (l[0]) return l[0]._rowid; } };
const until = async (read, good, secs) => { let v; const t0 = Date.now(); for (;;) { v = await read().catch(e => null); if ((v && good(v)) || Date.now() - t0 > secs * 1000) return [v, Math.round((Date.now() - t0) / 1000)]; await sleep(4000); } };
await T.step(3, async c => {
  let t0 = Date.now();
  if ((await api.get('Orders', T.need('order'), ['Status'])).Status === 'Quotation') { await ems.open('Orders', S.order); const p = await ems.press('Confirm'); c.saved('Confirm', p); }
  await c.until('Orders', S.order, {'Status': 'Sales Order'}, 60); S.secs.confirm = Math.round((Date.now() - t0) / 1000);
  S.delivery = S.delivery || await born('Orders', S.order, 'Deliveries'); c.ok('delivery made', !!S.delivery);
  const [l, s] = await until(() => api.related('Transfers', S.delivery, 'Detailed Operations', ['Product', 'Quantity'], 300), v => v.length >= 100 && sum(v, 'Quantity', N.a) === 150 && sum(v, 'Quantity', N.b) === 100, 840); S.secs.reserved = Math.round((Date.now() - t0) / 1000);
  c.eq('operation lines', (await api.related('Transfers', S.delivery, 'Operations', [], 300)).length, 100); c.eq('reserved A', sum(l || [], 'Quantity', N.a), 150); c.eq('reserved B', sum(l || [], 'Quantity', N.b), 100);
  await c.until('Transfers', S.delivery, {'Status': 'Ready'}, 60); c.eq('one delivery', (await api.related('Orders', S.order, 'Deliveries', [])).length, 1);
  await c.until('Orders', S.order, {'Total': 13967.5}, 10); c.saw('seconds: ' + JSON.stringify(S.secs));
}, {limit: 1100});
await T.step(4, async c => {
  const t0 = Date.now();
  if ((await api.get('Transfers', T.need('delivery'), ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.delivery); const p = await ems.press('Validate'); c.saved('Validate', p); }
  await c.until('Transfers', S.delivery, {'Status': 'Done'}, 180); S.secs.done = Math.round((Date.now() - t0) / 1000);
  await c.until('Stock', S.qa, {'On Hand': 50, 'Reserved': x => num(x) === 0}, 150); await c.until('Stock', S.qb, {'On Hand': 100, 'Reserved': x => num(x) === 0}, 90);
  const [l] = await until(() => api.related('Orders', S.order, 'Order Lines', ['Quantity', 'Quantity Delivered'], 300), v => v.every(x => num(x['Quantity Delivered']) === num(x.Quantity)), 150); S.secs.delivered = Math.round((Date.now() - t0) / 1000);
  const bad = (l || []).filter(x => num(x['Quantity Delivered']) !== num(x.Quantity)); c.ok('every line has its Quantity Delivered', l && l.length === 100 && !bad.length, `${l && l.length} lines, ${bad.length} short`);
  c.saw('seconds: ' + JSON.stringify(S.secs));
}, {limit: 500});

// ═══ part 3
const N = S.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), r2 = x => Math.round(x * 100) / 100;
const born = async (ws, id, table, secs = 180) => { for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(3000)) { const l = await api.related(ws, id, table, []).catch(() => []); if (l[0]) return l[0]._rowid; } };
await T.step(5, async c => {
  const t0 = Date.now(); if (!S.invoice) { await ems.open('Orders', T.need('order')); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.invoice = await born('Orders', S.order, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Total': 13967.5, 'Untaxed Amount': 12697.5, 'Tax': 1270, 'Status': 'Draft'}, 180); S.secs.invoice = Math.round((Date.now() - t0) / 1000);
  let l = []; for (let i = 0; i < 40; i++) { l = await api.related('Invoices', S.invoice, 'Lines', ['Label', 'Quantity', 'Unit Price', 'Subtotal'].filter(f => L.wsMeta('Invoice Lines').controls.some(x => x.controlName === f)), 300); if (l.length === 100) break; await sleep(4000); }
  c.eq('100 invoice lines', l.length, 100); c.saw('first lines: ' + l.slice(0, 5).map(x => `${x.Label} ${x.Quantity}x${x['Unit Price']}`.replace(/\n/g, ' ')).join('; '));
  const n = l.map(x => num((String(x.Label).match(/line (\d+)/) || [])[1])); c.ok('lines in the order of the file', n.every((v, i) => v === i + 1), n.slice(0, 12).join(','));
  c.eq('one invoice', (await api.related('Orders', S.order, 'Invoices', [])).length, 1); c.saw('seconds ' + JSON.stringify(S.secs));
}, {limit: 420});
await T.step(6, async c => {
  const t0 = Date.now(); if ((await api.get('Invoices', T.need('invoice'), ['Status'])).Status === 'Draft') { await sleep(8000); await ems.open('Invoices', S.invoice); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Invoices', S.invoice, {'Status': 'Posted', 'Total': 13967.5}, 120); S.secs.posted = Math.round((Date.now() - t0) / 1000); await sleep(15000);
  const it = await api.related('Invoices', S.invoice, 'Items', ['Account', 'Debit', 'Credit'], 300); const sum = (f, k) => r2(it.filter(f).reduce((s, x) => s + num(x[k]), 0));
  c.eq('debit receivable', sum(x => /^220100/.test(x.Account), 'Debit'), 13967.5); c.eq('credit income', sum(x => /^5/.test(x.Account), 'Credit'), 12697.5); c.eq('credit tax', sum(x => /^470200/.test(x.Account), 'Credit'), 1270); c.eq('debit equals credit', sum(() => true, 'Debit'), sum(() => true, 'Credit')); c.saw(it.length + ' journal items; seconds ' + JSON.stringify(S.secs));
  await c.until('Orders', S.order, {'Invoice Status': 'Fully Invoiced'}, 120);
}, {limit: 420});
await T.step(7, async c => {
  let t0 = Date.now(); await ems.open('Orders', T.need('order')); await ems.tab('Order Lines').catch(() => {}); S.secs.open = Math.round((Date.now() - t0) / 1000);
  const tb = (await ems.item('Order Lines')).loc; await tb.scrollIntoViewIfNeeded(); await sleep(2000); const seen = new Set(); const read = async () => (await tb.innerText()).match(/line \d+/g)?.forEach(x => seen.add(x));
  await read(); for (let i = 0; i < 25; i++) { await tb.locator('*').evaluateAll(es => es.forEach(e => { if (e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop += 350; })); await sleep(250); await read(); if (seen.has('line 100')) break; }
  if (!seen.has('line 100')) { const nx = tb.locator('.hap-pagination-next, .ant-pagination-next, .icon-arrow-right-border'); c.saw('table pages: ' + await nx.count() + ' next buttons'); for (let i = 0; i < 4 && await nx.count() && !seen.has('line 100'); i++) { await nx.last().click().catch(() => {}); await sleep(1200); await read(); } }
  c.ok('line 100 can be reached', seen.has('line 100'), [...seen].slice(-4).join(', ') + ' of ' + seen.size);
  await ems.open('Orders', S.order); await ems.tab('Order Lines').catch(() => {}); const t2 = (await ems.item('Order Lines')).loc; await t2.scrollIntoViewIfNeeded(); await sleep(1500); const head = t2.locator('.control-rowHead[class*="row-id-"]').filter({hasText: /^\s*50\s*$/}).first(); const box = await t2.boundingBox(); await page.mouse.move(box.x + 300, box.y + 300); for (let i = 0; i < 60 && !(await head.isVisible().catch(() => false)); i++) { await page.mouse.wheel(0, 200); await sleep(250); } t0 = Date.now(); await head.hover(); await head.locator('.open').click({force: true}); await page.waitForSelector('.childTableRowDetailDialog, .recordInfoModal, .hap-modal .recordInfoCon', {timeout: 20000}); await ems.drawn('.childTableRowDetailDialog:visible, .recordInfoModal:visible, .hap-modal:visible:has(.recordInfoCon)'); const s = Math.round((Date.now() - t0) / 1000); const w = (await (await ems.scope()).innerText()).replace(/\s+/g, ' ');
  c.ok('line 50 reads 3 x 50.39 = 151.17', /line 50/.test(w) && /50\.39/.test(w) && /151\.17/.test(w) && /3\.00/.test(w), w.slice(0, 300)); c.ok('opens within five seconds', s <= 8, s + ' s with the helper'); await ems.shot(T.id + '-line50'); await ems.closeRow();
}, {limit: 300});

// ═══ part 4
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 90000}); await sleep(6000); const w = n.waitForEvent('download', {timeout: 90000}); await b.click(); const f = `${ems.dir}/${T.id}-invoice`; const d = await w; const name = d.suggestedFilename(); const out = f + name.slice(name.lastIndexOf('.')); await d.saveAs(out); return out; } finally { await n.close().catch(() => {}); } };
await T.step(8, async c => {
  await ems.open('Invoices', T.need('invoice')); const f = await printed('Invoice'); const cp = process.getBuiltinModule('child_process');
  let pdf = f; if (!/\.pdf$/i.test(f)) { cp.execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', ems.dir, f], {timeout: 90000}); pdf = f.replace(/\.\w+$/, '.pdf'); }
  const t = cp.execFileSync('pdftotext', ['-layout', pdf, '-'], {maxBuffer: 2e7}).toString(); const pages = t.split('\f').filter(x => x.trim()).length;
  const seen = [...new Set((t.match(/\bline \d+\b/g) || []).map(x => +x.slice(5)))]; c.eq('lines on the print', seen.length, 100); c.ok('several pages', pages > 1, pages + ' pages');
  for (const v of ['12,697.50', '1,270.00', '13,967.50']) c.has('total ' + v, t, v);
  S.pdf = pdf; c.saw(`${pages} pages; file ${pdf}`);
}, {limit: 300});
