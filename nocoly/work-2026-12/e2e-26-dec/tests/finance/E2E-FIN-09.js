// ═══ part 1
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
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 60) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); return l; };
// does the record stand in this list? It is searched by a word first, because a long list draws only the rows on the screen; waits until the list has said how many rows it has
const search = async (ws, view, word) => { await ems.list(ws, view); const s = ems.page.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({state: 'visible', timeout: 40000}); if (!(await s.locator('input:visible').count())) { await s.locator('.icon-search').first().click(); await sleep(400); } await s.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000); };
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
await T.step(1, async c => {
  if (!S.names || !S.names.cash) {
    for (const k of ['bank', 'cash_box', 'cheques_sent']) S[k + '0'] = await balance(k); const memo = T.name('Petty cash');
    await ems.open(JR, B.bank_journal, 'Journals'); await press(c, 'Transfer Money', {fill: {'Transfer to': N.cash_journal, 'Amount to transfer': 200, 'Transferred on': today, 'Transfer memo': memo}}); S.names = {...(S.names || {}), cash: memo};
  }
  const F = ['Payment Type', 'Amount', 'Date', 'Journal', 'Status', 'Number', 'Memo', 'At the Bank'], l = await poll(() => api.find(PAY, S.names.cash, F), v => v && v.length === 2 && v.every(x => x.Status === 'Paid'), 120) || [];
  c.eq('payments made', l.length, 2); const out = l.find(x => x['Payment Type'] === 'Send') || {}, into = l.find(x => x['Payment Type'] === 'Receive') || {}; S.out = out._rowid; S.into = into._rowid;
  for (const [k, p, j] of [['out of the bank', out, N.bank_journal], ['into the cash box', into, N.cash_journal]]) { c.eq(`${k}: amount`, p.Amount, 200); c.eq(`${k}: journal`, p.Journal, j); c.eq(`${k}: date`, p.Date, today); c.eq(`${k}: status`, p.Status, 'Paid'); }
  const eo = (await poll(() => api.related(PAY, T.need('out'), 'Journal Entry', ['Number'])))[0], ei = (await poll(() => api.related(PAY, T.need('into'), 'Journal Entry', ['Number'])))[0];
  await money(c, 'entry out of the bank', eo._rowid, [[/^210700/, 200, 0], [rx(N.bank), 0, 200]]); await money(c, 'entry into the cash box', ei._rowid, [[rx(N.cash_box), 200, 0], [/^210700/, 0, 200]]);
  const m = await poll(async () => [...await itemsOf(eo._rowid), ...await itemsOf(ei._rowid)].filter(x => /^210700/.test(x.Account)).map(x => x['Matching #']), v => v && v.length === 2 && v[0] && v[0] === v[1], 60) || []; c.ok('both items on 210700 carry one matching number', m.length === 2 && !!m[0] && m[0] === m[1], m.join(' / '));
  await c.until(COA, B.acc_bank, {'Balance': r2(S.bank0 - 200)}, 90); await c.until(COA, B.acc_cash_box, {'Balance': r2(S.cash_box0 + 200)}, 60);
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
  await doc(c, 'bill', {Type: 'Vendor Bill', partner: S.names.cat, journal: N.purchase_journal, ref: 'CR-1'}, [{'Label': 'Paint for the office', 'Quantity': 1, 'Unit Price': 150, 'Account': N.office_costs}], 'Bills', 150, B.code_pfx_purchase_journal);
  if ((await api.get(INV, S.bill, ['Payment Status']))['Payment Status'] !== 'Paid') { S.sent1 = await balance('cheques_sent'); S.bank1 = await balance('bank'); await ems.open(INV, S.bill, 'Bills'); await press(c, 'Pay', {fill: {'Payment Method': `Cheque (${N.bank_journal})`, 'Payment Date': today}}); }
  await c.until(INV, S.bill, {'Payment Status': 'Paid', 'Amount Due': zero}, 120); S.cheque = (await poll(() => api.related(INV, S.bill, 'Payments', ['Number'])))[0]._rowid;
  await c.until(PAY, S.cheque, {'Payment Type': 'Send', 'Amount': 150, 'Status': 'Paid', 'Journal': N.bank_journal, 'Payment Method': /^Cheque/}, 60); const e = (await poll(() => api.related(PAY, S.cheque, 'Journal Entry', ['Number'])))[0];
  await money(c, 'entry of the cheque', e._rowid, [[/^440100/, 150, 0], [rx(N.cheques_sent), 0, 150]]); await c.until(COA, B.acc_cheques_sent, {'Balance': r2(S.sent1 - 150)}, 90); await c.rec(COA, B.acc_bank, {'Balance': S.bank1});
}, {limit: 420});
await T.step(4, async c => {
  const no = async id => (await api.get(PAY, id, ['Number'])).Number; S.outNo = await no(T.need('out')); S.chequeNo = await no(T.need('cheque')); S.intoNo = await no(T.need('into'));
  for (const id of [S.out, S.cheque]) await c.until(PAY, id, {'At the Bank': /^Not yet/i}, 60);
  c.eq('the cheque in Not at the Bank Yet - Vendors', await inView(PAY, 'Not at the Bank Yet - Vendors', S.cheque, true, S.chequeNo), true); c.eq('the cheque in Waiting for the Bank', await inView(PAY, 'Waiting for the Bank', S.cheque, true, S.chequeNo), true); c.eq('the 200.00 drawn in Waiting for the Bank', await inView(PAY, 'Waiting for the Bank', S.out, true, S.outNo), true);
  c.saw('Partner Type of the 200.00: ' + (await api.get(PAY, S.out, ['Partner Type']))['Partner Type'] + '; in Not at the Bank Yet - Vendors: ' + await inView(PAY, 'Not at the Bank Yet - Vendors', S.out, true, S.outNo));
}, {limit: 240});
