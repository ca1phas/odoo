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

// ═══ part 2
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
const pfx = k => T.code('pfx_' + k), R = async (c, id, f) => (await api.get(INV, id, f));
await T.step(5, async c => {
  T.need('pj'); await inv(c, 'b1', N.pj, '2026-12-31', 300, null, 300, 'Vendor Bill'); await inv(c, 'b2', N.pj, '2027-01-01', 400, null, 400, 'Vendor Bill'); await inv(c, 'b3', N.pj, '2026-12-30', 100, null, 100, 'Vendor Bill');
  c.eq('number of 300', S.b1No, `${pfx('pj')}/2026/00001`); c.eq('number of 400', S.b2No, `${pfx('pj')}/2027/00001`); c.eq('number of 100', S.b3No, `${pfx('pj')}/2026/00002`);
}, {limit: 420});
await T.step(6, async c => {
  for (const [k, date, amt, no] of [['i1', '2026-12-31', 1080, `P${pfx('bj')}/2026/00001`], ['i2', '2027-01-02', 540, `P${pfx('bj')}/2027/00001`]]) {
    if ((await api.get(INV, T.need(k), ['Payment Status']))['Payment Status'] !== 'Paid') { await ems.open(INV, S[k], 'Invoices'); const p = await ems.press('Pay', {fill: {'Payment Method': `Manual Payment (${N.bj})`, 'Payment Date': date}}); c.ok(k + ': Pay without error', !(p.errors || []).length, p.errors); }
    await c.until(INV, S[k], {'Payment Status': 'Paid', 'Amount Due': 0}, 120);
    let pays = []; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2000)) { pays = await api.related(INV, S[k], 'Payments', ['Number', 'Amount', 'Date']); if (pays.length && /\d{5}$/.test(pays[0].Number)) break; }
    c.eq(k + ': one payment', pays.length, 1); S[k + 'pay'] = pays[0]?._rowid; await c.until('Payments', S[k + 'pay'], {'Amount': amt, 'Date': date, 'Number': no}, 60);
  }
}, {limit: 420});
await T.step(7, async c => {
  T.need('i3');
  if (!S.cn) { await ems.open(INV, S.i3, 'Invoices'); const p = await ems.press('Credit Note', {fill: {'Reason displayed on Credit Note': 'Wrong order', 'Reversal date': '2027-01-02', 'Make a new draft to correct': 'off'}}); c.ok('Credit Note without error', !(p.errors || []).length, p.errors);
    for (const t0 = Date.now(); Date.now() - t0 < 90000 && !S.cn; await sleep(2000)) S.cn = (await api.related(INV, S.i3, 'Credit Notes', []))[0]?._rowid; }
  await c.until(INV, T.need('cn'), {'Type': 'Customer Credit Note', 'Total': 216}, 90);
  if ((await api.get(INV, S.cn, ['Status'])).Status === 'Draft') { await ems.open(INV, S.cn, 'Invoices'); const p = await ems.press('Confirm'); c.ok('Confirm credit note without error', !(p.errors || []).length, p.errors); }
  await c.until(INV, S.cn, {'Status': 'Posted', 'Number': /\/\d{5}$/, 'Accounting Date': '2027-01-02'}, 90); S.cnNo = (await api.get(INV, S.cn, ['Number'])).Number;
  c.eq('number of the credit note', S.cnNo, `R${pfx('sj')}/2027/00001`); await c.until(INV, S.i3, {'Number': `${pfx('sj')}/2026/00002`, 'Amount Due': 0}, 90);
  c.saw('invoice payment status: ' + (await api.get(INV, S.i3, ['Payment Status']))['Payment Status']);
}, {limit: 420});
await T.step(8, async c => {
  T.need('i4'); const g = await api.get(INV, S.i4, ['Status', 'Invoice Date']);
  if (g['Invoice Date'] !== '2027-01-02' && g.Status !== 'Cancelled') { if (g.Status !== 'Draft') { await ems.open(INV, S.i4, 'Invoices'); const p = await ems.press('Reset to Draft'); c.ok('Reset to Draft without error', !(p.errors || []).length, p.errors); await c.until(INV, S.i4, {'Status': 'Draft'}, 90); await sleep(7000); }
    const r = await ems.edit(INV, S.i4, {'Invoice Date': '2027-01-02'}, 'Invoices'); S.dueSaid = /due date cannot be before/i.test(JSON.stringify(r)) ? 'refused: the due date cannot be before the invoice date' : '';
    if (S.dueSaid) { await ems.discard(); c.saved('way round: Due Date moved too', await ems.edit(INV, S.i4, {'Invoice Date': '2027-01-02', 'Due Date': '2027-01-02'}, 'Invoices')); } await sleep(6000); }
  c.ok('the Invoice Date can be moved without touching the Due Date that the app filled in', !S.dueSaid, S.dueSaid || 'saved');
  if ((await api.get(INV, S.i4, ['Status'])).Status === 'Draft' && !S.i4b) { await ems.open(INV, S.i4, 'Invoices'); const p = await ems.press('Confirm'); c.ok('Confirm again without error', !(p.errors || []).length, p.errors); await sleep(10000); }
  const h = await api.get(INV, S.i4, ['Status', 'Number', 'Accounting Date', 'Why it was not confirmed']);
  c.ok('the same invoice is posted again with a number of 2027', h.Status === 'Posted' && h.Number === `${pfx('sj')}/2027/00002`, `${h.Status} ${h.Number} ${h['Why it was not confirmed'] || ''}`);
  if (h.Status !== 'Posted') { if (h.Status === 'Draft') { await ems.open(INV, S.i4, 'Invoices'); await ems.press('Cancel'); await c.until(INV, S.i4, {'Status': 'Cancelled'}, 90); await sleep(6000); }
    await inv(c, 'i4b', N.sj, '2027-01-02', 50, '8% S', 54); c.eq('way round: a new invoice instead takes the next number of 2027', S.i4bNo, `${pfx('sj')}/2027/00002`); }
}, {limit: 420});
await T.step(9, async c => {
  T.need('i4'); await inv(c, 'i5', N.sj, '2026-12-31', 10, '8% S', 10.8); c.ok('10.80 takes a free number of 2026', [`${pfx('sj')}/2026/00003`, `${pfx('sj')}/2026/00004`].includes(S.i5No), S.i5No); log('10.80 has', S.i5No);
  const all = (await api.find(INV, '', ['Number', 'Total', 'Type'], {where: {'Journal': S.sj}, pageSize: 50})), nums = all.map(x => x.Number);
  c.ok('no number twice', new Set(nums).size === nums.length, nums.join(' '));
  const st = await Promise.all(all.map(x => api.get(INV, x._rowid, ['Status']))); const of = y => all.filter((x, i) => st[i].Status === 'Posted' && x.Type === 'Customer Invoice' && x.Number.includes(`/${y}/`)).map(x => Number(String(x.Total).replace(/,/g, ''))).sort((p, q) => q - p).join();
  c.eq('invoices of 2026', of(2026), '1080,216,10.8'); c.eq('invoices of 2027', of(2027), '540,54');
  await ems.list(INV, 'Invoices'); const rows = await ems.listRows(pfx('sj')); c.ok('the list, searched by the prefix, shows the documents of the journal', Array.isArray(rows) && rows.length >= 6, Array.isArray(rows) ? rows.length : JSON.stringify(rows).slice(0, 100));
  for (const k of ['sj', 'pj', 'bj']) { if ((await api.get('Journals', S[k], ['Active'])).Active === 'on') { await ems.open('Journals', S[k], 'Journals'); const p = await ems.press('Archive'); c.ok(k + ': Archive without error', !(p.errors || []).length, p.errors); } await c.until('Journals', S[k], {'Active': 'off'}, 60); }
  await ems.list('Journals', 'Journals'); const r = await ems.listRows('new year'); const left = (Array.isArray(r) ? r : []).filter(x => [N.sj, N.pj, N.bj].some(n => Object.values(x).includes(n))); c.eq('own journals still in the list Journals', left.length, 0);
}, {limit: 420});
