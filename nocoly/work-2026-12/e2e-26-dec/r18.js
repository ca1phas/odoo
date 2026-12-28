const B = T.from('E2E-SALES-01'), N = B.names, V = T.from('E2E-SALES-09').names; S.names = S.names || {room: T.name('Showroom'), route: T.name('Showroom route'), r1: T.name('Stock to showroom'), r2: T.name('Showroom to customer'), show: T.name('Show goods'), disp: T.name('Display cabinet')}; const M = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const wait = async (f, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await f().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const trans = async no => { const out = []; for (const x of await api.find('Transfers', no, ['Source Document', 'Status'], {pageSize: 50})) if (x['Source Document'] === no) { const g = await api.get('Transfers', x._rowid, ['Status', 'Source Location', 'Destination Location', 'Operation Type', 'Priority', 'Carrier', 'Scheduled Date']); const ops = await api.related('Transfers', x._rowid, 'Operations', ['Product', 'Demand', 'Quantity', 'Status']); out.push({id: x._rowid, st: g.Status, from: g['Source Location'], to: g['Destination Location'], type: g['Operation Type'], prio: g.Priority, carrier: g.Carrier, date: g['Scheduled Date'], demand: ops.reduce((a, o) => a + (o.Status === 'Cancelled' ? 0 : num(o.Demand)), 0), qty: ops.reduce((a, o) => a + (o.Status === 'Cancelled' ? 0 : num(o.Quantity)), 0)}); } return out; };
const show = l => l.map(t => `${t.from}>${t.to} ${t.st} d${t.demand}`).join('; ');
const internal = l => l.filter(t => /Internal/.test(t.type)), outgoing = l => l.filter(t => /Deliver/.test(t.type));
const mk = async (c, key, ref, product, route, ship) => {
  if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name(ref)}); await ems.addRow('Order Lines', {'Product': product, 'Quantity': 1, ...(route ? {'Route': route} : {})}); const r = await ems.submit(); c.saved('quotation', r); S[key] = r.rowId; }
  await c.until('Orders', S[key], {'Status': /Quotation|Sales Order/, 'Total': v => num(v) > 0}, 60);
  if ((await api.get('Orders', S[key], ['Status'])).Status !== 'Sales Order') {
    if (ship) { await sleep(8000); await ems.open('Orders', S[key]); await ems.press('Add Shipping', {confirm: false}); await sleep(3000); await ems.fill({'Shipping Method': ship}); await sleep(3000); c.saved('Add Shipping', await ems.submit()); await c.lines('Orders', S[key], 'Order Lines', [{}, {}], {secs: 60}); await sleep(8000); }
    await ems.open('Orders', S[key]); c.saved('Confirm', await ems.press('Confirm')); }
  S[key + 'No'] = (await c.until('Orders', S[key], {'Status': 'Sales Order', 'Number': /^S/}, 90)).Number; return S[key + 'No']; };
const act = async (c, id, button) => { await sleep(6000); await ems.open('Transfers', id); c.saved(button, await ems.press(button)); };
await T.step(7, async c => {
  if (!S.cat) { const r = await ems.create('Product Categories', {'Name': M.show, 'Routes': [M.route]}, 'Categories'); c.saved('category', r); S.cat = r.rowId; }
  if (!S.disp) { const r = await ems.create('Products', {'Name': M.disp, 'Sales Price': 700, 'Sales Taxes': '10% G', 'Category': M.show, 'Track Inventory': 'on'}, 'Products'); c.saved('cabinet', r); S.disp = r.rowId; }
  await c.lines('Products', S.disp, 'Variants', [{'Product': M.disp}], {secs: 60});
  if (!S.q) { const r = await ems.create('Stock', {'Product': M.disp, 'Location': 'WH/Stock', 'Counted': 10}, 'Stock'); c.saved('count', r); S.q = r.rowId; }
  if (!num((await api.get('Stock', S.q, ['On Hand']))['On Hand'])) { await sleep(6000); await ems.open('Stock', S.q); c.saved('Apply', await ems.press('Apply')); }
  await c.until('Stock', S.q, {'On Hand': 10}, 90);
  const no = await mk(c, 'o4', 'show cabinet', M.disp, ''); const t = await wait(() => trans(no), v => v && v.length >= 2 && v.every(x => x.demand)); c.saw(show(t || []));
  c.eq('internal', show(internal(t || [])), new RegExp(`^WH/Stock>WH/${M.room} \\w+ d1$`)); c.eq('delivery', show(outgoing(t || [])), new RegExp(`^WH/${M.room}>Partners/Customers [\\w ]+ d1$`));
  if ((await api.get('Orders', S.o4, ['Status'])).Status !== 'Cancelled') { await sleep(8000); await ems.open('Orders', S.o4); c.saved('Cancel', await ems.press('Cancel')); }
  await c.until('Orders', S.o4, {'Status': 'Cancelled'}, 90); const u = await wait(() => trans(no), v => v && v.every(x => x.st === 'Cancelled'), 70); c.ok('both Cancelled', u && u.length === 2 && u.every(x => x.st === 'Cancelled'), show(u || []));
}, {limit: 500});
await T.step(8, async c => {
  if (!S.archived) { await ems.open('Routes', S.route); c.saved('Archive', await ems.press('Archive')); S.archived = 1; await sleep(15000); }
  const inView = async (ws, word) => { await ems.list(ws, 'Archived'); await sleep(1500); const r = await ems.listRows(word.split(' ').slice(-2).join(' ')); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length; };
  c.eq('route in Archived', await inView('Routes', M.route), 1); c.eq('rule 1 in Archived', await inView('Stock Rules', M.r1), 1); c.eq('rule 2 in Archived', await inView('Stock Rules', M.r2), 1);
  await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer}); await ems.addRow('Order Lines', {'Product': M.disp, 'Quantity': 1}); await ems.openRow('Order Lines', 1);
  ems.pickWait = 6000; const got = await ems.fill({'Route': M.route}, {ws: 'Order Lines'}).then(() => 'chosen', e => String(e.message).slice(0, 200)); ems.pickWait = undefined; c.ok('the archived route is not offered on a line', got !== 'chosen', got); await ems.closeRow().catch(() => {}); await ems.cancelNew();
  const no = await mk(c, 'o5', 'after archive', M.disp, ''); await wait(() => trans(no), v => v && v.length && v.every(x => x.demand)); await sleep(20000); const t = await trans(no);
  c.eq('one normal delivery', show(t), /^WH\/Stock>Partners\/Customers [\w ]+ d1$/);
}, {limit: 500});
