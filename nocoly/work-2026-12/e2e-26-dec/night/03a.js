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
