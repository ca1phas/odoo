await T.step(1, async c => {
  const B = T.from('E2E-WMS-01').names; if (!S.names) S.names = {panel: T.name('panel'), courierCharge: T.name('Courier charge'), courier: T.name('Courier')}; const N = S.names;
  await product(c, 'panel', {'Cost': 8, 'Sales Price': 20, 'Weight': 0.5});
  if (!S.receipt) S.receipt = await transfer(c, 'Receipts', B.supplier, [[N.panel, 150]], {'Source Document': T.name('delivery note 03')});
  if ((await api.get('Transfers', T.need('receipt'), ['Status'])).Status !== 'Done') {
    await ems.open('Transfers', S.receipt); await press(c, 'Mark as To Do'); await c.until('Transfers', S.receipt, {'Status': 'Ready'}, 60); await ems.reload();
    await editLine(c, 'Detailed Operations', 'Stock Move Lines', N.panel, {'To': shelf('shelfA')}); await press(c, 'Validate');
  }
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 90); await stockIs(c, N.panel, {[shelf('shelfA')]: [150, 0, 150]}); await c.until('Product Variants', S.panelV, {'On Hand': 150}, 60);
}, {limit: 300});
await T.step(2, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if (!S.A) S.A = await transfer(c, 'Delivery Orders', B.customer, [[N.panel, 100]], {'Source Document': T.name('delivery A')});
  await ems.open('Transfers', T.need('A')); if ((await api.get('Transfers', S.A, ['Status'])).Status === 'Draft') await press(c, 'Mark as To Do');
  await c.until('Transfers', S.A, {'Status': 'Ready'}, 90); await c.lines('Transfers', S.A, 'Detailed Operations', [{'Product': N.panel, 'Quantity': 100, 'From': shelf('shelfA')}], {secs: 60});
  await stockIs(c, N.panel, {[shelf('shelfA')]: [150, 100, 50]}); await c.until('Product Variants', S.panelV, {'On Hand': 150, 'Forecasted': 50}, 60);
  await ems.reload(); c.eq('Product Availability', await availability(/Available/), 'Available');
}, {limit: 200});
