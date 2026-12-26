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
  const N = S.names, active = async id => (await api.get(RR, id, ['Active'])).Active, flip = async (id, button) => { await ems.open(RR, id, button === 'Archive' ? 'Reordering Rules' : 'Archived'); await press(c, button); await c.until(RR, id, {'Active': button === 'Archive' ? 'off' : 'on'}, 90); await sleep(2500); };
  if (S.ruleM && (await active(S.ruleM)) === 'on') await flip(S.ruleM, 'Archive'); if (!S.turned) { if ((await active(T.need('ruleG'))) === 'on') await flip(S.ruleG, 'Archive'); await flip(S.ruleG, 'Unarchive'); S.turned = true; }
  for (const k of ['rule', 'ruleG', 'ruleN', 'ruleO']) if ((await active(T.need(k))) === 'on') await flip(S[k], 'Archive');
  const all = [N.filter, N.gauge, N.nozzle, N.orphan], view = async v => { await ems.list(RR, v); const r = (await search(T.name('').trim())) || []; return all.filter(n => r.some(x => x.Product === n)).map(short).join(', '); };
  c.eq('own products in Reordering Rules', await view('Reordering Rules'), ''); c.eq('in To Replenish', await view('To Replenish'), ''); c.eq('in Archived', await view('Archived'), all.map(short).join(', '));
}, {limit: 480});
