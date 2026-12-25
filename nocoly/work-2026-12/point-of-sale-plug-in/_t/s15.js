await same('Return Mode: a mug tapped before, a tea after, 2 typed', async f => { await X.tile(f, 'Mug'); await X.preset(f, 'TEST UAT POS Returns'); await X.tile(f, 'Tea'); await X.keys(f, ['2']); }, 'Cash');
await X.preset(vf(), 'No preset').catch(() => {}); await X.preset(T2(), 'No preset').catch(() => {});
await same('gift set with choices, set price', async f => { await X.tile(f, 'Gift set'); await sleep(500); const w = f.locator('.absolute.inset-0'); const add = w.locator('button').filter({ hasText: /Add to order/ }); for (let i = 0; i < 6 && !(await add.count() && await add.isEnabled()); i++) { const need = await w.innerText(); await w.locator('.grid button.flex-1').nth(i).click().catch(() => {}); await sleep(250); } await add.click(); }, 'Card');
log(errsNow());
