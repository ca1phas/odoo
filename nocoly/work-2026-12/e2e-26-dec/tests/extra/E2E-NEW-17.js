// ═══ part 1
S.names = S.names || {cust: T.name('Export, "Kedai" & Co'), item: T.name('export item')}; const N = S.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const P = [['q1', 100, 110], ['q2', 200, 220], ['q3', 300.5, 330.55], ['q4', 1234.56, 1358.02], ['q5', 0.99, 1.09]];
await T.step(1, async c => {
  if (!S.cust) { const r = await ems.create('Contacts', {'Name': N.cust, 'Country': 'Malaysia'}, 'Contacts'); c.saved('customer', r); S.cust = r.rowId; }
  if (!S.item) { const r = await ems.create('Products', {'Name': N.item, 'Sales Price': 100, 'Sales Taxes': '10% G'}, 'Products'); c.saved('product', r); S.item = r.rowId; }
  await c.lines('Products', S.item, 'Variants', [{'Product': N.item}], {secs: 60});
  for (const [k, price] of P) if (!S[k]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.cust}); await ems.addRow('Order Lines', {'Product': N.item, 'Quantity': 1}); await sleep(5000); await ems.editRow('Order Lines', 1, {'Unit Price': price}); await sleep(3000); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; }
  await sleep(30000); const price1 = async k => num((await api.related('Orders', S[k], 'Order Lines', ['Unit Price']))[0]?.['Unit Price']);
  if (!S.priced) { const lost = []; for (const [k, price] of P) if (await price1(k) !== price) lost.push([k, price, await price1(k)]); S.lost = lost.map(x => `${x[1]}→${x[2]}`).join(', '); S.priced = 1;
    for (const [k, price] of lost) { await ems.open('Orders', S[k], 'Quotations & Orders'); await ems.editRow('Order Lines', 1, {'Unit Price': price}); c.saved(k + ': price typed again on the saved order', await ems.save()); await sleep(12000); } }
  c.ok('the price typed on a new line of a new quotation is kept', !S.lost, S.lost || 'kept');
  for (const [k, price, total] of P) await c.until('Orders', S[k], {'Total': total, 'Status': /Quotation|Sales Order/}, 90);
  for (const [k] of P.slice(0, 3)) { if ((await api.get('Orders', S[k], ['Status'])).Status !== 'Sales Order') { await sleep(6000); await ems.open('Orders', S[k], 'Quotations & Orders'); const q = await ems.press('Confirm'); c.ok(k + ': Confirm without error', !(q.errors || []).length, q.errors); } await c.until('Orders', S[k], {'Status': 'Sales Order'}, 90); }
  for (const [k] of P.slice(3)) await c.rec('Orders', S[k], {'Status': 'Quotation'});
}, {limit: 600});

// ═══ part 2
S.names = S.names || {}; const N = S.names, p = ems.page, cp = process.getBuiltinModule('child_process');
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), O = 'Orders', VIEW = 'Quotations & Orders', TOTAL = L.fieldOf(L.wsMeta('Orders'), 'Total').controlId;
await p.addInitScript(process.getBuiltinModule('fs').readFileSync(path.join(L.ROOT, 'lib/livesocket.js'), 'utf8'));      // the notice of a finished export comes over the live channel; this browser gets it by plain requests
const until = async (read, good, secs = 30) => { let v; for (const t0 = Date.now(); ; await sleep(700)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const rows = async () => p.evaluate(() => { const o = {}; document.querySelectorAll('.sheetViewTable [class*="control-val-"]').forEach(x => { const m = x.className.match(/\brow-(\d+)\b/); if (m && x.innerText.trim()) o[m[1]] = (o[m[1]] || '') + ' | ' + x.innerText.trim().replace(/\s+/g, ' '); }); return Object.values(o); });
const totals = async () => (await rows()).map(x => (x.match(/\| ([\d,]+\.\d\d) \|/) || [])[1]).join(' '), count = async () => Number(((await p.locator('body').innerText()).match(/Total (\d+) row\(s\)/) || [])[1]);
const list = async () => { await ems.list(O, VIEW); await p.reload({waitUntil: 'domcontentloaded'}); await p.locator('.sheetViewTable [class*="control-val-"]').first().waitFor({timeout: 60000}); await sleep(1200); };
// the filter "Customer is <my customer>": the window that picks it shows no names, so its line is found by the record behind it
const byCustomer = async () => {
  await list(); await p.locator('.icon-worksheet_filter').filter({visible: true}).first().click(); await p.locator('.addFilterPopup li.hap-menu-item').filter({hasText: /^\s*Customer\s*$/}).first().click(); await p.locator('.conditionItem .conditionValue').filter({visible: true}).last().click();
  const d = p.locator('.selectRecordsDialog').filter({visible: true}).last(); await d.waitFor({timeout: 20000}); await d.locator('input').first().fill(N.cust); const mine = d.locator(`.row-id-${T.need('cust')}`); await mine.first().waitFor({timeout: 30000});
  await d.locator(`.row-id-${S.cust} [class*=heckbox]`).first().click(); await d.getByText('Confirm', {exact: true}).last().click(); await d.waitFor({state: 'hidden', timeout: 15000}); await until(count, v => v <= 5, 30); await p.mouse.click(700, 21); await sleep(1000); };
// the window of the export: exactly these columns
const COLS = ['Number', 'Customer', 'Quotation/Order Date', 'Status', 'Untaxed Amount', 'Tax', 'Total'];
const openExport = async () => { const m = p.getByText('Export', {exact: true}).filter({visible: true}); await p.locator('.workSheetViewItem.active i, .workSheetViewItem.active .icon').last().click(); await m.last().waitFor({timeout: 10000}); await m.last().hover(); const e = p.getByText(/Export info/).filter({visible: true}).last(); await e.waitFor({timeout: 10000}); await e.click(); };
// Export, then the file behind "Download now" of the notice; answers what was asked and the rows of the file as [[value, type, format], …]
const takeOut = async (key, cols) => {
  const d = p.locator('.exportSheet').filter({visible: true}).last(); await d.getByText('Export Format').waitFor({timeout: 20000});
  if (cols) { const search = d.locator('input[placeholder="Search"]').first(), box = w => d.locator('label.hap-checkbox-wrapper').filter({hasText: new RegExp('^\\s*' + w.replace(/[/().]/g, '\\$&') + '\\s*$')}).first(), on = async w => /wrapper-checked/.test(await box(w).getAttribute('class'));
    const fields = x => x.map(y => y.trim()).filter(y => y && !/^(Generate|Preserve|Export|Column|Include|Accelerated)/.test(y)), ticked = await until(async () => fields(await d.locator('label.hap-checkbox-wrapper-checked').allInnerTexts()), v => v && v.length >= 3, 15);
    for (const w of [...new Set([...ticked, ...cols])]) { await search.fill(w); await box(w).waitFor({timeout: 10000}); if ((await on(w)) !== cols.includes(w)) await box(w).click(); await sleep(250); }
    await search.fill(''); await sleep(600); }
  await ems.shot(T.id + '-' + key + '-win'); const n = await p.evaluate(() => (window.__live || []).length), ask = p.waitForRequest(r => /ExportExcel\/Export/.test(r.url()), {timeout: 30000}).catch(() => null); await d.getByText('Export', {exact: true}).last().click(); const q = await ask, asked = q ? JSON.parse(q.postData()) : null;
  const said = await until(() => p.evaluate(k => (window.__live || []).slice(k).filter(x => x.startsWith('42["custom"')).map(x => JSON.parse(x.slice(2))[1]).filter(x => /xport/.test(x.title + x.msg)).pop() || null, n), v => v && v.status !== 1, 150);
  if (!said || !said.downloadUrl) { await ems.shot(T.id + '-' + key + '-notice'); return {asked, said, cells: null}; }
  const a = p.locator('.hap-notification-notice a').filter({hasText: 'Download now'}).filter({visible: true}).last(); await a.waitFor({timeout: 10000});      // the link opens a tab of its own, which only downloads and may close by itself
  let tab = null; const ctx = p.context(), f = await new Promise(ok => { const seen = q => { tab = q; q.on('download', ok); }; ctx.on('page', seen); p.once('download', ok); setTimeout(() => { ctx.off('page', seen); ok(null); }, 60000); a.click().catch(() => ok(null)); });
  try { if (!f) return {asked, said, cells: null}; const file = `${ems.dir}/${T.id}-${key}.xlsx`; await f.saveAs(file);
    return {asked, said, cells: JSON.parse(cp.execFileSync('python3', ['-I', '-W', 'ignore', '-c', 'import sys,json,openpyxl\nws=openpyxl.load_workbook(sys.argv[1]).worksheets[0]\nprint(json.dumps([[[str(c.value) if c.value is not None else "", c.data_type, c.number_format] for c in r] for r in ws.iter_rows()]))', file]).toString())}; }
  finally { if (tab) await tab.close().catch(() => {}); await p.bringToFront(); await p.locator('.hap-notification-notice-close').filter({visible: true}).last().click({timeout: 2000}).catch(() => {}); } };
const table = cells => { const h = cells[0].map(x => x[0]); return {head: h, rows: cells.slice(1).filter(r => r.some(x => x[0])).map(r => Object.fromEntries(r.map((x, i) => [h[i], {v: x[0], t: x[1], f: x[2]}])))}; };
await T.step(2, async c => {
  await byCustomer(); const head = p.locator(`.sheetViewTable .control-head-${TOTAL}`).first(), want = '1,358.02 330.55 220.00 110.00 1.09'; await head.click(); let r = await until(totals, v => v === want, 8); if (r !== want) { await head.click(); r = await until(totals, v => v === want, 15); }      // the first click sorts from high to low, a list that was sorted already the other way round
  c.eq('rows in the list', await count(), 5); c.eq('five rows sorted by Total from high to low', r, want);
  const b = await head.boundingBox(), foot = p.locator('.sheetSummaryInfo.hap-dropdown-trigger'); let cell = null; for (let i = 0; i < await foot.count(); i++) { const f = await foot.nth(i).boundingBox(); if (f && f.x <= b.x + b.width / 2 && f.x + f.width >= b.x + b.width / 2) cell = foot.nth(i); }
  await cell.click(); const sum = p.locator('li.hap-dropdown-menu-item').filter({hasText: /^\s*Sum\s*$/}).filter({visible: true}).first(); await sum.waitFor({timeout: 10000}); await sum.click();
  c.eq('sum under the column Total', await until(async () => (await cell.innerText()).trim(), v => /\d/.test(v || ''), 20), 2019.66); await ems.shot(T.id + '-2');
  c.saw('the list has no columns Untaxed Amount and Tax, so their sums cannot be shown here; they are added up from the file in step 4');
}, {limit: 300});
await T.step(3, async c => {
  await byCustomer(); await openExport(); const r = await takeOut('all', COLS); c.ok('a file came', !!r.cells, r.said ? r.said.title : 'no notice'); if (!r.cells) return; const t = S.table = table(r.cells);
  c.eq('columns', [...t.head].sort().join(', '), [...COLS].sort().join(', ')); c.eq('rows below the header', t.rows.length, 5); c.eq('customers in the file', [...new Set(t.rows.map(x => x.Customer.v))].join(' ; '), N.cust);
  const mine = []; for (const k of ['q1', 'q2', 'q3', 'q4', 'q5']) mine.push(await api.get(O, T.need(k), ['Number', 'Status', 'Quotation/Order Date'])); const line = (a, b, d) => `${a} ${b} ${d}`;
  c.eq('numbers and status words as on the screen', t.rows.map(x => line(x.Number.v, x.Status.v, '')).sort().join(', '), mine.map(x => line(x.Number, x.Status, '')).sort().join(', '));
  const dmy = x => { const m = String(x).match(/(\d{4})-(\d\d)-(\d\d)/); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; }; c.eq('dates read DD/MM/YYYY', t.rows.map(x => line(x.Number.v, '', String(x['Quotation/Order Date'].v).slice(0, 10))).sort().join(', '), mine.map(x => line(x.Number, '', dmy(x['Quotation/Order Date']))).sort().join(', '));
}, {limit: 400});
await T.step(4, async c => {
  const t = T.need('table'); for (const [f, want] of [['Untaxed Amount', 1836.05], ['Tax', 183.61], ['Total', 2019.66]]) {
    c.eq(f + ' added up in the file', Math.round(t.rows.reduce((s, x) => s + Number(x[f].v), 0) * 100) / 100, want); c.eq(f + ': numbers with two decimals, not text', [...new Set(t.rows.map(x => `${x[f].t} ${x[f].f}`))].join(', '), /^n (#,##)?0\.00$/); }
});
await T.step(5, async c => {
  await byCustomer(); for (const k of ['q4', 'q5']) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${T.need(k)}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox, .Checkbox').first().click(); await sleep(600); }
  c.eq('ticked', await until(async () => ((await p.locator('body').innerText()).match(/Selected (\d+) items?/) || [])[1], v => v === '2', 10), 2); await ems.shot(T.id + '-5-ticked');
  await p.getByText('Export', {exact: true}).filter({visible: true}).last().click(); const info = p.getByText(/Export info/).filter({visible: true}).last(), win = p.locator('.exportSheet').filter({visible: true}).last(); await Promise.race([info.waitFor({timeout: 10000}).then(() => info.click()).catch(() => {}), win.waitFor({timeout: 10000}).catch(() => {})]);
  const r = await takeOut('two', null); c.eq('the export asks for the two ticked rows', r.asked ? (r.asked.rowIds || []).slice().sort().join() : 'no request', [S.q4, S.q5].sort().join()); c.ok('a file came', !!r.cells, r.said ? r.said.title : 'no notice'); if (!r.cells) return;
  const t = table(r.cells); c.eq('totals in the file', t.rows.map(x => Number(x.Total.v)).sort((x, y) => x - y).join(', '), '1.09, 1358.02');
}, {limit: 400});
await T.step(6, async c => {
  await byCustomer(); await p.locator('.icon-worksheet_filter, .icon-filter').filter({visible: true}).first().click(); await p.getByText('Add filter', {exact: true}).filter({visible: true}).last().click(); const f = p.locator('li.hap-menu-item').filter({hasText: /^\s*Status\s*$/}).filter({visible: true}).last(); await f.waitFor({timeout: 10000}); await f.click();
  const cond = p.locator('.conditionItem').filter({has: p.locator('.columnName[title="Status"]')}).filter({visible: true}).last(); await cond.waitFor({timeout: 10000}); await cond.getByText('Cancelled', {exact: true}).click(); await until(count, v => v === 0, 20); await p.mouse.click(700, 21); await sleep(1500);
  await ems.shot(T.id + '-6'); c.eq('rows in the list', (await rows()).length, 0); await openExport(); const r = await takeOut('none', null); c.saw(r.said ? `${r.said.title}: ${String(r.said.msg).slice(0, 90)}` : 'no notice'); const t = r.cells ? table(r.cells) : null;
  c.ok('the file has only the header, or the app says that there is nothing to export', t ? t.rows.length === 0 && t.head.length > 0 : !!r.said && /no |nothing|empty|0 /i.test(r.said.title + ' ' + r.said.msg), t ? `${t.rows.length} rows, header ${t.head.join(', ')}` : 'no file');
}, {limit: 400});
