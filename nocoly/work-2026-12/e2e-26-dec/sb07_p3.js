S.names = S.names || {tpl: T.name('Office starter'), room: T.name('Meeting room')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0);
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal', "Customer's Copy", 'Optional Line'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r['Display Type'], r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const printText = async id => { const p = await printed('Quotation'); return p; };
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(4000); await n.screenshot({path: `${ems.dir}/${T.id}-print.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await (await w).saveAs(f);
    return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
const chairQty = async () => { const l = await lines(S.order); return l.filter(r => r.Product === N.chair).map(r => num(r.Quantity)).join(' '); };
const sectionSet = async (c, v) => { await calm('Orders', S.order); await ems.open('Orders', S.order); const n = await rowAt(r => r.Description === 'Extras'); c.saved('optional ' + v, await ems.editRow('Order Lines', n, {'Optional Line': v})); c.saved('save', await ems.save()); };
const check = async (c, total, q) => { await c.until('Orders', S.order, {'Total': total}, 90); await calm('Orders', S.order); await c.rec('Orders', S.order, {'Total': total}); c.eq('chair quantities ' + total, await chairQty(), q); };
await T.step(7, async c => {
  T.need('order'); if ((await lines(S.order)).length < 8) { await ems.open('Orders', S.order); await ems.addRow('Order Lines', {'Display Type': 'Section', 'Description': 'Extras'}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 1}); c.saved('save', await ems.save()); }
  await check(c, 957.6, '2 1'); c.saw(brief(await lines(S.order))); await sectionSet(c, 'on'); await check(c, 832.2, '2 0');
}, {limit: 300});
await T.step(8, async c => {
  await sectionSet(c, 'off'); await check(c, 957.6, '2 1'); await sectionSet(c, 'on'); await check(c, 832.2, '2 0');
  await ems.open('Orders', S.order); const n = await rowAt(r => r.Product === N.chair && num(r.Quantity) === 0); c.saved('take the extra', await ems.editRow('Order Lines', n, {'Quantity': 1})); c.saved('save', await ems.save()); await sleep(8000); await check(c, 957.6, '2 1');
}, {limit: 300});
await T.step(9, async c => {
  await calm('Orders', T.need('order')); if ((await api.get('Orders', S.order, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.order); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Orders', S.order, {'Status': 'Sales Order'}, 90); S.delivery = S.delivery || await born(S.order, 'Deliveries'); await c.until('Transfers', T.need('delivery'), {'Status': /Ready|Waiting/}, 90);
  const ops = await api.related('Transfers', S.delivery, 'Operations', ['Product', 'Demand']), sum = n => ops.filter(o => o.Product === n).reduce((a, o) => a + num(o.Demand), 0); c.eq('desk to deliver', sum(N.desk), 1); c.eq('chairs to deliver', sum(N.chair), 3); c.ok('nothing else', ops.every(o => [N.desk, N.chair].includes(o.Product)), ops.map(o => o.Product).join(' | '));
  if (!S.invoice) { await calm('Orders', S.order); await ems.open('Orders', S.order); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.invoice = await born(S.order, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 530, 'Tax': 51.4, 'Total': 581.4}, 90); await calm('Invoices', S.invoice);
  const il = (await api.related('Invoices', S.invoice, 'Lines', ['Sequence', 'Display Type', 'Product', 'Label', 'Quantity'])).sort((a, b) => num(a.Sequence) - num(b.Sequence)), got = il.map(r => String(r.Product || r.Label).replace('TEST 26DEC SALES ', '')).join(' / '); c.eq('invoice lines', got, /^Furniture \/ .*oak desk.* \/ Services \/ .*assembly.* \/ Delivery within two weeks$/);
  c.eq('terms on the invoice', JSON.stringify(await api.get('Invoices', S.invoice, ['Terms and Conditions'])), /Balance on delivery/);
}, {limit: 300});
