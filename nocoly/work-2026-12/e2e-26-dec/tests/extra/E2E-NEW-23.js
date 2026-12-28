// ═══ part 1
S.names = S.names || (() => { const base = T.name(''), long = base + 'W'.repeat(Math.max(1, 200 - base.length)); return {long, cn: T.name('吉隆坡茶庄有限公司'), ar: T.name('شركة النور'), emoji: T.name('Kedai 😀🍜'), obrien: T.name('O\'Brien "Big" & Sons \\ 50%'), html: T.name('<b>bold</b> <script>alert(1)</script>'), spaced: '  ' + T.name('two spaces') + '  ', prod: T.name('<b>odd</b> "cup" & 茶杯'), journal: T.name('odd years')}; })(); const N = S.names;
S.code = S.code || '000' + T.code('ref', 8, '123456789');
S.ct = S.ct || {};
await T.step(1, async c => {
  ems.lastDialog = null;
  for (const k of ['long', 'cn', 'ar', 'emoji', 'obrien', 'html', 'spaced']) {
    if (!S.ct[k]) { const r = await ems.create('Contacts', {'Name': N[k]}, 'Contacts'); if (r.rowId) S.ct = {...S.ct, [k]: r.rowId}; else { c.ok(k + ' refused with a clear message', (r.errors || []).length, r); await ems.cancelNew(); continue; } }
    const v = (await api.get('Contacts', S.ct[k], ['Name'])).Name; c.ok(k + ' stored as typed', v === N[k] || (k === 'spaced' && v === N[k].trim()), JSON.stringify(v).slice(0, 260));
    if (k === 'obrien') { let d = ''; for (let j = 0; j < 30 && !d; j++) { await sleep(2000); d = (await api.get('Contacts', S.ct[k], ['Display Name']))['Display Name']; } const flat = x => x.replace(/\\/g, '').replace(/\s+/g, ' ').trim(); c.ok('the name shown in pickers and on documents: nothing but the backslash is lost', d === N[k] || flat(d) === flat(N[k]), JSON.stringify(d)); if (d !== N[k]) c.saw('the backslash is left out of the shown name: a limit of the formulas of HAP, closed (E2E-NEW-B32); the name itself is stored as typed'); }
  }
  await ems.open('Contacts', S.ct.html); const t = await ems.title(); c.ok('markup shown as text', t.includes('<b>bold</b>'), t); c.ok('no window popped up', !ems.lastDialog, ems.lastDialog);
}, {limit: 420});
await T.step(2, async c => {
  for (const [k, w] of [['cn', '茶庄'], ['ar', 'النور'], ['emoji', '😀'], ['obrien', 'O\'Brien']]) { await ems.list('Contacts', 'Contacts'); const r = await ems.listRows(w); const s = JSON.stringify(r); c.ok('search ' + w + ' finds it', s.includes(JSON.stringify(N[k].split(' \\')[0]).slice(1, -1)), s.slice(0, 150)); c.ok('no error', !(await ems.msgs()).some(m => /error|fail/i.test(m))); }
}, {limit: 240});
await T.step(3, async c => {
  if (!S.prod) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.prod, 'Internal Reference': S.code, 'Sales Price': 9999999.99}); await ems.tab('Inventory').catch(() => {}); await ems.fill({'Track Inventory': 'off'}); await ems.tab('General Information').catch(() => {}); for (const x of await ems.page.locator('.workSheetNewRecord .tagDel').all()) await x.click().catch(() => {}); const r = await ems.submit(); c.saved('product', r); S.prod = r.rowId; }
  await c.rec('Products', S.prod, {'Name': N.prod, 'Internal Reference': S.code, 'Sales Price': 9999999.99, 'Track Inventory': 'off', 'Sales Taxes': ''});
  const l = await c.lines('Products', S.prod, 'Variants', [{'Product': N.prod}], {secs: 90}); S.var = l[0] && l[0]._rowid;
  const vv = await api.get('Product Variants', T.need('var'), ['Display Name']); c.eq('variant name and reference', vv['Display Name'], `[${S.code}] ${N.prod}`);
  await ems.list('Products', 'Products'); const s = JSON.stringify(await ems.listRows(S.code)); c.ok('search by the reference with zeros', s.includes(S.code), s.slice(0, 200));
}, {limit: 300});

// ═══ part 2
const N = S.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const born = async (ws, id, table) => { for (let i = 0; i < 50; i++) { const l = await api.related(ws, id, table, []).catch(() => []); if (l[0]) return l[0]._rowid; await sleep(2500); } };
const lines = () => api.related('Orders', S.order, 'Order Lines', ['Quantity', 'Unit Price', 'Subtotal']);
const ref = '"quote" <i>x</i> 茶 & 50%';
await T.step(4, async c => {
  if (!S.order) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.obrien.replace(' \\', '') , 'Customer Reference': ref}).catch(async () => { await ems.fill({'Customer': T.name('O\'Brien "Big" & Sons  50%')}); await ems.fill({'Customer Reference': ref}); });
    for (const [q, p] of [[1, 9999999.99], [1000000, 0.01], [0.01, 100]]) await ems.addRow('Order Lines', {'Product': N.prod, 'Quantity': q, 'Unit Price': p});
    const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; await sleep(20000);
    const l = await lines(); c.saw('20 s after saving: ' + l.map(x => `${x.Quantity} x ${x['Unit Price']}`).join('; '));
    if (l.some(x => num(x['Unit Price']) === 9999999.99 && num(x.Quantity) !== 1)) { c.saw('typed prices were overwritten by the product price (known, E2E-NEW-B24): typed a second time'); await ems.open('Orders', S.order); for (const [n, p] of [[2, 0.01], [3, 100]]) await ems.editRow('Order Lines', n, {'Unit Price': p}); await ems.save(); }
  }
  await c.lines('Orders', S.order, 'Order Lines', [{'Quantity': 1, 'Unit Price': 9999999.99, 'Subtotal': 9999999.99}, {'Quantity': 1000000, 'Unit Price': 0.01, 'Subtotal': 10000}, {'Quantity': 0.01, 'Unit Price': 100, 'Subtotal': 1}], {secs: 60});
  await c.until('Orders', S.order, {'Untaxed Amount': 10010000.99, 'Tax': 0, 'Total': 10010000.99, 'Customer Reference': ref}, 60);
}, {limit: 300});
await T.step(5, async c => {
  await ems.open('Orders', T.need('order'));
  const shown = await ems.addRow('Order Lines', {'Product': N.prod, 'Quantity': 0.001, 'Unit Price': 0.005});
  c.eq('quantity on the screen after leaving the field', String(shown['Quantity']), /^0(\.00)?$/); c.eq('price on the screen after leaving the field', String(shown['Unit Price']), /^0\.0[01]$/);
  c.saw(`typed 0.001 and 0.005; the line shows ${shown['Quantity']} and ${shown['Unit Price']}`);
  c.saved('save', await ems.save()); await sleep(20000);
  const l = await lines(), x = l.find(y => num(y.Quantity) === num(shown['Quantity'])) || {};
  c.saw('stored 20 s later: ' + l.map(y => `${y.Quantity} x ${y['Unit Price']} = ${y.Subtotal}`).join('; '));
  c.ok('quantity stored as shown', l.length === 4 && !!x.Quantity, l.length + ' lines'); if (x.Quantity && num(x['Unit Price']) !== num(shown['Unit Price'])) c.saw(`the price shown was ${shown['Unit Price']}, stored ${x['Unit Price']} (known, E2E-NEW-B24)`);
  await ems.open('Orders', S.order); const back = await ems.editRow('Order Lines', 4, {'Quantity': 'abc'}).catch(e => ({error: e.message.slice(0, 100)})); c.ok('letters are not taken', !/abc/.test(JSON.stringify(back.Quantity || back.shown || '')), JSON.stringify(back).slice(0, 200)); await ems.discard();
  if (l.length > 3) { await ems.open('Orders', S.order); await ems.deleteRow('Order Lines', 4, {unlink: true}); c.saved('line taken off', await ems.save()); }
  await c.until('Orders', S.order, {'Total': 10010000.99}, 90);
}, {limit: 400});

// ═══ part 3
const N = S.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const born = async (ws, id, table) => { for (let i = 0; i < 60; i++) { const l = await api.related(ws, id, table, []).catch(() => []); if (l[0]) return l[0]._rowid; await sleep(2500); } };
const obr = T.name('O\'Brien "Big" & Sons');
await T.step(6, async c => {
  if ((await api.get('Orders', T.need('order'), ['Status'])).Status === 'Quotation') { await ems.open('Orders', S.order); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Orders', S.order, {'Status': 'Sales Order', 'Total': 10010000.99}, 90);
  S.delivery = S.delivery || await born('Orders', S.order, 'Deliveries'); await c.until('Transfers', T.need('delivery'), {'Status': /Ready|Done/}, 150);
  if ((await api.get('Transfers', S.delivery, ['Status'])).Status === 'Ready') { await ems.open('Transfers', S.delivery); c.saved('Validate', await ems.press('Validate')); }
  await c.until('Transfers', S.delivery, {'Status': 'Done'}, 120);
  await c.lines('Transfers', S.delivery, 'Detailed Operations', [1, 1000000, 0.01].map(q => ({'Product': `[${S.code}] ${N.prod}`, 'Quantity': q})), {secs: 60, exact: false});
  await c.until('Orders', S.order, {'Delivery Status': 'Fully Delivered'}, 90);
  if (!S.invoice) { await ems.open('Orders', S.order); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.invoice = await born('Orders', S.order, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Total': 10010000.99}, 120);
  if ((await api.get('Invoices', S.invoice, ['Status'])).Status === 'Draft') { await ems.open('Invoices', S.invoice); c.saved('Confirm invoice', await ems.press('Confirm')); }
  await c.until('Invoices', S.invoice, {'Status': 'Posted', 'Total': 10010000.99}, 90); await sleep(10000);
  const cust = (await api.get('Invoices', S.invoice, ['Customer / Vendor']))['Customer / Vendor']; c.saw('customer on the invoice: ' + cust);
  const it = await api.related('Invoices', S.invoice, 'Items', ['Account', 'Debit', 'Credit']); const d = it.reduce((s, x) => s + num(x.Debit), 0), cr = it.reduce((s, x) => s + num(x.Credit), 0);
  c.ok('debit equals credit', Math.abs(d - cr) < 0.005 && Math.abs(d - 10010000.99) < 0.005, `${d} / ${cr}`);
  const inv = await api.related('Invoices', S.invoice, 'Lines', ['Product', 'Quantity']); c.ok('quantities unchanged', [1, 1000000, 0.01].every(q => inv.some(x => num(x.Quantity) === q && String(x.Product).includes(N.prod))), JSON.stringify(inv.map(x => x.Quantity)));
}, {limit: 500});
await T.step(7, async c => {
  if (!S.q99) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.cn, 'Quotation/Order Date': '1999-12-31', 'Expiration': '2099-12-31'}); const r = await ems.submit(); if (r.rowId) S.q99 = r.rowId; else c.ok('refused with a clear message', (r.errors || []).length, r); }
  if (S.q99) { await sleep(15000); await c.rec('Orders', S.q99, {'Quotation/Order Date': '1999-12-31', 'Expiration': '2099-12-31'}); }
  await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.cn, 'Quotation/Order Date': T.day(0), 'Expiration': T.day(-10)}); const r = await ems.submit(); c.saw('expiration before the date: ' + JSON.stringify({id: !!r.rowId, e: r.errors, m: r.messages}));
  if (r.rowId) { S.qx = r.rowId; await sleep(15000); await c.rec('Orders', S.qx, {'Expiration': T.day(-10)}); const no = (await api.get('Orders', S.qx, ['Number'])).Number; await ems.list('Orders', 'Expired Quotations'); const found = JSON.stringify(await ems.listRows(no)); c.ok('the app takes it as an expired quotation', found.includes(no), found.slice(0, 200)); }
  else await ems.cancelNew();
}, {limit: 300});

// ═══ part 4
const N = S.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
S.pre = S.pre || 'Y' + T.code('prefix', 4, '123456789');
await T.step(8, async c => {
  if (!S.journal) { await ems.startNew('Journals', 'Journals'); await ems.fill({'Journal Name': N.journal, 'Sequence Prefix': S.pre, 'Type': 'Sales'}); await ems.fill({'Default Account': '510000'}); const r = await ems.submit(); c.saved('journal', r); S.journal = r.rowId; }
  for (const [k, date, year] of [['i99', '1999-12-31', '1999'], ['i2099', '2099-12-31', '2099']]) {
    if (!S[k]) { await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.idle(500, 4000); await ems.fill({'Journal': N.journal, 'Customer / Vendor': N.cn, 'Invoice Date': date}); await ems.fill({'Accounting Date': date}); await ems.addRow('Lines', {'Product': N.prod, 'Quantity': 1, 'Unit Price': 10}); const r = await ems.submit(); c.saved('invoice ' + year, r); S[k] = r.rowId; await sleep(20000); }
    await c.until('Invoices', S[k], {'Total': 10}, 60);
    if ((await api.get('Invoices', S[k], ['Status'])).Status === 'Draft') { await ems.open('Invoices', S[k]); const p = await ems.press('Confirm'); c.saw(year + ' confirm: ' + JSON.stringify({ok: p.ok, e: p.errors, m: p.messages})); await sleep(20000); }
    const v = await api.get('Invoices', S[k], ['Status', 'Number', 'Invoice Date', 'Accounting Date', 'Due Date']); c.saw(year + ': ' + JSON.stringify(v));
    c.eq(year + ' number of its own year', v.Number, new RegExp('^' + S.pre + '/' + year + '/0*1$')); c.ok(year + ' due date not before the invoice date', String(v['Due Date']).slice(0, 10) >= String(v['Invoice Date']).slice(0, 10), v['Due Date']);
  }
}, {limit: 400});
await T.step(9, async c => {
  await ems.startNew('Contacts', 'Contacts'); await ems.fill({'Name': '   '}); const r = await ems.submit(); c.ok('contact of three spaces refused', !r.rowId && ((r.errors || []).length || (r.messages || []).length), JSON.stringify({id: r.rowId, e: r.errors, m: r.messages})); if (r.rowId) { S.blankC = r.rowId; c.saw('stored: ' + JSON.stringify(await api.get('Contacts', r.rowId, ['Name', 'Display Name']))); } else await ems.cancelNew();
  await ems.startNew('Products', 'Products'); await ems.fill({'Name': '   '}); const p = await ems.submit(); c.ok('product of three spaces refused, Name asked for', !p.rowId && /Name/i.test(JSON.stringify([p.errors, p.messages])), JSON.stringify({id: p.rowId, e: p.errors, m: p.messages})); if (p.rowId) S.blankP = p.rowId; else await ems.cancelNew();
}, {limit: 200});

// ═══ part 5
const N = S.names;
await T.step(10, async c => {
  const all = [...Object.values(S.ct).map(id => ['Contacts', id]), ['Products', S.prod], ['Journals', S.journal]];
  for (const [ws, id] of all) { if ((await api.get(ws, T.need('journal') && id, ['Active'])).Active === 'off') continue; await ems.open(ws, id); const p = await ems.press('Archive'); c.ok('Archive ' + ws, p.ok, p.errors || p.messages); await c.until(ws, id, {'Active': 'off'}, 30); }
  const word = N.cn.replace('吉隆坡茶庄有限公司', '').trim();
  for (const [ws, view, w, key] of [['Contacts', 'Contacts', '茶庄', 'cn'], ['Products', 'Products', S.code, 'code'], ['Journals', 'Journals', S.pre, 'pre']]) { await sleep(3000); await ems.list(ws, view); const r = JSON.stringify(await ems.listRows(w)); c.ok(ws + ': left the list', !r.includes(key === 'cn' ? JSON.stringify(N.cn).slice(1, -1) : w), r.slice(0, 150)); }
}, {limit: 500});
