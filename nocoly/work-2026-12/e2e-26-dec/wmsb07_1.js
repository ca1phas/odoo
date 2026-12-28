await T.step(1, async c => {
  S.names = S.names || {gasket: T.name('gasket'), scanner: T.name('scanner'), paint: T.name('paint'), sn: T.name('SN-1')}; const N = S.names; await product(c, 'gasket', {'Cost': 2});
  for (const [key, k, q] of [['qA', 'shelfA', 50], ['qB', 'shelfB', 40], ['qC', 'bin1', 30]]) { const id = await stockLine(c, key, {'Product': N.gasket, 'Location': shelf(k)}); if (!(await qty(id))) { await typed(c, id, q); await applied(c, id, q); } }
  await inAll(c, 'gasket', 120, 240); await stockIs(c, N.gasket, {[shelf('shelfA')]: [50, 0, 50], [shelf('shelfB')]: [40, 0, 40], [shelf('bin1')]: [30, 0, 30]});
  await ems.list(LINE, 'Moves History'); const h = (await search(N.gasket)).filter(x => x.Product === N.gasket); c.eq('lines in Moves History', h.map(x => `${/adjustment/i.test(x.From) ? 'Inventory adjustment' : x.From} ${num(x.Quantity)}`).sort().join(', '), 'Inventory adjustment 30, Inventory adjustment 40, Inventory adjustment 50');
}, {limit: 540});
await T.step(2, async c => {
  const N = S.names, id = T.need('qA'), t = since(); const r = await ems.create(SQ, {'Product': N.gasket, 'Location': shelf('shelfA')}, 'Stock'); c.saw(`second line: ok ${r.ok}, ${(r.messages || []).join(' ')} ${(r.errors || []).join(' ')}`); const old = await bal(id);
  const says = await said(JOIN, t, '', new RegExp(old)); c.has('the message names the line to use', says, old);
  const mine = await poll(async () => (await api.find(SQ, N.gasket, ['Product', 'Location', 'On Hand'], {pageSize: 60})).filter(x => x.Product === N.gasket && x.Location === shelf('shelfA')), v => v && v.length === 1, 60); c.eq('lines of Shelf A', (mine || []).map(x => x._rowid).join(), id);
  await ems.open(SQ, id); const p = await ems.press('Count', {fill: {'Counted': -3}}); c.refused('count of -3', p, /below zero|negative|less than|cannot be|minimum|greater/i); await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(800); await c.rec(SQ, id, {'On Hand': 50, 'Counted': ''});
  await ems.reload(); for (const f of ['Location', 'Product']) { const s = await ems.state(f); c.ok(`${f} is closed`, s.shown && s.readonly, JSON.stringify(s)); }
}, {limit: 300});
await T.step(3, async c => {
  const N = S.names, ids = [T.need('qA'), T.need('qB'), T.need('qC')]; await seen('On Hand', N.gasket); c.eq('rows ticked', await tick(ids), 3); const w = await above('Request a Count'); c.has('the window', w, 'Scheduled Count Date');
  await ems.fill({'Scheduled Count Date': today}); await person('User'); const r = await ems.submit(); c.saw(`answer: ${JSON.stringify(r).slice(0, 200)}`); for (const id of ids) await c.until(SQ, id, {'Scheduled Count Date': today, 'User': /Boon Hong/}, 90);
  const v = await seen('Counts Due', N.gasket); c.eq('places in Counts Due', v.map(x => x.Location).sort().join(', '), [shelf('bin1'), shelf('shelfA'), shelf('shelfB')].sort().join(', '));
}, {limit: 300});
await T.step(4, async c => {
  const N = S.names, id = T.need('qA');
  if ((await qty(id)) === 50) {
    await typed(c, id, 48); await c.until(SQ, id, {'Difference': -2, 'On Hand': 50}, 60); await sleep(3000); await ems.open(SQ, id); await press(c, 'Clear'); await c.until(SQ, id, {'Counted': '', 'On Hand': 50}, 60);
    await sleep(3000); await typed(c, id, 48); await applied(c, id, 48);
  }
  await c.until(SQ, id, {'On Hand': 48, 'Last Count Date': today, 'User': ''}, 60); const m = await poll(() => moves(N.gasket, x => num(x.Quantity) === 2), undefined, 60); c.eq('moves of 2', (m || []).length, 1); if (m && m[0]) await c.until(MOVE, m[0]._rowid, {'Status': 'Done', 'Value': -4, 'Source Location': shelf('shelfA'), 'Destination Location': /adjustment/i}, 60);
  const v = await seen('Counts Due', N.gasket); c.eq('places still in Counts Due', v.map(x => x.Location).sort().join(', '), [shelf('bin1'), shelf('shelfB')].sort().join(', '));
}, {limit: 360});
