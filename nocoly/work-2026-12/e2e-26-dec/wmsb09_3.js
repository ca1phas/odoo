const TRANSIT = 'Inter-warehouse transit';
await T.step(8, async c => {
  const N = S.names, w = T.from('E2E-WMS-01'), route = (await api.get('Routes', w.supplyRoute, ['Route'])).Route; c.has('the route of the branch', route, `Supply Product from ${B.main}`);
  if (!S.ruleB) { const r = await newRule(c, {'Product': N.block, 'Warehouse': B.branch, 'Location': brs, 'Min': 30, 'Max': 45, 'Trigger': 'Manual', 'Route': route}); c.saved('rule of the branch', r); S.ruleB = r.rowId; }
  if (!S.X1) { await c.until(RR, T.need('ruleB'), {'Location': brs, 'To Order': 45, 'On Hand': zero}, 120); await sleep(3000); await ems.open(RR, S.ruleB); await press(c, 'Order'); const no = await poll(async () => (await api.get(RR, S.ruleB, ['Last Supply Transfer']))['Last Supply Transfer'], undefined, 120), x = no && (await api.find(TR, no, ['Reference'])).find(y => y.Reference === no); S.X1 = x && x._rowid; }
  await c.until(TR, T.need('X1'), {'Status': /Ready|Done/, 'Source Location': st(), 'Destination Location': new RegExp(TRANSIT + '$'), 'Contact': B.branchAddress, 'Operation Type': new RegExp(`^${B.main}: `)}, 90); await c.lines(TR, S.X1, OPS, [{'Product': N.block, 'Demand': 45}], {secs: 60});
  if ((await status(S.X1)) !== 'Done') { await c.until(RR, S.ruleB, {'Forecast': 45, 'To Order': zero}, 120); await ems.open(RR, S.ruleB); const b = await names(); c.ok('no Order any more', !b.includes('Order'), b.join(', ')); c.eq('transfers of the main warehouse for the block', (await api.find(MOVE, N.block, ['Product', 'Status', 'Destination Location'], {pageSize: 60})).filter(x => x.Product === N.block && String(x['Destination Location']).endsWith(TRANSIT)).length, 1); }
}, {limit: 480});
await T.step(9, async c => {
  const N = S.names; await done(c, T.need('X1')); await lineIs(c, N.block, shelf('shelfB'), 55); if (!S.R1done) { await lineIs(c, N.block, TRANSIT, 45, null); await inAll(c, 'block', 55, 800); }
  S.R1 = S.R1 || await born(TR, S.X1, 'Next Transfers'); await c.until(TR, T.need('R1'), {'Status': /Ready|Done/, 'Operation Type': `${B.branch}: Receipts`, 'Source Location': new RegExp(TRANSIT + '$'), 'Destination Location': bri}, 90); await c.lines(TR, S.R1, OPS, [{'Product': N.block, 'Demand': 45}], {secs: 60});
}, {limit: 360});
await T.step(10, async c => {
  const N = S.names, r = T.need('R1'); if (!S.R1done) { await done(c, r); await lineIs(c, N.block, bri, 45, null); S.R1done = true; } S.P1 = S.P1 || await born(TR, r, 'Next Transfers'); await c.until(TR, T.need('P1'), {'Status': /Ready|Done/, 'Operation Type': `${B.branch}: Storage`, 'Source Location': bri, 'Destination Location': brs}, 90);
  if ((await status(S.P1)) !== 'Done') await reservedIs(c, S.P1, N.block, 45); await done(c, S.P1); if (!S.X2) { await lineIs(c, N.block, brs, 45); await lineIs(c, N.block, bri, 0); await inAll(c, 'block', 100, 800); }
  await ems.open(TR, S.X1); await ems.tab('Traceability'); const rows = await poll(() => ems.rows('Next Transfers'), v => v && v.length, 30); c.has('Next Transfers of the first transfer', JSON.stringify(rows || []), await ref(r));
}, {limit: 480});
