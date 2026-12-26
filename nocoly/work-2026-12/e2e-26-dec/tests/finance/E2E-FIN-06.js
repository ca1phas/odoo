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
const SALES = rx(N.sales), AR = /^220100/, SST = /^470200/;
await T.step(1, async c => {
  await newContact(c, 'damai', 'Restoran Damai'); await doc(c, 'a', {who: S.names.damai, lines: [advice(10)], total: 1080, ref: 'invoice A'});
  await c.lines(INV, S.a, 'Lines', [{'Product': N.advice, 'Quantity': 10, 'Unit Price': 100, 'Taxes': '8% S', 'Subtotal': 1000}]); await c.rec(INV, S.a, {'Payment Terms': '', 'Due Date': today});
  if (!S.cnA) { await ems.open(INV, S.a); await press(c, 'Credit Note', {fill: {'Reason displayed on Credit Note': 'Two hours too many', 'Reversal date': today, 'Make a new draft to correct': 'off'}}); S.cnA = await born(INV, S.a, 'Credit Notes'); }
  await c.until(INV, T.need('cnA'), {'Type': 'Customer Credit Note', 'Status': 'Draft', 'Total': 1080, 'Customer / Vendor': S.names.damai, 'Reversal of': new RegExp(S.aNo), 'Customer Reference': `Reversal of: ${S.aNo}, Two hours too many`, 'Journal': N.sales_journal, 'Invoice Date': today}, 90);
  await c.lines(INV, S.cnA, 'Lines', [{'Product': N.advice, 'Quantity': 10, 'Unit Price': 100, 'Taxes': '8% S', 'Subtotal': 1000}], {secs: 30}); await c.rec(INV, S.a, {'Payment Status': 'Not Paid', 'Amount Due': 1080, 'Status': 'Posted'});
}, {limit: 480});
await T.step(2, async c => {
  const id = T.need('cnA'); if ((await api.get(INV, id, ['Status'])).Status === 'Draft') { if (num((await api.get(INV, id, ['Total'])).Total) !== 216) { await calm(INV, id); await ems.open(INV, id, 'Credit Notes'); await ems.tab('Invoice Lines'); await ems.editRow('Lines', 1, {'Quantity': 2}); c.saved('quantity 2', await ems.save()); } await c.until(INV, id, {'Total': 216, 'Untaxed Amount': 200, 'Tax': 16}, 90); await post(c, id, 'Credit Notes'); }
  const g = await c.until(INV, id, {'Status': 'Posted', 'Total': 216, 'Number': new RegExp(`^R${sp}/${Y}/\\d{5}$`)}, 120); S.cnANo = g.Number; await money(c, 'entry of the credit note', id, [[SALES, 200, 0], [SST, 16, 0], [AR, 0, 216]]);
  await c.until(INV, S.a, {'Payment Status': 'Partially Paid', 'Amount Due': 864}, 90); await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': zero}, 60); await ems.open(INV, S.a); await c.form({'Payment Status': 'Partially Paid', 'Amount Due': 864});
}, {limit: 480});
await T.step(3, async c => {
  await doc(c, 'b', {who: S.names.damai, lines: [advice(5)], total: 540, ref: 'invoice B'});
  if (!S.cnB) { await ems.open(INV, S.b); await press(c, 'Credit Note', {fill: {'Reason displayed on Credit Note': 'Wrong customer order', 'Reversal date': today, 'Make a new draft to correct': 'on'}}); S.cnB = await born(INV, S.b, 'Credit Notes'); }
  const g = await c.until(INV, T.need('cnB'), {'Status': 'Posted', 'Type': 'Customer Credit Note', 'Total': 540, 'Number': new RegExp(`^R${sp}/${Y}/\\d{5}$`), 'Amount Due': zero}, 120); await money(c, 'entry of the credit note', S.cnB, [[SALES, 500, 0], [SST, 40, 0], [AR, 0, 540]]);
  await c.until(INV, S.b, {'Payment Status': 'Reversed', 'Amount Due': zero}, 90);
  const d = await poll(async () => (await api.find(INV, '', ['Number', 'Status', 'Type', 'Total'], {where: {'Customer / Vendor': S.damai}, pageSize: 50})).filter(x => x.Status === 'Draft' && x.Type === 'Customer Invoice'), v => v && v.length && num(v[0].Total) === 540, 90) || []; c.eq('new draft invoices', d.length, 1); S.draftB = d[0] && d[0]._rowid;
  await c.until(INV, T.need('draftB'), {'Status': 'Draft', 'Number': 'Draft', 'Total': 540, 'Payment Status': 'Not Paid', 'Journal': N.sales_journal}, 60); await c.lines(INV, S.draftB, 'Lines', [{'Product': N.advice, 'Quantity': 5, 'Unit Price': 100, 'Taxes': '8% S', 'Subtotal': 500}], {secs: 30});
}, {limit: 480});
await T.step(4, async c => {
  await doc(c, 'inC', {who: S.names.damai, lines: [advice(1)], total: 108, ref: 'invoice C'}); if (!S.payC) S.payC = await pay(c, S.inC, 108, {'Payment Date': today}); await c.until(INV, S.inC, {'Payment Status': 'Paid', 'Amount Due': zero}, 120);
  if (!S.cnC) { await ems.open(INV, S.inC); await press(c, 'Credit Note', {fill: {'Reason displayed on Credit Note': 'Service not given', 'Reversal date': today, 'Make a new draft to correct': 'off'}}); S.cnC = await born(INV, S.inC, 'Credit Notes'); }
  await c.until(INV, T.need('cnC'), {'Total': 108}, 90); await post(c, S.cnC, 'Credit Notes'); const g = await c.until(INV, S.cnC, {'Status': 'Posted', 'Payment Status': 'Not Paid', 'Amount Due': 108, 'Number': new RegExp(`^R${sp}/`)}, 120); S.cnCNo = g.Number;
  await sleep(8000); await c.rec(INV, S.inC, {'Payment Status': 'Paid', 'Amount Due': zero}); await c.rec(INV, S.cnC, {'Payment Status': 'Not Paid', 'Amount Due': 108});
}, {limit: 480});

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
const SALES = rx(N.sales), AR = /^220100/, SST = /^470200/, REC = 'Reconciliations';
await T.step(5, async c => {
  const id = T.need('cnC'); if (!S.refund) S.refund = await pay(c, id, 108, null, 'Credit Notes');
  await c.until(PAY, T.need('refund'), {'Status': 'Paid', 'Payment Type': 'Send', 'Amount': 108, 'Customer/Vendor': S.names.damai, 'Partner Type': 'Customer', 'Date': today, 'Number': new RegExp(`^P${bp}/${Y}/\\d{5}$`)}, 120); S.refundE = S.refundE || await entryOf(S.refund); await money(c, 'entry of the refund', T.need('refundE'), [[AR, 108, 0], [rx(N.bank), 0, 108]]);
  await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': zero}, 90);
}, {limit: 480});
await T.step(6, async c => {
  await doc(c, 'hand', {type: 'Customer Credit Note', who: S.names.damai, lines: [advice(2)], total: 216, ref: 'credit by hand'}); await money(c, 'entry of the credit note', S.hand, [[SALES, 200, 0], [SST, 16, 0], [AR, 0, 216]]);
  if (num((await api.get(INV, T.need('a'), ['Amount Due']))['Amount Due']) === 864) {
    await poll(() => api.related(INV, S.a, 'Outstanding Credits', []), undefined, 60); await ems.open(INV, S.a); const t = (await ems.page.locator('body').innerText()).replace(/\s+/g, ' '), i = t.search(/outstanding credits?/i); c.ok('A says that there are outstanding credits', /You have outstanding credits/i.test(t), i < 0 ? 'nothing said' : t.slice(Math.max(0, i - 40), i + 90)); await add(c, S.a, S.handNo); }
  await c.until(INV, S.a, {'Amount Due': 648, 'Payment Status': 'Partially Paid'}, 90); await c.until(INV, S.hand, {'Payment Status': 'Paid', 'Amount Due': zero}, 60);
}, {limit: 480});
await T.step(7, async c => {
  const match = async () => { for (const r of await api.find(REC, '', ['Amount'], {where: {'Partner': T.need('damai')}, pageSize: 100})) { const g = await api.get(REC, r._rowid, ['Journal Entries', 'Amount']); if (JSON.stringify(g['Journal Entries'] || '').includes(S.handNo)) return r._rowid; } };
  if (!S.undone) { const m = await poll(match, undefined, 60); c.ok('the match stands in Reconciliations', !!m, m || 'none'); await ems.open(REC, m, 'Reconciliations'); c.eq('Amount of the match', await ems.value('Amount'), 216); const p = await press(c, 'Unreconcile'); c.ok('it asks first', /Take off every match between these two documents\?/.test(p.window || ''), p.window || 'no window'); S.undone = 1; }
  if (S.undone === 1) { await c.until(INV, S.a, {'Amount Due': 864, 'Payment Status': 'Partially Paid'}, 90); await c.until(INV, S.hand, {'Payment Status': 'Not Paid', 'Amount Due': 216}, 60); c.ok('the match is gone', !(await match()), 'looked for it among the matches of the customer'); await poll(() => api.related(INV, S.a, 'Outstanding Credits', []), undefined, 60); await add(c, S.a, S.handNo); S.undone = 2; }
  await c.until(INV, S.a, {'Amount Due': 648, 'Payment Status': 'Partially Paid'}, 90); await c.until(INV, S.hand, {'Payment Status': 'Paid', 'Amount Due': zero}, 60); await ems.open(INV, S.a); await c.form({'Amount Due': 648});
}, {limit: 480});
await T.step(8, async c => {
  await doc(c, 'minus', {who: S.names.damai, lines: [{'Label': 'Price correction', 'Quantity': 1, 'Unit Price': -50, 'Taxes': '0% NA'}], total: -50, ref: 'less than nothing', draft: true});
  if ((await api.get(INV, T.need('minus'), ['Type'])).Type === 'Customer Invoice') {
    const words = 'You cannot validate an invoice with a negative total amount. You should create a credit note instead.'; await calm(INV, S.minus); let s = '';
    for (let i = 0; i < 4 && !s; i++) { if (i) { c.saw('Confirm did nothing, pressed once more (known fault E2E-SVC-B4)'); await sleep(6000); } const t0 = clock(); await ems.open(INV, S.minus); const p = await ems.press('Confirm'), said1 = [p.window, ...(p.messages || []), ...(p.errors || [])].join(' '); s = said1.includes(words) ? said1 : await poll(async () => said('6aa9f89b4f2a99acac043704', t0).split('\n').find(l => l.includes('negative total')) || '', undefined, 40); }
    c.has('what it says', s || 'nothing said', words); await sleep(5000); await c.rec(INV, S.minus, {'Status': 'Draft', 'Number': 'Draft', 'Type': 'Customer Invoice', 'Total': -50}); await ems.open(INV, S.minus); await press(c, 'Switch into invoice/credit note');
  }
  await c.until(INV, S.minus, {'Type': 'Customer Credit Note', 'Total': 50}, 90); await calm(INV, S.minus); await post(c, S.minus, 'Credit Notes'); await c.until(INV, S.minus, {'Status': 'Posted', 'Number': new RegExp(`^R${sp}/${Y}/\\d{5}$`), 'Total': 50}, 120); await money(c, 'entry of the credit note', S.minus, [[SALES, 50, 0], [AR, 0, 50]]);
}, {limit: 480});
