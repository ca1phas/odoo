const giveBack = async (c, from, key) => { if (!S[key]) { const had = (await api.related(TR, from, 'Returns', [])).map(r => r._rowid); await ems.open(TR, from); await press(c, 'Create Return'); const id = await born(TR, from, 'Returns', had); if (id) S[key] = id; } return T.need(key); };
const demand = async (id, name) => num((await api.get(MOVE, (await opOf(id, name))._rowid, ['Demand'])).Demand);
const worth = async (c, hand, value) => { await c.until('Product Variants', T.need('stoolV'), {'On Hand': hand}, 90); await c.until('Products', S.stool, value === undefined ? {'On Hand': hand} : {'On Hand': hand, 'Total Value': value}, 90); };
const RO = 'Repair Orders';
await T.step(7, async c => {
  const N = S.names, r = T.need('back1'), rno = await ref(r);
  if (!S.repair) {
    await ems.open(TR, r); await ems.press('Create Repair', {confirm: false}); await ems.idle(800, 8000); const keep = ems.cur; ems.cur = L.wsMeta(RO);
    try {
      const box = async f => ((await (await ems.item(f)).loc.innerText()) || '').replace(/\s+/g, ' ').trim();
      c.has('Customer comes along', await box('Customer'), B.customer); c.has('Transfer is this return', await box('Transfer'), rno); c.has('Operation Type is that of this warehouse', await box('Operation Type'), `${B.main}: Repairs`); c.has('Location is that of this warehouse', await box('Location'), st());
      await ems.fill({'Product to Repair': N.stool, 'Product Quantity': 1, 'Repair Description': T.name('a leg is broken')}); await ems.shot('wms06-repair');
      await page1.locator('.hap-modal:visible, .hap-drawer-content:visible').filter({has: page1.locator('.customFormItem')}).last().locator('button').filter({hasText: /^\s*(Create Repair|Submit|Save)\s*$/}).last().click(); await sleep(1500); await ems.idle(800, 8000);
    } finally { ems.cur = keep; }
    const made = await poll(async () => api.find(RO, '', ['Repair Reference'], {where: {'Transfer': r}}), undefined, 60); c.eq('repairs made from the return', (made || []).length, 1); if (made && made[0]) S.repair = made[0]._rowid;
  }
  const no = (await api.get(RO, T.need('repair'), ['Repair Reference']))['Repair Reference']; await c.until(RO, S.repair, {'Status': /New|Cancelled/, 'Customer': B.customer, 'Transfer': rno, 'Product to Repair': N.stool, 'Product Quantity': 1}, 60);
  if ((await api.get(RO, S.repair, ['Status'])).Status === 'New') {
    await ems.open(TR, r); await ems.tab('Traceability'); const rows = await poll(async () => ems.rows('Repairs'), v => v && v.length, 30); c.eq('repairs listed on the return', (rows || []).length, 1); c.has('the repair on the return', JSON.stringify((rows || [])[0] || {}), no); c.has('its status there', JSON.stringify((rows || [])[0] || {}), 'New');
    await ems.open(RO, S.repair); await press(c, 'Cancel Repair');
  }
  await c.until(RO, S.repair, {'Status': 'Cancelled'}, 90); await worth(c, 50, 400);
}, {limit: 360});
await T.step(8, async c => {
  const N = S.names, r = await giveBack(c, T.need('R'), 'vendor'); await c.until(TR, r, {'Operation Type': `${B.main}: Delivery Orders`, 'Source Location': st(), 'Destination Location': /Vendors$/, 'Contact': B.supplier, 'Return Of': S.Rno}, 60);
  if ((await status(r)) === 'Draft') { await c.lines(TR, r, OPS, [{'Product': N.stool, 'Demand': 100}], {secs: 60}); await ems.open(TR, r); await press(c, 'Clear'); await poll(() => demand(r, N.stool), q => q === 0, 60); await ems.reload(); await editLine(c, OPS, MOVE, N.stool, {'Demand': 5}); await toDo(c, r); await reservedIs(c, r, N.stool, 5); await stockIs(c, N.stool, {[st()]: [50, 5, 45]}); }
  await done(c, r); await worth(c, 45, 360); await c.until(MOVE, (await opOf(r, N.stool))._rowid, {'Status': 'Done', 'Quantity': 5, 'Value': -40}, 90); await stockIs(c, N.stool, {[st()]: [45, 0, 45]});
}, {limit: 420});
await T.step(9, async c => {
  const N = S.names; await ems.list(TR, 'Returns'); const all = [];
  for (const [who, no, ids] of [['B', S.Bno, [[T.need('back1'), 10, 'Done'], [T.need('none'), 0, 'Cancelled'], [T.need('exchange'), 2, 'Done']]], ['C', S.Cno, [[T.need('all'), 4, 'Done']]], ['R', S.Rno, [[T.need('vendor'), 5, 'Done']]]]) {
    const rows = await search(no), text = JSON.stringify(rows); if (who === 'B') c.saw(`a line of the view: ${JSON.stringify(rows[0]).slice(0, 400)}`);
    for (const [id, q, s] of ids) { const n = await ref(id), row = rows.find(x => x.Reference === n); c.ok(`${n} is listed for ${who}`, !!row, text.slice(0, 200)); if (row) { c.eq(`its status`, row.Status, s); c.has('its original', JSON.stringify(row), no); } const o = (await api.related(TR, id, OPS, ['Product', 'Quantity', 'Status']))[0]; if (s === 'Done') { c.eq('its quantity', num(o.Quantity), q); all.push([who, q]); } }
  }
  c.eq("came back of B's 60", all.filter(x => x[0] === 'B').reduce((a, x) => a + x[1], 0), 12);
}, {limit: 240});
