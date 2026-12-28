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
const CUR = 'Currencies', D1 = '2026-12-22', D2 = '2026-12-23';
const itemsOf = async id => { const o = []; for (const x of await api.related(INV, id, 'Items', ['Account'])) o.push(await api.get('Journal Items', x._rowid, ['Account', 'Debit', 'Credit', 'In Currency', 'Currency', 'Matching #', 'Residual Amount', 'Residual in Currency'])); return o; };
await T.step(1, async c => {
  const u = (await api.find(CUR, 'USD', ['Currency', 'Current Rate', 'Last Rate Update'])).find(x => x.Currency === 'USD'); S.usd = u._rowid;
  const r = (await api.find('Currency Rates', '', ['Date', 'Unit per MYR', 'MYR per Unit'], {where: {'Currency': S.usd}, pageSize: 200})).filter(x => x.Date.slice(0, 10) <= today).sort((a, b) => a.Date < b.Date ? 1 : -1), top = r[0];
  c.eq('Last Rate Update', u['Last Rate Update'].slice(0, 10), top.Date.slice(0, 10)); c.eq('Current Rate', Number(u['Current Rate']).toFixed(6), Number(top['Unit per MYR']).toFixed(6)); c.ok('1 / MYR per Unit', Math.abs(1 / Number(top['MYR per Unit']) - Number(top['Unit per MYR'])) < 0.000001, `${top['MYR per Unit']} → ${top['Unit per MYR']}`);
  for (const [d, v] of [[D1, 4.1835], [D2, 4.1745]]) c.eq(`rate of ${d}`, Number((r.find(x => x.Date.slice(0, 10) === d) || {})['MYR per Unit']), v);
  await ems.open(CUR, S.usd, CUR); await c.form({'Current Rate': x => Math.abs(num(x) - Number(top['Unit per MYR'])) < 0.000001, 'Last Rate Update': top.Date.slice(0, 10)}); await ems.tab('Rates'); c.ok('the rates are listed', (await ems.page.locator('body').innerText()).includes(D1.split('-').reverse().join('/')), 'rate of 22/12/2026 on the tab Rates');
}, {limit: 150});
await T.step(2, async c => {
  await partner(c, 'merlion', 'Merlion Trading', {'Country': 'Singapore'});
  if (!S.inv) {
    await fresh(INV, 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.fill({'Customer / Vendor': S.names.merlion, 'Invoice Date': D1, 'Journal': N.sales_journal, 'Customer Reference': T.name('dollars')});
    const used = (await api.find(CUR, '', ['Currency'], {where: {'Active': true}, pageSize: 200})).map(x => x.Currency).filter(x => x !== 'MYR').sort(), o = [...new Set(await Till.offers('Currency', ''))].sort(); c.ok('only the currencies in use are offered, not the ringgit', o.length === used.length && used.every(x => o.some(y => y.startsWith(x))), `${o.join(', ')} (in use: ${used.join(', ')})`);
    await ems.fill({'Currency': 'USD'}); await ems.tab('Other Info'); await ems.fill({'Incoterm': 'FOB', 'Incoterm Location': 'Port Klang'}); const r = await ems.submit(); c.saved('invoice', r); S.inv = r.rowId;
  }
  await c.until(INV, S.inv, {'Currency': /^USD/, 'Currency Rate': 4.1835, 'Fiscal Position': 'Foreign Trade', 'Invoice Date': D1, 'Incoterm': /FOB/, 'Incoterm Location': 'Port Klang'}, 90);
}, {limit: 240});
await T.step(3, async c => {
  if (!(await api.related(INV, T.need('inv'), 'Lines', ['Product'])).length) { await ems.open(INV, S.inv, 'Invoices'); await ems.tab('Invoice Lines'); await ems.addRow('Lines', {'Product': N.part, 'Quantity': 10}); c.saw('on the form: ' + (await ems.rows('Lines')).map(r => `${r['Unit Price']} ${r.Taxes} ${r.Subtotal}`).join(' ; ')); c.saved('line', await ems.save()); }
  await c.lines(INV, S.inv, 'Lines', [{'Product': N.part, 'Quantity': 10, 'Unit Price': 100, 'Taxes': /^(0% )?EX/, 'Subtotal': 1000}], {secs: 90}); await c.until(INV, S.inv, {'Untaxed Amount': 1000, 'Tax': zero, 'Total': 1000}, 90);
}, {limit: 240});
await T.step(4, async c => {
  if ((await api.get(INV, T.need('inv'), ['Status'])).Status === 'Draft') { await ems.open(INV, S.inv, 'Invoices'); await press(c, 'Confirm'); }
  const g = await c.until(INV, S.inv, {'Status': 'Posted', 'Number': new RegExp(`^${B.code_pfx_sales_journal}/${Y}/\\d{5}$`), 'Total': 1000, 'Amount Due': 1000, 'Total (MYR)': 4183.5, 'Amount Due (MYR)': 4183.5}, 120); S.invNo = g.Number;
  await money(c, 'journal items', S.inv, [[/^220100/, 4183.5, 0], [rx(N.sales), 0, 4183.5]]); const ar = (await itemsOf(S.inv)).find(x => /^220100/.test(x.Account)) || {}; c.eq('In Currency', ar['In Currency'], 1000); c.eq('Currency', ar.Currency, /^USD/);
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
const REC = 'Reconciliations', SOA = 'Statements of Account', D1 = '2026-12-22', D2 = '2026-12-23', AR = /^220100/, FX = /^680200/;
const itemsOf = async id => { const o = []; for (const x of await api.related(INV, id, 'Items', ['Account'])) o.push(await api.get('Journal Items', x._rowid, ['Account', 'Debit', 'Credit', 'In Currency', 'Matching #', 'Residual Amount', 'Residual in Currency'])); return o; };
const add = async (c, id, no, view) => { await ems.open(INV, id, view); await ems.press('Add', {confirm: false}); await (await ems.item('Item to Add')).loc.locator('.customFormItemControl').first().click(); const o = ems.page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText(no, {exact: false}).last(); await o.waitFor({timeout: 15000}); await o.click(); await sleep(600); c.saved(`Add ${no}`, await ems.submit()); };
// the matches of a customer or vendor, with the entry each belongs to
const matches = async who => { const o = []; for (const r of await api.find(REC, '', ['Amount'], {where: {'Partner': who}, pageSize: 100})) { const g = await api.get(REC, r._rowid, ['Journal Entries', 'Amount', 'Exchange Entry']); o.push({id: r._rowid, of: JSON.stringify(g['Journal Entries'] || ''), amount: num(g.Amount), fx: g['Exchange Entry'], fxId: g['Exchange Entry'] ? ((await api.related(REC, r._rowid, 'Exchange Entry', ['Number']))[0] || {})._rowid : ''}); } return o; };
const pay = async (c, id, view, amount, date) => { await ems.open(INV, id, view); await payWith(c, {'Payment Method': `Manual Payment (${N.bank_journal})`, 'Payment Amount': amount, 'Payment Date': date}); };
const ringgit = async id => (await api.get(PAY, id, ['Amount (MYR)']))['Amount (MYR)'];
const paid = async id => (await api.related(INV, id, 'Payments', ['Number', 'Amount', 'Amount (MYR)', 'Date', 'Currency', 'Status']));
await T.step(5, async c => {
  if (!S.soa) { const had = (await api.find(SOA, '', ['Name'], {where: {'Customer': T.need('merlion')}})).map(x => x._rowid); await ems.open('Contacts', S.merlion, 'Contacts'); await press(c, 'Statement of Account'); S.soa = ((await poll(async () => (await api.find(SOA, '', ['Name'], {where: {'Customer': S.merlion}})).filter(x => !had.includes(x._rowid)))) || [])[0]?._rowid; }
  const g = await c.until(SOA, T.need('soa'), {'Customer': S.names.merlion, 'Total Due': /USD\s*1,000\.00/, 'Total Due (MYR)': 4183.5}, 90); await c.lines(SOA, S.soa, 'Lines', [{'Number': S.invNo, 'Amount Due': 1000, 'Currency': /^USD/}], {secs: 90}); await ems.open(SOA, S.soa, SOA); await c.form({'Total Due': /USD\s*1,000\.00/, 'Total Due (MYR)': 4183.5}); c.eq('Sent', (await api.get(SOA, S.soa, ['Sent'])).Sent, 'off');
}, {limit: 240});
await T.step(6, async c => {
  const id = T.need('inv'); let l = await paid(id); if (!l.length) { await pay(c, id, 'Invoices', 400, D1); await c.until(INV, id, {'Payment Status': 'Partially Paid', 'Amount Due': 600}, 120); l = await poll(() => paid(id)); } const p1 = l.find(x => num(x.Amount) === 400) || {}; S.p1 = p1._rowid; S.p1No = p1.Number;
  c.eq('first payment in ringgit', await ringgit(S.p1), 1673.4); c.eq('first payment', `${p1.Currency} ${p1.Date}`, new RegExp(`^USD.*${D1}`)); if (l.length < 2) { await sleep(5000); await pay(c, id, 'Invoices', 600, D2); }
  await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': zero, 'Amount Due (MYR)': zero}, 120); l = await poll(() => paid(id), v => v && v.length === 2); const p2 = l.find(x => num(x.Amount) === 600) || {}; S.p2 = p2._rowid; S.p2No = p2.Number; c.eq('second payment in ringgit (600.00 at 4.1745, the rate of 23 December)', await ringgit(S.p2), 2504.7); c.eq('second payment', `${p2.Currency} ${p2.Date}`, new RegExp(`^USD.*${D2}`));
  const ar = await poll(async () => (await itemsOf(id)).find(x => AR.test(x.Account)), v => v && zero(v['Residual Amount']) && zero(v['Residual in Currency']), 90) || {}; c.eq('left in ringgit on the item', ar['Residual Amount'], zero); c.eq('left in dollars on the item', ar['Residual in Currency'], zero);
}, {limit: 330});
await T.step(7, async c => {
  T.need('p2No'); const seek = async (no, secs) => ((await poll(async () => (await matches(S.merlion)).filter(x => x.of.includes(no) && x.fxId), undefined, secs)) || [])[0];
  let m = await seek(S.p2No, 45); c.ok('the match of the second payment has an Exchange Entry', !!m, m ? `${m.amount} ${m.fx}` : 'none'); if (m && S.fxInv !== S.inv) Object.assign(S, {fx: m.fxId, match2: m.id, fxInv: S.inv, fxPay: S.p2No, fxAmt: 5.4});
  if (!m && !S.fx) {      // while a payment takes a wrong rate there is no difference to book: the exchange entry is then tested with a payment of 26 December, whose rate (4.1515 of 24 December) is the same either way
    await doc(c, 'i2', {Type: 'Customer Invoice', partner: S.names.merlion, date: D1, journal: N.sales_journal, ref: 'dollars 2', more: {'Currency': 'USD'}}, [{'Product': N.part, 'Quantity': 6}], 'Invoices', 600, B.code_pfx_sales_journal);
    if (!(await paid(S.i2)).length) await pay(c, S.i2, 'Invoices', 600, '2026-12-26'); await c.until(INV, S.i2, {'Payment Status': 'Paid', 'Amount Due': zero, 'Amount Due (MYR)': zero}, 120); const p3 = (await poll(() => paid(S.i2)))[0]; c.eq('payment of 26 December in ringgit', await ringgit(p3._rowid), 2490.9);
    m = await seek(p3.Number, 90); c.ok('its match has an Exchange Entry', !!m, m ? `${m.amount} ${m.fx}` : 'none'); Object.assign(S, {fx: m.fxId, match2: m.id, fxInv: S.i2, fxPay: p3.Number, fxAmt: 19.2});
  }
  const g = await c.until(INV, T.need('fx'), {'Status': 'Posted', 'Journal': 'Exchange Difference', 'Number': /^EXCH\/\d{4}\/\d+/}, 90); S.fxNo = g.Number; await money(c, `exchange entry of ${S.fxAmt}`, S.fx, [[FX, S.fxAmt, 0], [AR, 0, S.fxAmt]]); if (!S.undone) { await ems.open(REC, S.match2, REC); c.has('the match names it on the screen', String(await ems.value('Exchange Entry')), S.fxNo); } await ems.open(INV, S.fx, 'Journal Entries'); await c.form({'Status': 'Posted', 'Journal': 'Exchange Difference'});
}, {limit: 420});
await T.step(8, async c => {
  await ems.open(INV, T.need('fx'), 'Journal Entries'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name), since = clock(); c.saw('buttons: ' + b.join(', ')); let says = '';
  if (b.includes('Reset to Draft')) { const p = await ems.press('Reset to Draft'); says = errs(p); if (!/exchange difference/i.test(says)) { await sleep(6000); says += ' ' + await said('6aa9f9938e75db182e78a8b3', since).catch(e => ''); } } c.ok('it says why', /You cannot reset to draft an exchange difference journal entry/i.test(says), says.slice(0, 300) || 'nothing'); await sleep(3000); await c.rec(INV, S.fx, {'Status': 'Posted'});
}, {limit: 200});
await T.step(9, async c => {
  const id = T.need('fxInv'), left = id === S.inv ? 'Partially Paid' : 'Not Paid'; T.need('fx');
  if (!S.undone) { await ems.open(REC, T.need('match2'), REC); const p = await press(c, 'Unreconcile'); c.ok('it asks first', !!p.window, (p.window || 'no window').slice(0, 120)); S.undone = 1; }
  if (!S.back) {
    await c.until(INV, id, {'Payment Status': left, 'Amount Due': 600}, 120); const rev = (await poll(() => api.find(INV, '', ['Number', 'Status'], {where: {'Reversal of': S.fx}}), undefined, 90) || [])[0] || {}; S.fxBack = rev._rowid; c.ok('the exchange entry has its reversal', !!rev._rowid, `${rev.Number} ${rev.Status}`);
    await c.until(INV, T.need('fxBack'), {'Status': 'Posted'}, 90); await money(c, 'the reversal turns the sides', S.fxBack, [[AR, S.fxAmt, 0], [FX, 0, S.fxAmt]]); const ar = (await itemsOf(id)).find(x => AR.test(x.Account)) || {}; c.eq('left in dollars on the item', ar['Residual in Currency'], 600);
    await sleep(6000); await add(c, id, S.fxPay, 'Invoices'); S.back = 1;
  }
  await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': zero, 'Amount Due (MYR)': zero}, 120); const m = (await poll(async () => (await matches(S.merlion)).filter(x => x.of.includes(S.fxPay) && x.fxId && x.fxId !== S.fx && x.fxId !== S.fxBack), undefined, 90) || [])[0]; c.ok('a new exchange entry stands on the new match', !!m, m ? m.fx : 'none'); S.fx2 = m.fxId; await c.until(INV, S.fx2, {'Status': 'Posted', 'Journal': 'Exchange Difference'}, 90); await money(c, 'new exchange entry', S.fx2, [[FX, S.fxAmt, 0], [AR, 0, S.fxAmt]]);
}, {limit: 330});

// ═══ part 3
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
const REC = 'Reconciliations', BL = 'Bank Reconciliation Lines', RL = 'Reconciliation Lines', D1 = '2026-12-22', D2 = '2026-12-23', AP = /^440100/, GAIN = /^520400/, LOSS = /^680200/;
const ringgit = async id => (await api.get(PAY, id, ['Amount (MYR)']))['Amount (MYR)'];
const paid = async id => (await api.related(INV, id, 'Payments', ['Number', 'Amount', 'Date']));
const matches = async who => { const o = []; for (const r of await api.find(REC, '', ['Amount'], {where: {'Partner': who}, pageSize: 100})) { const g = await api.get(REC, r._rowid, ['Journal Entries', 'Amount', 'Exchange Entry']); o.push({id: r._rowid, of: JSON.stringify(g['Journal Entries'] || ''), amount: num(g.Amount), fx: g['Exchange Entry'], fxId: g['Exchange Entry'] ? ((await api.related(REC, r._rowid, 'Exchange Entry', ['Number']))[0] || {})._rowid : ''}); } return o; };
const seek = async (no, secs) => ((await poll(async () => (await matches(S.jurong)).filter(x => x.of.includes(no) && x.fxId), undefined, secs)) || [])[0];
// the picker of a new line sometimes stays empty while the page behind it is drawn anew: then the form is opened once more, as a person does
const newLine = async (btn, child, values) => { for (let turn = 0; ; turn++) { const b = ems.page.locator('button').filter({hasText: new RegExp('^\\s*' + btn + '\\s*$')}).first(); await b.waitFor({timeout: 20000}); await b.scrollIntoViewIfNeeded(); await b.click(); await ems.page.waitForSelector('.workSheetNewRecord', {timeout: 12000}); await ems.idle(700, 6000); try { await ems.fill(values, {ws: child}); } catch (e) { if (turn || !/It offers: (nothing|No matching)/.test(e.message)) throw e; await ems.cancelNew(); await sleep(4000); await ems.reload(); continue; } const r = await ems.submit(); await ems.idle(500, 4000); return r; } };
const settle = async (c, id, amount, date) => { if (!(await paid(id)).length) { await ems.open(INV, id, 'Bills'); await payWith(c, {'Payment Method': `Manual Payment (${N.bank_journal})`, 'Payment Amount': amount, 'Payment Date': date}); } await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': zero, 'Amount Due (MYR)': zero}, 120); return (await poll(() => paid(id)))[0]; };
await T.step(10, async c => {
  await partner(c, 'jurong', 'Jurong Tools', {'Country': 'Singapore'}); const bill = (key, ref) => doc(c, key, {Type: 'Vendor Bill', partner: S.names.jurong, date: D1, journal: N.purchase_journal, ref, more: {'Currency': 'USD'}}, [{'Product': N.part, 'Quantity': 5, 'Unit Price': 100}], 'Bills', 500, B.code_pfx_purchase_journal);
  await bill('bill', 'JT-7001'); await c.until(INV, S.bill, {'Tax': zero, 'Currency Rate': 4.1835, 'Total (MYR)': 2091.75}, 90); c.saw('Taxes of the line: ' + ((await api.related(INV, S.bill, 'Lines', ['Taxes']))[0].Taxes || 'none')); const l = (await api.related(INV, S.bill, 'Items', ['Account', 'Debit', 'Credit'])).find(x => AP.test(x.Account)) || {}; c.eq('payable in ringgit', l.Credit, 2091.75);
  const p = await settle(c, S.bill, 500, D2); c.eq('the payment in ringgit (500.00 at 4.1745, the rate of 23 December)', await ringgit(p._rowid), 2087.25); const m = await seek(p.Number, 45); c.ok('its match has an Exchange Entry', !!m, m ? m.fx : 'none');
  if (m) { await c.until(INV, m.fxId, {'Status': 'Posted', 'Journal': 'Exchange Difference'}, 90); await money(c, 'gain of 4.50', m.fxId, [[AP, 4.5, 0], [GAIN, 0, 4.5]]); }
  else { await bill('bill2', 'JT-7002'); const p2 = await settle(c, S.bill2, 500, '2026-12-26'); c.eq('payment of 26 December in ringgit', await ringgit(p2._rowid), 2075.75); const m2 = await seek(p2.Number, 90); c.ok('its match has an Exchange Entry', !!m2, m2 ? m2.fx : 'none'); await money(c, 'gain of 16.00', m2.fxId, [[AP, 16, 0], [GAIN, 0, 16]]); }      // the gain is tested with a payment whose rate is the same either way
}, {limit: 540});
await T.step(11, async c => {
  const sum = r2(num(await ringgit(T.need('p1'))) + num(await ringgit(T.need('p2')))), rest = r2(sum - 4170); c.saw(`the two payments make ${sum}, the bank brings 4,170.00: ${rest} is lost (8.10 once the second payment takes the right rate)`);
  if (!S.tt) { const r = await create(BT, {'Label': 'TT INWARD', 'Date': D2, 'Amount': 4170, 'Journal': N.bank_journal, 'Partner': S.names.merlion, 'Reference': T.name('dollars')}, 'All'); c.saved('transaction', r); S.tt = r.rowId; }
  const e = await poll(() => api.related(BT, S.tt, 'Journal Entry', ['Number', 'Status']), v => v && v[0] && v[0].Status === 'Posted', 90); S.ttEntry = e[0]._rowid; await c.until(BT, S.tt, {'Proposal': /\S/}, 90); c.saw('Proposal: ' + (await api.get(BT, S.tt, ['Proposal'])).Proposal);
  if ((await api.get(BT, S.tt, ['Is Reconciled']))['Is Reconciled'] !== 'on') {
    const want = [['Payment', S.p1No, {'Kind': 'Payment', 'Payment': S.p1No}], ['Payment', S.p2No, {'Kind': 'Payment', 'Payment': S.p2No}], ['Write-off', '680200', {'Kind': 'Write-off', 'Account': '680200', 'Amount': -rest, 'Label': 'Exchange difference'}]];
    for (const x of await api.related(BT, S.tt, BL, ['Kind', 'Payment', 'Account'])) { const i = want.findIndex(w => w[0] === x.Kind && (x.Payment + x.Account).includes(w[1])); if (i >= 0) want.splice(i, 1); else { await ems.open(RL, x._rowid); await press(c, 'Remove Line'); } }
    for (const w of want) { await ems.open(BT, S.tt, 'To Reconcile'); c.saved(`line ${w[0]} ${w[1]}`, await newLine('Line', RL, w[2])); } await sleep(6000); await ems.open(BT, S.tt, 'To Reconcile'); await press(c, 'Validate');
  }
  await c.until(BT, S.tt, {'Is Reconciled': 'on', 'Residual Amount': zero, 'Message': ''}, 120); for (const k of ['p1', 'p2']) await c.until(PAY, S[k], {'At the Bank': /^yes/i}, 90); const l = await poll(async () => (await api.related(INV, S.ttEntry, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit))); c.eq('booked on 680200', (l.find(x => LOSS.test(x.Account)) || {}).Debit, rest); c.saw(l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; '));
}, {limit: 330});
await T.step(12, async c => {
  if (!S.draft) { await fresh(INV, 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.fill({'Customer / Vendor': S.names.merlion, 'Invoice Date': D1, 'Journal': N.sales_journal, 'Customer Reference': T.name('typed rate'), 'Currency': 'USD'}); await ems.tab('Invoice Lines'); await ems.addRow('Lines', {'Label': 'Sample', 'Quantity': 1, 'Unit Price': 10}); const r = await ems.submit(); c.saved('draft', r); S.draft = r.rowId; }
  if (!S.typed) { await c.until(INV, S.draft, {'Currency Rate': 4.1835, 'Total': 10}, 90); await sleep(5000); await ems.edit(INV, S.draft, {'Currency Rate': 4.2}, 'Invoices'); await sleep(12000); S.typed = (await api.get(INV, S.draft, ['Currency Rate']))['Currency Rate']; } c.eq('Currency Rate typed and kept', S.typed, 4.2);
  await ems.edit(INV, S.draft, {'Invoice Date': D2, 'Due Date': D2}, 'Invoices'); await c.until(INV, S.draft, {'Invoice Date': D2, 'Currency Rate': 4.1745}, 90);
  if ((await api.get(INV, S.draft, ['Status'])).Status === 'Draft') { await ems.open(INV, S.draft, 'Invoices'); await press(c, 'Cancel'); } await c.until(INV, S.draft, {'Status': /^Cancell?ed$/}, 90);
}, {limit: 330});
