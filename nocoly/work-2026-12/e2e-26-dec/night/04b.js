// MORNING half: steps 4 to 8, on the day after the evening half, after 09:00.
const N = S.names, P = S.plates || {}, CT = 'Contracts', VH = 'Vehicles', NOTE = '6b2ab5c0becccd95cf9e874a', dmyWords = /ends on \d{1,2} [A-Z][a-z]+ \d{4}/;
const flags = (c, k, renew, overdue, secs = 5) => c.until(VH, T.need(k), {'Has Contracts to renew': renew, 'Has Contracts Overdue': overdue}, secs);
await T.step(4, async c => {
  night(); await c.rec(CT, T.need('tax'), {'Status': 'Expired', 'Contract Expiration Date': S.eve.day}); await c.rec(VH, T.need('van'), {'Has Contracts Overdue': 'on'});
  await ems.open(CT, S.tax, 'All'); await c.form({'Status': 'Expired'}); await ems.open(VH, S.van); await c.form({'Has Contracts Overdue': 'on'});
}, {limit: 150});
await T.step(5, async c => {
  night(); await c.rec(CT, T.need('ins'), {'Status': 'Running', 'Expiring Soon': 'on'}); await flags(c, 'lorry', 'on', 'off'); c.eq('in the view Expiring Soon', (await found(CT, 'Expiring Soon', P.lorry)).length, 1);
  const l = said(NOTE, `${S.eve.day} 23:00`, P.lorry).filter(x => dmyWords.test(x)); c.eq('the responsible was told', l.length, 1); c.saw((l[0] || 'no notice').slice(0, 260));
}, {limit: 200});
await T.step(6, async c => {
  night(); await c.rec(CT, T.need('lease'), {'Status': 'Running', 'Expiring Soon': 'off'}); await flags(c, 'car', 'off', 'off'); c.eq('in the view Expiring Soon', (await found(CT, 'Expiring Soon', P.car)).length, 0); c.eq('notices', said(NOTE, `${S.eve.day} 23:00`, P.car).length, 0);
}, {limit: 200});
await T.step(7, async c => { night(); await job(c, '6b203a51a7d279fdd1c03310', 'Contracts: expiring and expired', '00:50'); await job(c, '6b2ab5dae4b29d3f7da50a80', 'Look for contracts that end', '00:55'); failed(c, 'Contracts,Vehicles'); }, {limit: 200});
await T.step(8, async c => {
  night(); const from = T.day(0), to = `${Number(from.slice(0, 4)) + 1}${from.slice(4)}`;
  if (!S.renewal) { await ems.open(CT, T.need('tax'), 'All'); await press(c, 'Renew'); S.renewal = ((await poll(async () => (await api.find(CT, '', ['Status'], {where: {'Vehicle': S.van}, pageSize: 20})).filter(r => r._rowid !== S.tax), undefined, 60)) || [])[0]?._rowid; }
  await c.until(CT, T.need('renewal'), {'Type': 'Road Tax', 'Vehicle': new RegExp(P.van), 'Contract Start Date': from, 'Contract Expiration Date': to, 'Status': 'Running', 'Cost': 90}, 90);      // the renewal ends on the same day of the next year, as E2E-SVC-17 step 7 found
  await ems.open(CT, S.tax, 'All'); await press(c, 'Mark as Done'); await c.until(CT, S.tax, {'Status': 'Done'}, 90); await flags(c, 'van', 'off', 'off', 90);
}, {limit: 300});
