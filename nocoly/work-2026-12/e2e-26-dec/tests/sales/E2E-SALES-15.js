// ═══ part 1
const B = T.from('E2E-SALES-01'), N = B.names, P = T.from('E2E-SALES-05'); const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const names = async () => (await ems.buttons()).map(x => x.name); const press = async (c, ws, id, name, opt) => { await ems.open(ws, id); const p = await ems.press(name, opt); c.saved(name, p); return p; };
const screen = async () => (await page.locator('.hap-modal:visible, .workSheetRecordInfo:visible, .workSheetNewRecord:visible').last().innerText()).replace(/\s+/g, ' ');
const quote = async (c, k, lines, ref) => { if (!S[k]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': ref || T.name(k)}); for (const [p, q] of lines) await ems.addRow('Order Lines', {'Product': p, 'Quantity': q}); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; } };
const po = T.name('PO-2002');
await T.step(1, async c => {
  if ((await api.get('Contacts', B.buyer, ['Message for Sales Order']))['Message for Sales Order'] !== 'Ask for a PO number') c.saved('message on buyer', await ems.edit('Contacts', B.buyer, {'Message for Sales Order': 'Ask for a PO number'}, 'Contacts'));
  if ((await api.get('Products', B.chair, ['Sales Order Line Warning']))['Sales Order Line Warning'] !== 'Order 3 weeks ahead') c.saved('warning on chair', await ems.edit('Products', B.chair, {'Sales Order Line Warning': 'Order 3 weeks ahead'}, 'Products'));
  if (!S.w1) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('warn')}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 1}); await sleep(8000); const t = await screen(); await ems.shot('15-warn');
    c.has('Sales Warning on the new form', t, 'Ask for a PO number'); c.saw('the product warning is a list of related records: it shows once the quotation is saved, not on the new form'); const r = await ems.submit(); c.saved('quotation can be saved', r); S.w1 = r.rowId; }
  await sleep(8000); await ems.open('Orders', S.w1); let t = ''; for (const t0 = Date.now(); Date.now() - t0 < 30000 && !/Order 3 weeks ahead/.test(t); await sleep(2000)) t = await screen(); c.has('Sales Warning on the saved quotation', t, 'Ask for a PO number'); c.has('product warning on the saved quotation', t, 'Order 3 weeks ahead');
}, {limit: 240});
await T.step(2, async c => {
  c.saved('message off', await ems.edit('Contacts', B.buyer, {'Message for Sales Order': ''}, 'Contacts')); c.saved('warning off', await ems.edit('Products', B.chair, {'Sales Order Line Warning': ''}, 'Products'));
  await quote(c, 'w2', [[N.chair, 1]]); await sleep(10000); await ems.open('Orders', S.w2); const t = await screen(); c.ok('no warnings', !/Ask for a PO number|Order 3 weeks ahead/.test(t), t.slice(0, 200));
}, {limit: 240});
await T.step(3, async c => {
  await quote(c, 'd1', [[N.desk, 1]], po); await quote(c, 'd2', [[N.desk, 1]], po); await sleep(40000);
  const n = {}; for (const k of ['d1', 'd2']) n[k] = (await api.get('Orders', S[k], ['Number'])).Number;
  for (const [k, other] of [['d1', 'd2'], ['d2', 'd1']]) { await ems.open('Orders', S[k]); const t = await screen(); const at = t.search(/duplicate/i); c.ok(`${k} says it might be a duplicate and names ${n[other]}`, at >= 0 && t.includes(n[other]), at < 0 ? 'no notice' : t.slice(Math.max(0, at - 80), at + 120)); }
  await ems.shot('15-dup');
  if ((await api.get('Orders', S.d1, ['Status'])).Status !== 'Cancelled') await press(c, 'Orders', S.d1, 'Cancel'); await c.until('Orders', S.d1, {'Status': 'Cancelled'}, 60); await sleep(30000);
  await ems.open('Orders', S.d2); const t = await screen(); c.ok('notice gone on the second', !/duplicate/i.test(t) || !t.includes(n.d1), t.slice(Math.max(0, t.search(/duplicate/i)), t.search(/duplicate/i) + 150));
}, {limit: 300});
await T.step(4, async c => {
  await ems.open('Orders', S.d2); c.saved('customer changed', await ems.edit('Orders', S.d2, {'Customer': N.dealer}));
  await c.until('Orders', S.d2, {'Invoice Address': new RegExp(N.dealer + '$'), 'Delivery Address': new RegExp(N.dealer + '$'), 'Pricelist': P.names.dealerPrices, 'Payment Terms': '', 'Total': 495}, 90);
  await c.lines('Orders', S.d2, 'Order Lines', [{'Product': N.desk, 'Unit Price': 450}], {secs: 30});
}, {limit: 240});
await T.step(5, async c => {
  await ems.open('Orders', S.d2); c.saved('expiration yesterday', await ems.edit('Orders', S.d2, {'Expiration': T.day(-1)})); await sleep(5000);
  const no = (await api.get('Orders', S.d2, ['Number'])).Number; await ems.list('Orders', 'Expired Quotations'); const r = await ems.listRows(N.dealer); c.ok('listed in Expired Quotations', Array.isArray(r) && r.some(x => Object.values(x).includes(no)), JSON.stringify(r).slice(0, 150));
  await ems.open('Orders', S.d2); const b = await names(); c.ok('no Share for Signature', !b.includes('Share for Signature'), b.join(', ')); c.ok('Confirm still offered', b.includes('Confirm'), b.join(', '));
}, {limit: 240});
await T.step(6, async c => {
  const n = async k => (await api.get('Orders', S[k], ['Number'])).Number; const look = async word => { await ems.list('Orders', 'My Quotations'); await sleep(2000); const r = await ems.listRows(word); return Array.isArray(r) ? r : []; };
  const d = await look(N.dealer); c.ok('this quotation is there', JSON.stringify(d).includes(await n('d2')), JSON.stringify(d).slice(0, 120));
  const rows = await look(N.buyer), all = JSON.stringify(rows); c.ok('the cancelled one is not', !all.includes(await n('d1')), await n('d1'));
  c.ok('no confirmed or cancelled orders', !rows.some(x => Object.values(x).some(v => v === 'Sales Order' || v === 'Cancelled')), `${rows.length} rows`); c.ok('the open ones of the buyer are there', all.includes(await n('w2')), `${rows.length} rows`);
}, {limit: 240, again: true});

// ═══ part 2
const B = T.from('E2E-SALES-01'), N = B.names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0; const me = 'Boon Hong Chai (Travis)';
const names = async () => (await ems.buttons()).map(x => x.name);
const acts = async () => { const o = []; for (const x of await api.related('Orders', S.d2, 'Activities', ['Summary'])) o.push({id: x._rowid, ...(await api.get('Activities', x._rowid, ['Summary', 'Status', 'Due Date', 'Activity Types', 'Assigned To']))}); return o; };
const waitActs = async n => { let o = []; for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(3000)) { o = await acts(); if (o.length >= n) break; } return o; };
const mine = async word => { await ems.list('Activities', 'My Activities'); await sleep(2000); const r = await ems.listRows(word); return Array.isArray(r) ? r.filter(x => Object.values(x).includes(word)) : []; };
const ask = T.name('ask for an answer');
await T.step(7, async c => {
  if (!S.call) { await ems.open('Orders', S.d2); await ems.press('Schedule Activity', {confirm: false}); await page.locator('.workSheetNewRecord .customFormItem, .fillRecordControls .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(600, 7000); const keep = ems.cur; ems.cur = L.wsMeta('Activities');
    await ems.fill({'Activity Types': 'Call', 'Summary': ask, 'Due Date': T.day(1) + ' 10:00'}); if (!String(await ems.value('Assigned To')).includes(me)) await ems.fill({'Assigned To': me}); const r = await ems.submit(); c.saved('activity', r); ems.cur = keep; S.call = r.rowId || (await waitActs(1))[0]?.id; }
  await sleep(120000); const no = (await api.get('Orders', S.d2, ['Number'])).Number;
  await c.rec('Activities', T.need('call'), {'Summary': ask, 'Activity Types': 'Call', 'Assigned To': me, 'Status': 'Scheduled', 'Due Date': new RegExp('^' + T.day(1) + ' 10:00')});
  c.ok('stands on the quotation', (await acts()).some(a => a.id === S.call), no);
  c.eq('rows in My Activities', (await mine(ask)).length, 1);
  await ems.open('Activities', S.call); c.saved('Mark Done', await ems.press('Mark Done')); await c.until('Activities', S.call, {'Status': 'Done'}, 90);
  c.eq('gone from My Activities', (await mine(ask)).length, 0); c.eq('reads Done on the quotation', (await acts()).find(a => a.id === S.call)?.Status, 'Done');
}, {limit: 420});
await T.step(8, async c => {
  const plan = T.name('Follow-up'), call = T.name('plan call'), todo = T.name('plan todo');
  if (!S.plan) { await ems.startNew('Activity Plans', 'Activity Plans'); await ems.fill({'Plan Name': plan, 'Model': 'Order'});
    for (const [s, t, d] of [[call, 'Call', 2], [todo, 'To-Do', 7]]) await ems.addRow('Activities To Create', {'Summary': s, 'Activity Type': t, 'Interval': d, 'Unit': 'Days', 'Trigger': 'After Plan Date', 'Assignment': 'Default User', 'Assigned To': me});
    const r = await ems.submit(); c.saved('plan', r); S.plan = r.rowId; }
  if (!S.launched) { await ems.open('Orders', S.d2); await ems.press('Launch Plan', {confirm: false}); await page.locator('.workSheetNewRecord .customFormItem, .fillRecordControls .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(600, 7000); const keep = ems.cur; ems.cur = L.wsMeta('Activity Plan Launches');
    await ems.fill({'Activity Plan': plan, 'Plan Date': T.day(0)}); const r = await ems.submit(); c.saved('launch', r); ems.cur = keep; S.launched = 1; }
  await waitActs(3); await sleep(8000); const a = await acts();
  for (const [s, t, d] of [[call, 'Call', 2], [todo, 'To-Do', 7]]) { const x = a.filter(y => y.Summary === s); c.ok(`${t} due today + ${d}`, x.length === 1 && String(x[0]['Due Date']).startsWith(T.day(d)) && x[0]['Activity Types'] === t && String(x[0]['Assigned To']).includes(me), JSON.stringify(x.map(y => [y['Due Date'], y['Activity Types']]))); }
  await ems.open('Activity Plans', T.need('plan')); c.saved('Archive', await ems.press('Archive')); await c.until('Activity Plans', S.plan, {'Active': /off|0/}, 60);
  await ems.list('Activity Plans', 'Archived'); await sleep(2000); const r = await ems.listRows(plan); c.ok('plan in the view Archived', JSON.stringify(r).includes(plan), JSON.stringify(r).slice(0, 100));
}, {limit: 420});
await T.step(9, async c => {
  const no = (await api.get('Orders', S.d2, ['Number'])).Number; await ems.open('Orders', S.d2); const p = await ems.press('Send', {confirm: false}); await sleep(4000);
  const w = page.locator('.hap-modal:visible, .mdModal:visible').last(); const text = (await w.innerText()).replace(/\s+/g, ' ') + ' ' + (await w.locator('input, textarea, [contenteditable=true]').evaluateAll(es => es.map(e => e.value || e.innerText).join(' '))).replace(/\s+/g, ' ');
  await ems.shot('15-send'); c.has('customer', text, N.dealer); c.has('number', text, no); c.has('total', text, '495.00'); c.saw('window: ' + text.slice(0, 500));
  const copy = await ems.value('Copy To', {ws: 'Orders'}).catch(() => null); c.saw('Copy To read as: ' + JSON.stringify(copy));
  await w.locator('.icon-close').first().click().catch(() => {}); await sleep(1500); c.eq('window closed', await page.locator('.hap-modal:visible:has(.customFormItem)').count() <= 1, true);
  await c.until('Orders', S.d2, {'Status': 'Quotation'}, 15);
}, {limit: 240});
await T.step(10, async c => {
  if (!S.pre) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('prepay')}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); await ems.addRow('Order Lines', {'Product': N.assembly, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S.pre = r.rowId; }
  await c.until('Orders', S.pre, {'Total': 636.4}, 60); await sleep(6000);
  await ems.open('Orders', S.pre); const bad = await ems.edit('Orders', S.pre, {'Prepayment Percentage': 130}); c.refused('130', bad, /Prepayment percentage must be a valid percentage/i); await ems.discard().catch(() => {});
  await ems.open('Orders', S.pre); c.saved('30', await ems.edit('Orders', S.pre, {'Prepayment Percentage': 30})); await c.until('Orders', S.pre, {'Prepayment Amount': 190.92}, 60);
  await sleep(5000); await ems.open('Orders', S.pre); c.saved('318.20', await ems.edit('Orders', S.pre, {'Prepayment Amount': 318.2})); await c.until('Orders', S.pre, {'Prepayment Percentage': 50}, 60);
  await sleep(5000); await ems.open('Orders', S.pre); let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 30000 && i < 0; await sleep(1000)) i = (await ems.rows('Order Lines')).findIndex(r => r.Product === N.assembly); await ems.deleteRow('Order Lines', i + 1); c.saved('assembly line deleted', await ems.save());
  await c.until('Orders', S.pre, {'Total': 550, 'Prepayment Amount': 275}, 90);
}, {limit: 300});
