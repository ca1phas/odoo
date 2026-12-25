const f = vf(), g = T2();
for (let i = 0; i < 2; i++) { await X.b(f, /^🗂/); await sleep(400); await f.locator('.absolute.inset-0 .border-b button').filter({ hasText: /^✕$/ }).first().click(); await sleep(900); await f.locator('.absolute.inset-0 button').filter({ hasText: /^✕$/ }).first().click().catch(() => {}); }
await X.b(g, /^🗂/); await sleep(500); await g.locator('.absolute.inset-0 .border-b button').filter({ hasText: /^✕$/ }).first().click(); await sleep(900); await g.locator('.absolute.inset-0 button').filter({ hasText: /^✕$/ }).first().click().catch(() => {});
log('parked left: ' + (await f.locator('button').filter({ hasText: /^🗂/ }).innerText()) + ' / real till ' + (await g.locator('button').filter({ hasText: /^🗂/ }).innerText()));
await X.b(f, /^↩ Refund/); await sleep(1500); await f.locator('.absolute.inset-0 input').first().fill('00484'); await f.locator('.absolute.inset-0 button').filter({ hasText: /^Search$/ }).click(); await sleep(2500); log('orders: ' + (await X.win(f)).slice(0, 200));
await f.locator('.absolute.inset-0 button').filter({ hasText: /^Refund$/ }).first().click(); await sleep(3500); log(J(await X.cart(f)));
await line(f, 'Tea'); await X.keys(f, ['⌫']); await line(f, 'Mug'); await X.keys(f, ['2']); log(J(await X.cart(f)) + ' | +/- offered: ' + await f.locator('button').filter({ hasText: /^\+\/-$/ }).count());
await X.tile(f, 'Tea'); log('another article: ' + await vtoast());
log(await payNow('Cash')); await newOrder(); log((await saved(['Refund Of', 'Preset'])).text); log(errsNow());
