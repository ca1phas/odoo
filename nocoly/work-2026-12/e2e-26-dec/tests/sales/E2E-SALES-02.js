// ═══ part 1
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const B = T.from('E2E-SALES-01'), N = B.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// what the red mark on a cell of the lines asks for: go to the right until the mark is seen, then point at it
const marked = async table => {
  const { loc } = await ems.item(table), row = loc.locator('[class*="control-val-"].row-0').first(), mark = loc.locator('.cellControlErrorStatus').first(); await row.waitFor({timeout: 8000}); await row.hover();
  const right = async () => { const t = await loc.boundingBox(); return t.x + t.width; }, seen = async () => { const b = await mark.boundingBox().catch(() => null); return !!b && b.x + 60 < await right(); };
  for (let i = 0; i < 16 && !(await mark.count() && await seen()); i++) { await ems.page.mouse.wheel(200, 0); await sleep(400); }
  if (!(await mark.count())) return 'no mark'; let s = [];
  for (let i = 0; i < 10 && !s.length; i++) { const b = await mark.boundingBox(); if (b) await ems.page.mouse.move(b.x + 30 + i, b.y + b.height / 2); await sleep(400); s = (await ems.page.getByText(/^\s*Please fill in (?!the record)/).allInnerTexts()).map(x => x.trim()).filter(x => x && x.length < 80); } return s.join(' ');
};
// the step of the status bar that is lit
const shownStep = async field => { const { loc } = await ems.item(field); return loc.evaluate(e => [...e.querySelectorAll('.scaleText')].filter(s => getComputedStyle(s).color === 'rgb(81, 81, 81)').map(s => s.innerText.trim()).pop() || e.innerText.trim()); };
await T.step(1, async c => {
  if (S.count0 === undefined) {
    const b = await api.get('Contacts', B.buyer, ['Sales Order Count', 'Total Invoiced']), d = await api.get('Products', B.desk, ['On Hand', 'Sold']);
    S.count0 = figure(b['Sales Order Count']); S.invoiced0 = figure(b['Total Invoiced']); S.hand0 = figure(d['On Hand']); S.sold0 = figure(d['Sold']);
  }
  c.saw(`before: ${S.count0} orders, invoiced ${S.invoiced0}, on hand ${S.hand0}, sold ${S.sold0}`);
  const before = (await api.find('Orders', '', ['Number'], {where: {'Customer': B.buyer}})).length;
  await fresh('Orders', 'Quotations & Orders'); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1});
  let r = await ems.submit(); c.refused('no customer', r, /Customer/); await ems.cancelNew();
  await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer}); await ems.addRow('Order Lines', {'Quantity': 1});
  r = await ems.submit(); c.refused('a line without a product', r, /fill in the record correctly/); c.has('the mark on the line', await marked('Order Lines'), 'Please fill in Product'); await ems.cancelNew();
  await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); await ems.editRow('Order Lines', 1, {'Unit': ''});
  r = await ems.submit(); c.refused('a line without its unit', r, /fill in the record correctly/); c.has('the mark on the line', await marked('Order Lines'), 'Please fill in Unit'); await ems.cancelNew();
  c.eq('orders of the customer', (await api.find('Orders', '', ['Number'], {where: {'Customer': B.buyer}})).length, before);
}, {limit: 260});
await T.step(2, async c => {
  if (!S.order) {
    await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('PO-1001')});
    await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 2}); await ems.addRow('Order Lines', {'Product': N.assembly, 'Quantity': 2});
    const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; S.madeOn = T.day(0);
  }
  await c.until('Orders', T.need('order'), {'Status': 'Quotation', 'Number': /^S\d+$/, 'Customer Reference': T.name('PO-1001'), 'Untaxed Amount': 1160, 'Tax': 112.8, 'Total': 1272.8, 'Expiration': T.day(30), 'Tax Mode': 'Tax Excluded'}, 60);
  S.number = (await api.get('Orders', S.order, ['Number'])).Number;
  await c.lines('Orders', S.order, 'Order Lines', [{'Product': N.desk, 'Quantity': 2, 'Unit': 'Units', 'Unit Price': 500, 'Taxes': '10% G', 'Subtotal': 1000}, {'Product': N.assembly, 'Quantity': 2, 'Unit': 'Units', 'Unit Price': 80, 'Taxes': '8% S', 'Subtotal': 160}], {secs: 30});
}, {limit: 200});
await T.step(3, async c => {
  const id = T.need('order');
  await c.until('Orders', id, {'Invoice Address': new RegExp(N.accounts + '$'), 'Delivery Address': new RegExp(N.store + '$'), 'Payment Terms': '30 Days', 'Pricelist': 'Default', 'Fiscal Position': 'MY Domestic'}, 90);
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.desk, 'Description': 'Oak top, 160 x 80 cm'}, {'Product': N.assembly, 'Description': ''}], {secs: 60});
  await ems.open('Orders', id); c.eq('status shown', await shownStep('Status'), 'Quotation'); await c.form({'Invoice Address': new RegExp(N.accounts), 'Delivery Address': new RegExp(N.store), 'Payment Terms': '30 Days', 'Pricelist': 'Default', 'Total': 1272.8});
}, {limit: 200});

// ═══ part 2
const B = T.from('E2E-SALES-01'), N = B.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const plus = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10), shown = d => d.split('-').reverse().join('/');
const fine = (c, label, p) => c.ok(`${label}: no error`, !(p.errors || []).length, (p.errors || []).join(' '));
const shownStep = async field => { const { loc } = await ems.item(field); return loc.evaluate(e => [...e.querySelectorAll('.scaleText')].filter(s => getComputedStyle(s).color === 'rgb(81, 81, 81)').map(s => s.innerText.trim()).pop() || e.innerText.trim()); };
// Print › <label> on the open record: the file behind the print page, as text
const run = (cmd, args) => process.getBuiltinModule('child_process').execFileSync(cmd, args, {maxBuffer: 2e7}).toString();
const printed = async label => {
  const icon = ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first(), item = ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first();
  await ems.idle(700, 6000); for (let i = 0; i < 4 && !(await item.isVisible().catch(() => false)); i++) { await icon.click(); await item.waitFor({timeout: 5000}).catch(() => {}); }
  const news = ems.page.context().waitForEvent('page', {timeout: 25000}).catch(() => null); await item.click();
  const n = await news; if (!n) throw new Error(`the print "${label}" opened no window`); try {
    await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(3000);
    const w = n.waitForEvent('download', {timeout: 45000}).catch(() => null); await b.click(); const d = await w; if (!d) throw new Error(`the print "${label}" gave no file`); const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await d.saveAs(f);
    return run('unzip', ['-p', f, 'word/document.xml']).replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  } finally { await n.close().catch(() => {}); }
};
await T.step(4, async c => {
  await ems.open('Orders', T.need('order')); const p = await printed('Quotation'), g = await api.get('Orders', S.order, ['Expiration']);
  c.has('customer', p, N.buyer); c.has('order number', p, S.number); c.has('expiration date', p, shown(String(g.Expiration).slice(0, 10)));
  c.ok('the desk with its description', p.includes(N.desk) && p.indexOf('Oak top, 160 x 80 cm') > p.indexOf(N.desk), p.slice(p.indexOf(N.desk), p.indexOf(N.desk) + 120)); c.has('assembly', p, N.assembly);
  const sums = (p.match(/Untaxed Amount.*/) || [p.slice(-300)])[0].slice(0, 200); // the two tax lines stand in one cell, their amounts in the next
  c.ok('tax 8% and tax 10% stand apart', /8% on RM 160\.00.*10% on RM 1,000\.00.*RM 12\.80.*RM 100\.00/.test(sums), sums); c.has('total', p, '1,272.80');
}, {limit: 200});
await T.step(5, async c => {
  const id = T.need('order'); await ems.open('Orders', id); fine(c, 'Mark as Sent', await ems.press('Mark as Sent'));
  await c.until('Orders', id, {'Status': 'Quotation Sent'}, 60); await ems.reload(); c.eq('status shown', await shownStep('Status'), 'Quotation Sent');
  const b = await names(); c.ok('Confirm and Cancel offered', b.includes('Confirm') && b.includes('Cancel'), b.join(', ')); c.ok('Mark as Sent not offered', !b.includes('Mark as Sent'), b.join(', '));
});
await T.step(6, async c => {
  const id = T.need('order'); await ems.open('Orders', id); fine(c, 'Confirm', await ems.press('Confirm')); const at = Date.now();
  await c.until('Orders', id, {'Status': 'Sales Order', 'Quotation/Order Date': x => Math.abs(Date.parse(String(x).replace(' ', 'T') + '+08:00') - at) < 6 * 60000, 'Invoice Status': 'To Invoice', 'Delivery Status': 'Not Delivered'}, 90);
  S.orderedOn = String((await api.get('Orders', id, ['Quotation/Order Date']))['Quotation/Order Date']).slice(0, 10);
  await ems.reload(); c.eq('status shown', await shownStep('Status'), 'Sales Order'); c.eq('Expiration shown', await ems.visible('Expiration'), false);
  for (const f of ['Customer', 'Pricelist']) { const s = await ems.state(f); c.ok(`${f} is closed`, s.shown && s.readonly, JSON.stringify(s).slice(0, 120)); }
  await c.form({'Invoice Status': 'To Invoice', 'Delivery Status': 'Not Delivered'});
});
await T.step(7, async c => {
  const id = T.need('order'); let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !r.length; await sleep(1500)) r = await api.related('Orders', id, 'Deliveries', ['Status']);
  c.eq('deliveries', r.length, 1); S.delivery = r[0] && r[0]._rowid;
  await c.until('Transfers', T.need('delivery'), {'Status': 'Ready', 'Contact': new RegExp(N.store + '$'), 'Source Document': S.number, 'Source Location': 'WH/Stock', 'Scheduled Date': plus(S.orderedOn, 3)}, 90);
  await c.lines('Transfers', S.delivery, 'Operations', [{'Product': N.desk, 'Demand': 2}], {secs: 30});
  await c.lines('Transfers', S.delivery, 'Detailed Operations', [{'Product': N.desk, 'Quantity': 2, 'From': 'WH/Stock'}], {secs: 60});
  await ems.open('Transfers', S.delivery); await c.form({'Source Document': S.number, 'Contact': new RegExp(N.store)});
}, {limit: 240});
await T.step(8, async c => {
  const id = T.need('order'); if (S.handBefore === undefined) S.handBefore = figure((await api.get('Products', B.desk, ['On Hand']))['On Hand']);
  if ((await api.get('Transfers', T.need('delivery'), ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.delivery); fine(c, 'Validate', await ems.press('Validate')); }
  await c.until('Transfers', S.delivery, {'Status': 'Done'}, 90); await c.until('Products', B.desk, {'On Hand': S.handBefore - 2}, 60); c.eq('on hand against step 1', S.handBefore, S.hand0);
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.desk, 'Quantity Delivered': 2}, {'Product': N.assembly, 'Quantity Delivered': x => figure(x) === 0}], {secs: 90});
  await c.until('Orders', id, {'Delivery Status': 'Partially Delivered'}, 90); await ems.open('Orders', id); await c.form({'Delivery Status': 'Partially Delivered'});
}, {limit: 300});
await T.step(9, async c => {
  const id = T.need('order'); await ems.open('Orders', id); const n = (await ems.rows('Order Lines')).findIndex(r => r.Product === N.assembly) + 1; c.ok('the assembly line is there', n > 0, n);
  const back = await ems.editRow('Order Lines', n, {'Quantity Delivered': 2}); c.saw('typed ' + JSON.stringify(back)); c.saved('order', await ems.save());
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.desk, 'Quantity Delivered': 2}, {'Product': N.assembly, 'Quantity Delivered': 2}], {secs: 30});
  await c.until('Orders', id, {'Delivery Status': 'Fully Delivered', 'Invoice Status': 'To Invoice'}, 90);
}, {limit: 200});

// ═══ part 3
const B = T.from('E2E-SALES-01'), N = B.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, none = x => figure(x) === 0;
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const fine = (c, label, p) => c.ok(`${label}: no error`, !(p.errors || []).length, (p.errors || []).join(' '));
await T.step(10, async c => {
  const id = T.need('order');
  if (!S.invoice) {
    await ems.open('Orders', id); fine(c, 'Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}}));
    let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !r.length; await sleep(1500)) r = await api.related('Orders', id, 'Invoices', ['Status']); c.eq('invoices', r.length, 1); S.invoice = r[0] && r[0]._rowid;
  }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Type': 'Customer Invoice', 'Customer / Vendor': new RegExp(N.accounts + '$'), 'Delivery Address': new RegExp(N.store + '$'), 'Customer Reference': T.name('PO-1001'), 'Source Document': S.number, 'Payment Terms': '30 Days', 'Journal': /Sales/, 'Untaxed Amount': 1160, 'Tax': 112.8, 'Total': 1272.8}, 90);
  await c.lines('Invoices', S.invoice, 'Lines', [{'Product': N.desk, 'Quantity': 2, 'Unit Price': 500}, {'Product': N.assembly, 'Quantity': 2, 'Unit Price': 80}], {secs: 30});
  await c.until('Orders', id, {'Invoice Status': 'Fully Invoiced'}, 90); await ems.open('Orders', id); await c.form({'Invoice Status': 'Fully Invoiced'});
  const b = await names(); c.ok('Create Invoice not offered', !b.includes('Create Invoice'), b.join(', '));
}, {limit: 240});
await T.step(11, async c => {
  const id = T.need('invoice'); if ((await api.get('Invoices', id, ['Status'])).Status === 'Draft') { await ems.open('Invoices', id); fine(c, 'Confirm', await ems.press('Confirm')); }
  await c.until('Invoices', id, {'Status': 'Posted', 'Number': /^INV/, 'Invoice Date': T.day(0), 'Due Date': T.day(30), 'Amount Due': 1272.8, 'Payment Status': 'Not Paid', 'MyInvois State': ''}, 90);
  S.invoiceNo = (await api.get('Invoices', id, ['Number'])).Number;
  await c.lines('Invoices', id, 'Items', [{'Account': /^220100/, 'Debit': 1272.8, 'Credit': none}, {'Account': /^510000/, 'Debit': none, 'Credit': 1000}, {'Account': /^510000/, 'Debit': none, 'Credit': 160}, {'Account': /^470200/, 'Debit': none, 'Credit': 100}, {'Account': /^470200/, 'Debit': none, 'Credit': 12.8}], {secs: 90});
  await ems.open('Invoices', id); await c.form({'Number': S.invoiceNo, 'Total': 1272.8, 'Amount Due': 1272.8}); await ems.tab('Journal Items'); let rows = []; for (const t0 = Date.now(); Date.now() - t0 < 20000 && rows.length < 5; await sleep(1000)) rows = await ems.rows('Items').catch(() => []); c.eq('lines on the tab Journal Items', rows.length, 5);
}, {limit: 240});

// ═══ part 4
const B = T.from('E2E-SALES-01'), N = B.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, none = x => figure(x) === 0;
// a button whose window is slow to draw: wait for its fields, read them, type, press OK
const pressForm = async (name, values, look) => {
  await ems.press(name, {confirm: false}); const w = ems.page.locator('.hap-modal:visible').last(); await w.locator('.customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000);
  if (look) await look(); if (values) await ems.fill(values); await w.locator('button').filter({hasText: /^\s*(OK|Confirm)\s*$/}).last().click();
  const messages = await ems.watch(2500), errors = (await w.isVisible().catch(() => false)) ? await ems.formErrors().catch(() => []) : []; await ems.idle(600, 5000); return {messages, errors};
};
await T.step(12, async c => {
  const id = T.need('invoice');
  if (!(await api.related('Invoices', id, 'Payments', ['Amount'])).length) {
    await ems.open('Invoices', id); const p = await pressForm('Pay', null, async () => { await c.form({'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': 1272.8, 'Payment Date': T.day(0)}); });
    c.ok('Pay: no error', !p.errors.length, p.errors.join(' '));
  }
  await c.until('Invoices', id, {'Payment Status': 'Paid', 'Amount Due': 0, 'Status': 'Posted'}, 90);
  const pays = await c.lines('Invoices', id, 'Payments', [{'Amount': 1272.8, 'Journal': 'Bank', 'Date': T.day(0)}], {secs: 60}); S.payment = pays[0] && pays[0]._rowid;
  let e = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !e.length; await sleep(1500)) e = await api.related('Payments', T.need('payment'), 'Journal Entry', ['Number']); c.eq('entry of the payment', e.length, 1);
  await c.lines('Invoices', e[0]._rowid, 'Items', [{'Account': /bank|outstanding/i, 'Debit': 1272.8, 'Credit': none}, {'Account': /^220100/, 'Debit': none, 'Credit': 1272.8}], {secs: 60});
  await ems.open('Invoices', id); await c.form({'Payment Status': 'Paid', 'Amount Due': none});
}, {limit: 240});
await T.step(13, async c => {
  await c.until('Orders', T.need('order'), {'Status': 'Sales Order', 'Delivery Status': 'Fully Delivered', 'Invoice Status': 'Fully Invoiced'}, 30);
  await c.until('Contacts', B.buyer, {'Sales Order Count': S.count0 + 1, 'Total Invoiced': S.invoiced0 + 1272.8}, 90); await c.until('Products', B.desk, {'Sold': S.sold0 + 2}, 90);
  await ems.open('Contacts', B.buyer); await c.form({'Sales Order Count': S.count0 + 1, 'Total Invoiced': S.invoiced0 + 1272.8});
}, {limit: 240});
