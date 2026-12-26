await T.step(1, async c => {
  S.names = S.names || {vendor: T.name('Filter vendor'), filter: T.name('filter'), gauge: T.name('gauge'), nozzle: T.name('nozzle'), orphan: T.name('orphan part')}; const N = S.names;
  if (!S.vendor) { const r = await ems.create('Contacts', {'Name': N.vendor, 'Country': 'Malaysia'}, 'Vendors'); c.saved('vendor', r); S.vendor = r.rowId; }
  await product(c, 'filter', {'Purchase': 'on', 'Cost': 6, 'Packagings': B.carton}); if (!S.price) { await ems.open('Products', S.filter); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': N.vendor, 'Unit Price': 6, 'Delivery Lead Time': 3}); c.saved('vendor of the filter', r); S.price = r.rowId || true; }
  const q = await stockLine(c, 'qF', {'Product': N.filter, 'Location': st()}); if (!(await qty(q))) { await typed(c, q, 5); await applied(c, q, 5); }
  if (!S.rule) { const r = await newRule(c, {'Product': N.filter, 'Warehouse': B.main, 'Min': 10, 'Max': 40, 'Trigger': 'Manual'}); c.saved('rule', r); c.eq('Location filled in by the form', r.at, st()); S.rule = r.rowId; }
  await c.until(RR, T.need('rule'), {'Location': st(), 'Route': /^Buy/, 'Vendor': N.vendor, 'On Hand': 5, 'Forecast': 5, 'To Order': 35, 'Deadline': today, 'Trigger': 'Manual'}, 120);
}, {limit: 420});
await T.step(2, async c => {
  const N = S.names, id = T.need('rule'), name = await ruleName(id), base = {'Product': N.filter, 'Warehouse': B.main, 'Trigger': 'Manual'}, mins = async view => (await listedRules(view, N.filter)).map(x => num(x.Min)).sort().join(', ');
  c.refused('Min above Max', await newRule(c, {...base, 'Min': 50, 'Max': 40}), /Min must be less than or equal to Max/); await ems.cancelNew(); c.refused('a second rule for the same product and place', await newRule(c, {...base, 'Min': 1, 'Max': 2}), /has a reordering rule for this location already|rule already exists/i); await ems.cancelNew();
  c.saw('the flow expected the second rule to be saved and then archived by itself; the form refuses it at once now and says where to change the first one, as in Odoo (one rule per product and location)'); c.eq('Min of the rules in Reordering Rules', await mins('Reordering Rules'), '10');
  // an archived rule cannot come back while another one stands at its place
  if (!S.second) { await ems.open(RR, id); await press(c, 'Archive'); c.eq('Min of the rules in Archived', await poll(() => mins('Archived'), v => v === '10', 60), '10'); const r = await newRule(c, {...base, 'Min': 1, 'Max': 2}); c.saved('another rule once the first is archived', r); S.second = r.rowId; }
  if ((await mins('Reordering Rules')) === '1') {
    const two = await ruleName(T.need('second')); await ems.open(RR, id, 'Archived'); await sleep(3000); const u = since(); await press(c, 'Unarchive'); c.has('Unarchive is refused with the other rule named', await said(BACK, u, name, new RegExp(two), 60), two); c.eq('Min of the rules in Reordering Rules', await mins('Reordering Rules'), '1');
    await ems.open(RR, S.second); await press(c, 'Archive'); await poll(() => mins('Reordering Rules'), v => v === '', 60); await sleep(4000); await ems.open(RR, id, 'Archived'); await press(c, 'Unarchive'); c.eq('Min of the rules in Reordering Rules at the end', await poll(() => mins('Reordering Rules'), v => v === '10', 60), '10'); c.eq('Min of the rules in Archived at the end', await mins('Archived'), '1');
  }
  await ems.open(RR, id); const s = await ems.state('Product'); c.ok('Product of a saved rule is closed', s.shown && s.readonly, JSON.stringify(s)); await c.rec(RR, id, {'Min': 10, 'Max': 40});
}, {limit: 480});
await T.step(3, async c => {
  const N = S.names, id = T.need('rule'); if (!S.po1) { c.saved('Multiple', await ems.edit(RR, id, {'Multiple': B.carton})); await sleep(3000); await onRule(c, id, 'Refresh Replenishment', {'To Order': 36, 'Multiple': B.carton}); const v = await listedRules('To Replenish', N.filter); c.eq('rules in To Replenish', v.map(x => `${num(x['To Order'])}`).join(', '), '36'); }
}, {limit: 240});
await T.step(4, async c => {
  const N = S.names, id = T.need('rule'); if (!S.po1) { await onRule(c, id, 'Order'); const no = await poll(async () => (await api.get(RR, id, ['Last Purchase Order']))['Last Purchase Order'], undefined, 120); S.po1 = no && await poOf(no); S.po1no = no; }
  await c.until(PO, T.need('po1'), {'Vendor': N.vendor, 'Status': /RFQ/, 'Deliver To': `${B.main}: Receipts`, 'Untaxed Amount': 216}, 90); await c.lines(PO, S.po1, 'Order Lines', [{'Product': N.filter, 'Quantity': 36, 'Unit Price': 6, 'Unit': 'Units'}], {secs: 60}); c.eq('requests for the vendor', (await orders()).length, 1);
  await onRule(c, id, 'Refresh Replenishment', {'Last Purchase Order': S.po1no, 'Forecast': 41, 'To Order': zero}); await ems.reload(); const b = await names(); c.ok('no Order any more', !b.includes('Order'), b.join(', '));
}, {limit: 300});
await T.step(5, async c => {
  const r = S.rc1 = S.rc1 || await buy(c, T.need('po1')); await done(c, r); await c.until(TR, r, {'Destination Location': st()}, 30); await inAll(c, 'filter', 41, 246); await c.until(RR, T.need('rule'), {'On Hand': 41, 'Forecast': 41, 'To Order': zero}, 90);
}, {limit: 360});
