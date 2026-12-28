if (!M.my) { const r = await ems.create('Contacts', {'Name': NM('Klang Trading'), 'Country': 'Malaysia', 'State': 'Selangor'}, 'Contacts'); M.my = r.rowId; keep(); }
if (!M.sg) { const r = await ems.create('Contacts', {'Name': NM('Changi Trading'), 'Country': 'Singapore'}, 'Contacts'); M.sg = r.rowId; keep(); }
if (!M.adv) { const r = await ems.create('Products', {'Name': NM('advice'), 'Product Type': 'Service', 'Sales': 'on', 'Unit': 'Units', 'Sales Price': 500, 'Sales Taxes': '8% S'}, 'Products'); M.adv = r.rowId; keep(); }
const v = await poll(() => api.related('Products', M.adv, 'Variants', []), x => x.length, 60); log('customers and product', M.my, M.sg, M.adv, 'variants', v.length);
for (const k of ['a', 'b', 'c']) if (!M[k]) { M[k] = await draft(ems, NM('Klang Trading'), NM('advice')); keep(); log('draft', k, clock()); }
