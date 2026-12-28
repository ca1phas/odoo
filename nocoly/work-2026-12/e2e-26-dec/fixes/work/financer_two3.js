const two = await ems.twin();
try {
  const n0 = (await ids(O, S.dpOrder, 'Invoices')).length;
  await pair(two, O, S.dpOrder, undefined, 'Down Payment', e => e.fill({'Down Payment Type': 'Percentage', 'Down Payment Value': 30}));
  await poll(() => ids(O, S.dpOrder, 'Invoices'), l => l.length > n0); await sleep(12000);
  const l = await api.related(O, S.dpOrder, 'Invoices', ['Number', 'Status', 'Type', 'Untaxed Amount']); log('invoices', n0, '->', l.length, JSON.stringify(l.map(x => [x.Number, x.Status, x.Type])));
  log('lines', JSON.stringify((await api.related(O, S.dpOrder, 'Order Lines', ['Product', 'Quantity', 'Description', 'Display Type'])).map(x => [x.Description || x.Product, x.Quantity, x['Display Type']])).slice(0, 500));
} finally { await two.page.close(); }
