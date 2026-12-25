// LIST is set in front: reads the plug-in's empty create windows and keeps them on disk
const out = JSON.parse(fsx.existsSync(OUT) ? fsx.readFileSync(OUT, 'utf8') : '{}');
if (!vf() || !(await vf().locator('aside').count().catch(() => 0))) { await useMine(page); log(J(await view())); }
for (const ws of LIST) { try { await newWin(ws); out[ws] = await readWin(); log(ws + ': ' + out[ws].filter(x => x.name).length + ' fields' + ((await winBox().innerText()).match(/This window does not know[^\n]*/) || [''])[0]); await closeWin(); } catch (e) { log(ws + ' ERR ' + e.message.slice(0, 200)); } }
fsx.writeFileSync(OUT, JSON.stringify(out));
