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
const analysis = async orderIds => { const a = await load('ana'); const bp = await ask(a['By product'], rel('Order Lines', 'Product', [S.benchV])); const cols = bp.yaxisList.map(y => [y.controlId, y.controlName]); const p = Object.fromEntries(cols.map(([id, n]) => [n, r2((bp.data.data.find(d => d.t_id === id) || {}).sum || 0)]));
  const bc = await ask(a['By customer'], rel('Order Lines', 'Orders', orderIds)); return {product: p, names: (bc.data?.x?.[0] && Object.values(bc.data.x[0])[0]) || [], amount: r2((bc.data.data.find(d => d.summary_col) || bc.data.data[0] || {}).sum || 0)}; };
await T.step(7, async c => {
  if (!S.hand) { await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': M.cust, 'Invoice Date': T.day(-40), 'Payment Terms': '30 Days'}); await ems.addRow('Lines', {'Product': M.bench, 'Quantity': 1}); const r = await ems.submit(); c.saved('invoice by hand', r); S.hand = r.rowId; }
  await c.until('Invoices', S.hand, {'Total': 440}, 90);
  if ((await api.get('Invoices', S.hand, ['Status'])).Status !== 'Posted') { await sleep(8000); await ems.open('Invoices', S.hand); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Invoices', S.hand, {'Status': 'Posted', 'Due Date': T.day(-10), 'Amount Due': 440}, 120);
  if (!S.cn) { await want(c, 'overdue counted', {'Overdue invoices': 1, 'Amount overdue': 440}); await sleep(6000); await ems.open('Invoices', S.hand); c.saved('Credit Note', await ems.press('Credit Note', {fill: {'Reason displayed on Credit Note': M.why}})); S.cn = await born('Invoices', S.hand, 'Credit Notes'); }
  await c.until('Invoices', T.need('cn'), {'Total': 440}, 90); if ((await api.get('Invoices', S.cn, ['Status'])).Status !== 'Posted') { await sleep(8000); await ems.open('Invoices', S.cn); c.saved('Confirm credit note', await ems.press('Confirm')); }
  await c.until('Invoices', S.cn, {'Status': 'Posted'}, 120); await c.until('Invoices', S.hand, {'Payment Status': 'Reversed', 'Amount Due': 0}, 120);
  await want(c, 'no longer overdue', {'Overdue invoices': 0, 'Amount overdue': 0});
}, {limit: 600});
await T.step(8, async c => {
  const keys = ['Sales Orders (YTD)', 'Sales Revenue (YTD)', 'To Deliver', 'To Invoice'];
  if (!S.order2) { S.before8 = await mine(); await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': M.cust}); await ems.addRow('Order Lines', {'Product': M.bench, 'Quantity': 1}); const r = await ems.submit(); c.saved('second order', r); S.order2 = r.rowId; }
  const b = S.before8; await c.until('Orders', S.order2, {'Total': 440}, 90);
  if ((await api.get('Orders', S.order2, ['Status'])).Status.startsWith('Quotation')) { await sleep(8000); await ems.open('Orders', S.order2); c.saved('Confirm', await ems.press('Confirm')); }
  if ((await api.get('Orders', S.order2, ['Status'])).Status !== 'Cancelled') { await c.until('Orders', S.order2, {'Status': 'Sales Order', 'Delivery Status': 'Not Delivered'}, 90);
    await want(c, 'after Confirm', {'Sales Orders (YTD)': b['Sales Orders (YTD)'] + 1, 'Sales Revenue (YTD)': b['Sales Revenue (YTD)'] + 440});
    await sleep(6000); await ems.open('Orders', S.order2); c.saved('Cancel', await ems.press('Cancel')); }
  await c.until('Orders', S.order2, {'Status': 'Cancelled'}, 90); await want(c, 'back after Cancel', Object.fromEntries(keys.map(k => [k, b[k]])));
}, {limit: 600});
await T.step(9, async c => {
  const X = T.from('E2E-SALES-16'), o = await api.get('Orders', X.order, ['Untaxed Amount (MYR)', 'Untaxed Amount']); const a = await analysis([X.order]);
  c.eq('customer under By customer', a.names.join(), N.overseas); c.ok('counted in ringgit, not in Singapore dollars', Math.abs(a.amount - num(o['Untaxed Amount (MYR)'])) <= 0.011, `analysis ${a.amount}, order MYR ${o['Untaxed Amount (MYR)']}, order SGD ${o['Untaxed Amount']}`);
}, {limit: 300});
await T.step(10, async c => {
  const stage = async () => { const m = await load('mgr'), f = rel('Leads', 'Contact', [S.cust]); return {n: byName(await ask(m['Opportunities by Stage'], f)).New || 0, rev: byName(await ask(m['Expected Revenue by Stage'], f)).New || 0, charts: m}; };
  const read = async (n, rev) => { let v; for (let i = 0; i < 6; i++) { v = await stage(); if (v.n === n && v.rev === rev) break; await sleep(5000); } return v; };
  if (!S.opp) { const v0 = await stage(); c.eq('stage New of the own customer before', `${v0.n} ${v0.rev}`, '0 0'); c.saw('stage New, all: ' + byName(await ask(v0.charts['Opportunities by Stage'])).New + ' / ' + byName(await ask(v0.charts['Expected Revenue by Stage'])).New);
    await ems.startNew('Leads', 'My Pipeline'); await ems.fill({'Opportunity': M.opp, 'Contact': M.cust, 'Expected Revenue': 5000}); if (!/New$/.test(await ems.value('Stage'))) await ems.fill({'Stage': 'New'}); const r = await ems.submit(); c.saved('opportunity', r); S.opp = r.rowId; }
  if (!S.lost) { const v = await read(1, 5000); c.eq('stage New: number', v.n, 1); c.eq('stage New: expected revenue', v.rev, 5000);
    await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398f6f4d484d6cd652b9/' + PAGES.mgr, true); await sleep(14000); await ems.shot('19-mgr-opp'); c.has('the opportunity stands in the list below the charts', await page.locator('body').innerText(), M.opp);
    await ems.open('Leads', S.opp); c.saved('Lost', await ems.press('Lost', {fill: {'Lost Reason': 'Too expensive'}})); S.lost = 1; }
  const w = await read(0, 0); c.eq('after Lost: number', w.n, 0); c.eq('after Lost: expected revenue', w.rev, 0);
}, {limit: 500});
