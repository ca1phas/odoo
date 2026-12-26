S.names = S.names || {cat: T.name('Lighting'), lamp: T.name('lamp'), finish: T.name('Finish'), cdesk: T.name('Choose a desk'), cextra: T.name('Choose an extra'), set: T.name('Desk set')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const quote = async (c, ref, buyer, rows) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': buyer, 'Customer Reference': T.name(ref)}); for (const r of rows) await ems.addRow('Order Lines', r); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
const setRow = () => rowAt(r => r.Product === P.set), lamp = r => /lamp/.test(r.Product) , chair = r => r.Product === N.chair;
const wait = async (label, c, ok) => { let l = []; for (let i = 0; i < 40; i++) { l = await lines(S.o); if (ok(l)) break; await sleep(1500); } c.ok(label, ok(l), brief(l)); await calm('Orders', S.o); };
const choose = async (c, list) => { await calm('Orders', S.o); await ems.open('Orders', S.o); const n0 = await setRow(); await ems.editRow('Order Lines', n0, {'Combo Choices': ''}); c.saved('choice', await ems.editRow('Order Lines', n0, {'Combo Choices': list})); c.saved('save', await ems.save()); await sleep(8000); };
await T.step(7, async c => {
  T.need('o'); await calm('Orders', S.o); if (!(await lines(S.o)).some(lamp)) { await choose(c, [N.desk, S.brass]); await wait('start: the set holds desk and lamp', c, l => l.length === 3 && l.some(lamp)); } await ems.open('Orders', S.o); const n = await rowAt(lamp); await ems.deleteRow('Order Lines', n); c.saved('delete the lamp line', await ems.save()); await sleep(8000);
  await wait('the deleted line comes back', c, l => l.length === 3 && l.some(lamp));
  await choose(c, [N.desk, N.chair]); await wait('chair instead of lamp at 73.04', c, l => l.length === 3 && l.some(r => chair(r) && num(r['Unit Price']) === 73.04) && !l.some(lamp));
  await choose(c, [N.desk, S.brass]); await wait('lamp again at 78.04', c, l => l.length === 3 && l.some(r => lamp(r) && num(r['Unit Price']) === 78.04) && !l.some(chair));
}, {limit: 290});
await T.step(8, async c => {
  await calm('Orders', T.need('o'));
  if ((await api.get('Orders', S.o, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.o); c.saved('line', await ems.editRow('Order Lines', await setRow(), {'Quantity': 2, 'Discount': 0})); c.saved('save', await ems.save()); await sleep(15000); await totals(c, S.o, 1130, 113, 1243); await calm('Orders', S.o); await ems.open('Orders', S.o); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Orders', S.o, {'Status': 'Sales Order', 'Total': 1243}, 90); S.delivery = S.delivery || await born(S.o, 'Deliveries'); await c.until('Transfers', T.need('delivery'), {'Status': /Ready|Waiting/}, 90); await calm('Transfers', S.delivery);
  const ops = await api.related('Transfers', S.delivery, 'Operations', ['Product', 'Demand']); c.eq('to deliver', ops.map(o => `${String(o.Product).replace('TEST 26DEC SALES ', '')} ${num(o.Demand)}`).sort().join(' / '), /^lamp.* 2 \/ oak desk 2$/);
  await ems.open('Orders', S.o); let how = ''; try { const r = await ems.editRow('Order Lines', await setRow(), {'Combo Choices': [N.desk, N.chair]}); how = JSON.stringify(r); const s = await ems.save(); how += JSON.stringify(s); } catch (e) { how = String(e.message).slice(0, 200); } c.saw('trying to change the choices: ' + how.slice(0, 250)); await ems.discard().catch(() => {});
  await sleep(5000); const l = await lines(S.o); c.ok('what the set holds is unchanged', l.length === 3 && l.some(lamp) && !l.some(chair), brief(l));
}, {limit: 290});
