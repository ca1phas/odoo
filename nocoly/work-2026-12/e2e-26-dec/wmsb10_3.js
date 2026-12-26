await T.step(9, async c => {
  const N = S.names, a = shelf('shelfA'), id = await receive(c, 'in7b', [[N.plate, 5]]);
  if ((await status(id)) !== 'Done') {
    await goes(c, id, N.plate, {[a]: 5}); await sleep(3000); c.saved('Destination Location Row', await ems.edit(TR, id, {'Destination Location': row()})); await goes(c, id, N.plate, {[row()]: 5}, 120); await c.until(MOVE, (await opOf(id, N.plate))._rowid, {'Destination Location': row()}, 60);
    await sleep(3000); c.saved('Destination Location MA/Stock', await ems.edit(TR, id, {'Destination Location': st()})); await c.until(MOVE, (await opOf(id, N.plate))._rowid, {'Destination Location': st()}, 90); await sleep(15000); await goes(c, id, N.plate, {[row()]: 5}, 10);
    c.saw('the flow expected the line to go to Shelf A again. A line that lies inside the new place stays where it is, as in Odoo (stock_move.py, _set_location_dest_id: a line whose place is below the new one is left alone); workflow 6b2d9739e4b29d3f7d89d8d7 says so in its code. The user sets To by hand');
    await ems.open(TR, id); await editLine(c, DET, LINE, N.plate, {'To': a}); await goes(c, id, N.plate, {[a]: 5}); await ems.reload(); await done(c, id);
  }
  await lineIs(c, N.plate, a, S.in8 ? (await lineAt(N.plate, a)).hand : 15);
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
  // the card itself is not seen in this browser: the run history has the steps that ran
  const ran = async from => { let x = ''; for (const t0 = Date.now(); ; await sleep(3000)) { x = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', CARD, '--since', from, '--title', N.push, '--steps']).toString().split('\n').filter(l => l.slice(0, 19) >= from && /\| done \|/.test(l)).join(' // '); if (x || Date.now() - t0 > 90000) return x.slice(-400); } };      // the history is read by the minute: only runs since the press count
  let t = since(); if (!S.push) { await fresh(SR, SR); await ems.fill({'Rule Name': N.push, 'Action': 'Push To', 'Route': N.route, 'Operation Type': `${B.main}: Internal Transfers`}); await poll(() => ems.value('Source Location'), v => !!v, 20); await ems.fill({'Automatic Move': 'Manual Operation', 'Source Location': st(), 'Destination Location': cold(), 'Push Applicability': 'big ones only'}); const r = await ems.submit(); c.saved('push rule', r); S.push = r.rowId; }
  else if (!S.cardA) c.saved('first text', await ems.edit(SR, S.push, {'Push Applicability': 'big ones only'}));
  if (!S.cardA) { c.has('a card says why the first text cannot be read', await ran(t), 'Say why the text cannot be read'); S.cardA = true; }
  if (!S.cardB) { await sleep(9000); t = since(); c.saved('second text', await ems.edit(SR, T.need('push'), {'Push Applicability': "[('Quantity', '>=', 10)]"})); const x = await ran(t); c.ok('no card about the second text', /Can it be read/.test(x) && !/Say why/.test(x), x); S.cardB = true; }
  if (!S.in12) await c.until(SR, S.push, {'Action': 'Push To', 'Source Location': st(), 'Destination Location': cold(), 'Push Applicability': "[('Quantity', '>=', 10)]", 'Route': N.route}, 30);
}, {limit: 420});
await T.step(12, async c => {
  const N = S.names; await product(c, 'vaccine', {'Cost': 5, 'Routes': N.route}); const id = await receive(c, 'in10', [[N.vaccine, 4]]); await done(c, id); await lineIs(c, N.vaccine, st(), 4); if (!S.in11) { await sleep(20000); c.eq('what follows the 4', (await api.related(TR, id, 'Next Transfers', ['Reference'])).length, 0); }
  const two = await receive(c, 'in11', [[N.vaccine, 12]], {'Priority': 'Urgent'}); await done(c, two); S.go11 = S.go11 || await born(TR, two, 'Next Transfers'); await c.until(TR, T.need('go11'), {'Status': /Ready|Done/, 'Priority': 'Urgent', 'Operation Type': `${B.main}: Internal Transfers`, 'Source Location': st(), 'Destination Location': cold()}, 120); await c.lines(TR, S.go11, OPS, [{'Product': N.vaccine, 'Demand': 12}], {secs: 60}); await done(c, S.go11); if (!S.in12) { await lineIs(c, N.vaccine, cold(), 12); await lineIs(c, N.vaccine, st(), 4); }
}, {limit: 540});
