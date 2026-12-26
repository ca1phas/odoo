// MORNING half: steps 6 to 11, on the day after the evening half, after 09:00. Nothing here makes or changes a record.
const N = S.names, E = 'Employees', inWords = d => { const [y, m, n] = String(d).slice(0, 10).split('-').map(Number); return `${n} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`; };
await T.step(6, async c => {
  night(); await c.rec(E, T.need('aini'), {'Active': 'off', 'Departure Reason': 'Resigned', 'Departure Date': S.eve.day});
  c.eq('Aini in the list Employees', (await found(E, 'Employees', N.aini)).length, 0); const a = await found(E, 'Archived', N.aini); c.eq('Aini in Archived', a.length, 1); c.has('with her reason', JSON.stringify(a[0] || {}), 'Resigned'); c.eq('Aini in Leaving', (await found(E, 'Leaving', N.aini)).length, 0);
  await c.rec(E, T.need('dara'), {'Active': 'on', 'Archive Employee On': T.day(10)}); c.eq('Dara in Leaving', (await found(E, 'Leaving', N.dara)).length, 1);
}, {limit: 200});
await T.step(7, async c => {
  night(); await c.rec(E, T.need('bala'), {'Current Version': new RegExp(today + '|' + today.split('-').reverse().join('/')), 'Wage': 4200}); await ems.open(E, S.bala, 'Employees'); await c.form({'Wage': 4200}); c.saw(`wage in the evening: ${S.eve.bala.Wage}`);
}, {limit: 120});
await T.step(8, async c => {
  night(); await c.rec(E, T.need('chen'), {'Presence': 'On Time Off'}); await ems.open(E, S.chen, 'Employees'); await c.form({'Presence': 'On Time Off'});
  const w = await api.find('Who Is Away', '', ['What', 'Start Date', 'End Date', 'Kind'], {where: {'Employee': S.chen}, pageSize: 20}), now = w.filter(x => x.Kind === 'Away' && String(x['Start Date']).slice(0, 10) <= today && String(x['End Date']).slice(0, 10) >= today); c.eq('lines Away that cover today', now.length, 1); c.ok('Who Is Away, List, shows Chen', (await found('Who Is Away', 'List', N.chen)).length >= 1, JSON.stringify(w[0] || {}).slice(0, 160));
  const b = (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type', 'Allocated', 'Taken', 'Left'], {where: {'Employee': S.chen}, pageSize: 20})).find(x => String(x['Time Off Type']).includes(N.rest)) || {};
  c.eq('Allocated (5 + 3)', b.Allocated, 8); c.eq('Taken as in the evening', b.Taken, S.eve.work); c.eq('Left', b.Left, 8 - S.eve.work); c.not('no days to come are named any more', String(b.Balance), 'more days from'); c.saw(`evening: ${S.eve.balance}; now: ${b.Balance}`);
}, {limit: 200});
await T.step(9, async c => {
  night(); await c.rec('Allocations', T.need('accr'), {'Status': 'Approved', 'Number of Days': S.eve.accrued + 1, 'Date of the last accrual allocation': today, 'Date of the next accrual allocation': T.day(1)}); await ems.open('Allocations', S.accr, 'Allocations'); await c.form({'Number of Days': S.eve.accrued + 1});
}, {limit: 120});
await T.step(10, async c => {
  night(); const end = inWords(S.eve.chen['Contract End Date']); await c.rec(E, T.need('chen'), {'Ending Soon': `Contract: ${end}`}); c.eq('Chen in Ending Soon', (await found(E, 'Ending Soon', N.chen)).length, 1);
  await c.rec(E, T.need('dara'), {'Ending Soon': ''}); c.eq('Dara in Ending Soon', (await found(E, 'Ending Soon', N.dara)).length, 0);
  const l = said('6b2ab333e4b29d3f7da16fef', `${S.eve.day} 23:00`, N.chen).filter(x => x.includes(`ends on ${end}`)); c.eq('HR Responsible told', l.length, 1); c.eq('Dara: told', said('6b2ab333e4b29d3f7da16fef', `${S.eve.day} 23:00`, N.dara).length, 0); c.saw((l[0] || 'no notice').slice(0, 260));
}, {limit: 200});
await T.step(11, async c => {
  night(); for (const [wf, what, at] of [['6b2aa43ee4b29d3f7d954e52', 'Balances that change today', '00:10'], ['6b2bb20fbecccd95cf641ec1', 'Look where everybody is', '00:10'], ['6b2bb222ffa867db913e2b44', 'Who has left is archived', '00:15'], ['6b202d77a7d279fdd1bf57a7', 'Update the current version', '00:20'], ['6b2aaa03f628c04aa3be1ef1', 'Accrual allocations due tonight', '00:40'], ['6b2ab359becccd95cf9850e3', 'Look for what ends', '00:40']]) await job(c, wf, what, at);
  failed(c, 'Employees,Employee Versions,Time Off,Allocations,Time Off Balances,Who Is Away,Time Off Types,Accrual Plans,Accrual Milestones');
}, {limit: 300});
