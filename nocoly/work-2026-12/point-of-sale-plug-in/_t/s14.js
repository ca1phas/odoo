log((await T2().evaluate(() => document.body.innerText)).replace(/\s*\n\s*/g, ' · ').slice(0, 120));
await same('pack, loose piece, pack again', async f => { await scanF(f, '9551234560062'); await scanF(f, '9551234560017'); await scanF(f, '9551234560062'); }, 'Cash');
await same('pack of the honey with its lot', async f => { await scanF(f, '9551234560079'); await sleep(2500); await f.locator('.absolute.inset-0 .cursor-pointer').first().click(); await sleep(400); });
await same('exchange: L goes out, S comes back, card', async f => { await X.tile(f, 'T-shirt'); await X.w(f, /^L/); await X.tile(f, 'T-shirt'); await X.w(f, /^S/); await X.keys(f, ['+/-']); }, 'Card');
await same('goods back only: 2 mugs at 10% off, cash', async f => { await X.tile(f, 'Mug'); await X.keys(f, ['2', '% Disc', '1', '0', '+/-']); }, 'Cash');
await same('Eat in with 10% service, 3 tea, a gift set, cash', async f => { await X.preset(f, 'TEST UAT POS Eat in (+10%)'); await X.tile(f, 'Tea'); await X.keys(f, ['3']); await X.tile(f, 'Postcard'); }, 'Cash');
log(errsNow());
