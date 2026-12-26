await T.step(5, async c => {
  const N = S.names, a = shelf('shelfA'), b = shelf('shelfB'); if (!S.D) S.D = await transfer(c, 'Delivery Orders', B.customer, [[N.block, 60]], {'Source Document': T.name('delivery 09')}); const id = T.need('D');
  if ((await status(id)) !== 'Cancelled') {
    await toDo(c, id); const x = await lineAt(N.block, a);
    if (x && x.hand === 70) { await linesAre(c, id, N.block, {[a]: 60}); await relocate(c, x.id, b); } await lineIs(c, N.block, a, 0, 0); await lineIs(c, N.block, b, 100, null);
    let q = await poll(async () => (await reserved(id, N.block)).reduce((s, l) => s + num(l.Quantity), 0), v => v === 60, 25); c.saw(`reserved on the delivery after the move: ${q}`); if (q !== 60) { await ems.open(TR, id); await press(c, 'Check Availability'); }
    await linesAre(c, id, N.block, {[b]: 60}, 90); await lineIs(c, N.block, b, 100, 60); await lineIs(c, N.block, a, 0, 0); await c.until(TR, id, {'Status': 'Ready'}, 60); await cancel(c, id);
  }
  await lineIs(c, N.block, b, 100, 0); await inAll(c, 'block', 100, 800);
}, {limit: 480});
await T.step(6, async c => {
  const N = S.names, a = shelf('shelfA'); if (!S.bulk) { const r = await ems.create('Locations', {'Location Name': N.bulk, 'Parent Location': st(), 'Location Type': 'Internal'}, 'Locations'); c.saved('Bulk', r); S.bulk = r.rowId; } const bulk = `${st()}/${N.bulk}`; await c.until('Locations', T.need('bulk'), {'Full Location Path': bulk}, 60);
  await product(c, 'screw', {'Cost': 0.5}); for (const [k, place, q] of [['qSB', bulk, 200], ['qSA', a, 5]]) { const id = await stockLine(c, k, {'Product': N.screw, 'Location': place}); if (!S[k + 'done']) { await typed(c, id, q); await applied(c, id, q); S[k + 'done'] = true; } }
  if (!S.route) { const r = await ems.create('Routes', {'Route': N.route, 'Products': 'on'}, 'Routes'); c.saved('route', r); S.route = r.rowId; }
  if (!S.srule) {
    await fresh('Stock Rules', 'Stock Rules'); await ems.fill({'Rule Name': N.refill, 'Action': 'Pull From', 'Route': N.route, 'Operation Type': `${B.main}: Internal Transfers`}); let p = []; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !(p[0] && p[1]); await sleep(700)) p = [await ems.value('Source Location'), await ems.value('Destination Location')]; c.eq('places filled in by the operation type', p.join(', '), `${st()}, ${st()}`);
    await ems.fill({'Supply Method': 'Take From Stock', 'Source Location': ''}); if (await ems.visible('Automatic Move')) await ems.fill({'Automatic Move': 'Manual Operation'}); else c.saw('Automatic Move is not on the form of a Pull From rule, as in Odoo (it counts for push rules only)'); c.refused('a rule without a source', await ems.submit(), /Source Location/); await ems.fill({'Source Location': bulk, 'Destination Location': a}); const r = await ems.submit(); c.saved('rule', r); S.srule = r.rowId;
  }
  await c.until('Stock Rules', T.need('srule'), {'Rule Name': N.refill, 'Source Location': bulk, 'Destination Location': a, 'Route': N.route, 'Action': 'Pull From'}, 60); await c.lines('Routes', S.route, 'Rules', [{'Rule Name': N.refill}], {secs: 60});
}, {limit: 540});
await T.step(7, async c => {
  const N = S.names, a = shelf('shelfA'), bulk = `${st()}/${N.bulk}`; if (!S.ruleS) { const r = await newRule(c, {'Product': N.screw, 'Warehouse': B.main, 'Location': a, 'Min': 20, 'Max': 50, 'Trigger': 'Manual', 'Route': N.route}); c.saved('reordering rule', r); S.ruleS = r.rowId; }
  if (!S.T1) { await c.until(RR, T.need('ruleS'), {'On Hand': 5, 'To Order': 45, 'Location': a, 'Route': N.route}, 120); await sleep(3000); await ems.open(RR, S.ruleS); await press(c, 'Order'); const no = await poll(async () => (await api.get(RR, S.ruleS, ['Last Supply Transfer']))['Last Supply Transfer'], undefined, 120), x = no && (await api.find(TR, no, ['Reference'])).find(y => y.Reference === no); S.T1 = x && x._rowid; }
  await c.until(TR, T.need('T1'), {'Status': /Ready|Done/, 'Source Location': bulk, 'Destination Location': a, 'Operation Type': `${B.main}: Internal Transfers`}, 90); await c.lines(TR, S.T1, OPS, [{'Product': N.screw, 'Demand': 45}], {secs: 60}); await done(c, S.T1);
  await lineIs(c, N.screw, a, 50); await lineIs(c, N.screw, bulk, 155); await inAll(c, 'screw', 205);
}, {limit: 420});
