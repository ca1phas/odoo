// ═══ part 1
const B = T.from('E2E-PUR-01');
S.names = S.names || {cust: T.name('Kedai Harapan'), bench: T.name('garden bench')}; const N = {...B.names, ...S.names};
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };

await T.step(1, async c => {
  if (!S.cust) { const r = await ems.create('Contacts', {'Name': N.cust, 'Street': 'Jalan Meru 12', 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Klang'}, 'Contacts'); c.saved('customer', r); S.cust = r.rowId; }
  if (!S.bench) { const r = await ems.create('Products', {'Name': N.bench, 'Purchase': 'on', 'Unit': 'Units', 'Cost': 250, 'Purchase Taxes': '10% G'}, 'Products'); c.saved('bench', r); S.bench = r.rowId; }
  await c.rec('Contacts', S.cust, {'Name': N.cust, 'State': /^Selangor/, 'City': 'Klang', 'Email': ''});
  await c.lines('Products', S.bench, 'Variants', [{'Product': N.bench}], {secs: 60});
  await c.rec('Products', S.bench, {'Purchase Taxes': '10% G', 'On Hand': x => Number(x || 0) === 0});
}, {limit: 240});
await T.step(2, async c => {
  await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.beta, 'Vendor Reference': T.name('Q-15')}); await ems.addRow('Order Lines', {'Product': N.bench, 'Quantity': 3, 'Unit Price': 250});
  await ems.fill({'Deliver To': /Dropship/.test('x') ? '' : 'Dropship'}).catch(async e => c.saw('Dropship by name: ' + e.message.slice(0, 200)));
  await sleep(2000);
  const a = await ems.state('Dropship Address'); c.ok('Dropship Address appears, required', a.shown && a.required, JSON.stringify(a));
  const d = await ems.value('Deliver To'); c.has('Deliver To', String(d), 'Dropship');
  const r = await ems.submit(); c.refused('saving without the address', r, /Dropship Address|fill|required/i);
  c.eq('requests stored', (await api.find('Purchase Orders', T.name('Q-15'), ['Status'])).length, 0);
}, {limit: 240});
await T.step(3, async c => {
  if (!S.po) { await ems.fill({'Dropship Address': N.cust}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  await c.until('Purchase Orders', T.need('po'), {'Status': 'RFQ', 'Untaxed Amount': 750, 'Taxes': 75, 'Total': 825, 'Dropship Address': new RegExp(N.cust + '$'), 'Deliver To': /Dropship/}, 90);
}, {limit: 200});
await T.step(4, async c => {
  await calm('Purchase Orders', T.need('po'));
  c.saved('warehouse chosen', await ems.edit('Purchase Orders', S.po, {'Deliver To': 'Shah Alam: Receipts'})); await sleep(10000);
  await ems.open('Purchase Orders', S.po); c.eq('Dropship Address shown with the warehouse', await ems.visible('Dropship Address'), false);
  await calm('Purchase Orders', S.po);
  await ems.open('Purchase Orders', S.po); await ems.edit('Purchase Orders', S.po, {'Deliver To': 'Dropship'}).then(r => c.saw('choosing Dropship and saving answered ok ' + r.ok + ' ' + JSON.stringify(r.errors || []).slice(0, 150))).catch(e => c.saw(e.message.slice(0, 200)));
  const a = await ems.state('Dropship Address'); c.ok('asked for again, required and empty', a.shown && a.required && !String(await ems.value('Dropship Address') || '').includes(N.cust), JSON.stringify(a) + ' value ' + await ems.value('Dropship Address'));
  await ems.discard().catch(() => {}); await ems.open('Purchase Orders', S.po);
  c.saved('dropship with customer', await ems.edit('Purchase Orders', S.po, {'Deliver To': 'Dropship', 'Dropship Address': N.cust}));
  await c.until('Purchase Orders', S.po, {'Deliver To': /Dropship/, 'Dropship Address': new RegExp(N.cust + '$'), 'Total': 825}, 60);
}, {limit: 300});

// ═══ part 2
const B = T.from('E2E-PUR-01');
S.names = S.names || {cust: T.name('Kedai Harapan'), bench: T.name('garden bench')}; const N = {...B.names, ...S.names};
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };

await T.step(5, async c => {
  if (/^RFQ/.test((await api.get('Purchase Orders', T.need('po'), ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); await press(c, 'Confirm Order'); }
  await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order'}, 90); await sleep(15000);
  S.ds = S.ds || await born('Purchase Orders', S.po, 'Receipts'); 
  await c.until('Transfers', T.need('ds'), {'Status': 'Ready', 'Reference': /^DS\//, 'Operation Type': /Dropship/, 'Source Location': /Vendors/, 'Destination Location': /Customers/, 'Contact': new RegExp(N.cust + '$')}, 90);
  await c.lines('Transfers', S.ds, 'Detailed Operations', [{'Product': N.bench, 'Quantity': 3}], {secs: 60});
  const r = await api.related('Purchase Orders', S.po, 'Receipts', ['Reference']); c.ok('one transfer, no WH/IN', r.length === 1 && !/\/IN\//.test(r[0].Reference), JSON.stringify(r.map(x => x.Reference)));
}, {limit: 300});
await T.step(6, async c => {
  if ((await api.get('Transfers', T.need('ds'), ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.ds); await press(c, 'Validate'); }
  await c.until('Transfers', S.ds, {'Status': 'Done'}, 120);
  await c.until('Purchase Orders', S.po, {'Receipt Status': 'Fully Received', 'Acknowledged': /^(on|1|true)$/i, 'Billing Status': 'Waiting Bills'}, 120);
  await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Product': N.bench, 'Received Qty': 3, 'To Bill': 3}], {secs: 60});
  await c.until('Products', S.bench, {'On Hand': x => Number(x || 0) === 0}, 30);
  await ems.open('Purchase Orders', S.po); await c.form({'Receipt Status': 'Fully Received'});
}, {limit: 300});
await T.step(7, async c => {
  if (!S.bill) { await ems.open('Purchase Orders', T.need('po')); await press(c, 'Create Bill'); S.bill = await born('Purchase Orders', S.po, 'Bills'); }
  await c.until('Invoices', T.need('bill'), {'Type': 'Vendor Bill', 'Status': 'Draft', 'Total': 825}, 90); await calm('Invoices', S.bill);
  if ((await api.get('Invoices', S.bill, ['Status'])).Status === 'Draft') { c.saved('date and reference', await ems.edit('Invoices', S.bill, {'Invoice Date': T.day(0), 'Customer Reference': T.name('INV-15')}, 'Bills')); await ems.reload(); await press(c, 'Confirm'); }
  await c.until('Invoices', S.bill, {'Status': 'Posted', 'Customer / Vendor': new RegExp(N.beta + '$'), 'Untaxed Amount': 750, 'Tax': 75, 'Total': 825}, 120);
  await c.until('Purchase Orders', S.po, {'Billing Status': 'Fully Billed'}, 90);
}, {limit: 300});
await T.step(5, async c => {
  if (/^RFQ/.test((await api.get('Purchase Orders', T.need('po'), ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); await press(c, 'Confirm Order'); }
  await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order'}, 90); await sleep(15000);
  S.ds = S.ds || await born('Purchase Orders', S.po, 'Receipts'); 
  await c.until('Transfers', T.need('ds'), {'Status': 'Ready', 'Reference': /^DS\//, 'Operation Type': /Dropship/, 'Source Location': /Vendors/, 'Destination Location': /Customers/, 'Contact': new RegExp(N.cust + '$')}, 90);
  await c.lines('Transfers', S.ds, 'Detailed Operations', [{'Product': N.bench, 'Quantity': 3}], {secs: 60});
  const r = await api.related('Purchase Orders', S.po, 'Receipts', ['Reference']); c.ok('one transfer, no WH/IN', r.length === 1 && !/\/IN\//.test(r[0].Reference), JSON.stringify(r.map(x => x.Reference)));
}, {limit: 300});
await T.step(6, async c => {
  if ((await api.get('Transfers', T.need('ds'), ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.ds); await press(c, 'Validate'); }
  await c.until('Transfers', S.ds, {'Status': 'Done'}, 120);
  await c.until('Purchase Orders', S.po, {'Receipt Status': 'Fully Received', 'Acknowledged': /^(on|1|true)$/i, 'Billing Status': 'Waiting Bills'}, 120);
  await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Product': N.bench, 'Received Qty': 3, 'To Bill': 3}], {secs: 60});
  await c.until('Products', S.bench, {'On Hand': x => Number(x || 0) === 0}, 30);
  await ems.open('Purchase Orders', S.po); await c.form({'Receipt Status': 'Fully Received'});
}, {limit: 300});
await T.step(7, async c => {
  if (!S.bill) { await ems.open('Purchase Orders', T.need('po')); await press(c, 'Create Bill'); S.bill = await born('Purchase Orders', S.po, 'Bills'); }
  await c.until('Invoices', T.need('bill'), {'Type': 'Vendor Bill', 'Status': 'Draft', 'Total': 825}, 90); await calm('Invoices', S.bill);
  if ((await api.get('Invoices', S.bill, ['Status'])).Status === 'Draft') { c.saved('date and reference', await ems.edit('Invoices', S.bill, {'Invoice Date': T.day(0), 'Customer Reference': T.name('INV-15')}, 'Bills')); await ems.reload(); await press(c, 'Confirm'); }
  await c.until('Invoices', S.bill, {'Status': 'Posted', 'Customer / Vendor': new RegExp(N.beta + '$'), 'Untaxed Amount': 750, 'Tax': 75, 'Total': 825}, 120);
  await c.until('Purchase Orders', S.po, {'Billing Status': 'Fully Billed'}, 90);
}, {limit: 300});
