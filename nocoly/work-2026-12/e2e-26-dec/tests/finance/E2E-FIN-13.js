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
const CONFIRM = '6aa9f89b4f2a99acac043704';
// press a button that must be refused: the reason comes on the form or as a message of the workflow (read from the run history)
const refusedBy = async (c, label, id, view, button, wf, words) => { await ems.open(INV, id, view); const since = clock(), p = await ems.press(button); let says = errs(p); for (let i = 0; i < 12 && !words.test(says); i++) { await sleep(3000); says = errs(p) + ' ' + await said(wf, since, [], 10).catch(() => ''); } c.ok(`${label}: it says why`, words.test(says), (says.match(words) || [says.slice(-300) || 'nothing'])[0]); };
// a draft typed in the form: key, fields beyond type and journal, lines
const draft = async (c, key, more, lines, type = 'Customer Invoice', view = 'Invoices') => { if (S[key]) return; await fresh(INV, view); await ems.fill({'Type': type}); await ems.fill({'Invoice Date': today, 'Journal': type === 'Vendor Bill' ? N.purchase_journal : N.sales_journal, ...more}); if (lines.length) await ems.tab('Invoice Lines'); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
const free = (label, price) => ({'Label': label, 'Quantity': 1, 'Unit Price': price, 'Taxes': '0% NA'});
const PS = new RegExp(`^${B.code_pfx_sales_journal}/${Y}/\\d{5}$`);
const statusOf = async id => (await api.get(INV, id, ['Status'])).Status;
await T.step(1, async c => {
  await partner(c, 'padi', 'Kilang Padi'); await draft(c, 'da', {'Customer / Vendor': S.names.padi, 'Customer Reference': T.name('no line')}, []); await draft(c, 'db', {'Customer Reference': T.name('no customer')}, [free('Bags', 10)]);
  if (await statusOf(S.da) === 'Draft') await refusedBy(c, '(a) without a line', S.da, 'Invoices', 'Confirm', CONFIRM, /Even magicians can't post nothing!/i); if (await statusOf(S.db) === 'Draft') await refusedBy(c, '(b) without a customer', S.db, 'Invoices', 'Confirm', CONFIRM, /The 'Customer' field is required to validate the invoice/i);
  for (const k of ['da', 'db']) { if (await statusOf(S[k]) !== 'Cancelled') { await c.rec(INV, S[k], {'Status': 'Draft', 'Number': /^(Draft)?$/}); await ems.open(INV, S[k], 'Invoices'); await press(c, 'Cancel'); } await c.until(INV, S[k], {'Status': 'Cancelled'}, 90); await sleep(5000); }
}, {limit: 480});
await T.step(2, async c => {
  if (!S.inv15) { await fresh(INV, 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.fill({'Customer / Vendor': S.names.padi, 'Invoice Date': today, 'Journal': N.sales_journal, 'Customer Reference': T.name('due before')}); c.eq('Payment Terms', await Till.chosen('Payment Terms'), ''); await ems.fill({'Due Date': T.day(-1)}); await ems.tab('Invoice Lines'); await ems.addRow('Lines', free('Bags', 15));
    let r = await ems.submit(); c.refused('due the day before', r, /The due date cannot be before the invoice date/i); await ems.fill({'Due Date': today}); r = await ems.submit(); c.saved('due today', r); S.inv15 = r.rowId; }
  await c.until(INV, S.inv15, {'Due Date': today, 'Total': 15, 'Status': 'Draft'}, 90);
}, {limit: 200});
await T.step(3, async c => {
  const id = T.need('inv15'); if (await statusOf(id) === 'Draft') {
    if (!(await api.get(INV, id, ['Recipient Bank']))['Recipient Bank'].includes(N.companyAccount)) { await ems.edit(INV, id, {'Recipient Bank': N.companyAccount}, 'Invoices'); await c.until(INV, id, {'Recipient Bank': new RegExp('^' + N.companyAccount)}, 90); }
    await refusedBy(c, 'untrusted bank account', id, 'Invoices', 'Confirm', CONFIRM, /company bank account[^|]*linked to this invoice is not trusted/i); await c.rec(INV, id, {'Status': 'Draft'});
    await ems.open(INV, id, 'Invoices'); await ems.fill({'Recipient Bank': ''}); await ems.save(); await c.until(INV, id, {'Recipient Bank': ''}, 90); await sleep(5000); await ems.open(INV, id, 'Invoices'); await press(c, 'Confirm'); }
  await c.until(INV, id, {'Status': 'Posted', 'Number': PS}, 120);
}, {limit: 240});
await T.step(4, async c => {
  if (!S.oldcost) { const code = '9' + T.code('old_cost', 5, '0123456789'), r = await create(COA, {'Code': code, 'Account Name': T.name('old cost'), 'Type': 'Expenses'}, COA); c.saved('old cost', r); S.oldcost = r.rowId; S.names = {...S.names, oldcost: `${code} ${T.name('old cost')}`, oldcode: code}; }
  await c.until(COA, S.oldcost, {'Code': S.names.oldcode, 'Internal Group': 'Expense'}, 90); await draft(c, 'oldbill', {'Customer / Vendor': N.kertas, 'Customer Reference': T.name('OC-1')}, [{'Label': 'Old cost', 'Quantity': 1, 'Unit Price': 10, 'Account': S.names.oldcost}], 'Vendor Bill', 'Bills'); await c.until(INV, S.oldbill, {'Total': 10}, 90);
  const active = async () => { await ems.open(COA, S.oldcost); return (await ems.buttons()).filter(b => b.enabled).map(b => b.name).includes('Archive'); };
  if (await statusOf(S.oldbill) === 'Draft') { if (await active()) await press(c, 'Archive'); await sleep(3000); c.eq('the account stands in Archived', await inView(COA, 'Archived', S.oldcost, true, S.names.oldcode), true); await refusedBy(c, 'archived account', S.oldbill, 'Bills', 'Confirm', CONFIRM, new RegExp(`The account ${T.name('old cost')} \\(${S.names.oldcode}\\) is archived`, 'i')); await c.rec(INV, S.oldbill, {'Status': 'Draft'});
    if (!(await active())) await press(c, 'Unarchive'); await sleep(4000); await ems.open(INV, S.oldbill, 'Bills'); await press(c, 'Confirm'); }
  await c.until(INV, S.oldbill, {'Status': 'Posted', 'Number': new RegExp(`^${B.code_pfx_purchase_journal}/${Y}/\\d{5}$`)}, 120);
}, {limit: 330});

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
const CONFIRM = '6aa9f89b4f2a99acac043704';
// press a button that must be refused: the reason comes on the form or as a message of the workflow (read from the run history)
const refusedBy = async (c, label, id, view, button, wf, words) => { await ems.open(INV, id, view); const since = clock(), p = await ems.press(button); let says = errs(p); for (let i = 0; i < 12 && !words.test(says); i++) { await sleep(3000); says = errs(p) + ' ' + await said(wf, since, [], 10).catch(() => ''); } c.ok(`${label}: it says why`, words.test(says), (says.match(words) || [says.slice(-300) || 'nothing'])[0]); };
// a draft typed in the form: key, fields beyond type and journal, lines
const draft = async (c, key, more, lines, type = 'Customer Invoice', view = 'Invoices') => { if (S[key]) return; await fresh(INV, view); await ems.fill({'Type': type}); await ems.fill({'Invoice Date': today, 'Journal': type === 'Vendor Bill' ? N.purchase_journal : N.sales_journal, ...more}); if (lines.length) await ems.tab('Invoice Lines'); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
const free = (label, price) => ({'Label': label, 'Quantity': 1, 'Unit Price': price, 'Taxes': '0% NA'});
const PS = new RegExp(`^${B.code_pfx_sales_journal}/${Y}/\\d{5}$`);
const statusOf = async id => (await api.get(INV, id, ['Status'])).Status;
const tick = async ids => { const p = ems.page; for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 20000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(250); } return Number((await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1] || 0); };
const above = async name => { const b = ems.page.locator('.customButtonsCon:visible').last().getByText(name, {exact: true}).first(); await b.click(); await sleep(1200); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); let t = ''; if (await w.count()) { t = (await w.innerText()).replace(/\s+/g, ' '); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|No)\s*$/}).filter({hasText: /\S/}).last().click(); } await ems.idle(900, 8000); return t; };
const add = async (c, id, no, view) => { await ems.open(INV, id, view); await ems.press('Add', {confirm: false}); await (await ems.item('Item to Add')).loc.locator('.customFormItemControl').first().click(); const o = ems.page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText(no, {exact: false}).last(); await o.waitFor({timeout: 15000}); await o.click(); await sleep(600); c.saved(`Add ${no}`, await ems.submit()); };
const seq = no => Number(String(no).slice(-5)), last = async () => Math.max(0, ...(await api.find(INV, B.code_pfx_sales_journal + '/' + Y, ['Number'], {pageSize: 200})).map(x => x.Number).filter(x => PS.test(x)).map(seq));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name), numberOf = async id => (await api.get(INV, id, ['Number'])).Number;
const reset = async (c, id) => { if (await statusOf(id) === 'Posted') { await ems.open(INV, id, 'Invoices'); await press(c, 'Reset to Draft'); } await c.until(INV, id, {'Status': 'Draft'}, 90); await sleep(5000); };
const confirm = async (c, id) => { if (await statusOf(id) === 'Draft') { await ems.open(INV, id, 'Invoices'); await press(c, 'Confirm'); } await c.until(INV, id, {'Status': 'Posted'}, 120); };
const price = async (c, id, label, value) => { await ems.open(INV, id, 'Invoices'); await ems.tab('Invoice Lines'); const n = await poll(async () => (await ems.rows('Lines')).findIndex(x => (x.Label || '').startsWith(label)) + 1, v => v > 0, 90); await ems.editRow('Lines', n, {'Unit Price': value}); c.saved(`price ${value}`, await ems.save()); };
await T.step(5, async c => {
  const word = T.name('five'); for (const n of [10, 20, 30, 40, 50]) await draft(c, 'f' + n, {'Customer / Vendor': S.names.padi, 'Customer Reference': `${word} ${n}`}, [free(`Bags ${n}`, n)]); const ids = [10, 20, 30, 40, 50].map(n => S['f' + n]);
  for (const n of [10, 20, 30, 40, 50]) await c.until(INV, S['f' + n], {'Total': n}, 90);
  if (await statusOf(ids[0]) === 'Draft') { S.before = await last(); await search(INV, 'Drafts', word); await ems.page.locator('.sheetViewTable .control-rowHead.row-0').first().waitFor({timeout: 40000}); c.eq('rows ticked', await tick(ids), 5); c.saw('window: ' + ((await above('Confirm')) || 'none').slice(0, 120)); }
  for (const id of ids) await c.until(INV, id, {'Status': 'Posted', 'Number': PS}, 180); const nos = []; for (const id of ids) nos.push(seq(await numberOf(id))); nos.sort((a, b) => a - b); c.eq('the five numbers follow each other, from the last one on', nos.join(' '), [1, 2, 3, 4, 5].map(i => S.before + i).join(' '));
}, {limit: 1200});
await T.step(6, async c => {
  const id = T.need('f10'); S.no10 = S.no10 || await numberOf(id); await reset(c, id); await c.rec(INV, id, {'Number': S.no10}); await ems.open(INV, id, 'Invoices'); for (const f of ['Journal', 'Type']) c.eq(`${f} is closed`, await Till.fixed(f), true); const b = await names(); c.not ? c.not('buttons', b.join(', '), 'Switch into') : c.ok('no Switch into', !b.some(x => /^Switch/.test(x)), b.join(', ')); c.ok('Confirm is offered', b.includes('Confirm'), b.join(', '));
}, {limit: 180});
await T.step(7, async c => {
  const id = T.need('f10'); if (await statusOf(id) === 'Draft') {
    await price(c, id, 'Bags', 12); await c.until(INV, id, {'Total': 12}, 90); await ems.open(INV, id, 'Invoices'); await ems.tab('Invoice Lines'); await ems.addRow('Lines', free('Extra', 5)); c.saved('line of 5.00', await ems.save()); await c.until(INV, id, {'Total': 17}, 90);
    await ems.open(INV, id, 'Invoices'); await ems.tab('Invoice Lines'); const n = await poll(async () => (await ems.rows('Lines')).findIndex(x => (x.Label || '').startsWith('Extra')) + 1, v => v > 0, 90); await ems.deleteRow('Lines', n); c.saved('line taken off', await ems.save()); await c.until(INV, id, {'Total': 12}, 90); await sleep(4000); }
  await confirm(c, id); await c.rec(INV, id, {'Number': S.no10, 'Total': 12, 'Amount Due': 12}); await money(c, 'journal items', id, [[/^220100/, 12, 0], [rx(N.sales), 0, 12]]);
}, {limit: 330});
await T.step(8, async c => {
  const id = T.need('f20'); S.no20 = S.no20 || await numberOf(id); const pays = async () => (await api.related(INV, id, 'Payments', ['Number']));
  if (!(await pays()).length) { await ems.open(INV, id, 'Invoices'); await payWith(c, {'Payment Method': `Manual Payment (${N.bank_journal})`, 'Payment Date': today}); } await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': zero}, 120); S.pay20 = (await poll(pays))[0]._rowid; S.pay20No = (await api.get(PAY, S.pay20, ['Number'])).Number;
  if (!S.again) { await reset(c, id); await confirm(c, id); S.again = 1; } await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': zero, 'Number': S.no20}, 120); const l = await pays(); c.eq('its payments', l.map(x => x.Number).join(' '), S.pay20No);
  const m = await poll(async () => (await api.find('Reconciliations', '', ['Amount'], {where: {'Partner': S.padi}})), undefined, 90) || []; let hit = ''; for (const x of m) { const g = JSON.stringify((await api.get('Reconciliations', x._rowid, ['Journal Entries']))['Journal Entries']); if (g.includes(S.no20) && g.includes(S.pay20No)) hit = `${x.Amount} ${g}`; } c.has('matched with the same payment', hit, '20.00');
}, {limit: 400});
await T.step(9, async c => {
  const id = T.need('f20'); T.need('pay20No'); if (!S.changed) { await reset(c, id); await price(c, id, 'Bags', 25); await c.until(INV, id, {'Total': 25}, 90); await sleep(4000); await confirm(c, id); S.changed = 1; await c.until(INV, id, {'Total': 25, 'Amount Due': 25, 'Payment Status': 'Not Paid', 'Number': S.no20}, 120); }
  if (num((await api.get(INV, id, ['Amount Due']))['Amount Due']) === 25) { const l = await poll(() => api.related(INV, id, 'Outstanding Credits', ['Number', 'Residual Amount']), undefined, 90) || []; c.ok('the payment of 20.00 stands as an outstanding credit', l.some(x => x.Number === S.pay20No && Math.abs(num(x['Residual Amount'])) === 20), l.map(x => `${x.Number} ${x['Residual Amount']}`).join(' ; ') || 'none');
    await ems.open(INV, id, 'Invoices'); const seen = await poll(async () => ((await ems.page.locator('body').innerText()).match(/Outstanding Credits\s*[（(]\d+[）)]/) || [])[0], undefined, 90); c.ok('the invoice shows it', !!seen, seen || 'not on the screen'); await add(c, id, S.pay20No, 'Invoices'); }
  await c.until(INV, id, {'Payment Status': 'Partially Paid', 'Amount Due': 5}, 120); await money(c, 'journal items', id, [[/^220100/, 25, 0], [rx(N.sales), 0, 25]]);
}, {limit: 400});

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
const CONFIRM = '6aa9f89b4f2a99acac043704';
// press a button that must be refused: the reason comes on the form or as a message of the workflow (read from the run history)
const refusedBy = async (c, label, id, view, button, wf, words) => { await ems.open(INV, id, view); const since = clock(), p = await ems.press(button); let says = errs(p); for (let i = 0; i < 12 && !words.test(says); i++) { await sleep(3000); says = errs(p) + ' ' + await said(wf, since, [], 10).catch(() => ''); } c.ok(`${label}: it says why`, words.test(says), (says.match(words) || [says.slice(-300) || 'nothing'])[0]); };
// a draft typed in the form: key, fields beyond type and journal, lines
const draft = async (c, key, more, lines, type = 'Customer Invoice', view = 'Invoices') => { if (S[key]) return; await fresh(INV, view); await ems.fill({'Type': type}); await ems.fill({'Invoice Date': today, 'Journal': type === 'Vendor Bill' ? N.purchase_journal : N.sales_journal, ...more}); if (lines.length) await ems.tab('Invoice Lines'); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
const free = (label, price) => ({'Label': label, 'Quantity': 1, 'Unit Price': price, 'Taxes': '0% NA'});
const PS = new RegExp(`^${B.code_pfx_sales_journal}/${Y}/\\d{5}$`);
const statusOf = async id => (await api.get(INV, id, ['Status'])).Status;
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
// what the menu of the open record ("…" at its top right) offers
const menu = async () => { const p = ems.page; await p.locator('.recordHeader .icon-more_horiz:visible').last().click(); await sleep(1200); const t = (await p.locator('.hap-dropdown:visible, .ming.Menu:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts()).join(' / ').replace(/\s+/g, ' '); await p.keyboard.press('Escape'); await p.mouse.click(700, 12); await sleep(400); return t; };
const cancel = async (c, id) => { if (await statusOf(id) !== 'Cancelled') { await ems.open(INV, id, 'Invoices'); await press(c, 'Cancel'); } await c.until(INV, id, {'Status': 'Cancelled'}, 90); };
const rowsOf = async (view, id, want, word) => inView(INV, view, id, want, word);
await T.step(10, async c => {
  await draft(c, 'dz', {'Customer / Vendor': S.names.padi, 'Customer Reference': T.name('dozen of parts')}, [{'Product': N.part, 'Quantity': 1}]); const line = async want => c.lines(INV, S.dz, 'Lines', [want], {secs: 90});
  if (!S.unit) { await line({'Product': N.part, 'Quantity': 1, 'Unit': 'Units', 'Unit Price': 418.35, 'Taxes': '10% G'}); await c.until(INV, S.dz, {'Total': 460.19}, 90); await sleep(4000); await ems.open(INV, S.dz, 'Invoices'); await ems.tab('Invoice Lines'); await ems.editRow('Lines', 1, {'Unit': N.dozen}); c.saw('price on the form: ' + JSON.stringify((await ems.rows('Lines'))[0]).slice(0, 200)); c.saved('unit', await ems.save()); S.unit = 1; }
  await line({'Unit': N.dozen, 'Unit Price': 5020.2, 'Taxes': '10% G', 'Subtotal': 5020.2}); await c.until(INV, S.dz, {'Untaxed Amount': 5020.2, 'Tax': 502.02, 'Total': 5522.22}, 90);
}, {limit: 300});
await T.step(11, async c => {
  const id = T.need('dz'), word = T.name('dozen of parts'); await cancel(c, id); c.eq('cancelled: it stands in Drafts', await rowsOf('Drafts', id, false, word), false); c.eq('cancelled: it stands in To Collect', await rowsOf('To Collect', id, false, word), false);
  await sleep(3000); await ems.open(INV, id, 'Invoices'); await press(c, 'Reset to Draft'); await c.until(INV, id, {'Status': 'Draft', 'Total': 5522.22}, 90); c.eq('reset: it stands in Drafts', await rowsOf('Drafts', id, true, word), true); await sleep(3000); await cancel(c, id);
}, {limit: 300});
await T.step(12, async c => {
  const post = T.need('f30'); await ems.open(INV, post, 'Invoices'); const b1 = (await names()).join(', '), m1 = await menu(); c.eq('Cancel on a posted invoice', /(^|, )Cancel(,|$)/.test(b1), false); c.eq('Delete on a posted invoice', /\bDelete\b/.test(b1 + ' / ' + m1), false); c.saw(`posted: ${b1}; menu: ${m1.slice(0, 160)}`);
  await draft(c, 'gift', {'Customer / Vendor': S.names.padi, 'Customer Reference': T.name('replacement')}, [{'Product': N.part, 'Quantity': 1, 'Discount (%)': 100}]); await c.until(INV, S.gift, {'Status': /./}, 90);
  if (await statusOf(S.gift) === 'Draft') { await sleep(4000); await ems.open(INV, S.gift, 'Invoices'); const b2 = (await names()).join(', '), m2 = await menu(); c.eq('Cancel on a draft', /(^|, )Cancel(,|$)/.test(b2), true); c.eq('Delete on a draft', /\bDelete\b/.test(b2 + ' / ' + m2), false); c.saw(`draft: ${b2}; menu: ${m2.slice(0, 160)}`); }
}, {limit: 300});
await T.step(13, async c => {
  const id = T.need('gift'), seq = no => Number(String(no).slice(-5)), last = async () => Math.max(0, ...(await api.find(INV, B.code_pfx_sales_journal + '/' + Y, ['Number'], {pageSize: 200})).map(x => x.Number).filter(x => PS.test(x)).map(seq));
  await c.lines(INV, id, 'Lines', [{'Product': N.part, 'Quantity': 1, 'Discount (%)': 100, 'Taxes': '10% G', 'Subtotal': zero}], {secs: 90}); if (await statusOf(id) === 'Draft') { S.last13 = await last(); await ems.open(INV, id, 'Invoices'); await press(c, 'Confirm'); }
  const g = await c.until(INV, id, {'Status': 'Posted', 'Number': PS, 'Total': zero, 'Amount Due': zero, 'Payment Status': 'Paid'}, 90); c.eq('the next number', seq((await api.get(INV, id, ['Number'])).Number), S.last13 + 1); c.eq('it stands in To Collect', await rowsOf('To Collect', id, false, (await api.get(INV, id, ['Number'])).Number), false);
}, {limit: 240});
await T.step(14, async c => {
  const sq = await api.find('Number Sequences', '', ['Prefix', 'Starts After'], {pageSize: 10}), tk = (await api.find('Number Tickets', B.code_pfx_sales_journal, ['Prefix', 'Ticket'])).filter(x => x.Prefix.includes(B.code_pfx_sales_journal)); c.ok('there are sequences, and tickets of the sales journal', sq.length > 0 && tk.length > 0, `${sq.length} sequences, ${tk.length} tickets`);      // a new journal has tickets only; a sequence of another journal is opened to look, nothing is typed
  await ems.open('Number Sequences', sq[0]._rowid, 'All'); for (const f of ['Prefix', 'Starts After']) c.eq(`sequence: ${f} is closed`, await Till.fixed(f), true); await ems.shot(T.id + '-sequence');
  await ems.open('Number Tickets', tk[0]._rowid, 'All'); c.eq('ticket: Prefix is closed', await Till.fixed('Prefix'), true); c.eq('stored', JSON.stringify([(await api.get('Number Sequences', sq[0]._rowid, ['Prefix', 'Starts After'])), (await api.get('Number Tickets', tk[0]._rowid, ['Prefix']))].map(x => [x.Prefix, x['Starts After'] || ''])), JSON.stringify([[sq[0].Prefix, sq[0]['Starts After'] || ''], [tk[0].Prefix, '']]));
}, {limit: 150});
