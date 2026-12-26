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
const ACT = 'Activities', SOA = 'Statements of Account', AR = 'Accounting Reports', LAUNCH = 'Activity Plan Launches', PLANS = 'Activity Plans', ME = 'Boon Hong Chai (Travis)', PF = B.code_pfx_sales_journal;
// a choice shown as radio buttons: a second press on the chosen one would take it off
const choose = async (f, v) => { const {loc} = await ems.item(f), l = loc.locator(`label[title="${v}"]`).first(); if (!(await l.locator('input').isChecked())) await l.click(); await sleep(300); };
// a button that opens the form of another worksheet
const openForm = async (id, button, ws) => { await ems.open(INV, id, 'Invoices'); await ems.press(button, {confirm: false}); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(600, 7000); ems.cur = L.wsMeta(ws); };
const acts = async () => (await api.find(ACT, '', ['Summary', 'Due Date', 'Assigned To ', 'Activity Types', 'Status'], {where: {'Invoice': S.s1}}));
const statement = async c => { const had = (await api.find(SOA, '', ['Name'], {where: {'Customer': T.need('lambat')}})).map(x => x._rowid); await ems.open('Contacts', S.lambat, 'Contacts'); await press(c, 'Statement of Account'); return ((await poll(async () => (await api.find(SOA, '', ['Name'], {where: {'Customer': S.lambat}})).filter(x => !had.includes(x._rowid)))) || [])[0]?._rowid; };
await T.step(1, async c => {
  await partner(c, 'lambat', 'Lambat Bayar', {'Customer Payment Terms': '30 Days'}); const who = {Type: 'Customer Invoice', partner: S.names.lambat, journal: N.sales_journal};
  await doc(c, 's1', {...who, date: T.day(-80), ref: 'S1'}, [{'Label': 'Services of the autumn', 'Quantity': 1, 'Unit Price': 1000, 'Taxes': '0% NA'}], 'Invoices', 1000, PF); await doc(c, 's2', {...who, date: T.day(-51), ref: 'S2'}, [{'Product': N.advice, 'Quantity': 5, 'Unit Price': 100}], 'Invoices', 540, PF); await doc(c, 's3', {...who, ref: 'S3'}, [{'Product': N.advice, 'Quantity': 3, 'Unit Price': 100}], 'Invoices', 324, PF);
  for (const [k, due, total] of [['s1', T.day(-50), 1000], ['s2', T.day(-21), 540], ['s3', T.day(30), 324]]) await c.until(INV, S[k], {'Payment Terms': '30 Days', 'Due Date': due, 'Amount Due': total, 'Payment Status': 'Not Paid'}, 60);
  if (!S.account) { await fresh(PAY, 'Customer Payments'); await ems.fill({'Partner Type': 'Customer'}); await choose('Payment Type', 'Receive'); await ems.fill({'Journal': N.bank_journal, 'Customer/Vendor': S.names.lambat, 'Amount': 200, 'Date': today, 'Memo': T.name('On account')}); if (!(await ems.value('Payment Method')).includes(N.bank_journal)) await ems.fill({'Payment Method': `Manual Payment (${N.bank_journal})`}); const r = await ems.submit(); c.saved('payment', r); S.account = r.rowId; }
  if ((await api.get(PAY, S.account, ['Status'])).Status === 'Draft') { await ems.open(PAY, S.account, 'Customer Payments'); await press(c, 'Confirm'); } S.accountNo = (await c.until(PAY, S.account, {'Status': 'Paid', 'Amount': 200, 'Number': /\d/}, 120)).Number;
}, {limit: 560});
await T.step(2, async c => {
  for (const [view, want] of [['To Collect', {s1: true, s2: true, s3: true}], ['Overdue', {s1: true, s2: true, s3: false}]]) for (const k of ['s1', 's2', 's3']) c.eq(`${k.toUpperCase()} in ${view}`, await inView(INV, view, S[k], want[k], S[k + 'No']), want[k]);
}, {limit: 300});
await T.step(3, async c => {
  const n = new Date(today + 'T00:00:00Z'), end = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), 0)).toISOString().slice(0, 10);
  for (const [key, to, want] of [['aged', today, {'At Date': 124, '1-30': 540, '31-60': 1000, 'Total': 1664}], ['agedLast', end, {'At Date': 540, '1-30': 1000, '31-60': zero, 'Total': 1540}]]) {
    if (!S[key]) { const r = await create(AR, {'Report': 'Aged Receivable', 'Date To': to}, 'Aged Receivable'); c.saved(`report to ${to}`, r); S[key] = r.rowId; } await c.until(AR, S[key], {'Status': 'Ready', 'Date To': to}, 120);
    const l = await poll(async () => (await api.related(AR, S[key], 'Aged Balances', ['Partner', 'At Date', '1-30', '31-60', '61-90', '91-120', 'Older', 'Total'])).filter(x => (x.Partner || '').includes(S.names.lambat)), undefined, 60) || []; c.eq(`${to}: lines of the customer`, l.length, 1); for (const [f, v] of Object.entries(want)) c.eq(`${to}: ${f}`, (l[0] || {})[f], v);
  }
}, {limit: 300});
await T.step(4, async c => {
  if ((await api.get(INV, T.need('s2'), ['Disputed'])).Disputed !== 'on') { await ems.open(INV, S.s2, 'Invoices'); await ems.tab('Invoice Lines'); await ems.fill({'Disputed': 'on'}); const r = await ems.save(); c.saved('Disputed ticked', r); } await c.until(INV, S.s2, {'Disputed': 'on', 'Status': 'Posted'}, 40);
  const l = (await api.find('Reminder Levels', '', ['Name', 'Days', 'Active'])).filter(x => x.Active === 'on').sort((a, b) => num(a.Days) - num(b.Days)); c.ok('each active level has a Name and its Days', l.length > 0 && l.every(x => x.Name && num(x.Days) > 0), l.map(x => `${x.Name} ${num(x.Days)}`).join(' ; ')); c.ok('S1, 50 days late, is past the last one', num((l[l.length - 1] || {}).Days) < 50, num((l[l.length - 1] || {}).Days));
}, {limit: 150});
