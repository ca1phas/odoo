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
