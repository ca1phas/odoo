await T.step(3, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if (!S.B) S.B = await transfer(c, 'Delivery Orders', B.customer, [[N.panel, 90]], {'Source Document': T.name('delivery B')});
  await ems.open('Transfers', T.need('B')); if ((await api.get('Transfers', S.B, ['Status'])).Status === 'Draft') await press(c, 'Mark as To Do');
  await c.until('Transfers', S.B, {'Status': 'Ready'}, 90); await linesAre(c, S.B, N.panel, {[shelf('shelfA')]: 50});
  const op = (await api.related('Transfers', S.B, 'Operations', ['Product', 'Demand', 'Status']))[0] || {}; await c.until('Stock Moves', op._rowid, {'Status': 'Partially Available', 'Demand': 90, 'Quantity': 50}, 60);
  await stockIs(c, N.panel, {[shelf('shelfA')]: [150, 150, 0]});
  await ems.reload(); const m = await availability(/missing/); c.ok('Product Availability names the 40 that are missing', /^Not available/.test(m) && m.includes(N.panel) && /\b40 missing/.test(m), m);
}, {limit: 200});
await T.step(4, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if (!S.C) S.C = await transfer(c, 'Delivery Orders', B.customer, [[N.panel, 10]], {'Source Document': T.name('delivery C'), 'Shipping Policy': 'When all products are ready'});
  await c.rec('Transfers', T.need('C'), {'Shipping Policy': 'When all products are ready'}); await ems.open('Transfers', S.C); if ((await api.get('Transfers', S.C, ['Status'])).Status === 'Draft') await press(c, 'Mark as To Do');
  await c.until('Transfers', S.C, {'Status': 'Waiting'}, 90); await linesAre(c, S.C, N.panel, {});
  await ems.reload(); c.eq('Product Availability', await availability(/Not available/i), /^Not available.*10 missing/); const no = (await api.get('Transfers', S.C, ['Reference'])).Reference; c.has('view Waiting Transfers', (await listed('Waiting Transfers', no)).join(', '), no);
}, {limit: 200});
