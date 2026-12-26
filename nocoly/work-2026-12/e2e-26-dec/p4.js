const N = S.names, full = `[${S.code}] ${N.shirt} (L, Blue)`;
const active = async () => (await api.find('Product Variants', '', ['Variant Values', 'Active'], {where: {'Product': S.shirt}})).filter(x => x['Variant Values'] && /1|true|on|yes/i.test(x.Active));
const locked = async f => { const it = await ems.item(f); return (await it.loc.locator('.controlDisabled, .hap-select-disabled, input:disabled').count()) > 0 || (await ems.state(f)).readonly; };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
await T.step(9, async c => {
  if (!S.fabric) { const r = await ems.create('Attributes', {'Attribute': N.fabric, 'Display Type': 'Radio'}, 'Attributes'); c.saved('fabric', r); S.fabric = r.rowId; await ems.open('Attributes', S.fabric); await ems.tab('Attribute Values'); c.saved('Cotton', await ems.addRow('Attribute Values', {'Value': 'Cotton'})); }
  const before = (await active()).map(x => x._rowid).sort().join();
  if (!S.third) { await ems.open('Products', S.shirt); await ems.tab('Attributes & Variants'); c.saved('third line', await ems.addRow('Attributes', {'Attribute': N.fabric, 'Values': ['Cotton']})); S.third = true; }
  await sleep(60000); const a = await active(); c.eq('still the same six', a.map(x => x._rowid).sort().join(), before); c.ok('no Cotton in the names', a.length === 6 && !/Cotton/.test(JSON.stringify(a)), a.map(x => x['Variant Values']).join(' / '));
  await c.until('Product Variants', S.lb, {'Display Name': full, 'Barcode': S.bar, 'On Hand': 2}, 30);
}, {limit: 240});
await T.step(10, async c => {
  await ems.open('Products', S.shirt); await ems.tab('Attributes & Variants'); const r = await ems.addRow('Attributes', {'Attribute': N.fabric}); c.refused('line without Values', r, /Values/i); await ems.discard().catch(() => {}); await ems.closeRow().catch(() => {});
  const lines = await api.related('Products', S.shirt, 'Attributes', ['Attribute']); c.eq('lines stored', lines.length, 3);
  await ems.open('Product Attribute Lines', lines.find(x => x.Attribute === N.size)._rowid); c.ok('attribute of the saved line grey', await locked('Attribute'), 'can be changed');
  await ems.open('Attributes', S.size); const b = await names(); c.ok('no Archive while in use', !b.includes('Archive'), b.join()); c.ok('Variant Creation grey', await locked('Variant Creation'), 'open');
  const s = (await api.related('Attributes', S.size, 'Attribute Values', ['Value'])).find(x => x.Value === 'S'); await ems.open('Attribute Values', s._rowid); c.ok('attribute of the value S grey', await locked('Attribute'), 'open');
}, {limit: 200});
