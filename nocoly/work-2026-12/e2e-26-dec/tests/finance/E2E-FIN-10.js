// ═══ part 1
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', PAY = 'Payments', JR = 'Journals', COA = 'Chart of Accounts', BS = 'Bank Statements', BT = 'Bank Transactions', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, r2 = x => Math.round(x * 100) / 100, rx = name => new RegExp('^' + name.slice(0, 6));
const errs = p => [...(p.errors || []), ...(p.messages || [])].join(' ');
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
// an empty form with its fields drawn · the same, filled and submitted
const fresh = async (ws, view) => { for (let i = 0; ; i++) try { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return; } catch (e) { if (i >= 2) throw e; await sleep(2500); } };
const create = async (ws, values, view) => { await fresh(ws, view); await ems.fill(values); return ems.submit(); };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, errs(p)); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const balance = async key => num((await api.get(COA, B['acc_' + key], ['Balance'])).Balance);
// the items of an entry that carry money: [[account, debit, credit], …] in any order
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 90) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); return l; };
// does the record stand in this list? It is searched by a word first, because a long list draws only the rows on the screen; waits until the list has said how many rows it has
const search = async (ws, view, word) => { for (let i = 0; ; i++) try { await ems.list(ws, view); const s = ems.page.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({state: 'visible', timeout: 40000}); await ems.idle(500, 6000); if (!(await s.locator('input:visible').count())) { await s.locator('.icon-search').first().click({timeout: 6000}); await sleep(400); } await s.locator('input').first().fill(word, {timeout: 6000}); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000); return; } catch (e) { if (i >= 2) throw e; await sleep(2000); } };      // the header is drawn anew while the list loads: try again
const inView = async (ws, view, id, want, word) => { await search(ws, view, word); const p = ems.page; let n = 0;
  for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(700)) { const total = Number((await p.locator('body').innerText()).match(/Total (\d+) row/)?.[1] ?? -1), drawn = await p.locator('.sheetViewTable .control-rowHead.row-0').count(); if (total < 0 || (total > 0 && !drawn)) continue; n = await p.locator(`.sheetViewTable .row-id-${id}`).count(); if ((n > 0) === want || Date.now() - t0 > 12000) break; } return n > 0; };
// what a workflow told the user: its message is not seen in this browser, the run history has it
const said = async (wf, since, more = [], secs = 90) => { for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim(); if ((!/^no run/.test(o) && !/\| running \|/.test(o)) || Date.now() - t0 > secs * 1000) return o; } };
const partner = async (c, key, name, more = {}) => { if (S[key]) return; const r = await create('Contacts', {'Name': T.name(name), 'Country': 'Malaysia', ...more}, 'Contacts'); c.saved(name, r); S[key] = r.rowId; S.names = {...(S.names || {}), [key]: T.name(name)}; };
// a document typed in the form, with its lines, then confirmed
const doc = async (c, key, v, lines, view, total, prefix) => {
  if (!S[key]) { await fresh(INV, view); await ems.fill({'Type': v.Type}); await ems.fill({...(v.partner ? {'Customer / Vendor': v.partner} : {}), 'Invoice Date': v.date || today, 'Journal': v.journal, ...(v.ref ? {'Customer Reference': T.name(v.ref)} : {}), ...(v.more || {})}); await ems.tab('Invoice Lines'); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
  await c.until(INV, T.need(key), {'Total': total}, 90); if (v.draft) return;
  if ((await api.get(INV, S[key], ['Status'])).Status === 'Draft') { await ems.open(INV, S[key], view); await press(c, 'Confirm'); }
  const g = await c.until(INV, S[key], {'Status': 'Posted', 'Number': new RegExp(`^${prefix}/${Y}/\\d{5}$`), 'Total': total}, 120); S[key + 'No'] = g.Number; return g;
};
const RM = 'Rounding Methods';
await T.step(1, async c => {
  if (!S.five) {
    await fresh(RM, RM); await ems.fill({'Name': T.name('5 sen counter'), 'Rounding Precision': 0, 'Rounding Method': 'Nearest', 'Profit Account': '999003', 'Loss Account': '999004'}); let r = await ems.submit(); c.refused('precision 0', r, /Please set a strictly positive rounding value/i);
    await ems.fill({'Rounding Precision': 0.05}); r = await ems.submit(); c.saved('precision 0.05', r); S.five = r.rowId; S.names = {...(S.names || {}), five: T.name('5 sen counter')};
  }
  await c.until(RM, S.five, {'Name': S.names.five, 'Rounding Precision': 0.05, 'Rounding Method': 'Nearest', 'Profit Account': /^999003/, 'Loss Account': /^999004/, 'Active': 'on'}, 90); if (S.box0 === undefined) S.box0 = await balance('cash_box'); c.saw(`cash box at the start: ${S.box0}`);
}, {limit: 180});
await T.step(2, async c => {
  if (!S.rec) {
    await fresh(INV, 'Invoices'); await ems.fill({'Type': 'Sales Receipt'}); await ems.idle(500, 4000); await ems.fill({'Invoice Date': today, 'Journal': N.sales_journal, 'Tax mode': 'Tax Included'}); await ems.tab('Invoice Lines');
    await ems.addRow('Lines', {'Product': N.advice, 'Quantity': 2, 'Unit Price': 54, 'Discount (%)': 10, 'Taxes': '8% S'}); await ems.addRow('Lines', {'Label': 'Folder', 'Quantity': 1, 'Unit Price': 99.98, 'Taxes': '8% S'});
    c.saw('subtotals on the form: ' + (await ems.rows('Lines')).map(r => r.Subtotal || Object.entries(r).filter(([k]) => /ubtotal|mount/.test(k)).map(x => x.join(' '))).join(' / ')); const r = await ems.submit(); c.saved('receipt', r); S.rec = r.rowId;
  }
  await c.until(INV, S.rec, {'Type': 'Sales Receipt', 'Customer / Vendor': '', 'Journal': N.sales_journal, 'Tax mode': 'Tax Included', 'Untaxed Amount': 182.57, 'Tax': 14.61, 'Total': 197.18}, 90);
  await c.lines(INV, S.rec, 'Lines', [{'Product': N.advice, 'Quantity': 2, 'Unit Price': 54, 'Discount (%)': 10, 'Taxes': '8% S', 'Subtotal': 90}, {'Label': 'Folder', 'Quantity': 1, 'Unit Price': 99.98, 'Taxes': '8% S', 'Subtotal': 92.57}], {secs: 90});
}, {limit: 300});
await T.step(3, async c => {
  await ems.edit(INV, T.need('rec'), {'Cash Rounding Method': S.names.five}, 'Invoices'); await c.until(INV, S.rec, {'Cash Rounding Method': S.names.five, 'Rounding': 0.02, 'Untaxed Amount': 182.59, 'Tax': 14.61, 'Total': 197.2}, 90); await ems.reload(); await ems.tab('Invoice Lines'); await c.form({'Rounding': 0.02, 'Untaxed Amount': 182.59, 'Tax': 14.61, 'Total': 197.2});
}, {limit: 200});
await T.step(4, async c => {
  await ems.open(INV, T.need('rec'), 'Invoices'); await ems.tab('Invoice Lines'); const n = (await poll(async () => { const r = await ems.rows('Lines'), i = r.findIndex(x => /^Folder/.test(x.Label || '')); return i >= 0 ? i + 1 : 0; }, v => v > 0, 90)); c.ok('line of the folder', n > 0, n); await ems.editRow('Lines', n, {'Unit Price': 99.92}); c.saved('price 99.92', await ems.save());
  await c.until(INV, S.rec, {'Rounding': -0.02, 'Untaxed Amount': 182.5, 'Tax': 14.6, 'Total': 197.1}, 90); const l = await api.related(INV, S.rec, 'Lines', ['Label', 'Subtotal', 'Display Type']); c.ok('one rounding only', l.filter(x => /round/i.test(x.Label + x['Display Type'])).length <= 1 && l.length <= 3, l.map(x => `${x.Label} ${x.Subtotal}`).join(' ; '));
}, {limit: 200});
await T.step(5, async c => {
  if ((await api.get(INV, T.need('rec'), ['Status'])).Status === 'Draft') { await ems.open(INV, S.rec, 'Invoices'); await press(c, 'Confirm'); }
  const g = await c.until(INV, S.rec, {'Status': 'Posted', 'Number': new RegExp(`^${B.code_pfx_sales_journal}/${Y}/\\d{5}$`), 'Customer / Vendor': '', 'Total': 197.1, 'Amount Due': 197.1}, 120); S.recNo = g.Number;
  await money(c, 'journal items: 182.52 on the sales account, one item for each line', S.rec, [[rx(N.sales), 0, 90], [rx(N.sales), 0, 92.52], [/^470200/, 0, 14.6], [/^999004/, 0.02, 0], [/^220100/, 197.1, 0]]); await ems.open(INV, S.rec, 'Invoices'); await ems.tab('Other Info'); c.eq('the rounding method is closed', await Till.fixed('Cash Rounding Method'), true);
}, {limit: 240});

// ═══ part 2
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
// Pay on the open document: the window proposes the amount a moment after it is drawn, and none while the app still reckons what is left of a document posted just now: then the document is opened anew, as a person does
const openPay = async c => { const amount = async () => Number(String((await ems.value('Payment Amount')) || 0).replace(/[^\d.-]/g, '') || 0); for (let i = 0; ; i++) { await ems.press('Pay', {confirm: false}); let a = 0; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !a; await sleep(700)) a = await amount().catch(() => 0); if (a || i >= 3) return; c.saw('Pay proposed no amount yet, the document was opened anew'); await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(5000); await ems.reload(); } };
const payWith = async (c, values) => { await openPay(c); await ems.fill(values); await sleep(500); const r = await ems.submit(); c.saved('Pay', r); return r; };
const INV = 'Invoices', PAY = 'Payments', JR = 'Journals', COA = 'Chart of Accounts', BS = 'Bank Statements', BT = 'Bank Transactions', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, r2 = x => Math.round(x * 100) / 100, rx = name => new RegExp('^' + name.slice(0, 6));
const errs = p => [...(p.errors || []), ...(p.messages || [])].join(' ');
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
// an empty form with its fields drawn · the same, filled and submitted
const fresh = async (ws, view) => { for (let i = 0; ; i++) try { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return; } catch (e) { if (i >= 2) throw e; await sleep(2500); } };
const create = async (ws, values, view) => { await fresh(ws, view); await ems.fill(values); return ems.submit(); };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, errs(p)); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const balance = async key => num((await api.get(COA, B['acc_' + key], ['Balance'])).Balance);
// the items of an entry that carry money: [[account, debit, credit], …] in any order
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 90) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); return l; };
// does the record stand in this list? It is searched by a word first, because a long list draws only the rows on the screen; waits until the list has said how many rows it has
const search = async (ws, view, word) => { for (let i = 0; ; i++) try { await ems.list(ws, view); const s = ems.page.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({state: 'visible', timeout: 40000}); await ems.idle(500, 6000); if (!(await s.locator('input:visible').count())) { await s.locator('.icon-search').first().click({timeout: 6000}); await sleep(400); } await s.locator('input').first().fill(word, {timeout: 6000}); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000); return; } catch (e) { if (i >= 2) throw e; await sleep(2000); } };      // the header is drawn anew while the list loads: try again
const inView = async (ws, view, id, want, word) => { await search(ws, view, word); const p = ems.page; let n = 0;
  for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(700)) { const total = Number((await p.locator('body').innerText()).match(/Total (\d+) row/)?.[1] ?? -1), drawn = await p.locator('.sheetViewTable .control-rowHead.row-0').count(); if (total < 0 || (total > 0 && !drawn)) continue; n = await p.locator(`.sheetViewTable .row-id-${id}`).count(); if ((n > 0) === want || Date.now() - t0 > 12000) break; } return n > 0; };
// what a workflow told the user: its message is not seen in this browser, the run history has it
const said = async (wf, since, more = [], secs = 90) => { for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim(); if ((!/^no run/.test(o) && !/\| running \|/.test(o)) || Date.now() - t0 > secs * 1000) return o; } };
const partner = async (c, key, name, more = {}) => { if (S[key]) return; const r = await create('Contacts', {'Name': T.name(name), 'Country': 'Malaysia', ...more}, 'Contacts'); c.saved(name, r); S[key] = r.rowId; S.names = {...(S.names || {}), [key]: T.name(name)}; };
// a document typed in the form, with its lines, then confirmed
const doc = async (c, key, v, lines, view, total, prefix) => {
  if (!S[key]) { await fresh(INV, view); await ems.fill({'Type': v.Type}); await ems.fill({...(v.partner ? {'Customer / Vendor': v.partner} : {}), 'Invoice Date': v.date || today, 'Journal': v.journal, ...(v.ref ? {'Customer Reference': T.name(v.ref)} : {}), ...(v.more || {})}); await ems.tab('Invoice Lines'); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
  await c.until(INV, T.need(key), {'Total': total}, 90); if (v.draft) return;
  if ((await api.get(INV, S[key], ['Status'])).Status === 'Draft') { await ems.open(INV, S[key], view); await press(c, 'Confirm'); }
  const g = await c.until(INV, S[key], {'Status': 'Posted', 'Number': new RegExp(`^${prefix}/${Y}/\\d{5}$`), 'Total': total}, 120); S[key + 'No'] = g.Number; return g;
};
const BL = 'Bank Reconciliation Lines', RL = 'Reconciliation Lines';
// the last number a journal gave, on documents and payments
const last = async start => { const f = async ws => (await api.find(ws, start + '/' + Y, ['Number'], {pageSize: 200})).map(x => x.Number).filter(x => x.startsWith(`${start}/${Y}/`)).map(x => Number(x.slice(-5))); return Math.max(0, ...await f(INV), ...await f(PAY)); };
// the picker of a new line sometimes stays empty while the page behind it is drawn anew: then the form is opened once more, as a person does
const newLine = async (btn, child, values) => { for (let turn = 0; ; turn++) { const b = ems.page.locator('button').filter({hasText: new RegExp('^\\s*' + btn + '\\s*$')}).first(); await b.waitFor({timeout: 20000}); await b.scrollIntoViewIfNeeded(); await b.click(); await ems.page.waitForSelector('.workSheetNewRecord', {timeout: 12000}); await ems.idle(700, 6000); try { await ems.fill(values, {ws: child}); } catch (e) { if (turn || !/It offers: (nothing|No matching)/.test(e.message)) throw e; await ems.cancelNew(); await sleep(4000); await ems.reload(); continue; } const r = await ems.submit(); await ems.idle(500, 4000); return r; } };
const entry = async pay => (await poll(() => api.related(PAY, pay, 'Journal Entry', ['Number'])))[0]._rowid;
await T.step(6, async c => {
  const id = T.need('rec'), pf = B.code_pfx_cash_journal; if (S.last0 === undefined) S.last0 = await last(pf);
  if ((await api.get(INV, id, ['Payment Status']))['Payment Status'] !== 'Paid') { await ems.open(INV, id, 'Invoices'); await openPay(c); c.eq('amount offered', await ems.value('Payment Amount'), 197.1); await ems.fill({'Payment Method': `Manual Payment (${N.cash_journal})`, 'Payment Date': today}); c.saved('Pay', await ems.submit()); }
  await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': zero, 'Amount Paid': 197.1}, 120); S.pay = (await poll(() => api.related(INV, id, 'Payments', ['Number'])))[0]._rowid;
  await c.until(PAY, S.pay, {'Status': 'Paid', 'Amount': 197.1, 'Payment Type': 'Receive', 'Journal': N.cash_journal, 'Number': `${pf}/${Y}/${String(S.last0 + 1).padStart(5, '0')}`}, 90); await money(c, 'entry of the payment', await entry(S.pay), [[rx(N.cash_box), 197.1, 0], [/^220100/, 0, 197.1]]);
}, {limit: 240});
await T.step(7, async c => {
  if (!S.stamps) {
    await fresh(INV, 'Purchase Receipts'); await ems.fill({'Type': 'Purchase Receipt'}); await ems.idle(500, 4000); await ems.fill({'Invoice Date': today, 'Journal': N.purchase_journal, 'Customer Reference': T.name('stamps')}); await ems.tab('Other Info'); c.eq('Cash Rounding Method is on the form', (await ems.state('Cash Rounding Method')).shown, false);
    await ems.tab('Invoice Lines'); await ems.addRow('Lines', {'Label': 'Stamps', 'Quantity': 1, 'Unit Price': 12.5, 'Account': N.office_costs}); const r = await ems.submit(); c.saved('purchase receipt', r); S.stamps = r.rowId;
  }
  await c.until(INV, S.stamps, {'Type': 'Purchase Receipt', 'Customer / Vendor': '', 'Total': 12.5, 'Tax': zero}, 90);
  if ((await api.get(INV, S.stamps, ['Status'])).Status === 'Draft') { await ems.open(INV, S.stamps, 'Purchase Receipts'); await press(c, 'Confirm'); } await c.until(INV, S.stamps, {'Status': 'Posted', 'Number': new RegExp(`^${B.code_pfx_purchase_journal}/${Y}/\\d{5}$`)}, 120);
  if ((await api.get(INV, S.stamps, ['Payment Status']))['Payment Status'] !== 'Paid') { await ems.open(INV, S.stamps, 'Purchase Receipts'); await payWith(c, {'Payment Method': `Manual Payment (${N.cash_journal})`, 'Payment Date': today}); }
  await c.until(INV, S.stamps, {'Payment Status': 'Paid', 'Amount Due': zero}, 120); await money(c, 'items of the receipt', S.stamps, [[rx(N.office_costs), 12.5, 0], [/^440100/, 0, 12.5]]);
  S.payStamps = (await poll(() => api.related(INV, S.stamps, 'Payments', ['Number'])))[0]._rowid; await money(c, 'entry of the payment', await entry(S.payStamps), [[/^440100/, 12.5, 0], [rx(N.cash_box), 0, 12.5]]);
}, {limit: 480});
await T.step(8, async c => {
  const memo = T.name('Cash deposit'); if (!S.moved) { S.box8 = await balance('cash_box'); S.bank8 = await balance('bank'); await ems.open(JR, B.cash_journal, 'Journals'); await press(c, 'Transfer Money', {fill: {'Transfer to': N.bank_journal, 'Amount to transfer': 150, 'Transferred on': today, 'Transfer memo': memo}}); S.moved = 'yes'; }
  const l = await poll(async () => (await api.find(PAY, memo, ['Payment Type', 'Amount', 'Journal', 'Status', 'Memo'], {pageSize: 200})).filter(x => String(x.Memo).endsWith(memo)), v => v && v.length === 2 && v.every(x => x.Status === 'Paid'), 120) || []; c.eq('payments made', l.length, 2); const out = l.find(x => x['Payment Type'] === 'Send') || {}, into = l.find(x => x['Payment Type'] === 'Receive') || {};
  c.eq('out of', out.Journal, N.cash_journal); c.eq('into', into.Journal, N.bank_journal); c.eq('amounts', [out.Amount, into.Amount].join(' '), '150.00 150.00'); const eo = await entry(out._rowid), ei = await entry(into._rowid);
  await money(c, 'entry out of the cash box', eo, [[/^210700/, 150, 0], [rx(N.cash_box), 0, 150]]); await money(c, 'entry into the bank', ei, [[rx(N.bank), 150, 0], [/^210700/, 0, 150]]);
  const no = async e => { for (const x of await api.related(INV, e, 'Items', ['Account'])) if (/^210700/.test(x.Account)) return (await api.get('Journal Items', x._rowid, ['Matching #']))['Matching #']; }, m = await poll(async () => [await no(eo), await no(ei)], v => v && v[0] && v[0] === v[1], 90); c.ok('matched with each other', !!m[0] && m[0] === m[1], m.join(' / '));
  await c.until(COA, B.acc_cash_box, {'Balance': r2(S.box8 - 150)}, 90); await c.until(COA, B.acc_bank, {'Balance': r2(S.bank8 + 150)}, 90);
}, {limit: 300});
await T.step(9, async c => { await c.until(COA, B.acc_cash_box, {'Balance': r2(S.box0 + 34.6)}, 90); await ems.open(COA, B.acc_cash_box); await c.form({'Balance': r2(S.box0 + 34.6)}); }, {limit: 150});
await T.step(10, async c => {
  // the flow typed -0.10 on the line; the app counts a line in the direction of its transaction (its own proposal for a charge of -5.50 reads 5.50), and an empty Amount takes what is left: that is the way its help text shows
  if (!S.count) { const r = await create(BT, {'Label': T.name('Cash count'), 'Date': today, 'Amount': -0.1, 'Journal': N.cash_journal}, 'All'); c.saved('transaction', r); S.count = r.rowId; }
  const e = await poll(() => api.related(BT, S.count, 'Journal Entry', ['Number', 'Status']), v => v && v[0] && v[0].Status === 'Posted', 90); c.eq('its entry', (e && e[0] || {}).Status, 'Posted'); S.countEntry = e[0]._rowid; await c.until(BT, S.count, {'Proposal': /\S/}, 90); c.saw('Proposal: ' + (await api.get(BT, S.count, ['Proposal'])).Proposal);
  if ((await api.get(BT, S.count, ['Is Reconciled']))['Is Reconciled'] !== 'on') { await ems.open(BT, S.count, 'To Reconcile'); if (!(await api.related(BT, S.count, BL, ['Kind'])).length) c.saved('line', await newLine('Line', RL, {'Kind': 'Write-off', 'Account': '999002', 'Label': 'Cash count'})); await sleep(6000); await ems.reload(); await press(c, 'Validate'); }
  c.saw('Amount of the line left empty: it takes what is left. The flow said -0.10, which counts as the other direction (finding)');
  await c.until(BT, S.count, {'Is Reconciled': 'on', 'Residual Amount': zero}, 120); await c.lines(BT, S.count, BL, [{'Kind': 'Write-off', 'Account': /^999002/, 'Amount': 0.1, 'Status': 'Applied'}], {secs: 90}); await money(c, 'entry: 0.10 is a cost on 999002', S.countEntry, [[rx(N.cash_box), 0, 0.1], [/^999002/, 0.1, 0]]); await c.until(COA, B.acc_cash_box, {'Balance': r2(S.box0 + 34.5)}, 90);
}, {limit: 300});
