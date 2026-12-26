// ═══ part 1
S.names = S.names || {cat: T.name('Lighting'), lamp: T.name('lamp'), finish: T.name('Finish'), cdesk: T.name('Choose a desk'), cextra: T.name('Choose an extra'), set: T.name('Desk set')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const quote = async (c, ref, buyer, rows) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': buyer, 'Customer Reference': T.name(ref)}); for (const r of rows) await ems.addRow('Order Lines', r); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
await T.step(1, async c => {
  if (!S.cat) { const r = await ems.create('Product Categories', {'Name': P.cat}, 'Categories'); c.saved('category', r); S.cat = r.rowId; }
  if (!S.finish) { const r = await ems.create('Attributes', {'Attribute': P.finish}, 'Attributes'); c.saved('attribute', r); S.finish = r.rowId; }
  if ((await api.related('Attributes', S.finish, 'Attribute Values', ['Value'])).length < 2) { await ems.open('Attributes', S.finish); c.saved('White', await ems.addRow('Attribute Values', {'Value': 'White'})); c.saved('Brass', await ems.addRow('Attribute Values', {'Value': 'Brass', 'Default Extra Price': 15})); const sv = await ems.save().catch(e => ({e: e.message})); }
  if (!S.lamp) { const r = await ems.create('Products', {'Name': P.lamp, 'Sales Price': 60, 'Cost': 30, 'Sales Taxes': '10% G', 'Unit': 'Units', 'Invoicing Policy': 'Ordered quantities', 'Weight': 1, 'Track Inventory': 'on', 'Category': P.cat}, 'Products'); c.saved('lamp', r); S.lamp = r.rowId; }
  if (!(await api.related('Products', S.lamp, 'Attributes', ['Attribute'])).length) { await ems.open('Products', S.lamp); await ems.tab('Attributes & Variants'); c.saved('finish on the lamp', await ems.addRow('Attributes', {'Attribute': P.finish, 'Values': ['White', 'Brass']})); await ems.save().catch(() => {}); }
  let v = []; for (let i = 0; i < 60; i++) { v = []; for (const r of await api.related('Products', S.lamp, 'Variants', [])) { const g = await api.get('Product Variants', r._rowid, ['Variant Values', 'Display Name', 'Sales Price', 'Active']); if (g['Variant Values'] && g.Active !== 'off') v.push({...g, _rowid: r._rowid}); } if (v.length === 2) break; await sleep(1500); }
  c.saw('the lamp without finish stands archived beside them, as in Odoo'); c.eq('variants in use', v.length, 2);
  const w = v.find(x => x['Variant Values'] === 'White'), b = v.find(x => x['Variant Values'] === 'Brass'); S.white = w['Display Name']; S.brass = b['Display Name']; S.whiteV = w._rowid; S.brassV = b._rowid;
  await c.until('Product Variants', S.whiteV, {'Sales Price': 60}, 60); await c.until('Product Variants', S.brassV, {'Sales Price': 75}, 60);
  for (const k of ['white', 'brass']) { if (!S[k + 'Q']) { const r = await ems.create('Stock', {'Product': S[k], 'Location': 'WH/Stock', 'Counted': 20}, 'Stock'); c.saved('stock ' + k, r); S[k + 'Q'] = r.rowId; }
    if (!num((await api.get('Stock', S[k + 'Q'], ['On Hand']))['On Hand'])) { await ems.open('Stock', S[k + 'Q']); c.saved('Apply ' + k, await ems.press('Apply')); } await c.until('Stock', S[k + 'Q'], {'On Hand': 20}, 90); }
}, {limit: 280});
await T.step(2, async c => {
  for (const [k, items, price] of [['cdesk', [[N.desk]], 500], ['cextra', [[N.chair], [S.brass, 5]], 75]]) {
    if (!S[k]) { const r = await ems.create('Product Combos', {'Combo Choice Name': P[k]}, 'All'); c.saved(k, r); S[k] = r.rowId; }
    const have = (await api.related('Product Combos', S[k], 'Combo Items', ['Product Variant'])).map(x => x['Product Variant']);
    if (have.length < items.length) { await ems.open('Product Combos', S[k]); for (const [p, more] of items) if (!have.includes(p)) c.saved('item ' + k, await ems.addRow('Combo Items', {'Product Variant': p, ...(more ? {'Extra Price Surcharge': more} : {})})); await ems.save().catch(() => {}); }
    await c.until('Product Combos', S[k], {'Combo Price': price}, 75); }
  if (!S.set) { const r = await ems.create('Products', {'Name': P.set, 'Product Type': 'Combo', 'Sales Price': 560, 'Combo Choices': [P.cdesk, P.cextra]}, 'Products'); c.saved('set', r); S.set = r.rowId; } c.saw('the flow gives the set Sales Taxes 10% G, but a combo has no tax field, as in Odoo (addons/account/views/product_view.xml: invisible for type combo): the taxes come from its products');
  await c.lines('Products', S.set, 'Combo Choices', [{'Combo Choice Name': P.cdesk}, {'Combo Choice Name': P.cextra}], {secs: 30}); await c.lines('Products', S.set, 'Variants', [{'Product': P.set}], {secs: 60});
}, {limit: 280});

// ═══ part 2
S.names = S.names || {cat: T.name('Lighting'), lamp: T.name('lamp'), finish: T.name('Finish'), cdesk: T.name('Choose a desk'), cextra: T.name('Choose an extra'), set: T.name('Desk set')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const quote = async (c, ref, buyer, rows) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': buyer, 'Customer Reference': T.name(ref)}); for (const r of rows) await ems.addRow('Order Lines', r); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
await T.step(3, async c => {
  const rows = () => [{'Product': S.brass, 'Quantity': 2}, {'Product': S.white, 'Quantity': 1}];
  if (!S.q1) S.q1 = await quote(c, 'lamps', N.buyer, rows());
  await totals(c, S.q1, 210, 21, 231); await c.lines('Orders', S.q1, 'Order Lines', [{'Product': S.brass, 'Subtotal': 150}, {'Product': S.white, 'Subtotal': 60}], {secs: 30});
  if (!S.rule) { await ems.open('Pricelists', D.dealerPrices); await ems.addRow('Rules', {'Product': P.lamp, 'Variant': S.brass, 'Apply': 'Fixed Price', 'Fixed Price': 70}); c.saved('rule', await ems.save()); S.rule = 1; }
  await sleep(10000);
  if (!S.q2) S.q2 = await quote(c, 'lamps dealer', N.dealer, rows());
  await totals(c, S.q2, 200, 20, 220); await calm('Orders', S.q2); await totals(c, S.q2, 200, 20, 220); await c.lines('Orders', S.q2, 'Order Lines', [{'Product': S.brass, 'Subtotal': 140}, {'Product': S.white, 'Subtotal': 60}], {secs: 30});
}, {limit: 280});

// ═══ part 3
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

// ═══ part 4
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
// a user changes the choice in the open line: a click in the list takes the old one off and puts the new one on
const choose = async (c, off, on) => { await calm('Orders', S.o); await ems.open('Orders', S.o); await ems.openRow('Order Lines', await setRow()); const it = await ems.item('Combo Choices', {ws: 'Order Lines'}); await it.loc.locator('input').first().focus(); await ems.page.keyboard.press('ArrowDown'); await sleep(2000);
  const drop = ems.page.locator('.hap-select-dropdown:visible').last(); for (const w of [off, on]) { await drop.getByText(new RegExp('Choose an extra: .*' + w.replace(/[()]/g, '\\$&'))).first().click(); await sleep(900); }
  await ems.page.keyboard.press('Tab'); await ems.page.locator('.hap-modal:visible, .childTableRowDetailDialog:visible').last().getByText('Sequence', {exact: true}).last().click().catch(() => {}); await sleep(800); await ems.closeRow(); c.saved('save', await ems.save()); await sleep(8000); };
await T.step(7, async c => {
  T.need('o'); await calm('Orders', S.o); if (!(await lines(S.o)).some(lamp)) { await choose(c, N.chair, S.brass); await wait('start: the set holds desk and lamp', c, l => l.length === 3 && l.some(lamp)); } await ems.open('Orders', S.o); const n = await rowAt(lamp); await ems.deleteRow('Order Lines', n); c.saved('delete the lamp line', await ems.save()); await sleep(8000);
  await wait('the deleted line comes back with its price', c, l => l.length === 3 && l.some(r => lamp(r) && num(r['Unit Price']) === 78.04 && num(r.Subtotal) > 0));
  await choose(c, S.brass, N.chair); await wait('chair instead of lamp at 73.04', c, l => l.length === 3 && l.some(r => chair(r) && num(r['Unit Price']) === 73.04) && !l.some(lamp));
  await choose(c, N.chair, S.brass); await wait('lamp again at 78.04', c, l => l.length === 3 && l.some(r => lamp(r) && num(r['Unit Price']) === 78.04) && !l.some(chair));
}, {limit: 290});
await T.step(8, async c => {
  await calm('Orders', T.need('o'));
  if ((await api.get('Orders', S.o, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.o); c.saved('line', await ems.editRow('Order Lines', await setRow(), {'Quantity': 2, 'Discount': 0})); c.saved('save', await ems.save()); await sleep(15000); await totals(c, S.o, 1130, 113, 1243); await calm('Orders', S.o); await ems.open('Orders', S.o); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Orders', S.o, {'Status': 'Sales Order', 'Total': 1243}, 90); S.delivery = S.delivery || await born(S.o, 'Deliveries'); await c.until('Transfers', T.need('delivery'), {'Status': /Ready|Waiting/}, 90); await calm('Transfers', S.delivery);
  const ops = await api.related('Transfers', S.delivery, 'Operations', ['Product', 'Demand']); c.eq('to deliver', ops.map(o => `${String(o.Product).replace('TEST 26DEC SALES ', '')} ${num(o.Demand)}`).sort().join(' / '), /^oak desk 2 \/ .*lamp \(Brass\) 2$/);
  await ems.open('Orders', S.o); let how = ''; try { const r = await ems.editRow('Order Lines', await setRow(), {'Combo Choices': [N.desk, N.chair]}); how = JSON.stringify(r); const s = await ems.save(); how += JSON.stringify(s); } catch (e) { how = String(e.message).slice(0, 200); } c.saw('trying to change the choices: ' + how.slice(0, 250)); await ems.discard().catch(() => {});
  await sleep(5000); const l = await lines(S.o); c.ok('what the set holds is unchanged', l.length === 3 && l.some(lamp) && !l.some(chair), brief(l));
}, {limit: 290});

// ═══ part 5
S.names = S.names || {cat: T.name('Lighting'), lamp: T.name('lamp'), finish: T.name('Finish'), cdesk: T.name('Choose a desk'), cextra: T.name('Choose an extra'), set: T.name('Desk set')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const quote = async (c, ref, buyer, rows) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': buyer, 'Customer Reference': T.name(ref)}); for (const r of rows) await ems.addRow('Order Lines', r); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
await T.step(9, async c => {
  await calm('Transfers', T.need('delivery')); if ((await api.get('Transfers', S.delivery, ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.delivery); c.saved('Validate', await ems.press('Validate')); }
  await c.until('Transfers', S.delivery, {'Status': 'Done'}, 90); await c.until('Orders', S.o, {'Delivery Status': 'Fully Delivered'}, 90);
  if (!S.invoice) { await calm('Orders', S.o); await ems.open('Orders', S.o); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.invoice = await born(S.o, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 1130, 'Tax': 113, 'Total': 1243}, 90); await calm('Invoices', S.invoice);
  const il = (await api.related('Invoices', S.invoice, 'Lines', ['Sequence', 'Display Type', 'Product', 'Label', 'Quantity'])).sort((a, b) => num(a.Sequence) - num(b.Sequence)); c.saw(il.map(r => `${r['Display Type']} ${r.Product || r.Label} ${r.Quantity}`.replace(/TEST 26DEC SALES /g, '')).join(' / '));
  c.ok('heading of the set x 2, then the two products', il.length === 3 && /Desk set.*x 2/.test(il[0].Label) && il.slice(1).every(r => /desk|lamp/.test(r.Product)), il.map(r => r.Label).join(' | ')); await c.until('Orders', S.o, {'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 290});
await T.step(10, async c => {
  if (!S.o2) S.o2 = await quote(c, 'chair and set', N.buyer, [{'Product': N.chair, 'Quantity': 1}, {'Product': P.set, 'Quantity': 1, 'Combo Choices': [N.desk, N.chair]}]);
  let l = []; for (let i = 0; i < 60; i++) { l = await lines(S.o2); if (l.length === 4) break; await sleep(1500); } c.eq('the products are there', l.length, 4); await calm('Orders', S.o2); c.saw(brief(l));
  await ems.open('Orders', S.o2); const n = await rowAt(r => r.Product === P.set); await ems.deleteRow('Order Lines', n); c.saved('delete the set', await ems.save()); await sleep(20000); await calm('Orders', S.o2);
  await totals(c, S.o2, 120, 12, 132); const left = await lines(S.o2); c.eq('only the single chair', left.length, 1);
}, {limit: 290});
