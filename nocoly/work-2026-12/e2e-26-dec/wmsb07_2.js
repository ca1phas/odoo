// Apply All above one ticked line, with the answer for a stock that changed after the count
const applyAll = async (c, ids, answer) => { const N = S.names; await seen('On Hand', N.gasket); c.eq('rows ticked', await tick(ids), ids.length); const w = await above('Apply All'); c.has('the window', w, 'If Stock Changed Since Count'); if (answer) await choose({'If Stock Changed Since Count': answer}); const r = await ems.submit(); c.saw(`Apply All, ${answer}: ${JSON.stringify(r).slice(0, 160)}`); };
await T.step(5, async c => {
  const N = S.names, b = T.need('qB'), d = T.need('qC'); if ((await qty(b)) === 40) { await typed(c, b, 37); await sleep(3000); await typed(c, d, 28); }
  if (!S.D1) S.D1 = await transfer(c, 'Delivery Orders', B.customer, [[N.gasket, 15]], {'Source Document': T.name('delivery 07 a')}); await toDo(c, T.need('D1'));
  if ((await status(S.D1)) !== 'Done') {
    await reservedIs(c, S.D1, N.gasket, 15); const ls = (await reserved(S.D1, N.gasket)).filter(x => num(x.Quantity)); c.eq('lines reserved at first', ls.length, 1); await ems.open(TR, S.D1);
    await editLine(c, DET, LINE, x => x.Product === N.gasket && num(x.Quantity) > 0, {'Quantity': 10, 'From': shelf('shelfB')}); await newLine(DET, LINE, async () => { await ems.fill({'Product': N.gasket, 'Quantity': 5, 'From': shelf('bin1')}); const r = await ems.submit(); c.saved('line of Bin 1', r); return r; });
    await linesAre(c, S.D1, N.gasket, {[shelf('shelfB')]: 10, [shelf('bin1')]: 5}); await ems.reload(); await done(c, S.D1);
  }
  await c.until(SQ, b, {'On Hand': 30}, 90); await c.until(SQ, d, {'On Hand': 25}, 60); await sleep(6000); const t = since(); await ems.open(SQ, b); await press(c, 'Apply'); const says = await said(APPLY, t, await bal(b), /changed|\b30\b/i); c.eq('Apply is refused with a reason', says, /40[\s\S]*30/); await c.rec(SQ, b, {'On Hand': 30, 'Counted': 37});
}, {limit: 480});
await T.step(6, async c => {
  const N = S.names, b = T.need('qB'), d = T.need('qC'); if ((await qty(b)) === 30) await applyAll(c, [b], 'Keep Counted Quantity'); await c.until(SQ, b, {'On Hand': 37, 'Counted': '', 'Scheduled Count Date': T.day(2)}, 90); if ((await qty(d)) === 25) await applyAll(c, [d], 'Keep Difference');
  await c.until(SQ, d, {'On Hand': 23, 'Counted': '', 'Scheduled Count Date': `${today.slice(0, 4)}-12-31`}, 90); await inAll(c, 'gasket', 108, 216);
}, {limit: 360});
await T.step(7, async c => {
  const N = S.names; if (!S.D2) S.D2 = await transfer(c, 'Delivery Orders', B.customer, [[N.gasket, 110]], {'Source Document': T.name('delivery 07 b')});
  if ((await status(T.need('D2'))) !== 'Cancelled') {
    if ((await status(S.D2)) === 'Draft') { await ems.open(TR, S.D2); await press(c, 'Mark as To Do'); await reservedIs(c, S.D2, N.gasket, 108); }
    if ((await qty(T.need('qA'))) === 48) { await typed(c, S.qA, 50); await applied(c, S.qA, 50); } await c.until('Product Variants', S.gasketV, {'On Hand': 110}, 60); await reservedIs(c, S.D2, N.gasket, 110, 120); await c.until(TR, S.D2, {'Status': 'Ready'}, 60); await c.until(MOVE, (await opOf(S.D2, N.gasket))._rowid, {'Demand': 110, 'Quantity': 110}, 60);
  }
  await cancel(c, S.D2); await stockIs(c, N.gasket, {[shelf('shelfA')]: [50, 0, 50], [shelf('shelfB')]: [37, 0, 37], [shelf('bin1')]: [23, 0, 23]});
}, {limit: 480});
