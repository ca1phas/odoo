// a product of this flow in the category Workshop; its variant is waited for
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': N[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(N[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': N[key]}], {secs: 90}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
// a bill of materials: head, components [[name, quantity], …], operations [{…}, …]
const bill = async (c, key, name, ref, components, operations = []) => {
  if (!S[key]) { await ems.startNew('Bills of Materials', 'Bills of Materials'); await ems.fill({'Product': name, 'Reference': ref}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); const r = await ems.submit(); c.saved(`bill ${ref}`, r); S[key] = r.rowId; }
  const have = (await api.related('Bills of Materials', T.need(key), 'Components', ['Component'])).map(r => r.Component), ops = (await api.related('Bills of Materials', S[key], 'Operations', ['Operation'])).map(r => r.Operation); await ems.open('Bills of Materials', S[key]);
  for (const [p, q] of components) if (!have.includes(p)) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) if (!ops.includes(o.Operation)) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o));
  await c.rec('Bills of Materials', S[key], {'Product': name, 'Reference': ref, 'Quantity': 1, 'Unit': 'Units', 'Active': 'on', 'BoM Type': 'Manufacture this product'}); await c.lines('Bills of Materials', S[key], 'Components', components.map(([p, q]) => ({'Component': p, 'Quantity': q, 'Unit': 'Units'})), {exact: true, secs: 40});
};
