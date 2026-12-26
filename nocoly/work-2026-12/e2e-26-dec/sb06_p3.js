// ═══ part 3
const B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (table) => { for (let i = 0; i < 60; i++) { const r = await api.related('Orders', S.incl, table, []); if (r.length) return r[0]._rowid; await sleep(1500); } };
const line = (c, p, s) => c.lines('Orders', S.incl, 'Order Lines', [{'Product': N.desk, 'Quantity': 1, 'Unit Price': p}], {secs: 45});
await T.step(8, async c => {
  if (!S.incl) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('incl')}); await ems.tab('Order Lines').catch(() => {}); await ems.fill({'Tax Mode': 'Tax Included'}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S.incl = r.rowId; }
  await c.until('Orders', T.need('incl'), {'Untaxed Amount': 500, 'Tax': 50, 'Total': 550}, 75); await calm('Orders', S.incl); await line(c, 550); await c.rec('Orders', S.incl, {'Tax Mode': 'Tax Included', 'Total': 550});
}, {limit: 240});
await T.step(9, async c => {
  await calm('Orders', T.need('incl'));
  if ((await api.get('Orders', S.incl, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.incl); c.saved('line', await ems.editRow('Order Lines', 1, {'Unit Price': 110})); c.saved('save', await ems.save()); await c.until('Orders', S.incl, {'Untaxed Amount': 100, 'Tax': 10, 'Total': 110}, 75); await calm('Orders', S.incl); await ems.open('Orders', S.incl); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Orders', S.incl, {'Status': 'Sales Order', 'Invoice Status': 'To Invoice', 'Untaxed Amount': 100, 'Tax': 10, 'Total': 110}, 90);
  if (!S.inv2) { await calm('Orders', S.incl); await ems.open('Orders', S.incl); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.inv2 = await born('Invoices'); }
  await c.until('Invoices', T.need('inv2'), {'Status': /Draft|Posted/, 'Untaxed Amount': 100, 'Tax': 10, 'Total': 110}, 90);
  if ((await api.get('Invoices', S.inv2, ['Status'])).Status === 'Draft') { await calm('Invoices', S.inv2); await ems.open('Invoices', S.inv2); c.saved('Confirm invoice', await ems.press('Confirm')); }
  await c.until('Invoices', S.inv2, {'Status': 'Posted', 'Untaxed Amount': 100, 'Tax': 10, 'Total': 110, 'Tax Mode': 'Tax Included'}, 90);
  await c.lines('Invoices', S.inv2, 'Items', [{'Account': /^220100/, 'Debit': 110, 'Credit': zero}, {'Account': /^5/, 'Debit': zero, 'Credit': 100}, {'Account': /^470200/, 'Debit': zero, 'Credit': 10}], {secs: 90});
}, {limit: 300});
