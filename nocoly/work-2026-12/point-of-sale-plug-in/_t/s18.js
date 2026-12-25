const f = vf(), g = T2(); await X.b(f, /^\s*Clear\s*$/).catch(() => {});
for (const n of ['Coffee', 'Glass', 'Mug']) { await pickUp(f, n, '18:40'); await X.b(f, /^\s*Park\s*$/); await sleep(900); }
await pickUp(f, 'Tea', '18:40'); log('before the other till: ' + await slotNow(f, '18:40'));
await X.b(g, /^\s*Clear\s*$/).catch(() => {}); await pickUp(g, 'Tea', '18:40'); await X.b(g, /^\s*Park\s*$/); await sleep(2500);
log('pay now: ' + (await payNow('Card')).slice(0, 700)); await pic('full');
log(errsNow());
