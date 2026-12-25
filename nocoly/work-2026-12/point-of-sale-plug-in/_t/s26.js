_errs.length = 0; globalThis.UNP = 'POS/2026/12/00493'; log(await openReg()); const f = vf();
const w = await orderPage('00493'); log('page Orders: ' + w.slice(0, 380)); log(J(await f.locator('.fixed button').allInnerTexts()));
await press1(/^(Pay out refund|Take payment)$/); await sleep(1500); log('register: ' + (await regText()).slice(0, 420));
log('back to Orders: ' + await f.locator('button').filter({ hasText: /Back to Orders/ }).count());
await X.b(f, /Cash\s*$/); log(await X.pay(f)); await X.b(f, /^\s*Validate( refund)?\s*$/); log((await vdone()).slice(0, 520)); await newOrder(); log(await ord((await lastOf(SESN)).id)); log(errsNow());
