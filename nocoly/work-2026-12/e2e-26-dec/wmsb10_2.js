await T.step(5, async c => {
  const N = S.names, id = await receive(c, 'in1', [[N.dowel, 24], [N.plate, 10]]); if ((await status(id)) !== 'Done') { await goes(c, id, N.dowel, {[r_('r1')]: 24}); await goes(c, id, N.plate, {[shelf('shelfA')]: 10}); await done(c, id); await lineIs(c, N.dowel, r_('r1'), 24); await lineIs(c, N.plate, shelf('shelfA'), 10); } c.eq('status', await status(id), 'Done');
}, {limit: 420});
await T.step(6, async c => {
  const N = S.names, id = await receive(c, 'in2', [[N.dowel, 12]]); if ((await status(id)) !== 'Done') { await goes(c, id, N.dowel, {[r_('r2')]: 12}); await done(c, id); } await lineIs(c, N.dowel, r_('r1'), 24); await lineIs(c, N.dowel, r_('r2'), 12);
}, {limit: 300});
await T.step(7, async c => {
  const N = S.names, id = await receive(c, 'in3', [[N.brick, 3]]); if ((await status(id)) !== 'Done') { await goes(c, id, N.brick, {[r_('r3')]: 3}); await done(c, id); } await lineIs(c, N.brick, r_('r3'), 3); await sleep(4000);
  const two = await receive(c, 'in4', [[N.brick, 1]]); if ((await status(two)) !== 'Done') { await goes(c, two, N.brick, {[r_('r1')]: 1}); await done(c, two); } await lineIs(c, N.brick, r_('r1'), 1);
}, {limit: 420});
await T.step(8, async c => {
  const N = S.names, id = await receive(c, 'in5', [[N.rope, 5]]); if ((await status(id)) !== 'Done') { await reservedIs(c, id, N.rope, 5); c.saw(`first proposal: ${(await reserved(id, N.rope)).map(x => short(x.To)).join()}`); await ems.open(TR, id); await editLine(c, DET, LINE, N.rope, {'To': r_('r2')}); await ems.reload(); await done(c, id); } if (!S.in6) await lineIs(c, N.rope, r_('r2'), 5); await sleep(4000);
  const two = await receive(c, 'in6', [[N.rope, 5]]); if ((await status(two)) !== 'Done') { await goes(c, two, N.rope, {[r_('r2')]: 5}); await done(c, two); } await lineIs(c, N.rope, r_('r2'), 10);
}, {limit: 420});
