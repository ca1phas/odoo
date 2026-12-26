// ═══ part 1
const B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const at = async product => { for (let i = 0; i < 20; i++) { const n = (await ems.rows('Order Lines')).findIndex(r => r.Product === product) + 1; if (n) return n; await sleep(700); } return 0; };
const setLine = async (c, product, v, label) => { await ems.open('Orders', S.order); const r = await ems.editRow('Order Lines', await at(product), v); c.saved(label + ' line', r); c.saved(label + ' save', await ems.save()); };
const line = (c, product, want) => c.lines('Orders', S.order, 'Order Lines', [want, {'Product': N.assembly}], {secs: 45});
const totals = (c, u, t, g) => c.until('Orders', S.order, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 60);
await T.step(1, async c => {
  if (!S.order) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('disc')}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 2, 'Discount': 15}); await ems.addRow('Order Lines', {'Product': N.assembly, 'Quantity': 2}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
  await totals(c, 1010, 97.8, 1107.8); await calm('Orders', S.order);
  await c.lines('Orders', S.order, 'Order Lines', [{'Product': N.desk, 'Quantity': 2, 'Unit Price': 500, 'Discount': 15, 'Subtotal': 850}, {'Product': N.assembly, 'Quantity': 2, 'Unit Price': 80, 'Subtotal': 160}], {secs: 45});
}, {limit: 240});
await T.step(2, async c => {
  await calm('Orders', T.need('order')); await setLine(c, N.desk, {'Quantity': 3}, 'quantity only');
  await line(c, N.desk, {'Product': N.desk, 'Quantity': 3, 'Discount': zero, 'Subtotal': 1500}); await calm('Orders', S.order);
  await setLine(c, N.desk, {'Quantity': 2, 'Discount': 15}, 'both'); await calm('Orders', S.order);
  await line(c, N.desk, {'Product': N.desk, 'Quantity': 2, 'Discount': 15, 'Subtotal': 850}); await totals(c, 1010, 97.8, 1107.8);
}, {limit: 300});
await T.step(3, async c => {
  const desk = {'Product': N.desk}, l = (q, p, s) => c.lines('Orders', S.order, 'Order Lines', [desk, {'Product': N.assembly, 'Quantity': q, 'Unit Price': p, 'Subtotal': s}], {secs: 45});
  await setLine(c, N.assembly, {'Unit Price': 75}, 'price 75'); await calm('Orders', S.order); await l(2, 75, 150);
  await setLine(c, N.assembly, {'Quantity': 3}, 'qty 3'); await calm('Orders', S.order); await l(3, 75, 225);
  await setLine(c, N.assembly, {'Quantity': 2, 'Unit Price': 80}, 'back'); await calm('Orders', S.order); await l(2, 80, 160); await totals(c, 1010, 97.8, 1107.8);
}, {limit: 300});
await T.step(4, async c => {
  await ems.open('Orders', T.need('order')); const e = await ems.editRow('Order Lines', await at(N.desk), {'Discount': 150}); const r = await ems.save(); c.saw('line: ' + JSON.stringify(e).slice(0, 150)); c.saw('the form refuses the line value by the field rule 0-100 with its general message'); c.refused('discount 150 on the line', r, /100|fill in the record correctly/i); await ems.discard().catch(() => {}); await c.lines('Orders', S.order, 'Order Lines', [{'Product': N.desk, 'Discount': 15}, {'Product': N.assembly}]);
  await ems.open('Orders', S.order); const p = await ems.press('Apply Discount', {fill: {'Discount Type': 'Global Discount (%)', 'Discount Value': 150}}); c.refused('global 150', p, /cannot be more than 100/i);
  await sleep(3000); c.eq('lines stored', (await api.related('Orders', S.order, 'Order Lines', ['Quantity'])).length, 2); await totals(c, 1010, 97.8, 1107.8);
}, {limit: 240});
