await T.step(9, async c => {
  const N = S.names, id = await receive(c, 'in7', [[N.plate, 5]]);
  if ((await status(id)) !== 'Done') {
    await goes(c, id, N.plate, {[shelf('shelfA')]: 5}); await sleep(3000); c.saved('Destination Location Row', await ems.edit(TR, id, {'Destination Location': row()})); await goes(c, id, N.plate, {[row()]: 5}, 120); await c.until(MOVE, (await opOf(id, N.plate))._rowid, {'Destination Location': row()}, 60);
    await sleep(3000); c.saved('Destination Location MA/Stock', await ems.edit(TR, id, {'Destination Location': st()})); await goes(c, id, N.plate, {[shelf('shelfA')]: 5}, 120); await done(c, id);
  }
  await lineIs(c, N.plate, shelf('shelfA'), S.in8 ? (await lineAt(N.plate, shelf('shelfA'))).hand : 15);
}, {limit: 420});
await T.step(10, async c => {
  const N = S.names, rule = T.need('put_plate'); if (!S.in8) { await ems.open(PW, rule); await press(c, 'Archive'); c.eq('in Archived', await poll(async () => { await ems.list(PW, 'Archived'); return ((await search(N.plate)) || []).filter(x => x.Product === N.plate).length; }, v => v === 1, 60), 1); await sleep(3000); }
  const id = await receive(c, 'in8', [[N.plate, 1]]); if ((await status(id)) !== 'Done') { await goes(c, id, N.plate, {[st()]: 1}); await done(c, id); } await lineIs(c, N.plate, st(), 1);
  if (!S.in9) { await ems.open(PW, rule, 'Archived'); await press(c, 'Unarchive'); await poll(async () => { await ems.list(PW, PW); return ((await search(N.plate)) || []).filter(x => x.Product === N.plate).length; }, v => v === 1, 60); await sleep(3000); }
  const two = await receive(c, 'in9', [[N.plate, 1]]); if ((await status(two)) !== 'Done') { await goes(c, two, N.plate, {[shelf('shelfA')]: 1}); await done(c, two); } await lineIs(c, N.plate, shelf('shelfA'), 16);
}, {limit: 480});
await T.step(11, async c => {
  const N = S.names, CARD = '6b2eef57e4b29d3f7d0b3fb5'; if (!S.cold) { const r = await ems.create(LOC, {'Location Name': N.cold, 'Parent Location': B.MA, 'Location Type': 'Internal'}, LOC); c.saved('Cold room', r); S.cold = r.rowId; } await c.until(LOC, T.need('cold'), {'Full Location Path': cold()}, 60);
  if (!S.route) { const r = await ems.create('Routes', {'Route': N.route, 'Products': 'on'}, 'Routes'); c.saved('route', r); S.route = r.rowId; }
  if (!S.push) { const t = since(); await fresh(SR, SR); await ems.fill({'Rule Name': N.push, 'Action': 'Push To', 'Route': N.route, 'Operation Type': `${B.main}: Internal Transfers`}); await poll(() => ems.value('Source Location'), v => !!v, 20); await ems.fill({'Automatic Move': 'Manual Operation', 'Source Location': st(), 'Destination Location': cold(), 'Push Applicability': 'big ones only'}); const need = await ems.state('Supply Method'); if (need.shown && need.required && !(await ems.value('Supply Method'))) await ems.fill({'Supply Method': 'Take From Stock'}); const r = await ems.submit(); c.saved('push rule', r); S.push = r.rowId; c.eq('the card about the first text', await said(CARD, t, N.push, /read|not used/i), /read|not used/i); }
  if (!S.push2) { await sleep(3000); const t = since(); c.saved('second text', await ems.edit(SR, T.need('push'), {'Push Applicability': "[('Quantity', '>=', 10)]"})); await sleep(15000); const says = await said(CARD, t, N.push, /cannot|not used/i, 25); c.ok('no message about the second text', !/cannot|not used/i.test(says), says); S.push2 = true; }
  await c.until(SR, S.push, {'Action': 'Push To', 'Source Location': st(), 'Destination Location': cold(), 'Push Applicability': "[('Quantity', '>=', 10)]", 'Route': N.route}, 30);
}, {limit: 420});
await T.step(12, async c => {
  const N = S.names; await product(c, 'vaccine', {'Cost': 5, 'Routes': N.route}); const id = await receive(c, 'in10', [[N.vaccine, 4]]); await done(c, id); await lineIs(c, N.vaccine, st(), 4); if (!S.in11) { await sleep(20000); c.eq('what follows the 4', (await api.related(TR, id, 'Next Transfers', ['Reference'])).length, 0); }
  const two = await receive(c, 'in11', [[N.vaccine, 12]], {'Priority': 'Urgent'}); await done(c, two); S.go11 = S.go11 || await born(TR, two, 'Next Transfers'); await c.until(TR, T.need('go11'), {'Status': /Ready|Done/, 'Priority': 'Urgent', 'Operation Type': `${B.main}: Internal Transfers`, 'Source Location': st(), 'Destination Location': cold()}, 120); await c.lines(TR, S.go11, OPS, [{'Product': N.vaccine, 'Demand': 12}], {secs: 60}); await done(c, S.go11); if (!S.in12) { await lineIs(c, N.vaccine, cold(), 12); await lineIs(c, N.vaccine, st(), 4); }
}, {limit: 540});
