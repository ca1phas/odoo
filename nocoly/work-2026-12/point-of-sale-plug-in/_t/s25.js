_errs.length = 0; log(await openReg()); const f = vf();
// an exchange left unpaid with money to give back: the payment and the cancelling are refused in my browser only
await X.b(f, /^\s*Clear\s*$/).catch(() => {}); await X.tile(f, 'Tea'); await X.tile(f, 'Coffee'); await X.keys(f, ['+/-']); log(J(await X.cart(f)));
await f.evaluate(() => { const o = window.api.call; window.__o = o; window.api.call = (c, a, p) => ((a === 'addWorksheetRow' && p.worksheetId === '6ad9d4d8fe0c0b51fb8e347c') || (a === 'updateWorksheetRow' && ['6ad9d4a58b55cec05721fde6', '6ad9d4bfcf181d9d8633a2aa'].includes(p.worksheetId)) ? Promise.resolve({ resultCode: 0 }) : o(c, a, p)); });
log((await payNow('Cash')).slice(0, 700));
await f.evaluate(k => { window.api.call = window.__o; Object.keys(localStorage).filter(x => /^pos-undo-/.test(x)).forEach(x => localStorage.removeItem(x)); }); await newOrder(); const u = await lastOf(SESN); log('left unpaid: ' + await ord(u.id)); globalThis.UNP = u.o['Order Reference'];
const w = await orderPage(UNP.slice(-5)); log('page Orders: ' + w.slice(0, 420)); log(J(await f.locator('.fixed button').allInnerTexts())); log(errsNow());
