// ═══ part 1
S.names = S.names || {cust: T.name('Fit-out Customer'), acc: T.name('fit-out'), proj: T.name('Fit-out'), inst: T.name('installation'), ref1: T.name('fit-out order'), ref2: T.name('fit-out quotation'), visit: T.name('Customer Visit'), car: T.name('Site Car'), taxi: T.name('taxi to the customer'), drive: T.name('drive to the site')}; const N = S.names;
const B = T.from('E2E-HR-03').names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0);
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const st = async id => (await api.get('Expenses', id, ['Status'])).Status;
const book = async (c, key) => { const id = T.need(key); for (const [at, btn, next] of [['Draft', 'Submit', /Submitted|Approved/], ['Submitted', 'Approve', /Approved/], ['Approved', 'Post Journal Entries', /Posted|In Payment|Paid/]]) { if (await st(id) !== at) continue; await sleep(6000); await ems.open('Expenses', id, 'All'); await press(c, btn, btn === 'Post Journal Entries' ? {fill: {'Posting Date': today}} : undefined); await c.until('Expenses', id, {'Status': next}, 120); } };
await T.step(1, async c => {
  if (!S.cust) { const r = await ems.create('Contacts', {'Name': N.cust, 'Country': 'Malaysia'}, 'Contacts'); c.saved('customer', r); S.cust = r.rowId; }
  if (!S.acc) { await ems.startNew('Analytic Accounts'); await ems.fill({'Analytic Account': N.acc}); const r = await ems.submit(); c.saved('analytic account', r); S.acc = r.rowId; }
  if (!S.proj) { await ems.startNew('Projects'); await ems.fill({'Name': N.proj, 'Analytic Account': N.acc}); const r = await ems.submit(); c.saved('project', r); S.proj = r.rowId; }
  if (!S.inst) { const r = await ems.create('Products', {'Name': N.inst, 'Product Type': 'Service', 'Unit': 'Units', 'Sales Price': 1000, 'Sales Taxes': '8% S', 'Invoicing Policy': 'Ordered quantities'}, 'Products'); c.saved('product', r); S.inst = r.rowId; }
  await c.lines('Products', S.inst, 'Variants', [{'Product': N.inst}], {secs: 60});
  for (const [k, ref, line] of [['order', N.ref1, true], ['quote', N.ref2, false]]) { if (S[k]) continue; await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.cust, 'Customer Reference': ref, ...(line ? {'Project': N.proj} : {})}); if (line) await ems.addRow('Order Lines', {'Product': N.inst, 'Quantity': 1}); const r = await ems.submit(); c.saved(ref, r); S[k] = r.rowId; }
  await c.until('Orders', S.order, {'Untaxed Amount': 1000, 'Tax': 80, 'Total': 1080}, 90);
  if ((await api.get('Orders', S.order, ['Status'])).Status === 'Quotation') { await sleep(3000); await ems.open('Orders', S.order); await press(c, 'Confirm'); }
  await c.until('Orders', S.order, {'Status': 'Sales Order', 'Untaxed Amount': 1000, 'Tax': 80, 'Total': 1080}, 90);
  S.no = (await api.get('Orders', S.order, ['Number'])).Number; S.qno = (await api.get('Orders', S.quote, ['Number'])).Number;
}, {limit: 290});
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
await T.step(2, async c => {
  if (!S.visit) { const r = await ems.create('Products', {'Name': N.visit, 'Product Type': 'Service', 'Expenses': 'on', 'Purchase Taxes': '8% S', 'Sales Taxes': '8% S', 'Expense Account': '660600', 'Re-Invoice Costs': 'At cost'}, 'Expense Categories'); c.saved('Customer Visit', r); S.visit = r.rowId; }
  if (!S.car) { await ems.startNew('Products', 'Expense Categories'); await ems.fill({'Name': N.car, 'Product Type': 'Service', 'Expenses': 'on', 'Cost': 0.8, 'Sales Price': 1.2, 'Sales Taxes': '8% S', 'Expense Account': '660600', 'Re-Invoice Costs': 'At Sales price'});
    const tags = (await ems.item('Purchase Taxes')).loc.locator('.tagDel, .hap-select-selection-item-remove'); for (const t of await tags.all()) await t.click().catch(() => {}); const r = await ems.submit(); c.saved('Site Car', r); S.car = r.rowId; }
  for (const k of ['visit', 'car']) await c.lines('Products', T.need(k), 'Variants', [{'Product': N[k]}], {secs: 60});
  const m = await api.get('Products', S.car, ['Purchase Taxes', 'Cost', 'Sales Price']); c.ok('Site Car without purchase tax', !String(m['Purchase Taxes'] || '').includes('%'), m['Purchase Taxes']); c.eq('cost', num(m.Cost), 0.8); c.eq('price', num(m['Sales Price']), 1.2);
  await ems.startNew('Expenses', 'All'); await ems.fill({'Category': N.visit}); await ems.idle(800, 6000);
  c.ok('Reinvoice to appears', await ems.visible('Reinvoice to'), 'Reinvoice to');
  const a = await Till.offers('Reinvoice to', S.no), b = await Till.offers('Reinvoice to', S.qno); c.ok('offers the confirmed order', a.some(x => x.includes(S.no)), JSON.stringify(a).slice(0, 150)); c.ok('does not offer the quotation', !b.some(x => x.includes(S.qno)), JSON.stringify(b).slice(0, 150));
  await ems.cancelNew();
}, {limit: 290});

// ═══ part 2
S.names = S.names || {cust: T.name('Fit-out Customer'), acc: T.name('fit-out'), proj: T.name('Fit-out'), inst: T.name('installation'), ref1: T.name('fit-out order'), ref2: T.name('fit-out quotation'), visit: T.name('Customer Visit'), car: T.name('Site Car'), taxi: T.name('taxi to the customer'), drive: T.name('drive to the site')}; const N = S.names;
const B = T.from('E2E-HR-03').names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0);
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const st = async id => (await api.get('Expenses', id, ['Status'])).Status;
const book = async (c, key) => { const id = T.need(key); for (const [at, btn, next] of [['Draft', 'Submit', /Submitted|Approved/], ['Submitted', 'Approve', /Approved/], ['Approved', 'Post Journal Entries', /Posted|In Payment|Paid/]]) { if (await st(id) !== at) continue; await sleep(6000); await ems.open('Expenses', id, 'All'); await press(c, btn, btn === 'Post Journal Entries' ? {fill: {'Posting Date': today}} : undefined); await c.until('Expenses', id, {'Status': next}, 120); } };
await T.step(3, async c => {
  if (!S.taxi) { await ems.startNew('Expenses', 'All'); await ems.fill({'Description': N.taxi, 'Category': N.visit, 'Employee': B.farid, 'Quantity': 2, 'Unit Price': 108}); await ems.fill({'Reinvoice to': S.no}); const r = await ems.submit(); c.saved('taxi claim', r); S.taxi = r.rowId; }
  await c.until('Expenses', T.need('taxi'), {'Analytic Distribution': new RegExp(N.acc), 'Total': 216}, 90);
  await book(c, 'taxi'); await c.until('Expenses', S.taxi, {'Status': 'Posted'}, 120);
  await c.lines('Orders', S.order, 'Order Lines', [{'Description': new RegExp(N.inst)}, {'Description': new RegExp(B.farid + ': ' + N.taxi), 'Quantity': 2, 'Quantity Delivered': 2, 'Unit Price': 100, 'Taxes': '8% S'}], {secs: 90});
  await c.until('Orders', S.order, {'Untaxed Amount': 1200}, 60);
}, {limit: 290});
await T.step(4, async c => {
  if (!S.drive) { await ems.startNew('Expenses', 'All'); await ems.fill({'Description': N.drive, 'Category': N.car, 'Employee': B.farid, 'Quantity': 50}); await ems.fill({'Reinvoice to': S.no}); const r = await ems.submit(); c.saved('drive claim', r); S.drive = r.rowId; }
  await c.until('Expenses', T.need('drive'), {'Total': 40, 'Unit Price': 0.8}, 90);
  await book(c, 'drive'); await c.until('Expenses', S.drive, {'Status': 'Posted'}, 120);
  await c.lines('Orders', S.order, 'Order Lines', [{'Description': new RegExp(N.inst)}, {'Description': new RegExp(N.taxi)}, {'Description': new RegExp(N.drive), 'Quantity': 50, 'Unit Price': 1.2, 'Subtotal': 60}], {secs: 90});
  await c.until('Orders', S.order, {'Untaxed Amount': 1260}, 60);
}, {limit: 290});
