// ═══ part 1
S.names = S.names || {sj: T.name('closing sales'), pj: T.name('closing purchases'), buyer: T.name('Closing Buyer'), vendor: T.name('Closing Vendor')}; const N = S.names, INV = 'Invoices', AR = 'Accounting Reports';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), r2 = x => Math.round(x * 100) / 100;
const fresh = async (ws, view) => { for (let i = 0; ; i++) try { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return; } catch (e) { if (i >= 2) throw e; await sleep(2500); } };
const inv = async (c, key, journal, date, line, total, type = 'Customer Invoice') => {
  const sale = /Customer/.test(type), view = sale ? 'Invoices' : 'Bills';
  if (!S[key]) { await fresh(INV, view); await ems.fill({'Type': type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': sale ? N.buyer : N.vendor, 'Invoice Date': date, 'Journal': journal}); await ems.addRow('Lines', line); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
  await c.until(INV, T.need(key), {'Total': total}, 90);
  if ((await api.get(INV, S[key], ['Status'])).Status === 'Draft') { await ems.open(INV, S[key], view); const p = await ems.press('Confirm'); c.ok(key + ': Confirm without error', !(p.errors || []).length, p.errors); }
  await c.until(INV, S[key], {'Status': 'Posted', 'Total': total, 'Accounting Date': date, 'Number': /\/\d{5}$/}, 90);
};
const report = async (c, key, view, v) => { if (!S[key]) { await sleep(3000); const r = await ems.create(AR, {'Report': view, ...v}, view); c.saved(`${view} ${key}`, r); S[key] = r.rowId; } await c.until(AR, T.need(key), {'Status': 'Ready'}, 150); await sleep(2000); };
const sheet = async (id, cols = ['Balance']) => (await api.related(AR, id, 'Lines', ['Name', ...cols], 1000)).map(x => [String(x.Name || '').trim(), ...cols.map(k => num(x[k]))]);
const boxes = async id => (await api.related(AR, id, 'Return Lines', ['Name', 'Taxable Sales', 'Tax Payable'], 500)).map(x => [String(x.Name).trim(), num(x['Taxable Sales']), num(x['Tax Payable'])]);
const ten = l => l.filter(x => /(^|\D)10 ?%/.test(x[0]));
await T.step(1, async c => {
  for (const [k, type, acc] of [['sj', 'Sales', '510000 Trade Income'], ['pj', 'Purchase', '610200 Trade Costs']]) if (!S[k]) { await fresh('Journals', 'Journals'); await ems.fill({'Journal Name': N[k], 'Type': type, 'Sequence Prefix': T.code('pfx_' + k)}); await ems.fill({'Default Account': acc}); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; }
  for (const k of ['buyer', 'vendor']) if (!S[k]) { const r = await ems.create('Contacts', {'Name': N[k], 'Country': 'Malaysia'}, 'Contacts'); c.saved(k, r); S[k] = r.rowId; }
  for (const k of ['sj', 'pj']) await c.until('Journals', S[k], {'Journal Name': N[k], 'Active': 'on'}, 90);
  await report(c, 'sst0', 'SST-02', {'Date From': '2027-01-01', 'Date To': '2027-01-31'}); S.b0 = S.b0 || await boxes(S.sst0); log('10% before', JSON.stringify(ten(S.b0))); c.ok('the report has 10% lines', ten(S.b0).length > 0, S.b0.length);
}, {limit: 420});
await T.step(2, async c => {
  await inv(c, 'i1', N.sj, '2026-12-31', {'Label': 'Old year', 'Quantity': 1, 'Unit Price': 1000, 'Taxes': '10% G'}, 1100); await inv(c, 'i2', N.sj, '2027-01-01', {'Label': 'New year', 'Quantity': 1, 'Unit Price': 500, 'Taxes': '10% G'}, 550);
  await inv(c, 'b1', N.pj, '2026-12-31', {'Label': 'Telephone', 'Account': '630500 Telephone and Internet Charges', 'Quantity': 1, 'Unit Price': 400}, 400, 'Vendor Bill');
  const l = await api.related(INV, S.b1, 'Items', ['Account', 'Debit', 'Credit']); c.ok('the bill is booked on 630500', l.some(x => /^630500/.test(x.Account) && num(x.Debit) === 400), JSON.stringify(l.map(x => [x.Account, x.Debit, x.Credit])));
}, {limit: 420});
await T.step(3, async c => {
  await report(c, 'pl26', 'Profit and Loss', {'Date From': '2026-01-01', 'Date To': '2026-12-31', 'Journals': [N.sj, N.pj]}); const l = await sheet(S.pl26); log('PL26', JSON.stringify(l.filter(x => x[1])));
  const g = n => l.find(x => x[0] === n)?.[1]; c.eq('Net Profit 2026', g('Net Profit'), 600); c.eq('510000', l.find(x => /^510000/.test(x[0]))?.[1], 1000); c.eq('630500', l.find(x => /^630500/.test(x[0]))?.[1], 400);
}, {limit: 300});
await T.step(4, async c => {
  await report(c, 'pl27', 'Profit and Loss', {'Date From': '2027-01-01', 'Date To': '2027-01-31', 'Journals': [N.sj, N.pj]}); const l = await sheet(S.pl27); log('PL27', JSON.stringify(l.filter(x => x[1])));
  c.eq('Net Profit January', l.find(x => x[0] === 'Net Profit')?.[1], 500); c.eq('510000', l.find(x => /^510000/.test(x[0]))?.[1], 500); c.eq('630500 (costs)', l.find(x => /^630500/.test(x[0]))?.[1] || 0, 0);
}, {limit: 300});
await T.step(5, async c => {
  await report(c, 'bs26', 'Balance Sheet', {'Date To': '2026-12-31', 'Journals': [N.sj, N.pj]}); const l = await sheet(S.bs26); log('BS26', JSON.stringify(l.filter(x => x[1])));
  await report(c, 'bs27', 'Balance Sheet', {'Date To': '2027-01-01', 'Journals': [N.sj, N.pj]}); const m = await sheet(S.bs27); log('BS27', JSON.stringify(m.filter(x => x[1])));
}, {limit: 420});

// ═══ part 2
S.names = S.names || {}; const N = S.names, AR = 'Accounting Reports';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), r2 = x => Math.round(x * 100) / 100;
const report = async (c, key, view, v) => { if (!S[key]) { await sleep(3000); const r = await ems.create(AR, {'Report': view, ...v}, view); c.saved(`${view} ${key}`, r); S[key] = r.rowId; } await c.until(AR, T.need(key), {'Status': 'Ready'}, 150); await sleep(2000); };
const sheet = async (id, cols = ['Balance'], table = 'Lines') => (await api.related(AR, id, table, ['Name', ...cols], 1000)).map(x => [String(x.Name || '').trim(), ...cols.map(k => num(x[k]))]);
const boxes = async id => (await api.related(AR, id, 'Return Lines', ['Name', 'Taxable Sales', 'Tax Payable'], 500)).map(x => [String(x.Name).trim(), num(x['Taxable Sales']), num(x['Tax Payable'])]);
const tenB = l => l.filter(x => /Taxable Goods at 10% Rate/.test(x[0]))[0] || [];
const bs = async (c, key, want) => { const l = await sheet(T.need(key)), g = n => l.find(x => x[0] === n)?.[1] || 0; for (const [n, v] of want) c.eq(n, g(n), v); c.eq('assets equal liabilities plus equity', g('ASSETS'), g('LIABILITIES + EQUITY')); };
await T.step(5, async c => { await bs(c, 'bs26', [['Receivables', 1100], ['Payables', 400], ['470200 SST Control Account', 100], ['Current Year Earnings', 600], ['LIABILITIES + EQUITY', 1100]]); }, {limit: 200, again: true});
await T.step(6, async c => { await bs(c, 'bs27', [['Receivables', 1650], ['Payables', 400], ['470200 SST Control Account', 150], ['Previous Years Unallocated Earnings', 600], ['Current Year Earnings', 500], ['LIABILITIES + EQUITY', 1650]]); }, {limit: 200});
await T.step(7, async c => {
  await report(c, 'tb', 'Trial Balance', {'Date From': '2027-01-01', 'Date To': '2027-01-31', 'Journals': [N.sj, N.pj]}); const l = await sheet(S.tb, ['Initial Balance', 'Debit', 'Credit', 'End Balance'], 'Balances'); c.ok('the trial balance has its accounts', l.length >= 5, l.length); log('TB', JSON.stringify(l));
  const g = re => l.find(x => re.test(x[0]));
  c.eq('510000 starts at 0', g(/^510000/)?.[1] || 0, 0); c.eq('630500 starts at 0 (or is not listed)', g(/^630500/)?.[1] || 0, 0); c.eq('999999 initial balance (a profit of 600)', Math.abs(g(/^999999/)?.[1] || 0), 600);
  const t = await api.get(AR, S.tb, ['Total Initial Balance', 'Total Debit', 'Total Credit', 'Total End Balance']); c.eq('total debit equals total credit', num(t['Total Debit']), num(t['Total Credit'])); c.eq('total end balance', num(t['Total End Balance']), 0);
}, {limit: 300});
await T.step(8, async c => {
  await report(c, 'sst1', 'SST-02', {'Date From': '2027-01-01', 'Date To': '2027-01-31'}); const a = tenB(S.b0), b = tenB(await boxes(S.sst1)); c.saw(`10% goods January before ${a[1]}/${a[2]}, after ${b[1]}/${b[2]}`);
  const d = r2(b[1] - a[1]), e = r2(b[2] - a[2]); c.ok('January: the invoice of 1 January is in, the 1,000 of 31 December is not', d >= 500 && d < 1500 && e >= 50 && e < 150, `went up by ${d} base and ${e} tax`); c.eq('January up by (exactly, unless another test books 10% G meanwhile)', `${d}/${e}`, v => v === '500/50' || d !== 500);
  await report(c, 'sstD', 'SST-02', {'Date From': '2026-12-31', 'Date To': '2026-12-31'}); const x = tenB(await boxes(S.sstD)); c.saw(`10% goods on 31 December: ${x[1]}/${x[2]}`);
  // others may book 10% G on the day too: the journal items with this tax show which invoices are in
  const w = await api.related(AR, S.sstD, 'Return Lines', ['Name', 'Taxable Sales', 'Tax Payable'], 500); c.ok('31 December: at least 1,000 and 100', x[1] >= 1000 && x[2] >= 100, `${x[1]}/${x[2]}`);
  for (const k of ['sj', 'pj']) { if ((await api.get('Journals', S[k], ['Active'])).Active === 'on') { await sleep(6000); await ems.open('Journals', S[k], 'Journals'); const p = await ems.press('Archive'); c.ok(k + ': Archive without error', !(p.errors || []).length, p.errors); } await c.until('Journals', S[k], {'Active': 'off'}, 60); }
  await ems.list('Journals', 'Journals'); const r = await ems.listRows('closing'); const left = (Array.isArray(r) ? r : []).filter(y => [N.sj, N.pj].some(n => Object.values(y).includes(n))); c.eq('own journals still in the list Journals', left.length, 0);
}, {limit: 420});
