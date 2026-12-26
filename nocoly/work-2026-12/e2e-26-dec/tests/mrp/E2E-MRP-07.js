// ═══ part 1
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
S.names = S.names || {table: T.name('Folding Table'), stool: T.name('Folding Stool'), set: T.name('Camping Set'), lamp: T.name('Camp Lamp'), bom: T.name('BOM-SET'), shop: T.name('Outdoor Shop'), parts: T.name('camping parts'), reference: T.name('camping sets')}; const N = S.names, goods = {table: S.tableV, stool: S.stoolV};
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
// demand and reserved quantity of a transfer, added up by product
const asks = async id => { const o = {}; for (const r of await api.related(TR, id, 'Operations', ['Product', 'Demand', 'Quantity', 'Status'])) { if (r.Status === 'Cancelled') continue; const k = o[r.Product] = o[r.Product] || {demand: 0, held: 0, lines: 0}; k.demand += num(r.Demand); k.held += num(r.Quantity); k.lines++; } return o; };
const asked = async (c, id, want, secs = 90) => { const good = v => v && Object.keys(v).length === want.length && want.every(([p, d, h]) => v[p] && v[p].demand === d && (h === undefined || v[p].held === h)); const v = await poll(() => asks(id), good, secs) || {}; c.ok(`the transfer asks for ${want.map(x => x.slice(1).join('/')).join(' and ')}`, good(v), JSON.stringify(v).slice(0, 300)); return v; };
// On Hand and Forecasted of the set, stored and on its card
const sets = async (c, on, forecast, secs = 90) => { await c.until('Products', S.set, forecast === undefined ? {'On Hand': on} : {'On Hand': on, 'Forecasted': forecast}, secs); await ems.open('Products', S.set); await ems.tab('Inventory'); await c.form({'On Hand': on}); };
const line = async () => (await api.related(SO, T.need('order'), 'Order Lines', ['Quantity']))[0]._rowid;
// Quantity of the only line, typed on the confirmed sales order; the form may redraw itself while a workflow still writes the order, so it is tried again
const typed = async (c, q) => { for (let i = 0; ; i++) { try { await ems.open(SO, S.order); await ems.editRow('Order Lines', 1, {'Quantity': q}); c.saved(`Quantity ${q} on the order`, await ems.save()); return; } catch (e) { if (i === 2) throw e; log('typed again:', String(e.message || e).slice(0, 90)); } } };
const G = T.from('E2E-MRP-01').names, BM = 'Bills of Materials';
// what stands in WH/Stock of the goods {key: id of the variant} → {key: {on, held, free}}
const stock = async (at = /WH\/Stock/) => { const o = {}; await Promise.all(Object.entries(goods).filter(([, id]) => id).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => at.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// On Hand (or another figure) of the goods in WH/Stock, waited for
const onHand = async (c, want, secs = 90, f = 'on') => { const s = await poll(stock, v => v && Object.keys(want).every(k => v[k] && Math.abs(v[k][f] - want[k]) < 0.0051), secs); for (const k of Object.keys(want)) c.eq(`${f === 'on' ? 'On Hand' : f} of ${k}`, s[k]?.[f], want[k]); };
// Inventory › Transfers › New, Shah Alam: Receipts, into WH/Stock, then Mark as To Do and Validate; lines = [[name, quantity], …]
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.rec(TR, T.need(key), {'Operation Type': 'Shah Alam: Receipts', 'Destination Location': 'WH/Stock', 'Source Document': source}); await c.lines(TR, S[key], 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// a product of this flow in the category Workshop; its variant is waited for
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) goods[key] = S[key + 'V'] = l[0]._rowid; };
// a bill of materials: head, components [[name, quantity, unit], …] and operations [{…}, …] typed in the new form and saved together, as a person does it
const bill = async (c, key, name, ref, components, operations = [], more = {}) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill({'Product': name, 'Reference': ref, ...more}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); for (const [p, q] of components) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o)); const r = await ems.submit(); c.saved(`bill ${ref}`, r); S[key] = r.rowId; }
  await c.until(BM, T.need(key), {'Product': name, 'Reference': ref, 'Quantity': 1, 'Unit': 'Units', 'Active': 'on', 'BoM Type': 'Manufacture this product', ...more}, 30); await c.lines(BM, S[key], 'Components', components.map(([p, q, u]) => ({'Component': p, 'Quantity': q, 'Unit': u || 'Units'})), {exact: true, secs: 40}); if (operations.length) await c.lines(BM, S[key], 'Operations', operations, {exact: true, secs: 40});
};
await T.step(1, async c => {
  await product(c, 'table', {'Cost': 60, 'Purchase': 'on'}); await product(c, 'stool', {'Cost': 15, 'Purchase': 'on'}); await product(c, 'set', {'Sales Price': 299}); delete goods.set;
  for (const k of ['table', 'stool', 'set']) await c.rec('Products', S[k], {'Sales Taxes': '', 'Purchase Taxes': '', 'Track Inventory': 'on', 'Category': new RegExp(G.category)});
  await receive(c, 'receipt', N.parts, [[N.table, 10], [N.stool, 42]]); await onHand(c, {table: 10, stool: 42}); await c.until('Products', S.table, {'On Hand': 10}, 60); await c.until('Products', S.stool, {'On Hand': 42}, 60); if (!S.bom) await c.rec('Products', S.set, {'On Hand': zero});
}, {limit: 420});
await T.step(2, async c => {
  if (!S.bom) { await ems.startNew(BM, BM); await ems.fill({'Product': N.set, 'Reference': N.bom}); c.ok('By-products and Extra Cost before Kit is chosen', (await ems.visible('By-products')) && (await ems.visible('Extra Cost'))); await ems.fill({'BoM Type': 'Kit'}); await sleep(1500); for (const f of ['By-products', 'Extra Cost']) c.ok(`${f} hidden with Kit`, !(await ems.visible(f))); await ems.cancelNew(); }
  await bill(c, 'bom', N.set, N.bom, [[N.table, 1], [N.stool, 4]], [], {'BoM Type': 'Kit'}); await ems.open(BM, S.bom); for (const f of ['By-products', 'Extra Cost']) c.ok(`${f} hidden on the saved kit`, !(await ems.visible(f))); await sets(c, 10, 10, 120);
}, {limit: 300});
await T.step(3, async c => {
  const kit = 'This product is a kit, so it is not counted itself. Count its components instead.'; S.at3 = S.at3 || now(); if (!S.kitQ) { const r = await ems.create('Stock', {'Product': N.set, 'Location': 'WH/Stock', 'Counted': 5}, 'Stock'); S.kitQ = r.rowId; } const no = await state('Stock', T.need('kitQ'), 'Balance Reference');
  c.has('the app says', await told('6ac5b655acc2cad9b0361e64', S.at3, [no, 'kit']), kit); await ems.open('Stock', S.kitQ); await ems.press('Apply'); await sleep(12000); await c.rec('Stock', S.kitQ, {'On Hand': zero}); if (num(await state('Stock', S.kitQ, 'Counted'))) { await ems.open('Stock', S.kitQ); await press(c, 'Clear'); await c.until('Stock', S.kitQ, {'Counted': x => x === '' || zero(x), 'On Hand': zero}, 60); } await c.until('Products', S.set, {'On Hand': 10}, 60);
  await ems.startNew(MO, MO); await ems.fill({'Product': N.set}); await sleep(6000); c.eq('Bill of Material filled in', await Till.chosen('Bill of Material') || '', ''); const o = (await Till.offers('Bill of Material', N.bom)).filter(x => x.includes(N.bom)); c.eq('bills offered for the set', o.length, 0); await ems.cancelNew();
}, {limit: 240});
await T.step(4, async c => {
  if (!S.shop) { const r = await ems.create('Contacts', {'Name': N.shop, 'Street': '8 Jalan Khemah', 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Shah Alam', 'ZIP': '40100'}, 'Contacts'); c.saved('customer', r); S.shop = r.rowId; }
  if (!S.order) { await ems.startNew(SO, 'Quotations & Orders'); await ems.fill({'Customer': N.shop, 'Customer Reference': N.reference}); await ems.addRow('Order Lines', {'Product': N.set, 'Quantity': 3}); const r = await ems.submit(); c.saved('sales order', r); S.order = r.rowId; }
  await c.until(SO, T.need('order'), {'Untaxed Amount': 897, 'Tax': zero, 'Total': 897}, 60); S.number = await state(SO, S.order, 'Number'); if (await state(SO, S.order) === 'Quotation') { await ems.open(SO, S.order); await press(c, 'Confirm'); } await c.until(SO, S.order, {'Status': 'Sales Order'}, 90);
  S.first = S.first || await born(SO, S.order, 'Deliveries'); await c.until(TR, T.need('first'), {'Status': 'Ready', 'Source Document': S.number}, 120); await asked(c, S.first, [[N.table, 3, 3], [N.stool, 12, 12]]); c.eq('deliveries', (await api.related(SO, S.order, 'Deliveries', [])).length, 1); await onHand(c, {table: 3, stool: 12}, 60, 'held');
}, {limit: 300});

// ═══ part 2
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
S.names = S.names || {table: T.name('Folding Table'), stool: T.name('Folding Stool'), set: T.name('Camping Set'), lamp: T.name('Camp Lamp'), bom: T.name('BOM-SET'), shop: T.name('Outdoor Shop'), parts: T.name('camping parts'), reference: T.name('camping sets')}; const N = S.names, goods = {table: S.tableV, stool: S.stoolV};
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
// demand and reserved quantity of a transfer, added up by product
const asks = async id => { const o = {}; for (const r of await api.related(TR, id, 'Operations', ['Product', 'Demand', 'Quantity', 'Status'])) { if (r.Status === 'Cancelled') continue; const k = o[r.Product] = o[r.Product] || {demand: 0, held: 0, lines: 0}; k.demand += num(r.Demand); k.held += num(r.Quantity); k.lines++; } return o; };
const asked = async (c, id, want, secs = 90) => { const good = v => v && Object.keys(v).length === want.length && want.every(([p, d, h]) => v[p] && v[p].demand === d && (h === undefined || v[p].held === h)); const v = await poll(() => asks(id), good, secs) || {}; c.ok(`the transfer asks for ${want.map(x => x.slice(1).join('/')).join(' and ')}`, good(v), JSON.stringify(v).slice(0, 300)); return v; };
// On Hand and Forecasted of the set, stored and on its card
const sets = async (c, on, forecast, secs = 90) => { await c.until('Products', S.set, forecast === undefined ? {'On Hand': on} : {'On Hand': on, 'Forecasted': forecast}, secs); await ems.open('Products', S.set); await ems.tab('Inventory'); await c.form({'On Hand': on}); };
const line = async () => (await api.related(SO, T.need('order'), 'Order Lines', ['Quantity']))[0]._rowid;
// Quantity of the only line, typed on the confirmed sales order; the form may redraw itself while a workflow still writes the order, so it is tried again
const typed = async (c, q) => { for (let i = 0; ; i++) { try { await ems.open(SO, S.order); await ems.editRow('Order Lines', 1, {'Quantity': q}); c.saved(`Quantity ${q} on the order`, await ems.save()); return; } catch (e) { if (i === 2) throw e; log('typed again:', String(e.message || e).slice(0, 90)); } } };
const G = T.from('E2E-MRP-01').names, BM = 'Bills of Materials';
// what stands in WH/Stock of the goods {key: id of the variant} → {key: {on, held, free}}
const stock = async (at = /WH\/Stock/) => { const o = {}; await Promise.all(Object.entries(goods).filter(([, id]) => id).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => at.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// On Hand (or another figure) of the goods in WH/Stock, waited for
const onHand = async (c, want, secs = 90, f = 'on') => { const s = await poll(stock, v => v && Object.keys(want).every(k => v[k] && Math.abs(v[k][f] - want[k]) < 0.0051), secs); for (const k of Object.keys(want)) c.eq(`${f === 'on' ? 'On Hand' : f} of ${k}`, s[k]?.[f], want[k]); };
// Inventory › Transfers › New, Shah Alam: Receipts, into WH/Stock, then Mark as To Do and Validate; lines = [[name, quantity], …]
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.rec(TR, T.need(key), {'Operation Type': 'Shah Alam: Receipts', 'Destination Location': 'WH/Stock', 'Source Document': source}); await c.lines(TR, S[key], 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// a product of this flow in the category Workshop; its variant is waited for
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) goods[key] = S[key + 'V'] = l[0]._rowid; };
// a bill of materials: head, components [[name, quantity], …], operations [{…}, …]
const bill = async (c, key, name, ref, components, operations = [], more = {}) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill({'Product': name, 'Reference': ref, ...more}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); const r = await ems.submit(); c.saved(`bill ${ref}`, r); S[key] = r.rowId; }
  const have = (await api.related(BM, T.need(key), 'Components', ['Component'])).map(r => r.Component), ops = (await api.related(BM, S[key], 'Operations', ['Operation'])).map(r => r.Operation); if (components.some(([p]) => !have.includes(p)) || operations.some(o => !ops.includes(o.Operation))) await ems.open(BM, S[key]);
  for (const [p, q] of components) if (!have.includes(p)) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) if (!ops.includes(o.Operation)) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o));
  await c.rec(BM, S[key], {'Product': name, 'Reference': ref, 'Quantity': 1, 'Unit': 'Units', 'Active': 'on', 'BoM Type': 'Manufacture this product', ...more}); await c.lines(BM, S[key], 'Components', components.map(([p, q, u]) => ({'Component': p, 'Quantity': q, 'Unit': u || 'Units'})), {exact: true, secs: 40});
};
const kinds = async id => (await poll(() => api.related(TR, id, 'Detailed Operations', ['Product', 'Quantity']))) || [];
await T.step(5, async c => {
  if (await state(TR, T.need('first')) !== 'Done') {
    await ems.open(TR, S.first); const rows = await poll(() => ems.rows('Detailed Operations'), v => v && v.length >= 2, 40) || [], n = rows.findIndex(r => Object.values(r).includes(N.stool)) + 1; c.ok('the line of the stools', n > 0, JSON.stringify(rows).slice(0, 200)); if (num(rows[n - 1]?.Quantity) !== 8) c.saved('8 stools', await ems.editRow('Detailed Operations', n, {'Quantity': 8}));
    c.eq('stools and tables on the van', (await kinds(S.first)).map(r => `${r.Product} ${num(r.Quantity)}`).sort().join(', '), [`${N.stool} 8`, `${N.table} 3`].sort().join(', ')); await ems.open(TR, S.first); await press(c, 'Validate');
    await poll(async () => { await ems.reload(); return (await ems.buttons()).some(b => b.name === 'Create Backorder' && b.enabled); }, undefined, 60); await press(c, 'Create Backorder');
  }
  await c.until(TR, S.first, {'Status': 'Done'}, 120); S.second = S.second || await born(SO, S.order, 'Deliveries', [S.first]); await c.until(TR, T.need('second'), {'Status': 'Ready'}, 90); if (!S.changed) await asked(c, S.second, [[N.stool, 4, 4]]);
  await c.until('Order Lines', await line(), {'Quantity Delivered': 2}, 90); await c.until(SO, S.order, {'Delivery Status': 'Partially Delivered'}, 60); await onHand(c, {table: 7, stool: 34}, 60);
}, {limit: 300});
await T.step(6, async c => {
  T.need('second'); const l = await line(); if (num(await state('Order Lines', l, 'Quantity')) === 3) await typed(c, 4); await c.until('Order Lines', l, {'Quantity': 4, 'Subtotal': 1196}, 30); S.changed = 1;
  await asked(c, S.second, [[N.table, 1, 1], [N.stool, 8, 8]], 120); c.eq('deliveries', (await api.related(SO, S.order, 'Deliveries', [])).length, 2); await c.rec(TR, S.first, {'Status': 'Done'});
}, {limit: 240});
await T.step(7, async c => {
  T.need('changed'); if (await state(TR, T.need('second')) !== 'Done') { await sleep(5000); await ems.open(TR, S.second); await press(c, 'Validate'); } await c.until(TR, S.second, {'Status': 'Done'}, 90);
  await c.until('Order Lines', await line(), {'Quantity Delivered': 4}, 60); await c.until(SO, S.order, {'Delivery Status': 'Fully Delivered'}, 60); await onHand(c, {table: 6, stool: 26}, 30); await sets(c, 6, undefined, 60);
}, {limit: 330});

// ═══ part 3
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
S.names = S.names || {table: T.name('Folding Table'), stool: T.name('Folding Stool'), set: T.name('Camping Set'), lamp: T.name('Camp Lamp'), bom: T.name('BOM-SET'), shop: T.name('Outdoor Shop'), parts: T.name('camping parts'), reference: T.name('camping sets')}; const N = S.names, goods = {table: S.tableV, stool: S.stoolV};
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
// demand and reserved quantity of a transfer, added up by product
const asks = async id => { const o = {}; for (const r of await api.related(TR, id, 'Operations', ['Product', 'Demand', 'Quantity', 'Status'])) { if (r.Status === 'Cancelled') continue; const k = o[r.Product] = o[r.Product] || {demand: 0, held: 0, lines: 0}; k.demand += num(r.Demand); k.held += num(r.Quantity); k.lines++; } return o; };
const asked = async (c, id, want, secs = 90) => { const good = v => v && Object.keys(v).length === want.length && want.every(([p, d, h]) => v[p] && v[p].demand === d && (h === undefined || v[p].held === h)); const v = await poll(() => asks(id), good, secs) || {}; c.ok(`the transfer asks for ${want.map(x => x.slice(1).join('/')).join(' and ')}`, good(v), JSON.stringify(v).slice(0, 300)); return v; };
// On Hand and Forecasted of the set, stored and on its card
const sets = async (c, on, forecast, secs = 90) => { await c.until('Products', S.set, forecast === undefined ? {'On Hand': on} : {'On Hand': on, 'Forecasted': forecast}, secs); await ems.open('Products', S.set); await ems.tab('Inventory'); await c.form({'On Hand': on}); };
const line = async () => (await api.related(SO, T.need('order'), 'Order Lines', ['Quantity']))[0]._rowid;
// Quantity of the only line, typed on the confirmed sales order; the form may redraw itself while a workflow still writes the order, so it is tried again
const typed = async (c, q) => { for (let i = 0; ; i++) { try { await ems.open(SO, S.order); await ems.editRow('Order Lines', 1, {'Quantity': q}); c.saved(`Quantity ${q} on the order`, await ems.save()); return; } catch (e) { if (i === 2) throw e; log('typed again:', String(e.message || e).slice(0, 90)); } } };
const G = T.from('E2E-MRP-01').names, BM = 'Bills of Materials';
// what stands in WH/Stock of the goods {key: id of the variant} → {key: {on, held, free}}
const stock = async (at = /WH\/Stock/) => { const o = {}; await Promise.all(Object.entries(goods).filter(([, id]) => id).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => at.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// On Hand (or another figure) of the goods in WH/Stock, waited for
const onHand = async (c, want, secs = 90, f = 'on') => { const s = await poll(stock, v => v && Object.keys(want).every(k => v[k] && Math.abs(v[k][f] - want[k]) < 0.0051), secs); for (const k of Object.keys(want)) c.eq(`${f === 'on' ? 'On Hand' : f} of ${k}`, s[k]?.[f], want[k]); };
// Inventory › Transfers › New, Shah Alam: Receipts, into WH/Stock, then Mark as To Do and Validate; lines = [[name, quantity], …]
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.rec(TR, T.need(key), {'Operation Type': 'Shah Alam: Receipts', 'Destination Location': 'WH/Stock', 'Source Document': source}); await c.lines(TR, S[key], 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// a product of this flow in the category Workshop; its variant is waited for
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) goods[key] = S[key + 'V'] = l[0]._rowid; };
// a bill of materials: head, components [[name, quantity, unit], …] and operations [{…}, …] typed in the new form and saved together, as a person does it
const bill = async (c, key, name, ref, components, operations = [], more = {}) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill({'Product': name, 'Reference': ref, ...more}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); for (const [p, q] of components) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o)); const r = await ems.submit(); c.saved(`bill ${ref}`, r); S[key] = r.rowId; }
  await c.until(BM, T.need(key), {'Product': name, 'Reference': ref, 'Quantity': 1, 'Unit': 'Units', 'Active': 'on', 'BoM Type': 'Manufacture this product', ...more}, 30); await c.lines(BM, S[key], 'Components', components.map(([p, q, u]) => ({'Component': p, 'Quantity': q, 'Unit': u || 'Units'})), {exact: true, secs: 40}); if (operations.length) await c.lines(BM, S[key], 'Operations', operations, {exact: true, secs: 40});
};
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
await T.step(8, async c => {
  if (!S.ret) { await ems.open(TR, T.need('second')); await press(c, 'Create Return'); S.ret = await born(TR, S.second, 'Returns'); await calm(TR, T.need('ret')); }
  if (await state(TR, S.ret) === 'Draft') {
    const l = await api.related(TR, S.ret, 'Operations', ['Product', 'Demand']); c.saw(`lines of the draft return: ${l.map(r => `${r.Product.replace(/^TEST 26DEC MRP /, '')} ${r.Demand}`).join(', ')}`); c.eq('lines of the draft return', l.map(r => r.Product).sort().join(', '), [N.table, N.stool, N.stool].sort().join(', ')); await ems.open(TR, S.ret); await ems.tab('Operations');
    const rows = await poll(() => ems.rows('Operations'), v => v && v.length === l.length, 40) || [], t = rows.findIndex(r => Object.values(r).includes(N.table)) + 1, s = rows.findIndex(r => Object.values(r).includes(N.stool)) + 1; c.saved('1 table back', await ems.editRow('Operations', t, {'Demand': 1})); c.saved('4 stools back', await ems.editRow('Operations', s, {'Demand': 4}));
    for (let i = 0; i < rows.length; i++) if (i !== t - 1 && i !== s - 1 && num(l[i].Demand) !== 0) c.saved('the second line of stools stays at 0', await ems.editRow('Operations', i + 1, {'Demand': 0})); await ems.open(TR, S.ret); await press(c, 'Validate');
  }
  await c.until(TR, S.ret, {'Status': 'Done'}, 120); await c.lines(TR, S.ret, 'Operations', [{'Product': N.table, 'Demand': 1, 'Status': 'Done'}, {'Product': N.stool, 'Demand': 4, 'Status': 'Done'}, {'Product': N.stool, 'Demand': zero, 'Status': 'Cancelled'}], {exact: true, secs: 60});
  await c.until('Order Lines', await line(), {'Quantity Delivered': 3}, 90); await onHand(c, {table: 7, stool: 30}, 60); await sets(c, 7);
}, {limit: 300});
await T.step(9, async c => {
  await product(c, 'lamp', {'Cost': 9, 'Purchase': 'on'}); const of = async () => (await api.related(BM, T.need('bom'), 'Components', ['Component', 'Quantity']));
  if (!S.lampOff) { if (!(await of()).some(r => r.Component === N.lamp)) { await ems.open(BM, S.bom); c.saved('a lamp in the set', await ems.addRow('Components', {'Component': N.lamp, 'Quantity': 1})); } await c.until('Products', S.set, {'On Hand': zero, 'Forecasted': zero}, 120); await ems.open('Products', S.set); await ems.tab('Inventory'); await c.form({'On Hand': zero}); }
  for (let i = 0; (await of()).some(r => r.Component === N.lamp); i++) { await ems.open(BM, S.bom); const rows = await poll(() => ems.rows('Components'), v => v && v.length === 3, 40) || []; await ems.idle(2000, 12000); try { await ems.deleteRow('Components', rows.findIndex(r => Object.values(r).includes(N.lamp)) + 1); S.lampOff = 1; } catch (e) { if (i === 2) throw e; log('deleted again:', String(e.message || e).slice(0, 90)); } }
  await c.lines(BM, S.bom, 'Components', [{'Component': N.table, 'Quantity': 1}, {'Component': N.stool, 'Quantity': 4}], {exact: true, secs: 30}); await sets(c, 7, undefined, 120);
  // a bill without any part makes no set: the number must go to 0, and come back with the parts
  for (const name of [N.stool, N.table]) for (let i = 0; (await of()).some(r => r.Component === name); i++) { await ems.open(BM, S.bom); const rows = await poll(() => ems.rows('Components'), undefined, 40) || []; await ems.idle(2000, 12000); try { await ems.deleteRow('Components', rows.findIndex(r => Object.values(r).includes(name)) + 1); } catch (e) { if (i === 2) throw e; } }
  const none = await poll(() => state('Products', S.set, 'On Hand'), v => num(v) === 0, 60); await ems.open(BM, S.bom); for (const [p, q] of [[N.table, 1], [N.stool, 4]]) c.saved(`${p} back on the bill`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); await c.until('Products', S.set, {'On Hand': 7}, 90); c.eq('On Hand of the set while its bill had no parts', none, 0);
}, {limit: 480, again: true});
