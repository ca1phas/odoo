// ═══ part 1


// ═══ part 2
S.names = S.names || { team: T.name('Target team'), cust: T.name('Target Customer'), prod: T.name('consulting day'), deal: T.name('target deal') }; const N = S.names, today = T.day(0), p = ems.page;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const born = async (ws, id, table, had = []) => { for (let i = 0; i < 40; i++) { const l = (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)); if (l[0]) return l[0]._rowid; await sleep(2000); } };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 40000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const invoiced = async () => num((await api.get('Sales Teams', T.need('team'), ['Invoiced This Month']))['Invoiced This Month']);
await T.step(1, async c => {
  if (!S.team) { const r = await ems.create('Sales Teams', { 'Sales Team': N.team, 'Invoicing Target': 10000 }, 'Sales Teams'); c.saved('team', r); S.team = r.rowId; }
  if (!S.cust) { const r = await ems.create('Contacts', { 'Name': N.cust, 'Country': 'Malaysia', 'State': 'Selangor' }, 'Contacts'); c.saved('customer', r); S.cust = r.rowId; }
  if (!S.prod) { const r = await ems.create('Products', { 'Name': N.prod, 'Product Type': 'Service', 'Unit': 'Units', 'Sales Price': 1000, 'Sales Taxes': '8% S', 'Invoicing Policy': 'Ordered quantities' }, 'Products'); c.saved('product', r); S.prod = r.rowId; }
  await c.lines('Products', S.prod, 'Variants', [{ 'Product': N.prod }], { secs: 60 });
  await c.rec('Products', S.prod, { 'Sales Price': 1000, 'Sales Taxes': '8% S' });
  await c.rec('Sales Teams', S.team, { 'Invoicing Target': 10000, 'Members': '' }); c.eq('invoiced this month at the start', await invoiced(), 0);
  await ems.list('Sales Teams', 'Sales Teams'); await ems.listRows(N.team); const rows = (await ems.listRows()).filter(r => Object.values(r).includes(N.team)); c.eq('listed once', rows.length, 1); c.ok('target shown in the list', /10,000\.00/.test(JSON.stringify(rows[0] || {})), JSON.stringify(rows[0]));
}, { limit: 260 });
await T.step(2, async c => {
  if (!S.deal) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N.deal, 'Contact': N.cust, 'Expected Revenue': 2500 }); await ems.tab('Extra Info'); await ems.fill({ 'Sales Team': N.team }); const r = await ems.submit(); c.saved('opportunity', r); S.deal = r.rowId; }
  await c.until('Leads', S.deal, { 'Sales Team': N.team }, 40);
  if (!S.order) { await ems.open('Leads', S.deal); await press(c, 'New Quotation'); S.order = await born('Leads', S.deal, 'Orders'); }
  await c.until('Orders', T.need('order'), { 'Status': 'Quotation', 'Sales Teams': N.team, 'Customer': N.cust }, 60);
  if (!(await api.related('Orders', S.order, 'Order Lines', [])).length) { await calm('Orders', S.order); await ems.open('Orders', S.order); c.saved('line', await ems.addRow('Order Lines', { 'Product': N.prod, 'Quantity': 3 })); c.saved('order', await ems.save()); }
  await c.until('Orders', S.order, { 'Untaxed Amount': 3000, 'Tax': 240, 'Total': 3240 }, 60);
}, { limit: 260 });
await T.step(3, async c => {
  if ((await api.get('Orders', T.need('order'), ['Status'])).Status !== 'Sales Order') { await calm('Orders', S.order); await ems.open('Orders', S.order); await press(c, 'Confirm'); }
  await c.until('Orders', S.order, { 'Status': 'Sales Order' }, 90);
  if ((await api.get('Leads', T.need('deal'), ['Stage'])).Stage !== 'Won') { await ems.open('Leads', S.deal); await press(c, 'Won'); }
  await c.until('Leads', S.deal, { 'Stage': 'Won', 'Expected Revenue': 3000, 'Sum of Orders': 3000 }, 90);
}, { limit: 260 });
await T.step(4, async c => {
  if (!S.invoice) { await ems.open('Orders', T.need('order')); await press(c, 'Create Invoice', { fill: { 'One Invoice For': 'Each order' } }); S.invoice = await born('Orders', S.order, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), { 'Type': 'Customer Invoice', 'Status': 'Draft', 'Untaxed Amount': 3000, 'Tax': 240, 'Total': 3240 }, 90); c.eq('one invoice', (await api.related('Orders', S.order, 'Invoices', [])).length, 1);
  const inv = await api.get('Invoices', S.invoice); const teamKey = Object.keys(inv).find(k => /sales team/i.test(k)); c.eq('Sales Team of the invoice', inv[teamKey], N.team);
}, { limit: 200 });
await T.step(5, async c => {
  if ((await api.get('Invoices', T.need('invoice'), ['Status'])).Status !== 'Posted') { await calm('Invoices', S.invoice); await ems.open('Invoices', S.invoice); await press(c, 'Confirm'); }
  await c.until('Invoices', S.invoice, { 'Status': 'Posted', 'Number': /^INV/, 'Amount Due': 3240 }, 90);
  await c.lines('Invoices', S.invoice, 'Items', [{ 'Account': /^220100/, 'Debit': 3240 }, { 'Account': /^510000/, 'Credit': 3000 }, { 'Account': /^470200/, 'Credit': 240 }], { secs: 90 });
  await sleep(8000); c.eq('team does not count an unpaid invoice', await invoiced(), 0);
}, { limit: 260 });
await T.step(6, async c => {
  if ((await api.get('Invoices', T.need('invoice'), ['Payment Status']))['Payment Status'] !== 'Paid') { await calm('Invoices', S.invoice); await ems.open('Invoices', S.invoice); await press(c, 'Pay', { fill: { 'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': 3240, 'Payment Date': today } }); }
  await c.until('Invoices', S.invoice, { 'Payment Status': 'Paid', 'Amount Due': 0 }, 120);
  await c.until('Sales Teams', S.team, { 'Invoiced This Month': 3000, 'Invoicing Target': 10000 }, 90);
  await ems.open('Sales Teams', S.team); await c.form({ 'Invoiced This Month': 3000, 'Invoicing Target': 10000 });
  await ems.list('Sales Teams', 'Sales Teams'); await ems.listRows(N.team); const row = JSON.stringify((await ems.listRows()).filter(r => Object.values(r).includes(N.team))[0] || {}); c.ok('list shows invoiced and target', /3,000\.00/.test(row) && /10,000\.00/.test(row), row);
}, { limit: 290 });

// ═══ part 3
// ═══ part 2
S.names = S.names || { team: T.name('Target team'), cust: T.name('Target Customer'), prod: T.name('consulting day'), deal: T.name('target deal') }; const N = S.names, today = T.day(0), p = ems.page;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const born = async (ws, id, table, had = []) => { for (let i = 0; i < 40; i++) { const l = (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)); if (l[0]) return l[0]._rowid; await sleep(2000); } };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 40000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const invoiced = async () => num((await api.get('Sales Teams', T.need('team'), ['Invoiced This Month']))['Invoiced This Month']);
const chart = async (word, want) => { let out; for (let t = 0; t < 3; t++) { const got = {}; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; p.on('response', h);
    try { await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398e292b4a9e0865a703/6abcad28bd1c7ff41152f308', true); await sleep(5000); for (let i = 0; i < 8 && !Object.keys(got).some(k => /Invoiced This Month by Sales Team/i.test(k)); i++) { await p.mouse.move(900, 600); await p.mouse.wheel(0, 700); await sleep(1500); } } finally { p.off('response', h); }
    const d = Object.entries(got).find(([k]) => /Invoiced This Month by Sales Team/i.test(k))?.[1]; if (!d) { out = 'no chart: ' + Object.keys(got).join(', '); continue; }
    const vm = Object.assign({}, ...Object.values(d.valueMap || {})); out = {}; for (const s of d.map || []) for (const x of s.value || []) { if ((vm[x.x] || x.x) === word || x.x === word) out[s.key] = Number(x.v || 0); } if (JSON.stringify(Object.values(out).sort()) === JSON.stringify([...want].sort())) break; await sleep(8000); } return out; };
await T.step(7, async c => { const v = await chart(N.team, [3000, 10000]); log('chart', JSON.stringify(v)); c.ok('team with target 10,000 and invoiced 3,000', typeof v === 'object' && Object.values(v).includes(10000) && Object.values(v).includes(3000), JSON.stringify(v)); await ems.shot('CRM-14-7-chart'); }, { limit: 200 });
await T.step(8, async c => {
  if (!S.credit) { await calm('Invoices', T.need('invoice')); await ems.open('Invoices', S.invoice); await press(c, 'Credit Note', { fill: { 'Reason displayed on Credit Note': 'One day less', 'Reversal date': today } }); for (let i = 0; i < 40 && !S.credit; i++) { await sleep(2000); for (const x of (await api.related('Orders', S.order, 'Invoices', ['Type'])).filter(x => x._rowid !== S.invoice)) S.credit = x._rowid; } }
  await c.until('Invoices', T.need('credit'), { 'Type': 'Customer Credit Note', 'Status': /Draft|Posted/ }, 90);
  if ((await api.get('Invoices', S.credit, ['Status'])).Status === 'Draft') { await calm('Invoices', S.credit); await ems.open('Invoices', S.credit); await ems.tab('Invoice Lines'); c.saved('quantity', await ems.editRow('Lines', 1, { 'Quantity': 1 })); const r = await ems.save(); c.saved('credit note', r); await c.until('Invoices', S.credit, { 'Untaxed Amount': 1000, 'Tax': 80, 'Total': 1080 }, 60); await calm('Invoices', S.credit); await ems.open('Invoices', S.credit); await press(c, 'Confirm'); }
  await c.until('Invoices', S.credit, { 'Status': 'Posted', 'Total': 1080, 'Amount Due': 1080 }, 90);
  const cn = await api.get('Invoices', S.credit); c.eq('Sales Team of the credit note', cn[Object.keys(cn).find(k => /sales team/i.test(k))], N.team);
  await sleep(10000); c.eq('an unpaid credit note takes nothing off', await invoiced(), 3000);
}, { limit: 290 });
await T.step(9, async c => {
  if ((await api.get('Invoices', T.need('credit'), ['Payment Status']))['Payment Status'] !== 'Paid') { await calm('Invoices', S.credit); await ems.open('Invoices', S.credit); await press(c, 'Pay', { fill: { 'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': 1080, 'Payment Date': today } }); }
  await c.until('Invoices', S.credit, { 'Payment Status': 'Paid', 'Amount Due': 0 }, 120); await c.until('Sales Teams', T.need('team'), { 'Invoiced This Month': 2000 }, 90);
}, { limit: 260 });
await T.step(10, async c => {
  const on = async () => /1|on/.test((await api.get('Sales Teams', T.need('team'), ['Active'])).Active); if (await on()) { await ems.open('Sales Teams', S.team); await press(c, 'Archive'); } await c.until('Sales Teams', S.team, { 'Active': /^(0|off)?$/i }, 60);
  for (const [view, n] of [['Archived', 1], ['Sales Teams', 0]]) { await ems.list('Sales Teams', view); await ems.listRows(N.team); c.eq(`rows in ${view}`, (await ems.listRows()).filter(r => Object.values(r).includes(N.team)).length, n); }
}, { limit: 200 });
