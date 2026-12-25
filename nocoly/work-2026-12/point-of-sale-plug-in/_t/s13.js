_errs.length = 0;
if (!globalThis.tillPage || tillPage.isClosed()) globalThis.tillPage = await page.context().newPage();
await tillPage.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6ae057d18b55cec05722b722/6ae057d18b55cec05722b726/row/' + TILL, { waitUntil: 'domcontentloaded', timeout: 45000 });
let t = ''; for (let i = 0; i < 90; i++) { await sleep(600); t = T2() ? await T2().evaluate(() => document.body.innerText).catch(() => '') : ''; if (/Tap a product|Try again/.test(t) && !/Loading products/.test(t)) break; }
log('real till: ' + t.replace(/\s*\n\s*/g, ' · ').slice(0, 260));
if (!/Tap a product/.test(await vt())) log(await openReg());
const a = await readTiles(vf()), b = await readTiles(T2());
log('tiles here ' + a.n + ', real till ' + b.n + ', same: ' + (J(a.tiles) === J(b.tiles)) + '; tabs same: ' + (J(a.tabs) === J(b.tabs)) + ' ' + J(a.tabs));
if (J(a.tiles) !== J(b.tiles)) log(J(a.tiles.filter(x => !b.tiles.includes(x)).slice(0, 5)) + ' / ' + J(b.tiles.filter(x => !a.tiles.includes(x)).slice(0, 5)));
log(J(a.tiles.filter(x => /TEST UAT POS/.test(x)).slice(0, 20)));
