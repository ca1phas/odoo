const B = T.from('E2E-SALES-01'), N = B.names; S.names = S.names || {cust: T.name('Report customer'), bench: T.name('Bench'), opp: T.name('showroom fit-out'), why: 'billed twice'}; const M = S.names, today = T.day(0);
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '')) || 0, r2 = x => Math.round(x * 100) / 100;
const PAGES = {ops: '6ab7b6d9e320fa9d4cd873ec', perf: '6ab353b77e7f0f2333bec7d2', mgr: '6abcad28bd1c7ff41152f308', ana: '6b2abd78234ba14d93ba6d26'};
// the figures of a dashboard page, as the page itself gets them: {chart name: {label: value, all: sum}}
const figs = async (page_, shot) => { const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; ems.page.on('response', h);
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398f6f4d484d6cd652b9/' + PAGES[page_], true); let n = -1; for (let i = 0; i < 80; i++) { await sleep(2000); const k = Object.keys(got).length; if (k && k === n && i > 3) break; n = k; }
  ems.page.off('response', h); if (shot) await ems.shot(shot); const out = {}; for (const [name, d] of Object.entries(got)) { const names = Object.assign({}, ...Object.values(d.valueMap || {})), o = {all: 0}; for (const g of d.map || []) for (const v of g.value || []) { const k = names[v.x] || v.x || g.key || 'all'; if (k !== 'all') o[k] = (o[k] || 0) + Number(v.v || 0); o.all += Number(v.v || 0); } if (d.summary && !(d.map || []).length) o.all = Number(d.summary.sum || 0); out[name] = o; }
  out._text = (await ems.page.locator('body').innerText()).replace(/\s+/g, ' '); return out; };
const all = (f, names) => Object.fromEntries(names.map(n => [n, f[n] ? r2(f[n].all) : null]));
// the page's own chart requests, to be asked again with a filter on the own customer or product
const load = async (page_, shot) => { const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j?.data?.name) got[j.data.name] = {req: r.request(), d: j.data}; } }; ems.page.on('response', h);
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398f6f4d484d6cd652b9/' + PAGES[page_], true); let n = 0, same = 0; for (let i = 0; i < 40 && same < 3; i++) { await sleep(2000); const k = Object.keys(got).length; same = k && k === n ? same + 1 : 0; n = k; }
  ems.page.off('response', h); if (shot) await ems.shot(shot); return got; };
const ask = async (chart, filters = []) => { if (!chart) throw new Error('chart not on the page'); const hd = chart.req.headers(); delete hd['content-length']; const body = JSON.parse(chart.req.postData()); const r = await ems.page.request.post(chart.req.url(), {headers: hd, data: JSON.stringify({...body, reload: true, filters})}); return (await r.json()).data; };
const fid = (ws, f) => L.fieldOf(L.wsMeta(ws), f).controlId;
const rel = (ws, f, ids) => [[{controlId: fid(ws, f), dataType: 29, spliceType: 1, filterType: 24, dateRange: 0, value: '', values: ids}]];
const sum = d => r2((d.map || []).reduce((a, g) => a + (g.value || []).reduce((b, v) => b + Number(v.v || 0), 0), 0));
const byName = d => { const names = Object.assign({}, ...Object.values(d.valueMap || {})), o = {}; for (const g of d.map || []) for (const v of g.value || []) o[names[v.x] || v.x] = r2((o[names[v.x] || v.x] || 0) + Number(v.v || 0)); return o; };
const forCust = () => ({o: rel('Orders', 'Customer', [S.cust]), i: rel('Invoices', 'Customer / Vendor', [S.cust])});
const OPS = ['To Confirm', 'To Deliver', 'To Invoice', 'To Upsell', 'Sales Orders (YTD)', 'Sales Revenue (YTD)'];
const PERF = {'Confirmed sales': 'o', 'Open quotations': 'o', 'Value of open quotations': 'o', 'Overdue invoices': 'i', 'Amount overdue': 'i', 'Received this month': 'i'};
// {figure: value} of both pages for the own customer
const mine = async () => { const f = forCust(), out = {}; const o = await load('ops'); for (const n of OPS) out[n] = sum(await ask(o[n], f.o)); const p = await load('perf'); for (const [n, k] of Object.entries(PERF)) out[n] = sum(await ask(p[n], f[k])); return out; };
const want = async (c, label, w, secs = 60) => { let v, bad; for (const t0 = Date.now(); ; await sleep(5000)) { v = await mine(); bad = Object.keys(w).filter(k => Math.abs(v[k] - w[k]) > 0.011); if (!bad.length || Date.now() - t0 > secs * 1000) break; } c.ok(label, !bad.length, bad.length ? bad.map(k => `${k} ${v[k]} instead of ${w[k]}`).join('; ') : Object.entries(w).map(([k, x]) => `${k} ${x}`).join(', ')); return v; };
const born = async (ws, id, table, had = []) => { let r; for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(2000)) { r = (await api.related(ws, id, table, [])).find(x => !had.includes(x._rowid)); if (r) return r._rowid; } };
// Sales Analysis: the row "By product" for the own bench and "By customer" for the own orders
const analysis = async orderIds => { const a = await load('ana'); const bp = await ask(a['By product'], rel('Order Lines', 'Product', [S.benchV])); const cols = bp.yaxisList.map(y => [y.controlId, y.controlName]); const p = Object.fromEntries(cols.map(([id, n]) => [n, r2((bp.data.find(d => d.t_id === id) || {}).sum || 0)]));
  const bc = await ask(a['By customer'], rel('Order Lines', 'Orders', orderIds)); return {product: p, names: (bc.data?.x?.[0] && Object.values(bc.data.x[0])[0]) || [], amount: r2((bc.data.data.find(d => d.summary_col) || bc.data.data[0] || {}).sum || 0)}; };
await T.step(4, async c => {
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398f6f4d484d6cd652b9/' + PAGES.perf, true); await sleep(12000);
  const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j?.data?.name) got[j.data.name] = {req: r.request(), d: j.data}; } };
  const before = sum((await ask((await load('perf'))['Confirmed sales']))); await sleep(3000);
  ems.page.on('response', h); await page.getByText('Order date', {exact: true}).first().locator('xpath=following::*[contains(@class,"ant-picker") or contains(@class,"Dropdown") or contains(@class,"select") or contains(@class,"Input") or contains(@class,"input")][1]').click(); await sleep(1500); await page.getByText('Today', {exact: true}).last().click(); await sleep(12000); ems.page.off('response', h);
  const q = JSON.parse(got['Top customers'].req.postData()).filters; c.ok('the charts are asked with a filter on the order date', q.length === 1 && JSON.stringify(q).includes(fid('Orders', 'Quotation/Order Date')), JSON.stringify(q).slice(0, 150));
  c.ok('fewer sales count today than without the filter', sum(got['Confirmed sales'].d) < before, `today ${sum(got['Confirmed sales'].d)}, all ${before}`);
  const top = byName(got['Top customers'].d), prod = byName(got['Top products'].d); c.eq('Report customer in Top customers', top[M.cust], 12000); c.eq('Bench in Top products', prod[M.bench], 12000);
  await ems.shot('19-today');
  await page.getByText(M.cust, {exact: true}).first().click({timeout: 10000}); await sleep(6000); await ems.shot('19-click'); const w = page.locator('.hap-modal:visible, .hap-dialog:visible, [role=dialog]:visible').last(); const txt = (await w.innerText().catch(() => '')).replace(/\s+/g, ' '); c.saw('list behind the bar: ' + txt.slice(0, 250));
  c.ok('the click opens the one order behind the bar', txt.includes(S.no) && (txt.match(/S\d{5}/g) || []).filter((x, i, a) => a.indexOf(x) === i).length === 1, (txt.match(/S\d{5}/g) || []).slice(0, 5));
  await w.locator('.hap-modal-close, .icon-close').first().click().catch(() => page.keyboard.press('Escape')); await sleep(1500);
  const box = page.getByText('Today', {exact: true}).first(); await box.hover(); await sleep(600); await page.locator('.icon-cancel:visible, .hap-select-clear:visible, .ant-select-clear:visible, .icon-closeelement-bg-circle:visible').first().click({timeout: 5000}).catch(() => c.saw('no clear mark on the date filter')); await sleep(4000);
}, {limit: 400});
await T.step(5, async c => {
  S.del = S.del || await born('Orders', T.need('order'), 'Deliveries'); await c.until('Transfers', T.need('del'), {'Status': /Ready|Done/}, 90);
  if ((await api.get('Transfers', S.del, ['Status'])).Status !== 'Done') {
    await ems.open('Transfers', S.del); await ems.tab('Operations'); for (let i = 0; i < 30 && !(await ems.rows('Detailed Operations').catch(() => [])).length; i++) await sleep(1000);
    const {loc} = await ems.item('Detailed Operations'), q = L.fieldOf(L.wsMeta('Stock Move Lines'), 'Quantity').controlId; await loc.locator(`[class*="control-val-${q}"].row-0`).first().click(); const win = page.locator('.workSheetRecordInfo:visible').last(); await win.locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000);
    await ems.fill({'Quantity': 20}, {ws: 'Stock Move Lines'}); c.saved('quantity 20', await ems.save()); await c.lines('Transfers', S.del, 'Operations', [{'Product': M.bench, 'Demand': 30, 'Quantity': 20}], {secs: 60}); await sleep(6000);
    await ems.open('Transfers', S.del); c.saved('Validate', await ems.press('Validate')); let b = []; for (let i = 0; i < 20 && !b.includes('Create Backorder'); i++) { await sleep(3000); await ems.reload(); b = (await ems.buttons()).map(x => x.name); } c.saved('Create Backorder', await ems.press('Create Backorder'));
  }
  await c.until('Transfers', S.del, {'Status': 'Done'}, 90); await c.lines('Orders', S.order, 'Order Lines', [{'Product': M.bench, 'Quantity Delivered': 20}], {secs: 90});
  if (!S.inv) { await sleep(6000); await ems.open('Orders', S.order); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.inv = await born('Orders', S.order, 'Invoices'); }
  await c.until('Invoices', T.need('inv'), {'Total': 13200}, 90); if ((await api.get('Invoices', S.inv, ['Status'])).Status !== 'Posted') { await sleep(6000); await ems.open('Invoices', S.inv); c.saved('Confirm invoice', await ems.press('Confirm')); }
  await c.until('Invoices', S.inv, {'Status': 'Posted'}, 120); await c.until('Orders', S.order, {'Invoice Status': 'Fully Invoiced'}, 90);
  let a; for (let i = 0; i < 6; i++) { a = await analysis([S.order]); if (a.product['Quantity Delivered'] === 20 && a.product['Quantity Invoiced'] === 30) break; await sleep(8000); }
  c.eq('by product: ordered', a.product['Quantity'], 30); c.eq('by product: delivered', a.product['Quantity Delivered'], 20); c.eq('by product: invoiced', a.product['Quantity Invoiced'], 30); c.eq('by product: to invoice', a.product['Quantity To Invoice'], 0); c.eq('by product: amount', a.product['Subtotal (MYR)'], 12000);
  c.eq('by customer: name', a.names.join(), M.cust); c.eq('by customer: amount', a.amount, 12000);
  await want(c, 'operations after delivery and invoice', {'To Invoice': 0, 'To Deliver': 1});
}, {limit: 600});
await T.step(6, async c => {
  if ((await api.get('Invoices', T.need('inv'), ['Payment Status']))['Payment Status'] !== 'Paid') { await sleep(6000); await ems.open('Invoices', S.inv); await ems.press('Pay', {confirm: false}); for (let i = 0; i < 20 && !num(await ems.value('Payment Amount')); i++) await sleep(1000);
    await sleep(800); if (!/Manual Payment (Bank)/.test(await ems.value('Payment Method')) && (await ems.value('Payment Method')) !== 'Manual Payment (Bank)') await ems.fill({'Payment Method': 'Manual Payment (Bank)'}); await ems.fill({'Payment Date': today}); c.saved('pay', await ems.submit()); }
  await c.until('Invoices', S.inv, {'Payment Status': 'Paid', 'Amount Due': 0}, 120); await want(c, 'received', {'Received this month': 13200});
}, {limit: 400});
