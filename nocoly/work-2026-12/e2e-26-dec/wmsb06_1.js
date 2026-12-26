const CR = '6ac62016c95312eaa177115e';
// Create Return on a done transfer: gives the id of the new return
const giveBack = async (c, from, key) => { if (!S[key]) { const had = (await api.related(TR, from, 'Returns', [])).map(r => r._rowid); await ems.open(TR, from); await press(c, 'Create Return'); const id = await born(TR, from, 'Returns', had); if (id) S[key] = id; } return T.need(key); };
const demand = async (id, name) => num((await api.get(MOVE, (await opOf(id, name))._rowid, ['Demand'])).Demand);
const worth = async (c, hand, value) => { await c.until('Product Variants', T.need('stoolV'), {'On Hand': hand}, 90); await c.until('Products', S.stool, value === undefined ? {'On Hand': hand} : {'On Hand': hand, 'Total Value': value}, 90); };
await T.step(1, async c => {
  S.names = S.names || {stool: T.name('stool')}; const N = S.names; await product(c, 'stool', {'Cost': 8, 'Sales Price': 25});
  if (!S.R) S.R = await transfer(c, 'Receipts', B.supplier, [[N.stool, 100]], {'Source Document': T.name('receipt R')}); await toDo(c, T.need('R')); await done(c, S.R);
  if (!S.B) S.B = await transfer(c, 'Delivery Orders', B.customer, [[N.stool, 60]], {'Source Document': T.name('delivery B')}); await toDo(c, T.need('B')); await done(c, S.B);
  S.Rno = await ref(S.R); S.Bno = await ref(S.B); await worth(c, 40, 320); await stockIs(c, N.stool, {[st()]: [40, 0, 40]});
}, {limit: 540});
await T.step(2, async c => {
  const N = S.names; await giveBack(c, T.need('B'), 'back1'); await c.until(TR, S.back1, {'Status': 'Draft', 'Operation Type': new RegExp(`^${B.main}: Receipts$`), 'Source Location': 'Partners/Customers', 'Destination Location': st(), 'Return Of': S.Bno, 'Contact': B.customer}, 60);
  await c.lines(TR, S.back1, OPS, [{'Product': N.stool, 'Demand': 60}], {secs: 60}); await ems.open(TR, S.back1); const s = await ems.state('Return Reason'); c.ok('Return Reason is shown', s.shown, JSON.stringify(s)); await c.form({'Status': 'Draft', 'Return Of': S.Bno});
  await sleep(6000); const t = since(); await ems.open(TR, S.B); await press(c, 'Create Return'); c.eq('what the second press says', await said(CR, t, S.Bno, /open already/), /A return of this transfer is open already/); c.eq('returns of B', (await api.related(TR, S.B, 'Returns', ['Reference'])).length, 1);
}, {limit: 360});
await T.step(3, async c => {
  const N = S.names, r = T.need('back1');
  if ((await status(r)) !== 'Done') {
    await ems.open(TR, r); await press(c, 'Clear'); await poll(() => demand(r, N.stool), q => q === 0, 60); c.eq('Demand after Clear', await demand(r, N.stool), 0); c.eq('status after Clear', await status(r), 'Draft');
    await ems.reload(); await editLine(c, OPS, MOVE, N.stool, {'Demand': 10}); await ems.reload(); await ems.fill({'Return Reason': B.wrongItem}); c.saved('Return Reason', await ems.save()); await ems.reload(); await press(c, 'Validate');
  }
  await c.until(TR, r, {'Status': 'Done', 'Return Reason': B.wrongItem}, 120); await worth(c, 50, 400); await c.until(MOVE, (await opOf(r, N.stool))._rowid, {'Status': 'Done', 'Quantity': 10, 'Value': 80}, 90);
  await ems.open(TR, S.B); const p = await ems.press('Returns', {confirm: false}); c.has('the window Returns of B', p.window, await ref(r)); await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(500); await ems.reload();
}, {limit: 420});
await T.step(4, async c => {
  const N = S.names; await giveBack(c, T.need('B'), 'none'); const r = S.none; await c.lines(TR, r, OPS, [{'Product': N.stool, 'Demand': 50}], {secs: 60});
  if ((await status(r)) === 'Draft') { await ems.open(TR, r); await press(c, 'Clear'); await poll(() => demand(r, N.stool), q => q === 0, 60); await ems.reload(); await press(c, 'Validate'); await poll(() => errOf(r), v => !!v && v !== 'OK', 60); const e = await errOf(r); c.eq('Validate with 0 is refused with a reason', e, /every operation has quantity 0/); c.eq('status', await status(r), 'Draft'); }
  await cancel(c, r); await worth(c, 50, 400);
}, {limit: 420});
