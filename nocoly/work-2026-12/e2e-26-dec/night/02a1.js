// EVENING half: steps 1 to 5, to be run between 16:00 and 23:00. The night jobs of 00:10, 00:15, 00:20 and 00:40 work on these records; the morning half is part 2.
S.names = {aini: T.name('Night Aini'), bala: T.name('Night Bala'), chen: T.name('Night Chen'), dara: T.name('Night Dara'), esah: T.name('Night Esah'), rest: T.name('yearly rest'), earned: T.name('earned rest'), plan: T.name('a day a day'), ...(S.names || {})}; const N = S.names, E = 'Employees', V = 'Employee Versions';
const dayNo = d => Math.round((Date.parse(d + 'T00:00:00Z') - Date.UTC(1999, 11, 31)) / 864e5);      // the day number that the night jobs compare with
const versions = async k => api.find(V, '', ['Effective Date', 'Wage', 'Contract Start Date', 'Contract End Date', 'Working Hours'], {where: {'Employee': T.need(k)}, pageSize: 10});
await T.step(1, async c => {
  for (const k of ['aini', 'bala', 'chen', 'dara']) if (!S[k]) { const r = await ems.create(E, {'Employee Name': N[k]}, 'Employees'); c.saved(k, r); S[k] = r.rowId; }
  for (const k of ['aini', 'bala', 'chen', 'dara']) { await c.until(E, T.need(k), {'Employee Name': N[k], 'Active': 'on', 'Current Version': /\S/}, 90); const v = await versions(k); c.eq(`versions of ${k}`, v.length, 1); c.eq(`version of ${k} starts`, String((v[0] || {})['Effective Date']).slice(0, 10), today); S[k + 'Ver'] = (v[0] || {})._rowid; }
}, {limit: 240});
