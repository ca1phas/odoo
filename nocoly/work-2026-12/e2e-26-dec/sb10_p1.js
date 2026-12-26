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
await T.step(1, async c => {
  if (!S.storeSet) { c.saved('store', await ems.edit('Contacts', B.store, {'Delivery Method': M.van})); S.storeSet = 1; }
  if (!S.q) S.q = await quote(c, 'truck chairs', [{'Product': N.chair, 'Quantity': 4}]); await c.until('Orders', S.q, {'Total': 528}, 75);
  if (!(await charge(S.q)).length) { const w = await ship(c, S.q); c.eq('method proposed', w.method, M.van); c.eq('cost shown', String(w.cost), /30/); }
  await totals(c, S.q, 510, 50.4, 560.4); await c.rec('Orders', S.q, {'Delivery Method': M.van}); const l = await charge(S.q); c.eq('one charge line', l.length, 1); c.eq('charge', l[0]?.Subtotal, 30); c.eq('charge tax', JSON.stringify(l[0]?.Taxes), /8% S/);
}, {limit: 240});
await T.step(2, async c => {
  const set = async q => { await calm('Orders', S.q); await ems.open('Orders', S.q); c.saved('line', await ems.editRow('Order Lines', await rowAt(r => r.Product === N.chair), {'Quantity': q})); c.saved('save', await ems.save()); };
  T.need('q'); await set(10); await ship(c, S.q, M.van); await c.until('Orders', S.q, {'Total': 1320}, 90); await calm('Orders', S.q);
  const l = await charge(S.q); c.eq('still one charge line', l.length, 1); c.eq('free', l[0]?.Subtotal, 0); c.eq('description', l[0]?.Description, /Free Shipping/i); await c.rec('Orders', S.q, {'Delivery Message': /free since the order amount exceeds 1,?000\.00/i, 'Total': 1320});
}, {limit: 240});
await T.step(3, async c => {
  T.need('q'); if (num((await api.related('Orders', S.q, 'Order Lines', ['Quantity'])).reduce((a, r) => a + num(r.Quantity), 0)) > 5) { await calm('Orders', S.q); await ems.open('Orders', S.q); c.saved('line', await ems.editRow('Order Lines', await rowAt(r => r.Product === N.chair), {'Quantity': 4})); c.saved('save', await ems.save()); }
  const w = await ship(c, S.q, M.courier); c.eq('cost shown', String(w.cost), /40\.5/); await totals(c, S.q, 520.5, 51.24, 571.74); await calm('Orders', S.q);
  const l = await charge(S.q); c.eq('one charge line', l.length, 1); c.eq('charge', l[0]?.Subtotal, 40.5); await c.rec('Orders', S.q, {'Delivery Method': M.courier, 'Total': 571.74});
}, {limit: 240});
await T.step(4, async c => {
  await calm('Orders', T.need('q')); await ems.open('Orders', S.q); const p = await printed('Quotation'); c.has('charge', p, '40.50'); c.has('shipping description', p, 'Shipping Description: Collected every day at 4 pm.'); c.has('total', p, '571.74');
}, {limit: 220});
