spy(); ears(); _errs.length = 0; page._spy.length = 0; await useMine(page);
log(J(await view()));
await newWin('POS Payment Methods'); log(J(await readWin()));
log('offers: ' + J(await offers('Journal')));
const w = vf().locator('.fixed').last(); log((await w.innerText()).replace(/\s+/g, ' ').slice(0, 200));
log('errors: ' + J(_errs.slice(0, 5)));
