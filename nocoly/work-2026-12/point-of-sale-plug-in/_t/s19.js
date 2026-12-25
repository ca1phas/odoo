const f = vf(), g = T2(); log('last order: ' + (await lastOf(SESN)).o['Order Reference']);
await X.b(f, /Back to the order/); await sleep(500); log('back: ' + J(await X.cart(f)) + ' clock ' + (await f.locator('button[title="Preset Time"]').innerText()) + ' | 18:40: ' + await slotNow(f, '18:40')); await pic('full2');
log((await payNow('Card')).slice(0, 90)); await sleep(1500); await f.locator('.absolute.inset-0 button.font-mono').filter({ hasText: /^19:00/ }).first().click(); await sleep(400);
log(await payNow('Card')); await newOrder(); log((await saved(['Preset Time'])).text);
await X.b(f, /^🗂/); await sleep(500); log('parked: ' + (await X.win(f)).slice(0, 420));
await f.locator('.absolute.inset-0 .border-b').filter({ hasText: '27.50' }).locator('button').filter({ hasText: /^Resume$/ }).click(); await sleep(900);
log('taken back: ' + J(await X.cart(f)) + ' clock ' + (await f.locator('button[title="Preset Time"]').innerText()));
log(await payNow('Cash', ['5', '0'])); await newOrder(); log((await saved(['Preset Time'])).text); log(errsNow());
