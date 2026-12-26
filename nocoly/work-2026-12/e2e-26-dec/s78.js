const stamp = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const LISTS = [['Contact Tags', 'Contact Tags', 'Name', N.label, {'Color': 'No color', 'Active': 'on'}], ['Product Tags', 'Product Tags', 'Name', N.mark, {'Color': 'No color', 'Sequence': 10, 'Active': 'on'}],
  ['Units & Packagings', 'Units & Packagings', 'Unit Name', N.piece, {'Contains': 1, 'Active': 'on'}], ['Attributes', 'Attributes', 'Attribute', N.finish, {'Display Type': /\w/, 'Variant Creation': 'Instantly', 'Active': 'on'}]];
await T.step(7, async c => {
  for (const [ws, view, col, name] of LISTS) if (!(await one(name, ws, col)).length) await imp(ws, view, csv(`${ws.split(' ')[0]}-${col.split(' ')[0]}.csv`, [[col], [name]]), 'imp-' + ws.split(' ')[0]);
  for (const [ws, view, col, name, want] of LISTS) { const r = await wait(name, ws, col); c.eq('one in ' + ws, r.length, 1); S['r' + ws] = r[0]._rowid; const v = await c.until(ws, r[0]._rowid, want, 60); c.saw(ws + ' ' + JSON.stringify(v).slice(0, 110)); }
}, {limit: 235});
