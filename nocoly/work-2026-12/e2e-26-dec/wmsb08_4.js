await T.step(12, async c => {
  const N = S.names, had = S.had3 = S.had3 || (await orders()).map(x => x._rowid);
  if (!S.po3) { await ems.open('Product Variants', T.need('filterV')); const p = await ems.press('Replenish', {fill: {'Replenish: Quantity': 5, 'Replenish: Warehouse': B.main, 'Replenish: Scheduled Date': T.day(10)}}); c.saved('Replenish', p); const x = await poll(async () => (await orders()).filter(y => !had.includes(y._rowid)), undefined, 150); S.po3 = x && x[0] && x[0]._rowid; }
  if (!/Cancel/.test((await api.get(PO, T.need('po3'), ['Status'])).Status)) {
    await c.until(PO, S.po3, {'Status': /RFQ/, 'Vendor': N.vendor, 'Untaxed Amount': 30, 'Expected Arrival': new RegExp(T.day(10))}, 90); await c.lines(PO, S.po3, 'Order Lines', [{'Product': N.filter, 'Quantity': 5, 'Unit Price': 6}], {secs: 60}); c.eq('active rules of the filter', (await listedRules('Reordering Rules', N.filter)).map(x => num(x.Min)).join(', '), '60');
    await ems.open(PO, S.po3); await press(c, 'Cancel');
  }
  await c.until(PO, S.po3, {'Status': 'Cancelled'}, 90);
}, {limit: 420});
await T.step(13, async c => {
  const N = S.names; await product(c, 'orphan', {'Purchase': 'on', 'Cost': 3}); if (!S.ruleO) { const r = await newRule(c, {'Product': N.orphan, 'Warehouse': B.main, 'Min': 100, 'Max': 100, 'Trigger': 'Manual'}); c.saved('rule', r); S.ruleO = r.rowId; } await c.until(RR, T.need('ruleO'), {'Location': st(), 'To Order': 100}, 120); await sleep(3000);
  await onRule(c, S.ruleO, 'Order'); await c.until(RR, S.ruleO, {'Replenishment Result': /route/i, 'Last Purchase Order': ''}, 90); c.saw((await api.get(RR, S.ruleO, ['Replenishment Result']))['Replenishment Result']); c.eq('purchase lines of the part', (await api.find('Purchase Order Lines', N.orphan, ['Product'])).filter(x => x.Product === N.orphan).length, 0); await ems.reload(); await c.form({'Replenishment Result': /route/i});
}, {limit: 300});
await T.step(14, async c => {
  const N = S.names, name = await ruleName(T.need('ruleG')); if (!S.ruleM) { const r = await newRule(c, {'Product': N.gauge, 'Warehouse': B.main, 'Min': 1, 'Max': 2, 'Trigger': 'Manual'}); c.saved('second rule of the gauge at another place', r); S.ruleM = r.rowId; await c.until(RR, S.ruleM, {'Location': st()}, 60); }
  const both = async view => (await listedRules(view, N.gauge)).map(x => `${num(x.Min)} at ${short(x.Location)}`).sort().join(', ');
  if (!S.moved) { c.eq('two rules for two places', await both('Reordering Rules'), `1 at ${st()}, 20 at ${shelf('shelfB')}`); await sleep(3000); const r = await ems.edit(RR, S.ruleM, {'Location': shelf('shelfB')}); S.moveSays = `${r.ok} ${(r.errors || []).join(' ')} ${(r.messages || []).join(' ')}`; S.moved = true; if (!r.ok) await ems.discard(); }
  c.saw(`moving it to the place of the other rule: ${S.moveSays}`); await sleep(8000); c.eq('rules of the gauge in Reordering Rules, only that of the shelf at the shelf', (await both('Reordering Rules')).split(', ').filter(x => x.endsWith(shelf('shelfB'))).join(', '), `20 at ${shelf('shelfB')}`); c.ok('the moved rule was archived, or the move was refused with a reason', /archive/i.test(await both('Archived')) || (await both('Archived')).startsWith('1 at') || /has a reordering rule for this location already|already exists/i.test(S.moveSays), `${S.moveSays} · Archived: ${await both('Archived')}`);
}, {limit: 360});
await T.step(15, async c => {
  const N = S.names, count = async (view, n) => (await listedRules(view, n)).length, lie = async (id, name, view) => { await ems.open(RR, id, view); await press(c, view === 'Archived' ? 'Unarchive' : 'Archive'); };
  if (S.ruleM && (await listedRules('Reordering Rules', N.gauge)).length > 1) { await lie(S.ruleM, N.gauge, 'Reordering Rules'); await poll(() => count('Reordering Rules', N.gauge), v => v === 1, 60); }
  if (!S.tidy) { await lie(T.need('ruleG'), N.gauge, 'Reordering Rules'); c.eq('rules of the gauge after Archive', await poll(() => count('Reordering Rules', N.gauge), v => v === 0, 60), 0); await sleep(4000); await lie(S.ruleG, N.gauge, 'Archived'); c.eq('rules of the gauge after Unarchive', await poll(() => count('Reordering Rules', N.gauge), v => v === 1, 60), 1); S.tidy = true; await sleep(3000); }
  for (const [k, n] of [['rule', N.filter], ['ruleG', N.gauge], ['ruleN', N.nozzle], ['ruleO', N.orphan]]) { if (await count('Reordering Rules', n)) { await lie(T.need(k), n, 'Reordering Rules'); await poll(() => count('Reordering Rules', n), v => v === 0, 60); await sleep(3000); } c.eq(`${short(n)}: in Reordering Rules, in To Replenish`, `${await count('Reordering Rules', n)}, ${await count('To Replenish', n)}`, '0, 0'); c.ok(`${short(n)}: in Archived`, await count('Archived', n) >= 1); }
}, {limit: 540});
