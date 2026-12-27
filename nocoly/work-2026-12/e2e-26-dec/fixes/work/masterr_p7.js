const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); const out = {}; ems.pickWait = 7000;
for (const p of ['UAT2 Kept to a team', 'UAT2 Kept secret', 'UAT Take-over study', 'TEST SV - A take-over']) { const x = (await api.find('Projects', p, ['Name', 'Project Manager']))[0]; out[p] = x && x['Project Manager']; }
await ems.startNew('Tasks', 'All Tasks'); await sleep(2500);
for (const t of ['UAT2 Task Kept to a team', 'UAT2 Task Kept secret', 'UAT Value the machines', 'TEST SV - Talk to the owners', 'oak']) out['offers ' + t] = JSON.stringify(await Till.offers('Parent Task', t).catch(e => String(e))).slice(0, 160);
await ems.cancelNew(); return out;
