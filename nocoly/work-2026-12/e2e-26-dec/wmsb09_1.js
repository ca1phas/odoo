await T.step(1, async c => {
  S.names = S.names || {block: T.name('block'), clip: T.name('clip'), screw: T.name('screw'), bulk: T.name('Bulk'), route: T.name('Refill shelf A'), refill: T.name('Bulk to shelf A'), tidy: T.name('tidy up')}; const N = S.names; await product(c, 'block', {'Cost': 8}); await product(c, 'clip', {'Cost': 2.5});
  for (const [k, key, place, q] of [['qBA', 'block', 'shelfA', 100], ['qC1', 'clip', 'bin1', 12]]) { const id = await stockLine(c, k, {'Product': N[key], 'Location': shelf(place)}); if (!S[k + 'done']) { await typed(c, id, q); await applied(c, id, q); S[k + 'done'] = true; } }
  if (!S.I1) S.I1 = await internal(c, [[N.block, 30]]); await toDo(c, T.need('I1'));
  if ((await status(S.I1)) !== 'Done') { await reservedIs(c, S.I1, N.block, 30); await ems.open(TR, S.I1); await editLine(c, DET, LINE, N.block, {'From': shelf('shelfA'), 'To': shelf('shelfB')}); await ems.reload(); await done(c, S.I1); }
  await lineIs(c, N.block, shelf('shelfA'), 70); await lineIs(c, N.block, shelf('shelfB'), 30); await inAll(c, 'block', 100, 800); const m = (await opOf(S.I1, N.block))._rowid; await c.rec(MOVE, m, {'Status': 'Done', 'Quantity': 30, 'Value': zero});
}, {limit: 540});
await T.step(2, async c => {
  const N = S.names; if (!S.I2) S.I2 = await internal(c, [[N.block, 5]], {'Source Location': shelf('shelfA'), 'Destination Location': shelf('shelfA')}); const id = T.need('I2');
  if ((await status(id)) !== 'Cancelled') { await toDo(c, id); await c.rec(TR, id, {'Source Location': shelf('shelfA'), 'Destination Location': shelf('shelfA')}); await sleep(3000); await ems.open(TR, id); await press(c, 'Validate'); const e = await poll(() => errOf(id), v => !!v && v !== 'OK', 60); c.eq('Validate is refused with a reason', e, /same|stay|differ/i); c.eq('status', await status(id), 'Ready'); await lineIs(c, N.block, shelf('shelfA'), 70, 5); await cancel(c, id); }
  await lineIs(c, N.block, shelf('shelfA'), 70, 0);
}, {limit: 360});
await T.step(3, async c => {
  const N = S.names, b = await lineAt(N.block, shelf('shelfB')); if (b && b.hand === 30) await relocate(c, b.id, shelf('bin1'), N.tidy); await lineIs(c, N.block, shelf('shelfB'), 0); await lineIs(c, N.block, shelf('bin1'), 30);
  await ems.list(LINE, 'Moves History'); const h = (await search(N.block)).filter(x => x.Product === N.block && x.From === shelf('shelfB') && x.To === shelf('bin1')); c.eq('lines from Shelf B to Bin 1', h.map(x => `${num(x.Quantity)} ${x.Status} ${short(x.Reason)}`).join(', '), '30 Done tidy up'); await inAll(c, 'block', 100, 800);
}, {limit: 300});
await T.step(4, async c => {
  const N = S.names, b = await lineAt(N.block, shelf('bin1')), k = await lineAt(N.clip, shelf('bin1'));
  if (b && b.hand === 30) { await ems.list(SQ, 'On Hand'); await search(B.bin1); c.eq('rows ticked', await tick([b.id, k.id]), 2); await above('Relocate'); await ems.fill({'Relocate To': shelf('shelfB')}); const r = await ems.submit(); c.saw(`answer: ${JSON.stringify(r).slice(0, 160)}`); }
  await lineIs(c, N.block, shelf('shelfB'), 30); await lineIs(c, N.clip, shelf('shelfB'), 12); await lineIs(c, N.block, shelf('bin1'), 0); await lineIs(c, N.clip, shelf('bin1'), 0); await inAll(c, 'clip', 12, 30);
}, {limit: 300});
