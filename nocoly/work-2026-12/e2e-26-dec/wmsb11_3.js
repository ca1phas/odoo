const inside = async (ref, n = 2) => { const id = await boxId(ref); let v = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && v.length < n;) { await ems.open(PK, id); const { loc } = await ems.item('Packages Inside'); await loc.scrollIntoViewIfNeeded().catch(() => {}); v = (await poll(() => ems.rows('Packages Inside'), x => x && x.length >= n, 10)) || []; } return v.map(x => x['Package Reference']).sort(); };
await T.step(8, async c => {
  const N = S.names, a = shelf('shelfA'), b = shelf('shelfB'), box = T.need('b1');
  if (!S.moved) { const ids = [(await lineAt(N.mug, b, box)).id, (await lineAt(N.saucer, b, box)).id]; await ems.list(SQ, 'On Hand'); await search(box); c.eq('rows ticked', await tick(ids), 2); await above('Relocate'); await ems.fill({'Relocate To': a}); const r = await ems.submit(); c.saw(`answer: ${JSON.stringify(r).slice(0, 120)}`); await boxIs(c, box, {'Location': a, 'Quantity in Package': 27}); await holds(c, box, {[N.mug]: 15, [N.saucer]: 12}); S.moved = true; }
  if (!S.D5) S.D5 = await transfer(c, 'Delivery Orders', B.customer, [[N.mug, 5]], {'Source Document': T.name('delivery out of the box')}); await toDo(c, T.need('D5'), /Ready|Done/);
  if ((await status(S.D5)) !== 'Done') { await reservedIs(c, S.D5, N.mug, 5); await ems.open(TR, S.D5); await editLine(c, DET, LINE, x => x.Product === N.mug && num(x.Quantity) > 0, {'From': a, 'Source Package': box}); await ems.reload(); await done(c, S.D5); }
  if (!S.outOf) { await holds(c, box, {[N.mug]: 10, [N.saucer]: 12}); await boxIs(c, box, {'Location': a, 'Quantity in Package': 22}); } await lineIs(c, N.mug, a, 26, '');
}, {limit: 480});
await T.step(9, async c => {
  const N = S.names, a = shelf('shelfA'), box = T.need('b1'); if (!S.outOf) { const x = await lineAt(N.saucer, a, box); await ems.open(SQ, x.id); c.saved('Relocate the saucers', await ems.press('Relocate', {fill: {'Relocate To': shelf('bin1')}})); S.outOf = true; } await lineIs(c, N.saucer, shelf('bin1'), 12, ''); await lineIs(c, N.saucer, a, 0, box);
  if (!S.unpacked) { await holds(c, box, {[N.mug]: 10}); await boxIs(c, box, {'Location': a, 'Quantity in Package': 10}); }
}, {limit: 300});
await T.step(10, async c => {
  const N = S.names, a = shelf('shelfA'), box = T.need('b1'), id = await boxId(box); if (!S.outer) { const r = await ems.create(PK, {'Package Type': N.pallet}, PK); c.saved('empty package', r); S.outer = r.rowId; } const o = S.outerNo = S.outerNo || (await poll(async () => (await api.get(PK, T.need('outer'), ['Package Reference']))['Package Reference'], undefined, 30));
  if (!S.unpacked) {
    await c.rec(PK, S.outer, {'Location': ''}); c.saved('Container of the box', await ems.edit(PK, id, {'Container': o})); await c.until(PK, S.outer, {'Location': a}, 90); await c.until(PK, id, {'Container': o, 'Location': a}, 30); c.eq('Packages Inside of the outer one', (await inside(o, 1)).join(', '), box);
  }
  // the other way round: the box must not become the container of its own container, and the user must learn why
  if ((await api.get(PK, id, ['Container'])).Container !== o) { c.saved('the box into the outer one again', await ems.edit(PK, id, {'Container': o})); await sleep(9000); }
  await ems.open(PK, S.outer); const mine = await offered('Container', box); if (!mine.includes(box)) { c.saw('the box is not offered as container of its own container'); return; }
  const t = since(), r = await ems.edit(PK, S.outer, {'Container': box}); if (!r.ok) { c.refused('the box as container of its own container', r); await ems.discard(); return; }
  c.eq('Container of the outer one a little later', await poll(async () => (await api.get(PK, S.outer, ['Container'])).Container || 'empty', x => x === 'empty', 60), 'empty');
  const h = await poll(async () => process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', '6b2e77b0e4b29d3f7dfd39ac', '--since', t, '--title', o, '--steps']).toString().split('\n').filter(l => l.slice(0, 19) >= t && /\| done \|/.test(l)).pop(), undefined, 60) || '';
  c.ok('the user is told why the box was taken out again (a notice, or a card as the step after)', !!(h.split(' | ')[3] || '-').replace(/^-$/, '') || /Not into a package that lies inside it > (?!Does it stand somewhere)/.test(h), `no word: ${h.slice(-330)}`);
}, {limit: 360});
await T.step(11, async c => {
  const N = S.names, a = shelf('shelfA'), id = await boxId(T.need('b1')); if (S.mugs === undefined) S.mugs = num((await api.get('Products', S.mug, ['On Hand']))['On Hand']);
  if (!S.unpacked) { await ems.open(PK, id); await press(c, 'Unpack'); await lineIs(c, N.mug, a, 36, ''); await sleep(3000); await ems.open(PK, id); await press(c, 'Refresh Contents'); S.unpacked = true;
    await c.until(PK, T.need('outer'), {'Quantity in Package': zero, 'Location': ''}, 60); }      // the outer package held only this box: it stands nowhere either (Odoo: _compute_package_info)
  await c.until(PK, id, {'Quantity in Package': zero, 'Location': ''}, 90); await holds(c, S.b1, {}); if (!S.in3) { await lineIs(c, N.mug, a, 36, ''); await c.until('Products', S.mug, {'On Hand': S.mugs}, 60); }
}, {limit: 300});
