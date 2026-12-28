const RR = 'Reordering Rules';
await T.step(13, async c => {
  const N = S.names; if (!S.in12) { c.saved('Automatic No Step Added', await ems.edit(SR, T.need('push'), {'Push Applicability': '', 'Automatic Move': 'Automatic No Step Added'})); await sleep(4000); }
  const id = await receive(c, 'in12', [[N.vaccine, 5]]); await done(c, id); if (!S.in13) { await lineIs(c, N.vaccine, cold(), 17); await lineIs(c, N.vaccine, st(), 4); await sleep(15000); c.eq('what follows the 5', (await api.related(TR, id, 'Next Transfers', ['Reference'])).length, 0); c.saved('Pull & Push, Manual Operation', await ems.edit(SR, S.push, {'Action': 'Pull & Push', 'Automatic Move': 'Manual Operation'})); await sleep(4000); }
  const two = await receive(c, 'in13', [[N.vaccine, 6]]); await done(c, two); S.go13 = S.go13 || await born(TR, two, 'Next Transfers'); await c.until(TR, T.need('go13'), {'Status': /Ready|Done/, 'Destination Location': cold()}, 120); await c.lines(TR, S.go13, OPS, [{'Product': N.vaccine, 'Demand': 6}], {secs: 60}); await done(c, S.go13); await lineIs(c, N.vaccine, cold(), 23); if (!S.in14) await lineIs(c, N.vaccine, st(), 4);
}, {limit: 600});
await T.step(14, async c => {
  const N = S.names; if (!S.vend) { await ems.open('Products', T.need('vaccine')); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': B.supplier, 'Unit Price': 5}); c.saved('vendor', r); S.vend = r.rowId || true; }
  if (!S.ruleV) { await fresh(RR, RR); await ems.fill({'Product': N.vaccine, 'Warehouse': B.main, 'Min': 50, 'Max': 60, 'Trigger': 'Manual'}); const r = await ems.submit(); c.saved('reordering rule', r); S.ruleV = r.rowId; }
  if (!S.ruleVoff) { await c.until(RR, T.need('ruleV'), {'Location': st(), 'Route': /^Buy/, 'On Hand': 4, 'To Order': 56}, 120); await sleep(3000); await ems.open(RR, S.ruleV); await press(c, 'Archive'); S.ruleVoff = true; } c.eq('rule in Archived', await poll(() => inView(RR, 'Archived', N.vaccine, 'Product'), v => v === 1, 60), 1);
}, {limit: 360});
await T.step(15, async c => {
  const N = S.names; for (const k of ['dowel', 'brick', 'plate', 'rope']) { if (await inView(PW, PW, N[k], 'Product')) { await ems.open(PW, T.need('put_' + k)); await press(c, 'Archive'); } c.eq(`${k}: rules in Archived`, await poll(() => inView(PW, 'Archived', N[k], 'Product'), v => v === 1, 60), 1); }
  if (await inView('Routes', 'Routes', N.route, 'Route')) { await ems.open('Routes', T.need('route')); await press(c, 'Archive'); } c.eq('route in Archived', await poll(() => inView('Routes', 'Archived', N.route, 'Route'), v => v === 1, 60), 1); c.eq('stock rule in Archived', await poll(() => inView(SR, 'Archived', N.push, 'Rule Name'), v => v === 1, 60), 1);
  await sleep(4000); const id = await receive(c, 'in14', [[N.vaccine, 1]]); await done(c, id); await lineIs(c, N.vaccine, st(), 5); await sleep(20000); c.eq('what follows the last one', (await api.related(TR, id, 'Next Transfers', ['Reference'])).length, 0);
}, {limit: 540});
