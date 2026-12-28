// ═══ part 1
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', PAY = 'Payments', COA = 'Chart of Accounts', JI = 'Journal Items', CON = 'Contacts', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, r2 = x => Math.round(x * 100) / 100, rx = name => new RegExp('^' + name.slice(0, 6));      // an account by its code
const errs = p => [...((p || {}).errors || []), ...((p || {}).messages || [])].join(' ');
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, errs(p)); return p; };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const statusOf = async id => (await api.get(INV, id, ['Status'])).Status;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };      // until no workflow has changed the record for 6 s
// what a workflow told the user: its message is not seen in this browser, the run history has it · the reason, on the form or in the run history
const said = async (wf, since, more = [], secs = 90) => { for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim(); if ((!/^no run/.test(o) && !/\| running \|/.test(o)) || Date.now() - t0 > secs * 1000) return o; } };
const reason = async (p, wf, since, words, more = []) => { let says = errs(p); for (let i = 0; i < 12 && !words.test(says); i++) { await sleep(3000); says = errs(p) + ' ' + await said(wf, since, more, 10).catch(() => ''); } return says; };
// the menu of the open record (…)
const menu = async () => { const p = ems.page, b = p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last(); if (!(await b.count())) return ''; await b.click(); await sleep(1100); const t = (await p.locator('.hap-dropdown:visible, .ming.Menu:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts()).join(' / ').replace(/\s+/g, ' '); await p.mouse.click(700, 12); await sleep(500); return t; };
// the items of an entry that carry money: [[account, debit, credit], …] in any order
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 90) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); return l; };
const partner = async (c, key, name, more = {}, view = 'Contacts') => { if (S[key]) return; const r = await ems.create(CON, {'Name': T.name(name), 'Country': 'Malaysia', ...more}, view); c.saved(name, r); S[key] = r.rowId; S.names = {...(S.names || {}), [key]: T.name(name)}; };
// a document typed in the form with its lines · confirmed
const draft = async (c, key, v, lines, view, total) => { if (!S[key]) { await ems.startNew(INV, view); await ems.fill({'Type': v.Type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': v.partner, 'Invoice Date': v.date || today, 'Journal': v.journal, ...(v.ref ? {'Customer Reference': T.name(v.ref)} : {}), ...(v.more || {})}); await ems.tab('Invoice Lines'); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } return c.until(INV, T.need(key), {'Total': total}, 90); };
const confirm = async (c, key, view, prefix, total) => { const id = T.need(key); if (await statusOf(id) === 'Draft') { await calm(INV, id); await ems.open(INV, id, view); await press(c, 'Confirm'); } const g = await c.until(INV, id, {'Status': 'Posted', 'Number': new RegExp(`^${prefix}/${Y}/\\d{5}$`), ...(total === undefined ? {} : {'Total': total})}, 120); S[key + 'No'] = g.Number; return g; };
const SP = B.code_pfx_sales_journal, PP = B.code_pfx_purchase_journal, EP = B.code_pfx_entries_journal, CONFIRM = '6aa9f89b4f2a99acac043704';
const AD = 'Analytic Distributions', AA = 'Analytic Accounts', AL = 'Analytic Lines';
S.names = S.names || {kl: T.name('Kuala Lumpur'), pg: T.name('Penang'), kita: T.name('Pejabat Kita'), dewan: T.name('Dewan Kota')}; const M = S.names;
// the analytic lines of an account that a document wrote: [[amount, category], …]
const lines = async (acc, doc) => (await api.find(AL, '', ['Date', 'Amount', 'Category', 'Description', 'Invoice'], {where: {'Analytic Account': acc, ...(doc ? {'Invoice': doc} : {})}}));
const line1 = async (c, label, acc, doc, amount, category) => { const good = l => l && l.length === 1 && num(l[0].Amount) === amount, l = await poll(() => lines(acc, doc), good, 90) || []; c.ok(`${label}: one line of ${amount}`, good(l), l.map(x => `${x.Date} ${x.Amount} ${x.Category}`).join(' ; ') || 'no line'); if (l[0]) { c.eq(`${label}: Category`, l[0].Category, category); c.eq(`${label}: Date`, l[0].Date, today); } return l; };
const share = async (id, acc) => (await poll(async () => { for (const r of await api.related(INV, id, 'Analytic Distribution', ['Percentage'])) { const g = await api.get(AD, r._rowid, ['Analytic Account', 'Percentage', 'Invoice Line']); if (g['Analytic Account'] === acc) return {...g, id: r._rowid}; } return null; }, undefined, 15)) || {};
const shares = async id => { const l = await api.related(INV, id, 'Analytic Distribution', ['Analytic Account', 'Percentage']); return l.map(x => `${x['Analytic Account'].split(' ').slice(-2).join(' ')} ${num(x.Percentage)}`).sort(); };
const onForm = async (id, view = 'Bills') => { await ems.open(INV, id, view); await ems.tab('Invoice Lines'); };
const lineNo = async acc => (await poll(async () => { const r = await ems.rows('Analytic Distribution'); return (Array.isArray(r) ? r : []).findIndex(x => Object.values(x).some(v => String(v).includes(acc))) + 1; }, v => v > 0, 90));      // the row of the share of this account
await T.step(1, async c => {
  for (const k of ['kl', 'pg']) { if (!S[k]) { const r = await ems.create(AA, {'Analytic Account': M[k], 'Plan': 'Departments'}, 'Analytic Accounts'); c.saved(M[k], r); S[k] = r.rowId; }
    await c.until(AA, S[k], {'Analytic Account': M[k], 'Plan': 'Departments', 'Active': 'on'}, 90); await ems.open(AA, S[k]); await c.form({'Debit': 0, 'Credit': 0, 'Balance': 0, 'Active': 'on'}); }
});
await T.step(2, async c => {
  if (!S.kita) { const r = await ems.create(CON, {'Name': M.kita, 'Country': 'Malaysia'}, 'Vendors'); c.saved('vendor', r); S.kita = r.rowId; }
  await draft(c, 'bill', {Type: 'Vendor Bill', partner: M.kita, journal: N.purchase_journal, ref: 'RENT-12'}, [{'Label': 'Rent', 'Quantity': 1, 'Unit Price': 1000, 'Account': N.office_costs, 'Taxes': '10% G'}], 'Bills', 1100);
  await calm(INV, S.bill); await onForm(S.bill);
  if (!S.sh60) {
    const r = await ems.addRow('Analytic Distribution', {'Invoice Line': 'Rent', 'Analytic Account': M.kl, 'Percentage': 120}); c.refused('120 percent', r, /100/); await ems.shot(T.id + '-2-120'); c.eq('shares stored', (await api.related(INV, S.bill, 'Analytic Distribution', ['Percentage'])).length, 0);
    await ems.fill({'Percentage': 60}, {ws: AD}); const q = await ems.submit(); c.saved('share of 60', q); S.sh60 = q.rowId;
  }
  if (!S.sh40) { await onForm(S.bill); const r = await ems.addRow('Analytic Distribution', {'Invoice Line': 'Rent', 'Analytic Account': M.pg, 'Percentage': 40}); c.saved('share of 40', r); S.sh40 = r.rowId; }
  await c.rec(AD, S.sh60, {'Percentage': 60, 'Analytic Account': M.kl, 'Invoice Line': /Rent/}); await c.rec(AD, S.sh40, {'Percentage': 40, 'Analytic Account': M.pg, 'Invoice Line': /Rent/}); c.eq('two shares on the bill', (await api.related(INV, S.bill, 'Analytic Distribution', ['Percentage'])).length, 2);
  await ems.reload(); await c.form({'Total': 1100, 'Status': 'Draft'}); c.eq('no analytic line yet', (await lines(S.kl)).length + (await lines(S.pg)).length, 0);
}, {limit: 360});
await T.step(3, async c => {
  await confirm(c, 'bill', 'Bills', PP, 1100); await line1(c, 'Kuala Lumpur', S.kl, S.bill, -660, 'Vendor Bill'); await line1(c, 'Penang', S.pg, S.bill, -440, 'Vendor Bill');
  await money(c, 'the SST is part of the cost', S.bill, [[rx(N.office_costs), 1000, 0], [rx(N.office_costs), 100, 0], [/^440100/, 0, 1100]]);
}, {limit: 240});

// ═══ part 2
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', PAY = 'Payments', COA = 'Chart of Accounts', JI = 'Journal Items', CON = 'Contacts', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, r2 = x => Math.round(x * 100) / 100, rx = name => new RegExp('^' + name.slice(0, 6));      // an account by its code
const errs = p => [...((p || {}).errors || []), ...((p || {}).messages || [])].join(' ');
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, errs(p)); return p; };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const statusOf = async id => (await api.get(INV, id, ['Status'])).Status;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };      // until no workflow has changed the record for 6 s
// what a workflow told the user: its message is not seen in this browser, the run history has it · the reason, on the form or in the run history
const said = async (wf, since, more = [], secs = 90) => { for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim(); if ((!/^no run/.test(o) && !/\| running \|/.test(o)) || Date.now() - t0 > secs * 1000) return o; } };
const reason = async (p, wf, since, words, more = []) => { let says = errs(p); for (let i = 0; i < 12 && !words.test(says); i++) { await sleep(3000); says = errs(p) + ' ' + await said(wf, since, more, 10).catch(() => ''); } return says; };
// the menu of the open record (…)
const menu = async () => { const p = ems.page, b = p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last(); if (!(await b.count())) return ''; await b.click(); await sleep(1100); const t = (await p.locator('.hap-dropdown:visible, .ming.Menu:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts()).join(' / ').replace(/\s+/g, ' '); await p.mouse.click(700, 12); await sleep(500); return t; };
// the items of an entry that carry money: [[account, debit, credit], …] in any order
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 90) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); return l; };
const partner = async (c, key, name, more = {}, view = 'Contacts') => { if (S[key]) return; const r = await ems.create(CON, {'Name': T.name(name), 'Country': 'Malaysia', ...more}, view); c.saved(name, r); S[key] = r.rowId; S.names = {...(S.names || {}), [key]: T.name(name)}; };
// a document typed in the form with its lines · confirmed
const draft = async (c, key, v, lines, view, total) => { if (!S[key]) { await ems.startNew(INV, view); await ems.fill({'Type': v.Type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': v.partner, 'Invoice Date': v.date || today, 'Journal': v.journal, ...(v.ref ? {'Customer Reference': T.name(v.ref)} : {}), ...(v.more || {})}); await ems.tab('Invoice Lines'); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } return c.until(INV, T.need(key), {'Total': total}, 90); };
const confirm = async (c, key, view, prefix, total) => { const id = T.need(key); if (await statusOf(id) === 'Draft') { await calm(INV, id); await ems.open(INV, id, view); await press(c, 'Confirm'); } const g = await c.until(INV, id, {'Status': 'Posted', 'Number': new RegExp(`^${prefix}/${Y}/\\d{5}$`), ...(total === undefined ? {} : {'Total': total})}, 120); S[key + 'No'] = g.Number; return g; };
const SP = B.code_pfx_sales_journal, PP = B.code_pfx_purchase_journal, EP = B.code_pfx_entries_journal, CONFIRM = '6aa9f89b4f2a99acac043704';
const AD = 'Analytic Distributions', AA = 'Analytic Accounts', AL = 'Analytic Lines';
S.names = S.names || {kl: T.name('Kuala Lumpur'), pg: T.name('Penang'), kita: T.name('Pejabat Kita'), dewan: T.name('Dewan Kota')}; const M = S.names;
// the analytic lines of an account that a document wrote: [[amount, category], …]
const lines = async (acc, doc) => (await api.find(AL, '', ['Date', 'Amount', 'Category', 'Description', 'Invoice'], {where: {'Analytic Account': acc, ...(doc ? {'Invoice': doc} : {})}}));
const line1 = async (c, label, acc, doc, amount, category) => { const good = l => l && l.length === 1 && num(l[0].Amount) === amount, l = await poll(() => lines(acc, doc), good, 90) || []; c.ok(`${label}: one line of ${amount}`, good(l), l.map(x => `${x.Date} ${x.Amount} ${x.Category}`).join(' ; ') || 'no line'); if (l[0]) { c.eq(`${label}: Category`, l[0].Category, category); c.eq(`${label}: Date`, l[0].Date, today); } return l; };
const share = async (id, acc) => (await poll(async () => { for (const r of await api.related(INV, id, 'Analytic Distribution', ['Percentage'])) { const g = await api.get(AD, r._rowid, ['Analytic Account', 'Percentage', 'Invoice Line']); if (g['Analytic Account'] === acc) return {...g, id: r._rowid}; } return null; }, undefined, 15)) || {};
const shares = async id => { const l = await api.related(INV, id, 'Analytic Distribution', ['Analytic Account', 'Percentage']); return l.map(x => `${x['Analytic Account'].split(' ').slice(-2).join(' ')} ${num(x.Percentage)}`).sort(); };
const onForm = async (id, view = 'Bills') => { await ems.open(INV, id, view); await ems.tab('Invoice Lines'); };
const lineNo = async acc => (await poll(async () => { const r = await ems.rows('Analytic Distribution'); return (Array.isArray(r) ? r : []).findIndex(x => Object.values(x).some(v => String(v).includes(acc))) + 1; }, v => v > 0, 90));      // the row of the share of this account
await T.step(4, async c => {
  const id = T.need('bill'), all = async () => [...await lines(S.kl, id), ...await lines(S.pg, id)].map(x => num(x.Amount)).sort((a, b) => a - b).join(' '), before = await all();
  await onForm(id); let offer = 'a form for a new share opened'; try { await ems.addRow('Analytic Distribution', {'Invoice Line': 'Rent', 'Analytic Account': M.kl, 'Percentage': 10}); } catch (e) { offer = e.message; } c.ok('no share can be added on the posted bill', /offers no new row/.test(offer), offer.slice(0, 200)); await ems.cancelNew();
  await onForm(id); await ems.openRow('Analytic Distribution', await lineNo(M.kl)); const st = await ems.state('Percentage', {ws: AD}); c.ok('the share opened from the bill is closed for typing', st.shown && st.readonly, JSON.stringify(st)); await ems.shot(T.id + '-4-share'); await ems.closeRow();
  await ems.open(AD, S.sh60, 'All'); const s2 = await ems.state('Percentage'); c.ok('it is closed on its own page too', s2.shown && s2.readonly, JSON.stringify(s2)); const b = await names(), m = await menu(); c.ok('no Remove Share', !b.includes('Remove Share'), b.join(', ') || 'no button'); c.ok('no Delete in the menu', !!m && !/Delete/i.test(m), m || 'no menu was read');
  await c.rec(AD, S.sh60, {'Percentage': 60}); c.eq('the analytic lines are as before', await all(), before);
}, {limit: 240});
await T.step(5, async c => {
  const id = T.need('bill');
  if (!S.reset) { if (await statusOf(id) === 'Posted') { await ems.open(INV, id, 'Bills'); await press(c, 'Reset to Draft'); } await c.until(INV, id, {'Status': 'Draft'}, 90); const gone = await poll(async () => [...await lines(S.kl, id), ...await lines(S.pg, id)], v => v && !v.length, 90); c.eq('analytic lines after the reset', (gone || []).length, 0); S.reset = 1; }
  for (const [k, p, s] of [['kl', 70, 'sh60'], ['pg', 30, 'sh40']]) if (num((await api.get(AD, S[s], ['Percentage'])).Percentage) !== p) { await calm(INV, id); await onForm(id); c.saved(`share of ${p}`, await ems.editRow('Analytic Distribution', await lineNo(M[k]), {'Percentage': p})); }
  await c.until(AD, S.sh60, {'Percentage': 70}, 90); await c.until(AD, S.sh40, {'Percentage': 30}, 90); const no = S.billNo;
  await confirm(c, 'bill', 'Bills', PP, 1100); c.eq('the bill keeps its number', S.billNo, no); await sleep(6000); await line1(c, 'Kuala Lumpur', S.kl, id, -770, 'Vendor Bill'); await line1(c, 'Penang', S.pg, id, -330, 'Vendor Bill');
  await ems.list(AL, 'Analytic Items'); const rows = await ems.listRows(S.billNo), l = (Array.isArray(rows) ? rows : []).map(r => `${r['Analytic Account']} ${num(r.Amount)}`).sort(); c.eq('the list Analytic Items shows the two', l.join(' ; '), [`${M.kl} -770`, `${M.pg} -330`].sort().join(' ; '));
}, {limit: 300});
await T.step(6, async c => {
  await draft(c, 'bill2', {Type: 'Vendor Bill', partner: M.kita, journal: N.purchase_journal, ref: 'CLEAN-12'}, [{'Label': 'Cleaning', 'Quantity': 1, 'Unit Price': 100, 'Account': N.office_costs}], 'Bills', 100); await c.rec(INV, S.bill2, {'Tax': 0, 'Status': 'Draft'});
  for (const [k, s] of [['kl', 'b2kl'], ['pg', 'b2pg']]) if (!S[s]) { await calm(INV, S.bill2); await onForm(S.bill2); const r = await ems.addRow('Analytic Distribution', {'Invoice Line': 'Cleaning', 'Analytic Account': M[k], 'Percentage': 50}); c.saved(`share of ${M[k]}`, r); S[s] = r.rowId; }
  if (!S.removed) { await onForm(S.bill2); await ems.openRow('Analytic Distribution', await lineNo(M.kl)); const q = await ems.press('Remove Share', {confirm: false}); c.ok('it asks first', /Remove this share from the line/i.test(JSON.stringify(q)), JSON.stringify(q).slice(0, 200)); await ems.shot(T.id + '-6-ask');
    await ems.page.locator('.hap-modal:visible button').filter({hasText: 'Remove Share'}).last().click(); const g = await poll(async () => (await api.related(INV, S.bill2, 'Analytic Distribution', ['Percentage'])).length, v => v === 1, 90); c.eq('shares left on the bill', g, 1); S.removed = g === 1 ? 1 : 0; }
  c.ok('the share of Kuala Lumpur is gone', !!(await api.get(AD, S.b2kl, ['Percentage'])).missing || !(await api.get(AD, S.b2kl, ['Percentage'])).Percentage, 'still there');
  if (num((await api.get(AD, S.b2pg, ['Percentage'])).Percentage) !== 100) { await calm(INV, S.bill2); await onForm(S.bill2); c.saved('Penang takes all', await ems.editRow('Analytic Distribution', 1, {'Percentage': 100})); }
  await c.until(AD, S.b2pg, {'Percentage': 100, 'Analytic Account': M.pg}, 90); await c.rec(INV, S.bill2, {'Status': 'Draft'});
}, {limit: 360});

// ═══ part 3
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', PAY = 'Payments', COA = 'Chart of Accounts', JI = 'Journal Items', CON = 'Contacts', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, r2 = x => Math.round(x * 100) / 100, rx = name => new RegExp('^' + name.slice(0, 6));      // an account by its code
const errs = p => [...((p || {}).errors || []), ...((p || {}).messages || [])].join(' ');
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, errs(p)); return p; };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const statusOf = async id => (await api.get(INV, id, ['Status'])).Status;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };      // until no workflow has changed the record for 6 s
// what a workflow told the user: its message is not seen in this browser, the run history has it · the reason, on the form or in the run history
const said = async (wf, since, more = [], secs = 90) => { for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim(); if ((!/^no run/.test(o) && !/\| running \|/.test(o)) || Date.now() - t0 > secs * 1000) return o; } };
const reason = async (p, wf, since, words, more = []) => { let says = errs(p); for (let i = 0; i < 12 && !words.test(says); i++) { await sleep(3000); says = errs(p) + ' ' + await said(wf, since, more, 10).catch(() => ''); } return says; };
// the menu of the open record (…)
const menu = async () => { const p = ems.page, b = p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last(); if (!(await b.count())) return ''; await b.click(); await sleep(1100); const t = (await p.locator('.hap-dropdown:visible, .ming.Menu:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts()).join(' / ').replace(/\s+/g, ' '); await p.mouse.click(700, 12); await sleep(500); return t; };
// the items of an entry that carry money: [[account, debit, credit], …] in any order
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 90) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); return l; };
const partner = async (c, key, name, more = {}, view = 'Contacts') => { if (S[key]) return; const r = await ems.create(CON, {'Name': T.name(name), 'Country': 'Malaysia', ...more}, view); c.saved(name, r); S[key] = r.rowId; S.names = {...(S.names || {}), [key]: T.name(name)}; };
// a document typed in the form with its lines · confirmed
const draft = async (c, key, v, lines, view, total) => { if (!S[key]) { await ems.startNew(INV, view); await ems.fill({'Type': v.Type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': v.partner, 'Invoice Date': v.date || today, 'Journal': v.journal, ...(v.ref ? {'Customer Reference': T.name(v.ref)} : {}), ...(v.more || {})}); await ems.tab('Invoice Lines'); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } return c.until(INV, T.need(key), {'Total': total}, 90); };
const confirm = async (c, key, view, prefix, total) => { const id = T.need(key); if (await statusOf(id) === 'Draft') { await calm(INV, id); await ems.open(INV, id, view); await press(c, 'Confirm'); } const g = await c.until(INV, id, {'Status': 'Posted', 'Number': new RegExp(`^${prefix}/${Y}/\\d{5}$`), ...(total === undefined ? {} : {'Total': total})}, 120); S[key + 'No'] = g.Number; return g; };
const SP = B.code_pfx_sales_journal, PP = B.code_pfx_purchase_journal, EP = B.code_pfx_entries_journal, CONFIRM = '6aa9f89b4f2a99acac043704';
const AD = 'Analytic Distributions', AA = 'Analytic Accounts', AL = 'Analytic Lines';
S.names = S.names || {kl: T.name('Kuala Lumpur'), pg: T.name('Penang'), kita: T.name('Pejabat Kita'), dewan: T.name('Dewan Kota')}; const M = S.names;
// the analytic lines of an account that a document wrote: [[amount, category], …]
const lines = async (acc, doc) => (await api.find(AL, '', ['Date', 'Amount', 'Category', 'Description', 'Invoice'], {where: {'Analytic Account': acc, ...(doc ? {'Invoice': doc} : {})}}));
const line1 = async (c, label, acc, doc, amount, category) => { const good = l => l && l.length === 1 && num(l[0].Amount) === amount, l = await poll(() => lines(acc, doc), good, 90) || []; c.ok(`${label}: one line of ${amount}`, good(l), l.map(x => `${x.Date} ${x.Amount} ${x.Category}`).join(' ; ') || 'no line'); if (l[0]) { c.eq(`${label}: Category`, l[0].Category, category); c.eq(`${label}: Date`, l[0].Date, today); } return l; };
const share = async (id, acc) => (await poll(async () => { for (const r of await api.related(INV, id, 'Analytic Distribution', ['Percentage'])) { const g = await api.get(AD, r._rowid, ['Analytic Account', 'Percentage', 'Invoice Line']); if (g['Analytic Account'] === acc) return {...g, id: r._rowid}; } return null; }, undefined, 15)) || {};
const shares = async id => { const l = await api.related(INV, id, 'Analytic Distribution', ['Analytic Account', 'Percentage']); return l.map(x => `${x['Analytic Account'].split(' ').slice(-2).join(' ')} ${num(x.Percentage)}`).sort(); };
const onForm = async (id, view = 'Bills') => { await ems.open(INV, id, view); await ems.tab('Invoice Lines'); };
const lineNo = async acc => (await poll(async () => { const r = await ems.rows('Analytic Distribution'); return (Array.isArray(r) ? r : []).findIndex(x => Object.values(x).some(v => String(v).includes(acc))) + 1; }, v => v > 0, 90));      // the row of the share of this account
await T.step(7, async c => {
  await partner(c, 'dewan', 'Dewan Kota', {}, 'Customers'); await draft(c, 'inv', {Type: 'Customer Invoice', partner: M.dewan, journal: N.sales_journal, ref: 'PO-16'}, [{'Product': N.advice, 'Quantity': 10, 'Unit Price': 200, 'Taxes': '8% S'}], 'Invoices', 2160);
  if (!S.shInv) { await calm(INV, S.inv); await onForm(S.inv, 'Invoices'); const r = await ems.addRow('Analytic Distribution', {'Invoice Line': N.advice, 'Analytic Account': M.kl, 'Percentage': 100}); c.saved('share of 100', r); S.shInv = r.rowId; }
  await confirm(c, 'inv', 'Invoices', SP, 2160); await line1(c, 'Kuala Lumpur', S.kl, S.inv, 2000, 'Customer Invoice');
}, {limit: 420});
await T.step(8, async c => {
  const id = T.need('inv'); if (!S.cn) { await ems.open(INV, id, 'Invoices'); await press(c, 'Credit Note', {fill: {'Reason displayed on Credit Note': 'Two hours too many', 'Reversal date': today, 'Make a new draft to correct': 'off'}}); S.cn = ((await poll(() => api.find(INV, '', ['Number'], {where: {'Reversal of': id}}))) || [])[0]?._rowid; }
  await c.until(INV, T.need('cn'), {'Type': 'Customer Credit Note', 'Total': 2160}, 90); await calm(INV, S.cn); c.eq('the share came along', (await api.related(INV, S.cn, 'Analytic Distribution', ['Percentage'])).map(x => num(x.Percentage)).join(' '), '100');
  if (await statusOf(S.cn) === 'Draft') { await onForm(S.cn, 'Credit Notes'); await ems.editRow('Lines', 1, {'Quantity': 2}); c.saved('two hours', await ems.save()); await c.until(INV, S.cn, {'Total': 432}, 90); }
  await confirm(c, 'cn', 'Credit Notes', '\\w+', 432); await line1(c, 'Kuala Lumpur', S.kl, S.cn, -400, 'Customer Invoice');
}, {limit: 300});

// ═══ part 4
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', PAY = 'Payments', COA = 'Chart of Accounts', JI = 'Journal Items', CON = 'Contacts', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, r2 = x => Math.round(x * 100) / 100, rx = name => new RegExp('^' + name.slice(0, 6));      // an account by its code
const errs = p => [...((p || {}).errors || []), ...((p || {}).messages || [])].join(' ');
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, errs(p)); return p; };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const statusOf = async id => (await api.get(INV, id, ['Status'])).Status;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };      // until no workflow has changed the record for 6 s
// what a workflow told the user: its message is not seen in this browser, the run history has it · the reason, on the form or in the run history
const said = async (wf, since, more = [], secs = 90) => { for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim(); if ((!/^no run/.test(o) && !/\| running \|/.test(o)) || Date.now() - t0 > secs * 1000) return o; } };
const reason = async (p, wf, since, words, more = []) => { let says = errs(p); for (let i = 0; i < 12 && !words.test(says); i++) { await sleep(3000); says = errs(p) + ' ' + await said(wf, since, more, 10).catch(() => ''); } return says; };
// the menu of the open record (…)
const menu = async () => { const p = ems.page, b = p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last(); if (!(await b.count())) return ''; await b.click(); await sleep(1100); const t = (await p.locator('.hap-dropdown:visible, .ming.Menu:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts()).join(' / ').replace(/\s+/g, ' '); await p.mouse.click(700, 12); await sleep(500); return t; };
// the items of an entry that carry money: [[account, debit, credit], …] in any order
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 90) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; ')); return l; };
const partner = async (c, key, name, more = {}, view = 'Contacts') => { if (S[key]) return; const r = await ems.create(CON, {'Name': T.name(name), 'Country': 'Malaysia', ...more}, view); c.saved(name, r); S[key] = r.rowId; S.names = {...(S.names || {}), [key]: T.name(name)}; };
// a document typed in the form with its lines · confirmed
const draft = async (c, key, v, lines, view, total) => { if (!S[key]) { await ems.startNew(INV, view); await ems.fill({'Type': v.Type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': v.partner, 'Invoice Date': v.date || today, 'Journal': v.journal, ...(v.ref ? {'Customer Reference': T.name(v.ref)} : {}), ...(v.more || {})}); await ems.tab('Invoice Lines'); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } return c.until(INV, T.need(key), {'Total': total}, 90); };
const confirm = async (c, key, view, prefix, total) => { const id = T.need(key); if (await statusOf(id) === 'Draft') { await calm(INV, id); await ems.open(INV, id, view); await press(c, 'Confirm'); } const g = await c.until(INV, id, {'Status': 'Posted', 'Number': new RegExp(`^${prefix}/${Y}/\\d{5}$`), ...(total === undefined ? {} : {'Total': total})}, 120); S[key + 'No'] = g.Number; return g; };
const SP = B.code_pfx_sales_journal, PP = B.code_pfx_purchase_journal, EP = B.code_pfx_entries_journal, CONFIRM = '6aa9f89b4f2a99acac043704';
const AD = 'Analytic Distributions', AA = 'Analytic Accounts', AL = 'Analytic Lines';
S.names = S.names || {kl: T.name('Kuala Lumpur'), pg: T.name('Penang'), kita: T.name('Pejabat Kita'), dewan: T.name('Dewan Kota')}; const M = S.names;
// the analytic lines of an account that a document wrote: [[amount, category], …]
const lines = async (acc, doc) => (await api.find(AL, '', ['Date', 'Amount', 'Category', 'Description', 'Invoice'], {where: {'Analytic Account': acc, ...(doc ? {'Invoice': doc} : {})}}));
const line1 = async (c, label, acc, doc, amount, category) => { const good = l => l && l.length === 1 && num(l[0].Amount) === amount, l = await poll(() => lines(acc, doc), good, 90) || []; c.ok(`${label}: one line of ${amount}`, good(l), l.map(x => `${x.Date} ${x.Amount} ${x.Category}`).join(' ; ') || 'no line'); if (l[0]) { c.eq(`${label}: Category`, l[0].Category, category); c.eq(`${label}: Date`, l[0].Date, today); } return l; };
const share = async (id, acc) => (await poll(async () => { for (const r of await api.related(INV, id, 'Analytic Distribution', ['Percentage'])) { const g = await api.get(AD, r._rowid, ['Analytic Account', 'Percentage', 'Invoice Line']); if (g['Analytic Account'] === acc) return {...g, id: r._rowid}; } return null; }, undefined, 15)) || {};
const shares = async id => { const l = await api.related(INV, id, 'Analytic Distribution', ['Analytic Account', 'Percentage']); return l.map(x => `${x['Analytic Account'].split(' ').slice(-2).join(' ')} ${num(x.Percentage)}`).sort(); };
const onForm = async (id, view = 'Bills') => { await ems.open(INV, id, view); await ems.tab('Invoice Lines'); };
const lineNo = async acc => (await poll(async () => { const r = await ems.rows('Analytic Distribution'); return (Array.isArray(r) ? r : []).findIndex(x => Object.values(x).some(v => String(v).includes(acc))) + 1; }, v => v > 0, 90));      // the row of the share of this account
await T.step(9, async c => {
  for (const [k, amount, s] of [['kl', 50, 'car1'], ['pg', -50, 'car2']]) { if (!S[s]) {
    await ems.startNew(AL, 'Analytic Items'); await ems.fill({'Date': today, 'Description': T.name('Shared car'), 'Analytic Account': M[k]});
    if (k === 'kl') { const n0 = (await lines(S.kl)).length, r = await ems.submit(); c.refused('no figure', r, /Enter an amount or a quantity/i); c.eq('nothing stored', (await lines(S.kl)).length, n0); }
    await ems.fill({'Amount': amount}); const r = await ems.submit(); c.saved(`${amount} on ${M[k]}`, r); S[s] = r.rowId; } await c.until(AL, S[s], {'Amount': amount, 'Category': 'Other', 'Analytic Account': M[k], 'Date': today}, 90); }
});
await T.step(10, async c => {
  const id = T.need('bill2'), active = async () => (await api.get(AA, S.pg, ['Active'])).Active;
  try {
    if (await statusOf(id) === 'Draft') {
      if (await active() !== 'off') c.saved('Penang archived', await ems.edit(AA, S.pg, {'Active': 'off'}, 'Analytic Accounts')); await c.until(AA, S.pg, {'Active': 'off'}, 90); await sleep(4000);
      await ems.open(INV, id, 'Bills'); const since = clock(), p = await ems.press('Confirm'), says = await reason(p, CONFIRM, since, /analytic account of its lines is archived/i); c.ok('it says why', /An analytic account of its lines is archived\. Choose another analytic account first\./i.test(says), says.slice(-260)); await sleep(3000); await c.rec(INV, id, {'Status': 'Draft', 'Number': /^(Draft)?$/});
      await ems.list(AA, 'Archived'); const r = await ems.listRows(M.pg); c.eq('it stands in Archived', (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(M.pg)).length, 1);
    }
  } finally { if (await active() !== 'on') c.saved('Penang active again', await ems.edit(AA, S.pg, {'Active': 'on'}, 'Archived')); }
  await c.until(AA, S.pg, {'Active': 'on'}, 90); await sleep(6000); await confirm(c, 'bill2', 'Bills', PP, 100); await line1(c, 'Penang', S.pg, id, -100, 'Vendor Bill');
}, {limit: 300});
await T.step(11, async c => {
  for (const [k, sum, list, debit, credit] of [['kl', 880, [-770, 2000, -400, 50], 1170, 2050], ['pg', -480, [-330, -50, -100], 480, 0]]) {
    const l = await lines(T.need(k)); c.eq(`lines of ${M[k]}`, l.map(x => num(x.Amount)).sort((a, b) => a - b).join(' '), list.slice().sort((a, b) => a - b).join(' ')); await c.until(AA, S[k], {'Balance': sum, 'Debit': debit, 'Credit': credit}, 90); await ems.open(AA, S[k]); await c.form({'Balance': sum, 'Debit': debit, 'Credit': credit}); }
});
