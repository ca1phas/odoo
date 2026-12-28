// ═══ part 1
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' ')); return p; };
const shows = async text => (await ems.page.locator('.recordInfoCon, .customFieldsContainer, body').first().innerText()).replace(/\s+/g, ' ').includes(text);
const typeBill = async date => {
  await Till.fresh(INV, 'Bills'); await ems.fill({'Type': 'Vendor Bill'}); await ems.idle(500, 4000);
  await ems.fill({'Customer / Vendor': N.kertas, ...(date ? {'Invoice Date': date} : {}), 'Journal': N.purchase_journal, 'Customer Reference': S.ref, 'Review': 'To Review'}); await ems.tab('Invoice Lines');
  await ems.addRow('Lines', {'Label': 'Paper and toner', 'Quantity': 10, 'Unit Price': 20, 'Account': N.office_costs, 'Taxes': '10% G'});
};
await T.step(1, async c => {
  S.ref = T.name('PS-1001'); const have = async () => (await api.find(INV, '', ['Type'], {where: {'Customer Reference': S.ref}})).length, before = await have(); await typeBill(''); const d0 = String(await ems.value('Invoice Date') || ''); c.ok('Invoice Date is empty on the form', !/\d\d\/\d\d\/\d{4}/.test(d0), d0 || 'empty'); const r = await ems.submit(); c.refused('a bill without its date', r, /date/i); if (r.rowId) S.wrong = r.rowId;
  await sleep(2500); c.eq('bills with this reference, more than before', (await have()) - before, 0); if (S.bill) await ems.cancelNew();
}, {limit: 200});
await T.step(2, async c => {
  if (!S.bill) { if (!(await ems.page.locator('.workSheetNewRecord:visible').count())) await typeBill(T.day(-6)); else await ems.fill({'Invoice Date': T.day(-6)}); const r = await ems.submit(); c.saved('bill', r); S.bill = r.rowId; }
  await c.until(INV, T.need('bill'), {'Type': 'Vendor Bill', 'Status': 'Draft', 'Customer / Vendor': N.kertas, 'Customer Reference': S.ref, 'Review': 'To Review', 'Invoice Date': T.day(-6), 'Untaxed Amount': 200, 'Tax': 20, 'Total': 220, 'Payment Terms': '30 Days', 'Due Date': T.day(24), 'Accounting Date': today, 'Recipient Bank': new RegExp('^' + N.kertasAccount)}, 90);
  const l = (await c.lines(INV, S.bill, 'Lines', [{'Label': 'Paper and toner', 'Quantity': 10, 'Unit Price': 20, 'Account': N.office_costs, 'Taxes': '10% G', 'Subtotal': 200, 'Total': 220}], {secs: 90}))[0];
  await ems.open(INV, S.bill, 'Bills'); await ems.tab('Other Info'); c.ok('notice: the account is not trusted', await shows('This bank account is not trusted yet'), 'looked for the notice on the form');
}, {limit: 240});
await T.step(3, async c => {
  if (!S.twin) { await typeBill(T.day(-6)); const r = await ems.submit(); c.saved('the same bill once more', r); S.twin = r.rowId; }
  await c.until(INV, T.need('twin'), {'Total': 220, 'Status': /Draft|Cancelled/}, 90);
  if ((await api.get(INV, S.twin, ['Status'])).Status === 'Draft') {
    let d; for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(2000)) { d = [await api.related(INV, S.bill, 'Possible duplicates', []), await api.related(INV, S.twin, 'Possible duplicates', [])]; if (d[0].length && d[1].length) break; }
    c.ok('the first names the second', d[0].some(x => x._rowid === S.twin), `${d[0].length} named`); c.ok('the second names the first', d[1].some(x => x._rowid === S.bill), `${d[1].length} named`);
    for (const id of [S.bill, S.twin]) { await ems.open(INV, id, 'Bills'); c.ok('notice on the form', await shows('This document might be a duplicate'), 'looked for the notice'); }
    await press(c, 'Cancel');
  }
  await c.until(INV, S.twin, {'Status': 'Cancelled'}, 90); await c.rec(INV, S.bill, {'Status': /Draft|Posted/});
}, {limit: 300});

// ═══ part 2
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', PAY = 'Payments', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names, pp = B.code_pfx_purchase_journal;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, rx = name => new RegExp('^' + name.slice(0, 6));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' ')); return p; };
const go = async c => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last(); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/}).filter({hasText: /\S/}).last().click(); await ems.watch(2500); const e = await ems.formErrors().catch(() => []); c.ok('window: no error', !e.length, e.join(' ')); await ems.idle(700, 6000); };
const form = async (c, name, values, look) => { await ems.press(name, {confirm: false}); await ems.page.locator('.fillRecordControls .customFormItem, .hap-modal .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 5000); if (look) await look(); if (values) await ems.fill(values); await go(c); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
// the items of an entry that carry money: [[account, debit, credit], …] in any order
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 90) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); };
// does the record stand in this list? It is searched by a word first, because a long list draws only the rows on the screen; waits until the list has said how many rows it has
const search = async (ws, view, word) => { await ems.list(ws, view); const s = ems.page.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({state: 'visible', timeout: 40000}); if (!(await s.locator('input:visible').count())) { await s.locator('.icon-search').first().click(); await sleep(400); } await s.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000); };
const inView = async (ws, view, id, want, word) => { await search(ws, view, word); const p = ems.page; let n = 0;
  for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(700)) { const total = Number((await p.locator('body').innerText()).match(/Total (\d+) row/)?.[1] ?? -1), drawn = await p.locator('.sheetViewTable .control-rowHead.row-0').count(); if (total < 0 || (total > 0 && !drawn)) continue; n = await p.locator(`.sheetViewTable .row-id-${id}`).count(); if ((n > 0) === want || Date.now() - t0 > 12000) break; } return n > 0; };
const last = async start => Math.max(0, ...(await api.find(INV, start + '/' + Y, ['Number'], {pageSize: 200})).map(x => x.Number).filter(x => x.startsWith(`${start}/${Y}/`)).map(x => Number(x.slice(-5))));
await T.step(4, async c => {
  const id = T.need('bill'); if ((await api.get(INV, id, ['Status'])).Status === 'Draft') { S.before = await last(pp); await ems.open(INV, id, 'Bills'); await press(c, 'Confirm'); }
  const g = await c.until(INV, id, {'Status': 'Posted', 'Number': `${pp}/${Y}/${String(S.before + 1).padStart(5, '0')}`, 'Amount Due': 220, 'Payment Status': 'Not Paid'}, 120); S.billNo = g.Number;
  await money(c, 'cost 200.00 and 20.00, payable 220.00', id, [[rx(N.office_costs), 200, 0], [rx(N.office_costs), 20, 0], [/^440100/, 0, 220]]);
  await ems.reload(); await ems.tab('Journal Items'); const r = await poll(() => ems.rows('Items'), v => v && v.length >= 3, 90); c.eq('items on the screen', (r || []).length, 3);
}, {limit: 220});
await T.step(5, async c => {
  const id = T.need('bill'); if ((await api.get(INV, id, ['Review'])).Review === 'To Review') { c.eq('it stands in To Review', await inView(INV, 'To Review', id, true, S.billNo), true); await ems.open(INV, id, 'To Review'); await press(c, 'Review'); }
  await c.until(INV, id, {'Review': 'Reviewed'}, 90); c.eq('it is still in To Review', await inView(INV, 'To Review', id, false, S.billNo), false);
}, {limit: 200});
await T.step(6, async c => {
  const id = T.need('bill'); await ems.open(INV, id, 'Bills');
  if (!S.credit) { await form(c, 'Credit Note', {'Reason displayed on Credit Note': 'Two packs damaged', 'Reversal date': today}); S.credit = ((await poll(() => api.related(INV, id, 'Credit Notes', ['Type']))) || [])[0]?._rowid; }
  const k = T.need('credit'); await c.until(INV, k, {'Type': 'Vendor Credit Note', 'Customer / Vendor': N.kertas, 'Invoice Date': today, 'Reversal of': S.billNo}, 90);
  if ((await api.get(INV, k, ['Status'])).Status === 'Draft') {
    await c.until(INV, k, {'Total': 220}, 90); await ems.open(INV, k, 'Bills'); await ems.idle(500, 5000); await ems.tab('Invoice Lines'); await ems.editRow('Lines', 1, {'Quantity': 2}); const r = await ems.save(); c.saved('quantity 2', r);
    await c.until(INV, k, {'Untaxed Amount': 40, 'Tax': 4, 'Total': 44}, 90); await ems.reload(); await press(c, 'Confirm');
  }
  const g = await c.until(INV, k, {'Status': 'Posted', 'Number': new RegExp(`^R${pp}/${Y}/\\d{5}$`), 'Total': 44, 'Payment Status': 'Paid', 'Amount Due': zero}, 150); S.creditNo = g.Number; c.saw('Reference of the credit note: ' + (await api.get(INV, k, ['Customer Reference']))['Customer Reference']);
  await c.until(INV, id, {'Payment Status': 'Partially Paid', 'Amount Due': 176}, 90);
}, {limit: 420});
await T.step(7, async c => {
  const id = T.need('bill'); await ems.open(INV, id, 'Bills'); if ((await api.get(INV, id, ['Payment Status']))['Payment Status'] !== 'Paid') { c.eq('it stands in To Pay', await inView(INV, 'To Pay', id, true, S.billNo), true); await ems.open(INV, id, 'Bills');
    await form(c, 'Pay', null, async () => { c.eq('proposed amount', await ems.value('Payment Amount'), 176); c.has('proposed method', await ems.value('Payment Method'), `Manual Payment (${N.bank_journal})`); c.eq('proposed date', await ems.value('Payment Date'), today); }); }
  await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': zero, 'Last Payment Date': today}, 120); const p = (await api.related(INV, id, 'Payments', ['Number'])); c.eq('payments', p.length, 1); S.pay = p[0]._rowid;
  await c.until(PAY, S.pay, {'Payment Type': 'Send', 'Partner Type': 'Vendor', 'Amount': 176, 'Status': 'Paid', 'Customer/Vendor': N.kertas, 'Journal': N.bank_journal, 'Recipient Bank Account': new RegExp('^' + N.kertasAccount)}, 90);
  const e = (await poll(() => api.related(PAY, S.pay, 'Journal Entry', ['Number'])))[0]; await money(c, 'payable 176.00 against the bank', e._rowid, [[/^440100/, 176, 0], [rx(N.bank), 0, 176]]); c.eq('it is still in To Pay', await inView(INV, 'To Pay', id, false, S.billNo), false);
}, {limit: 300});

// ═══ part 3
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', PAY = 'Payments', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names, pp = B.code_pfx_purchase_journal;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, rx = name => new RegExp('^' + name.slice(0, 6));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' ')); return p; };
const go = async c => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last(); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/}).filter({hasText: /\S/}).last().click(); await ems.watch(2500); const e = await ems.formErrors().catch(() => []); c.ok('window: no error', !e.length, e.join(' ')); await ems.idle(700, 6000); };
const form = async (c, name, values, look) => { await ems.press(name, {confirm: false}); await ems.page.locator('.fillRecordControls .customFormItem, .hap-modal .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 5000); if (look) await look(); if (values) await ems.fill(values); await go(c); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 90) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); };
const typed = async (view, type, ref, line) => { await Till.fresh(INV, view); await ems.fill({'Type': type}); await ems.idle(500, 4000); await ems.fill({'Invoice Date': today, 'Journal': N.purchase_journal, 'Customer Reference': T.name(ref)}); await ems.tab('Invoice Lines'); await ems.addRow('Lines', line); return ems.submit(); };
await T.step(8, async c => {
  if (!S.receipt) { const r = await typed('Purchase Receipts', 'Purchase Receipt', 'receipt', {'Label': 'Stationery', 'Quantity': 1, 'Unit Price': 45.9, 'Account': N.office_costs}); c.saved('receipt', r); S.receipt = r.rowId; }
  const id = T.need('receipt'); await c.until(INV, id, {'Type': 'Purchase Receipt', 'Customer / Vendor': '', 'Total': 45.9, 'Tax': zero}, 90);
  if ((await api.get(INV, id, ['Status'])).Status === 'Draft') { await ems.open(INV, id, 'Purchase Receipts'); await press(c, 'Confirm'); }
  await c.until(INV, id, {'Status': 'Posted', 'Number': new RegExp(`^${pp}/${Y}/\\d{5}$`), 'Customer / Vendor': '', 'Payment Status': /Not Paid|^Paid/}, 120);
  if ((await api.get(INV, id, ['Payment Status']))['Payment Status'] !== 'Paid') { await ems.open(INV, id, 'Purchase Receipts'); await form(c, 'Pay', {'Payment Method': `Manual Payment (${N.cash_journal})`}, async () => { c.eq('proposed amount', await ems.value('Payment Amount'), 45.9); }); }
  await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': zero}, 120); const p = await api.related(INV, id, 'Payments', ['Number']); c.eq('payments', p.length, 1);
  // the cash journal has no Dedicated Payment Sequence: its payments take the journal's own numbers, without the P (FIN-B5)
  await c.until(PAY, p[0]._rowid, {'Payment Type': 'Send', 'Amount': 45.9, 'Journal': N.cash_journal, 'Status': 'Paid', 'Number': new RegExp(`^${B.code_pfx_cash_journal}/${Y}/\\d{5}$`)}, 90);
  const e = (await poll(() => api.related(PAY, p[0]._rowid, 'Journal Entry', ['Number'])))[0]; await money(c, 'payable 45.90 against the cash box', e._rowid, [[/^440100/, 45.9, 0], [rx(N.cash_box), 0, 45.9]]);
}, {limit: 300});
await T.step(9, async c => {
  if (!S.nobody) { const r = await typed('Bills', 'Vendor Bill', 'nobody', {'Label': 'Odds and ends', 'Quantity': 1, 'Unit Price': 10, 'Account': N.office_costs}); c.saved('bill without a vendor', r); S.nobody = r.rowId; }
  const id = T.need('nobody'); await c.until(INV, id, {'Total': 10}, 90);
  if ((await api.get(INV, id, ['Status'])).Status === 'Draft') { await ems.open(INV, id, 'Bills'); await ems.press('Confirm'); await c.until(INV, id, {'Why it was not confirmed': /The field 'Vendor' is required, please complete it to validate the Vendor Bill\./, 'Status': 'Draft', 'Number': /^(Draft)?$/}, 90); await ems.reload(); await press(c, 'Cancel'); }
  await c.until(INV, id, {'Status': 'Cancelled'}, 90);
  await Till.fresh(INV, 'Bills'); await ems.fill({'Type': 'Vendor Bill'}); await ems.idle(500, 4000); const a = await Till.offers('Journal', N.sales_journal), b = await Till.offers('Journal', N.purchase_journal); c.saw('purchase journal: ' + JSON.stringify(b)); c.not('sales journal on a bill', a, N.sales_journal); c.has('purchase journal on a bill', b, N.purchase_journal); await ems.cancelNew();
}, {limit: 260});
