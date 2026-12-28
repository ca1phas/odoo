const P = 'Payments', stp = async () => (await api.get(P, M.p3, ['Status'])).Status;
if (await stp() === 'Paid') { await ems.open(P, M.p3); await ems.press('Reset to Draft'); await poll(stp, s => s === 'Draft', 60); await sleep(6000); }
if (await stp() === 'Draft') { await ems.open(P, M.p3); const q = await twice(ems, () => ems.press('Cancel')); await poll(stp, s => /Cancel/.test(s), 60); log('payment Cancel twice in one moment:', q.got.join(' / '), await stp()); }
await pair(I, 'Reset to Draft', M.a, M.b, M.c, s => s === 'Draft', {show: async id => tell(' ', id)});
