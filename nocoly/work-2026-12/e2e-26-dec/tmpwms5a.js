await T.step(1, async c => {
  const B = T.from('E2E-WMS-01').names; if (!S.names) S.names = {brace: T.name('brace'), pin: T.name('pin')}; const N = S.names; await product(c, 'brace', {'Cost': 8}); await product(c, 'pin', {'Cost': 2.5});
  if (!S.receipt) S.receipt = await transfer(c, 'Receipts', B.supplier, [[N.brace, 80], [N.pin, 30]], {'Source Document': T.name('delivery note 05')}); await ems.open('Transfers', T.need('receipt'));
  if ((await status(S.receipt)) === 'Draft') { await press(c, 'Mark as To Do'); await c.until('Transfers', S.receipt, {'Status': 'Ready'}, 90); await ems.reload(); }
  if ((await status(S.receipt)) !== 'Done') {
    if ((await reserved(S.receipt, N.brace)).length < 2) { await editLine(c, DET, LINE, N.brace, {'Quantity': 40, 'To': shelf('shelfA')}); await newLine(DET, LINE, async () => { await ems.fill({'Product': N.brace, 'Quantity': 40, 'To': shelf('shelfB')}); const r = await ems.submit(); c.saved('second line', r); return r; }); }
    await c.until('Stock Moves', (await opOf(S.receipt, N.brace))._rowid, {'Quantity': 80, 'Demand': 80}, 60); c.eq('operations', (await api.related('Transfers', S.receipt, 'Operations', ['Product'])).length, 2);
    await ems.reload(); await press(c, 'Validate');
  }
  await c.until('Transfers', S.receipt, {'Status': 'Done', 'Backorders': x => zero(x)}, 90); await stockIs(c, N.brace, {[shelf('shelfA')]: [40, 0, 40], [shelf('shelfB')]: [40, 0, 40]}); await stockIs(c, N.pin, {[st()]: [30, 0, 30]});
  await c.until('Product Variants', S.braceV, {'On Hand': 80}, 60); await c.until('Product Variants', S.pinV, {'On Hand': 30}, 60);
}, {limit: 300});
await T.step(2, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if (!S.D) S.D = await transfer(c, 'Delivery Orders', B.customer, [[N.brace, 20]], {'Source Document': T.name('delivery D')}); await ems.open('Transfers', T.need('D'));
  if ((await status(S.D)) === 'Draft') { await press(c, 'Mark as To Do'); await c.until('Transfers', S.D, {'Status': 'Ready'}, 90); await reservedIs(c, S.D, N.brace, 20); await ems.reload(); }
  await editLine(c, 'Operations', 'Stock Moves', N.brace, {'Demand': 35}); await reservedIs(c, S.D, N.brace, 35); await freeIs(c, N.brace, 45); await c.until('Transfers', S.D, {'Status': 'Ready'}, 30);
}, {limit: 260});
await T.step(3, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D')); await editLine(c, 'Operations', 'Stock Moves', N.brace, {'Demand': 8}); await reservedIs(c, S.D, N.brace, 8); await freeIs(c, N.brace, 72); await c.until('Stock Moves', (await opOf(S.D, N.brace))._rowid, {'Demand': 8, 'Quantity': 8, 'Status': 'Ready'}, 60);
}, {limit: 200});
await T.step(4, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D')); await openLine('Operations', 'Stock Moves', N.brace);
  for (const f of ['Product', 'Unit']) { const s = await ems.state(f, {ws: 'Stock Moves'}); c.ok(`${f} is closed`, s.shown && s.readonly, JSON.stringify(s)); } const d = await ems.state('Demand', {ws: 'Stock Moves'}); c.ok('Demand is open', d.shown && !d.readonly, JSON.stringify(d));
  c.eq('Demand', await ems.value('Demand', {ws: 'Stock Moves'}), 8); c.eq('Unit', await ems.value('Unit', {ws: 'Stock Moves'}), 'Units'); await shutLine(); await c.rec('Stock Moves', (await opOf(S.D, N.brace))._rowid, {'Product': N.brace, 'Demand': 8, 'Unit': 'Units'});
}, {limit: 120});
