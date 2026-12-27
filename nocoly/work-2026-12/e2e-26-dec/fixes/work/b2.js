const P = 'Payments'; const show = async id => { const g = await api.get(P, id, ['Status', 'Number']); const e = g.Number ? (await api.find(I, g.Number, ['Number', 'Type', 'Status'])).filter(x => x.Number === g.Number) : []; log(' ', g.Status, g.Number, '| entries with this number:', e.length, e.map(x => x.Status).join()); };
await pair(P, 'Reset to Draft', M.p1, M.p2, M.p3, s => s === 'Draft');
await sleep(3000); await ems.open(P, M.p3); const q = await twice(ems, () => ems.press('Confirm')); await poll(async () => (await api.get(P, M.p3, ['Status'])).Status, s => s === 'Paid', 60); await sleep(6000); log('Confirm of p3 twice in one moment:', q.got.join(' / ')); await show(M.p3);
await pair(P, 'Cancel', M.p1, M.p2, M.p3, s => /Cancel/.test(s), {show});
