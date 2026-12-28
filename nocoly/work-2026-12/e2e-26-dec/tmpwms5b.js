await T.step(5, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D')); if (!(await opOf(S.D, N.pin))._rowid) await addProduct(c, N.pin, 10);
  await c.lines('Transfers', S.D, 'Operations', [{'Product': N.brace, 'Demand': 8}, {'Product': N.pin, 'Demand': 10}], {secs: 60}); await linesAre(c, S.D, N.pin, {[st()]: 10}, 90); await c.until('Transfers', S.D, {'Status': 'Ready'}, 60); await stockIs(c, N.pin, {[st()]: [30, 10, 20]});
}, {limit: 200});
await T.step(6, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D')); const first = (await reserved(S.D, N.brace)).filter(x => num(x.Quantity)); c.eq('shelves of the 8', first.length, 1); const here = first[0].From, other = here === shelf('shelfA') ? shelf('shelfB') : shelf('shelfA'); S.here = here; S.other = other;
  await editLine(c, DET, LINE, x => x.Product === N.brace && num(x.Quantity) > 0, {'Quantity': 5});
  await newLine(DET, LINE, async () => { await ems.fill({'Product': N.brace, 'Quantity': 3}); const o = await offered('From'), wh = await offered('From', 'WH/Stock'); c.ok('From offers only places of this warehouse', o.length >= 6 && o.every(x => x === st() || x.startsWith(st() + '/')), o.join(', ')); c.eq('From, searched for WH/Stock', wh.join(', '), ''); await ems.fill({'From': other}); const r = await ems.submit(); c.saved('line of the other shelf', r); return r; });
  await linesAre(c, S.D, N.brace, {[here]: 5, [other]: 3}); await c.until('Stock Moves', (await opOf(S.D, N.brace))._rowid, {'Demand': 8, 'Quantity': 8}, 60); c.eq('operations', (await api.related('Transfers', S.D, 'Operations', ['Product'])).length, 2); await stockIs(c, N.brace, {[here]: [40, 5, 35], [other]: [40, 3, 37]});
}, {limit: 260});
await T.step(7, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D')); const mine = (await reserved(S.D, N.brace)).some(x => x.From === T.need('other') && num(x.Quantity));
  if (mine) { await openLine(DET, LINE, x => x.Product === N.brace && x.From === S.other); const w = page1.locator('.workSheetRecordInfo:visible').last(); await w.locator('.recordHeader .recordCustomButton').filter({hasText: /^\s*Delete Line\s*$/}).first().click(); await sleep(1500); const ok = page1.locator('.hap-modal:visible button').filter({hasText: /^\s*(Delete|Delete Line|OK|Confirm)\s*$/}).last(); if (await ok.count()) await ok.click(); await sleep(3000); }
  await linesAre(c, S.D, N.brace, {[S.here]: 5}, 90); await c.until('Stock Moves', (await opOf(S.D, N.brace))._rowid, {'Demand': 8, 'Quantity': 5, 'Status': 'Partially Available'}, 60); await stockIs(c, N.brace, {[S.here]: [40, 5, 35], [S.other]: [40, 0, 40]});
}, {limit: 200});
await T.step(8, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D')); await editLine(c, DET, LINE, N.pin, {'Quantity': 0}); await stockIs(c, N.pin, {[st()]: [30, 0, 30]}, 45); await ems.reload(); await press(c, 'Check Availability');
  await reservedIs(c, S.D, N.pin, 10); await reservedIs(c, S.D, N.brace, 8); await stockIs(c, N.pin, {[st()]: [30, 10, 20]}); await freeIs(c, N.brace, 72); await c.until('Transfers', S.D, {'Status': 'Ready'}, 30);
}, {limit: 260});
await T.step(9, async c => {
  const N = S.names; await ems.open('Transfers', T.need('D'));
  if ((await status(S.D)) !== 'Done') { await editLine(c, 'Operations', 'Stock Moves', N.brace, {'Picked': 'on'}); await press(c, 'Validate'); let b = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); } c.ok('it asks for a backorder', b.includes('Create Backorder'), b.join(', ')); await press(c, 'Create Backorder'); }
  await c.until('Transfers', S.D, {'Status': 'Done'}, 90); await c.until('Product Variants', S.braceV, {'On Hand': 72}, 60); await c.until('Product Variants', S.pinV, {'On Hand': 30}, 30); let r = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !r.length; await sleep(1500)) r = await api.related('Transfers', S.D, 'Backorders', ['Reference']); S.back = r[0] && r[0]._rowid;
  await c.lines('Transfers', T.need('back'), 'Operations', [{'Product': N.pin, 'Demand': 10}], {secs: 30}); await c.until('Transfers', S.back, {'Status': 'Ready'}, 60); await linesAre(c, S.back, N.pin, {[st()]: 10}); await stockIs(c, N.pin, {[st()]: [30, 10, 20]});
}, {limit: 260});
