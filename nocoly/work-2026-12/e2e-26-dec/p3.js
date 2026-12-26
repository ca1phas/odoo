const C = T.from('E2E-MASTER-01').names, V = T.from('E2E-MASTER-02').names, N = S.names;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const born = async (ws, id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related(ws, id, table, []).catch(() => [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
await T.step(10, async c => {
  if (!S.five) { await ems.open('Orders', T.need('so')); await ems.editRow('Order Lines', 1, {'Quantity': 5}); c.saved('quantity 5', await ems.save()); S.five = true; }
  await c.until('Orders', S.so, {'Untaxed Amount': 125, 'Tax': 12.5, 'Total': 137.5}, 75);
  await c.until('Products', S.jar, {'Sold': 5, 'Forecasted': 15}, 90);
  S.delivery = S.delivery || await born('Orders', S.so, 'Deliveries'); await c.lines('Transfers', T.need('delivery'), 'Operations', [{'Demand': 5}], {secs: 75});
  if ((await api.get('Transfers', S.delivery, ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.delivery); c.eq('Picking Instructions', await ems.value('Picking Instructions'), /ring before delivery/); await press(c, 'Validate'); }
  await c.until('Transfers', S.delivery, {'Status': 'Done'}, 90); await c.until('Products', S.jar, {'On Hand': 15}, 90);
}, {limit: 240});
await T.step(11, async c => {
  if (!S.invoice) { await ems.open('Orders', T.need('so')); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.invoice = await born('Orders', S.so, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Total': 137.5}, 90);
  if ((await api.get('Invoices', S.invoice, ['Status'])).Status === 'Draft') { await sleep(6000); await ems.open('Invoices', S.invoice); await press(c, 'Confirm'); }
  await c.until('Invoices', S.invoice, {'Status': 'Posted', 'Untaxed Amount': 125, 'Tax': 12.5, 'Total': 137.5}, 90);
  await c.lines('Invoices', S.invoice, 'Lines', [{'Quantity': 5, 'Unit Price': 25}], {secs: 30}); await c.until('Products', S.jar, {'Sold': 5}, 30);
}, {limit: 240});
await T.step(12, async c => {
  if (!S.raised) { c.saved('new price and cost', await ems.edit('Products', S.jar, {'Sales Price': 27.5, 'Cost': 11})); S.raised = true; }
  await c.until('Product Variants', S.jarV, {'Cost': 11}, 75);
  await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': C.co}); await sleep(2000); await ems.addRow('Order Lines', {'Product': N.jar, 'Quantity': 1}); await sleep(5000);
  const ws = (await ems.item('Order Lines')).c.dataSource; await ems.openRow('Order Lines', 1); c.eq('price offered', await ems.value('Unit Price', {ws}), /27\.50?/); await ems.closeRow(); await ems.cancelNew();
  await c.lines('Orders', S.so, 'Order Lines', [{'Unit Price': 25}], {secs: 10});
  let v = []; for (let i = 0; i < 40 && !v.length; i++) { v = await api.find('Valuation Adjustments', '', ['Quantity', 'Old Unit Cost', 'New Unit Cost', 'Adjustment', 'Done By'], {where: {'Product': S.jarV}}); if (!v.length) await sleep(1500); }
  c.eq('new adjustment lines', v.length, 1); const a = v[0] || {}; c.eq('quantity', a['Quantity'], 15); c.eq('old cost', a['Old Unit Cost'], 10); c.eq('new cost', a['New Unit Cost'], 11); c.eq('adjustment', a['Adjustment'], 15); c.ok('done by', /Travis/.test(JSON.stringify(a['Done By'])), JSON.stringify(a['Done By']).slice(0, 80));
  await c.until('Products', S.jar, {'Total Value': 165}, 75);
  const lg = (await api.log('Products', S.jar)).map(e => e.what || '').join('\n');
  for (const [f, o, n] of [['Sales Price', '25', '27.5'], ['Cost', '10', '11']]) c.ok('log names ' + f, new RegExp('"name":"' + f + '".{0,200}?"oldValue":"' + o + '(\\.0+)?".{0,200}?"newValue":"' + n.replace('.', '\\.') + '0*(\\.0+)?"').test(lg), (lg.match(new RegExp('"name":"' + f + '".{0,160}')) || ['not in the log'])[0]);
}, {limit: 240});
await T.step(13, async c => {
  if (!S.repl) { S.had = (await api.find('Purchase Orders', '', ['Status'], {where: {'Vendor': T.from('E2E-MASTER-02').ven}, pageSize: 100})).map(x => x._rowid); await ems.open('Product Variants', T.need('jarV')); await press(c, 'Replenish', {fill: {'Replenish: Quantity': 12, 'Replenish: Warehouse': 'Shah Alam Warehouse'}}); S.repl = true; }
  let po; for (let i = 0; i < 50 && !po; i++) { po = (await api.find('Purchase Orders', '', ['Status'], {where: {'Vendor': S.vend || T.from('E2E-MASTER-02').ven}, pageSize: 100})).find(x => !S.had.includes(x._rowid) && x._rowid !== S.po); if (!po) await sleep(1500); }
  c.ok('a request to the vendor was made', !!po, 'none'); S.po2 = po && po._rowid;
  await c.lines('Purchase Orders', T.need('po2'), 'Order Lines', [{'Product': new RegExp(N.jar + '$'), 'Quantity': 12, 'Unit Price': 9}], {secs: 45});
  await c.until('Products', S.jar, {'Forecasted': 15}, 20);
  if (!/Cancel/.test((await api.get('Purchase Orders', S.po2, ['Status'])).Status)) { await ems.open('Purchase Orders', S.po2); await press(c, 'Cancel'); }
  await c.until('Purchase Orders', S.po2, {'Status': 'Cancelled'}, 60);
}, {limit: 240});
