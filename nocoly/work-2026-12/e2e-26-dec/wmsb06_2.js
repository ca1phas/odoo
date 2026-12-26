const CR = '6ac62016c95312eaa177115e';
const giveBack = async (c, from, key) => { if (!S[key]) { const had = (await api.related(TR, from, 'Returns', [])).map(r => r._rowid); await ems.open(TR, from); await press(c, 'Create Return'); const id = await born(TR, from, 'Returns', had); if (id) S[key] = id; } return T.need(key); };
const demand = async (id, name) => num((await api.get(MOVE, (await opOf(id, name))._rowid, ['Demand'])).Demand);
const worth = async (c, hand, value) => { await c.until('Product Variants', T.need('stoolV'), {'On Hand': hand}, 90); await c.until('Products', S.stool, value === undefined ? {'On Hand': hand} : {'On Hand': hand, 'Total Value': value}, 90); };
await T.step(5, async c => {
  const N = S.names, r = await giveBack(c, T.need('B'), 'exchange');
  if (!S.fresh) {
    if ((await status(r)) === 'Draft') { await c.lines(TR, r, OPS, [{'Product': N.stool, 'Demand': 50}], {secs: 60}); await ems.open(TR, r); await editLine(c, OPS, MOVE, N.stool, {'Demand': 2}); await ems.reload(); const p = await press(c, 'Return for Exchange'); c.has('it asks first', p.window || '', 'Confirm this return'); }
    const no = await poll(async () => (await api.get(TR, r, ['Exchange'])).Exchange, undefined, 60), x = no && (await api.find(TR, no, ['Reference'])).find(y => y.Reference === no); if (x) S.fresh = x._rowid;
  }
  const fno = await ref(T.need('fresh')); await c.until(TR, r, {'Status': /Ready|Done/, 'Exchange': fno, 'Return Of': S.Bno}, 90); await c.until(TR, S.fresh, {'Status': /Ready|Done/, 'Contact': B.customer, 'Operation Type': `${B.main}: Delivery Orders`, 'Source Document': (await api.get(TR, S.B, ['Source Document']))['Source Document']}, 90); await c.lines(TR, S.fresh, OPS, [{'Product': N.stool, 'Demand': 2}], {secs: 60});
  c.saw('the flow expected the new delivery to name the return too. Exchange stands on the return only (its hint: the transfer that sends the replacement for these returned goods). In Odoo the new delivery names only the source document of the first one, not the return (stock_picking_return.py, action_create_exchanges); so it does here');
  await ems.open(TR, r); await c.form({'Exchange': fno}); if ((await status(S.fresh)) !== 'Done') { await done(c, r); await worth(c, 52, 416); await sleep(3000); await done(c, S.fresh); } await worth(c, 50, 400);
}, {limit: 480});
await T.step(6, async c => {
  const N = S.names; if (!S.C) S.C = await transfer(c, 'Delivery Orders', B.customer, [[N.stool, 4]], {'Source Document': T.name('delivery C')}); await toDo(c, T.need('C')); await done(c, S.C); S.Cno = await ref(S.C);
  const r = await giveBack(c, S.C, 'all');
  if ((await status(r)) !== 'Done') {
    await worth(c, 46, 368); await ems.open(TR, r); await press(c, 'Clear'); await poll(() => demand(r, N.stool), q => q === 0, 60); c.eq('Demand after Clear', await demand(r, N.stool), 0); await ems.reload(); await press(c, 'Return All'); await poll(() => demand(r, N.stool), q => q === 4, 60); c.eq('Demand after Return All', await demand(r, N.stool), 4); c.eq('status after Return All', await status(r), 'Draft');
    await ems.reload(); await press(c, 'Validate');
  }
  await c.until(TR, r, {'Status': 'Done', 'Return Of': S.Cno}, 120); await worth(c, 50, 400);
  await sleep(6000); const n = (await api.related(TR, S.C, 'Returns', [])).length, t = since(); await ems.open(TR, S.C); await press(c, 'Create Return'); c.eq('what the last press says', await said(CR, t, S.Cno, /remains to return/), /No completed quantity remains to return/); c.eq('returns of C', (await api.related(TR, S.C, 'Returns', [])).length, n);
}, {limit: 540});
