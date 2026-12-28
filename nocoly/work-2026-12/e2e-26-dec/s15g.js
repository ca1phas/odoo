S.plate = S.plate || T.code('plate', 8, '0123456789');
await T.step(9, async c => {
  const active = async () => (await api.find('Vehicles', '', ['License Plate', 'Active'], {pageSize: 1000})).filter(x => x.Active !== 'off').length;
  const F = async () => { const g = await view('Fleet'); await Deck.go('Fleet', 'Fleet').catch(() => {}); await g.locator('.dk-card:not(.ghost), .dk-row').first().waitFor({timeout: 30000}); await Deck.clear(); return g; };
  let f = await F();
  if (!S.car) { const model = (await api.find('Models', '', ['Model Name'], {pageSize: 5}).catch(() => []))[0]; const m = (await api.find('Vehicles', '', ['Model'], {pageSize: 20})).map(x => x.Model).filter(Boolean).pop(); c.saw('model ' + m); c.saved('vehicle', await newOn(f, 'Vehicles', {'Model': m, 'License Plate': S.plate}, null, null)); }
  const l = await api.find('Vehicles', '', ['License Plate', 'State', 'Name'], {where: {'License Plate': S.plate}}); c.eq('one vehicle', l.length, 1); S.car = l[0]._rowid;
  const onBoard = async () => { f = await F(); await Deck.search(S.plate); await sleep(2000); return f.evaluate(plate => [...document.querySelectorAll('.dk-col')].filter(col => col.innerText.includes(plate)).map(col => (col.querySelector('h3') || col).innerText.split('\n')[0]), S.plate); };
  const state = (await api.get('Vehicles', S.car, ['State'])).State; if ((await api.get('Vehicles', S.car, ['State'])) && !S.off) {
    f = await F(); const said = (await listCount(f)).n, n = num(((await f.locator('.dk').first().innerText()).match(/([\d,]+)\s+records/) || [])[1]); c.eq('vehicles on the page = active vehicles in the app', n || said, await active());
    const col = await onBoard(); c.ok('stands in the column of its State', col.length === 1 && (col[0] === (state || 'None') || (!state && /None|Undefined/.test(col[0]))), `column ${col.join()} / State "${state}"`);
    await ems.list('Vehicles', 'Vehicles'); await ems.listRows(S.plate); await sleep(2500); c.has('in Fleet > Vehicles', await ems.page.locator('body').innerText(), S.plate);
    f = await F(); await Deck.search(S.plate); await f.locator('.dk-card:not(.ghost), .dk-row').filter({hasText: S.plate}).first().click(); await f.locator('.dk-form').first().waitFor({timeout: 30000}); await Deck.quiet(); await f.locator('button', {hasText: /^\s*Edit\s*$/}).first().click(); await ems.page.locator('.hap-modal:visible .customFormItem, .mdModal:visible .customFormItem').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta('Vehicles'); await ems.fill({'Active': 'off'}, {ws: 'Vehicles'}); c.saved('unticked', await ems.save()); S.off = 1; }
  await c.until('Vehicles', S.car, {'Active': 'off'}, 60);
  c.eq('left the board', (await onBoard()).join(), '');
}, {limit: 235});
