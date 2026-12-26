const MANY = '6b2ae464ffa867db91c78d4e';
await T.step(10, async c => {
  const N = S.names;
  for (const [key, cost, k, q, at] of [['gauge', 1.5, 'qG', 5, shelf('shelfB')], ['nozzle', 150, 'qN', 4, st()]]) {
    await product(c, key, {'Purchase': 'on', 'Cost': cost}); if (!S[key + 'Price']) { await ems.open('Products', S[key]); await ems.tab('Inventory'); const r = await ems.addRow('Vendors', {'Vendor': N.vendor, 'Unit Price': cost, 'Delivery Lead Time': 3}); c.saved(`vendor of the ${key}`, r); S[key + 'Price'] = r.rowId || true; }
    const id = await stockLine(c, k, {'Product': N[key], 'Location': at}); if (!(await qty(id))) { await typed(c, id, q); await applied(c, id, q); }
  }
  if (!S.ruleG) { const r = await newRule(c, {'Product': N.gauge, 'Warehouse': B.main, 'Location': shelf('shelfB'), 'Min': 20, 'Max': 30, 'Trigger': 'Manual'}); c.saved('rule of the gauge', r); S.ruleG = r.rowId; }
  if (!S.ruleN) { const r = await newRule(c, {'Product': N.nozzle, 'Warehouse': B.main, 'Min': 5, 'Max': 8, 'Trigger': 'Manual'}); c.saved('rule of the nozzle', r); S.ruleN = r.rowId; }
  if (!S.both) {
    await c.until(RR, T.need('ruleG'), {'Location': shelf('shelfB'), 'Route': /^Buy/, 'Vendor': N.vendor, 'On Hand': 5, 'To Order': 25}, 120); await c.until(RR, T.need('ruleN'), {'Location': st(), 'Route': /^Buy/, 'Vendor': N.vendor, 'On Hand': 4, 'To Order': 4}, 120);
    await ems.list(RR, 'To Replenish'); await search(T.name('').trim()); c.eq('rows ticked', await tick([S.ruleG, S.ruleN]), 2); const t = since(), w = await above('Order'); c.saw(`window: ${w.slice(0, 200) || 'none'}`); await agree(); S.both = true; let says = ''; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !(says.includes(N.gauge) && says.includes(N.nozzle)); await sleep(3000)) says = await said(MANY, t, '', /./, 0); c.ok('one message speaks about both', says.includes(N.gauge) && says.includes(N.nozzle), says);
  }
  await c.until(PO, T.need('po2'), {'Untaxed Amount': 997.5, 'Status': /RFQ|Purchase Order/}, 150); await c.lines(PO, S.po2, 'Order Lines', [{'Product': N.filter, 'Quantity': 60}, {'Product': N.gauge, 'Quantity': 25, 'Unit Price': 1.5}, {'Product': N.nozzle, 'Quantity': 4, 'Unit Price': 150}], {secs: 60}); c.eq('requests for the vendor', (await orders()).length, 2);
}, {limit: 600});
await T.step(11, async c => {
  const N = S.names, r = S.rc2 = S.rc2 || await buy(c, T.need('po2')); await done(c, r); await stockIs(c, N.gauge, {[shelf('shelfB')]: [30, 0, 30]}, 90); await stockIs(c, N.nozzle, {[st()]: [8, 0, 8]}, 60); await stockIs(c, N.filter, {[st()]: [81, 0, 81]}, 60);
  for (const k of ['rule', 'ruleG', 'ruleN']) await c.until(RR, T.need(k), {'To Order': zero}, 120);
}, {limit: 420});
