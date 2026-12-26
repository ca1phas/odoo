const pickedOn = async (c, id, name) => { await ems.open(TR, id); await editLine(c, OPS, MOVE, name, {'Picked': 'on'}); await sleep(3000); };
// until the goods have moved the outer package stands in the hidden field Destination Container, afterwards in Container
const outerOf = async box => { const x = await api.get(PK, await boxId(box), ['Container', 'Destination Container']); return x.Container || x['Destination Container'] || ''; };
const inside = async (ref, n = 2) => { const id = await boxId(ref); let v = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && v.length < n;) { await ems.open(PK, id); const { loc } = await ems.item('Packages Inside'); await loc.scrollIntoViewIfNeeded().catch(() => {}); v = (await poll(() => ems.rows('Packages Inside'), x => x && x.length >= n, 10)) || []; } return v.map(x => x['Package Reference']).sort(); };
await T.step(4, async c => {
  const N = S.names; if (!S.Q) S.Q = await transfer(c, N.packed, B.customer, [[N.mug, 4], [N.saucer, 4]], {'Source Document': T.name('delivery Q')}); const id = T.need('Q'); await toDo(c, id, /Ready|Done/); c.has('number of the type', await ref(id), `${B.MA}/PD/`);
  if (!S.q1) { await reservedIs(c, id, N.saucer, 4); await pickedOn(c, id, N.mug); const p = await pack(c, id, [N.mug], {'Package Type': N.box}); c.has('the window asks for the type', p.window || '', 'Package Type'); c.ok('and for a package', /Package(?! Type)/.test(p.window || ''), p.window); S.q1 = p.boxes[N.mug]; c.eq('package of the saucers after the first press', p.boxes[N.saucer] || '', ''); }
  if (!S.q2) { await pickedOn(c, id, N.saucer); const p = await pack(c, id, [N.saucer], {'Package Type': N.box}); S.q2 = p.boxes[N.saucer]; c.eq('package of the mugs after the second press', p.boxes[N.mug], S.q1); }
  c.ok('two boxes with the code and a number', S.q1 !== S.q2 && [S.q1, S.q2].every(x => new RegExp(`^${S.BX}\\d+$`).test(x || '')), `${S.q1}, ${S.q2}`); for (const b of [S.q1, S.q2]) await boxIs(c, b, {'Package Type': N.box}, 30);
}, {limit: 480});
await T.step(5, async c => {
  const N = S.names, id = T.need('Q'); if (!S.q3) { await sleep(3000); await ems.open(TR, id); await press(c, PIP, {fill: {'Package Type': N.pallet}}); S.q3 = await poll(() => outerOf(S.q1), undefined, 90); } c.eq('outer package of the second box', await outerOf(S.q2), S.q3); await boxIs(c, T.need('q3'), {'Package Type': N.pallet}, 30);   if ((await status(id)) !== 'Done') await done(c, id); c.eq('Packages Inside of the outer one', (await inside(S.q3)).join(', '), [S.q1, S.q2].sort().join(', ')); for (const b of [S.q1, S.q2, S.q3]) await boxIs(c, b, {'Location': 'Partners/Customers'}, 90); await holds(c, S.q1, {[N.mug]: 4}); await holds(c, S.q2, {[N.saucer]: 4});
  await ems.open(PK, await boxId(S.q1)); const p = await ems.press('Transfers', {confirm: false}); await sleep(2500); const w = (await page1.locator(WIN).last().innerText().catch(() => '')).replace(/\s+/g, ' '); c.has('Transfers of the box', `${p.window || ''} ${w}`, await ref(id)); await shut();
}, {limit: 480});
await T.step(6, async c => {
  const N = S.names; if (!S.putB) { const r = await ems.create(PW, {'When Product Arrives In': st(), 'Package Types': N.box, 'Store to': shelf('shelfB'), 'Sublocation Strategy': 'No'}, PW); c.saved('putaway rule of the box', r); S.putB = r.rowId; await sleep(3000); }
  const id = await receipt(c, 'in1', [[N.mug, 12], [N.saucer, 12]]); if (!S.b1) { const p = await pack(c, id, [N.mug, N.saucer], {'Package Type': N.box}); S.b1 = p.boxes[N.mug]; c.eq('one box for both', p.boxes[N.saucer], S.b1); }
  if ((await status(id)) !== 'Done') { await goes(c, id, N.mug, {[shelf('shelfB')]: 12}); await goes(c, id, N.saucer, {[shelf('shelfB')]: 12}); await done(c, id); } if (!S.in2) { await boxIs(c, T.need('b1'), {'Location': shelf('shelfB'), 'Quantity in Package': 24}); await holds(c, S.b1, {[N.mug]: 12, [N.saucer]: 12}); }
}, {limit: 480});
await T.step(7, async c => {
  const N = S.names, id = await receipt(c, 'in2', [[N.mug, 3]]);
  if ((await status(id)) !== 'Done') {
    if (!(await boxes(id))[N.mug]) { await ems.open(TR, id); await ems.press(PIP, {confirm: false}); await ems.idle(700, 6000); const mine = await offered('Package', S.b1), gone = await offered('Package', T.need('pack1')), gone2 = await offered('Package', T.need('q1')); c.ok('the box on Shelf B is offered', mine.includes(S.b1), mine.slice(0, 5).join(', ')); c.ok('packages at a customer are not offered', !gone.includes(S.pack1) && !gone2.includes(S.q1), [...gone, ...gone2].slice(0, 6).join(', '));
      const all = await offered('Package'); c.saw(`offered without a search: ${all.slice(0, 12).join(', ')}`); await ems.fill({'Package': S.b1}); const r = await ems.submit(); c.saved('Put In Pack into the box', r); }
    c.eq('package of the 3 mugs', (await poll(() => boxes(id), x => x && x[N.mug], 90) || {})[N.mug], S.b1); await goes(c, id, N.mug, {[shelf('shelfB')]: 3}); await done(c, id);
  }
  if (!S.moved) { await boxIs(c, S.b1, {'Location': shelf('shelfB'), 'Quantity in Package': 27}); await holds(c, S.b1, {[N.mug]: 15, [N.saucer]: 12}); }
}, {limit: 420});
