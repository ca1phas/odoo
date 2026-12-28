// ═══ part 1
const B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, zero = x => num(x) === 0;
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
// the lines of an order, as stored
const lines = async order => api.related('Orders', order, 'Order Lines', ['Product', 'Display Type', 'Description', 'Quantity', 'Quantity Delivered', 'Unit Price']);
// the money comes: the window must offer the whole amount, Manual Payment of the journal Bank, today
const pay = async (c, id, amount) => {
  await poll(async () => (await api.get('Invoices', id, ['Amount Due']))['Amount Due'], x => num(x) === amount, 60); await ems.open('Invoices', id); await ems.press('Pay', {confirm: false});
  for (let i = 0; i < 3 && num(await poll(() => ems.value('Payment Amount'), x => num(x) === amount, 15)) !== amount; i++) { c.saw('the Pay window did not fill in Payment Amount: closed and opened again'); await page.keyboard.press('Escape'); await sleep(3000); await ems.open('Invoices', id); await ems.press('Pay', {confirm: false}); }
  await c.form({'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': amount, 'Payment Date': T.day(0)}); c.saved('Pay', await ems.submit()); await c.until('Invoices', id, {'Payment Status': 'Paid', 'Amount Due': 0}, 90);
};
// what a document books, debit less credit, by account: {'220100': 355.92, '440400': -324, …}
const booked = async (c, id, want) => {
  const right = o => Object.keys(o).length === Object.keys(want).length && Object.entries(want).every(([k, v]) => Math.abs((o[k] ?? NaN) - v) < .005);
  const o = await poll(async () => { const s = {}; for (const r of await api.related('Invoices', id, 'Items', ['Account', 'Debit', 'Credit'])) { const k = String(r.Account).slice(0, 6); s[k] = Math.round(((s[k] || 0) + num(r.Debit) - num(r.Credit)) * 100) / 100; } return s; }, o => o && right(o)) || {};
  c.ok(`the entry (debit less credit by account) is ${JSON.stringify(want)}`, right(o), JSON.stringify(o)); c.eq('the entry balances', Math.round(Object.values(o).reduce((x, y) => x + y, 0) * 100) / 100, 0);
};
// what the button told the user: this browser does not show it, the run history keeps it
const DOWN = '6b2a9d95becccd95cf7fb58a', clock = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = (since, title) => process.getBuiltinModule('child_process').execFileSync('python3', [L.ROOT + '/said.py', '--wf', DOWN, '--since', since, '--title', title], {timeout: 60000, stdio: ['ignore', 'pipe', 'ignore']}).toString().trim();
await T.step(1, async c => {
  if (!S.order) {
    await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('PO-DEPOSIT')});
    await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 2}); await ems.addRow('Order Lines', {'Product': N.assembly, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId;
  }
  const id = T.need('order'); await c.until('Orders', id, {'Untaxed Amount': 1080, 'Tax': 106.4, 'Total': 1186.4}, 60); S.number = (await api.get('Orders', id, ['Number'])).Number;
  if ((await api.get('Orders', id, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', id); await press(c, 'Confirm'); }
  await c.until('Orders', id, {'Status': 'Sales Order', 'Invoice Status': 'To Invoice', 'Total': 1186.4}, 90); await ems.open('Orders', id); const b = await names(); c.ok('Down Payment is offered', b.includes('Down Payment'), b.join(', '));
}, {limit: 200});
await T.step(2, async c => {
  const id = T.need('order');
  for (const [kind, value, words] of [['Percentage', 0, /must be more than 0/], ['Percentage', 120, /cannot be more than 100% of the order/], ['Fixed Amount', 5000, /cannot be more than the total of the order, RM ?1,?186\.40/]]) {
    const since = clock(); await ems.open('Orders', id); const p = await ems.press('Down Payment', {fill: {'Down Payment Type': kind, 'Down Payment Value': value}});
    const text = await poll(async () => said(since, S.number), x => words.test(x || ''), 90); c.eq(`${kind} ${value}: the user is told`, text, words); c.saw(`the window answered ok ${p.ok}, ${[...(p.errors || []), ...(p.messages || [])].join(' ')}`);
  }
  c.eq('invoices of the order', (await api.related('Orders', id, 'Invoices', [])).length, 0); c.eq('lines of the order', (await lines(id)).length, 2); await c.rec('Orders', id, {'Total': 1186.4});
}, {limit: 235});
await T.step(3, async c => {
  const id = T.need('order'); if (!S.deposit) { await ems.open('Orders', id); await press(c, 'Down Payment', {fill: {'Down Payment Type': 'Percentage', 'Down Payment Value': 30}}); S.deposit = await born('Orders', id, 'Invoices'); }
  await c.until('Invoices', T.need('deposit'), {'Status': 'Draft', 'Type': 'Customer Invoice', 'Untaxed Amount': 324, 'Tax': 31.92, 'Total': 355.92}, 90);
  await c.lines('Invoices', S.deposit, 'Lines', [{'Label': /Down payment of 30%/i, 'Unit Price': 300, 'Taxes': '10% G', 'Account': /^440400/}, {'Label': /Down payment of 30%/i, 'Unit Price': 24, 'Taxes': '8% S', 'Account': /^440400/}], {secs: 60});
  const draft = l => (l || []).filter(x => /\(Draft\)/.test(x.Description)), l = await poll(() => lines(id), x => draft(x).length >= 2, 60);
  c.eq('headings Down Payments', l.filter(x => x['Display Type'] === 'Section' && /Down Payments/i.test(x.Description)).length, 1); c.eq('lines marked (Draft)', draft(l).length, 2); c.ok('their quantity is 0', draft(l).length && draft(l).every(x => zero(x.Quantity)), draft(l).map(x => `${x.Description} ${x.Quantity}`).join(' | '));
  await c.until('Orders', id, {'Total': 1186.4, 'Invoice Status': 'To Invoice'}, 60);
}, {limit: 235});
await T.step(4, async c => {
  const id = T.need('deposit'); if ((await api.get('Invoices', id, ['Status'])).Status === 'Draft') { await ems.open('Invoices', id); await press(c, 'Confirm'); }
  await c.until('Invoices', id, {'Status': 'Posted'}, 90); if ((await api.get('Invoices', id, ['Payment Status']))['Payment Status'] !== 'Paid') await pay(c, id, 355.92);
  await booked(c, id, {'220100': 355.92, '440400': -324, '470200': -31.92});
  const g = await api.get('Invoices', id, ['Number', 'Invoice Date']); S.depositNo = g.Number; const day = String(g['Invoice Date']).slice(0, 10).split('-').reverse().join('/');
  const d = await poll(async () => (await lines(T.need('order'))).filter(x => String(x.Description).includes(g.Number)), x => (x || []).length >= 2, 60) || [];
  c.eq('lines that name the invoice', d.length, 2); c.ok(`they name its date ${day} and no longer say (Draft)`, d.length && d.every(x => x.Description.includes(day) && !/Draft/.test(x.Description)), d.map(x => x.Description).join(' | '));
}, {limit: 235});

// ═══ part 2
const B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, zero = x => num(x) === 0;
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
// the lines of an order, as stored
const lines = async order => api.related('Orders', order, 'Order Lines', ['Product', 'Display Type', 'Description', 'Quantity', 'Quantity Delivered', 'Unit Price']);
// the money comes: the window must offer the whole amount, Manual Payment of the journal Bank, today
const pay = async (c, id, amount) => {
  await poll(async () => (await api.get('Invoices', id, ['Amount Due']))['Amount Due'], x => num(x) === amount, 60); await ems.open('Invoices', id); await ems.press('Pay', {confirm: false});
  for (let i = 0; i < 3 && num(await poll(() => ems.value('Payment Amount'), x => num(x) === amount, 15)) !== amount; i++) { c.saw('the Pay window did not fill in Payment Amount: closed and opened again'); await page.keyboard.press('Escape'); await sleep(3000); await ems.open('Invoices', id); await ems.press('Pay', {confirm: false}); }
  await c.form({'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': amount, 'Payment Date': T.day(0)}); c.saved('Pay', await ems.submit()); await c.until('Invoices', id, {'Payment Status': 'Paid', 'Amount Due': 0}, 90);
};
// what a document books, debit less credit, by account: {'220100': 355.92, '440400': -324, …}
const booked = async (c, id, want) => {
  const right = o => Object.keys(o).length === Object.keys(want).length && Object.entries(want).every(([k, v]) => Math.abs((o[k] ?? NaN) - v) < .005);
  const o = await poll(async () => { const s = {}; for (const r of await api.related('Invoices', id, 'Items', ['Account', 'Debit', 'Credit'])) { const k = String(r.Account).slice(0, 6); s[k] = Math.round(((s[k] || 0) + num(r.Debit) - num(r.Credit)) * 100) / 100; } return s; }, o => o && right(o)) || {};
  c.ok(`the entry (debit less credit by account) is ${JSON.stringify(want)}`, right(o), JSON.stringify(o)); c.eq('the entry balances', Math.round(Object.values(o).reduce((x, y) => x + y, 0) * 100) / 100, 0);
};
// what the button told the user: this browser does not show it, the run history keeps it
const DOWN = '6b2a9d95becccd95cf7fb58a', clock = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = (since, title) => process.getBuiltinModule('child_process').execFileSync('python3', [L.ROOT + '/said.py', '--wf', DOWN, '--since', since, '--title', title], {timeout: 60000, stdio: ['ignore', 'pipe', 'ignore']}).toString().trim();
await T.step(5, async c => {
  await ems.open('Orders', T.need('order')); const n = await poll(async () => (await ems.rows('Order Lines')).findIndex(r => String(r.Description).includes(T.need('depositNo'))) + 1, x => x > 0, 30); c.ok('a deposit line stands in the table', n > 0, n);
  await ems.openRow('Order Lines', n); const o = {}; for (const f of ['Unit Price', 'Quantity', 'Description', 'Taxes']) { const W = {ws: 'Order Lines'}, s = await ems.state(f, W), grey = await (await ems.item(f, W)).loc.locator('.controlDisabled').count(); o[f] = !s.shown ? 'not shown' : s.readonly || grey ? 'closed' : 'open'; } // a closed text of several lines is told by its grey box only await ems.closeRow();
  c.eq('Unit Price of the deposit line', o['Unit Price'], 'closed'); c.ok('its other fields are closed too', Object.values(o).every(x => x !== 'open'), JSON.stringify(o));
}, {limit: 120});
await T.step(6, async c => {
  const id = T.need('order'); S.delivery = S.delivery || await born('Orders', id, 'Deliveries'); await c.lines('Transfers', T.need('delivery'), 'Operations', [{'Product': N.desk, 'Demand': 2}], {secs: 60});
  if ((await api.get('Transfers', S.delivery, ['Status'])).Status !== 'Done') { await c.until('Transfers', S.delivery, {'Status': 'Ready'}, 90); await ems.open('Transfers', S.delivery); await press(c, 'Validate'); } await c.until('Transfers', S.delivery, {'Status': 'Done'}, 90);
  const l = (await lines(id)).find(x => x.Product === N.assembly); if (num(l['Quantity Delivered']) !== 1) { await ems.open('Orders', id); const n = await poll(async () => (await ems.rows('Order Lines')).findIndex(r => r.Product === N.assembly) + 1, x => x > 0, 30); await ems.editRow('Order Lines', n, {'Quantity Delivered': 1}); c.saved('order', await ems.save()); }
  await c.until('Orders', id, {'Delivery Status': 'Fully Delivered', 'Invoice Status': 'To Invoice'}, 90); c.eq('deliveries of the order', (await api.related('Orders', id, 'Deliveries', [])).length, 1);
}, {limit: 235});
await T.step(7, async c => {
  const id = T.need('order'); if (!S.final) { await ems.open('Orders', id); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.final = await born('Orders', id, 'Invoices', [T.need('deposit')]); }
  await c.until('Invoices', T.need('final'), {'Status': 'Draft', 'Untaxed Amount': 756, 'Tax': 74.48, 'Total': 830.48}, 90);
  await c.lines('Invoices', S.final, 'Lines', [{'Product': N.desk, 'Quantity': 2, 'Unit Price': 500, 'Subtotal': 1000}, {'Product': N.assembly, 'Quantity': 1, 'Unit Price': 80, 'Subtotal': 80}, {'Display Type': 'Section', 'Label': /Down Payments/i}, {'Product': '', 'Subtotal': -300}, {'Product': '', 'Subtotal': -24}], {secs: 60});
  await c.until('Orders', id, {'Invoice Status': 'Fully Invoiced', 'Total': 1186.4}, 90);
}, {limit: 200});
await T.step(8, async c => {
  const id = T.need('final'); if ((await api.get('Invoices', id, ['Status'])).Status === 'Draft') { await ems.open('Invoices', id); await press(c, 'Confirm'); } await c.until('Invoices', id, {'Status': 'Posted'}, 90);
  if ((await api.get('Invoices', id, ['Payment Status']))['Payment Status'] !== 'Paid') await pay(c, id, 830.48); await booked(c, id, {'220100': 830.48, '440400': 324, '510000': -1080, '470200': -74.48});
  const a = await api.get('Invoices', T.need('deposit'), ['Total']), b = await api.get('Invoices', id, ['Total']), o = await api.get('Orders', T.need('order'), ['Total']); c.eq('both invoices make the total of the order', num(a.Total) + num(b.Total), num(o.Total));
}, {limit: 235});

// ═══ part 3
const B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, zero = x => num(x) === 0;
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
// the lines of an order, as stored
const lines = async order => api.related('Orders', order, 'Order Lines', ['Product', 'Display Type', 'Description', 'Quantity', 'Quantity Delivered', 'Unit Price']);
// the money comes: the window must offer the whole amount, Manual Payment of the journal Bank, today
const pay = async (c, id, amount) => {
  await poll(async () => (await api.get('Invoices', id, ['Amount Due']))['Amount Due'], x => num(x) === amount, 60); await ems.open('Invoices', id); await ems.press('Pay', {confirm: false});
  for (let i = 0; i < 3 && num(await poll(() => ems.value('Payment Amount'), x => num(x) === amount, 15)) !== amount; i++) { c.saw('the Pay window did not fill in Payment Amount: closed and opened again'); await page.keyboard.press('Escape'); await sleep(3000); await ems.open('Invoices', id); await ems.press('Pay', {confirm: false}); }
  await c.form({'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': amount, 'Payment Date': T.day(0)}); c.saved('Pay', await ems.submit()); await c.until('Invoices', id, {'Payment Status': 'Paid', 'Amount Due': 0}, 90);
};
// what a document books, debit less credit, by account: {'220100': 355.92, '440400': -324, …}
const booked = async (c, id, want) => {
  const right = o => Object.keys(o).length === Object.keys(want).length && Object.entries(want).every(([k, v]) => Math.abs((o[k] ?? NaN) - v) < .005);
  const o = await poll(async () => { const s = {}; for (const r of await api.related('Invoices', id, 'Items', ['Account', 'Debit', 'Credit'])) { const k = String(r.Account).slice(0, 6); s[k] = Math.round(((s[k] || 0) + num(r.Debit) - num(r.Credit)) * 100) / 100; } return s; }, o => o && right(o)) || {};
  c.ok(`the entry (debit less credit by account) is ${JSON.stringify(want)}`, right(o), JSON.stringify(o)); c.eq('the entry balances', Math.round(Object.values(o).reduce((x, y) => x + y, 0) * 100) / 100, 0);
};
// what the button told the user: this browser does not show it, the run history keeps it
const DOWN = '6b2a9d95becccd95cf7fb58a', clock = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = (since, title) => process.getBuiltinModule('child_process').execFileSync('python3', [L.ROOT + '/said.py', '--wf', DOWN, '--since', since, '--title', title], {timeout: 60000, stdio: ['ignore', 'pipe', 'ignore']}).toString().trim();
await T.step(9, async c => {
  if (!S.order2) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('fixed deposit')}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S.order2 = r.rowId; }
  const id = T.need('order2'); await c.until('Orders', id, {'Untaxed Amount': 500, 'Tax': 50, 'Total': 550}, 60);
  if ((await api.get('Orders', id, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', id); await press(c, 'Confirm'); } await c.until('Orders', id, {'Status': 'Sales Order', 'Invoice Status': 'To Invoice'}, 90);
  if (!S.deposit2) { await ems.open('Orders', id); await press(c, 'Down Payment', {fill: {'Down Payment Type': 'Fixed Amount', 'Down Payment Value': 200}}); S.deposit2 = await born('Orders', id, 'Invoices'); }
  if ((await api.get('Invoices', T.need('deposit2'), ['Status'])).Status !== 'Cancelled') {
    await c.until('Invoices', S.deposit2, {'Status': 'Draft', 'Untaxed Amount': 181.82, 'Tax': 18.18, 'Total': 200}, 90); await poll(async () => (await lines(id)).filter(x => /\(Draft\)/.test(x.Description)), undefined, 60);
    await ems.open('Invoices', S.deposit2); await press(c, 'Cancel');
  }
  await c.until('Invoices', S.deposit2, {'Status': 'Cancelled'}, 90); const l = await poll(async () => (await lines(id)).filter(x => /\(Cancelled\)/.test(x.Description)), undefined, 60) || [];
  c.eq('the deposit line of the order', l.map(x => x.Description).join(' | '), /Down Payment.*\(Cancelled\)/i);
}, {limit: 235});
await T.step(10, async c => {
  const id = T.need('order2'); if (!S.full) { await ems.open('Orders', id); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.full = await born('Orders', id, 'Invoices', [T.need('deposit2')]); }
  await c.until('Invoices', T.need('full'), {'Status': 'Draft', 'Untaxed Amount': 500, 'Tax': 50, 'Total': 550}, 90); const l = await api.related('Invoices', S.full, 'Lines', ['Product', 'Display Type', 'Label', 'Subtotal']);
  c.eq('lines with an amount', l.filter(x => !zero(x.Subtotal)).map(x => `${x.Product} ${num(x.Subtotal)}`).join(' | '), `${N.desk} 500`); await c.until('Orders', id, {'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 200});

// ═══ part 4
const B = T.from('E2E-SALES-01'), N = B.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, zero = x => num(x) === 0;
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
// the lines of an order, as stored
const lines = async order => api.related('Orders', order, 'Order Lines', ['Product', 'Display Type', 'Description', 'Quantity', 'Quantity Delivered', 'Unit Price']);
// the money comes: the window must offer the whole amount, Manual Payment of the journal Bank, today
await T.step(11, async c => {
  const old = T.need('order'), was = await api.get('Orders', old, ['Number', 'Customer Reference']);
  if (!S.again) {
    await ems.list('Orders', 'Quotations & Orders'); const r = await poll(() => ems.listRows(was.Number), x => Array.isArray(x) && x.length === 1, 30); c.eq('rows with the number of the first order', (r || []).length, 1);
    const item = ems.page.locator('.hap-dropdown:visible li, .hap-menu:visible li, .ming.Menu:visible .MenuItem').filter({hasText: /^\s*Recreate\s*$/}).first(), head = ems.page.locator('.control-rowHead.row-0').first();
    for (let i = 0; i < 4 && !(await item.isVisible().catch(() => false)); i++) { await head.hover(); await head.locator('.moreOperate').click({force: true}); await item.waitFor({timeout: 5000}).catch(() => {}); }
    await item.click(); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(800, 8000);
    const n = await poll(async () => (await ems.rows('Order Lines')).length, x => x >= 3, 30); c.saw(`the new form starts with ${n} lines`); const p = await ems.submit(); c.saved('the new quotation', p); S.again = p.rowId;
  }
  const id = T.need('again'); await poll(() => lines(id), x => x && x.length === 3, 90);
  await c.until('Orders', id, {'Status': 'Quotation', 'Number': x => /^S\d+$/.test(x) && x !== was.Number, 'Quotation/Order Date': T.day(0), 'Expiration': T.day(30), 'Customer Reference': '', 'Untaxed Amount': 1080, 'Tax': 106.4, 'Total': 1186.4}, 60);
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.desk, 'Quantity': 2, 'Unit Price': 500}, {'Product': N.assembly, 'Quantity': 1, 'Unit Price': 80}], {secs: 60}); for (const t of ['Deliveries', 'Invoices']) c.eq(`${t} of the new quotation`, (await api.related('Orders', id, t, [])).length, 0);
  await ems.open('Orders', id); await c.form({'Customer Reference': '', 'Total': 1186.4});
  // give back what the second order holds: its desk is reserved and its invoice is a draft
  if (S.order2 && (await api.get('Orders', S.order2, ['Status'])).Status === 'Sales Order') { await ems.open('Orders', S.order2); await press(c, 'Cancel'); await c.until('Orders', S.order2, {'Status': 'Cancelled'}, 60); }
}, {limit: 235});
