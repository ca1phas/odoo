// ═══ part 1
const B = T.from('E2E-SALES-01'), N = B.names, P = T.from('E2E-SALES-05'); const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const names = async () => (await ems.buttons()).map(x => x.name); const press = async (c, ws, id, name, opt) => { await ems.open(ws, id); const p = await ems.press(name, opt); c.saved(name, p); return p; };
const screen = async () => (await page.locator('.hap-modal:visible, .workSheetRecordInfo:visible, .workSheetNewRecord:visible').last().innerText()).replace(/\s+/g, ' ');
const quote = async (c, k, lines, ref) => { if (!S[k]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': ref || T.name(k)}); for (const [p, q] of lines) await ems.addRow('Order Lines', {'Product': p, 'Quantity': q}); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; } };
const po = T.name('PO-2002');
await T.step(1, async c => {
  await ems.open('Contacts', B.buyer); c.saved('message on buyer', await ems.edit('Contacts', B.buyer, {'Message for Sales Order': 'Ask for a PO number'}, 'Contacts'));
  c.saved('warning on chair', await ems.edit('Products', B.chair, {'Sales Order Line Warning': 'Order 3 weeks ahead'}, 'Products'));
  if (!S.w1) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('warn')}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 1}); await sleep(8000); const t = await screen(); await ems.shot('15-warn');
    c.has('Sales Warning on the new form', t, 'Ask for a PO number'); c.saw('the product warning is a list of related records: it shows once the quotation is saved, not on the new form'); const r = await ems.submit(); c.saved('quotation can be saved', r); S.w1 = r.rowId; }
  await sleep(8000); await ems.open('Orders', S.w1); const t = await screen(); c.has('Sales Warning on the saved quotation', t, 'Ask for a PO number'); c.has('product warning on the saved quotation', t, 'Order 3 weeks ahead');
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
