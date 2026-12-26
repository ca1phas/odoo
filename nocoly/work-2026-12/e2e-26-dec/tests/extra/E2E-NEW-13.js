// ═══ part 1
// ═══ part 1
S.names = S.names || {sj: T.name('new year sales'), pj: T.name('new year purchases'), bj: T.name('new year bank'), buyer: T.name('Year Buyer'), vendor: T.name('Year Vendor')}; const N = S.names, INV = 'Invoices';
const fresh = async (ws, view) => { for (let i = 0; ; i++) try { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return; } catch (e) { if (i >= 2) throw e; await sleep(2500); } };
const inv = async (c, key, journal, date, price, tax, total, type = 'Customer Invoice') => {
  const sale = /Customer/.test(type), view = sale ? 'Invoices' : 'Bills';
  if (!S[key]) { await fresh(INV, view); await ems.fill({'Type': type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': sale ? N.buyer : N.vendor, 'Invoice Date': date, 'Journal': journal}); const l = {'Label': key, 'Quantity': 1, 'Unit Price': price}; if (tax) l['Taxes'] = tax; await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
  await c.until(INV, T.need(key), {'Total': total}, 90);
  if ((await api.get(INV, S[key], ['Status'])).Status === 'Draft') { await ems.open(INV, S[key], view); const p = await ems.press('Confirm'); c.ok(key + ': Confirm without error', !(p.errors || []).length, p.errors); }
  await c.until(INV, S[key], {'Status': 'Posted', 'Total': total, 'Accounting Date': date, 'Invoice Date': date, 'Number': /\/\d{5}$/}, 90);
  S[key + 'No'] = (await api.get(INV, S[key], ['Number'])).Number; log(key, S[key + 'No']);
};
await T.step(1, async c => {
  for (const [k, type, more] of [['sj', 'Sales', {'Default Account': '510000 Trade Income', 'Dedicated Credit Note Sequence': 'on'}], ['pj', 'Purchase', {'Default Account': '610200 Trade Costs'}], ['bj', 'Bank', {'Default Account': '210100 Cash At Bank', 'Suspense Account': '210400 Bank Suspense Account'}]]) {
    if (S[k]) continue; await fresh('Journals', 'Journals'); await ems.fill({'Journal Name': N[k], 'Type': type, 'Sequence Prefix': T.code('pfx_' + k)}); await ems.fill(more); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId;
  }
  for (const k of ['buyer', 'vendor']) if (!S[k]) { const r = await ems.create('Contacts', {'Name': N[k], 'Country': 'Malaysia'}, 'Contacts'); c.saved(k, r); S[k] = r.rowId; }
  for (const [k, type] of [['sj', 'Sales'], ['pj', 'Purchase'], ['bj', 'Bank']]) await c.until('Journals', S[k], {'Journal Name': N[k], 'Type': type, 'Sequence Prefix': T.code('pfx_' + k), 'Active': 'on'}, 90);
  await c.lines('Journals', S.bj, 'Payment Methods', [{'Name': 'Manual Payment', 'Payment Type': 'Inbound'}, {'Name': 'Manual Payment', 'Payment Type': 'Outbound'}], {secs: 90});
  for (const k of ['sj', 'pj', 'bj']) c.eq(`documents in ${k}`, (await api.find(INV, '', ['Number'], {where: {'Journal': S[k]}})).length, 0);
}, {limit: 420});
await T.step(2, async c => { T.need('sj'); await inv(c, 'i1', N.sj, '2026-12-31', 1000, '8% S', 1080); c.eq('number', S.i1No, `${T.code('pfx_sj')}/2026/00001`); }, {limit: 240});
await T.step(3, async c => { T.need('i1'); await inv(c, 'i2', N.sj, '2027-01-01', 500, '8% S', 540); c.eq('number', S.i2No, `${T.code('pfx_sj')}/2027/00001`); }, {limit: 240});
await T.step(4, async c => { T.need('i2'); await inv(c, 'i3', N.sj, '2026-12-31', 200, '8% S', 216); c.eq('number of 216', S.i3No, `${T.code('pfx_sj')}/2026/00002`); await inv(c, 'i4', N.sj, '2026-12-31', 50, '8% S', 54); c.eq('number of 54', S.i4No, `${T.code('pfx_sj')}/2026/00003`); S.i4first = S.i4first || S.i4No; }, {limit: 300});
