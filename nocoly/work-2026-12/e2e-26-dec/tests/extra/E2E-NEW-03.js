// ═══ part 1
const me = 'Boon Hong Chai (Travis)', today = T.day(0);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
// EVENING half: steps 1 to 4, to be run between 16:00 and 23:00. The night jobs of 00:10 and 01:20 work on these records; the morning half is part 2.
// Accounts: the flow names 450000 Accruals, but that is an archived heading: no picker offers it, and it does not allow reconciliation, so nothing could ever be matched on it
// (workflow "A reversal is matched with the entry it reverses" takes only accounts with Payment Reconciliation, bank, cash and credit card, as Odoo does). So: 480100 General Provisions, which allows it, for the
// phone costs, and the account a user would take, 450100 Accruals, for the wages.
S.names = S.names || {phone: T.name('accrued phone costs'), wages: T.name('accrued wages'), payer: T.name('Early Payer'), terms: T.name('2 percent 10 days'), old: T.name('old invoice'), new: T.name('new invoice')}; const N = S.names, INV = 'Invoices', JE = 'Journal Entries';
const cp = process.mainModule.require('child_process'), stamp = (back = 0) => new Date(Date.now() + 288e5 - back).toISOString().slice(0, 16).replace('T', ' ');
const said = (wf, since, title) => cp.execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, '--title', title], {encoding: 'utf8', timeout: 90000});
// an entry in Miscellaneous Operations, confirmed, then Reverse Entry on the date given
const accrue = async (c, k, cost, owed, amount, on) => {
  if (!S[k]) {
    await ems.startNew(INV, JE); await ems.fill({'Type': 'Journal Entry'}); await ems.idle(700, 6000); c.eq('journal offered', await ems.value('Journal'), 'Miscellaneous Operations');
    await ems.fill({'Accounting Date': today, 'Customer Reference': N[k]});
    await ems.addRow('Items', {'Account': cost, 'Label': N[k], 'Debit': amount}); await ems.addRow('Items', {'Account': owed, 'Label': N[k], 'Credit': amount}); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId;
  }
  if ((await api.get(INV, T.need(k), ['Status'])).Status !== 'Posted') { await calm(INV, S[k]); await ems.open(INV, S[k], JE); await press(c, 'Confirm'); }
  const e = await c.until(INV, S[k], {'Type': 'Journal Entry', 'Status': 'Posted', 'Number': /^MISC/, 'Accounting Date': today}, 90); S[k + 'No'] = e.Number;
  await c.lines(INV, S[k], 'Items', [{'Account': cost, 'Debit': amount, 'Credit': zero}, {'Account': owed, 'Debit': zero, 'Credit': amount}], {secs: 60});
  if (!S[k + 'Rev']) { S[k + 'At'] = stamp(60e3); await ems.open(INV, S[k], JE); await press(c, 'Reverse Entry', {fill: {'Reversal date': on, 'Reason': N[k]}}); S[k + 'Rev'] = await born(INV, S[k], 'Reversed by'); }
  await c.until(INV, T.need(k + 'Rev'), {'Type': 'Journal Entry', 'Status': 'Draft', 'Accounting Date': on, 'Auto-post': 'At Date', 'Journal': 'Miscellaneous Operations'}, 90);
  await c.lines(INV, S[k + 'Rev'], 'Items', [{'Account': owed, 'Debit': amount, 'Credit': zero}, {'Account': cost, 'Debit': zero, 'Credit': amount}], {secs: 60});
};
await T.step(1, async c => {
  await accrue(c, 'phone', '630500 Telephone and Internet Charges', '480100 General Provisions', 300, T.day(1));
  let m = ''; await poll(async () => (m = said('6b2abc4effa867db9189d99a', S.phoneAt, S.phoneNo)), v => /confirmed by itself/.test(v), 60); c.has('message', m, 'It is confirmed by itself on that day');
  c.saw('credited to 480100, not to 450000: that account is archived and does not allow reconciliation');
}, {limit: 300});
await T.step(2, async c => { await accrue(c, 'wages', '620100 Wages & Salaries', '450100 Accruals', 120, T.day(2)); c.saw('credited to 450100 Accruals: 450000 is archived'); }, {limit: 300});
await T.step(3, async c => {
  if (!S.payer) { const r = await ems.create('Contacts', {'Name': N.payer, 'Country': 'Malaysia'}, 'Contacts'); c.saved('customer', r); S.payer = r.rowId; }
  if (!S.terms) {
    await ems.startNew('Payment Terms', 'Payment Terms'); await ems.fill({'Payment Terms': N.terms, 'Early Discount': 'on'}); await ems.fill({'Discount %': 2, 'Discount Days': 10, 'Reduced tax': 'On early payment'});
    const have = (await ems.rows('Due Terms').catch(() => [])).length, v = {'Value': 'Percent', 'Due': 100, 'After': 30, 'Delay Type': 'Days after invoice date'}; if (have) await ems.editRow('Due Terms', 1, v); else await ems.addRow('Due Terms', v);
    const r = await ems.submit(); c.saved('payment terms', r); S.terms = r.rowId; await sleep(4000);
  }
  await c.rec('Payment Terms', T.need('terms'), {'Payment Terms': N.terms, 'Early Discount': 'on', 'Discount %': 2, 'Discount Days': 10, 'Reduced tax': 'On early payment'}); await c.lines('Payment Terms', S.terms, 'Due Terms', [{'Due': 100, 'After': 30}], {secs: 30});
  for (const [k, d] of [['old', -10], ['new', 0]]) {
    if (!S[k]) { await ems.startNew(INV, 'Invoices'); await ems.fill({'Customer / Vendor': N.payer, 'Invoice Date': T.day(d)}); await ems.idle(500, 5000); await ems.fill({'Payment Terms': N.terms, 'Customer Reference': N[k]}); await ems.addRow('Lines', {'Label': N[k], 'Quantity': 1, 'Unit Price': 1000, 'Taxes': '8% S'}); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; }
    await c.until(INV, T.need(k), {'Type': 'Customer Invoice', 'Payment Terms': N.terms, 'Untaxed Amount': 1000, 'Tax': 80, 'Total': 1080}, 60);
    if ((await api.get(INV, S[k], ['Status'])).Status !== 'Posted') { await calm(INV, S[k]); await ems.open(INV, S[k]); await press(c, 'Confirm'); }
    await c.until(INV, S[k], {'Status': 'Posted', 'Number': /^INV/, 'Invoice Date': T.day(d), 'Due Date': T.day(d + 30), 'Amount Due': 1080, 'Payment Status': 'Not Paid', 'Discount Date': T.day(d + 10)}, 90);
  }
}, {limit: 340});
// what Pay proposes; the window is closed without paying
const proposed = async k => { await ems.open(INV, S[k]); await ems.press('Pay', {confirm: false}); await poll(() => ems.value('Payment Amount'), v => num(v) > 0, 15); const v = await ems.value('Payment Amount'); await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(800); return v; };
await T.step(4, async c => {
  const eve = {}; for (const k of ['old', 'new']) { T.need(k); eve[k] = num(await proposed(k)); c.eq(`proposed on ${k}`, eve[k], 1058.4); eve[k + 'ToPay'] = (await api.get(INV, S[k], ['Amount to Pay']))['Amount to Pay']; }
  await sleep(6000); for (const k of ['old', 'new']) { await c.rec(INV, S[k], {'Payment Status': 'Not Paid', 'Amount Due': 1080}); c.eq(`payments of ${k}`, (await api.related(INV, S[k], 'Payments', [])).length, 0); }
  S.eve = {day: T.day(0), ...eve}; c.saw('evening: ' + JSON.stringify(S.eve));
}, {limit: 200});

// ═══ part 2
const me = 'Boon Hong Chai (Travis)', today = T.day(0);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
// ── for the morning halves ──
const cp = process.mainModule.require('child_process');
// these steps belong to the day after the evening half: on any other day they are blocked, not wrong
const night = () => { const d = (S.eve || {}).day; if (d !== T.day(-1)) { const e = new Error(d ? `the evening half was run on ${d}: these steps belong to the day after it, today is ${T.day(0)}` : 'the evening half (part 1) has not been run'); e.blocked = true; throw e; } };
const hist = (...a) => { const o = cp.execFileSync(L.ROOT + '/hist.py', a, {encoding: 'utf8', timeout: 170000}); if (/COULD NOT READ/.test(o)) throw new Error('the run history could not be read: ' + o.slice(0, 200)); return o.split('\n').filter(l => / › /.test(l)); };
// a job ran once on that day, at its hour (a minute or two late is fine), and it ended well
const job = (c, wf, what, at, day = today) => { const l = hist('--since', `${day} 00:00`, '--until', `${day} 23:59`, '--wf', wf, '--status', 'all'), late = l.length ? (Date.parse(l[0].slice(0, 16).replace(' ', 'T') + 'Z') - Date.parse(`${day}T${at}:00Z`)) / 6e4 : -1; c.eq(`${what}: runs on ${day}`, l.length, 1); c.ok(`${what}: at ${at} and ended well`, late >= 0 && late <= 3 && l.every(x => / \| done \| /.test(x)), l.join(' ; ').slice(0, 300) || 'no run'); };
// failed and stopped runs of the night on these worksheets: those on own records count, the others are only mentioned
const failed = (c, sheets, from = `${today} 00:00`) => { const l = hist('--since', from, '--until', `${today} 09:00`, '--ws', sheets), mine = l.filter(x => Object.values(S.names).concat(Object.values(S.plates || {})).some(n => x.includes(n))); c.eq('failed or stopped runs of the night on own records', mine.length, 0); if (l.length) c.saw(`${mine.length} of ${l.length} failed or stopped runs are ours: ${l.slice(0, 3).join(' ; ').slice(0, 400)}`); };
const said = (wf, since, title) => cp.execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since, '--title', title], {encoding: 'utf8', timeout: 120000}).split('\n').filter(l => / \| /.test(l) && !/ \| - *$/.test(l));
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).some(v => String(v).includes(word))); };
// MORNING half: steps 5 to 8, on the day after the evening half, after 09:00. Nothing here makes a record; the payment terms are archived at the end.
const N = S.names, INV = 'Invoices', JE = 'Journal Entries';
const itemOn = async (doc, account) => { const i = (await api.related(INV, doc, 'Items', ['Account'])).find(x => account.test(x.Account)); return i ? api.get('Journal Items', i._rowid, ['Matching #', 'Residual Amount']) : {}; };
await T.step(5, async c => {
  night(); await job(c, '6b2abce8ffa867db918ac8bc', 'Journal entries dated later are confirmed on their day', '01:20');
  await c.rec(INV, T.need('phoneRev'), {'Status': 'Posted', 'Number': /^MISC/, 'Accounting Date': today, 'Auto-post': 'No', 'Reversal of': S.phoneNo});
  await c.lines(INV, S.phoneRev, 'Items', [{'Account': /^480100/, 'Debit': 300, 'Credit': zero}, {'Account': /^630500/, 'Debit': zero, 'Credit': 300}], {secs: 10});
  // matched on 480100: the flow named 450000, which is archived and does not allow reconciliation (see the evening half)
  const a = await itemOn(S.phone, /^480100/), b = await itemOn(S.phoneRev, /^480100/); c.eq('both items carry the same matching number', b['Matching #'], a['Matching #']); c.ok('it is a number', /\w/.test(a['Matching #'] || ''), a['Matching #']); c.eq('left on the entry of yesterday', a['Residual Amount'], zero); c.eq('left on the reversal', b['Residual Amount'], zero);
  await ems.open(INV, S.phoneRev, JE); await c.form({'Status': 'Posted'});
  await c.rec(INV, T.need('wagesRev'), {'Status': 'Draft', 'Auto-post': 'At Date', 'Accounting Date': T.day(1)}); failed(c, 'Invoices,Journal Items,Reconciliations');
}, {limit: 200});
// what Pay proposes; the window is closed without paying
const proposed = async k => { await ems.open(INV, S[k]); await ems.press('Pay', {confirm: false}); await poll(() => ems.value('Payment Amount'), v => num(v) > 0, 15); const v = await ems.value('Payment Amount'); await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(800); return v; };
await T.step(6, async c => {
  night(); await job(c, '6b162f1a7550ca82e6f634b1', 'Amount to pay, as of today', '00:10');
  for (const [k, want] of [['old', 1080], ['new', 1058.4]]) { await c.rec(INV, T.need(k), {'Payment Status': 'Not Paid', 'Amount Due': 1080, 'Amount to Pay': want}); c.eq(`proposed on ${k}`, await proposed(k), want); }      // stored first: the job writes Amount to Pay
  c.saw(`in the evening: ${S.eve.old} and ${S.eve.new}`); await sleep(6000); for (const k of ['old', 'new']) c.eq(`payments of ${k}`, (await api.related(INV, S[k], 'Payments', [])).length, 0);
}, {limit: 200});
await T.step(7, async c => {
  night(); await job(c, '6b2ae8f8e4b29d3f7de2ddab', 'Exchange rates come from Bank Negara Malaysia', '18:00', S.eve.day);
  const usd = (await api.find('Currencies', 'USD', ['Currency'])).find(x => x.Currency === 'USD'), r = (await api.find('Currency Rates', '', ['Date', 'MYR per Unit', 'Source'], {where: {'Currency': usd._rowid}, pageSize: 200})).sort((a, b) => a.Date < b.Date ? 1 : -1), days = r.map(x => String(x.Date).slice(0, 10));
  // Bank Negara publishes on working days: 25 December is a holiday, 26 and 27 December a weekend
  const last = days[0], wd = new Date(last + 'T00:00:00Z').getUTCDay(); c.ok('newest rate of the US dollar is of a working day', wd > 0 && wd < 6 && !/-12-25$/.test(last) && last <= S.eve.day, last); c.ok('and not older than five days', (Date.parse(S.eve.day) - Date.parse(last)) / 864e5 <= 5, last); c.ok('it is a rate', num(r[0]['MYR per Unit']) > 1, r[0]['MYR per Unit']);
  c.eq('days with two rates', days.filter((d, i) => days.indexOf(d) !== i).join(', '), ''); c.saw(r.slice(0, 3).map(x => `${x.Date} ${x['MYR per Unit']} ${x.Source}`).join('; '));
}, {limit: 150});
await T.step(8, async c => {
  night(); await job(c, '6b17a5b57550ca82e68ef9a6', 'Close the stock valuation each night', '23:45', S.eve.day);
  const co = (await api.find('Companies', '', ['Company Name']))[0], period = (await api.get('Companies', co._rowid, ['Inventory Period']))['Inventory Period']; c.eq('Inventory Period', period, 'Manual');
  const late = x => x._created >= `${S.eve.day} 23:44` && x._created < `${S.eve.day} 23:59`, rep = (await api.find('Accounting Reports', '', ['Name'], {where: {'Report': 'Inventory Valuation'}, pageSize: 100})).filter(late); c.eq('Inventory Valuation reports made at 23:45', rep.map(x => x.Name).join(', '), '');
  // the steps the closing went through: with Manual it stops at "Is one due?" and makes neither report nor entry. (STJ entries of that hour can come from other tests: goods with perpetual valuation book one when sold.)
  const way = cp.execFileSync(L.ROOT + '/said.py', ['--wf', '6b17a5c17550ca82e68efaa6', '--since', `${S.eve.day} 23:40`, '--steps'], {encoding: 'utf8', timeout: 90000}).split('\n').filter(l => l.startsWith(`${S.eve.day} 23:4`)); c.eq('closings looked at', way.length, 1); c.has('it asked whether one is due', way[0] || '', 'Is one due?'); c.not('and made no report', way[0] || '', "Make today's report"); c.not('and no entry', way[0] || '', 'closing entry');
  if ((await found('Payment Terms', 'Payment Terms', N.terms)).length) { await ems.open('Payment Terms', T.need('terms')); await press(c, 'Archive'); await sleep(4000); }
  c.eq('in the list Payment Terms', (await poll(async () => (await found('Payment Terms', 'Payment Terms', N.terms)).length, v => v === 0, 30)), 0); c.eq('in the view Archived', (await found('Payment Terms', 'Archived', N.terms)).length, 1);
}, {limit: 200});
