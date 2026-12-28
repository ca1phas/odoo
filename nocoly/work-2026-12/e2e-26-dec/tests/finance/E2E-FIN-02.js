// ═══ part 1
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const INV = 'Invoices', today = T.day(0), B = T.from('E2E-FIN-01'), N = B.names;
const zero = x => Number(x || 0) === 0;
await T.step(1, async c => {
  if (!S.inv) {
    await ems.startNew(INV, 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.fill({'Customer / Vendor': N.kedai, 'Invoice Date': today, 'Journal': N.sales_journal, 'Customer Reference': T.name('job December')});
    const r = await ems.submit(); c.saved('invoice', r); S.inv = r.rowId;
  }
  await c.until(INV, T.need('inv'), {'Type': 'Customer Invoice', 'Status': 'Draft', 'Number': 'Draft', 'Payment Status': 'Not Paid', 'Customer / Vendor': N.kedai, 'Journal': N.sales_journal, 'Payment Terms': '30 Days', 'Due Date': T.day(30), 'Accounting Date': today, 'Delivery Address': N.kedai, 'Fiscal Position': 'MY Domestic', 'Preferred Payment Method': `Manual Payment (${N.bank_journal})`}, 90);
  await ems.open(INV, S.inv); await c.form({'Number': 'Draft', 'Payment Terms': '30 Days', 'Payment Status': 'Not Paid'});      // Status is a bar of steps, and Due Date is not on the form while there are Payment Terms: both are read from the record above
}, {limit: 200});
await T.step(2, async c => {
  await ems.open(INV, T.need('inv')); await ems.tab('Invoice Lines');
  if (!(await api.related(INV, S.inv, 'Lines', ['Label'])).length) {
    await ems.addRow('Lines', {'Display Type': 'Section', 'Label': 'Advice in December'});
    const l = await ems.addRow('Lines', {'Product': N.advice, 'Quantity': 10, 'Unit Price': 100, 'Discount (%)': 10}); c.saw(`tax on the typed line: ${l.Taxes || await 'filled after saving'}`);
    await ems.addRow('Lines', {'Label': 'Set-up fee', 'Quantity': 3, 'Unit Price': 33.33, 'Taxes': '5% G'});
    await ems.addRow('Lines', {'Label': 'Kit', 'Quantity': 1, 'Unit Price': 10.06, 'Taxes': ['5% G', '8% S']});
    await ems.addRow('Lines', {'Label': 'Returnable box', 'Quantity': 1, 'Unit Price': 50, 'Taxes': '0% NA'});
    await ems.addRow('Lines', {'Display Type': 'Note', 'Label': 'Thank you'});
    const r = await ems.save(); c.saved('lines', r);
  }
  await c.until(INV, S.inv, {'Untaxed Amount': 1060.05, 'Tax': 78.30, 'Total': 1138.35, 'Amount Due': 1138.35}, 90);
  const rows = await c.lines(INV, S.inv, 'Lines', [
    {'Display Type': 'Section', 'Label': 'Advice in December', 'Subtotal': zero, 'Total': zero}, {'Display Type': 'Product', 'Product': N.advice, 'Quantity': 10, 'Discount (%)': 10, 'Taxes': '8% S', 'Subtotal': 900, 'Total': 972},
    {'Label': 'Set-up fee', 'Quantity': 3, 'Unit Price': 33.33, 'Taxes': '5% G', 'Subtotal': 99.99, 'Total': 104.99}, {'Label': 'Kit', 'Taxes': x => /5% G/.test(x) && /8% S/.test(x), 'Subtotal': 10.06, 'Total': 11.36},
    {'Label': 'Returnable box', 'Taxes': '0% NA', 'Subtotal': 50, 'Total': 50}, {'Display Type': 'Note', 'Label': 'Thank you', 'Subtotal': zero, 'Total': zero}], {secs: 90});
  await ems.reload(); await ems.tab('Invoice Lines'); await c.form({'Untaxed Amount': 1060.05, 'Tax': 78.30, 'Total': 1138.35});
}, {limit: 300});
await T.step(3, async c => {
  await ems.open(INV, T.need('inv')); await ems.tab('Invoice Lines'); let l = await api.related(INV, S.inv, 'Lines', ['Label', 'Taxes', 'Quantity', 'Account']);
  if (l.length === 6) { await ems.addRow('Lines', {'Product': N.advice, 'Quantity': 1, 'Taxes': '0% NA'}); const r = await ems.save(); c.saved('one more line', r); }
  const extra = x => x.Product === N.advice && Number(x.Quantity) === 1; let e; const t0 = Date.now();                                        // the automation has been there when the line carries its account
  do { await sleep(2000); e = (await api.related(INV, S.inv, 'Lines', ['Product', 'Quantity', 'Taxes', 'Account', 'Subtotal'])).find(extra); } while (!(e && e.Account) && Date.now() - t0 < 90000);
  c.ok('the line has its account', e && e.Account, e && e.Account); await sleep(20000);
  await c.until(INV, S.inv, {'Untaxed Amount': 1160.05, 'Tax': 78.30, 'Total': 1238.35}, 90);
  e = (await api.related(INV, S.inv, 'Lines', ['Product', 'Quantity', 'Taxes', 'Subtotal'])).find(extra); c.eq('tax of the line', e && e.Taxes, '0% NA'); c.eq('its subtotal', e && e.Subtotal, 100);
  await ems.reload(); await ems.tab('Invoice Lines'); await ems.deleteRow('Lines', 7); const d = await ems.save(); c.saved('line removed', d);
  await c.until(INV, S.inv, {'Untaxed Amount': 1060.05, 'Tax': 78.30, 'Total': 1138.35}, 90); c.eq('lines left', (await api.related(INV, S.inv, 'Lines', ['Label'])).length, 6);
}, {limit: 300});

// ═══ part 2
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
// Pay on the open document: the window proposes the amount a moment after it is drawn, and none while the app still reckons what is left of a document posted just now: then the document is opened anew, as a person does
const openPay = async c => { const amount = async () => Number(String((await ems.value('Payment Amount')) || 0).replace(/[^\d.-]/g, '') || 0); for (let i = 0; ; i++) { await ems.press('Pay', {confirm: false}); let a = 0; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !a; await sleep(700)) a = await amount().catch(() => 0); if (a || i >= 3) return; c.saw('Pay proposed no amount yet, the document was opened anew'); await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(5000); await ems.reload(); } };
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
const pay = async (c, id, want, fill, view) => { const had = (await api.related(INV, id, 'Payments', [])).map(r => r._rowid); await ems.open(INV, id, view); await openPay(c); await poll(() => ems.value('Payment Amount'), v => num(v) !== 0, 15); c.eq('Payment Amount proposed', await ems.value('Payment Amount'), want); if (fill) { await ems.fill(fill); await sleep(800); } if ((await ems.value('Payment Method')) !== BANK) await ems.fill({'Payment Method': BANK}); c.eq('Payment Method', await ems.value('Payment Method'), BANK); c.saved('Pay', await ems.submit()); return born(INV, id, 'Payments', had); };
const entryOf = async pay => born(PAY, pay, 'Journal Entry');
// Add on a posted document: choose an open item by the number of its document
const add = async (c, id, no, view) => { await ems.open(INV, id, view); await ems.press('Add', {confirm: false}); await (await ems.item('Item to Add')).loc.locator('.customFormItemControl').first().click(); const o = ems.page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText(no, {exact: false}).last(); await o.waitFor({timeout: 15000}); await o.click(); await sleep(600); c.saved(`Add ${no}`, await ems.submit()); };
const shows = async text => (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ').includes(text);
const clock = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), said = (wf, since, ...more) => process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim();
await T.step(4, async c => {
  const id = T.need('inv'); await post(c, id); const g = await c.until(INV, id, {'Status': 'Posted', 'Number': new RegExp(`^${sp}/${Y}/\\d{5}$`), 'Amount Due': 1138.35, 'Payment Status': 'Not Paid', 'Due Date': T.day(30)}, 120); S.no = g.Number;
  await c.until(INV, id, {'Payment Reference': S.no}, 90); await ems.reload(); await c.form({'Number': S.no, 'Payment Status': 'Not Paid', 'Total': 1138.35, 'Amount Due': 1138.35});
}, {limit: 480});
await T.step(5, async c => {
  const id = T.need('inv'), s = rx(N.sales), l = await money(c, 'journal items', id, [[s, 0, 900], [s, 0, 99.99], [s, 0, 10.06], [s, 0, 50], [/^470200/, 0, 72.8], [/^470200/, 0, 5.5], [/^220100/, 1138.35, 0]], 90);
  const sum = (k, a) => Math.round(l.filter(x => !a || a.test(x.Account)).reduce((t, x) => t + num(x[k]), 0) * 100) / 100; c.eq('credit of sales in all', sum('Credit', s), 1060.05); c.eq('debit in all', sum('Debit'), 1138.35); c.eq('credit in all', sum('Credit'), 1138.35);
  c.eq('the receivable is due', (l.find(x => /^220100/.test(x.Account)) || {})['Due Date'], T.day(30)); 
  for (const [k, tax, base] of [[72.8, '8% S', 910.06], [5.5, '5% G', 110.05]]) { const i = l.find(x => num(x.Credit) === k); await c.rec('Journal Items', i && i._rowid, {'Originator Tax': tax, 'Base Amount': v => Math.abs(num(v)) === base}); }      // read from the item itself: a listing leaves the tax out
  await ems.open(INV, id); await ems.tab('Journal Items'); c.eq('items on the screen', ((await poll(() => ems.rows('Items'), v => v && v.length >= 7, 90)) || []).length, 7);
}, {limit: 300});
await T.step(6, async c => {
  const id = T.need('inv'), was = await api.get(INV, id, ['Customer / Vendor', 'Invoice Date', 'Total']); await ems.open(INV, id);
  for (const f of ['Customer / Vendor', 'Invoice Date', 'Journal']) { const s = await ems.state(f); c.ok(`${f} is closed`, s.shown && s.readonly, JSON.stringify(s).slice(0, 120)); }
  for (const [tab, table, ws, fields] of [['Invoice Lines', 'Lines', 'Invoice Lines', ['Quantity', 'Unit Price']], ['Journal Items', 'Items', 'Journal Items', ['Debit', 'Credit']]]) {
    await ems.tab(tab); await poll(() => ems.rows(table), undefined, 90); const {loc} = await ems.item(table), add = loc.locator('.addRowByLine:visible, .icon-plus:visible'); c.eq(`${table}: ways to add a line`, await add.count(), 0);
    await ems.openRow(table, table === 'Lines' ? 2 : 1); for (const f of fields) { const s = await ems.state(f, {ws}); c.ok(`${table} › ${f} is closed`, s.shown ? s.readonly : false, JSON.stringify(s).slice(0, 120)); } await ems.closeRow(); }
  await c.rec(INV, id, {'Customer / Vendor': was['Customer / Vendor'], 'Invoice Date': was['Invoice Date'], 'Total': was.Total});
}, {limit: 300});
await T.step(7, async c => {
  const id = T.need('inv'); await ems.open(INV, id); await openPay(c); await poll(() => ems.value('Payment Amount'), v => num(v) > 0, 15);
  c.eq('Payment Amount proposed', await ems.value('Payment Amount'), 1138.35); c.eq('Payment Date proposed', await ems.value('Payment Date'), today); c.eq('Payment Method proposed', await ems.value('Payment Method'), BANK);
  await ems.fill({'Payment Amount': 0}); const r = await ems.submit(); c.refused('a payment of 0.00', r, /Enter a payment amount greater than zero/i); await shut();
  await sleep(4000); c.eq('payments made', (await api.related(INV, id, 'Payments', [])).length, 0); await c.rec(INV, id, {'Payment Status': 'Not Paid', 'Amount Due': 1138.35, 'Amount Paid': zero});
}, {limit: 300});

// ═══ part 3
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
// Pay on the open document: the window proposes the amount a moment after it is drawn, and none while the app still reckons what is left of a document posted just now: then the document is opened anew, as a person does
const openPay = async c => { const amount = async () => Number(String((await ems.value('Payment Amount')) || 0).replace(/[^\d.-]/g, '') || 0); for (let i = 0; ; i++) { await ems.press('Pay', {confirm: false}); let a = 0; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !a; await sleep(700)) a = await amount().catch(() => 0); if (a || i >= 3) return; c.saw('Pay proposed no amount yet, the document was opened anew'); await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(5000); await ems.reload(); } };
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
const pay = async (c, id, want, fill, view) => { const had = (await api.related(INV, id, 'Payments', [])).map(r => r._rowid); await ems.open(INV, id, view); await openPay(c); await poll(() => ems.value('Payment Amount'), v => num(v) !== 0, 15); c.eq('Payment Amount proposed', await ems.value('Payment Amount'), want); if (fill) { await ems.fill(fill); await sleep(800); } if ((await ems.value('Payment Method')) !== BANK) await ems.fill({'Payment Method': BANK}); c.eq('Payment Method', await ems.value('Payment Method'), BANK); c.saved('Pay', await ems.submit()); return born(INV, id, 'Payments', had); };
const entryOf = async pay => born(PAY, pay, 'Journal Entry');
// Add on a posted document: choose an open item by the number of its document
const add = async (c, id, no, view) => { await ems.open(INV, id, view); await ems.press('Add', {confirm: false}); await (await ems.item('Item to Add')).loc.locator('.customFormItemControl').first().click(); const o = ems.page.locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText(no, {exact: false}).last(); await o.waitFor({timeout: 15000}); await o.click(); await sleep(600); c.saved(`Add ${no}`, await ems.submit()); };
const shows = async text => (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ').includes(text);
const clock = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), said = (wf, since, ...more) => process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, ...more], {maxBuffer: 2e7}).toString().trim();
// Print › <label> on the open record → the text of the Word file behind it, and a picture for the eye
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(4000); await n.screenshot({path: `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await (await w).saveAs(f);
    return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
await T.step(8, async c => {
  const id = T.need('inv');
  if (!S.pay1) { await ems.open(INV, id); await openPay(c); await poll(() => ems.value('Payment Amount'), v => num(v) > 0, 15); await ems.fill({'Payment Amount': 500, 'Payment Date': today, 'Payment Method': BANK}); await sleep(1500); c.eq('the difference of 638.35', await ems.value('Payment Difference Handling'), /Keep open/i); c.saved('Pay', await ems.submit()); S.pay1 = await born(INV, id, 'Payments'); }
  await c.until(INV, id, {'Payment Status': 'Partially Paid', 'Amount Paid': 500, 'Amount Due': 638.35}, 120);
  const p = await c.until(PAY, T.need('pay1'), {'Status': 'Paid', 'Number': new RegExp(`^P${bp}/${Y}/\\d{5}$`), 'Amount': 500, 'Payment Type': 'Receive', 'Journal': N.bank_journal, 'Date': today}, 90); S.pay1No = p.Number;
  S.entry1 = S.entry1 || await born(PAY, S.pay1, 'Journal Entry'); await money(c, 'entry of the payment', T.need('entry1'), [[rx(N.bank), 500, 0], [/^220100/, 0, 500]]);
  await ems.reload(); await c.form({'Payment Status': 'Partially Paid', 'Amount Due': 638.35, 'Amount Paid': 500});
}, {limit: 480});
await T.step(9, async c => {
  const id = T.need('inv'), had = [T.need('pay1')];
  if (!S.pay2) { await ems.open(INV, id); await openPay(c); await poll(() => ems.value('Payment Amount'), v => num(v) > 0, 15); c.eq('proposed', await ems.value('Payment Amount'), 638.35); c.eq('Payment Date', await ems.value('Payment Date'), today); c.saved('Pay', await ems.submit()); S.pay2 = await born(INV, id, 'Payments', had); }
  await c.until(INV, id, {'Payment Status': 'Paid', 'Amount Due': 0, 'Amount Paid': 1138.35, 'Last Payment Date': today}, 120);
  const p = await c.until(PAY, T.need('pay2'), {'Status': 'Paid', 'Amount': 638.35, 'Number': new RegExp(`^P${bp}/${Y}/\\d{5}$`)}, 90), a = num(String(S.pay1No).slice(-5)), z = num(String(p.Number).slice(-5));
  const used = (await api.find(PAY, '', ['Number'], {where: {'Journal': B.bank_journal}, pageSize: 200})).map(x => num(String(x.Number || '').slice(-5))); c.ok('numbers one after the other, no gap', z > a && Array.from({length: z - a}, (_, i) => a + 1 + i).every(n => used.includes(n)), `${S.pay1No} then ${p.Number}`);      // another flow may pay from the same journal in between
  S.entry2 = S.entry2 || await born(PAY, S.pay2, 'Journal Entry'); await money(c, 'entry of the second payment', T.need('entry2'), [[rx(N.bank), 638.35, 0], [/^220100/, 0, 638.35]]);
  const marks = await poll(async () => { const o = []; for (const e of [id, S.entry1, S.entry2]) { const i = (await api.related(INV, e, 'Items', ['Account'])).find(x => /^220100/.test(x.Account)); o.push(i ? (await api.get('Journal Items', i._rowid, ['Matching #']))['Matching #'] || '' : ''); }; return o; }, v => v && v.every(x => x && x === v[0]), 90);
  c.ok('one Matching # on the three items of 220100', marks.every(x => x && x === marks[0]), marks.map(x => x || 'none').join(' · '));
  await ems.open(INV, id); await c.form({'Payment Status': 'Paid', 'Amount Due': 0}); const b = await names(); c.ok('Pay is no longer offered', !b.includes('Pay'), b.join(', '));
}, {limit: 480});
await T.step(10, async c => {
  const id = T.need('inv'); await ems.open(INV, id); let p = await ems.press('Send', {confirm: false}); c.ok('Send asks first', /Email this document to the customer, with the PDF attached\?/.test(p.window || '') && p.stopped, p.window || 'no window'); await shut();
  await ems.open(PAY, T.need('pay1')); p = await ems.press('Send Receipt', {confirm: false}); c.ok('Send Receipt asks first', /Email the receipt of this payment to the customer or vendor, with the PDF attached\?/.test(p.window || '') && p.stopped, p.window || 'no window'); await shut();
  await sleep(8000); await c.rec(INV, id, {'Sent': x => !/^(1|true|yes|on)$/i.test(String(x))}); await c.rec(PAY, S.pay1, {'Receipt Sent': x => !/^(1|true|yes|on)$/i.test(String(x))});
}, {limit: 300});
await T.step(11, async c => {
  await ems.open(INV, T.need('inv')); const p = await printed('Invoice'); for (const [l, w] of [['company', 'NOCOLY SDN. BHD.'], ['number', T.need('no')], ['customer', N.kedai], ['total', '1,138.35']]) c.has(l, p, w);
  const at = ['Advice in December', N.advice, 'Set-up fee', 'Kit', 'Returnable box', 'Thank you'].map(x => p.indexOf(x)); c.ok('section, lines and note in order', at.every((x, i) => x >= 0 && (!i || x > at[i - 1])), at.join(' < '));
  for (const w of ['900.00', '99.99', '10.06', '50.00', '72.80', '5.50']) c.has('figure', p, w); c.ok('what was paid', /500\.00/.test(p) && /638\.35/.test(p), p.slice(p.indexOf('1,138.35') - 260, p.indexOf('1,138.35') + 260));
  await ems.open(PAY, T.need('pay1')); const r = await printed('Payment Receipt'); c.has('receipt: amount', r, '500.00'); c.has('receipt: number of the invoice', r, S.no); c.has('receipt: customer', r, N.kedai);
}, {limit: 480});
