_errs.length = 0; log(await openReg()); const f = vf();
await X.preset(f, 'TEST UAT POS Returns'); await sleep(500); await X.preset(f, 'No preset'); await sleep(500); await scanF(f, '9551234560017'); log('Returns taken back, then a scan: ' + J(await X.cart(f))); await X.b(f, /^\s*Clear\s*$/);
await X.preset(f, 'TEST UAT POS Returns'); await sleep(300); await scanF(f, '9551234560062'); log('with Returns, a pack: ' + J(await X.cart(f))); await X.b(f, /^\s*Clear\s*$/);
await f.locator('aside button[title="Payments"]').first().click(); await sleep(2500); await scanF(f, '9551234560017'); await sleep(500); await regPage(); log('scanned while another page stood in front: ' + J(await X.cart(f)));
await scanF(f, '9551234560017'); log('back on the register: ' + J(await X.cart(f))); await X.b(f, /^\s*Clear\s*$/); log(errsNow());
