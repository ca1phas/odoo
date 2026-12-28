// ═══ part 1
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
// Pay on the open document: the window proposes the amount a moment after it is drawn, and none while the app still reckons what is left of a document posted just now: then the document is opened anew, as a person does
const openPay = async c => { const amount = async () => Number(String((await ems.value('Payment Amount')) || 0).replace(/[^\d.-]/g, '') || 0); for (let i = 0; ; i++) { await ems.press('Pay', {confirm: false}); let a = 0; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !a; await sleep(700)) a = await amount().catch(() => 0); if (a || i >= 3) return; c.saw('Pay proposed no amount yet, the document was opened anew'); await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(5000); await ems.reload(); } };
const payWith = async (c, values) => { await openPay(c); await ems.fill(values); await sleep(500); const r = await ems.submit(); c.saved('Pay', r); return r; };
// an empty form with its fields drawn (ems.startNew alone goes on when the window stands) · the same, filled and submitted
const fresh = async (ws, view) => { for (let i = 0; ; i++) try { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return; } catch (e) { if (i >= 2) throw e; await sleep(2500); } };
const create = async (ws, values, view) => { await fresh(ws, view); await ems.fill(values); return ems.submit(); };
const INV = 'Invoices', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names;
const errs = p => [...(p.errors || []), ...(p.messages || [])].join(' ');
const partner = async (c, key, name) => { if (S[key]) return; const r = await create('Contacts', {'Name': T.name(name), 'Country': 'Malaysia'}, 'Contacts'); c.saved(name, r); S[key] = r.rowId; S.names = {...(S.names || {}), [key]: T.name(name)}; };
// a choice shown as radio buttons: a second press on the chosen one would take it off
const choose = async (f, v) => { const {loc} = await ems.item(f), l = loc.locator(`label[title="${v}"]`).first(); if (!(await l.locator('input').isChecked())) await l.click(); await sleep(300); };
// a document typed in the form, with its lines, then confirmed
const doc = async (c, key, v, lines, view, total, prefix) => {
  if (!S[key]) { await fresh(INV, view); await ems.fill({'Type': v.Type}); await ems.fill({'Customer / Vendor': v.partner, 'Invoice Date': today, 'Journal': v.journal, 'Customer Reference': T.name(v.ref)}); await ems.tab('Invoice Lines'); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
  await c.until(INV, T.need(key), {'Total': total}, 90);
  if ((await api.get(INV, S[key], ['Status'])).Status === 'Draft') { await ems.open(INV, S[key], view); const p = await ems.press('Confirm'); c.ok(`${key}: no error`, !(p.errors || []).length, errs(p)); }
  const g = await c.until(INV, S[key], {'Status': 'Posted', 'Number': new RegExp(`^${prefix}/${Y}/\\d{5}$`), 'Total': total}, 120); S[key + 'No'] = g.Number; return g;
};
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
await T.step(1, async c => {
  await partner(c, 'langkah', 'Langkah Mesra'); await partner(c, 'cuci', 'Cuci Bersih');
  const cust = ref => ({Type: 'Customer Invoice', partner: S.names.langkah, journal: N.sales_journal, ref}), ps = B.code_pfx_sales_journal;
  await doc(c, 'k1', cust('K1'), [{'Product': N.advice, 'Quantity': 1, 'Unit Price': 100}], 'Invoices', 108, ps);
  await doc(c, 'k2', cust('K2'), [{'Product': N.advice, 'Quantity': 2, 'Unit Price': 100}], 'Invoices', 216, ps);
  await doc(c, 'k3', cust('K3'), [{'Product': N.advice, 'Quantity': 4, 'Unit Price': 100}], 'Invoices', 432, ps);
  await doc(c, 'k4', cust('K4'), [{'Label': 'Transport', 'Quantity': 1, 'Unit Price': 100, 'Taxes': '0% NA'}], 'Invoices', 100, ps);
  for (const [k, due] of [['k1', 108], ['k2', 216], ['k3', 432], ['k4', 100]]) await c.rec(INV, S[k], {'Payment Status': 'Not Paid', 'Amount Due': due});
  await doc(c, 'bill', {Type: 'Vendor Bill', partner: S.names.cuci, journal: N.purchase_journal, ref: 'CB-1'}, [{'Label': 'Cleaning of the office', 'Quantity': 1, 'Unit Price': 250, 'Account': N.office_costs}], 'Bills', 250, B.code_pfx_purchase_journal);
  if (!(await api.related(INV, S.bill, 'Payments', ['Number'])).length) { await ems.open(INV, S.bill, 'Bills'); const p = await payWith(c, {'Payment Method': `Manual Payment (${N.bank_journal})`, 'Payment Date': today}); c.ok('Pay: no error', !(p.errors || []).length, errs(p)); }
  await c.until(INV, S.bill, {'Payment Status': 'Paid', 'Amount Due': 0}, 120); S.billPay = (await api.related(INV, S.bill, 'Payments', ['Number']))[0]._rowid;
  if (!S.advance) { await fresh('Payments', 'Customer Payments'); await ems.fill({'Partner Type': 'Customer'}); await choose('Payment Type', 'Receive'); await ems.fill({'Journal': N.bank_journal, 'Customer/Vendor': S.names.langkah, 'Amount': 500, 'Date': today, 'Memo': T.name('Advance')}); if (!(await ems.value('Payment Method')).includes(N.bank_journal)) await ems.fill({'Payment Method': `Manual Payment (${N.bank_journal})`}); const r = await ems.submit(); c.saved('advance', r); S.advance = r.rowId; }
  if ((await api.get('Payments', T.need('advance'), ['Status'])).Status === 'Draft') { await calm('Payments', S.advance); await ems.open('Payments', S.advance, 'Customer Payments'); const p = await ems.press('Confirm'); c.ok('advance: no error', !(p.errors || []).length, errs(p)); }
  for (const [k, a, way] of [['advance', 500, 'Receive'], ['billPay', 250, 'Send']]) await c.until('Payments', S[k], {'Status': 'Paid', 'Amount': a, 'Payment Type': way, 'Journal': N.bank_journal, 'Number': new RegExp(`^P${B.code_pfx_bank_journal}/${Y}/\\d{5}$`), 'At the Bank': x => !/^yes/i.test(x)}, 120);
}, {limit: 960});
await T.step(2, async c => {
  if (S.commission) return c.ok('model is there', true);
  const word = 'KOMISEN ' + T.code('komisen', 5); await fresh('Reconciliation Models', 'Reconciliation Models');
  await ems.fill({'Name': T.name('commission'), 'Type': 'Other', 'Direction': 'Money In', 'Words to Find': word, 'Account': N.sales, 'Tax': '8% S', 'Amount Type': 'Percentage', 'Amount': 0});
  let r = await ems.submit(); c.refused('amount 0', r, /Give an amount above zero/i); await ems.fill({'Amount': 120}); r = await ems.submit(); c.refused('amount 120', r, /Give a percentage up to 100/i);
  await ems.fill({'Amount': 100}); r = await ems.submit(); c.saved('amount 100', r); S.commission = r.rowId; S.names = {...S.names, commission: T.name('commission'), word};
  await c.until('Reconciliation Models', S.commission, {'Name': S.names.commission, 'Type': 'Other', 'Direction': 'Money In', 'Words to Find': word, 'Account': N.sales, 'Tax': '8% S', 'Amount Type': 'Percentage', 'Amount': 100, 'Active': 'on'}, 90);
}, {limit: 150});

// ═══ part 2
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
// an empty form with its fields drawn (ems.startNew alone goes on when the window stands) · the same, filled and submitted
const fresh = async (ws, view) => { for (let i = 0; ; i++) try { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return; } catch (e) { if (i >= 2) throw e; await sleep(2500); } };
const create = async (ws, values, view) => { await fresh(ws, view); await ems.fill(values); return ems.submit(); };
const today = T.day(0), B = T.from('E2E-FIN-01'), N = B.names, BS = 'Bank Statements', BT = 'Bank Transactions', INV = 'Invoices';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0);
// a table of related records that stands as a tab under the form: its own "+ …" button opens the form of one line, which is saved at once
const addLine = async (btn, child, values) => {
  const b = ems.page.locator('button').filter({hasText: new RegExp('^\\s*' + btn + '\\s*$')}).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await ems.page.waitForSelector('.workSheetNewRecord', {timeout: 12000}); await ems.idle(600, 6000);
  await ems.fill(values, {ws: child}); const r = await ems.submit(); await ems.idle(500, 4000); return r;
};
await T.step(3, async c => {
  T.need('advance'); T.need('commission'); T.need('k4No');
  if (!S.st) {
    S.suspense0 = num((await api.get('Chart of Accounts', B.acc_bank_suspense, ['Balance'])).Balance);
    const before = await api.find(BS, '', ['Reference', 'Ending Balance'], {where: {'Journal': B.bank_journal}}); S.start = before.length ? num(before[0]['Ending Balance']) : 0; c.saw(`${before.length} statements of this journal before, starting at ${S.start}; suspense account ${S.suspense0}`);
    const r = await create(BS, {'Reference': T.name('statement 1'), 'Date': today, 'Journal': N.bank_journal}, 'All'); c.saved('statement', r); S.st = r.rowId; S.names = {...S.names, statement1: T.name('statement 1')};
  }
  await c.until(BS, T.need('st'), {'Reference': S.names.statement1, 'Date': today, 'Journal': N.bank_journal, 'Starting Balance': S.start}, 90);
  const L = [['t_adv', 'TRF ADVANCE', 500, S.names.langkah], ['t_k3', `PAYMENT ${S.k3No}`, 300], ['t_two', 'TRF INVOICES', 324, S.names.langkah], ['t_giro', 'GIRO', -250, S.names.cuci], ['t_charge', 'SERVICE CHARGE DEC', -12], ['t_hibah', 'HIBAH DEC', 3.45], ['t_trf', 'TRF', 99.5, S.names.langkah], ['t_unknown', 'UNKNOWN DEPOSIT 7788', 77], ['t_com', S.names.word, 530]];
  await ems.open(BS, S.st);
  for (const [k, label, amount, who] of L) { if (S[k]) continue; const r = await addLine('Transaction', BT, {'Label': label, 'Amount': amount, ...(who ? {'Partner': who} : {})}); c.saved(label, r); S[k] = r.rowId; }
  await c.until(BS, S.st, {'Computed Balance': S.start + 1571.95}, 90);
  for (const [k, label, amount] of L) {
    await c.until(BT, T.need(k), {'Label': label, 'Amount': amount, 'Date': today, 'Statement': S.names.statement1}, 90); let e = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !(e[0] && e[0].Status === 'Posted'); await sleep(1500)) e = await api.related(BT, S[k], 'Journal Entry', ['Number', 'Status', 'Journal']);
    c.ok(`${label}: posted entry of the bank journal`, e.length === 1 && e[0].Status === 'Posted' && e[0].Journal === N.bank_journal, JSON.stringify(e).slice(0, 160)); S[k + 'E'] = (e[0] || {})._rowid;
    const a = Math.abs(amount), plus = {'Account': N.bank, [amount > 0 ? 'Debit' : 'Credit']: a}; await c.lines(INV, S[k + 'E'], 'Items', [{'Account': N.bank, 'Debit': amount > 0 ? a : x => num(x) === 0, 'Credit': amount > 0 ? x => num(x) === 0 : a}, {'Account': N.bank_suspense, 'Debit': amount > 0 ? x => num(x) === 0 : a, 'Credit': amount > 0 ? a : x => num(x) === 0}], {exact: false, secs: 40});
  }
}, {limit: 700});

// ═══ part 3
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const B = T.from('E2E-FIN-01'), N = B.names, BT = 'Bank Transactions', INV = 'Invoices';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, since, more = [], secs = 90) => { for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim(); if ((!/^no run/.test(o) && !/\| running \|/.test(o)) || Date.now() - t0 > secs * 1000) return o; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' ')); return p; };
// tick rows of the open list and press a button above them
const tick = async ids => { const p = ems.page; for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 20000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(250); } return Number((await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1] || 0); };
const above = async name => { const b = ems.page.locator('.customButtonsCon:visible').last().getByText(name, {exact: true}).first(); await b.click(); await sleep(1200); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); let t = ''; if (await w.count()) { t = (await w.innerText()).replace(/\s+/g, ' '); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|No)\s*$/}).filter({hasText: /\S/}).last().click(); } await ems.idle(900, 8000); return t; };
const lines = [['t_adv', /has this amount and was not at the bank yet/, () => [{'Kind': 'Payment', 'Payment': S.advNo, 'Status': 'To Apply'}]], ['t_k3', /300\.00 of the 432\.00 still to pay/, () => [{'Kind': 'Document', 'Document': S.k3No, 'Status': 'To Apply'}]], ['t_two', /add up to exactly this amount/, () => [{'Kind': 'Document', 'Document': S.k1No}, {'Kind': 'Document', 'Document': S.k2No}]], ['t_giro', /has this amount and was not at the bank yet/, () => [{'Kind': 'Payment', 'Payment': S.billPayNo}]], ['t_charge', /^Bank Charges/, () => [{'Kind': 'Write-off', 'Account': /^631300/}]], ['t_hibah', /^Interest Received/, () => [{'Kind': 'Write-off', 'Account': /^520300/}]]];
await T.step(4, async c => {
  T.need('t_com'); S.advNo = (await api.get('Payments', S.advance, ['Number'])).Number; S.billPayNo = (await api.get('Payments', S.billPay, ['Number'])).Number;
  for (const [k, text, want] of lines) { await c.until(BT, S[k], {'Proposal': text, 'Is Reconciled': 'off'}, 90); await c.lines(BT, S[k], 'Bank Reconciliation Lines', want(), {secs: 90}); }
  for (const [k, no] of [['t_adv', S.advNo], ['t_giro', S.billPayNo], ['t_two', S.k1No], ['t_two', S.k2No], ['t_k3', S.k3No]]) c.has(`${k} names it`, (await api.get(BT, S[k], ['Proposal'])).Proposal, no);
  await c.until(BT, S.t_com, {'Proposal': new RegExp('^' + S.names.commission)}, 90); await c.lines(BT, S.t_com, 'Bank Reconciliation Lines', [{'Kind': 'Write-off', 'Account': N.sales}, {'Kind': 'Write-off', 'Account': /^470200/, 'Amount': 39.26}], {secs: 90});
  await c.until(BT, S.t_trf, {'Proposal': /Nothing open of this partner has or adds up to this amount/}, 90); await c.lines(BT, S.t_trf, 'Bank Reconciliation Lines', []); await c.until(BT, S.t_unknown, {'Proposal': /partner is not known/, 'Partner': ''}, 90); await c.lines(BT, S.t_unknown, 'Bank Reconciliation Lines', []);
  await ems.list(BT, 'To Reconcile'); await ems.page.locator('.sheetViewTable .control-rowHead.row-0').first().waitFor({timeout: 40000}); await sleep(800); const seen = (await ems.listRows(S.names.statement1)).map(x => x.Label); for (const l of ['TRF ADVANCE', `PAYMENT ${S.k3No}`, 'TRF INVOICES', 'GIRO', 'SERVICE CHARGE DEC', 'HIBAH DEC', 'TRF', 'UNKNOWN DEPOSIT 7788', S.names.word]) c.ok(`"${l}" stands in To Reconcile`, seen.includes(l), seen.length + ' rows');
}, {limit: 400});
await T.step(5, async c => {
  if ((await api.get(BT, T.need('t_adv'), ['Is Reconciled']))['Is Reconciled'] !== 'on') { await ems.open(BT, S.t_adv, 'To Reconcile'); await press(c, 'Validate'); } await c.until(BT, S.t_adv, {'Is Reconciled': 'on', 'Residual Amount': zero}, 120);
  const six = ['t_k3', 't_two', 't_giro', 't_charge', 't_hibah', 't_com'].map(k => T.need(k)); const since = clock(); let ticked = 0;
  if ((await api.get(BT, S.t_com, ['Is Reconciled']))['Is Reconciled'] !== 'on') { await ems.list(BT, 'To Reconcile'); await ems.listRows(S.names.statement1); ticked = await tick(six); c.eq('rows ticked', ticked, 6); const w = await above('Validate'); c.saw('window: ' + (w || 'none')); }
  for (const id of six) await c.until(BT, id, {'Is Reconciled': 'on', 'Residual Amount': zero}, 180);
  if (ticked) { const m = await said('6b2b268df628c04aa3249994', since); S.listMessage = m.slice(0, 400); c.ok('the message counts 6 transactions', /\b6 bank transactions? (were |are )?reconciled/i.test(m), m); }
  for (const k of ['advance', 'billPay']) await c.until('Payments', S[k], {'At the Bank': /^yes/i}, 90);
  await c.until(INV, S.k1, {'Payment Status': 'Paid', 'Amount Due': zero}, 90); await c.until(INV, S.k2, {'Payment Status': 'Paid', 'Amount Due': zero}, 90); await c.until(INV, S.k3, {'Payment Status': 'Partially Paid', 'Amount Due': 132}, 90);
  // the suspense item stays on the entry with 0.00 on both sides (worksheets/39-bank-reconciliation.md); what counts are the items that carry money
  const money = async (label, id, want) => { let l; for (const t0 = Date.now(); ; await sleep(1500)) { l = (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)); if ((l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k))) || Date.now() - t0 > 40000) break; } c.ok(label, l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); };
  const bank = new RegExp('^' + N.bank.slice(0, 6)); await money('12.00 stands on 631300', S.t_chargeE, [[bank, 0, 12], [/^631300/, 12, 0]]); await money('3.45 stands on 520300', S.t_hibahE, [[bank, 3.45, 0], [/^520300/, 0, 3.45]]);
}, {limit: 600});

// ═══ part 4
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const B = T.from('E2E-FIN-01'), N = B.names, BT = 'Bank Transactions', INV = 'Invoices', RL = 'Reconciliation Lines';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' ')); return p; };
// the items of an entry, each read from its own record (a list of related records leaves out the taxes)
const items = async id => { const o = []; for (const x of await api.related(INV, id, 'Items', ['Account'])) o.push(await api.get('Journal Items', x._rowid, ['Account', 'Debit', 'Credit', 'Taxes', 'Tax Grids', 'Originator Tax', 'Base Amount'])); return o; };
const money = async (label, id, want) => { let l; for (const t0 = Date.now(); ; await sleep(1500)) { l = (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)); if ((l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k))) || Date.now() - t0 > 40000) break; } c.ok(label, l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); };
const rx = name => new RegExp('^' + name.slice(0, 6)), bank = rx(N.bank), sales = rx(N.sales);
await T.step(6, async c => {
  await c.until(BT, T.need('t_com'), {'Is Reconciled': 'on'}, 90); const e = await items(S.t_comE), k = await items(S.k1), of = (l, r) => l.find(x => r.test(x.Account)) || {};
  const inc = of(e, sales), tax = of(e, /^470200/), kInc = of(k, sales), kTax = of(k, /^470200/);
  c.eq('income', inc.Credit, 490.74); c.eq('its Taxes', inc.Taxes, '8% S'); c.ok('its Tax Grids', !!inc['Tax Grids'] && inc['Tax Grids'] === kInc['Tax Grids'], `${inc['Tax Grids']} (invoice K1: ${kInc['Tax Grids']})`);
  c.eq('tax', tax.Credit, 39.26); c.eq('its Originator Tax', tax['Originator Tax'], '8% S'); c.ok('its Base Amount', Math.abs(num(tax['Base Amount'])) === 490.74 && Math.sign(num(tax['Base Amount'])) === Math.sign(num(kTax['Base Amount'])), `${tax['Base Amount']} (invoice K1: ${kTax['Base Amount']})`); c.ok('its Tax Grids', !!tax['Tax Grids'] && tax['Tax Grids'] === kTax['Tax Grids'], `${tax['Tax Grids']} (invoice K1: ${kTax['Tax Grids']})`);
  c.eq('together', num(inc.Credit) + num(tax.Credit), 530); await ems.open(INV, S.t_comE, 'Journal Entries'); await ems.tab('Journal Items'); let r = []; for (const t0 = Date.now(); Date.now() - t0 < 20000 && r.length < 3; await sleep(1000)) r = await ems.rows('Items'); c.ok('both items on the screen', r.some(x => num(x.Credit) === 490.74) && r.some(x => num(x.Credit) === 39.26), r.map(x => `${x.Account} ${x.Credit}`).join(' ; '));
}, {limit: 150});

// ═══ part 5
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const B = T.from('E2E-FIN-01'), N = B.names, BT = 'Bank Transactions', INV = 'Invoices', RL = 'Reconciliation Lines';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' ')); return p; };
const money = async (c, label, id, want) => { let l; for (const t0 = Date.now(); ; await sleep(1500)) { l = (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)); if ((l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k))) || Date.now() - t0 > 40000) break; } c.ok(label, l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); };
// the picker of a new line sometimes stays empty while the page behind it is drawn anew: then the form is opened once more, as a person does
const newLine = async (btn, child, values) => { for (let turn = 0; ; turn++) { const b = ems.page.locator('button').filter({hasText: new RegExp('^\\s*' + btn + '\\s*$')}).first(); await b.waitFor({timeout: 20000}); await b.scrollIntoViewIfNeeded(); await b.click(); await ems.page.waitForSelector('.workSheetNewRecord', {timeout: 12000}); await ems.idle(700, 6000); try { await ems.fill(values, {ws: child}); } catch (e) { if (turn || !/It offers: (nothing|No matching)/.test(e.message)) throw e; await ems.cancelNew(); await sleep(4000); await ems.reload(); continue; } const r = await ems.submit(); await ems.idle(500, 4000); return r; } };
const poll4 = async (read, secs) => { for (const t0 = Date.now(); ; await sleep(1000)) { const v = await read().catch(() => 0); if (v || Date.now() - t0 > secs * 1000) return v; } };
const rx = name => new RegExp('^' + name.slice(0, 6)), of = async id => (await api.related(BT, id, 'Bank Reconciliation Lines', ['Kind', 'Label', 'Amount', 'Status']));
await T.step(7, async c => {
  const id = T.need('t_trf'); await ems.open(BT, id, 'To Reconcile'); let l = await of(id);
  if (!l.length) { const r = await newLine('Line', RL, {'Kind': 'Document', 'Document': S.k4No, 'Amount': 100}); c.saved('line for K4', r); }
  if (l.length < 2 && (await api.get(BT, id, ['Is Reconciled']))['Is Reconciled'] !== 'on') { await ems.reload(); const r = await newLine('Line', RL, {'Kind': 'Write-off', 'Account': '631300 Bank Charges', 'Amount': -0.5, 'Label': 'Fee kept by the bank'}); c.saved('line for the fee', r); }
  await c.lines(BT, id, 'Bank Reconciliation Lines', [{'Kind': 'Document', 'Document': S.k4No, 'Amount': 100}, {'Kind': 'Write-off', 'Account': /^631300/, 'Amount': -0.5, 'Label': 'Fee kept by the bank'}], {secs: 90});
  if ((await api.get(BT, id, ['Is Reconciled']))['Is Reconciled'] !== 'on') { await sleep(6000); await ems.reload(); await press(c, 'Validate'); }
  await c.until(BT, id, {'Is Reconciled': 'on', 'Residual Amount': zero, 'Message': ''}, 120); await c.until(INV, S.k4, {'Payment Status': 'Paid', 'Amount Due': zero}, 90);
  await money(c, 'entry: 99.50 in the bank, 0.50 charges, 100.00 off the customer', S.t_trfE, [[rx(N.bank), 99.5, 0], [/^631300/, 0.5, 0], [/^220100/, 0, 100]]);
}, {limit: 330});
await T.step(8, async c => {
  const id = T.need('t_unknown'); for (const x of await of(id)) c.saw(`a line was left: ${x.Kind} ${x.Amount}`); await ems.open(BT, id, 'To Reconcile');
  await ems.press('Validate'); await c.until(BT, id, {'Message': /Add the lines this transaction pays, then press Validate/i, 'Is Reconciled': 'off'}, 90);
  await ems.reload(); let r = await newLine('Line', RL, {'Kind': 'Write-off', 'Amount': 77}); c.refused('write-off without an account', r, /Account/i); if (!r.rowId) await ems.cancelNew(); c.eq('lines of the transaction', (await of(id)).length, 0);
  r = await newLine('Line', RL, {'Kind': 'Document', 'Document': S.k3No, 'Amount': 100}); c.saved('line of 100.00 for K3', r); S.wrongLine = r.rowId; await sleep(6000); await ems.reload(); await ems.press('Validate');
  const g = await c.until(BT, id, {'Message': x => /100\.00/.test(x) && /77\.00/.test(x), 'Is Reconciled': 'off'}, 90); S.tooMuch = g.Message; await c.rec(INV, S.k3, {'Amount Due': 132});
  await ems.open(RL, S.wrongLine); await press(c, 'Remove Line'); let l; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { l = await of(id); if (!l.length) break; } c.eq('lines after Remove Line', l.length, 0);
  await ems.open(BT, id, 'To Reconcile'); await press(c, 'Propose Again'); await sleep(9000); await c.until(BT, id, {'Proposal': /partner is not known/i, 'Is Reconciled': 'off', 'Residual Amount': 77}, 90); c.eq('lines after Propose Again', (await of(id)).length, 0);
  await ems.list(BT, 'To Reconcile'); await ems.listRows(S.names.statement1); await ems.page.locator('.sheetViewTable .control-rowHead.row-0').first().waitFor({timeout: 40000}); const n = await poll4(() => ems.page.locator(`.sheetViewTable .row-id-${id}`).count(), 15); c.ok('it stays in To Reconcile', n > 0, `${n} cells of its row in the list`); c.saw('Message now: ' + (await api.get(BT, id, ['Message'])).Message);
}, {limit: 400});
await T.step(9, async c => { await ems.open(BT, T.need('t_adv')); await c.form({'Amount': 500, 'Label': 'TRF ADVANCE'}); for (const f of ['Amount', 'Date', 'Label', 'Partner']) { const s = await ems.state(f), box = await (await ems.item(f)).loc.locator('.controlDisabled').count(); c.eq(`${f} is closed`, s.shown && (s.readonly || box > 0), true); } /* ems.state calls a closed text box open */ }, {limit: 100});

// ═══ part 6
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const B = T.from('E2E-FIN-01'), N = B.names, BS = 'Bank Statements', BT = 'Bank Transactions', INV = 'Invoices', RM = 'Reconciliation Models', today = T.day(0);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, rx = name => new RegExp('^' + name.slice(0, 6));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' ')); return p; };
const money = async (c, label, id, want) => { let l; for (const t0 = Date.now(); ; await sleep(1500)) { l = (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)); if ((l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k))) || Date.now() - t0 > 40000) break; } c.ok(label, l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); };
// the picker of a new line sometimes stays empty while the page behind it is drawn anew: then the form is opened once more, as a person does
const newLine = async (btn, child, values) => { for (let turn = 0; ; turn++) { const b = ems.page.locator('button').filter({hasText: new RegExp('^\\s*' + btn + '\\s*$')}).first(); await b.waitFor({timeout: 20000}); await b.scrollIntoViewIfNeeded(); await b.click(); await ems.page.waitForSelector('.workSheetNewRecord', {timeout: 12000}); await ems.idle(700, 6000); try { await ems.fill(values, {ws: child}); } catch (e) { if (turn || !/It offers: (nothing|No matching)/.test(e.message)) throw e; await ems.cancelNew(); await sleep(4000); await ems.reload(); continue; } const r = await ems.submit(); await ems.idle(500, 4000); return r; } };
// does the record stand in this list? It is searched by a word first, because a long list draws only the rows on the screen; waits until the list has said how many rows it has
const search = async (ws, view, word) => { await ems.list(ws, view); const s = ems.page.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({state: 'visible', timeout: 40000}); if (!(await s.locator('input:visible').count())) { await s.locator('.icon-search').first().click(); await sleep(400); } await s.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000); };
const inView = async (ws, view, id, want, word) => { await search(ws, view, word); const p = ems.page; let n = 0;
  for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(700)) { const total = Number((await p.locator('body').innerText()).match(/Total (\d+) row/)?.[1] ?? -1), drawn = await p.locator('.sheetViewTable .control-rowHead.row-0').count(); if (total < 0 || (total > 0 && !drawn)) continue; n = await p.locator(`.sheetViewTable .row-id-${id}`).count(); if ((n > 0) === want || Date.now() - t0 > 12000) break; } return n > 0; };
await T.step(10, async c => {
  const id = T.need('t_two'), two = [{'Kind': 'Document', 'Document': S.k1No}, {'Kind': 'Document', 'Document': S.k2No}];
  if ((await api.get(BT, id, ['Is Reconciled']))['Is Reconciled'] === 'on' && !S.undone) { await ems.open(BT, id); const p = await press(c, 'Unreconcile'); c.ok('it asks first', !!p.window, p.window || 'no window'); S.undone = 'yes';
    await c.until(INV, S.k1, {'Payment Status': 'Not Paid', 'Amount Due': 108}, 90); await c.until(INV, S.k2, {'Payment Status': 'Not Paid', 'Amount Due': 216}, 90); await c.until(BT, id, {'Is Reconciled': 'off', 'Residual Amount': 324}, 90); await c.lines(BT, id, 'Bank Reconciliation Lines', two.map(x => ({...x, 'Status': 'To Apply'})), {secs: 90}); }
  if ((await api.get(BT, id, ['Is Reconciled']))['Is Reconciled'] !== 'on') { await ems.open(BT, id); await press(c, 'Validate'); }
  await c.until(BT, id, {'Is Reconciled': 'on', 'Residual Amount': zero}, 120); await c.lines(BT, id, 'Bank Reconciliation Lines', two.map(x => ({...x, 'Status': 'Applied'})), {secs: 90});
  for (const k of ['k1', 'k2']) await c.until(INV, S[k], {'Payment Status': 'Paid', 'Amount Due': zero}, 90);
}, {limit: 330});
await T.step(11, async c => {
  await ems.open(BS, T.need('st')); for (const [k, label, amount] of [['l_a', 'LINE A', -4], ['l_b', 'LINE B', 1], ['l_c', 'LINE C', 21.6]]) if (!S[k]) { const r = await newLine('Transaction', BT, {'Label': label, 'Amount': amount}); c.saved(label, r); S[k] = r.rowId; }
  const e = {}; for (const k of ['l_a', 'l_b', 'l_c']) { for (const t0 = Date.now(); Date.now() - t0 < 60000 && !e[k]; await sleep(1500)) { const x = (await api.related(BT, S[k], 'Journal Entry', ['Status']))[0]; if (x && x.Status === 'Posted') e[k] = x._rowid; } await c.until(BT, S[k], {'Proposal': /\S/}, 90); }
  const once = async (k, button, opt) => { if ((await api.get(BT, S[k], ['Is Reconciled']))['Is Reconciled'] === 'on') return; await ems.open(BT, S[k]); await press(c, button, opt); };
  await once('l_a', 'Bank Charges'); await once('l_b', 'Interest'); await once('l_c', 'Write Off', {fill: {'Write off as': S.names.commission}});
  for (const k of ['l_a', 'l_b', 'l_c']) await c.until(BT, S[k], {'Is Reconciled': 'on', 'Residual Amount': zero}, 120);
  await money(c, 'LINE A: 4.00 on 631300', e.l_a, [[rx(N.bank), 0, 4], [/^631300/, 4, 0]]); await money(c, 'LINE B: 1.00 on 520300', e.l_b, [[rx(N.bank), 1, 0], [/^520300/, 0, 1]]); await money(c, 'LINE C: 20.00 income and 1.60 tax', e.l_c, [[rx(N.bank), 21.6, 0], [rx(N.sales), 0, 20], [/^470200/, 0, 1.6]]);
}, {limit: 420});
await T.step(12, async c => {
  const end = S.start + 1590.55, r = await ems.edit(BS, T.need('st'), {'Ending Balance': end.toFixed(2)}); if (num((await api.get(BS, S.st, ['Ending Balance']))['Ending Balance']) !== end) c.saved('Ending Balance', r);
  await c.until(BS, S.st, {'Computed Balance': end, 'Ending Balance': end, 'Is Complete': /^yes/i, 'Problem': ''}, 90); await ems.reload(); await c.form({'Computed Balance': end, 'Is Complete': /^yes/i});
  c.eq('it stands in the view With a Problem', await inView(BS, 'With a Problem', S.st, false, S.names.statement1), false); c.eq('it stands in the view All', await inView(BS, 'All', S.st, true, S.names.statement1), true);
  await c.until('Chart of Accounts', B.acc_bank_suspense, {'Balance': S.suspense0 - 77}, 120);
}, {limit: 300});
await T.step(13, async c => {
  const r = await ems.edit(RM, T.need('commission'), {'Active': 'off'}); if ((await api.get(RM, S.commission, ['Active'])).Active !== 'off') c.saved('Active off', r); await c.until(RM, S.commission, {'Active': 'off'}, 90);
  c.eq('in the view Reconciliation Models', await inView(RM, 'Reconciliation Models', S.commission, false, S.names.commission), false); c.eq('in the view Archived', await inView(RM, 'Archived', S.commission, true, S.names.commission), true);
}, {limit: 150});
