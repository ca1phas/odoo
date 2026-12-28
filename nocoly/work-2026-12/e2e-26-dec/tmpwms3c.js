await T.step(5, async c => {
  const N = S.names, A = shelf('shelfA'); await ems.open('Transfers', T.need('A'));
  if ((await api.get('Transfers', S.A, ['Status'])).Status !== 'Waiting') await press(c, 'Unreserve'); await c.until('Transfers', S.A, {'Status': 'Waiting'}, 60); await linesAre(c, S.A, N.panel, {});
  await ems.open('Transfers', T.need('B')); await press(c, 'Check Availability'); await linesAre(c, S.B, N.panel, {[A]: 90}, 90); await c.until('Transfers', S.B, {'Status': 'Ready'}, 30);
  await ems.open('Transfers', S.A); await press(c, 'Check Availability'); await linesAre(c, S.A, N.panel, {[A]: 60}, 90); await c.until('Transfers', S.A, {'Status': 'Ready'}, 60);
  await stockIs(c, N.panel, {[A]: [150, 150, 0]}); await ems.list('Stock', 'Reserved Stock'); const r = (await search(N.panel)).filter(x => x.Product === N.panel); c.ok('the view Reserved Stock lists the line', r.length === 1 && num(r[0].Reserved) === 150, JSON.stringify(r).slice(0, 200));
}, {limit: 300});
await T.step(6, async c => {
  const N = S.names;
  if (!S.courierCharge) { await fresh('Products', 'Products'); await ems.fill({'Name': N.courierCharge}); await choose({'Product Type': 'Service'}); await ems.fill({'Sales Price': 12}); const r = await ems.submit(); c.saved('service', r); S.courierCharge = r.rowId; }
  await c.rec('Products', T.need('courierCharge'), {'Product Type': 'Service', 'Sales Price': 12}); await c.lines('Products', S.courierCharge, 'Variants', [{}], {secs: 60});
  if (!S.courier) { await fresh('Delivery Methods', 'All'); await ems.fill({'Delivery Method': N.courier}); await choose({'Provider': 'Fixed Price'}); await ems.fill({'Fixed Price': 12, 'Delivery Product': N.courierCharge, 'Tracking Link': 'https://example.com/t/<shipmenttrackingnumber>'}); const r = await ems.submit(); c.saved('delivery method', r); S.courier = r.rowId; }
  await c.rec('Delivery Methods', T.need('courier'), {'Provider': 'Fixed Price', 'Fixed Price': 12, 'Delivery Product': N.courierCharge, 'Tracking Link': 'https://example.com/t/<shipmenttrackingnumber>'});
  c.saved('carrier of A', await ems.edit('Transfers', T.need('A'), {'Carrier': N.courier})); c.saved('carrier of B', await ems.edit('Transfers', T.need('B'), {'Carrier': N.courier, 'Tracking Reference': 'UW123'}));
  await c.until('Transfers', S.B, {'Tracking URL': 'https://example.com/t/UW123'}, 60); await sleep(5000); await c.rec('Transfers', S.A, {'Carrier': N.courier, 'Tracking Reference': '', 'Tracking URL': ''});
}, {limit: 300});
