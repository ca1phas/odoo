// ═══ part 1
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names, pp = B.code_pfx_purchase_journal;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' ')); return p; };
const shows = async text => (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ').includes(text);
const search = async (ws, view, word) => { await ems.list(ws, view); const s = ems.page.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({state: 'visible', timeout: 40000}); if (!(await s.locator('input:visible').count())) { await s.locator('.icon-search').first().click(); await sleep(400); } await s.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000); };
const partner = async (c, key, name) => { if (S[key]) return; const r = await Till.make('Contacts', {'Name': T.name(name), 'Country': 'Malaysia'}, 'Contacts'); c.saved(name, r); S[key] = r.rowId; S.names = {...(S.names || {}), [key]: T.name(name)}; };
// a document typed in the form and confirmed; every reference begins with the same words, so that one search shows them all
const doc = async (c, key, type, who, ref, amount, more = {}) => {
  const sale = /Customer/.test(type), view = sale ? 'Invoices' : 'Bills';
  if (!S[key]) { await Till.fresh(INV, view); await ems.fill({'Type': type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': who, 'Invoice Date': today, 'Journal': sale ? N.sales_journal : N.purchase_journal, 'Customer Reference': T.name('run ' + ref)}); await ems.tab('Invoice Lines'); await ems.addRow('Lines', {'Label': 'Supplies ' + ref, 'Quantity': 1, 'Unit Price': amount, ...(sale ? {'Taxes': '0% NA'} : {'Account': N.office_costs}), ...more}); const r = await ems.submit(); c.saved(ref, r); S[key] = r.rowId; }
  await c.until(INV, T.need(key), {'Total': amount, 'Tax': zero}, 90);
  if ((await api.get(INV, S[key], ['Status'])).Status === 'Draft') { await ems.open(INV, S[key], view); await press(c, 'Confirm'); }
  const g = await c.until(INV, S[key], {'Status': 'Posted', 'Type': type, 'Number': /\/\d{5}$/, 'Total': amount}, 120); S[key + 'No'] = g.Number; return S[key];
};
await T.step(1, async c => {
  await partner(c, 'bunga', 'Kertas Bunga'); await partner(c, 'air', 'Air Minum'); await partner(c, 'bina', 'Bina Jaya'); const nr = '7' + T.code('bank_bunga', 11, '0123456789');
  if (!S.bankBunga) { const r = await Till.make('Bank Accounts', {'Account Holder': S.names.bunga, 'Account Number': nr, 'Bank': 'Maybank'}, 'Bank Accounts'); c.saved('bank account', r); S.bankBunga = r.rowId; } await c.until('Bank Accounts', S.bankBunga, {'Account Number': nr, 'Trust Bank Account': 'off'}, 90);
  await doc(c, 'kb1', 'Vendor Bill', S.names.bunga, 'KB-1', 150); await doc(c, 'kb2', 'Vendor Bill', S.names.bunga, 'KB-2', 100); await doc(c, 'am1', 'Vendor Bill', S.names.air, 'AM-1', 80);
  for (const k of ['kb1', 'kb2']) await c.until(INV, S[k], {'Payment Status': 'Not Paid', 'Recipient Bank': new RegExp('^' + nr)}, 90);
  await search(INV, 'To Pay', T.name('run')); let n = []; for (const t0 = Date.now(); Date.now() - t0 < 25000; await sleep(1000)) { n = []; for (const k of ['kb1', 'kb2', 'am1']) if (await ems.page.locator(`.sheetViewTable .row-id-${S[k]}`).count()) n.push(k); if (n.length === 3) break; } c.eq('of the three bills stand in To Pay', n.length, 3);
  await ems.open(INV, S.kb1, 'Bills'); await ems.tab('Other Info'); c.eq('notice: not trusted', await shows('This bank account is not trusted yet'), true);
}, {limit: 600});
await T.step(2, async c => {
  const id = T.need('bankBunga'); if ((await api.get('Bank Accounts', id, ['Trust Bank Account']))['Trust Bank Account'] !== 'on') { const r = await ems.edit('Bank Accounts', id, {'Trust Bank Account': 'on'}); c.saved('trusted', r); }
  await c.until('Bank Accounts', id, {'Trust Bank Account': 'on'}, 90); await ems.reload(); const s = await ems.state('Account Number'), box = await (await ems.item('Account Number')).loc.locator('.controlDisabled').count(); c.eq('Account Number is closed', s.shown && (s.readonly || box > 0), true);
  for (const k of ['kb1', 'kb2']) { await ems.open(INV, S[k], 'Bills'); await ems.tab('Other Info'); let still = true; for (const t0 = Date.now(); Date.now() - t0 < 60000 && still; await sleep(3000)) { still = await shows('This bank account is not trusted yet'); if (still) { await ems.reload(); await ems.tab('Other Info'); } } c.eq(`${k}: notice "not trusted" still shown`, still, false); }
}, {limit: 240});

// ═══ part 2
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', PAY = 'Payments', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names, bp = 'P' + B.code_pfx_bank_journal;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, seq = s => Number(String(s).slice(-5)), rx = name => new RegExp('^' + name.slice(0, 6));
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, since, more = [], secs = 90) => { for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim(); if ((!/^no run/.test(o) && !/\| running \|/.test(o)) || Date.now() - t0 > secs * 1000) return o; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' ')); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const go = async c => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last(); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/}).filter({hasText: /\S/}).last().click(); await ems.watch(2500); const e = await ems.formErrors().catch(() => []); c.ok('window: no error', !e.length, e.join(' ')); await ems.idle(700, 6000); };
const drawn = async () => { await ems.page.locator('.fillRecordControls .customFormItem, .hap-modal .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 5000); };
const form = async (c, name, values, look) => { await ems.press(name, {confirm: false}); await drawn(); if (look) await look(); if (values) await ems.fill(values); await go(c); };
const search = async (ws, view, word) => { await ems.list(ws, view); const s = ems.page.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({state: 'visible', timeout: 40000}); if (!(await s.locator('input:visible').count())) { await s.locator('.icon-search').first().click(); await sleep(400); } await s.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000); };
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit', 'Partner'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 90) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit} ${x.Partner}`).join(' ; ')); return l; };
const doc = async (c, key, type, who, ref, amount) => {
  const sale = /Customer/.test(type), view = sale ? 'Invoices' : 'Bills';
  if (!S[key]) { await Till.fresh(INV, view); await ems.fill({'Type': type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': who, 'Invoice Date': today, 'Journal': sale ? N.sales_journal : N.purchase_journal, 'Customer Reference': T.name('run ' + ref)}); await ems.tab('Invoice Lines'); await ems.addRow('Lines', {'Label': 'Supplies ' + ref, 'Quantity': 1, 'Unit Price': amount, ...(sale ? {'Taxes': '0% NA'} : {'Account': N.office_costs})}); const r = await ems.submit(); c.saved(ref, r); S[key] = r.rowId; }
  await c.until(INV, T.need(key), {'Total': amount, 'Tax': zero}, 90); if ((await api.get(INV, S[key], ['Status'])).Status === 'Draft') { await ems.open(INV, S[key], view); await press(c, 'Confirm'); }
  const g = await c.until(INV, S[key], {'Status': 'Posted', 'Type': type, 'Number': /\/\d{5}$/, 'Total': amount}, 120); S[key + 'No'] = g.Number; return S[key];
};
// tick documents in a list and pay them with Register Payments; gives the message of the run
const payRun = async (c, view, ids, one, way) => {
  const p = ems.page; await search(INV, view, T.name('run')); for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(250); }
  await sleep(600); c.eq('rows ticked', (await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1], ids.length); const since = clock();
  await p.locator('.customButtonsCon:visible').last().getByText('Register Payments', {exact: true}).first().click(); await drawn(); await ems.fill({'Payment Date': today, 'Payment Journal': N.bank_journal, 'One Payment For': one}); await ems.idle(600, 4000);
  await (await ems.item('Method in that Journal')).loc.locator('button, .relateRecordBtn').first().click(); const d = p.locator('.selectRecordsDialog:visible').last(); await d.waitFor({timeout: 9000}); await d.locator('[class*="control-val-"]').first().waitFor({timeout: 20000});
  const rows = await d.evaluate(e => { const o = {}; e.querySelectorAll('[class*="control-val-"]').forEach(x => { const r = (x.className.match(/\brow-(\d+)\b/) || [])[1]; if (r !== undefined) o[r] = (o[r] || '') + ' ' + x.innerText.trim(); }); return o; }); const k = Object.keys(rows).find(r => rows[r].includes('Manual Payment (') && rows[r].includes(way)); if (k === undefined) throw new Error('no Manual Payment ' + way + ' in ' + JSON.stringify(rows));
  await d.locator(`[class*="control-val-"].row-${k}`).first().click(); await sleep(800); if (await d.isVisible().catch(() => false)) { const okb = d.locator('button').filter({hasText: /^\s*(OK|Confirm)/}).last(); if (await okb.count()) await okb.click(); } await ems.idle(500, 4000);
  await go(c); return said('6b2ac40cf628c04aa3d1ba51', since, [], 120);
};
const paysOf = async key => (await api.related(INV, S[key], 'Payments', ['Number', 'Amount'])).map(x => x._rowid);
await T.step(3, async c => {
  const run = (await api.get(INV, T.need('kb1'), ['Payment Status']))['Payment Status'] !== 'Paid'; T.need('am1');
  if (run) { S.said3 = await payRun(c, 'To Pay', [S.kb1, S.kb2, S.am1], 'Each customer or vendor', 'Outbound'); } for (const k of ['kb1', 'kb2', 'am1']) await c.until(INV, S[k], {'Payment Status': 'Paid', 'Amount Due': zero}, 180);
  const a = await paysOf('kb1'), b = await paysOf('kb2'), d = await paysOf('am1'); c.ok('one payment for both bills of Kertas Bunga', a.length === 1 && b.length === 1 && a[0] === b[0], `${a.length} and ${b.length}`); c.eq('payments of Air Minum', d.length, 1); S.p250 = a[0]; S.p80 = d[0];
  // the memo names each bill by the vendor's own reference, as Odoo does (_get_communication)
  const g = await c.until(PAY, S.p250, {'Status': 'Paid', 'Payment Type': 'Send', 'Amount': 250, 'Date': today, 'Customer/Vendor': S.names.bunga, 'Journal': N.bank_journal, 'Number': new RegExp(`^${bp}/${Y}/\\d{5}$`), 'Memo': [T.name('run KB-1'), T.name('run KB-2')]}, 90), h = await c.until(PAY, S.p80, {'Status': 'Paid', 'Payment Type': 'Send', 'Amount': 80, 'Customer/Vendor': S.names.air, 'Number': new RegExp(`^${bp}/${Y}/\\d{5}$`)}, 90);
  c.eq('the two numbers follow each other', Math.abs(seq(g.Number) - seq(h.Number)), 1); S.lastNo = Math.max(seq(g.Number), seq(h.Number)); c.ok('message: 2 payments for 3 documents, MYR 330.00', /2 payments\b.*\b3 documents\b.*330\.00/i.test(S.said3), S.said3.slice(-260));
}, {limit: 420});
await T.step(4, async c => {
  const e = (await poll(() => api.related(PAY, T.need('p250'), 'Journal Entry', ['Number', 'Status'])))[0]; c.eq('status of the entry', e.Status, 'Posted');
  const l = await money(c, 'payable 250.00 against the bank', e._rowid, [[/^440100/, 250, 0], [rx(N.bank), 0, 250]]); c.ok('for Kertas Bunga', l.some(x => /^440100/.test(x.Account) && x.Partner === S.names.bunga), l.map(x => x.Partner).join(' ; '));
}, {limit: 120});

// ═══ part 3
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', PAY = 'Payments', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names, bp = 'P' + B.code_pfx_bank_journal;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, seq = s => Number(String(s).slice(-5)), rx = name => new RegExp('^' + name.slice(0, 6));
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, since, more = [], secs = 90) => { for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim(); if ((!/^no run/.test(o) && !/\| running \|/.test(o)) || Date.now() - t0 > secs * 1000) return o; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' ')); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const go = async c => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last(); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/}).filter({hasText: /\S/}).last().click(); await ems.watch(2500); const e = await ems.formErrors().catch(() => []); c.ok('window: no error', !e.length, e.join(' ')); await ems.idle(700, 6000); };
const drawn = async () => { await ems.page.locator('.fillRecordControls .customFormItem, .hap-modal .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 5000); };
const form = async (c, name, values, look) => { await ems.press(name, {confirm: false}); await drawn(); if (look) await look(); if (values) await ems.fill(values); await go(c); };
const search = async (ws, view, word) => { await ems.list(ws, view); const s = ems.page.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({state: 'visible', timeout: 40000}); if (!(await s.locator('input:visible').count())) { await s.locator('.icon-search').first().click(); await sleep(400); } await s.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000); };
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit', 'Partner'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 90) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit} ${x.Partner}`).join(' ; ')); return l; };
const doc = async (c, key, type, who, ref, amount) => {
  const sale = /Customer/.test(type), view = sale ? 'Invoices' : 'Bills';
  if (!S[key]) { await Till.fresh(INV, view); await ems.fill({'Type': type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': who, 'Invoice Date': today, 'Journal': sale ? N.sales_journal : N.purchase_journal, 'Customer Reference': T.name('run ' + ref)}); await ems.tab('Invoice Lines'); await ems.addRow('Lines', {'Label': 'Supplies ' + ref, 'Quantity': 1, 'Unit Price': amount, ...(sale ? {'Taxes': '0% NA'} : {'Account': N.office_costs})}); const r = await ems.submit(); c.saved(ref, r); S[key] = r.rowId; }
  await c.until(INV, T.need(key), {'Total': amount, 'Tax': zero}, 90); if ((await api.get(INV, S[key], ['Status'])).Status === 'Draft') { await ems.open(INV, S[key], view); await press(c, 'Confirm'); }
  const g = await c.until(INV, S[key], {'Status': 'Posted', 'Type': type, 'Number': /\/\d{5}$/, 'Total': amount}, 120); S[key + 'No'] = g.Number; return S[key];
};
// tick documents in a list and pay them with Register Payments; gives the message of the run
const payRun = async (c, view, ids, one, way) => {
  const p = ems.page; await search(INV, view, T.name('run')); for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(250); }
  await sleep(600); c.eq('rows ticked', (await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1], ids.length); const since = clock();
  await p.locator('.customButtonsCon:visible').last().getByText('Register Payments', {exact: true}).first().click(); await drawn(); await ems.fill({'Payment Date': today, 'Payment Journal': N.bank_journal, 'One Payment For': one}); await ems.idle(600, 4000);
  await (await ems.item('Method in that Journal')).loc.locator('button, .relateRecordBtn').first().click(); const d = p.locator('.selectRecordsDialog:visible').last(); await d.waitFor({timeout: 9000}); await d.locator('[class*="control-val-"]').first().waitFor({timeout: 20000});
  const rows = await d.evaluate(e => { const o = {}; e.querySelectorAll('[class*="control-val-"]').forEach(x => { const r = (x.className.match(/\brow-(\d+)\b/) || [])[1]; if (r !== undefined) o[r] = (o[r] || '') + ' ' + x.innerText.trim(); }); return o; }); const k = Object.keys(rows).find(r => rows[r].includes('Manual Payment (') && rows[r].includes(way)); if (k === undefined) throw new Error('no Manual Payment ' + way + ' in ' + JSON.stringify(rows));
  await d.locator(`[class*="control-val-"].row-${k}`).first().click(); await sleep(800); if (await d.isVisible().catch(() => false)) { const okb = d.locator('button').filter({hasText: /^\s*(OK|Confirm)/}).last(); if (await okb.count()) await okb.click(); } await ems.idle(500, 4000);
  await go(c); return said('6b2ac40cf628c04aa3d1ba51', since, [], 120);
};
const paysOf = async key => (await api.related(INV, S[key], 'Payments', ['Number', 'Amount'])).map(x => x._rowid), stat = async key => (await api.get(INV, S[key], ['Payment Status']))['Payment Status'];
await T.step(5, async c => {
  T.need('lastNo'); await doc(c, 'am2', 'Vendor Bill', S.names.air, 'AM-2', 60); await doc(c, 'am3', 'Vendor Bill', S.names.air, 'AM-3', 45);
  if (await stat('am2') !== 'Paid') S.said5 = await payRun(c, 'To Pay', [S.am2, S.am3], 'Each document', 'Outbound'); for (const k of ['am2', 'am3']) await c.until(INV, S[k], {'Payment Status': 'Paid', 'Amount Due': zero}, 180);
  await doc(c, 'am4', 'Vendor Bill', S.names.air, 'AM-4', 30); if (await stat('am4') !== 'Paid') { await ems.open(INV, S.am4, 'Bills'); await form(c, 'Pay', {'Payment Method': `Manual Payment (${N.bank_journal})`, 'Payment Date': today}, async () => c.eq('proposed amount', await ems.value('Payment Amount'), 30)); }
  await c.until(INV, S.am4, {'Payment Status': 'Paid', 'Amount Due': zero}, 120); const no = {}; for (const [k, a] of [['am2', 60], ['am3', 45], ['am4', 30]]) { const l = await paysOf(k); c.eq(`payments of ${k}`, l.length, 1); no[k] = seq((await c.until(PAY, l[0], {'Amount': a, 'Payment Type': 'Send', 'Status': 'Paid', 'Number': new RegExp(`^${bp}/${Y}/\\d{5}$`)}, 90)).Number); }
  c.ok('60.00 and 45.00 take the next two numbers', [no.am2, no.am3].sort((a, b) => a - b).join() === [S.lastNo + 1, S.lastNo + 2].join(), `after ${S.lastNo}: ${no.am2} and ${no.am3}`); c.eq('30.00 takes the one after them', no.am4, S.lastNo + 3); S.lastNo5 = no.am4;
  const all = (await api.find(PAY, `${bp}/${Y}`, ['Number'], {pageSize: 200})).map(x => x.Number).filter(x => x.startsWith(`${bp}/${Y}/`)).map(seq).sort((a, b) => a - b); c.ok('all payments of the bank journal: no gap, no double', all.every((n, i) => n === i + 1), all.join(' '));
}, {limit: 600});
await T.step(6, async c => {
  await doc(c, 'inv300', 'Customer Invoice', S.names.bina, 'BJ-1', 300); await doc(c, 'am5', 'Vendor Bill', S.names.air, 'AM-5', 20); const n = (await api.find(PAY, `${bp}/${Y}`, ['Number'], {pageSize: 200})).length;
  S.said6 = await payRun(c, 'Open Documents', [S.inv300, S.am5], 'Each customer or vendor', 'Outbound'); c.ok('message: customer and vendor documents not together', /customer/i.test(S.said6) && /vendor/i.test(S.said6) && /together|not/i.test(S.said6), S.said6.slice(-330));
  await sleep(8000); for (const [k, a] of [['inv300', 300], ['am5', 20]]) { await c.rec(INV, S[k], {'Payment Status': 'Not Paid', 'Amount Due': a}); c.eq(`payments of ${k}`, (await paysOf(k)).length, 0); } c.eq('payments made', (await api.find(PAY, `${bp}/${Y}`, ['Number'], {pageSize: 200})).length - n, 0);
}, {limit: 480});

// ═══ part 4
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', PAY = 'Payments', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names, bp = 'P' + B.code_pfx_bank_journal;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, seq = s => Number(String(s).slice(-5)), rx = name => new RegExp('^' + name.slice(0, 6));
const clock = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (wf, since, more = [], secs = 90) => { for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim(); if ((!/^no run/.test(o) && !/\| running \|/.test(o)) || Date.now() - t0 > secs * 1000) return o; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.ok(`${name}: no error`, !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' ')); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const go = async c => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last(); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/}).filter({hasText: /\S/}).last().click(); await ems.watch(2500); const e = await ems.formErrors().catch(() => []); c.ok('window: no error', !e.length, e.join(' ')); await ems.idle(700, 6000); };
const drawn = async () => { await ems.page.locator('.fillRecordControls .customFormItem, .hap-modal .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 5000); };
const form = async (c, name, values, look) => { await ems.press(name, {confirm: false}); await drawn(); if (look) await look(); if (values) await ems.fill(values); await go(c); };
const search = async (ws, view, word) => { await ems.list(ws, view); const s = ems.page.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({state: 'visible', timeout: 40000}); if (!(await s.locator('input:visible').count())) { await s.locator('.icon-search').first().click(); await sleep(400); } await s.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000); };
const money = async (c, label, id, want) => { const ok = l => l && l.length === want.length && want.every(([a, d, k]) => l.some(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k)); const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit', 'Partner'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), ok, 90) || []; c.ok(label, ok(l), l.map(x => `${x.Account} ${x.Debit}/${x.Credit} ${x.Partner}`).join(' ; ')); return l; };
const menuPress = async (under, name) => { await ems.page.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger').filter({hasText: under}).first().click(); await sleep(700); const li = ems.page.locator('.hap-dropdown:visible li[role=menuitem]'), k = (await li.evaluateAll(es => es.map(e => (e.getAttribute('title') || e.innerText).trim()))).indexOf(name); if (k < 0) throw new Error(`No "${name}" under ${under}`); await li.nth(k).click({timeout: 5000}); await drawn(); };
const pickLine = async (field, text) => { await (await ems.item(field)).loc.locator('.customFormItemControl').first().click(); const o = ems.page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText(text, {exact: false}).last(); await o.waitFor({timeout: 15000}); await o.click(); await sleep(600); };
const doc = async (c, key, type, who, ref, amount) => {
  const sale = /Customer/.test(type), view = sale ? 'Invoices' : 'Bills';
  if (!S[key]) { await Till.fresh(INV, view); await ems.fill({'Type': type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': who, 'Invoice Date': today, 'Journal': sale ? N.sales_journal : N.purchase_journal, 'Customer Reference': T.name('run ' + ref)}); await ems.tab('Invoice Lines'); await ems.addRow('Lines', {'Label': 'Supplies ' + ref, 'Quantity': 1, 'Unit Price': amount, ...(sale ? {'Taxes': '0% NA'} : {'Account': N.office_costs})}); const r = await ems.submit(); c.saved(ref, r); S[key] = r.rowId; }
  await c.until(INV, T.need(key), {'Total': amount, 'Tax': zero}, 90); if ((await api.get(INV, S[key], ['Status'])).Status === 'Draft') { await ems.open(INV, S[key], view); await press(c, 'Confirm'); }
  const g = await c.until(INV, S[key], {'Status': 'Posted', 'Type': type, 'Number': /\/\d{5}$/, 'Total': amount}, 120); S[key + 'No'] = g.Number; return S[key];
};
// tick documents in a list and pay them with Register Payments; gives the message of the run
const payRun = async (c, view, ids, one, way) => {
  const p = ems.page; await search(INV, view, T.name('run')); for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(250); }
  await sleep(600); c.eq('rows ticked', (await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1], ids.length); const since = clock();
  await p.locator('.customButtonsCon:visible').last().getByText('Register Payments', {exact: true}).first().click(); await drawn(); await ems.fill({'Payment Date': today, 'Payment Journal': N.bank_journal, 'One Payment For': one}); await ems.idle(600, 4000);
  await (await ems.item('Method in that Journal')).loc.locator('button, .relateRecordBtn').first().click(); const d = p.locator('.selectRecordsDialog:visible').last(); await d.waitFor({timeout: 9000}); await d.locator('[class*="control-val-"]').first().waitFor({timeout: 20000});
  const rows = await d.evaluate(e => { const o = {}; e.querySelectorAll('[class*="control-val-"]').forEach(x => { const r = (x.className.match(/\brow-(\d+)\b/) || [])[1]; if (r !== undefined) o[r] = (o[r] || '') + ' ' + x.innerText.trim(); }); return o; }); const k = Object.keys(rows).find(r => rows[r].includes('Manual Payment (') && rows[r].includes(way)); if (k === undefined) throw new Error('no Manual Payment ' + way + ' in ' + JSON.stringify(rows));
  await d.locator(`[class*="control-val-"].row-${k}`).first().click(); await sleep(800); if (await d.isVisible().catch(() => false)) { const okb = d.locator('button').filter({hasText: /^\s*(OK|Confirm)/}).last(); if (await okb.count()) await okb.click(); } await ems.idle(500, 4000);
  await go(c); return said('6b2ac40cf628c04aa3d1ba51', since, [], 120);
};
const paysOf = async key => (await api.related(INV, S[key], 'Payments', ['Number', 'Amount'])).map(x => x._rowid), stat = async key => (await api.get(INV, S[key], ['Payment Status']))['Payment Status'];
await T.step(7, async c => {
  await doc(c, 'cn50', 'Customer Credit Note', S.names.bina, 'BJ-2', 50); T.need('inv300');
  if (await stat('inv300') !== 'Paid') { await c.rec(INV, S.cn50, {'Payment Status': 'Not Paid', 'Amount Due': 50}); S.said7 = await payRun(c, 'Open Documents', [S.inv300, S.cn50], 'Each customer or vendor', 'Inbound'); c.saw(S.said7.slice(-200)); }
  for (const k of ['inv300', 'cn50']) await c.until(INV, S[k], {'Payment Status': 'Paid', 'Amount Due': zero}, 180); const a = await paysOf('inv300'), b = await paysOf('cn50'); c.ok('one payment only', new Set([...a, ...b]).size === 1 && a.length === 1, `${a.length} on the invoice, ${b.length} on the credit note`);
  await c.until(PAY, a[0], {'Payment Type': 'Receive', 'Partner Type': 'Customer', 'Amount': 250, 'Status': 'Paid', 'Customer/Vendor': S.names.bina, 'Journal': N.bank_journal, 'Date': today}, 90);
  const e = (await poll(() => api.related(PAY, a[0], 'Journal Entry', ['Number'])))[0]; await money(c, 'bank 250.00 against the receivable', e._rowid, [[rx(N.bank), 250, 0], [/^220100/, 0, 250]]);
}, {limit: 400});
await T.step(8, async c => {
  await doc(c, 'vc20', 'Vendor Credit Note', S.names.air, 'AM-6', 20); const id = T.need('am5');
  if (await stat('am5') === 'Not Paid') {
    await poll(() => api.related(INV, id, 'Outstanding Debits', []), v => v && v.length, 90); await ems.open(INV, id, 'Bills'); c.ok('the bill says: outstanding debits for this vendor', (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ').includes('You have outstanding debits listed below for this vendor.'), 'looked for the notice');
    await menuPress('Match', 'Add'); await pickLine('Item to Add', S.vc20No); c.saw('chosen: ' + await ems.value('Item to Add')); await go(c);
  }
  // the flow expected Paid on both. A bill that only a credit note settles reads Reversed in Odoo 19.0 too (account_move.py:1328-1335); the credit note reads Paid
  c.saw('the bill reads Reversed, as in Odoo 19.0 (account_move.py:1328-1335), not Paid as the flow said');
  await c.until(INV, id, {'Payment Status': 'Reversed', 'Amount Due': zero}, 120); await c.until(INV, S.vc20, {'Payment Status': 'Paid', 'Amount Due': zero}, 90); for (const k of ['am5', 'vc20']) c.eq(`payments of ${k}`, (await paysOf(k)).length, 0);
}, {limit: 330});
await T.step(9, async c => {
  await doc(c, 'vc25', 'Vendor Credit Note', S.names.air, 'AM-7', 25); if (await stat('vc25') !== 'Paid') { await ems.open(INV, S.vc25, 'Bills'); await form(c, 'Pay', {'Payment Method': `Manual Payment (${N.bank_journal})`, 'Payment Date': today}, async () => c.eq('proposed amount', await ems.value('Payment Amount'), 25)); }
  await c.until(INV, S.vc25, {'Payment Status': 'Paid', 'Amount Due': zero}, 120); const l = await paysOf('vc25'); c.eq('payments', l.length, 1);
  await c.until(PAY, l[0], {'Payment Type': 'Receive', 'Partner Type': 'Vendor', 'Amount': 25, 'Status': 'Paid', 'Customer/Vendor': S.names.air, 'Journal': N.bank_journal}, 90);
  const e = (await poll(() => api.related(PAY, l[0], 'Journal Entry', ['Number'])))[0]; await money(c, 'bank 25.00 against the payable', e._rowid, [[rx(N.bank), 25, 0], [/^440100/, 0, 25]]);
}, {limit: 300});
