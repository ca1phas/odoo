// ═══ part 1
const B = T.from('E2E-PUR-01');
S.names = S.names || {delta: T.name('Delta Office')}; const N = {...B.names, ...S.names}; const PO = 'Purchase Orders', V = 'Requests for Quotation';
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 40000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const day = x => String(x || '').slice(0, 10);
// the Purchase Dashboard as the page draws it: the figures, the rows of its tables; act() may set the filter first
const dash = async (shot, act) => {
  const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; const p = ems.page; p.on('response', h);
  const load = async () => { for (let i = 0; i < 90 && !got['Late receipts']; i++) await sleep(500); await p.mouse.move(700, 500); for (let i = 0; i < 40 && !(got['Orders that are late'] && got['Requests waiting'] && got['On-time deliveries']); i++) { await p.mouse.wheel(0, 900); await sleep(1000); } await sleep(6000); };
  await p.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398f6f4d484d6cd652ba/6b2acb88880b6e1f7f906176', {waitUntil: 'domcontentloaded'}); await load();
  if (act) { for (const k of Object.keys(got)) delete got[k]; await p.mouse.wheel(0, -20000); await sleep(800); await act(); await sleep(3000); await load(); }
  p.off('response', h); if (shot) { await p.mouse.wheel(0, -20000); await sleep(1500); await ems.shot(shot); }
  const tables = await p.locator('table').evaluateAll(es => es.map(e => [...e.rows].map(r => [...r.cells].map(x => x.innerText.replace(/\s+/g, ' ').trim()))));
  const val = n => { const d = got[n]; return d ? (d.map || []).flatMap(g => g.value || []).reduce((t, v) => t + Number(v.v || 0), 0) : null; };
  const month = (got['Spent by month'] && (got['Spent by month'].map || []).flatMap(g => g.value || []).filter(v => /2026/.test(v.x) && /(^|\D)12(\D|$)/.test(v.x)).reduce((t, v) => t + Number(v.v || 0), 0)) || 0;
  const table = head => tables.find(t => t[0] && head.test(t[0].join(' | '))) || [];
  return {spent: val('Spent'), open: val('Open requests'), late: val('Late receipts'), month, months: ((got['Spent by month'] || {}).map || []).flatMap(g => g.value || []).map(v => v.x),
    vendor: table(/^Vendor \| 20/), category: table(/^Product Category/), ontime: table(/^Vendor \| Ordered/), tables, text: (await p.locator('body').innerText()).replace(/\s+/g, ' ')}; };
const rows = (tables, word) => tables.flat().filter(r => r.some(x => x.includes(word))).map(r => r.join(' | '));
await T.step(1, async c => {
  if (S.spent0 === undefined) { const d = await dash('PUR-18-dash0'); const cat = d.category.find(r => r[0] && r[0].endsWith(N.furniture)); S.spent0 = d.spent; S.month0 = d.month; S.cat0 = cat ? num(cat[cat.length - 1]) : 0; S.open0 = d.open; S.late0 = d.late; c.saw(`before: spent ${d.spent}, month ${d.month}, furniture ${S.cat0}, open ${d.open}, late ${d.late}, months ${d.months}`); }
  if (!S.delta) { const r = await ems.create('Contacts', {'Name': N.delta, 'Country': 'Malaysia', 'State': 'Selangor', 'Vendor Payment Terms': '30 Days'}, 'Contacts'); c.saved('vendor', r); S.delta = r.rowId; }
  for (const [k, prod, price, lead] of [['pc', N.chair, 90, 3], ['pd', N.desk, 200, 10]]) if (!S[k]) { const r = await ems.create('Vendor Pricelists', {'Vendor': N.delta, 'Product': prod, 'Quantity': 1, 'Unit Price': price, 'Delivery Lead Time': lead}, 'All'); c.saved('price ' + prod, r); S[k] = r.rowId; }
  c.eq('On-time Rate on the contact', (await api.get('Contacts', T.need('delta'), ['On-time Rate']))['On-time Rate'] || '', '');
  await fresh(PO, V); await ems.fill({'Vendor': N.delta}); await sleep(5000); c.eq('On-Time Delivery on a new request', await ems.visible('On-Time Delivery'), false); await ems.cancelNew();
  const d = await dash(); c.eq('Delta in no table', rows(d.tables, N.delta).join('; '), '');
}, {limit: 800});
const make = async (c, key, ref, extra, lines, total) => {
  if (!S[key]) { await fresh(PO, V); await ems.fill({'Vendor': N.delta, 'Vendor Reference': T.name(ref), ...extra}); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('order ' + ref, r); S[key] = r.rowId; }
  await c.until(PO, S[key], {'Total': total}, 90);
  if (/^RFQ/.test((await api.get(PO, S[key], ['Status'])).Status)) { await ems.open(PO, S[key]); await press(c, 'Confirm Order'); }
  await c.until(PO, S[key], {'Status': 'Purchase Order'}, 90); S[key + 'No'] = (await api.get(PO, S[key], ['Order Reference']))['Order Reference'];
  S[key + 'In'] = S[key + 'In'] || await born(PO, S[key], 'Receipts'); await c.until('Transfers', T.need(key + 'In'), {'Status': 'Ready'}, 90);
};
const receive = async (c, key) => { if ((await api.get('Transfers', T.need(key + 'In'), ['Status'])).Status !== 'Done') { await ems.open('Transfers', S[key + 'In']); await press(c, 'Validate'); } await c.until('Transfers', S[key + 'In'], {'Status': 'Done'}, 120); await c.until(PO, S[key], {'Receipt Status': 'Fully Received'}, 120); };
await T.step(2, async c => {
  await make(c, 'a', 'Q-18a', {}, [{'Product': N.chair, 'Quantity': 10}], 990);
  await c.until(PO, S.a, {'Untaxed Amount': 900, 'Taxes': 90}, 30);
  const arr = day((await api.get(PO, S.a, ['Expected Arrival']))['Expected Arrival']); c.eq('Expected Arrival today + 3', arr, T.day(3));
  await receive(c, 'a');
  await c.until('Contacts', S.delta, {'On-time Rate': /^100 ?%?/}, 90);
}, {limit: 600});
await T.step(3, async c => {
  await make(c, 'b', 'Q-18b', {'Order Deadline': T.day(-12) + ' 09:00'}, [{'Product': N.chair, 'Quantity': 30}], 2970);
  c.eq('Expected Arrival today - 9', day((await api.get(PO, S.b, ['Expected Arrival']))['Expected Arrival']), T.day(-9));
  await ems.list(PO, 'Late'); const r = await ems.listRows(S.bNo).catch(() => []); c.ok('in Late', (Array.isArray(r) ? r : []).some(x => Object.values(x).includes(S.bNo)), S.bNo);
  const d = await dash('PUR-18-late'); c.eq('Late receipts 1 higher', d.late, S.late0 + 1); const x = rows(d.tables, S.bNo); c.ok('named with RM 2,970.00', x.length && /2,970\.00/.test(x.join()) , x.join('; ') || 'not named'); c.ok('under Delta', d.text.includes(N.delta), N.delta);
}, {limit: 700});
await T.step(4, async c => {
  await make(c, 'cc', 'Q-18c', {'Order Deadline': T.day(-8) + ' 09:00'}, [{'Product': N.chair, 'Quantity': 5}, {'Product': N.desk, 'Quantity': 5}], 1545);
  await c.until(PO, S.cc, {'Untaxed Amount': 1450, 'Taxes': 95}, 30);
  const l = await api.related(PO, S.cc, 'Order Lines', ['Product', 'Expected Arrival']); const at = n => day((l.find(x => x.Product === n) || {})['Expected Arrival']);
  c.eq('chairs today - 5', at(N.chair), T.day(-5)); c.eq('desks today + 2', at(N.desk), T.day(2));
  c.eq('order shows the earlier day', day((await api.get(PO, S.cc, ['Expected Arrival']))['Expected Arrival']), T.day(-5));
  c.eq('receipt shows the earlier day', day((await api.get('Transfers', S.ccIn, ['Scheduled Date']))['Scheduled Date']), T.day(-5));
  c.eq('one receipt', (await api.related(PO, S.cc, 'Receipts', [])).length, 1);
}, {limit: 600});
// ═══ part 2
const B = T.from('E2E-PUR-01');
S.names = S.names || {delta: T.name('Delta Office')}; const N = {...B.names, ...S.names}; const PO = 'Purchase Orders', V = 'Requests for Quotation';
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 40000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const day = x => String(x || '').slice(0, 10);
// the Purchase Dashboard as the page draws it: the figures, the rows of its tables; act() may set the filter first
const dash = async (shot, act) => {
  const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; const p = ems.page; p.on('response', h);
  const load = async () => { for (let i = 0; i < 90 && !got['Late receipts']; i++) await sleep(500); await p.mouse.move(700, 500); for (let i = 0; i < 40 && !(got['Orders that are late'] && got['Requests waiting'] && got['On-time deliveries']); i++) { await p.mouse.wheel(0, 900); await sleep(1000); } await sleep(6000); };
  await p.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398f6f4d484d6cd652ba/6b2acb88880b6e1f7f906176', {waitUntil: 'domcontentloaded'}); await load();
  if (act) { for (const k of Object.keys(got)) delete got[k]; await p.mouse.wheel(0, -20000); await sleep(800); await act(); await sleep(3000); await load(); }
  p.off('response', h); if (shot) { await p.mouse.wheel(0, -20000); await sleep(1500); await ems.shot(shot); }
  const tables = await p.locator('table').evaluateAll(es => es.map(e => [...e.rows].map(r => [...r.cells].map(x => x.innerText.replace(/\s+/g, ' ').trim()))));
  const val = n => { const d = got[n]; return d ? (d.map || []).flatMap(g => g.value || []).reduce((t, v) => t + Number(v.v || 0), 0) : null; };
  const month = (got['Spent by month'] && (got['Spent by month'].map || []).flatMap(g => g.value || []).filter(v => /2026/.test(v.x) && /(^|\D)12(\D|$)/.test(v.x)).reduce((t, v) => t + Number(v.v || 0), 0)) || 0;
  const table = head => tables.find(t => t[0] && head.test(t[0].join(' | '))) || [];
  return {spent: val('Spent'), open: val('Open requests'), late: val('Late receipts'), month, months: ((got['Spent by month'] || {}).map || []).flatMap(g => g.value || []).map(v => v.x),
    vendor: table(/^Vendor \| 20/), category: table(/^Product Category/), ontime: table(/^Vendor \| Ordered/), tables, text: (await p.locator('body').innerText()).replace(/\s+/g, ' ')}; };
const rows = (tables, word) => tables.flat().filter(r => r.some(x => x.includes(word))).map(r => r.join(' | '));
const make = async (c, key, ref, extra, lines, total) => {
  if (!S[key]) { await fresh(PO, V); await ems.fill({'Vendor': N.delta, 'Vendor Reference': T.name(ref), ...extra}); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('order ' + ref, r); S[key] = r.rowId; }
  await c.until(PO, S[key], {'Total': total}, 90);
  if (/^RFQ/.test((await api.get(PO, S[key], ['Status'])).Status)) { await ems.open(PO, S[key]); await press(c, 'Confirm Order'); }
  await c.until(PO, S[key], {'Status': 'Purchase Order'}, 90); S[key + 'No'] = (await api.get(PO, S[key], ['Order Reference']))['Order Reference'];
  S[key + 'In'] = S[key + 'In'] || await born(PO, S[key], 'Receipts'); await c.until('Transfers', T.need(key + 'In'), {'Status': 'Ready'}, 90);
};
const receive = async (c, key) => { if ((await api.get('Transfers', T.need(key + 'In'), ['Status'])).Status !== 'Done') { await ems.open('Transfers', S[key + 'In']); await press(c, 'Validate'); } await c.until('Transfers', S[key + 'In'], {'Status': 'Done'}, 120); await c.until(PO, S[key], {'Receipt Status': 'Fully Received'}, 120); };
await T.step(5, async c => {
  await receive(c, 'b'); await receive(c, 'cc');
  for (const v of ['Late', 'To Receive']) { await ems.list(PO, v); for (const k of ['bNo', 'ccNo']) { const r = await ems.listRows(S[k]).catch(() => []); c.ok(`${S[k]} left ${v}`, !(Array.isArray(r) ? r : []).some(x => Object.values(x).includes(S[k])), k); } }
  const d = await dash(); c.eq('Late receipts back', d.late, S.late0);
}, {limit: 700});
await T.step(6, async c => {
  const d = await dash('PUR-18-ontime'); const r = d.ontime.find(x => x[0] === N.delta); c.ok('Delta: ordered 50, on time 15, share 30', !!r && num(r[1]) === 50 && num(r[2]) === 15 && num(r[3]) === 30, JSON.stringify(r));
}, {limit: 500});
await T.step(7, async c => {
  await c.until('Contacts', T.need('delta'), {'Purchase Order Count': 3, 'On-time Rate': /^30 ?%?/}, 90);
  await ems.open('Contacts', S.delta); await ems.shot('PUR-18-contact'); await c.form({'Purchase Order Count': 3, 'On-time Rate': /30/});
  await ems.tab('Purchase Orders'); const l = await poll(() => ems.rows('On-time Delivery'), v => v && v.length >= 4, 40) || []; c.eq('lines in On-time Delivery', l.length, 4); c.eq('quantity ordered in them', l.reduce((t, x) => t + num(x.Quantity), 0), 50);
  await fresh(PO, V); await ems.fill({'Vendor': N.delta}); await sleep(5000); c.eq('On-Time Delivery shown on a new request', await ems.visible('On-Time Delivery'), true); c.eq('its value', await ems.value('On-Time Delivery'), /30 ?%/); await ems.cancelNew();
}, {limit: 500});
await T.step(8, async c => {
  const d = await dash('PUR-18-spent'); const v = d.vendor.find(x => x[0] === N.delta); c.ok('Spent by vendor: Delta RM 5,050.00', !!v && num(v[v.length - 1]) === 5050, JSON.stringify(v));
  const cat = d.category.find(r => r[0] && r[0].endsWith(N.furniture)); const cv = cat ? num(cat[cat.length - 1]) : 0;
  for (const [n, now, was] of [['furniture category', cv, S.cat0], ['Spent', d.spent, S.spent0], ['this month', d.month, S.month0]]) c.ok(`${n} 5,050.00 higher`, now - was >= 5049.99, `${was} -> ${now} (+${(now - was).toFixed(2)})`);
}, {limit: 500});
// ═══ part 3
const B = T.from('E2E-PUR-01');
S.names = S.names || {delta: T.name('Delta Office')}; const N = {...B.names, ...S.names}; const PO = 'Purchase Orders', V = 'Requests for Quotation';
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 40000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const day = x => String(x || '').slice(0, 10);
// the Purchase Dashboard as the page draws it: the figures, the rows of its tables; act() may set the filter first
const dash = async (shot, act) => {
  const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; const p = ems.page; p.on('response', h);
  const load = async () => { for (let i = 0; i < 90 && !got['Late receipts']; i++) await sleep(500); await p.mouse.move(700, 500); for (let i = 0; i < 40 && !(got['Orders that are late'] && got['Requests waiting'] && got['On-time deliveries']); i++) { await p.mouse.wheel(0, 900); await sleep(1000); } await sleep(6000); };
  await p.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398f6f4d484d6cd652ba/6b2acb88880b6e1f7f906176', {waitUntil: 'domcontentloaded'}); await load();
  if (act) { for (const k of Object.keys(got)) delete got[k]; await p.mouse.wheel(0, -20000); await sleep(800); await act(); await sleep(3000); await load(); }
  p.off('response', h); if (shot) { await p.mouse.wheel(0, -20000); await sleep(1500); await ems.shot(shot); }
  const tables = await p.locator('table').evaluateAll(es => es.map(e => [...e.rows].map(r => [...r.cells].map(x => x.innerText.replace(/\s+/g, ' ').trim()))));
  const val = n => { const d = got[n]; return d ? (d.map || []).flatMap(g => g.value || []).reduce((t, v) => t + Number(v.v || 0), 0) : null; };
  const month = (got['Spent by month'] && (got['Spent by month'].map || []).flatMap(g => g.value || []).filter(v => /2026/.test(v.x) && /(^|\D)12(\D|$)/.test(v.x)).reduce((t, v) => t + Number(v.v || 0), 0)) || 0;
  const table = head => tables.find(t => t[0] && head.test(t[0].join(' | '))) || [];
  return {spent: val('Spent'), open: val('Open requests'), late: val('Late receipts'), month, months: ((got['Spent by month'] || {}).map || []).flatMap(g => g.value || []).map(v => v.x),
    vendor: table(/^Vendor \| 20/), category: table(/^Product Category/), ontime: table(/^Vendor \| Ordered/), tables, text: (await p.locator('body').innerText()).replace(/\s+/g, ' ')}; };
const rows = (tables, word) => tables.flat().filter(r => r.some(x => x.includes(word))).map(r => r.join(' | '));
const make = async (c, key, ref, extra, lines, total) => {
  if (!S[key]) { await fresh(PO, V); await ems.fill({'Vendor': N.delta, 'Vendor Reference': T.name(ref), ...extra}); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('order ' + ref, r); S[key] = r.rowId; }
  await c.until(PO, S[key], {'Total': total}, 90);
  if (/^RFQ/.test((await api.get(PO, S[key], ['Status'])).Status)) { await ems.open(PO, S[key]); await press(c, 'Confirm Order'); }
  await c.until(PO, S[key], {'Status': 'Purchase Order'}, 90); S[key + 'No'] = (await api.get(PO, S[key], ['Order Reference']))['Order Reference'];
  S[key + 'In'] = S[key + 'In'] || await born(PO, S[key], 'Receipts'); await c.until('Transfers', T.need(key + 'In'), {'Status': 'Ready'}, 90);
};
const receive = async (c, key) => { if ((await api.get('Transfers', T.need(key + 'In'), ['Status'])).Status !== 'Done') { await ems.open('Transfers', S[key + 'In']); await press(c, 'Validate'); } await c.until('Transfers', S[key + 'In'], {'Status': 'Done'}, 120); await c.until(PO, S[key], {'Receipt Status': 'Fully Received'}, 120); };
const rowCount = async () => num(((await ems.page.locator('body').innerText()).replace(/\s+/g, ' ').match(/Total (\d+) row/) || [])[1]);
const chip = async name => { await ems.page.locator('body').getByText(name, {exact: true}).filter({visible: true}).first().click(); await sleep(2500); await ems.idle(700, 8000); };
// the requests in RFQ or RFQ Sent, of everybody (other testers make and confirm their own all the time): the figure is read while this set stands still
const openNow = async () => { const o = []; for (const st of ['RFQ', 'RFQ Sent']) o.push(...(await api.find(PO, '', ['Order Reference'], {where: {'Status': st}, pageSize: 1000})).map(r => r['Order Reference'])); return o.sort(); };
const dashStill = async shot => { let d, a, b; for (let i = 0; i < 4; i++) { a = await openNow(); d = await dash(shot); b = await openNow(); if (a.join() === b.join()) break; } return {d, set: b}; };
await T.step(9, async c => {
  if (!S.d) { await fresh(PO, V); await ems.fill({'Vendor': N.delta, 'Vendor Reference': T.name('Q-18d')}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 1}); const r = await ems.submit(); c.saved('request Q-18d', r); S.d = r.rowId; }
  await c.until(PO, T.need('d'), {'Total': 99, 'Status': 'RFQ'}, 90); S.dNo = (await api.get(PO, S.d, ['Order Reference']))['Order Reference'];
  const {d, set} = await dashStill('PUR-18-open'); c.eq('Open requests = all requests in RFQ or RFQ Sent', d.open, set.length); c.ok('the new request is one of them', set.includes(S.dNo), `${S.dNo}; before ${S.open0}, now ${d.open}`); const w = rows(d.tables, S.dNo); c.ok('Requests waiting names it with RM 99.00', /99\.00/.test(w.join()), w.join('; ') || 'not named');
  await ems.list(PO, V); await sleep(3000); const all = await rowCount(); await chip('RFQ'); await chip('RFQ Sent'); const two = await rowCount(); c.saw(`rows: all ${all}, RFQ + RFQ Sent ${two}, Open requests ${d.open}`);
  c.eq('as many rows as Open requests', two, d.open); await chip('RFQ Sent'); await chip('RFQ'); c.eq('cleared', await rowCount(), all);
  await ems.page.mouse.click(915, 104); await sleep(2000); const t = (await ems.page.locator('body').innerText()).replace(/\s+/g, ' '); c.has('Billing Status choices', t, 'Billing Status Nothing to Bill Waiting Bills Fully Billed');
}, {limit: 600});
const lastMonth = async () => { await ems.page.getByText('Please select').first().click({force: true}); await sleep(1500); await ems.page.getByText('Last Month', {exact: true}).filter({visible: true}).first().click(); await sleep(2500); };
await T.step(10, async c => {
  const d = await dash('PUR-18-lastmonth', lastMonth); c.eq('Delta in no table last month', rows(d.tables, N.delta).join('; '), ''); c.ok('this month not in Spent by month', !d.months.some(x => /(^|\D)12(\D|$)/.test(String(x).replace(/2026/, ''))), JSON.stringify(d.months)); c.saw('spent last month: ' + d.spent);
  const e = await dash('PUR-18-cleared', async () => { await lastMonth(); await ems.page.mouse.move(456, 41); await sleep(800); await ems.page.mouse.click(546, 41); await sleep(2500); });
  const v = e.vendor.find(x => x[0] === N.delta), o = e.ontime.find(x => x[0] === N.delta); c.ok('cleared: 5,050.00, 50 and 15 are back', !!v && num(v[v.length - 1]) === 5050 && !!o && num(o[1]) === 50 && num(o[2]) === 15, JSON.stringify([v, o]));
}, {limit: 600});
await T.step(11, async c => {
  for (const k of ['a', 'b', 'cc']) S[k + 'No'] = (await api.get(PO, T.need(k), ['Order Reference']))['Order Reference'];
  await ems.list(PO, 'Calendar'); await ems.page.locator('[data-date]').first().waitFor({timeout: 60000}); await sleep(6000); await ems.shot('PUR-18-calendar');
  for (const [k, n] of [['a', 3], ['b', -9], ['cc', -5]]) { const want = T.day(n), no = S[k + 'No'];
    const read = async () => await ems.page.evaluate(([no]) => [...document.querySelectorAll('[data-date]')].filter(e => e.innerText.includes(no)).map(e => e.getAttribute('data-date')), [no]);
    let at = await poll(read, v => v && v.length, 15) || [];
    if (!at.length) { const cell = ems.page.locator(`td[data-date="${want}"]`).first(); const more = cell.locator('a[class*=more], .fc-daygrid-more-link, .fc-more-link').first(); if (await more.count()) { await more.click({force: true}); await sleep(2000); const t = await ems.page.locator('.fc-popover:visible, .fc-more-popover:visible').first().innerText().catch(() => ''); if (t.includes(no)) at = [want]; await ems.page.locator('.fc-popover-close').first().click().catch(() => {}); await sleep(600); } }
    c.ok(`${no} stands on ${want}`, at.includes(want) && at.every(x => x === want), at.join(', ') || 'not found in the month'); }
  if ((await api.get(PO, T.need('d'), ['Status'])).Status !== 'Cancelled') { await ems.open(PO, S.d); await press(c, 'Cancel'); }
  await c.until(PO, S.d, {'Status': 'Cancelled'}, 90); const {d, set} = await dashStill(); c.eq('Open requests = all requests in RFQ or RFQ Sent', d.open, set.length); c.ok('the cancelled request is counted no more', !set.includes(S.dNo) && !rows(d.tables, S.dNo).length, `${S.dNo}; before ${S.open0}, now ${d.open}`);
}, {limit: 700});
