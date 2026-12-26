// ═══ part 1
const INV = 'Invoices', PAY = 'Payments', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names, sp = B.code_pfx_sales_journal, pp = B.code_pfx_purchase_journal, bp = B.code_pfx_bank_journal, BANK = `Manual Payment (${N.bank_journal})`;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, rx = name => new RegExp('^' + name.slice(0, 6)), names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
// leave the window that is open without its OK
const shut = async () => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(), b = w.locator('button, .Button').filter({hasText: /^\s*(Discard|Back|Cancel|Close|No)\s*$/}).last(); if (await b.count()) await b.click(); else await w.locator('.hap-modal-close').last().click(); await sleep(800); };
// the items of an entry, line by line: [[account, debit, credit, label?], …] in any order, no line more
const money = async (c, label, id, want, secs = 60) => { const hit = l => { const left = [...l]; return l.length === want.length && want.every(([a, d, k, t]) => { const i = left.findIndex(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k && (!t || t.test(x.Label || ''))); if (i >= 0) left.splice(i, 1); return i >= 0; }); };
  const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit', 'Label', 'Due Date', 'Matching #', 'Residual Amount'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), v => v && hit(v), secs) || []; c.ok(label, hit(l), l.map(x => `${String(x.Account).slice(0, 6)} ${num(x.Debit)}/${num(x.Credit)}${want.some(w => w[3]) ? ' ' + x.Label : ''}`).join(' ; ')); return l; };
// Confirm on a document. A press within 5 s of another one of the same user is lost (known fault E2E-SVC-B4), and all testers are one user: then once more
const post = async (c, id, view = 'Invoices') => { const st = async () => (await api.get(INV, id, ['Status'])).Status; for (let i = 0; i < 4 && (await st()) === 'Draft'; i++) { if (i) { c.saw('Confirm did nothing, pressed once more (known fault E2E-SVC-B4)'); await sleep(5000 + Math.random() * 3000); if ((await st()) !== 'Draft') return; } await ems.open(INV, id, view); const p = await ems.press('Confirm').catch(e => ({ok: false, errors: [e.message]})); if ((await poll(st, v => v === 'Posted', i === 3 ? 90 : 35)) === 'Posted') return; if (!p.ok) c.saved('Confirm', p); } };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const newContact = async (c, key, name) => { if (S[key]) return; const r = await ems.create('Contacts', {'Name': T.name(name), 'Country': 'Malaysia'}, 'Contacts'); c.saved(name, r); S[key] = r.rowId; S.names = {...(S.names || {}), [key]: T.name(name)}; };
// a document typed in the form with its lines, then Confirm (unless draft)
const doc = async (c, key, {type = 'Customer Invoice', who, lines, total, ref = key, more = {}, draft}) => {
  const sale = /^Customer/.test(type), v = type === 'Customer Credit Note' ? 'Credit Notes' : sale ? 'Invoices' : 'Bills', start = `${type === 'Customer Credit Note' ? 'R' : ''}${sale ? sp : pp}`;
  if (!S[key]) { await ems.startNew(INV, v); await ems.fill({'Type': type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': who, 'Invoice Date': today, 'Journal': sale ? N.sales_journal : N.purchase_journal, ...more, 'Customer Reference': T.name(ref)}); await ems.tab('Invoice Lines'); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
  await c.until(INV, T.need(key), {'Type': type, 'Total': total}, 90); if (draft) return; await post(c, S[key], v);
  const g = await c.until(INV, S[key], {'Status': 'Posted', 'Number': new RegExp(`^${start}/${Y}/\\d{5}$`), 'Total': total}, 120); S[key + 'No'] = g.Number; return g;
};
const advice = (q, more = {}) => ({'Product': N.advice, 'Quantity': q, 'Unit Price': 100, ...more});
// Pay on a posted document: reads what the window proposes, changes it when asked, pays → the id of the new payment
const pay = async (c, id, want, fill, view) => { const had = (await api.related(INV, id, 'Payments', [])).map(r => r._rowid); await ems.open(INV, id, view); await ems.press('Pay', {confirm: false}); await poll(() => ems.value('Payment Amount'), v => num(v) !== 0, 15); c.eq('Payment Amount proposed', await ems.value('Payment Amount'), want); if (fill) { await ems.fill(fill); await sleep(800); } if ((await ems.value('Payment Method')) !== BANK) await ems.fill({'Payment Method': BANK}); c.eq('Payment Method', await ems.value('Payment Method'), BANK); c.saved('Pay', await ems.submit()); return born(INV, id, 'Payments', had); };
const entryOf = async pay => born(PAY, pay, 'Journal Entry');
// Add on a posted document: choose an open item by the number of its document
const add = async (c, id, no, view) => { await ems.open(INV, id, view); await ems.press('Add', {confirm: false}); await (await ems.item('Item to Add')).loc.locator('.customFormItemControl').first().click(); const o = ems.page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText(no, {exact: false}).last(); await o.waitFor({timeout: 15000}); await o.click(); await sleep(600); c.saved(`Add ${no}`, await ems.submit()); };
const shows = async text => (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ').includes(text);
const clock = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), said = (wf, since, ...more) => process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim();
const SALES = rx(N.sales), CASH = rx(N.bank), AR = /^220100/, SST = /^470200/, pNo = new RegExp(`^P${bp}/${Y}/\\d{5}$`), last5 = x => num(String(x || '').slice(-5));
const used = async () => (await api.find(PAY, '', ['Number'], {where: {'Journal': B.bank_journal}, pageSize: 200})).map(x => last5(x.Number)).filter(Boolean);
// a payment typed by hand
const typePay = async amount => { await ems.startNew(PAY, 'Customer Payments'); await ems.fill({'Partner Type': 'Customer', 'Payment Type': 'Receive'}); await ems.fill({'Journal': N.bank_journal, 'Customer/Vendor': S.names.hijau, 'Date': today, 'Memo': T.name('Deposit'), 'Amount': amount}); await ems.idle(600, 4000); if ((await ems.value('Payment Method')) !== BANK) await ems.fill({'Payment Method': BANK}); };
// a button on a payment, until its Status is there (a press that did nothing is repeated once)
const step = async (c, id, button, want, field = 'Status') => { const st = async () => (await api.get(PAY, id, [field]))[field]; for (let i = 0; i < 2 && (await st()) !== want; i++) { if (i) { c.saw(`${button} did nothing, pressed once more`); await sleep(6000); } await ems.open(PAY, id, 'Customer Payments'); await press(c, button); if ((await poll(st, v => v === want, i ? 90 : 45)) === want) break; } await c.until(PAY, id, {[field]: want}, 5); };
const owed = async pay => { const e = await entryOf(pay), i = (await api.related(INV, e, 'Items', ['Account'])).find(x => AR.test(x.Account)); return num((await api.get('Journal Items', i._rowid, ['Residual Amount']))['Residual Amount']); };      // what is open on the customer's item of a payment (credit: below zero)
await T.step(1, async c => {
  await newContact(c, 'hijau', 'Taman Hijau'); const n0 = (await api.find(PAY, '', ['Number'], {where: {'Customer/Vendor': S.hijau}})).length;
  await typePay(-5); const r = await ems.submit(); c.refused('a payment of -5.00', r, /The payment amount cannot be negative/i); await sleep(2000); c.eq('payments stored', (await api.find(PAY, '', ['Number'], {where: {'Customer/Vendor': S.hijau}})).length, n0);
}, {limit: 200});
await T.step(2, async c => {
  if (!S.dep) { if (await ems.page.locator('.workSheetNewRecord:visible').count()) await ems.fill({'Amount': 300}); else await typePay(300); c.eq('Payment Method', await ems.value('Payment Method'), BANK); const r = await ems.submit(); c.saved('payment', r); S.dep = r.rowId; }
  if ((await api.get(PAY, T.need('dep'), ['Status'])).Status === 'Draft') { S.lastNo = Math.max(0, ...await used()); await step(c, S.dep, 'Confirm', 'Paid'); }
  const g = await c.until(PAY, S.dep, {'Status': 'Paid', 'Number': pNo, 'Amount': 300, 'Payment Type': 'Receive', 'Partner Type': 'Customer', 'Customer/Vendor': S.names.hijau, 'Memo': T.name('Deposit')}, 90); S.depNo = g.Number;
  const all = await used(), n = last5(g.Number); c.ok('the next number of the journal, no gap', n > S.lastNo && Array.from({length: n - S.lastNo}, (_, i) => S.lastNo + 1 + i).every(x => all.includes(x)), `last ${S.lastNo}, now ${g.Number}`); await money(c, 'entry of the deposit', await entryOf(S.dep), [[CASH, 300, 0], [AR, 0, 300]]);
}, {limit: 240});
await T.step(3, async c => {
  if (!S.twice) { await typePay(300); const r = await ems.submit(); c.saved('the same payment once more', r); S.twice = r.rowId; } const id = T.need('twice');
  if ((await api.get(PAY, id, ['Status'])).Status === 'Draft') { const d = await poll(() => api.related(PAY, id, 'Possible duplicates', []), undefined, 60); c.ok('it names the first payment', (d || []).some(x => x._rowid === S.dep), `${(d || []).length} named`); await ems.open(PAY, id, 'Customer Payments'); const t = (await ems.page.locator('body').innerText()).replace(/\s+/g, ' '), i = t.search(/duplicate/i); c.ok('notice on the form', /might be a duplicate/i.test(t) && t.includes(S.depNo), i < 0 ? 'no notice' : t.slice(Math.max(0, i - 60), i + 120)); await step(c, id, 'Cancel', 'Canceled'); }
  await c.until(PAY, id, {'Status': 'Canceled'}, 60); await sleep(5000); c.eq('journal entries of the cancelled payment', (await api.related(PAY, id, 'Journal Entry', [])).length, 0); c.eq('its number', last5((await api.get(PAY, id, ['Number'])).Number), 0);
  c.eq('numbered payments of the customer', (await api.find(PAY, '', ['Number'], {where: {'Customer/Vendor': S.hijau}})).filter(x => last5(x.Number)).map(x => x.Number).filter(x => last5(x) >= last5(S.depNo)).join(), S.payed ? x => true : S.depNo);
}, {limit: 240});
await T.step(4, async c => {
  await doc(c, 'i1', {who: S.names.hijau, lines: [advice(2)], total: 216, ref: 'invoice 1'});
  if ((await api.get(INV, S.i1, ['Payment Status']))['Payment Status'] === 'Not Paid') { await poll(() => api.related(INV, S.i1, 'Outstanding Credits', []), undefined, 60); await ems.open(INV, S.i1); c.ok('invoice 1 says that there are outstanding credits', await shows('You have outstanding credits'), 'looked for the notice'); await add(c, S.i1, S.depNo); }
  await c.until(INV, S.i1, {'Payment Status': 'Paid', 'Amount Due': zero}, 90); c.eq('left of the deposit, on the credit side', await poll(() => owed(S.dep), v => v === -84, 40), -84);
}, {limit: 300});
await T.step(5, async c => {
  await doc(c, 'i2', {who: S.names.hijau, lines: [advice(1)], total: 108, ref: 'invoice 2'}); if ((await api.get(INV, S.i2, ['Payment Status']))['Payment Status'] === 'Not Paid') await add(c, S.i2, S.depNo);
  await c.until(INV, S.i2, {'Payment Status': 'Partially Paid', 'Amount Due': 24}, 90); c.eq('left of the deposit', await poll(() => owed(S.dep), v => v === 0, 40), 0);
}, {limit: 300});

// ═══ part 2
const INV = 'Invoices', PAY = 'Payments', today = T.day(0), Y = today.slice(0, 4), B = T.from('E2E-FIN-01'), N = B.names, sp = B.code_pfx_sales_journal, pp = B.code_pfx_purchase_journal, bp = B.code_pfx_bank_journal, BANK = `Manual Payment (${N.bank_journal})`;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0), zero = x => num(x) === 0, rx = name => new RegExp('^' + name.slice(0, 6)), names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
// leave the window that is open without its OK
const shut = async () => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(), b = w.locator('button, .Button').filter({hasText: /^\s*(Discard|Back|Cancel|Close|No)\s*$/}).last(); if (await b.count()) await b.click(); else await w.locator('.hap-modal-close').last().click(); await sleep(800); };
// the items of an entry, line by line: [[account, debit, credit, label?], …] in any order, no line more
const money = async (c, label, id, want, secs = 60) => { const hit = l => { const left = [...l]; return l.length === want.length && want.every(([a, d, k, t]) => { const i = left.findIndex(x => a.test(x.Account) && num(x.Debit) === d && num(x.Credit) === k && (!t || t.test(x.Label || ''))); if (i >= 0) left.splice(i, 1); return i >= 0; }); };
  const l = await poll(async () => (await api.related(INV, id, 'Items', ['Account', 'Debit', 'Credit', 'Label', 'Due Date', 'Matching #', 'Residual Amount'])).filter(x => !zero(x.Debit) || !zero(x.Credit)), v => v && hit(v), secs) || []; c.ok(label, hit(l), l.map(x => `${String(x.Account).slice(0, 6)} ${num(x.Debit)}/${num(x.Credit)}${want.some(w => w[3]) ? ' ' + x.Label : ''}`).join(' ; ')); return l; };
// Confirm on a document. A press within 5 s of another one of the same user is lost (known fault E2E-SVC-B4), and all testers are one user: then once more
const post = async (c, id, view = 'Invoices') => { const st = async () => (await api.get(INV, id, ['Status'])).Status; for (let i = 0; i < 4 && (await st()) === 'Draft'; i++) { if (i) { c.saw('Confirm did nothing, pressed once more (known fault E2E-SVC-B4)'); await sleep(5000 + Math.random() * 3000); if ((await st()) !== 'Draft') return; } await ems.open(INV, id, view); const p = await ems.press('Confirm').catch(e => ({ok: false, errors: [e.message]})); if ((await poll(st, v => v === 'Posted', i === 3 ? 90 : 35)) === 'Posted') return; if (!p.ok) c.saved('Confirm', p); } };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const newContact = async (c, key, name) => { if (S[key]) return; const r = await ems.create('Contacts', {'Name': T.name(name), 'Country': 'Malaysia'}, 'Contacts'); c.saved(name, r); S[key] = r.rowId; S.names = {...(S.names || {}), [key]: T.name(name)}; };
// a document typed in the form with its lines, then Confirm (unless draft)
const doc = async (c, key, {type = 'Customer Invoice', who, lines, total, ref = key, more = {}, draft}) => {
  const sale = /^Customer/.test(type), v = type === 'Customer Credit Note' ? 'Credit Notes' : sale ? 'Invoices' : 'Bills', start = `${type === 'Customer Credit Note' ? 'R' : ''}${sale ? sp : pp}`;
  if (!S[key]) { await ems.startNew(INV, v); await ems.fill({'Type': type}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': who, 'Invoice Date': today, 'Journal': sale ? N.sales_journal : N.purchase_journal, ...more, 'Customer Reference': T.name(ref)}); await ems.tab('Invoice Lines'); for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; }
  await c.until(INV, T.need(key), {'Type': type, 'Total': total}, 90); if (draft) return; await post(c, S[key], v);
  const g = await c.until(INV, S[key], {'Status': 'Posted', 'Number': new RegExp(`^${start}/${Y}/\\d{5}$`), 'Total': total}, 120); S[key + 'No'] = g.Number; return g;
};
const advice = (q, more = {}) => ({'Product': N.advice, 'Quantity': q, 'Unit Price': 100, ...more});
// Pay on a posted document: reads what the window proposes, changes it when asked, pays → the id of the new payment
const pay = async (c, id, want, fill, view) => { const had = (await api.related(INV, id, 'Payments', [])).map(r => r._rowid); await ems.open(INV, id, view); await ems.press('Pay', {confirm: false}); await poll(() => ems.value('Payment Amount'), v => num(v) !== 0, 15); c.eq('Payment Amount proposed', await ems.value('Payment Amount'), want); if (fill) { await ems.fill(fill); await sleep(800); } if ((await ems.value('Payment Method')) !== BANK) await ems.fill({'Payment Method': BANK}); c.eq('Payment Method', await ems.value('Payment Method'), BANK); c.saved('Pay', await ems.submit()); return born(INV, id, 'Payments', had); };
const entryOf = async pay => born(PAY, pay, 'Journal Entry');
// Add on a posted document: choose an open item by the number of its document
const add = async (c, id, no, view) => { await ems.open(INV, id, view); await ems.press('Add', {confirm: false}); await (await ems.item('Item to Add')).loc.locator('.customFormItemControl').first().click(); const o = ems.page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText(no, {exact: false}).last(); await o.waitFor({timeout: 15000}); await o.click(); await sleep(600); c.saved(`Add ${no}`, await ems.submit()); };
const shows = async text => (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ').includes(text);
const clock = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), said = (wf, since, ...more) => process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim();
const CASH = rx(N.bank), AR = /^220100/, pNo = new RegExp(`^P${bp}/${Y}/\\d{5}$`), JI = 'Journal Items', last5 = x => num(String(x || '').slice(-5));
const step = async (c, id, button, want, field = 'Status') => { const st = async () => (await api.get(PAY, id, [field]))[field]; for (let i = 0; i < 2 && (await st()) !== want; i++) { if (i) { c.saw(`${button} did nothing, pressed once more`); await sleep(6000); } await ems.open(PAY, id, 'Customer Payments'); await press(c, button); if ((await poll(st, v => v === want, i ? 90 : 45)) === want) break; } await c.until(PAY, id, {[field]: want}, 5); };
const owed = async pay => { const e = await entryOf(pay), i = (await api.related(INV, e, 'Items', ['Account'])).find(x => AR.test(x.Account)); return num((await api.get(JI, i._rowid, ['Residual Amount']))['Residual Amount']); };
// the buttons of the open payment, read again until they are as wanted
const offered = async (c, id, yes, no) => { let b = []; await poll(async () => { await ems.open(PAY, id, 'Customer Payments'); await sleep(1200); b = await names(); return yes.every(x => b.includes(x)) && !no.some(x => b.includes(x)); }, undefined, 45); c.ok(`offered: ${yes.join(', ')}; not offered: ${no.join(', ')}`, yes.every(x => b.includes(x)) && !no.some(x => b.includes(x)), b.join(', ')); };
await T.step(6, async c => {
  if (!S.over) { S.payed = 1; S.over = await pay(c, T.need('i2'), 24, {'Payment Amount': 30, 'Payment Date': today}); } await c.until(PAY, T.need('over'), {'Status': 'Paid', 'Amount': 30, 'Payment Type': 'Receive', 'Number': pNo}, 120);
  await c.until(INV, S.i2, {'Payment Status': 'Paid', 'Amount Due': zero}, 90); S.overNo = (await api.get(PAY, S.over, ['Number'])).Number; await money(c, 'entry of the payment', await entryOf(S.over), [[CASH, 30, 0], [AR, 0, 30]]); if (!S.i3) c.eq('credit left to the customer', await poll(() => owed(S.over), v => v === -6, 40), -6);
}, {limit: 240});
await T.step(7, async c => {
  await doc(c, 'i3', {who: S.names.hijau, lines: [advice(1)], total: 108, ref: 'invoice 3'}); if (!S.p3) S.p3 = await pay(c, S.i3, 108, {'Payment Date': today}); const id = T.need('p3'); await c.until(PAY, id, {'Status': /Paid|Rejected/, 'Number': pNo}, 120); await c.until(INV, S.i3, {'Payment Status': 'Paid', 'Amount Due': zero}, 90);
  if ((await api.get(PAY, id, ['Status'])).Status === 'Paid') {
    await offered(c, id, ['Mark as Sent'], ['Unmark as Sent', 'Reject']); await press(c, 'Mark as Sent'); await offered(c, id, ['Unmark as Sent', 'Reject'], ['Mark as Sent']); await press(c, 'Unmark as Sent'); await offered(c, id, ['Mark as Sent'], ['Unmark as Sent', 'Reject']); await press(c, 'Mark as Sent'); await offered(c, id, ['Unmark as Sent', 'Reject'], ['Mark as Sent']); await step(c, id, 'Reject', 'Rejected'); }
  await sleep(6000); await money(c, 'the entry stands', await entryOf(id), [[CASH, 108, 0], [AR, 0, 108]]); await c.rec(INV, S.i3, {'Payment Status': 'Paid', 'Amount Due': zero});
}, {limit: 420});
await T.step(8, async c => {
  const id = T.need('p3'), st = async () => (await api.get(PAY, id, ['Status'])).Status; if ((await st()) === 'Rejected') await step(c, id, 'Reset to Draft', 'Draft'); if ((await st()) === 'Draft') await step(c, id, 'Cancel', 'Canceled');
  await c.until(PAY, id, {'Status': 'Canceled'}, 60); c.eq('journal entries of the payment', ((await poll(async () => { const e = await api.related(PAY, id, 'Journal Entry', []); return e.length ? null : [1]; }, undefined, 45)) ? 0 : 1), 0); await c.until(INV, S.i3, {'Payment Status': 'Not Paid', 'Amount Due': 108}, 90);
}, {limit: 300});
await T.step(9, async c => {
  if (!S.p4) S.p4 = await pay(c, T.need('i3'), 108, {'Payment Date': today}); const id = T.need('p4'), get = async () => api.get(PAY, id, ['Status', 'Amount', 'Number']);
  if (!S.p4No) { S.p4No = (await c.until(PAY, id, {'Status': 'Paid', 'Number': pNo, 'Amount': 108}, 120)).Number; await c.until(INV, S.i3, {'Payment Status': 'Paid'}, 60); }
  if (num((await get()).Amount) === 108) { if ((await get()).Status === 'Paid') await step(c, id, 'Reset to Draft', 'Draft'); c.saved('amount 100.00', await ems.edit(PAY, id, {'Amount': 100}, 'Customer Payments')); } if ((await get()).Status === 'Draft') await step(c, id, 'Confirm', 'Paid');
  await c.until(PAY, id, {'Status': 'Paid', 'Amount': 100, 'Number': S.p4No}, 60); await money(c, 'entry of the payment', await entryOf(id), [[CASH, 100, 0], [AR, 0, 100]]); await c.until(INV, S.i3, {'Payment Status': 'Partially Paid', 'Amount Due': 8}, 90);
}, {limit: 300});
await T.step(10, async c => {
  if (num((await api.get(INV, T.need('i3'), ['Amount Due']))['Amount Due']) === 8) await add(c, S.i3, S.overNo); await c.until(INV, S.i3, {'Payment Status': 'Partially Paid', 'Amount Due': 2}, 90); c.eq('left of the credit', await poll(() => owed(S.over), v => v === 0, 40), 0);
  const l = await api.find(JI, '', ['Account', 'Residual Amount', 'Status', 'Number'], {where: {'Partner': S.hijau}, pageSize: 100}), open = []; for (const x of l.filter(x => AR.test(x.Account))) { const g = await api.get(JI, x._rowid, ['Residual Amount', 'Status']); if (g.Status === 'Posted' && !zero(g['Residual Amount'])) open.push(num(g['Residual Amount'])); } c.eq('open items of the customer', open.join(' ; '), '2');
}, {limit: 200});
