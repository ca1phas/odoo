const inside = async (ref, n = 2) => { const id = await boxId(ref); let v = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && v.length < n;) { await ems.open(PK, id); const { loc } = await ems.item('Packages Inside'); await loc.scrollIntoViewIfNeeded().catch(() => {}); v = (await poll(() => ems.rows('Packages Inside'), x => x && x.length >= n, 10)) || []; } return v.map(x => x['Package Reference']).sort(); };
const pickedOn = async (c, id, name) => { await ems.open(TR, id); await editLine(c, OPS, MOVE, name, {'Picked': 'on'}); await sleep(3000); };
// until the goods have moved the outer package stands in the hidden field Destination Container, afterwards in Container
const outerOf = async box => { const x = await api.get(PK, await boxId(box), ['Container', 'Destination Container']); return x.Container || x['Destination Container'] || ''; };
await T.step(12, async c => {
  const N = S.names, k = shelf('bin1'); if (!S.putP) { const r = await ems.create(PW, {'When Product Arrives In': st(), 'Package Types': N.pallet, 'Store to': k, 'Sublocation Strategy': 'No'}, PW); c.saved('putaway rule of the pallet box', r); S.putP = r.rowId; await sleep(3000); }
  const id = await receipt(c, 'in3', [[N.mug, 2], [N.saucer, 2]]);
  if (!S.p1) { await pickedOn(c, id, N.mug); S.p1 = (await pack(c, id, [N.mug], {'Package Type': N.box})).boxes[N.mug]; } if (!S.p2) { await pickedOn(c, id, N.saucer); S.p2 = (await pack(c, id, [N.saucer], {'Package Type': N.box})).boxes[N.saucer]; c.ok('two boxes', S.p1 !== S.p2 && !!S.p2, `${S.p1}, ${S.p2}`); await goes(c, id, N.mug, {[shelf('shelfB')]: 2}); }
  if (!S.p3) { await sleep(3000); await ems.open(TR, id); await press(c, PIP, {fill: {'Package Type': N.pallet}}); S.p3 = await poll(() => outerOf(S.p1), undefined, 90); }
  if ((await status(id)) !== 'Done') { await goes(c, id, N.mug, {[k]: 2}); await goes(c, id, N.saucer, {[k]: 2}); await done(c, id); } for (const b of [S.p1, S.p2, T.need('p3')]) await boxIs(c, b, {'Location': k}, 90); c.eq('Packages Inside of the outer one', (await inside(S.p3)).join(', '), [S.p1, S.p2].sort().join(', '));
}, {limit: 540});
await T.step(13, async c => {
  const N = S.names; if (!S.few) { const r = await ems.create('Product Categories', {'Name': N.few, 'Costing Method': 'Standard Price', 'Force Removal Strategy': 'Least Packages'}, 'Categories'); c.saved('category', r); S.few = r.rowId; } await product(c, 'tile', {'Cost': 1, 'Category': N.few});
  S.tiles = S.tiles || {}; for (const q of [3, 5, 10]) { const id = await receipt(c, 'tile' + q, [[N.tile, q]]); if (!S.tiles[q]) { const p = await pack(c, id, [N.tile], {'Package Type': N.box}); S.tiles = {...S.tiles, [q]: p.boxes[N.tile]}; } if ((await status(id)) !== 'Done') await done(c, id); }
  for (const q of [3, 5, 10]) await holds(c, S.tiles[q], {[N.tile]: q}); if (!S.D10) S.D10 = await transfer(c, 'Delivery Orders', B.customer, [[N.tile, 10]], {'Source Document': T.name('delivery of tiles')}); const id = T.need('D10');
  if ((await status(id)) !== 'Cancelled') { await toDo(c, id); await reservedIs(c, id, N.tile, 10); const o = {}; for (const l of await reserved(id, N.tile)) if (num(l.Quantity)) { const b = (await api.get(LINE, l._rowid, ['Source Package']))['Source Package'] || 'loose'; o[b] = (o[b] || 0) + num(l.Quantity); } c.eq('taken from', JSON.stringify(o), JSON.stringify({[S.tiles[10]]: 10})); await cancel(c, id); }
  const left = (await api.find(SQ, N.tile, ['Product', 'Reserved'], {pageSize: 60})).filter(x => x.Product === N.tile).reduce((a, x) => a + num(x.Reserved), 0); c.eq('still reserved', left, 0);
}, {limit: 600});
await T.step(14, async c => {
  const box = T.need('tiles')[10], id = await boxId(box); await ems.open(PK, id); const { loc } = await ems.item('Package Barcode'); await loc.scrollIntoViewIfNeeded().catch(() => {}); await poll(() => loc.locator('img, svg, canvas').count(), v => v > 0, 20); c.ok('a barcode is drawn', (await loc.locator('img, svg, canvas').count()) > 0); c.has('its text', (await loc.innerText()).replace(/\s+/g, ' '), box); c.eq('ZPL File is there', await ems.visible('ZPL File'), true); await ems.shot('wms11-barcode');
}, {limit: 120});
await T.step(15, async c => {
  const N = S.names; for (const [k, n] of [['putB', N.box], ['putP', N.pallet]]) { if (await inView(PW, PW, n, 'Package Types')) { await ems.open(PW, T.need(k)); await press(c, 'Archive'); } c.eq(`${k}: rule in Archived`, await poll(() => inView(PW, 'Archived', n, 'Package Types'), v => v === 1, 60), 1); }
  for (const k of ['packed', 'boxed']) { if ((await api.get(OT, T.need(k), ['Active'])).Active === 'on') { await ems.open(OT, S[k]); await press(c, 'Archive'); await c.until(OT, S[k], {'Active': 'off'}, 60); await sleep(3000); } c.eq(`${short(N[k])}: in Archived`, await inView(OT, 'Archived', N[k], 'Operation Type'), 1); }
  for (const n of ['Receipts', 'Delivery Orders']) c.eq(`${n} of the warehouse is still there`, await inView(OT, OT, `${B.main}: ${n}`, 'Operation Type'), 1);
}, {limit: 420});
