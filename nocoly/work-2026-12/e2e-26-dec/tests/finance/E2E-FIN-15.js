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
const JI = 'Journal Items', REC = 'Reconciliations', CONFIRM = '6aa9f89b4f2a99acac043704', REVERSE = '6b2abc4effa867db9189d99a', MOVE = '6b2ba37ffde3866cd835c441', EP = B.code_pfx_entries_journal;
const next = () => { const n = new Date(today + 'T00:00:00Z'); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + 1, 1)).toISOString().slice(0, 10); }, first = next();      // the first day of next month
const statusOf = async id => (await api.get(INV, id, ['Status'])).Status;
// a journal entry typed in the form: rows of its items
const entry = async (c, key, ref, rows) => { if (S[key]) return; await fresh(INV, 'Journal Entries'); await ems.fill({'Type': 'Journal Entry'}); await ems.idle(500, 4000); await ems.fill({'Accounting Date': today, 'Journal': N.entries_journal}); await ems.tab('Other Info'); await ems.fill({'Customer Reference': T.name(ref)}); await ems.tab('Journal Items'); for (const r of rows) await ems.addRow('Items', r); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
const confirm = async (c, id, view = 'Journal Entries') => { if (await statusOf(id) === 'Draft') { await sleep(4000); await ems.open(INV, id, view); await press(c, 'Confirm'); } return c.until(INV, id, {'Status': 'Posted', 'Number': /\/\d{4}\/\d+$/}, 120); };
const itemOf = async (id, rx) => ((await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => rx.test(x.Account))) || [])[0] || {})._rowid;
const item = async id => api.get(JI, id, ['Account', 'Debit', 'Credit', 'Residual Amount', 'Matching #', 'Partner', 'Status']);
// the reason a workflow gives when it does nothing: on the form, or in its message (run history)
const reason = async (p, wf, since, words) => { let says = errs(p); for (let i = 0; i < 12 && !words.test(says); i++) { await sleep(3000); says = errs(p) + ' ' + await said(wf, since, [], 10).catch(() => ''); } return says; };
const nItems = async () => { const r = await ems.rows('Items'); return Array.isArray(r) ? r : []; };
await T.step(1, async c => {
  await entry(c, 'acc1', 'accrual cleaning', [{'Label': 'Cleaning of December', 'Account': N.office_costs, 'Debit': 500}, {'Label': 'Cleaning of December', 'Account': N.accruals, 'Credit': 400}]);
  if (!S.balanced && await statusOf(S.acc1) === 'Draft') { await sleep(4000); await ems.open(INV, S.acc1, 'Journal Entries'); const since = clock(), p = await ems.press('Confirm'), says = await reason(p, CONFIRM, since, /not balanced/i); c.ok('it says why', /The entry is not balanced/i.test(says), says.slice(-240)); } await c.rec(INV, S.acc1, {'Status': 'Draft', 'Number': /^(Draft)?$/});
}, {limit: 240});
// the cell of a table that a refused save has marked: its column and the message a person sees when pointing at it
const badCell = async table => { const { loc, c } = await ems.item(table), cell = loc.locator('.cellControlErrorStatus').first(), tip = () => ems.page.evaluate(() => [...document.querySelectorAll('.mdTableErrorTip')].filter(e => e.offsetWidth > 0).map(e => e.innerText.trim()).join(' ')); if (!(await cell.count())) return 'no cell marked'; const id = ((await cell.getAttribute('class')).match(/control-val-([0-9a-z]+)/) || [])[1], col = (L.wsMeta(c.dataSource).controls.find(x => x.controlId === id) || {}).controlName; await cell.hover(); await sleep(900); let t = await tip(); if (!t) { await cell.click(); await sleep(900); t = await tip(); } return `${col}: ${t}`; };
await T.step(2, async c => {
  let id = T.need('acc1'); if (await statusOf(id) !== 'Draft') { await entry(c, 'acc1b', 'accrual cleaning, tried again', [{'Label': 'Cleaning', 'Account': N.office_costs, 'Debit': 500}, {'Label': 'Cleaning', 'Account': N.accruals, 'Credit': 400}]); id = S.acc1b; await sleep(4000); }      // the step was sent again after step 3: it needs a draft
  const n0 = (await api.related(INV, id, 'Items', ['Account'])).length;
  for (const [label, row, words] of [['a debit and a credit', {'Label': 'Both sides', 'Account': N.office_costs, 'Debit': 10, 'Credit': 10}, /Wrong credit or debit value in accounting entry/i], ['no account', {'Label': 'No account', 'Debit': 10}, /^Account: ./]]) { await ems.open(INV, id, 'Journal Entries'); await ems.tab('Journal Items'); await ems.addRow('Items', row); const r = await ems.save(); c.refused(label, r); c.eq(`${label}: the cell says`, await badCell('Items'), words); await ems.shot(`${T.id}-2-${label.replace(/ /g, '-')}`); await ems.discard(); }
  c.eq('items stored', (await api.related(INV, id, 'Items', ['Account'])).length, n0); if (id !== S.acc1 && await statusOf(id) === 'Draft') { await ems.open(INV, id, 'Journal Entries'); await press(c, 'Cancel'); }
}, {limit: 360});
await T.step(3, async c => {
  const id = T.need('acc1'); if (!S.balanced) { await ems.open(INV, id, 'Journal Entries'); await ems.tab('Journal Items'); const n = await poll(async () => (await nItems()).findIndex(x => num(x.Credit) === 400) + 1, v => v > 0, 90); await ems.editRow('Items', n, {'Credit': 500}); c.saved('500.00 on the credit side', await ems.save()); S.balanced = 1; }
  S.last0 = S.last0 ?? Math.max(0, ...(await api.find(INV, EP + '/' + Y, ['Number'], {pageSize: 200})).map(x => x.Number).filter(x => x.startsWith(EP)).map(x => Number(x.split('/').pop()))); const g = await confirm(c, id); S.acc1No = g.Number; c.eq('the next number', Number(g.Number.split('/').pop()), S.last0 + 1); await money(c, 'items', id, [[rx(N.office_costs), 500, 0], [rx(N.accruals), 0, 500]]);
  await search(INV, 'Journal Entries', S.acc1No); const row = ((await ems.listRows()) || []).find?.(r => Object.values(r).includes(S.acc1No)) || {}; c.eq('Total in the list', num(row.Total), 500); await ems.open(INV, id, 'Journal Entries'); for (const f of ['Amount Due', 'Payment Status']) c.eq(`${f} on the form`, await ems.visible(f), false);
}, {limit: 240});
await T.step(4, async c => {
  const id = T.need('acc1'); if (!S.rev1) { await ems.open(INV, id, 'Journal Entries'); await press(c, 'Reverse Entry', {fill: {'Reversal date': today, 'Reason': 'Booked twice'}}); S.rev1 = ((await poll(() => api.find(INV, '', ['Number'], {where: {'Reversal of': id}}))) || [])[0]?._rowid; }
  const g = await c.until(INV, T.need('rev1'), {'Status': 'Posted', 'Number': new RegExp(`^${EP}/`), 'Accounting Date': today, 'Customer Reference': `Reversal of: ${S.acc1No}, Booked twice`}, 90); await money(c, 'the sides are turned', S.rev1, [[rx(N.accruals), 500, 0], [rx(N.office_costs), 0, 500]]);
  const a = await itemOf(id, rx(N.accruals)), b = await itemOf(S.rev1, rx(N.accruals)); const m = await poll(async () => [await item(a), await item(b)], v => v && v[0]['Matching #'] && v[0]['Matching #'] === v[1]['Matching #'], 90) || []; c.ok('one Matching # on both items of the accruals', !!(m[0] || {})['Matching #'] && m[0]['Matching #'] === m[1]['Matching #'], m.map(x => x['Matching #']).join(' / ')); c.eq('left on them', m.map(x => num(x['Residual Amount'])).join(' '), '0 0');
  await sleep(6000); await ems.open(INV, id, 'Journal Entries'); if ((await ems.buttons()).some(x => x.enabled && x.name === 'Reverse Entry')) { const since = clock(), p = await ems.press('Reverse Entry', {fill: {'Reversal date': today, 'Reason': 'Once more'}}), says = await reason(p, REVERSE, since, /already|reversal/i); c.ok('the second press says why', /already/i.test(says), says.slice(-260)); await sleep(5000); } else c.saw('Reverse Entry is no longer offered'); c.eq('reversals of the entry', (await api.find(INV, '', ['Number'], {where: {'Reversal of': id}})).length, 1);
}, {limit: 330});
await T.step(5, async c => {
  await entry(c, 'acc2', 'accrual water', [{'Label': 'Water of December', 'Account': N.office_costs, 'Debit': 300}, {'Label': 'Water of December', 'Account': N.accruals, 'Credit': 300}]); S.acc2No = (await confirm(c, S.acc2)).Number;
  if (!S.rev2) { await ems.open(INV, S.acc2, 'Journal Entries'); await press(c, 'Reverse Entry', {fill: {'Reversal date': first, 'Reason': 'Accrual of December'}}); S.rev2 = ((await poll(() => api.find(INV, '', ['Number'], {where: {'Reversal of': S.acc2}}))) || [])[0]?._rowid; }
  await c.until(INV, T.need('rev2'), {'Status': 'Draft', 'Accounting Date': first, 'Auto-post': 'At Date'}, 90); await money(c, 'the reversal that waits', S.rev2, [[rx(N.accruals), 300, 0], [rx(N.office_costs), 0, 300]]);
}, {limit: 330});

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
const JI = 'Journal Items', REC = 'Reconciliations', CONFIRM = '6aa9f89b4f2a99acac043704', REVERSE = '6b2abc4effa867db9189d99a', MOVE = '6b2ba37ffde3866cd835c441', EP = B.code_pfx_entries_journal;
const next = () => { const n = new Date(today + 'T00:00:00Z'); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + 1, 1)).toISOString().slice(0, 10); }, first = next();      // the first day of next month
const statusOf = async id => (await api.get(INV, id, ['Status'])).Status;
// a journal entry typed in the form: rows of its items
const entry = async (c, key, ref, rows) => { if (S[key]) return; await fresh(INV, 'Journal Entries'); await ems.fill({'Type': 'Journal Entry'}); await ems.idle(500, 4000); await ems.fill({'Accounting Date': today, 'Journal': N.entries_journal}); await ems.tab('Other Info'); await ems.fill({'Customer Reference': T.name(ref)}); await ems.tab('Journal Items'); for (const r of rows) await ems.addRow('Items', r); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
const confirm = async (c, id, view = 'Journal Entries') => { if (await statusOf(id) === 'Draft') { await sleep(4000); await ems.open(INV, id, view); await press(c, 'Confirm'); } return c.until(INV, id, {'Status': 'Posted', 'Number': /\/\d{4}\/\d+$/}, 120); };
const itemOf = async (id, rx) => ((await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => rx.test(x.Account))) || [])[0] || {})._rowid;
const item = async id => api.get(JI, id, ['Account', 'Debit', 'Credit', 'Residual Amount', 'Matching #', 'Partner', 'Status']);
// the reason a workflow gives when it does nothing: on the form, or in its message (run history)
const reason = async (p, wf, since, words) => { let says = errs(p); for (let i = 0; i < 12 && !words.test(says); i++) { await sleep(3000); says = errs(p) + ' ' + await said(wf, since, [], 10).catch(() => ''); } return says; };
const nItems = async () => { const r = await ems.rows('Items'); return Array.isArray(r) ? r : []; };
const add6 = async (c, id, values) => { await ems.open(JI, id); await ems.press('Move to Another Period', {confirm: false}); await ems.idle(700, 5000); await ems.fill(values); };
const moved = async bill => (await api.find(JI, '', ['Account', 'Debit', 'Credit', 'Date', 'Status', 'Number'], {where: {'Account': B.acc_prepaid_costs}, pageSize: 50}));
const bill = async (c, key, label, amount, ref) => doc(c, key, {Type: 'Vendor Bill', partner: S.names.insurans, journal: N.purchase_journal, ref}, [{'Label': label, 'Quantity': 1, 'Unit Price': amount, 'Account': N.office_costs}], 'Bills', amount, B.code_pfx_purchase_journal);
await T.step(6, async c => {
  await partner(c, 'insurans', 'Insurans Kita'); await bill(c, 'ins', 'Insurance for next year', 1200, 'IK-1'); const it = await itemOf(S.ins, rx(N.office_costs)); if (S.prep0 === undefined) { S.prep0 = (await moved()).map(x => x._rowid); S.cost0 = await balance('office_costs'); }
  if (!S.moved) { await add6(c, it, {'Counts on': first, 'Percentage to move': 100, 'Account in between': N.prepaid_costs}); const r = await ems.submit(); c.saved('Move to Another Period', r); S.moved = 1; }
  const l = (await poll(async () => (await moved()).filter(x => !S.prep0.includes(x._rowid)), v => v && v.length === 2, 120)) || []; c.eq('items on prepaid costs', l.length, 2); const now = l.find(x => num(x.Debit) === 1200) || {}, then = l.find(x => num(x.Credit) === 1200) || {}, of = async x => ((await api.related(JI, x._rowid, 'Journal Entry', ['Number']))[0] || {})._rowid; S.e1 = await of(now); S.e2 = await of(then);
  await c.until(INV, S.e1, {'Status': 'Posted', 'Accounting Date': today}, 90); await money(c, 'today', S.e1, [[rx(N.prepaid_costs), 1200, 0], [rx(N.office_costs), 0, 1200]]); await c.until(INV, S.e2, {'Status': 'Draft', 'Accounting Date': first, 'Auto-post': 'At Date'}, 90); await money(c, 'the first day of next month', S.e2, [[rx(N.office_costs), 1200, 0], [rx(N.prepaid_costs), 0, 1200]]);
  await c.until(COA, B.acc_office_costs, {'Balance': r2(S.cost0 - 1200)}, 90);
}, {limit: 400});
await T.step(7, async c => {
  await bill(c, 'ins2', 'Insurance of the van', 90, 'IK-2'); const cost = await itemOf(S.ins2, rx(N.office_costs)), ap = await itemOf(S.ins2, /^440100/), have = async () => (await api.find(INV, '', ['Number'], {where: {'Journal': S.moveJournal}, pageSize: 200})).length; S.moveJournal = S.moveJournal || (await api.related(INV, T.need('e1'), 'Journal', []))[0]?._rowid; const n0 = await have();
  for (const [label, it, v, words] of [['120 percent', cost, {'Counts on': first, 'Percentage to move': 120, 'Account in between': N.prepaid_costs}, /100/], ["the item's own day", cost, {'Counts on': today, 'Percentage to move': 100, 'Account in between': N.prepaid_costs}, /that day already|already/i], ['the item on 440100', ap, {'Counts on': first, 'Percentage to move': 100, 'Account in between': N.prepaid_costs}, /only .*(cost|income)|cost or an income/i]]) {
    await add6(c, it, v); const since = clock(), r = await ems.submit(), says = await reason(r, MOVE, since, words); c.ok(`${label}: it says why`, words.test(says), says.slice(-220)); await ems.cancelNew().catch(() => {}); await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click({timeout: 1500}).catch(() => {}); await sleep(6000); }
  c.eq('entries made by it', (await have()) - n0, 0);
}, {limit: 400});
await T.step(8, async c => {
  const id = T.need('acc2'); if (!S.fixed) { await ems.open(INV, id, 'Journal Entries'); await ems.tab('Journal Items'); await ems.idle(600, 5000); c.eq('while posted: rows can be added', await (await ems.item('Items')).loc.locator('.addRowByLine:visible, .addRowByDialog:visible').count(), 0); await press(c, 'Reset to Draft'); await c.until(INV, id, {'Status': 'Draft', 'Number': S.acc2No}, 90); await sleep(5000);
    await ems.open(INV, id, 'Journal Entries'); await ems.tab('Journal Items'); const l = await poll(async () => { const r = await nItems(); return r.length >= 2 ? r : null; }, undefined, 90); await ems.editRow('Items', l.findIndex(x => num(x.Debit) === 300) + 1, {'Debit': 320}); await ems.editRow('Items', l.findIndex(x => num(x.Credit) === 300) + 1, {'Credit': 320}); c.saved('both sides 320.00', await ems.save()); S.fixed = 1; }
  await confirm(c, id); await c.until(INV, id, {'Status': 'Posted', 'Number': S.acc2No, 'Total': 320}, 90); await money(c, 'items', id, [[rx(N.office_costs), 320, 0], [rx(N.accruals), 0, 320]]);
}, {limit: 300});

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
const JI = 'Journal Items', REC = 'Reconciliations', CONFIRM = '6aa9f89b4f2a99acac043704', REVERSE = '6b2abc4effa867db9189d99a', MOVE = '6b2ba37ffde3866cd835c441', EP = B.code_pfx_entries_journal;
const next = () => { const n = new Date(today + 'T00:00:00Z'); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + 1, 1)).toISOString().slice(0, 10); }, first = next();      // the first day of next month
const statusOf = async id => (await api.get(INV, id, ['Status'])).Status;
// a journal entry typed in the form: rows of its items
const entry = async (c, key, ref, rows) => { if (S[key]) return; await fresh(INV, 'Journal Entries'); await ems.fill({'Type': 'Journal Entry'}); await ems.idle(500, 4000); await ems.fill({'Accounting Date': today, 'Journal': N.entries_journal}); await ems.tab('Other Info'); await ems.fill({'Customer Reference': T.name(ref)}); await ems.tab('Journal Items'); for (const r of rows) await ems.addRow('Items', r); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
const confirm = async (c, id, view = 'Journal Entries') => { if (await statusOf(id) === 'Draft') { await sleep(4000); await ems.open(INV, id, view); await press(c, 'Confirm'); } return c.until(INV, id, {'Status': 'Posted', 'Number': /\/\d{4}\/\d+$/}, 120); };
const itemOf = async (id, rx) => ((await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => rx.test(x.Account))) || [])[0] || {})._rowid;
const item = async id => api.get(JI, id, ['Account', 'Debit', 'Credit', 'Residual Amount', 'Matching #', 'Partner', 'Status']);
// the reason a workflow gives when it does nothing: on the form, or in its message (run history)
const reason = async (p, wf, since, words) => { let says = errs(p); for (let i = 0; i < 12 && !words.test(says); i++) { await sleep(3000); says = errs(p) + ' ' + await said(wf, since, [], 10).catch(() => ''); } return says; };
const nItems = async () => { const r = await ems.rows('Items'); return Array.isArray(r) ? r : []; };
const choose = async (f, v) => { const {loc} = await ems.item(f), l = loc.locator(`label[title="${v}"]`).first(); if (!(await l.locator('input').isChecked())) await l.click(); await sleep(300); };
const AR = /^220100/;
// Reconcile on an open item: the window offers the open items of the other side; the line is chosen by the number of its entry
const reconcile = async (c, id, no) => {
  await ems.open(JI, id); await ems.press('Reconcile', {confirm: false}); await ems.idle(700, 5000); await (await ems.item('Reconcile With')).loc.locator('.customFormItemControl').first().click(); await sleep(1800);
  const pop = ems.page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').last(), o = pop.getByText(no, {exact: false}).last(); await o.waitFor({timeout: 20000}); const offers = (await pop.innerText()).replace(/\s+/g, ' ').slice(0, 300); await o.click(); await sleep(900);
  await ems.page.locator('.hap-modal:visible').last().getByText('Reconcile', {exact: true}).first().click().catch(() => {}); await poll(() => Till.chosen('Reconcile With'), undefined, 10); await sleep(800); c.saved(`Reconcile with ${no}`, await ems.submit()); return offers;      // the list is closed by a click on the title; OK pressed at once finds the field still empty
};
const open = async k => num((await item(T.need(k)))['Residual Amount']) !== 0;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
// the form comes to rest before Confirm: a payment confirmed within some seconds after it was saved can be booked before it has its number (finding)
const receive = async (c, key, amount) => {
  if (!S[key]) { await fresh(PAY, 'Customer Payments'); await ems.fill({'Partner Type': 'Customer'}); await choose('Payment Type', 'Receive'); await ems.fill({'Journal': N.bank_journal, 'Customer/Vendor': S.names.buku, 'Amount': amount, 'Date': today, 'Memo': T.name(`old books ${amount}`)}); if (!(await ems.value('Payment Method')).includes(N.bank_journal)) await ems.fill({'Payment Method': `Manual Payment (${N.bank_journal})`}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
  if ((await api.get(PAY, S[key], ['Status'])).Status === 'Draft') { await calm(PAY, S[key]); await ems.open(PAY, S[key], 'Customer Payments'); await press(c, 'Confirm'); } S[key + 'No'] = (await c.until(PAY, S[key], {'Status': 'Paid', 'Amount': amount, 'Number': /\/\d{4}\/\d+$/}, 120)).Number; const e = (await poll(() => api.related(PAY, S[key], 'Journal Entry', ['Number'])))[0]; S[key + 'I'] = await itemOf(e._rowid, AR);
};
const left = async (c, want) => { for (const [k, v] of Object.entries(want)) await c.until(JI, T.need(k), {'Residual Amount': x => Math.abs(num(x)) === v}, 90); };
const oneMark = async (c, keys) => { const m = await poll(async () => { const o = []; for (const k of keys) o.push((await item(S[k]))['Matching #']); return o; }, v => v && v[0] && v.every(x => x === v[0]), 90) || []; c.ok('one Matching # on all three', !!m[0] && m.every(x => x === m[0]), m.join(' / ')); };
await T.step(9, async c => {
  await partner(c, 'buku', 'Buku Lama'); await entry(c, 'old', 'from the old books', [{'Label': 'Owed from the old books', 'Account': '220100', 'Partner': S.names.buku, 'Debit': 250}, {'Label': 'Owed from the old books', 'Account': N.sales, 'Credit': 250}]); S.oldNo = (await confirm(c, S.old)).Number; S.oldI = await itemOf(S.old, AR); await receive(c, 'p100', 100); await sleep(5000); await receive(c, 'p150', 150);
  if (await open('p100I')) { const o = await reconcile(c, S.p100I, S.oldNo); c.saw('offered: ' + o); c.ok('its own side is not offered', !o.includes(S.p150No), o); } await left(c, {p100I: 0, oldI: 150}); await c.rec(JI, S.oldI, {'Partner': S.names.buku});
}, {limit: 560});
await T.step(10, async c => {
  if (await open('p150I')) await reconcile(c, S.p150I, S.oldNo); await left(c, {p100I: 0, oldI: 0, p150I: 0}); await oneMark(c, ['p100I', 'oldI', 'p150I']);
  for (const [k, w] of [['oldI', S.oldNo], ['p100I', S.p100No], ['p150I', S.p150No]]) c.eq(`${w} stands in Unreconciled`, await inView(JI, 'Unreconciled', S[k], false, w), false);
}, {limit: 330});
await T.step(11, async c => {
  // the mark of a match that has nothing to do with this one (the two accrual items of step 4) must stay: Unreconcile took it off every item of the app (finding)
  const other = await itemOf(T.need('acc1'), rx(N.accruals)), mark = async () => (await item(other))['Matching #'];
  if (!S.undone) { S.mark0 = await mark(); const l = await api.find(REC, '', ['Amount'], {where: {'Partner': T.need('buku')}}); let m; for (const x of l) if (JSON.stringify((await api.get(REC, x._rowid, ['Journal Entries']))['Journal Entries']).includes(S.p150No)) m = x._rowid; c.ok('the match stands in Reconciliations', !!m, `${l.length} matches`); await ems.open(REC, m, REC); const p = await press(c, 'Unreconcile'); c.saw('question: ' + (p.window || 'none').slice(0, 120)); S.undone = 1; }
  await sleep(8000); c.ok('another match keeps its mark', !!S.mark0 && (await mark()) === S.mark0, `before "${S.mark0}", after "${await mark()}"`);
  if (await poll(() => open('p150I'), v => v, 90)) { await left(c, {oldI: 150, p150I: 150, p100I: 0}); await sleep(5000); await reconcile(c, S.p150I, S.oldNo); } await left(c, {oldI: 0, p150I: 0, p100I: 0}); await oneMark(c, ['p100I', 'oldI', 'p150I']);
}, {limit: 330});
