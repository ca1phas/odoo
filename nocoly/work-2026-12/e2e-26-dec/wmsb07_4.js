const TYPED = '6b2d3bc3fde3866cd862f17a';
const spoken = async (id, from, rx) => { const t = await bal(id); let all = ''; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2500)) { all = ''; for (const wf of [RECORD, TYPED, APPLY]) all += ' ' + await said(wf, from, t, /./, 0); if (rx.test(all)) break; } return all.replace(/no run/g, '').trim(); };
await T.step(11, async c => {
  const N = S.names; await product(c, 'scanner', {'Cost': 10, 'Tracking': 'By Unique Serial Number'}); if (!S.sn) { const r = await ems.create('Lots & Serial Numbers', {'Lot/Serial Number': N.sn, 'Product': N.scanner}, 'Lots & Serial Numbers'); c.saved('serial number', r); S.sn = r.rowId; }
  const id = await stockLine(c, 'qS', {'Product': N.scanner, 'Location': shelf('shelfA'), 'Lot/Serial Number': N.sn});
  if (!(await qty(id))) { const t = since(); await ems.open(SQ, id); const p = await ems.press('Count', {fill: {'Counted': 2}}); c.saw(`Count 2: ok ${p.ok} ${(p.errors || []).join(' ')} ${(p.messages || []).join(' ')}`); const says = p.ok === false ? (p.errors || []).join(' ') : await spoken(id, t, /0 or 1/); c.eq('a count of 2 is refused', says, /0 or 1/); await c.until(SQ, id, {'On Hand': 0, 'Counted': x => num(x) !== 2 || x === ''}, 60); await sleep(3000); await typed(c, id, 1); await applied(c, id, 1); }
  await c.until(SQ, id, {'On Hand': 1, 'Lot/Serial Number': N.sn}, 60); await inAll(c, 'scanner', 1, 10);
}, {limit: 420});
await T.step(12, async c => {
  const N = S.names; await product(c, 'paint', {'Cost': 1, 'Tracking': 'By Lots'}); const id = await stockLine(c, 'qP', {'Product': N.paint, 'Location': shelf('shelfA')});
  await typed(c, id, 5); await sleep(3000); const t = since(); await ems.open(SQ, id); const p = await ems.press('Apply', {confirm: false}); c.saw(`Apply: window ${(p.window || 'none').slice(0, 200)}, ${(p.messages || []).join(' ')}`); const says = `${p.window || ''} ${await said(APPLY, t, await bal(id), /lot/i, 60)}`; c.eq('Apply asks because of the lot', says, /lot/i); await sleep(8000); await c.rec(SQ, id, {'On Hand': 0, 'Counted': 5}); c.eq('moves of the paint', (await moves(N.paint)).length, 0);
  await ems.reload(); await ems.open(SQ, id); await press(c, 'Clear'); await c.until(SQ, id, {'Counted': '', 'On Hand': 0}, 60); await inAll(c, 'paint', 0);
}, {limit: 420});
