// ═══ part 1
// Evening half: steps 1 to 5, between 16:00 and 23:00. The jobs of the night work on what it leaves; part 2 (steps 6 to 9) is for the next morning after 09:00.
S.names = S.names || {vendor: T.name('Night Supplies'), customer: T.name('Night Receiver'), gloves: T.name('night gloves'), boots: T.name('night boots'), cream: T.name('night cream'), slow: T.name('slow deliveries'), big: T.name('big delivery'), first: T.name('first'), second: T.name('second'), third: T.name('third'), A: T.name('lot A'), B: T.name('lot B'), C: T.name('lot C')};
S.days = S.days || {evening: T.day(0), morning: T.day(1), second: `${T.day(2)} 10:00`, third: `${T.day(10)} 10:00`, secondMay: T.day(1), thirdMay: T.day(9), expA: `${T.day(40)} 12:00`, alertA: `${T.day(1)} 01:00`, expB: `${T.day(1)} 02:00`, alertB: `${T.day(-9)} 02:00`, expC: `${T.day(60)} 12:00`, alertC: `${T.day(20)} 12:00`};
const N = S.names, D = S.days, WH = 'Shah Alam Warehouse', ST = 'WH/Stock', TR = 'Transfers', LOT = 'Lots & Serial Numbers', p0 = ems.page;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, at = d => new RegExp('^' + d.replace('T', ' '));
const push = async (name, opts) => { for (let i = 0; ; i++) { try { return await ems.press(name, opts); } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const press = async (c, name, opts) => { const p = await push(name, opts); c.saved(name, p); return p; };
const fresh = async (ws, view) => { await ems.startNew(ws, view); await p0.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
// the button + of a table of related records: do the work in the window of the new line
const newLine = async (table, child, work) => {
  const keep = ems.cur, { loc } = await ems.item(table), n = await p0.locator('.workSheetNewRecord:visible').count(); await loc.scrollIntoViewIfNeeded().catch(() => {}); await loc.locator('button, .Button, span').filter({has: p0.locator('.icon-plus, .icon-add')}).first().click();
  for (const t0 = Date.now(); Date.now() - t0 < 20000 && await p0.locator('.workSheetNewRecord:visible').count() <= n; await sleep(200)); await p0.locator('.workSheetNewRecord:visible').last().locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 6000); ems.cur = L.wsMeta(child); try { return await work(); } finally { ems.cur = keep; }
};
const status = async id => (await api.get(TR, id, ['Status'])).Status;
const given = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity'])).reduce((a, x) => a + num(x.Quantity), 0);                 // how much a transfer has reserved
// a delivery typed on one form and marked as to do
const delivery = async (c, key, type, qty, when) => {
  if (!S[key]) {
    await fresh(TR, 'Deliveries'); await ems.fill({'Operation Type': type, 'Contact': N.customer, 'Scheduled Date': when, 'Source Document': N[key]}); await ems.idle(500, 4000);
    await newLine('Operations', 'Stock Moves', async () => { await ems.fill({'Product': N.boots, 'Demand': qty}); const r = await ems.submit(); if (!r.ok) c.saved('operation', r); });
    const r = await ems.submit(); c.saved(`${N[key]} of ${qty}`, r); S[key] = r.rowId;
  }
  await c.rec(TR, T.need(key), {'Operation Type': type, 'Contact': N.customer, 'Source Location': ST, 'Destination Location': /Customers/, 'Scheduled Date': when.slice(0, 10)});
  if ((await status(S[key])) === 'Draft') { await sleep(5500); await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); }
};
// a stock line with the quantity counted, then Apply
const counted = async (c, key, name, qty, lot) => {
  if (!S[key]) { const r = await ems.create('Stock', {'Product': name, 'Location': ST, ...(lot ? {'Lot/Serial Number': lot} : {}), 'Counted': qty}, 'Stock'); c.saved(`stock line of ${lot || name}`, r); S[key] = r.rowId; }
  if (zero((await api.get('Stock', T.need(key), ['On Hand']))['On Hand'])) { await ems.open('Stock', S[key]); await press(c, 'Apply'); }
  await c.until('Stock', S[key], {'On Hand': qty, 'Reserved': zero, 'Free To Use': qty}, 90);
};
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length; };

await T.step(1, async c => {
  for (const [k, view] of [['vendor', 'Vendors'], ['customer', 'Customers']]) if (!S[k]) { const r = await ems.create('Contacts', {'Name': N[k], 'Country': 'Malaysia'}, 'Contacts'); c.saved(k, r); S[k] = r.rowId; }
  const product = async (key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': N[key], 'Unit': 'Units', ...v}, 'Products'); c.saved(key, r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': N[key]}], {secs: 60}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
  await product('gloves', {'Purchase': 'on', 'Sales Price': 4, 'Cost': 2}); await product('boots', {'Sales Price': 90, 'Cost': 50});
  await product('cream', {'Sales Price': 12, 'Cost': 6, 'Tracking': 'By Lots', 'Use Expiration Date': 'on', 'Expiration Date': 90, 'Best Before Date': 0, 'Removal Date': 0, 'Alert Date': 10});
  await c.rec('Products', S.cream, {'Product Type': 'Goods', 'Track Inventory': 'on', 'Tracking': 'By Lots', 'Use Expiration Date': 'on', 'Expiration Date': 90, 'Alert Date': 10}); await c.rec('Products', S.gloves, {'Track Inventory': 'on'}); await c.rec('Products', S.boots, {'Track Inventory': 'on'});
  if (!S.price) { const r = await ems.create('Vendor Pricelists', {'Vendor': N.vendor, 'Product': N.gloves, 'Quantity': 1, 'Unit Price': 2, 'Delivery Lead Time': 2}, 'All'); c.saved('vendor price', r); S.price = r.rowId; }
  await c.rec('Vendor Pricelists', T.need('price'), {'Vendor': N.vendor, 'Unit Price': 2, 'Delivery Lead Time': 2});
  await counted(c, 'glovesQ', N.gloves, 2); await counted(c, 'bootsQ', N.boots, 10);
  await c.until('Products', S.gloves, {'On Hand': 2}, 90); await c.until('Products', S.boots, {'On Hand': 10}, 60);
}, {limit: 420});

await T.step(2, async c => {
  if (!S.rule) { await fresh('Reordering Rules', 'Reordering Rules'); await ems.fill({'Product': N.gloves, 'Warehouse': WH, 'Location': ST, 'Min': 5, 'Max': 20, 'Trigger': 'Auto', 'Route': 'Buy'}); await ems.fill({'Vendor': N.vendor}); const r = await ems.submit(); c.saved('reordering rule', r); S.rule = r.rowId; }
  await c.until('Reordering Rules', T.need('rule'), {'On Hand': 2, 'Forecast': 2, 'To Order': 18, 'Suggested To Order': 18, 'Route': 'Buy', 'Vendor': N.vendor, 'Trigger': 'Auto', 'Last Purchase Order': ''}, 90);
  await sleep(8000); c.eq('orders of the vendor so far', (await api.find('Purchase Orders', '', ['Status'], {where: {'Vendor': T.need('vendor')}})).length, 0);
  S.ruleEvening = await api.get('Reordering Rules', S.rule, ['On Hand', 'Forecast', 'To Order', 'Last Refreshed']);
}, {limit: 240});

await T.step(3, async c => {
  const today = `${D.evening} 23:00`, DEL = 'Shah Alam: Deliveries'; await delivery(c, 'big', DEL, 10, today);
  if ((await status(S.big)) !== 'Cancelled') { await c.until(TR, S.big, {'Status': 'Ready'}, 90); c.eq('reserved on the big delivery', await given(S.big), 10); await c.until('Stock', T.need('bootsQ'), {'Reserved': 10, 'Free To Use': zero}, 60); }
  await delivery(c, 'first', DEL, 4, today); await c.until(TR, S.first, {'Status': 'Waiting'}, 90); await sleep(12000); await c.rec(TR, S.first, {'Status': 'Waiting'}); c.eq('reserved on the first one', await given(S.first), 0);
  if ((await status(S.big)) !== 'Cancelled') { await ems.open(TR, S.big); await press(c, 'Cancel Transfer'); }
  await c.until(TR, S.big, {'Status': 'Cancelled'}, 90); await c.until('Stock', S.bootsQ, {'On Hand': 10, 'Reserved': zero, 'Free To Use': 10}, 120);
  await sleep(20000); await c.rec(TR, S.first, {'Status': 'Waiting'}); c.eq('the first one still has nothing', await given(S.first), 0); await ems.open(TR, S.first); await c.form({'Status': 'Waiting'});
}, {limit: 480});

await T.step(4, async c => {
  if (!S.slow) {
    S.slowPrefix = `WH/${T.code('slow', 4)}/`; await fresh('Operation Types', 'Operation Types'); await ems.fill({'Operation Type': N.slow, 'Type of Operation': 'Delivery'}); await ems.fill({'Sequence Prefix': S.slowPrefix, 'Warehouse': WH, 'Source Location': ST, 'Destination Location': 'Partners/Customers', 'Reservation Method': 'Before scheduled date'}); await ems.fill({'Days Before Scheduled Date': 1});
    const r = await ems.submit(); c.saved('operation type', r); S.slow = r.rowId;
  }
  await c.rec('Operation Types', T.need('slow'), {'Type of Operation': 'Delivery', 'Sequence Prefix': S.slowPrefix, 'Warehouse': WH, 'Source Location': ST, 'Destination Location': /Customers/, 'Reservation Method': 'Before scheduled date', 'Days Before Scheduled Date': 1});
  for (const [k, q, when, may] of [['second', 2, D.second, D.secondMay], ['third', 1, D.third, D.thirdMay]]) {
    await delivery(c, k, N.slow, q, when); await c.until(TR, S[k], {'Status': 'Waiting'}, 90);
    const m = (await api.related(TR, S[k], 'Operations', ['Product', 'Demand']))[0]; await c.until('Stock Moves', m && m._rowid, {'Reservation Date (Service)': may, 'Status': 'Waiting'}, 60); c.eq(`reserved on the ${k} one`, await given(S[k]), 0);
  }
  await sleep(15000); for (const k of ['first', 'second', 'third']) { await c.rec(TR, S[k], {'Status': 'Waiting'}); c.eq(`${k} still has nothing`, await given(S[k]), 0); }
  await c.rec('Stock', T.need('bootsQ'), {'On Hand': 10, 'Reserved': zero, 'Free To Use': 10});
}, {limit: 420});

await T.step(5, async c => {
  for (const k of ['A', 'B', 'C']) {
    if (!S['lot' + k]) { const r = await ems.create(LOT, {'Lot/Serial Number': N[k], 'Product': N.cream}, LOT); c.saved('lot ' + k, r); S['lot' + k] = r.rowId; }
    await counted(c, `lot${k}Q`, N.cream, 5, N[k]);
  }
  await c.until(LOT, S.lotC, {'Expiration Date': /\d{4}/, 'Alert Date': /\d{4}/}, 60);                                                     // what the product gives a new lot has come: now the typed dates stay
  for (const [k, exp, alert] of [['A', D.expA, D.alertA], ['B', D.expB, ''], ['C', D.expC, D.alertC]]) {
    const id = S['lot' + k]; if (!at(exp).test((await api.get(LOT, id, ['Expiration Date']))['Expiration Date'])) c.saved(`expiration date of ${k}`, await ems.edit(LOT, id, {'Expiration Date': exp}));
    const own = new Date(Date.parse(exp.replace(' ', 'T') + 'Z') - 10 * 864e5).toISOString().slice(0, 16).replace('T', ' '), had = (await api.get(LOT, id, ['Alert Date']))['Alert Date'];
    if (!alert) await c.until(LOT, id, {'Expiration Date': at(exp), 'Alert Date': at(own)}, 90);
    else if (!at(alert).test(had)) { await c.until(LOT, id, {'Alert Date': at(own)}, 90); await sleep(4000); c.saved(`alert date of ${k}`, await ems.edit(LOT, id, {'Alert Date': alert})); }
  }
  await sleep(20000);
  for (const [k, exp, alert] of [['A', D.expA, D.alertA], ['B', D.expB, D.alertB], ['C', D.expC, D.alertC]]) await c.rec(LOT, S['lot' + k], {'Expiration Date': at(exp), 'Alert Date': at(alert), 'On Hand Quantity': 5, 'Expiration Alert (Service)': 'off', 'Expiry Reminder Sent (Service)': 'off', 'Active': 'on', 'Owner': /Boon Hong Chai/});
  for (const k of ['A', 'B', 'C']) { c.eq(`${k} in Expired Lots`, await found(LOT, 'Expired Lots', N[k]), 0); c.eq(`${k} in Expired`, await found(LOT, 'Expired', N[k]), 0); }
}, {limit: 480});

// ═══ part 2
// Morning half: steps 6 to 9, on the day after the evening half, after 09:00. All it needs stands in S (names, days, ids).
// Run it, with the same tag:  sed '1,/═══ part 2$/d' tests/extra/E2E-NEW-06.js | ./t extra2b E2E-NEW-06 --part 2 -s 230
const N = S.names, D = S.days, ST = 'WH/Stock', TR = 'Transfers', LOT = 'Lots & Serial Numbers', PO = 'Purchase Orders', RULE = 'Reordering Rules', night = `${D.morning} 00:00`;
const num = x => Number(String(x ?? 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
const press = async (c, name, opts) => { for (let i = 0; ; i++) { try { const p = await ems.press(name, opts); c.saved(name, p); return p; } catch (e) { if (i >= 2 || !/No button/.test(String(e))) throw e; await sleep(1500); } } };
const status = async id => (await api.get(TR, id, ['Status'])).Status;
const given = async id => (await api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity'])).reduce((a, x) => a + num(x.Quantity), 0);                 // how much a transfer has reserved
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length; };
// the run history (read only): the runs of a job since midnight, and what a workflow told about one record
const sh = (file, ...args) => process.getBuiltinModule('child_process').execFileSync('python3', [`${L.ROOT}/${file}`, ...args], {maxBuffer: 2e7}).toString().split('\n').filter(l => /^\d{4}-\d\d-\d\d \d\d:/.test(l));
const once = (c, what, wf, hour) => { const r = sh('hist.py', '--since', night, '--wf', wf, '--status', 'all'); c.eq(`${what}: runs since midnight`, r.length, 1); c.ok(`${what}: at ${hour} and done`, (r[0] || '').startsWith(`${D.morning} ${hour}`) && / \| done \| /.test(r[0] || ''), r.map(l => l.slice(0, 26)).join(' ; ')); };
if (!T.upto && T.day(0) < D.morning) throw new Error(`this half is for ${D.morning}, after 09:00`);

await T.step(6, async c => {
  const po = await api.find(PO, '', ['Order Reference', 'Status'], {where: {'Vendor': T.need('vendor')}}); c.eq('orders of the vendor', po.length, 1); if (po[0]) { S.po = po[0]._rowid; S.poNo = po[0]['Order Reference']; }
  c.ok('made by the run of 05:30', (po[0]?._created || '').startsWith(`${D.morning} 05:3`), po[0]?._created);
  await c.rec(PO, T.need('po'), {'Status': /^RFQ$|Request/, 'Vendor': N.vendor, 'Deliver To': 'Shah Alam: Receipts', 'Untaxed Amount': 36}); await c.lines(PO, S.po, 'Order Lines', [{'Product': N.gloves, 'Quantity': 18, 'Unit': 'Units', 'Unit Price': 2, 'Subtotal': 36}], {secs: 20});
  const g = await c.rec(RULE, T.need('rule'), {'On Hand': 2, 'To Order': zero, 'Suggested To Order': zero, 'Last Purchase Order': x => !!x && String(x).includes(S.poNo)}); c.saw(`${S.poNo}; the rule says: ${(await api.get(RULE, S.rule, ['Replenishment Result']))['Replenishment Result']}, Forecast ${(await api.get(RULE, S.rule, ['Forecast'])).Forecast}`);
  await ems.open(RULE, S.rule); await c.form({'To Order': zero, 'Last Purchase Order': x => String(x).includes(S.poNo)}); await ems.open(PO, S.po, 'Requests for Quotation'); await c.form({'Status': /RFQ|Request/, 'Untaxed Amount': 36});
}, {limit: 240});

await T.step(7, async c => {
  for (const [k, st, q] of [['first', 'Ready', 4], ['second', 'Ready', 2], ['third', 'Waiting', 0]]) { await c.rec(TR, T.need(k), {'Status': st}); c.eq(`reserved on the ${k} one`, await given(S[k]), q); await ems.open(TR, S[k]); await c.form({'Status': st}); }
  await c.rec('Stock', T.need('bootsQ'), {'On Hand': 10, 'Reserved': 6, 'Free To Use': 4});
}, {limit: 240});

await T.step(8, async c => {
  const V = ['Expiration Alerts', 'Expired Lots', 'Expired'], seen = {}; for (const k of ['A', 'B', 'C']) { seen[k] = []; for (const v of V) if (await found(LOT, v, N[k])) seen[k].push(v); }
  c.eq('A stands in', seen.A.join(', '), 'Expiration Alerts'); c.ok('B stands in Expired', seen.B.includes('Expired'), seen.B.join(', ')); c.eq('C stands in', seen.C.join(', '), '');
  c.saw(`the flow expected B in the view Expired Lots too, on the morning it expired. That view lists what expired before today, by whole days (Expiration Date earlier than today), as Odoo's filter Expired Lots does (addons/product_expiry/views/stock_quant_views.xml: expiration_date < today). B expired today at 02:00, so it comes into it tomorrow; what the job of 06:15 does is the tick behind the view Expired`);
  if (T.day(0) === D.morning) c.ok('B is not in Expired Lots on the day it expired', !seen.B.includes('Expired Lots'), seen.B.join(', ')); else c.ok('B is in Expired Lots from the next day', seen.B.includes('Expired Lots'), seen.B.join(', '));
  await c.rec(LOT, T.need('lotA'), {'Expiry Reminder Sent (Service)': 'on', 'Expiration Alert (Service)': 'off', 'Alert Date': new RegExp('^' + D.alertA)}); await c.rec(LOT, T.need('lotB'), {'Expiration Alert (Service)': 'on'}); await c.rec(LOT, T.need('lotC'), {'Expiry Reminder Sent (Service)': 'off', 'Expiration Alert (Service)': 'off'});
  const told = k => sh('said.py', '--wf', '6afc4cbd714186313dd54d79', '--since', night, '--title', N[k], '--steps'); const a = told('A'); c.eq('runs about A since midnight', a.length, 1); c.ok('its owner was told, at 06:15', a[0]?.startsWith(`${D.morning} 06:15`) && /done/.test(a[0]) && /Lot about to expire/.test(a[0]), (a[0] || '').slice(0, 260)); c.eq('runs about C since midnight', told('C').length, 0);
}, {limit: 300});

await T.step(9, async c => {
  once(c, 'daily replenishment run', '6afc01e0189060084722438b', '05:30'); once(c, 'daily reservation run', '6afbd2a418773a258146e446', '06:00'); once(c, 'lot expiry alerts', '6afc4c78714186313dd53d82', '06:15');
  const words = [...Object.values(N), S.poNo]; for (const k of ['big', 'first', 'second', 'third']) words.push((await api.get(TR, S[k], ['Reference'])).Reference);
  const bad = [...sh('hist.py', '--since', night, '--module', 'wms'), ...sh('hist.py', '--since', night, '--module', 'purchase')].filter(l => words.some(w => w && l.includes(w))); c.eq('failed or stopped runs about these records', bad.map(l => l.slice(0, 160)).join(' ; '), '');
  for (const [ws, k] of [[RULE, 'rule'], ['Operation Types', 'slow']]) if ((await api.get(ws, T.need(k), ['Active'])).Active === 'on') { await ems.open(ws, S[k]); await press(c, 'Archive'); await c.until(ws, S[k], {'Active': 'off'}, 60); }
  for (const k of ['first', 'second', 'third']) if ((await status(T.need(k))) !== 'Cancelled') { await sleep(5500); await ems.open(TR, S[k]); await press(c, 'Cancel Transfer'); await c.until(TR, S[k], {'Status': 'Cancelled'}, 90); }
  if (!/Cancel/.test((await api.get(PO, T.need('po'), ['Status'])).Status)) { await ems.open(PO, S.po, 'Requests for Quotation'); await press(c, 'Cancel'); await c.until(PO, S.po, {'Status': 'Cancelled'}, 90); }
  await c.until('Stock', S.bootsQ, {'On Hand': 10, 'Reserved': zero, 'Free To Use': 10}, 120); await sleep(10000); const po = await api.find(PO, '', ['Status'], {where: {'Vendor': S.vendor}}); c.eq('orders of the vendor', po.map(x => x.Status).join(', '), 'Cancelled');
  c.eq('the rule in the list', await found(RULE, 'Reordering Rules', N.gloves), 0); c.eq('the operation type in the list', await found('Operation Types', 'Operation Types', N.slow), 0);
}, {limit: 560});
