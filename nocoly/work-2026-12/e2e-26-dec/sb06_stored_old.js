// ═══ part 1


// ═══ part 2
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

// ═══ part 3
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
  await ems.open('Orders', T.need('order')); const e = await ems.editRow('Order Lines', await at(N.desk), {'Discount': 150}); const r = await ems.save(); c.saw('line: ' + JSON.stringify(e).slice(0, 150)); c.refused('discount 150 on the line', r, /100/); await ems.discard().catch(() => {});
  await ems.open('Orders', S.order); const p = await ems.press('Apply Discount', {fill: {'Discount Type': 'Global Discount (%)', 'Discount Value': 150}}); c.refused('global 150', p, /cannot be more than 100/i);
  await sleep(3000); c.eq('lines stored', (await api.related('Orders', S.order, 'Order Lines', ['Quantity'])).length, 2); await totals(c, 1010, 97.8, 1107.8);
}, {limit: 240});

// ═══ part 4
const B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const lines = () => api.related('Orders', S.order, 'Order Lines', ['Product', 'Description', 'Subtotal', 'Taxes', 'Discount']);
const totals = (c, u, t, g) => c.until('Orders', S.order, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 75);
const born = async (table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', S.order, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
await T.step(5, async c => {
  await ems.open('Orders', T.need('order')); if ((await lines()).length < 3) c.saved('Apply Discount', await ems.press('Apply Discount', {fill: {'Discount Type': 'Global Discount (%)', 'Discount Value': 10}}));
  await totals(c, 909, 88.02, 997.02); await calm('Orders', S.order); const d = (await lines()).filter(r => num(r.Subtotal) < 0);
  c.eq('discount lines', d.map(r => num(r.Subtotal)).sort((a, b) => a - b).join(' '), '-85 -16'); c.saw('discount lines: ' + d.map(r => `${r.Description} ${r.Subtotal} ${JSON.stringify(r.Taxes)}`).join(' | ').slice(0, 250));
}, {limit: 240});
await T.step(6, async c => {
  const had = (await lines()).map(r => r._rowid); await ems.open('Orders', S.order); c.saved('Apply Discount fixed', await ems.press('Apply Discount', {fill: {'Discount Type': 'Fixed Amount (Whole)', 'Discount Value': 100}}));
  await c.until('Orders', S.order, {'Total': 897.02}, 75); await calm('Orders', S.order); await c.rec('Orders', S.order, {'Untaxed Amount': 817.83, 'Tax': 79.19});
  const add = (await lines()).filter(r => !had.includes(r._rowid)); c.eq('new discount lines', add.length, 2);
  await ems.open('Orders', S.order); let shown = []; for (let i = 0; i < 20 && shown.length < 6; i++) { shown = await ems.rows('Order Lines'); await sleep(600); }
  const want = add.map(r => num(r.Subtotal)), idx = shown.map((r, i) => want.includes(num(r.Subtotal)) ? i + 1 : 0).filter(Boolean).sort((a, b) => b - a); c.eq('rows to delete', idx.length, 2);
  for (const n of idx) await ems.deleteRow('Order Lines', n); c.saved('save', await ems.save()); await totals(c, 909, 88.02, 997.02);
}, {limit: 300});
await T.step(7, async c => {
  await calm('Orders', T.need('order')); await ems.open('Orders', S.order); if ((await api.get('Orders', S.order, ['Status'])).Status !== 'Sales Order') c.saved('Confirm', await ems.press('Confirm'));
  await c.until('Orders', S.order, {'Status': 'Sales Order', 'Invoice Status': 'To Invoice'}, 90); S.delivery = S.delivery || await born('Deliveries');
  await c.until('Transfers', T.need('delivery'), {'Status': /Ready|Waiting/}, 90); await c.lines('Transfers', S.delivery, 'Detailed Operations', [{'Product': N.desk, 'Quantity': 2}], {secs: 60});
  c.eq('operations of the delivery', (await api.related('Transfers', S.delivery, 'Operations', [])).length, 1);
  if (!S.invoice) { await calm('Orders', S.order); await ems.open('Orders', S.order); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.invoice = await born('Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 909, 'Tax': 88.02, 'Total': 997.02}, 90);
  await c.lines('Invoices', S.invoice, 'Lines', [{'Product': N.desk, 'Quantity': 2, 'Discount': 15}, {'Product': N.assembly, 'Quantity': 2}, {'Subtotal': -85}, {'Subtotal': -16}], {secs: 60});
  await c.until('Orders', S.order, {'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 300});

// ═══ part 5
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

// ═══ part 6


// ═══ part 7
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
  await ems.open('Orders', T.need('order')); const e = await ems.editRow('Order Lines', await at(N.desk), {'Discount': 150}); const r = await ems.save(); c.saw('line: ' + JSON.stringify(e).slice(0, 150)); c.refused('discount 150 on the line', r, /100/); await ems.discard().catch(() => {});
  await ems.open('Orders', S.order); const p = await ems.press('Apply Discount', {fill: {'Discount Type': 'Global Discount (%)', 'Discount Value': 150}}); c.refused('global 150', p, /cannot be more than 100/i);
  await sleep(3000); c.eq('lines stored', (await api.related('Orders', S.order, 'Order Lines', ['Quantity'])).length, 2); await totals(c, 1010, 97.8, 1107.8);
}, {limit: 240});

// ═══ part 8


// ═══ part 9
const B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const lines = () => api.related('Orders', S.order, 'Order Lines', ['Product', 'Description', 'Subtotal', 'Taxes', 'Discount']);
const totals = (c, u, t, g) => c.until('Orders', S.order, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 75);
const born = async (table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', S.order, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
await T.step(5, async c => {
  await ems.open('Orders', T.need('order')); if ((await lines()).length < 3) c.saved('Apply Discount', await ems.press('Apply Discount', {fill: {'Discount Type': 'Global Discount (%)', 'Discount Value': 10}}));
  await totals(c, 909, 88.02, 997.02); await calm('Orders', S.order); const d = (await lines()).filter(r => num(r.Subtotal) < 0);
  c.eq('discount lines', d.map(r => num(r.Subtotal)).sort((a, b) => a - b).join(' '), '-85 -16'); c.saw('discount lines: ' + d.map(r => `${r.Description} ${r.Subtotal} ${JSON.stringify(r.Taxes)}`).join(' | ').slice(0, 250));
}, {limit: 240});
await T.step(6, async c => {
  const had = (await lines()).map(r => r._rowid); await ems.open('Orders', S.order); c.saved('Apply Discount fixed', await ems.press('Apply Discount', {fill: {'Discount Type': 'Fixed Amount (Whole)', 'Discount Value': 100}}));
  await c.until('Orders', S.order, {'Total': 897.02}, 75); await calm('Orders', S.order); await c.rec('Orders', S.order, {'Untaxed Amount': 817.83, 'Tax': 79.19});
  const add = (await lines()).filter(r => !had.includes(r._rowid)); c.eq('new discount lines', add.length, 2);
  await ems.open('Orders', S.order); let shown = []; for (let i = 0; i < 20 && shown.length < 6; i++) { shown = await ems.rows('Order Lines'); await sleep(600); }
  const want = add.map(r => num(r.Subtotal)), idx = shown.map((r, i) => want.includes(num(r.Subtotal)) ? i + 1 : 0).filter(Boolean).sort((a, b) => b - a); c.eq('rows to delete', idx.length, 2);
  for (const n of idx) await ems.deleteRow('Order Lines', n); c.saved('save', await ems.save()); await totals(c, 909, 88.02, 997.02);
}, {limit: 300});
await T.step(7, async c => {
  await calm('Orders', T.need('order')); await ems.open('Orders', S.order); if ((await api.get('Orders', S.order, ['Status'])).Status !== 'Sales Order') c.saved('Confirm', await ems.press('Confirm'));
  await c.until('Orders', S.order, {'Status': 'Sales Order', 'Invoice Status': 'To Invoice'}, 90); S.delivery = S.delivery || await born('Deliveries');
  await c.until('Transfers', T.need('delivery'), {'Status': /Ready|Waiting/}, 90); await c.lines('Transfers', S.delivery, 'Detailed Operations', [{'Product': N.desk, 'Quantity': 2}], {secs: 60});
  c.eq('operations of the delivery', (await api.related('Transfers', S.delivery, 'Operations', [])).length, 1);
  if (!S.invoice) { await calm('Orders', S.order); await ems.open('Orders', S.order); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.invoice = await born('Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 909, 'Tax': 88.02, 'Total': 997.02}, 90);
  await c.lines('Invoices', S.invoice, 'Lines', [{'Product': N.desk, 'Quantity': 2, 'Discount': 15}, {'Product': N.assembly, 'Quantity': 2}, {'Subtotal': -85}, {'Subtotal': -16}], {secs: 60});
  await c.until('Orders', S.order, {'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 300});

// ═══ part 10
// ═══ part 2
const B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const lines = () => api.related('Orders', S.order, 'Order Lines', ['Product', 'Description', 'Subtotal', 'Taxes', 'Discount']);
const totals = (c, u, t, g) => c.until('Orders', S.order, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 75);
const born = async (table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', S.order, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
await T.step(5, async c => {
  await ems.open('Orders', T.need('order')); if ((await lines()).length < 3) c.saved('Apply Discount', await ems.press('Apply Discount', {fill: {'Discount Type': 'Global Discount (%)', 'Discount Value': 10}}));
  await totals(c, 909, 88.02, 997.02); await calm('Orders', S.order); const d = (await lines()).filter(r => num(r.Subtotal) < 0);
  c.eq('discount lines', d.map(r => num(r.Subtotal)).sort((a, b) => a - b).join(' '), '-85 -16'); c.saw('discount lines: ' + d.map(r => `${r.Description} ${r.Subtotal} ${JSON.stringify(r.Taxes)}`).join(' | ').slice(0, 250));
}, {limit: 240});
await T.step(6, async c => {
  const before = await lines(), had = before.map(r => r._rowid); await ems.open('Orders', S.order); c.saved('Apply Discount fixed', await ems.press('Apply Discount', {fill: {'Discount Type': 'Fixed Amount (Whole)', 'Discount Value': 100}}));
  await c.until('Orders', S.order, {'Total': 897.02}, 75); await calm('Orders', S.order); await c.rec('Orders', S.order, {'Untaxed Amount': 817.83, 'Tax': 79.19});
  const add = (await lines()).filter(r => !had.includes(r._rowid)); c.eq('new discount lines', add.length, 2); const want = add.map(r => r.Description);
  await ems.open('Orders', S.order); let shown = []; for (let i = 0; i < 20 && shown.length < 6; i++) { shown = await ems.rows('Order Lines'); await sleep(600); }
  const idx = shown.map((r, i) => want.includes(r.Description) ? i + 1 : 0).filter(Boolean).sort((a, b) => b - a); c.saw('second discount: ' + want.join(' | ').slice(0, 160)); c.eq('rows to delete', idx.length, 2);
  for (const n of idx) await ems.deleteRow('Order Lines', n); c.saved('save', await ems.save()); await totals(c, 909, 88.02, 997.02);
}, {limit: 300});
await T.step(7, async c => {
  await calm('Orders', T.need('order')); await ems.open('Orders', S.order); if ((await api.get('Orders', S.order, ['Status'])).Status !== 'Sales Order') c.saved('Confirm', await ems.press('Confirm'));
  await c.until('Orders', S.order, {'Status': 'Sales Order', 'Invoice Status': 'To Invoice'}, 90); S.delivery = S.delivery || await born('Deliveries');
  await c.until('Transfers', T.need('delivery'), {'Status': /Ready|Waiting/}, 90); await c.lines('Transfers', S.delivery, 'Detailed Operations', [{'Product': N.desk, 'Quantity': 2}], {secs: 60});
  c.eq('operations of the delivery', (await api.related('Transfers', S.delivery, 'Operations', [])).length, 1);
  if (!S.invoice) { await calm('Orders', S.order); await ems.open('Orders', S.order); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.invoice = await born('Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 909, 'Tax': 88.02, 'Total': 997.02}, 90);
  await c.lines('Invoices', S.invoice, 'Lines', [{'Product': N.desk, 'Quantity': 2, 'Discount (%)': 15}, {'Product': N.assembly, 'Quantity': 2}, {'Subtotal': -85}, {'Subtotal': -16}], {secs: 60});
  await c.until('Orders', S.order, {'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 300});
