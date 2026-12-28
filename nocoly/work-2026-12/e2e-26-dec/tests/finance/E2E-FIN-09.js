// ═══ part 1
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
const itemsOf = async id => { const o = []; for (const x of await api.related(INV, id, 'Items', ['Account'])) o.push(await api.get('Journal Items', x._rowid, ['Account', 'Debit', 'Credit', 'Matching #'])); return o; };
// the amounts are this repeat's own (some sen more than 200.00, 150.00 and 132.00): payments of an earlier repeat may still be open in the same bank journal, and with the same amount the app would rightly ask which one is meant
if (!S.sen) S.sen = 1 + Math.floor(Math.random() * 98); const X = S.sen / 100, CASH = r2(200 + X), CHQ = r2(150 + X), F1 = r2(132 + X), LEFT = r2(CHQ + CASH + 5.5 - F1 - 1.25), LEFT2 = r2(LEFT - 88 + 1), two = v => v.toFixed(2).replace('.', '\\.');
await T.step(1, async c => {
  if (!S.names || !S.names.cash) {
    for (const k of ['bank', 'cash_box', 'cheques_sent']) S[k + '0'] = await balance(k); const memo = T.name('Petty cash');
    await ems.open(JR, B.bank_journal, 'Journals'); await press(c, 'Transfer Money', {fill: {'Transfer to': N.cash_journal, 'Amount to transfer': CASH, 'Transferred on': today, 'Transfer memo': memo}}); S.names = {...(S.names || {}), cash: memo};
  }
  const F = ['Payment Type', 'Amount', 'Date', 'Journal', 'Status', 'Number', 'Memo', 'At the Bank'], l = await poll(async () => (await api.find(PAY, S.names.cash, F)).filter(x => String(x.Memo).endsWith(S.names.cash)), v => v && v.length === 2 && v.every(x => x.Status === 'Paid'), 120) || [];
  c.eq('payments made', l.length, 2); const out = l.find(x => x['Payment Type'] === 'Send') || {}, into = l.find(x => x['Payment Type'] === 'Receive') || {}; S.out = out._rowid; S.into = into._rowid;
  for (const [k, p, j] of [['out of the bank', out, N.bank_journal], ['into the cash box', into, N.cash_journal]]) { c.eq(`${k}: amount`, p.Amount, CASH); c.eq(`${k}: journal`, p.Journal, j); c.eq(`${k}: date`, p.Date, today); c.eq(`${k}: status`, p.Status, 'Paid'); }
  const eo = (await poll(() => api.related(PAY, T.need('out'), 'Journal Entry', ['Number'])))[0], ei = (await poll(() => api.related(PAY, T.need('into'), 'Journal Entry', ['Number'])))[0];
  await money(c, 'entry out of the bank', eo._rowid, [[/^210700/, CASH, 0], [rx(N.bank), 0, CASH]]); await money(c, 'entry into the cash box', ei._rowid, [[rx(N.cash_box), CASH, 0], [/^210700/, 0, CASH]]);
  const m = await poll(async () => [...await itemsOf(eo._rowid), ...await itemsOf(ei._rowid)].filter(x => /^210700/.test(x.Account)).map(x => x['Matching #']), v => v && v.length === 2 && v[0] && v[0] === v[1], 90) || []; c.ok('both items on 210700 carry one matching number', m.length === 2 && !!m[0] && m[0] === m[1], m.join(' / '));
  await c.until(COA, B.acc_bank, {'Balance': r2(S.bank0 - CASH)}, 90); await c.until(COA, B.acc_cash_box, {'Balance': r2(S.cash_box0 + CASH)}, 90);
}, {limit: 420});
await T.step(2, async c => {
  await ems.open(JR, B.bank_journal, 'Journals'); await ems.press('Transfer Money', {confirm: false}); await ems.idle(700, 5000);
  const own = await Till.offers('Transfer to', N.bank_journal), other = await Till.offers('Transfer to', N.cash_journal); c.ok('the cash journal is offered', other.includes(N.cash_journal), other.slice(0, 4).join(', ')); c.ok('the journal itself is not offered', !own.includes(N.bank_journal), own.slice(0, 4).join(', ') || 'nothing');
  const n0 = (await api.find(PAY, '', ['Amount'], {where: {'Journal': B.cash_journal}, pageSize: 200})).length, since = clock(); await ems.fill({'Transfer to': N.cash_journal, 'Amount to transfer': 0, 'Transferred on': today}); const r = await ems.submit(); let says = errs(r);
  if (!/above zero/i.test(says)) says += ' ' + await said('6b2b9e9afde3866cd82ec2b6', since); c.ok('it says "The amount must be above zero."', /The amount must be above zero/i.test(says), says.slice(0, 300)); await ems.cancelNew().catch(() => {}); await sleep(6000);
  c.eq('payments of the cash journal after it', (await api.find(PAY, '', ['Amount'], {where: {'Journal': B.cash_journal}, pageSize: 200})).length, n0);
}, {limit: 240});
await T.step(3, async c => {
  await partner(c, 'cat', 'Cat Rumah');
  await doc(c, 'bill', {Type: 'Vendor Bill', partner: S.names.cat, journal: N.purchase_journal, ref: 'CR-1'}, [{'Label': 'Paint for the office', 'Quantity': 1, 'Unit Price': CHQ, 'Account': N.office_costs}], 'Bills', CHQ, B.code_pfx_purchase_journal);
  if ((await api.get(INV, S.bill, ['Payment Status']))['Payment Status'] !== 'Paid') { S.sent1 = await balance('cheques_sent'); S.bank1 = await balance('bank'); await ems.open(INV, S.bill, 'Bills'); await payWith(c, {'Payment Method': `Cheque (${N.bank_journal})`, 'Payment Date': today}); }
  await c.until(INV, S.bill, {'Payment Status': 'Paid', 'Amount Due': zero}, 120); S.cheque = (await poll(() => api.related(INV, S.bill, 'Payments', ['Number'])))[0]._rowid;
  await c.until(PAY, S.cheque, {'Payment Type': 'Send', 'Amount': CHQ, 'Status': 'Paid', 'Journal': N.bank_journal, 'Payment Method': /^Cheque/}, 90); const e = (await poll(() => api.related(PAY, S.cheque, 'Journal Entry', ['Number'])))[0];
  await money(c, 'entry of the cheque', e._rowid, [[/^440100/, CHQ, 0], [rx(N.cheques_sent), 0, CHQ]]); await c.until(COA, B.acc_cheques_sent, {'Balance': r2(S.sent1 - CHQ)}, 90); await c.rec(COA, B.acc_bank, {'Balance': S.bank1});
}, {limit: 420});
await T.step(4, async c => {
  const no = async id => (await api.get(PAY, id, ['Number'])).Number; S.outNo = await no(T.need('out')); S.chequeNo = await no(T.need('cheque')); S.intoNo = await no(T.need('into'));
  for (const id of [S.out, S.cheque]) await c.until(PAY, id, {'At the Bank': /^Not yet/i}, 90);
  c.eq('the cheque in Not at the Bank Yet - Vendors', await inView(PAY, 'Not at the Bank Yet - Vendors', S.cheque, true, S.chequeNo), true); c.eq('the cheque in Waiting for the Bank', await inView(PAY, 'Waiting for the Bank', S.cheque, true, S.chequeNo), true); c.eq('the 200.00 drawn in Waiting for the Bank', await inView(PAY, 'Waiting for the Bank', S.out, true, S.outNo), true);
  c.saw('Partner Type of the 200.00: ' + (await api.get(PAY, S.out, ['Partner Type']))['Partner Type'] + '; in Not at the Bank Yet - Vendors: ' + await inView(PAY, 'Not at the Bank Yet - Vendors', S.out, true, S.outNo));
}, {limit: 240});

// ═══ part 2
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
const LAY = 'Bank File Layouts', fs = process.getBuiltinModule('fs'), dmy = today.split('-').reverse().join('/');
// tick rows of the open list and press a button above them
const tick = async ids => { const p = ems.page; for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 20000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(250); } return Number((await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1] || 0); };
const above = async name => { const b = ems.page.locator('.customButtonsCon:visible').last().getByText(name, {exact: true}).first(); await b.click(); await sleep(1200); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); let t = ''; if (await w.count()) { t = (await w.innerText()).replace(/\s+/g, ' '); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|No)\s*$/}).filter({hasText: /\S/}).last().click(); } await ems.idle(900, 8000); return t; };
const csv = (name, rows) => { const f = `${ems.dir}/${T.id}-${T.mark || 'r1'}-${name}`; fs.writeFileSync(f, rows.map(r => r.join(',')).join('\r\n') + '\r\n'); return f; };
// a file into an attachment field: Add files › Local
const attach = async (field, file) => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Add files').first().click(); const pop = ems.page.locator('.UploadFilesTriggerPanel:visible').last(); await pop.waitFor({timeout: 10000}); const base = file.split('/').pop();
  const [fc] = await Promise.all([ems.page.waitForEvent('filechooser', {timeout: 15000}), pop.getByText(/^\s*Local\s*$/).last().click()]); await fc.setFiles(file); await pop.getByText(base).first().waitFor({timeout: 30000}); await ems.idle(1500, 20000); await pop.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1000); };
const load = async (c, want, secs = 120) => { await ems.open(BS, S.st2, 'All'); await press(c, 'Load File'); return (await c.until(BS, S.st2, {'Load Result': want}, secs))['Load Result']; };
// the amounts are this repeat's own (some sen more than 200.00, 150.00 and 132.00): payments of an earlier repeat may still be open in the same bank journal, and with the same amount the app would rightly ask which one is meant
if (!S.sen) S.sen = 1 + Math.floor(Math.random() * 98); const X = S.sen / 100, CASH = r2(200 + X), CHQ = r2(150 + X), F1 = r2(132 + X), LEFT = r2(CHQ + CASH + 5.5 - F1 - 1.25), LEFT2 = r2(LEFT - 88 + 1), two = v => v.toFixed(2).replace('.', '\\.');
await T.step(5, async c => {
  if (S.layout) return c.ok('the layout is there', true);
  await fresh(LAY, 'Bank File Layouts'); await ems.fill({'Name': T.name('bank CSV'), 'Journal': N.bank_journal, 'Date Format': 'DD/MM/YYYY', 'Text Columns': 'Narrative', 'Money Out Column': 'Out', 'Money In Column': 'In', 'Balance Column': 'Bal', 'Separator': 'Comma'});
  let r = await ems.submit(); c.refused('without a Date Column', r, /Give the column of the date/i);
  await ems.fill({'Date Column': 'Posted', 'Money Out Column': '', 'Money In Column': ''}); r = await ems.submit(); c.refused('without the columns of the amounts', r, /Give the columns of money out and money in, or the column of the amount/i);
  c.eq('layouts stored so far', (await api.find(LAY, T.name('bank CSV'), ['Name'])).filter(x => x.Name === T.name('bank CSV')).length, 0);
  await ems.fill({'Money Out Column': 'Out', 'Money In Column': 'In'}); r = await ems.submit(); c.saved('everything filled', r); S.layout = r.rowId; S.names = {...S.names, layout: T.name('bank CSV')};
  await c.until(LAY, S.layout, {'Name': S.names.layout, 'Journal': N.bank_journal, 'Date Column': 'Posted', 'Date Format': 'DD/MM/YYYY', 'Text Columns': 'Narrative', 'Money Out Column': 'Out', 'Money In Column': 'In', 'Balance Column': 'Bal', 'Separator': 'Comma', 'Active': 'on'}, 90);
}, {limit: 200});
await T.step(6, async c => {
  T.need('layout'); T.need('chequeNo'); await partner(c, 'usaha', 'Syarikat Usaha');
  await doc(c, 'f1', {Type: 'Customer Invoice', partner: S.names.usaha, journal: N.sales_journal, ref: 'F1'}, [{'Label': 'Transport', 'Quantity': 1, 'Unit Price': F1, 'Taxes': '0% NA'}], 'Invoices', F1, B.code_pfx_sales_journal);
  if (S.start === undefined) { let before = await api.find(BS, '', ['Reference', 'Ending Balance'], {where: {'Journal': B.bank_journal}});
    if (!before.length) { const r = await create(BS, {'Reference': T.name('statement 1'), 'Date': today, 'Journal': N.bank_journal, 'Starting Balance': '0.00', 'Ending Balance': '0.00'}, 'All'); c.saved('statement 1, because the journal had none yet (E2E-FIN-04 makes one)', r); await sleep(4000); before = await api.find(BS, '', ['Reference', 'Ending Balance'], {where: {'Journal': B.bank_journal}}); }
    c.ok('a statement stands before it', before.length > 0, before.map(x => x.Reference).join(', ')); S.prevName = before[0].Reference; S.start = num(before[0]['Ending Balance']); }
  const q = S.start, b = x => r2(q - x).toFixed(2); S.rows = [[dmy, 'CHQ 000123', CHQ.toFixed(2), '', b(CHQ)], [dmy, 'CASH DRAWN', CASH.toFixed(2), '', b(CHQ + CASH)], [dmy, `PAYMENT ${S.f1No}`, '', F1.toFixed(2), b(CHQ + CASH - F1)], [dmy, 'SERVICE CHARGE', '5.50', '', b(CHQ + CASH - F1 + 5.5)], [dmy, 'HIBAH', '', '1.25', b(LEFT)]];
  const f = csv('bank1.csv', [['Posted', 'Narrative', 'Out', 'In', 'Bal'], ...S.rows]);
  if (!S.st2) { await fresh(BS, 'All'); await ems.fill({'Reference': T.name('statement 2'), 'Date': today, 'Journal': N.bank_journal}); await attach('Bank File', f); const r = await ems.submit(); c.saved('statement 2', r); S.st2 = r.rowId; S.names = {...S.names, statement2: T.name('statement 2')}; await c.until(BS, S.st2, {'Starting Balance': q, 'Bank File': /bank1/}, 90); }
  const says = await load(c, new RegExp(`5 transactions added.*${two(r2(F1 + 1.25))} in and .*${two(r2(CHQ + CASH + 5.5))} out`)); c.saw(says);
  await c.until(BS, S.st2, {'Starting Balance': q, 'Ending Balance': r2(q - LEFT), 'Computed Balance': r2(q - LEFT), 'Is Complete': /^yes/i, 'Is Valid': /^yes/i, 'Problem': '', 'Previous Statement': S.prevName}, 90);
  const l = await c.lines(BS, S.st2, 'Statement lines', S.rows.map(r => ({'Label': r[1], 'Amount': r[2] ? -Number(r[2]) : Number(r[3]), 'Date': today})), {secs: 90}); S.tx = Object.fromEntries((await api.related(BS, S.st2, 'Statement lines', ['Label'])).map(x => [x.Label, x._rowid]));
}, {limit: 420});
await T.step(7, async c => {
  const t = T.need('tx'), id = w => t[Object.keys(t).find(k => k.startsWith(w))], five = ['CHQ', 'CASH', 'PAYMENT', 'SERVICE', 'HIBAH'].map(id);
  if ((await api.get(BT, id('CHQ'), ['Is Reconciled']))['Is Reconciled'] !== 'on') {
    for (const [w, want] of [['CHQ', {'Kind': 'Payment', 'Payment': S.chequeNo}], ['CASH', {'Kind': 'Payment', 'Payment': S.outNo}], ['PAYMENT', {'Kind': 'Document', 'Document': S.f1No}], ['SERVICE', {'Kind': 'Write-off', 'Account': /^631300/}], ['HIBAH', {'Kind': 'Write-off', 'Account': /^520300/}]]) { await c.until(BT, id(w), {'Proposal': /\S/, 'Is Reconciled': 'off'}, 90); await c.lines(BT, id(w), 'Bank Reconciliation Lines', [want], {secs: 90}); }
    for (const [w, no] of [['CHQ', S.chequeNo], ['CASH', S.outNo], ['PAYMENT', S.f1No]]) c.has(`${w} names it`, (await api.get(BT, id(w), ['Proposal'])).Proposal, no); for (const [w, m] of [['SERVICE', /Bank Charges/], ['HIBAH', /Interest/]]) c.eq(`${w} proposes`, (await api.get(BT, id(w), ['Proposal'])).Proposal, m);
    await ems.list(BT, 'To Reconcile'); await ems.listRows(S.names.statement2); c.eq('rows ticked', await tick(five), 5); c.saw('window: ' + ((await above('Validate')) || 'none'));
  }
  for (const x of five) await c.until(BT, x, {'Is Reconciled': 'on', 'Residual Amount': zero}, 180); await c.until(INV, S.f1, {'Payment Status': 'Paid', 'Amount Due': zero}, 90);
  for (const k of ['cheque', 'out']) await c.until(PAY, S[k], {'At the Bank': /^yes/i}, 90); await c.until(COA, B.acc_cheques_sent, {'Balance': S.sent1}, 90);
}, {limit: 420});
await T.step(8, async c => { const says = await load(c, /nothing was added, its 5 transactions are in this journal already/i); c.saw(says); c.eq('lines of the statement', (await api.related(BS, S.st2, 'Statement lines', ['Label'])).length, 5); await c.rec(BS, S.st2, {'Ending Balance': r2(S.start - LEFT), 'Is Complete': /^yes/i}); }, {limit: 180});

// ═══ part 3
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
const LAY = 'Bank File Layouts', fs = process.getBuiltinModule('fs'), dmy = today.split('-').reverse().join('/'), W = 'Statement lines';
const csv = (name, rows) => { const f = `${ems.dir}/${T.id}-${T.mark || 'r1'}-${name}`; fs.writeFileSync(f, rows.map(r => r.join(',')).join('\r\n') + '\r\n'); return f; };
// a file into an attachment field: Add files › Local
const attach = async (field, file) => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Add files').first().click(); const pop = ems.page.locator('.UploadFilesTriggerPanel:visible').last(); await pop.waitFor({timeout: 10000}); const base = file.split('/').pop();
  const [fc] = await Promise.all([ems.page.waitForEvent('filechooser', {timeout: 15000}), pop.getByText(/^\s*Local\s*$/).last().click()]); await fc.setFiles(file); await pop.getByText(base).first().waitFor({timeout: 30000}); await ems.idle(1500, 20000); await pop.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1000); };
const files = async () => (await api.get(BS, S.st2, ['Bank File']))['Bank File'];
// the statement gets another file, then Load File. Bank File holds one file: the old one is taken off first (bin, then Delete)
const loadNew = async (c, file, want) => { const base = file.split('/').pop().replace(/\.csv$/, '');
  if (!(await files()).includes(base)) { await ems.open(BS, S.st2, 'All'); const {loc} = await ems.item('Bank File'), card = loc.locator('.attachmentFile').first(); await card.waitFor({timeout: 20000}); await card.scrollIntoViewIfNeeded(); await card.hover(); await sleep(500); await loc.locator('.panelBtn.delete').first().click(); await sleep(500); await loc.getByText(/^\s*Delete\s*$/).first().click(); await sleep(900); await attach('Bank File', file); await ems.save(); await poll(files, v => v && v.includes(base), 90); c.has('the file is on the statement', await files(), base); }
  await ems.open(BS, S.st2, 'All'); await press(c, 'Load File'); return (await c.until(BS, S.st2, {'Load Result': want}, 120))['Load Result']; };
const lines = async () => (await api.related(BS, S.st2, W, ['Label', 'Amount'])).length;
// the amounts are this repeat's own (some sen more than 200.00, 150.00 and 132.00): payments of an earlier repeat may still be open in the same bank journal, and with the same amount the app would rightly ask which one is meant
if (!S.sen) S.sen = 1 + Math.floor(Math.random() * 98); const X = S.sen / 100, CASH = r2(200 + X), CHQ = r2(150 + X), F1 = r2(132 + X), LEFT = r2(CHQ + CASH + 5.5 - F1 - 1.25), LEFT2 = r2(LEFT - 88 + 1), two = v => v.toFixed(2).replace('.', '\\.');
await T.step(9, async c => {
  const q = S.start, b = x => r2(q - x).toFixed(2); T.need('st2'); const f = csv('bank2.csv', [['Posted', 'Narrative', 'Out', 'In', 'Bal'], ...S.rows, [dmy, 'DEPOSIT 8800', '', '88.00', b(LEFT - 88)], [dmy, 'STAMP', '1.00', '', b(LEFT2)]]);
  const want = /2 transactions added.*88\.00 in and 1\.00 out.*5 were loaded before and left out/; if (!S.says9) S.says9 = await loadNew(c, f, want); c.eq('Load Result', S.says9, want); await c.lines(BS, S.st2, W, [{'Label': 'DEPOSIT 8800', 'Amount': 88}, {'Label': 'STAMP', 'Amount': -1}], {exact: false, secs: 60}); c.eq('lines of the statement', await lines(), 7);
  await c.until(BS, S.st2, {'Starting Balance': q, 'Ending Balance': r2(q - LEFT2), 'Computed Balance': r2(q - LEFT2), 'Is Complete': /^yes/i, 'Problem': ''}, 90);
}, {limit: 200});
await T.step(10, async c => {
  const f = csv('bank3.csv', [['Name', 'City'], ['Aminah', 'Klang']]); const want = /columns of the layout for this journal are not in the file.*Nothing was loaded/i; if (!S.says10) S.says10 = await loadNew(c, f, want); c.eq('Load Result', S.says10, want);
  await sleep(6000); c.eq('lines of the statement', await lines(), 7); await c.rec(BS, S.st2, {'Ending Balance': r2(S.start - LEFT2), 'Is Complete': /^yes/i});
}, {limit: 200});
await T.step(11, async c => {
  const end = r2(S.start - LEFT2); await ems.edit(BS, T.need('st2'), {'Ending Balance': r2(end + 10).toFixed(2)}, 'All');
  const g = await c.until(BS, S.st2, {'Ending Balance': r2(end + 10), 'Is Complete': /^no/i, 'Problem': /Incorrect ending balance, expected/i}, 90); c.has('the balance expected stands in it', g.Problem.replace(/,(?=\d{3})/g, ''), end.toFixed(2)); c.saw(g.Problem);
  await ems.reload(); await c.form({'Is Complete': /^no/i, 'Problem': /Incorrect ending balance/i}); c.eq('it stands in With a Problem', await inView(BS, 'With a Problem', S.st2, true, S.names.statement2), true);
  await ems.edit(BS, S.st2, {'Ending Balance': end.toFixed(2)}, 'All'); await c.until(BS, S.st2, {'Ending Balance': end, 'Is Complete': /^yes/i, 'Problem': ''}, 90); c.eq('it still stands in With a Problem', await inView(BS, 'With a Problem', S.st2, false, S.names.statement2), false);
}, {limit: 200});
await T.step(12, async c => {
  const end = r2(S.start - LEFT2); if (!S.st3) { const r = await create(BS, {'Reference': T.name('statement 3'), 'Date': today, 'Journal': N.bank_journal, 'Starting Balance': r2(end + 1).toFixed(2)}, 'All'); c.saved('statement 3', r); S.st3 = r.rowId; S.names = {...S.names, statement3: T.name('statement 3')}; } else await ems.edit(BS, S.st3, {'Starting Balance': r2(end + 1).toFixed(2)}, 'All');
  const g = await c.until(BS, S.st3, {'Starting Balance': r2(end + 1), 'Previous Statement': S.names.statement2, 'Previous Ending Balance': end, 'Is Valid': /^no/i, 'Problem': /(starting|initial) balance.*does not match/i}, 90); c.saw(g.Problem); await ems.open(BS, S.st3, 'All'); await c.form({'Is Valid': /^no/i, 'Problem': /(starting|initial) balance.*does not match/i});
  await ems.edit(BS, S.st3, {'Starting Balance': end.toFixed(2)}, 'All'); await c.until(BS, S.st3, {'Starting Balance': end, 'Is Valid': /^yes/i}, 90); c.saw('Problem after it: ' + ((await api.get(BS, S.st3, ['Problem'])).Problem || 'none') + '; Ending Balance: ' + (await api.get(BS, S.st3, ['Ending Balance']))['Ending Balance']);
}, {limit: 200});
await T.step(13, async c => {
  const label = T.name('WRONG LINE'); if (!S.wrong) { S.bank2 = await balance('bank'); const r = await create(BT, {'Label': label, 'Date': today, 'Amount': -9.99, 'Journal': N.bank_journal}, 'All'); c.saved('transaction', r); S.wrong = r.rowId; }
  if (!S.wrongEntry) { const e = await poll(() => api.related(BT, S.wrong, 'Journal Entry', ['Number', 'Status']), v => v && v[0] && v[0].Status === 'Posted', 90); c.eq('its journal entry', (e && e[0] || {}).Status, 'Posted'); S.wrongEntry = e[0]._rowid;
    await money(c, 'entry of 9.99', S.wrongEntry, [[rx(N.bank), 0, 9.99], [rx(N.bank_suspense), 9.99, 0]]); await c.until(COA, B.acc_bank, {'Balance': r2(S.bank2 - 9.99)}, 90); c.eq('it stands in Not on a Statement', await inView(BT, 'Not on a Statement', S.wrong, true, label), true); await ems.open(INV, S.wrongEntry, 'Journal Entries'); await c.form({'Status': 'Posted'}); }
  if ((await api.find(BT, label, ['Label'])).filter(x => x.Label === label).length) { await ems.open(BT, S.wrong, 'Not on a Statement'); const p = await press(c, 'Delete Transaction'); c.has('it asks first', p.window || '', 'journal entry is cancelled'); }
  await c.until(INV, S.wrongEntry, {'Status': /^Cancell?ed$/}, 120); await c.until(COA, B.acc_bank, {'Balance': S.bank2}, 90); c.eq('transactions with this label', (await poll(async () => (await api.find(BT, label, ['Label'])).filter(x => x.Label === label), v => v && !v.length, 90)).length, 0); c.eq('it still stands in Not on a Statement', await inView(BT, 'Not on a Statement', S.wrong, false, label), false);
}, {limit: 300});
await T.step(14, async c => {
  await ems.open(BS, T.need('st2'), 'All'); c.eq('the Journal of a statement with transactions is closed', await Till.fixed('Journal'), true); await c.rec(BS, S.st2, {'Journal': N.bank_journal});
  if ((await api.get(LAY, T.need('layout'), ['Active'])).Active !== 'off') await ems.edit(LAY, S.layout, {'Active': 'off'}, 'Bank File Layouts'); await c.until(LAY, S.layout, {'Active': 'off'}, 90);
  c.eq('the layout stands in Archived', await inView(LAY, 'Archived', S.layout, true, S.names.layout), true); c.eq('the layout stands in Bank File Layouts', await inView(LAY, 'Bank File Layouts', S.layout, false, S.names.layout), false);
}, {limit: 200});
