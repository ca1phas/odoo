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
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const list = async () => { await ems.list('Orders', 'Quotations & Orders'); await p.reload({waitUntil: 'domcontentloaded'}); await sleep(5000); };
const rows = async () => await p.evaluate(() => { const o = {}; document.querySelectorAll('.sheetViewTable [class*="control-val-"]').forEach(x => { const m = x.className.match(/\brow-(\d+)\b/); if (m && x.innerText.trim()) o[m[1]] = (o[m[1]] || '') + ' | ' + x.innerText.trim().replace(/\s+/g, ' '); }); return Object.values(o); });
const byCustomer = async () => { await list(); await p.locator('.sheetHeader [class*=filter], .icon-worksheet_filter, .icon-filter').filter({visible: true}).first().click().catch(() => p.mouse.click(1201, 21)); await sleep(1500); await p.getByText('Customer', {exact: true}).filter({visible: true}).last().click(); await sleep(1500);
  await p.mouse.click(1220, 190); await sleep(1500); await p.keyboard.type(N.cust.replace(/^TEST 26DEC NEW /, '').slice(0, 9)); await sleep(3000);
  const d = p.locator('.selectRecordsDialog:visible, .mui-dialog-container:visible, .hap-modal:visible, .mdModal:visible').last(); await p.mouse.click(90, 209); await sleep(700); await p.getByText('Confirm', {exact: true}).filter({visible: true}).last().click(); await sleep(4000); await p.mouse.click(700, 21); await sleep(1500); };
const openExport = async () => { await p.mouse.click(498, 62); await sleep(1500); await p.getByText('Export', {exact: true}).last().hover(); await sleep(1000); await p.getByText(/Export info/).last().click(); await sleep(2500); };
await T.step(2, async c => {
  await byCustomer(); const before = await rows(); await p.getByText('Total', {exact: true}).filter({visible: true}).first().click(); await sleep(1500);
  if (await p.getByText(/Descending|High to low/i).filter({visible: true}).count()) await p.getByText(/Descending|High to low/i).filter({visible: true}).last().click(); await sleep(2500);
  let r = await rows(); const totals = r.map(x => (x.match(/\| ([\d,]+\.\d\d) \|/) || [])[1]); if (totals.join() !== '1,358.02,330.55,220.00,110.00,1.09') { await p.getByText('Total', {exact: true}).filter({visible: true}).first().click(); await sleep(3000); r = await rows(); }
  c.eq('five rows sorted by Total from high to low', r.map(x => (x.match(/\| ([\d,]+\.\d\d) \|/) || [])[1]).join(' '), '1,358.02 330.55 220.00 110.00 1.09');
  await p.mouse.click(1117, 1088); await sleep(1500); if (await p.getByText('Sum', {exact: true}).filter({visible: true}).count()) await p.getByText('Sum', {exact: true}).filter({visible: true}).last().click(); await sleep(2500);
  await ems.shot(T.id + '-2'); const t = await p.locator('body').innerText(); c.ok('Sum of Total 2,019.66 under the column', t.includes('2,019.66'), 'footer'); 
  c.saw('the list has no columns Untaxed Amount and Tax, so their sums cannot be shown here; they are added up from the file in step 4');
}, {limit: 300});
const logged = async () => { const n = await p.context().newPage(); await n.goto(L.BASE.replace(/\/app\/.*$/, '') + '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/logs/f887b7cc-6832-416c-8e7e-c730aec70a21/6ab09897e43d174ab3752d7b', {waitUntil: 'domcontentloaded'}); let t = ''; for (let i = 0; i < 20 && !/Exported \[/.test(t); i++) { await sleep(1500); t = await n.locator('body').innerText(); } await n.close(); await p.bringToFront(); const m = t.replace(/\s+/g, ' ').match(/Exported \[ ?Orders ?\], total (\d+) row\(s\).{0,120}?(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)/); return m ? {rows: Number(m[1]), at: m[2]} : {rows: null, at: t.slice(0, 80)}; };
const sendExport = async () => { const dlg = p.locator('.mui-dialog:visible, .hap-modal:visible, .ming.Dialog:visible, .mdModal:visible').filter({hasText: 'Export Format'}).last(); await dlg.waitFor({timeout: 15000}); const ask = p.waitForRequest(r => /ExportExcel\/Export/.test(r.url()), {timeout: 20000}).catch(() => null); await dlg.getByText('Export', {exact: true}).last().click(); const r = await ask; await sleep(5000); return r ? JSON.parse(r.postData()) : null; };
T.skip(3, 'the file of an export is sent to the screen by a push that this browser does not get (no download, no system message), so names, dates and status words in the file could not be read');
T.skip(4, 'no file could be read in this browser: that the amounts are numbers with two decimals and add up was not tested');
await T.step(5, async c => {
  await byCustomer(); await sleep(1000);
  for (const k of ['q4', 'q5']) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${T.need(k)}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox, .Checkbox').first().click(); await sleep(800); }
  await sleep(1000); await ems.shot(T.id + '-5-ticked'); c.ok('two rows ticked', /Selected 2 items/.test(await p.locator('body').innerText()), 'bar');
  await p.getByText('Export', {exact: true}).filter({visible: true}).last().click(); await sleep(2000); if (await p.getByText(/Export info/).filter({visible: true}).count()) await p.getByText(/Export info/).filter({visible: true}).last().click(); await sleep(1500);
  const q = await sendExport(); c.eq('the export asks for the two ticked rows', q ? (q.rowIds || []).slice().sort().join() : 'no request', [S.q4, S.q5].sort().join());
  await list(); const l = await logged(); c.eq('the log says how many rows went out', l.rows, 2); c.saw('the file itself could not be read here; the app log says total ' + l.rows + ' rows');
}, {limit: 300});
await T.step(6, async c => {
  await byCustomer(); await p.locator('.sheetHeader').getByText('1', {exact: true}).filter({visible: true}).first().click().catch(() => p.mouse.click(1155, 21)); await sleep(1500);
  await p.getByText('Add filter', {exact: true}).filter({visible: true}).last().click(); await sleep(1200); await p.getByText('Status', {exact: true}).filter({visible: true}).last().click(); await sleep(1500);
  await p.getByText('Cancelled', {exact: true}).filter({visible: true}).last().click(); await sleep(3000); await p.mouse.click(700, 21); await sleep(3000);
  await ems.shot(T.id + '-6'); c.eq('rows in the list', (await rows()).length, 0);
  await openExport(); const q = await sendExport(); const t = await p.locator('body').innerText(); c.saw('request filter has ' + (q ? JSON.stringify(q.filterControls).match(/"dataType":\d+/g)?.join() : 'none'));
  await list(); const l = await logged(); c.ok('the export holds none of the five rows (the log says 0, or nothing was exported)', !q || l.rows === 0, `asked: ${!!q}, last export in the log: ${l.rows} rows at ${l.at}`);
}, {limit: 300});
