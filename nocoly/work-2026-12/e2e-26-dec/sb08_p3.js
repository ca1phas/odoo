S.names = S.names || {cat: T.name('Lighting'), lamp: T.name('lamp'), finish: T.name('Finish'), cdesk: T.name('Choose a desk'), cextra: T.name('Choose an extra'), set: T.name('Desk set')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const quote = async (c, ref, buyer, rows) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': buyer, 'Customer Reference': T.name(ref)}); for (const r of rows) await ems.addRow('Order Lines', r); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
const sets = async (id, q, p, s) => ({});
const setRow = () => rowAt(r => r.Product === P.set);
await T.step(4, async c => {
  if (!S.o) S.o = await quote(c, 'sets', N.buyer, [{'Product': P.set, 'Quantity': 2, 'Combo Choices': [N.desk]}]);
  await sleep(60000); await calm('Orders', S.o); c.saw(brief(await lines(S.o)));
  await ems.open('Orders', S.o); const p = await ems.press('Confirm'); c.saw('Confirm: ' + JSON.stringify(p).slice(0, 400)); await sleep(8000);
  await c.rec('Orders', S.o, {'Status': 'Quotation'});
}, {limit: 260});
await T.step(5, async c => {
  T.need('o'); await calm('Orders', S.o); if ((await lines(S.o)).length < 3) { await ems.open('Orders', S.o); c.saved('choice', await ems.editRow('Order Lines', await setRow(), {'Combo Choices': [N.desk, S.brass]})); c.saved('save', await ems.save()); }
  await totals(c, S.o, 1130, 113, 1243); await calm('Orders', S.o); const l = await lines(S.o); c.saw(brief(l)); c.eq('lines', l.length, 3); const f = n => l.find(r => r.Product === n) || {};
  c.eq('desk', f(N.desk).Subtotal, 973.92); c.eq('desk price', f(N.desk)['Unit Price'], 486.96); c.eq('lamp', f('TEST 26DEC SALES lamp').Subtotal ?? l.find(r => /lamp/.test(r.Product + r.Description))?.Subtotal, 156.08); c.eq('set line', f(P.set).Subtotal, 0);
}, {limit: 260});
await T.step(6, async c => {
  const set = async v => { await calm('Orders', S.o); await ems.open('Orders', S.o); c.saved('line', await ems.editRow('Order Lines', await setRow(), v)); c.saved('save', await ems.save()); await sleep(15000); };
  T.need('o'); await set({'Quantity': 3}); await totals(c, S.o, 1695, 169.5, 1864.5); await calm('Orders', S.o); await totals(c, S.o, 1695, 169.5, 1864.5);
  await set({'Discount': 10}); await totals(c, S.o, 1525.5, 152.55, 1678.05); await calm('Orders', S.o); await totals(c, S.o, 1525.5, 152.55, 1678.05); c.saw(brief(await lines(S.o)));
}, {limit: 280});
