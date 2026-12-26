const B = T.from('E2E-MRP-01'), G = B.names, MO = 'Manufacturing Orders', PO = 'Purchase Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
S.names = S.names || {supplier: T.name('Timber Supplier'), order: T.name('order 1'), parts: T.name('parts for five tables')}; const N = S.names;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
// may a person not change this field now? A person field is open when it offers to add or take off somebody
const closed = async (f, secs) => { const { loc } = await ems.item(f); return await loc.locator('.customFormControlUser').count() ? !(await loc.locator('.controlAddButton, .tagDel').count()) : Till.fixed(f, secs); };
// what stands in WH/Stock of the goods: {top: {on, held, free}, …}
const stock = async () => { const o = {}; await Promise.all(['top', 'leg', 'screw', 'varnish', 'offcut', 'table'].map(async k => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': B[k + 'V']}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// waits until the stock has moved by the wanted figures since `was`
const moved = async (c, label, was, field, want, secs = 90) => { let d = {}; await poll(async () => { const now = await stock(); d = {}; for (const k of Object.keys(want)) d[k] = Math.round((now[k][field] - was[k][field]) * 1e4) / 1e4; return Object.keys(want).every(k => Math.abs(d[k] - want[k]) < 0.0051); }, v => v === true, secs); for (const k of Object.keys(want)) c.eq(`${label}: ${k}`, d[k], want[k]); };
await T.step(1, async c => {
  if (!S.supplier) { const r = await ems.create('Contacts', {'Name': N.supplier, 'Street': '8 Jalan Balak', 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Shah Alam', 'ZIP': '40000'}, 'Vendors'); c.saved('supplier', r); S.supplier = r.rowId; }
  if (!S.po) { await ems.startNew(PO, 'Requests for Quotation'); await ems.fill({'Vendor': N.supplier, 'Vendor Reference': N.parts}); for (const [p, q, u] of [[G.top, 6, 50], [G.leg, 24, 8], [G.screw, 100, 0.1], [G.varnish, 2, 20]]) await ems.addRow('Order Lines', {'Product': p, 'Quantity': q, 'Unit Price': u}); const r = await ems.submit(); c.saved('purchase order', r); S.po = r.rowId; }
  await c.until(PO, T.need('po'), {'Untaxed Amount': 542, 'Taxes': zero, 'Total': 542}, 90); await c.lines(PO, S.po, 'Order Lines', [{'Product': G.top, 'Quantity': 6, 'Unit': 'Units', 'Unit Price': 50}, {'Product': G.leg, 'Quantity': 24, 'Unit Price': 8}, {'Product': G.screw, 'Quantity': 100, 'Unit Price': 0.1}, {'Product': G.varnish, 'Quantity': 2, 'Unit': 'L', 'Unit Price': 20}], {secs: 30});
  if (/^RFQ/.test((await api.get(PO, S.po, ['Status'])).Status)) { await ems.open(PO, S.po); await press(c, 'Confirm Order'); } await c.until(PO, S.po, {'Status': 'Purchase Order'}, 90);
  S.receipt = S.receipt || await born(PO, S.po, 'Receipts'); await c.until('Transfers', T.need('receipt'), {'Status': /Ready|Done/, 'Destination Location': /WH\/Stock/}, 90);
  if (!S.stock0) S.stock0 = await stock(); if ((await api.get('Transfers', S.receipt, ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.receipt); await press(c, 'Validate'); } await c.until('Transfers', S.receipt, {'Status': 'Done'}, 120);
  await moved(c, 'On Hand', S.stock0, 'on', {top: 6, leg: 24, screw: 100, varnish: 2}); for (const [k, v] of [['top', 50], ['leg', 8], ['screw', 0.1], ['varnish', 20]]) await c.rec('Products', B[k], {'Cost': v});
}, {limit: 400});
await T.step(2, async c => {
  if (!S.mo) {
    await ems.startNew(MO, MO); await ems.fill({'Product': G.table, 'Quantity To Produce': 0}); const no = await ems.submit(); c.refused('quantity 0', no, /The quantity to produce must be positive!/);
    await ems.fill({'Quantity To Produce': 5, 'Deadline': T.day(7) + ' 17:00', 'Source': N.order}); S.savedAt = Date.now(); const r = await ems.submit(); c.saved('order', r); S.mo = r.rowId;
  }
  await c.until(MO, T.need('mo'), {'State': 'Draft', 'Reference': /^WH\/MO\//, 'Product': G.table, 'Quantity To Produce': 5, 'Unit': 'Units', 'Responsible': ME, 'Operation Type': 'Shah Alam: Manufacturing', 'Components Location': 'WH/Stock', 'Finished Products Location': 'WH/Stock', 'Bill of Material': new RegExp(G.bom), 'Deadline': T.day(7), 'Source': N.order}, 60);
  const o = await api.get(MO, S.mo, ['Reference', 'Start']); S.number = o.Reference; const gap = Math.abs(Date.parse(o.Start.replace(' ', 'T') + '+08:00') - S.savedAt) / 60000; c.ok('Start is now', gap < 6, `${o.Start}, ${gap.toFixed(1)} minutes from saving`);
  await c.lines(MO, S.mo, 'Components', [{'Product': G.top, 'To Consume': 5, 'Unit': 'Units'}, {'Product': G.leg, 'To Consume': 20, 'Unit': 'Units'}, {'Product': G.screw, 'To Consume': 80, 'Unit': 'Units'}, {'Product': G.varnish, 'To Consume': 1250, 'Unit': 'ml'}], {exact: true, secs: 60}); await ems.open(MO, S.mo); await c.form({'State': 'Draft', 'Source': N.order});
}, {limit: 240});
await T.step(3, async c => {
  if ((await api.get(MO, T.need('mo'), ['State'])).State === 'Draft') { S.stock1 = await stock(); await ems.open(MO, S.mo); await press(c, 'Confirm'); } await c.until(MO, S.mo, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120);
  await ems.reload(); c.ok('the button Confirm is gone', !(await ems.buttons()).some(b => b.name === 'Confirm'), (await ems.buttons()).map(b => b.name).join(', '));
  const a = await api.related(MO, S.mo, 'Components Transfer', ['Status']), b = await api.related(MO, S.mo, 'Finished Products Transfer', ['Status']); c.eq('components transfers', a.length, 1); c.eq('finished products transfers', b.length, 1); S.out = a[0]?._rowid; S.in = b[0]?._rowid;
  await c.until('Transfers', T.need('out'), {'Status': 'Ready', 'Source Location': 'WH/Stock'}, 60); await c.lines('Transfers', S.out, 'Operations', [{'Product': G.top, 'Demand': 5, 'Quantity': 5}, {'Product': G.leg, 'Demand': 20, 'Quantity': 20}, {'Product': G.screw, 'Demand': 80, 'Quantity': 80}, {'Product': G.varnish, 'Demand': 1250, 'Quantity': 1250, 'Unit': 'ml'}], {exact: true, secs: 60});
  await c.lines('Transfers', T.need('in'), 'Operations', [{'Product': G.table, 'Demand': 5}], {exact: true, secs: 60});
  await moved(c, 'Free To Use', S.stock1, 'free', {top: -5, leg: -20, screw: -80, varnish: -1.25}); await moved(c, 'On Hand', S.stock1, 'on', {top: 0, leg: 0, screw: 0, varnish: 0, table: 0}, 10);
}, {limit: 300});
await T.step(4, async c => {
  await c.lines(MO, T.need('mo'), 'Work Orders', [{'Work Order': G.cutOp, 'Expected Duration': 90, 'Status': 'Ready'}, {'Work Order': G.asmOp, 'Expected Duration': 160, 'Status': 'Waiting Another Operation'}], {exact: true, secs: 60}); for (const w of await api.related(MO, S.mo, 'Work Orders', [])) await c.until('Work Orders', w._rowid, {'Quantity': 5}, 30);
  const l = await c.lines(MO, S.mo, 'By-Products', [{'By-product': G.offcut}], {exact: true, secs: 60}); await c.until('By-products', l[0]._rowid, {'To Produce': 5}, 40); await ems.open(MO, S.mo); c.eq('by-products on the screen', (await poll(() => ems.rows('By-Products'), v => v && v.length, 25) || []).map(r => r['By-product']).join(','), G.offcut);
}, {limit: 200});
await T.step(5, async c => { const want = {'Planned Cost of Components': 443, 'Planned Cost of Operations': 295, 'Planned Extra Cost': 15, 'Planned Cost': 753, 'Real Cost': zero}; await c.until(MO, T.need('mo'), want, 60); await ems.open(MO, S.mo); await c.form(want); }, {limit: 200});
await T.step(6, async c => {
  await ems.open(MO, T.need('mo')); for (const f of ['Product', 'Bill of Material', 'Quantity To Produce', 'Unit', 'Operation Type', 'Components Location', 'Finished Products Location']) c.eq(`${f} is closed`, await closed(f), true); for (const f of ['Start', 'Deadline', 'Responsible', 'Source']) c.eq(`${f} is closed`, await closed(f, 1), false);
}, {limit: 200});
