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
await T.step(1, async c => {
  if (!S.cust) { const r = await ems.create('Contacts', {'Name': M.cust, 'Country': 'Malaysia', 'Customer Payment Terms': '30 Days'}, 'Contacts'); c.saved('customer', r); S.cust = r.rowId; }
  if (!S.bench) { const r = await ems.create('Products', {'Name': M.bench, 'Sales Price': 400, 'Cost': 250, 'Sales Taxes': '10% G', 'Category': N.furniture, 'Invoicing Policy': 'Ordered quantities', 'Track Inventory': 'on'}, 'Products'); c.saved('bench', r); S.bench = r.rowId; }
  const v = await c.lines('Products', T.need('bench'), 'Variants', [{'Product': M.bench}], {secs: 60}); S.benchV = v[0]?._rowid;
  if (!S.q) { const r = await ems.create('Stock', {'Product': M.bench, 'Location': 'WH/Stock', 'Counted': 50}, 'Stock'); c.saved('count', r); S.q = r.rowId; }
  if (!num((await api.get('Stock', S.q, ['On Hand']))['On Hand'])) { await sleep(6000); await ems.open('Stock', S.q); c.saved('Apply', await ems.press('Apply')); }
  await c.until('Stock', S.q, {'On Hand': 50}, 90);
  const o = await load('ops', '19-ops'); const vals = {}; for (const n of OPS) { c.ok(n + ' is shown', o[n] && o[n].d.status === 1, o[n]?.d.status); vals[n] = o[n] ? sum(await ask(o[n])) : null; } c.saw('the six figures (all): ' + JSON.stringify(vals));
  c.ok('no chart says it cannot be drawn', !/cannot be drawn|unable to draw|chart.{0,20}(error|abnormal)/i.test(await ems.page.locator('body').innerText()));
  let tile, list; for (let i = 0; i < 4; i++) { tile = sum(await ask(o['To Invoice'])); list = (await api.find('Orders', '', ['Status', 'Is Template'], {where: {'Invoice Status': 'To Invoice'}, pageSize: 1000})).filter(x => !/^(1|true|on|yes)$/i.test(String(x['Is Template']))).length; if (tile === list) break; await sleep(5000); }
  c.ok('To Invoice equals the orders To Invoice in the list', Math.abs(tile - list) <= (tile === list ? 0 : 0), `tile ${tile}, list ${list}`);
  await want(c, 'own customer has nothing yet', Object.fromEntries([...OPS, ...Object.keys(PERF)].map(k => [k, 0])), 10);
}, {limit: 500});
await T.step(2, async c => {
  if (!S.order) { await load('ops'); await ems.page.getByText('Add New Order', {exact: true}).first().click(); await sleep(4000); ems.cur = L.wsMeta('Orders'); await ems.fill({'Customer': M.cust}, {ws: 'Orders'}); await ems.addRow('Order Lines', {'Product': M.bench, 'Quantity': 30}); const r = await ems.submit(); c.saved('quotation from the dashboard button', r); S.order = r.rowId || (await api.find('Orders', '', ['Status'], {where: {'Customer': S.cust}}))[0]?._rowid; }
  await c.until('Orders', T.need('order'), {'Total': 13200, 'Status': /Quotation/}, 90);
  if ((await api.get('Orders', S.order, ['Status'])).Status === 'Quotation') { await sleep(6000); await ems.open('Orders', S.order); c.saved('Mark as Sent', await ems.press('Mark as Sent')); }
  await c.until('Orders', S.order, {'Status': 'Quotation Sent'}, 90);
  await want(c, 'open quotation counted', {'To Confirm': 1, 'Open quotations': 1, 'Value of open quotations': 12000, 'Confirmed sales': 0, 'Sales Orders (YTD)': 0});
}, {limit: 400});
await T.step(3, async c => {
  if ((await api.get('Orders', S.order, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.order); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Orders', S.order, {'Status': 'Sales Order', 'Invoice Status': 'To Invoice', 'Delivery Status': 'Not Delivered'}, 90); S.no = (await api.get('Orders', S.order, ['Number'])).Number;
  await want(c, 'after Confirm', {'To Confirm': 0, 'To Deliver': 1, 'To Invoice': 1, 'Sales Orders (YTD)': 1, 'Sales Revenue (YTD)': 13200, 'Confirmed sales': 12000, 'Open quotations': 0, 'Value of open quotations': 0});
}, {limit: 400});
