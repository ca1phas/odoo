const f = vf(); await X.b(f, /^\s*Clear\s*$/).catch(() => {});
await X.preset(f, 'TEST UAT POS Pick-up'); await sleep(2500); let w = await X.win(f); log('window: ' + w.slice(0, 420));
await pic('times'); await f.locator('.absolute.inset-0 button').filter({ hasText: /^✕$/ }).click(); await sleep(300);
await X.tile(f, 'Tea'); log('no time chosen, Payment: ' + (await payNow('Card')).slice(0, 200)); await sleep(1500);
const slots = await f.locator('.absolute.inset-0 button.font-mono').allInnerTexts(); log('slots today: ' + slots.slice(0, 6).join(', ') + ' … ' + slots.slice(-2).join(', '));
globalThis.SLOT = slots[3]; await f.locator('.absolute.inset-0 button.font-mono').nth(3).click(); await sleep(400);
log('clock: ' + (await f.locator('button[title="Preset Time"]').innerText()));
log(await payNow('Card')); await newOrder(); const s = await saved(['Preset', 'Preset Time']); log(s.text); log('chosen ' + SLOT); log(errsNow());
