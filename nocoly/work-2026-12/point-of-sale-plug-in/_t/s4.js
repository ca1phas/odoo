_errs.length = 0; page._spy.length = 0;
await newWin('POS Payment Methods'); log(J(await readWin()));
log('offers: ' + J(await offers('Journal')));
log('errors: ' + J(_errs.slice(0, 5))); for (const [a, b] of page._spy) if (/Choose|Query/.test(a)) log(a + ' ' + J(b).slice(0, 260));
