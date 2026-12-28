// ═══ part 1
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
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
const ACT = 'Activities', SOA = 'Statements of Account', AR = 'Accounting Reports', LAUNCH = 'Activity Plan Launches', PLANS = 'Activity Plans', ME = 'Boon Hong Chai (Travis)', PF = B.code_pfx_sales_journal;
// a choice shown as radio buttons: a second press on the chosen one would take it off
const choose = async (f, v) => { const {loc} = await ems.item(f), l = loc.locator(`label[title="${v}"]`).first(); if (!(await l.locator('input').isChecked())) await l.click(); await sleep(300); };
// a button that opens the form of another worksheet
const openForm = async (id, button, ws) => { await ems.open(INV, id, 'Invoices'); await ems.press(button, {confirm: false}); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(600, 7000); ems.cur = L.wsMeta(ws); };
const acts = async () => (await api.find(ACT, '', ['Summary', 'Due Date', 'Assigned To ', 'Activity Types', 'Status'], {where: {'Invoice': S.s1}}));
const statement = async c => { const had = (await api.find(SOA, '', ['Name'], {where: {'Customer': T.need('lambat')}})).map(x => x._rowid); await ems.open('Contacts', S.lambat, 'Contacts'); await press(c, 'Statement of Account'); return ((await poll(async () => (await api.find(SOA, '', ['Name'], {where: {'Customer': S.lambat}})).filter(x => !had.includes(x._rowid)))) || [])[0]?._rowid; };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
await T.step(1, async c => {
  await partner(c, 'lambat', 'Lambat Bayar', {'Customer Payment Terms': '30 Days'}); const who = {Type: 'Customer Invoice', partner: S.names.lambat, journal: N.sales_journal};
  await doc(c, 's1', {...who, date: T.day(-80), ref: 'S1'}, [{'Label': 'Services of the autumn', 'Quantity': 1, 'Unit Price': 1000, 'Taxes': '0% NA'}], 'Invoices', 1000, PF); await doc(c, 's2', {...who, date: T.day(-51), ref: 'S2'}, [{'Product': N.advice, 'Quantity': 5, 'Unit Price': 100}], 'Invoices', 540, PF); await doc(c, 's3', {...who, ref: 'S3'}, [{'Product': N.advice, 'Quantity': 3, 'Unit Price': 100}], 'Invoices', 324, PF);
  for (const [k, due, total] of [['s1', T.day(-50), 1000], ['s2', T.day(-21), 540], ['s3', T.day(30), 324]]) await c.until(INV, S[k], {'Payment Terms': '30 Days', 'Due Date': due, 'Amount Due': total, 'Payment Status': 'Not Paid'}, 60);
  if (!S.account) { await fresh(PAY, 'Customer Payments'); await ems.fill({'Partner Type': 'Customer'}); await choose('Payment Type', 'Receive'); await ems.fill({'Journal': N.bank_journal, 'Customer/Vendor': S.names.lambat, 'Amount': 200, 'Date': today, 'Memo': T.name('On account')}); if (!(await ems.value('Payment Method')).includes(N.bank_journal)) await ems.fill({'Payment Method': `Manual Payment (${N.bank_journal})`}); const r = await ems.submit(); c.saved('payment', r); S.account = r.rowId; }
  if ((await api.get(PAY, S.account, ['Status'])).Status === 'Draft') { await calm(PAY, S.account); await ems.open(PAY, S.account, 'Customer Payments'); await press(c, 'Confirm'); } S.accountNo = (await c.until(PAY, S.account, {'Status': 'Paid', 'Amount': 200, 'Number': /\d/}, 120)).Number;
  const e = await poll(() => api.related(PAY, S.account, 'Journal Entry', ['Number', 'Status']), v => v && v[0] && v[0].Number === S.accountNo, 60) || []; c.eq('its entry carries the number of the payment', (e[0] || {}).Number, S.accountNo);
}, {limit: 960});
await T.step(2, async c => {
  for (const [view, want] of [['To Collect', {s1: true, s2: true, s3: true}], ['Overdue', {s1: true, s2: true, s3: false}]]) for (const k of ['s1', 's2', 's3']) c.eq(`${k.toUpperCase()} in ${view}`, await inView(INV, view, S[k], want[k], S[k + 'No']), want[k]);
}, {limit: 300});
await T.step(3, async c => {
  const n = new Date(today + 'T00:00:00Z'), end = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), 0)).toISOString().slice(0, 10);
  for (const [key, to, want] of [['aged', today, {'At Date': 124, '1-30': 540, '31-60': 1000, 'Total': 1664}], ['agedLast', end, {'At Date': 540, '1-30': 1000, '31-60': zero, 'Total': 1540}]]) {
    if (!S[key]) { const r = await create(AR, {'Report': 'Aged Receivable', 'Date To': to}, 'Aged Receivable'); c.saved(`report to ${to}`, r); S[key] = r.rowId; } await c.until(AR, S[key], {'Status': 'Ready', 'Date To': to}, 120);
    const l = await poll(async () => (await api.find('Report Lines', '', ['Name', 'At Date', '1-30', '31-60', '61-90', '91-120', 'Older', 'Total'], {where: {'Aged of': S[key], 'Name': S.names.lambat}})), undefined, 60) || []; c.eq(`${to}: lines of the customer`, l.length, 1); for (const [f, v] of Object.entries(want)) c.eq(`${to}: ${f}`, (l[0] || {})[f], v);
  }
}, {limit: 300});
await T.step(4, async c => {
  if ((await api.get(INV, T.need('s2'), ['Disputed'])).Disputed !== 'on') { await ems.open(INV, S.s2, 'Invoices'); await ems.tab('Invoice Lines'); await ems.fill({'Disputed': 'on'}); const r = await ems.save(); c.saved('Disputed ticked', r); } await c.until(INV, S.s2, {'Disputed': 'on', 'Status': 'Posted'}, 40);
  const l = (await api.find('Reminder Levels', '', ['Name', 'Days', 'Active'])).filter(x => x.Active === 'on').sort((a, b) => num(a.Days) - num(b.Days)); c.ok('each active level has a Name and its Days', l.length > 0 && l.every(x => x.Name && num(x.Days) > 0), l.map(x => `${x.Name} ${num(x.Days)}`).join(' ; ')); c.ok('S1, 50 days late, is past the last one', num((l[l.length - 1] || {}).Days) < 50, num((l[l.length - 1] || {}).Days));
}, {limit: 150});

// ═══ part 2
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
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
const ACT = 'Activities', SOA = 'Statements of Account', AR = 'Accounting Reports', LAUNCH = 'Activity Plan Launches', PLANS = 'Activity Plans', ME = 'Boon Hong Chai (Travis)', PF = B.code_pfx_sales_journal;
// a choice shown as radio buttons: a second press on the chosen one would take it off
const choose = async (f, v) => { const {loc} = await ems.item(f), l = loc.locator(`label[title="${v}"]`).first(); if (!(await l.locator('input').isChecked())) await l.click(); await sleep(300); };
// a button that opens the form of another worksheet
const openForm = async (id, button, ws) => { await ems.open(INV, id, 'Invoices'); await ems.press(button, {confirm: false}); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(600, 7000); ems.cur = L.wsMeta(ws); };
const acts = async () => (await api.find(ACT, '', ['Summary', 'Due Date', 'Assigned To ', 'Activity Types', 'Status'], {where: {'Invoice': S.s1}}));
const statement = async c => { const had = (await api.find(SOA, '', ['Name'], {where: {'Customer': T.need('lambat')}})).map(x => x._rowid); await ems.open('Contacts', S.lambat, 'Contacts'); await press(c, 'Statement of Account'); return ((await poll(async () => (await api.find(SOA, '', ['Name'], {where: {'Customer': S.lambat}})).filter(x => !had.includes(x._rowid)))) || [])[0]?._rowid; };
const shut = async () => { await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(500); };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
// Print › the template on the open record → the text of the Word file behind it, and a picture of the preview for the eye
const printed = async rx => { const p = ems.page; await p.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const li = p.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem'), all = (await li.allInnerTexts()).map(x => x.trim()).filter(x => x && !x.includes('\n')), label = all.find(x => rx.test(x)); if (!label) throw new Error('templates offered: ' + all.join(', '));
  const tab = p.context().waitForEvent('page', {timeout: 20000}); await li.filter({hasText: new RegExp('^\\s*' + label.replace(/[/()]/g, '\\$&') + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(6000); await n.screenshot({path: `${ems.dir}/${T.id}-print.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-statement.docx`; await (await w).saveAs(f);
    return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
await T.step(5, async c => {
  if (!S.soa) S.soa = await statement(c); const g = await c.until(SOA, T.need('soa'), {'Customer': S.names.lambat, 'Total Due': /RM\s*1,664\.00/, 'Overdue': /RM\s*1,540\.00/, 'Not Due': 124, '1 to 30 Days': 540, '31 to 60 Days': 1000, 'Sent': 'off'}, 90);
  const l = await poll(() => api.related(SOA, S.soa, 'Lines', ['Number', 'Reference', 'Due Date', 'Days Overdue', 'Amount', 'Amount Due', 'Currency']), v => v && v.length >= 4, 60) || []; c.eq('lines', l.length, 4); const of = no => l.find(x => x.Number.includes(no)) || {};
  c.eq('S1', of(S.s1No)['Amount Due'], 1000); c.eq('S2', of(S.s2No)['Amount Due'], 540); c.ok('S2 is marked as disputed', /disput/i.test(JSON.stringify(of(S.s2No))), JSON.stringify(of(S.s2No)).slice(50, 260)); c.eq('S3', of(S.s3No)['Amount Due'], 324); c.eq('the payment', of(S.accountNo)['Amount Due'], -200); S.soaName = (await api.get(SOA, S.soa, ['Name'])).Name;
  await ems.open(SOA, S.soa, SOA); await c.form({'Total Due': /RM\s*1,664\.00/, 'Overdue': /RM\s*1,540\.00/}); c.eq('it stands in Not Sent', await inView(SOA, 'Not Sent', S.soa, true, S.soaName), true);
}, {limit: 200});
await T.step(6, async c => {
  await ems.open(SOA, T.need('soa'), SOA); const p = await ems.press('Send Statement', {confirm: false}); c.has('question', p.window || '', 'Email this statement to the customer, with the PDF attached?'); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.getByText(/^\s*Cancel\s*$/).last().click().catch(() => shut()); await sleep(1500); c.eq('windows left open', await ems.page.locator('.hap-modal:visible, .mdModal:visible').count(), 0);
  await sleep(8000); await c.rec(SOA, S.soa, {'Sent': 'off'});
}, {limit: 120});
await T.step(7, async c => {
  await ems.open(SOA, T.need('soa'), SOA); const p = await printed(/statement/i); for (const [k, v] of [['customer', S.names.lambat], ['S1', S.s1No], ['S2', S.s2No], ['S3', S.s3No], ['payment', S.accountNo], ['total', '1,664.00'], ['overdue', '1,540.00'], ['not due', '124.00'], ['1 to 30 days', '540.00'], ['31 to 60 days', '1,000.00']]) c.has(k, p, v); c.saw(p.slice(0, 500)); c.eq('no place holder is left', /[{}#$]\w{3,}|undefined|NaN/.test(p), false);
}, {limit: 200});
await T.step(8, async c => {
  const due = `${T.day(1)} 10:00`; if (!S.call) { await openForm(T.need('s1'), 'Schedule Activity', ACT); await ems.fill({'Activity Types': 'Call'}); await ems.idle(700, 6000); await sleep(1000); await ems.fill({'Summary': T.name('call about S1'), 'Due Date': due}); if (!(await ems.value('Assigned To ') || '').includes(ME)) await ems.fill({'Assigned To ': ME}); const r = await ems.submit(); c.saved('call', r); S.call = r.rowId; S.names = {...S.names, call: T.name('call about S1')}; }
  await c.until(ACT, S.call, {'Summary': S.names.call, 'Invoice': new RegExp(S.s1No), 'Status': 'Scheduled'}, 60); await calm(ACT, S.call); await c.rec(ACT, S.call, {'Due Date': new RegExp('^' + due), 'Activity Types': 'Call', 'Assigned To ': ME});
  const l = await poll(() => api.related(INV, S.s1, 'Activities', ['Summary', 'Due Date'])) || []; c.ok('it stands under Activities of S1', l.some(x => x.Summary === S.names.call && x['Due Date'].startsWith(due)), l.map(x => `${x.Summary} ${x['Due Date']}`).join(' ; '));
}, {limit: 200});
await T.step(9, async c => {
  const TBL = 'Activities To Create'; if (!S.plan) { await fresh(PLANS, PLANS); await ems.fill({'Plan Name': T.name('late payer plan'), 'Model': 'Invoice'}); for (const [s, t, n] of [['Call the customer', 'Call', 1], ['Write a letter', 'To-Do', 7]]) await ems.addRow(TBL, {'Summary': s, 'Activity Type': t, 'Assignment': 'Default User', 'Assigned To': ME, 'Interval': n, 'Unit': 'Days', 'Trigger': 'After Plan Date'}); const r = await ems.submit(); c.saved('plan', r); S.plan = r.rowId; S.names = {...S.names, plan: T.name('late payer plan')}; }
  await c.lines(PLANS, S.plan, TBL, [{'Summary': 'Call the customer', 'Activity Type': 'Call', 'Assignment': 'Default User', 'Assigned To': ME, 'Interval': 1, 'Unit': 'Days', 'Trigger': 'After Plan Date'}, {'Summary': 'Write a letter', 'Activity Type': 'To-Do', 'Interval': 7, 'Assigned To': ME}], {secs: 30});
  if (!S.launch) { await openForm(T.need('s1'), 'Launch Plan', LAUNCH); await ems.fill({'Activity Plan': S.names.plan, 'Plan Date': today}); if (!(await ems.value('Responsible') || '').includes(ME)) await ems.fill({'Responsible': ME}); const r = await ems.submit(); c.saved('launch', r); S.launch = r.rowId; }
  const l = await poll(acts, v => v && v.length >= 3, 90) || []; c.eq('activities of S1', l.length, 3); for (const [s, day] of [['Call the customer', T.day(1)], ['Write a letter', T.day(7)]]) { const x = l.find(x => x.Summary.includes(s)) || {}; c.eq(`${s}: due`, (x['Due Date'] || '').slice(0, 10), day); c.eq(`${s}: for`, x['Assigned To '], ME); }
  await ems.open(PLANS, S.plan); if ((await ems.buttons()).some(b => b.enabled && b.name === 'Archive')) await press(c, 'Archive'); await c.until(PLANS, S.plan, {'Active': 'off'}, 40); await openForm(S.s1, 'Launch Plan', LAUNCH); const o = await Till.offers('Activity Plan', S.names.plan); c.ok('the archived plan is no longer offered', !o.includes(S.names.plan), o.slice(0, 3).join(', ') || 'nothing'); await ems.cancelNew();
}, {limit: 330});

// ═══ part 3
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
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
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 60) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); return l; };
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
const ACT = 'Activities', SOA = 'Statements of Account', AR = 'Accounting Reports', LAUNCH = 'Activity Plan Launches', PLANS = 'Activity Plans', ME = 'Boon Hong Chai (Travis)', PF = B.code_pfx_sales_journal;
// a choice shown as radio buttons: a second press on the chosen one would take it off
const choose = async (f, v) => { const {loc} = await ems.item(f), l = loc.locator(`label[title="${v}"]`).first(); if (!(await l.locator('input').isChecked())) await l.click(); await sleep(300); };
// a button that opens the form of another worksheet
const openForm = async (id, button, ws) => { await ems.open(INV, id, 'Invoices'); await ems.press(button, {confirm: false}); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(600, 7000); ems.cur = L.wsMeta(ws); };
const acts = async () => (await api.find(ACT, '', ['Summary', 'Due Date', 'Assigned To ', 'Activity Types', 'Status'], {where: {'Invoice': S.s1}}));
const statement = async c => { const had = (await api.find(SOA, '', ['Name'], {where: {'Customer': T.need('lambat')}})).map(x => x._rowid); await ems.open('Contacts', S.lambat, 'Contacts'); await press(c, 'Statement of Account'); return ((await poll(async () => (await api.find(SOA, '', ['Name'], {where: {'Customer': S.lambat}})).filter(x => !had.includes(x._rowid)))) || [])[0]?._rowid; };
// an open item stands on the invoice some seconds after its entry was confirmed (Outstanding Credits); then Add offers it
const add = async (c, id, no, view, entry) => { const t0 = Date.now(), ids = new Set((await api.related(INV, entry, 'Items', [])).map(x => x._rowid)), there = await poll(async () => (await api.related(INV, id, 'Outstanding Credits', [])).some(x => ids.has(x._rowid)), undefined, 90); c.ok(`${no} stands under Outstanding Credits`, !!there, `after ${Math.round((Date.now() - t0) / 1000)} s`); await poll(async () => { await ems.open(INV, id, view); return (await ems.buttons()).some(b => b.enabled && b.name === 'Add'); }, undefined, 60); await ems.press('Add', {confirm: false}); await (await ems.item('Item to Add')).loc.locator('.customFormItemControl').first().click(); const o = ems.page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText(no, {exact: false}).last(); await o.waitFor({timeout: 15000}); await o.click(); await sleep(600); c.saved(`Add ${no}`, await ems.submit()); };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
await T.step(10, async c => {
  const id = T.need('s1'); if ((await api.get(INV, id, ['Payment Status']))['Payment Status'] !== 'Paid') { await ems.open(INV, id, 'Invoices'); await payWith(c, {'Payment Method': `Manual Payment (${N.bank_journal})`, 'Payment Amount': 1000, 'Payment Date': today}); }
  await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': zero}, 120); c.eq('S1 in Overdue', await inView(INV, 'Overdue', id, false, S.s1No), false); c.eq('S2 in Overdue', await inView(INV, 'Overdue', S.s2, true, S.s2No), true);
}, {limit: 240});
await T.step(11, async c => {
  if (!S.lost) {
    await fresh(INV, 'Journal Entries'); await ems.fill({'Type': 'Journal Entry'}); await ems.idle(500, 4000); await ems.fill({'Accounting Date': today, 'Journal': N.entries_journal}); await ems.tab('Other Info'); await ems.fill({'Customer Reference': T.name('lost: Lambat Bayar')}); await ems.tab('Journal Items');
    await ems.addRow('Items', {'Label': 'Debt lost', 'Account': N.bad_debts, 'Debit': 540}); await ems.addRow('Items', {'Label': 'Debt lost', 'Account': '220100', 'Partner': S.names.lambat, 'Credit': 540}); const r = await ems.submit(); c.saved('entry', r); S.lost = r.rowId; }
  if ((await api.get(INV, S.lost, ['Status'])).Status === 'Draft') { await calm(INV, S.lost); await ems.open(INV, S.lost, 'Journal Entries'); await press(c, 'Confirm'); }
  S.lostNo = (await c.until(INV, S.lost, {'Status': 'Posted', 'Number': new RegExp(`^${B.code_pfx_entries_journal}/${Y}/\\d+$`)}, 120)).Number; await money(c, 'entry', S.lost, [[rx(N.bad_debts), 540, 0], [/^220100/, 0, 540]]);
  if ((await api.get(INV, T.need('s2'), ['Payment Status']))['Payment Status'] !== 'Paid') { await c.rec(INV, S.s2, {'Status': 'Posted'}); await add(c, S.s2, S.lostNo, 'Invoices', S.lost); }
  await c.until(INV, S.s2, {'Payment Status': 'Paid', 'Amount Due': zero, 'Status': 'Posted'}, 120); c.eq('S2 in Overdue', await inView(INV, 'Overdue', S.s2, false, S.s2No), false);
}, {limit: 330});
await T.step(12, async c => {
  if (!S.soa2) S.soa2 = await statement(c); await c.until(SOA, T.need('soa2'), {'Customer': S.names.lambat, 'Total Due': /RM\s*124\.00/, 'Overdue (MYR)': zero, 'Overdue': /^RM\s*0\.00$/, 'Not Due': 124}, 90);
  const l = await poll(() => api.related(SOA, S.soa2, 'Lines', ['Number', 'Amount Due']), v => v && v.length >= 2, 60) || []; c.eq('lines', l.length, 2); c.eq('S3', (l.find(x => x.Number.includes(S.s3No)) || {})['Amount Due'], 324); c.eq('the payment', (l.find(x => x.Number.includes(S.accountNo)) || {})['Amount Due'], -200); await ems.open(SOA, S.soa2, SOA); await c.form({'Total Due': /RM\s*124\.00/, 'Overdue (MYR)': zero});
}, {limit: 200});
