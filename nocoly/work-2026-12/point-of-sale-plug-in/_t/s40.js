_errs.length = 0;
for (const w of ['reg']) { await serve(w); const v = await view(); await regPage(); const t = await openVT('TEST UAT POS Plug-in Till'); const a = await readTiles(vf()), b = await readTiles(T2()); await vf().locator('header button').filter({ hasText: 'No open session' }).click(); await sleep(2500); log(w + ' ' + v.sha + ': ' + t.slice(0, 130) + ' | tiles ' + a.n + ', as the real till: ' + (J(a) === J(b)) + ' | then: ' + (await V.main()).slice(24, 90)); }
log(errsNow());
