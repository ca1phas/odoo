const P = 'Payments';
for (const [k, n] of [['p1', 101], ['p2', 102], ['p3', 103]]) if (!M[k]) { await ems.startNew(P, 'Customer Payments'); await ems.fill({'Partner Type': 'Customer', 'Payment Type': 'Receive'}); await ems.fill({'Journal': 'Bank', 'Customer/Vendor': NM('Klang Trading'), 'Date': today, 'Memo': NM('deposit ' + k), 'Amount': n}); await ems.idle(600, 4000);
  if (!(await ems.value('Payment Method'))) await ems.fill({'Payment Method': 'Manual Payment (Bank)'}); const r = await ems.submit(); if (!r.rowId) { log('payment not saved', JSON.stringify(r).slice(0, 400)); return; } M[k] = r.rowId; keep(); }
await sleep(5000); const show = async id => { const g = await api.get(P, id, ['Status', 'Number', 'Journal Entry', 'Amount']); const e = g.Number ? (await api.find(I, g.Number, ['Number', 'Type', 'Status'])).filter(x => x.Number === g.Number) : []; log(' ', g.Status, g.Number, num(g.Amount), '| entries with this number:', e.length, e.map(x => x.Status).join()); };
log('before', (await Promise.all(['p1', 'p2', 'p3'].map(k => api.get(P, M[k], ['Status'])))).map(x => x.Status).join());
await pair(P, 'Confirm', M.p1, M.p2, M.p3, s => /Paid|Reconciled/.test(s), {show});
