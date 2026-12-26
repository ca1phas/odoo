S.names = S.names || {truck: T.name('Own truck')}; const B = T.from('E2E-SALES-01'), N = B.names, V = T.from('E2E-SALES-09'), M = V.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const quote = async (c, ref, rows) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name(ref)}); for (const r of rows) await ems.addRow('Order Lines', r); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
const lines = async id => api.related('Orders', id, 'Order Lines', ['Product', 'Description', 'Quantity', 'Unit Price', 'Subtotal', 'Taxes']);
const charge = async id => (await lines(id)).filter(r => r.Product === N.charge);
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
// Add Shipping: the window proposes a method; take another one when asked for
const ship = async (c, id, method) => { await calm('Orders', id); await ems.open('Orders', id); await ems.press('Add Shipping', {confirm: false}); await sleep(3000); if (method) { await ems.fill({'Shipping Method': method}); await sleep(3000); } const w = {method: await ems.value('Shipping Method'), cost: await ems.value('Cost')}; c.saw(`window: ${w.method} / ${w.cost}`); c.saved('Add Shipping', await ems.submit()); return w; };
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(4000); await n.screenshot({path: `${ems.dir}/${T.id}-print.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await (await w).saveAs(f);
    return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
const confirm = async (c, id) => { await calm('Orders', id); if ((await api.get('Orders', id, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', id); c.saved('Confirm', await ems.press('Confirm')); } await c.until('Orders', id, {'Status': 'Sales Order'}, 90); };
const validate = async (c, d) => { await calm('Transfers', d); if ((await api.get('Transfers', d, ['Status'])).Status !== 'Done') { await ems.open('Transfers', d); c.saved('Validate', await ems.press('Validate')); } await c.until('Transfers', d, {'Status': 'Done'}, 90); };
await T.step(5, async c => {
  await confirm(c, T.need('q')); S.d = S.d || await born(S.q, 'Deliveries'); await c.until('Transfers', T.need('d'), {'Status': /Ready|Waiting/, 'Carrier': M.courier, 'Weight': 20}, 90);
  const ops = await api.related('Transfers', S.d, 'Operations', ['Product']); c.ok('no line for the charge', ops.length === 1 && ops[0].Product === N.chair, ops.map(o => o.Product).join(' | '));
  await validate(c, S.d); await c.until('Transfers', S.d, {'Shipping Cost': 40.5}, 90); await c.until('Orders', S.q, {'Delivery Status': 'Fully Delivered'}, 90);
  if (!S.invoice) { await calm('Orders', S.q); await ems.open('Orders', S.q); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.invoice = await born(S.q, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 520.5, 'Tax': 51.24, 'Total': 571.74}, 90);
}, {limit: 280});
await T.step(6, async c => {
  await calm('Orders', T.need('q')); await c.until('Orders', S.q, {'Invoice Status': /Fully Invoiced|Nothing/}, 60); await ems.open('Orders', S.q); const b = await names(); c.ok('Remove Shipping not offered', !b.includes('Remove Shipping'), b.join(', '));
  const number = (await api.get('Orders', S.q, ['Number'])).Number, since = new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' '), rx = /already invoiced/i; let text = '';
  if (b.includes('Add Shipping')) { const p = await ems.press('Add Shipping', {fill: {'Shipping Method': M.van}}).catch(e => ({errors: [e.message]})); text = JSON.stringify([p.errors, p.messages, p.text]); for (let i = 0; i < 20 && !rx.test(text); i++) { await sleep(3000); text += process.getBuiltinModule('child_process').execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', '6b252af3becccd95cfa9dfd4', '--since', since]).toString().split('\n').filter(l => l.includes(number)).join(' '); } } else text = 'Add Shipping is not offered';
  c.ok('refused: already invoiced', rx.test(text), text.slice(-250)); await sleep(5000); const l = await charge(S.q); c.eq('charge stays', l.map(r => num(r.Subtotal)).join(' '), '40.5'); await c.rec('Orders', S.q, {'Total': 571.74, 'Delivery Method': M.courier});
}, {limit: 280});
await T.step(7, async c => {
  if (!S.q7) S.q7 = await quote(c, 'one chair', [{'Product': N.chair, 'Quantity': 1}]); await c.until('Orders', S.q7, {'Total': 132}, 75);
  if (!(await charge(S.q7)).length) await ship(c, S.q7, M.courier); await c.until('Orders', S.q7, {'Delivery Method': M.courier}, 90); await calm('Orders', S.q7); c.eq('charge was', (await charge(S.q7))[0]?.Subtotal, 15.2);
  await ems.open('Orders', S.q7); await ems.deleteRow('Order Lines', await rowAt(r => r.Product === N.charge)); c.saved('delete the charge', await ems.save()); await c.until('Orders', S.q7, {'Total': 132, 'Delivery Method': ''}, 90);
}, {limit: 280});
