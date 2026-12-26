await T.step(8, async c => {
  const N = S.names, ids = [T.need('qA'), T.need('qB'), T.need('qC')];
  if ((await qty(S.qC)) === 23) {
    await seen('On Hand', N.gasket); c.eq('rows ticked', await tick(ids), 3); c.has('it asks first', await above('Set to Quantity On Hand'), 'quantity on hand'); await agree(); await c.until(SQ, S.qA, {'Counted': 50}, 60); await c.until(SQ, S.qB, {'Counted': 37}, 60); await c.until(SQ, S.qC, {'Counted': 23}, 60);
    await sleep(3000); await seen('On Hand', N.gasket); c.eq('rows ticked again', await tick(ids), 3); await above('Apply All'); await sayYes(c);
    for (const [id, q] of [[S.qA, 50], [S.qB, 37], [S.qC, 23]]) await c.until(SQ, id, {'On Hand': q, 'Counted': '', 'Last Count Date': today}, 90); await inAll(c, 'gasket', 110, 220);
    await sleep(3000); await ems.open(SQ, S.qC); await press(c, 'Set to 0'); await c.until(SQ, S.qC, {'Counted': 0, 'Difference': -23}, 60); await applied(c, S.qC, 0);
  }
  const m = await poll(() => moves(N.gasket, x => num(x.Quantity) === 23), undefined, 60); c.eq('moves of 23', (m || []).length, 1); if (m && m[0]) await c.until(MOVE, m[0]._rowid, {'Status': 'Done', 'Value': -46, 'Source Location': shelf('bin1')}, 60); await inAll(c, 'gasket', 87, 174);
  const v = await seen('Physical Inventory', N.gasket); c.eq('places in Physical Inventory', v.map(x => x.Location).sort().join(', '), [shelf('shelfA'), shelf('shelfB')].sort().join(', '));
}, {limit: 480});
await T.step(9, async c => {
  const N = S.names, a = shelf('shelfA'), two = async () => { await ems.list(LINE, 'Inventory Adjustment History'); return (await search(N.gasket)).filter(x => x.Product === N.gasket && num(x.Quantity) === 2 && (x.From === a || x.To === a)); };
  if ((await qty(T.need('qA'))) === 50) {
    c.eq('lines of 2 before', (await two()).length, 2); const l = (await api.find(LINE, N.gasket, ['Product', 'Quantity', 'From', 'To'], {pageSize: 60})).find(x => x.Product === N.gasket && num(x.Quantity) === 2 && x.From === a); c.ok('the line of the first correction', !!l); await ems.open(LINE, l._rowid); const p = await press(c, 'Revert Inventory Adjustment'); c.saw(`window: ${(p.window || 'none').slice(0, 160)}`); await c.until(SQ, S.qA, {'On Hand': 52}, 90); await inAll(c, 'gasket', 89, 178);
  }
  const all = await two(); c.eq('lines of 2 afterwards', all.map(x => x.From === a ? 'out' : x.To === a ? 'in' : '?').sort().join(', '), 'in, in, out');
}, {limit: 300});
await T.step(10, async c => {
  const N = S.names, a = shelf('shelfA'); if (!S.D3) S.D3 = await transfer(c, 'Delivery Orders', B.customer, [[N.gasket, 55]], {'Source Document': T.name('delivery 07 c')}); await toDo(c, T.need('D3'));
  if ((await status(S.D3)) !== 'Done') {
    await reservedIs(c, S.D3, N.gasket, 55); await ems.open(TR, S.D3); for (const x of (await reserved(S.D3, N.gasket)).filter(y => num(y.Quantity) && y.From !== a)) await editLine(c, DET, LINE, y => y.Product === N.gasket && y.From === x.From, {'Quantity': 0});
    await editLine(c, DET, LINE, y => y.Product === N.gasket && y.From === a, {'Quantity': 55}); await linesAre(c, S.D3, N.gasket, {[a]: 55}); await ems.reload(); await done(c, S.D3);
  }
  await c.until(MOVE, (await opOf(S.D3, N.gasket))._rowid, {'Status': 'Done', 'Quantity': 55}, 60);
  if ((await qty(S.qA)) !== 0) { await c.until(SQ, S.qA, {'On Hand': -3}, 90); await typed(c, S.qA, 0); await applied(c, S.qA, 0); } await inAll(c, 'gasket', 37, 74); await stockIs(c, N.gasket, {[shelf('shelfB')]: [37, 0, 37]});
}, {limit: 420});
