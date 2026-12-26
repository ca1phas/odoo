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
await T.step(8, async c => {
  if (!S.q8) S.q8 = await quote(c, 'desk transport', [{'Product': N.desk, 'Quantity': 1}]); await c.until('Orders', S.q8, {'Total': 550}, 75); await confirm(c, S.q8); S.d8 = S.d8 || await born(S.q8, 'Deliveries'); await c.until('Transfers', T.need('d8'), {'Status': /Ready|Waiting/}, 90);
  if (!(await charge(S.q8)).length) await ship(c, S.q8, M.van); await totals(c, S.q8, 530, 52.4, 582.4); await c.until('Transfers', S.d8, {'Carrier': M.van}, 90); await calm('Orders', S.q8);
  await ems.open('Orders', S.q8); let how = ''; try { await ems.deleteRow('Order Lines', await rowAt(r => r.Product === N.charge)); how = JSON.stringify(await ems.save()); } catch (e) { how = String(e.message).slice(0, 200); } c.saw('delete tried: ' + how); await ems.discard().catch(() => {}); await sleep(5000); c.eq('the line stays', (await charge(S.q8)).length, 1);
}, {limit: 280});
await T.step(9, async c => {
  await calm('Orders', T.need('q8')); await ems.open('Orders', S.q8); const p = await ems.press('Remove Shipping', {confirm: false}); const said = JSON.stringify(p) + ' ' + (await ems.page.locator('.hap-modal:visible, .hap-dialog:visible, .ming.Dialog:visible').last().innerText().catch(() => '')); c.has('the question', said, 'The shipping charge that is not invoiced yet is taken off this order, and its delivery method is emptied.');
  c.saved('Remove Shipping', await ems.submit()); await c.until('Orders', S.q8, {'Total': 550, 'Delivery Method': ''}, 90); await calm('Orders', S.q8); const l = await lines(S.q8); c.ok('only the desk is left', l.length === 1 && l[0].Product === N.desk, l.map(r => r.Product).join(' | '));
}, {limit: 240});
await T.step(10, async c => {
  if (!S.truck) { const r = await ems.create('Delivery Methods', {'Delivery Method': S.names.truck, 'Provider': 'Fixed Price', 'Delivery Product': N.charge, 'Fixed Price': 25, 'Invoicing Policy': 'Real cost'}, 'All'); c.saved('truck', r); S.truck = r.rowId; }
  try {
    if (!S.q10) S.q10 = await quote(c, 'own truck', [{'Product': N.desk, 'Quantity': 1}]); await c.until('Orders', S.q10, {'Total': 550}, 75);
    if (!(await charge(S.q10)).length) await ship(c, S.q10, S.names.truck); await c.until('Orders', S.q10, {'Delivery Method': S.names.truck}, 90); await calm('Orders', S.q10); let l = await charge(S.q10); c.eq('charge on the quotation', l[0]?.Subtotal, 0); c.eq('estimate', l[0]?.Description, /\(Estimated Cost: RM ?25\.00\)/); await c.rec('Orders', S.q10, {'Total': 550});
    await confirm(c, S.q10); S.d10 = S.d10 || await born(S.q10, 'Deliveries'); await c.until('Transfers', T.need('d10'), {'Status': /Ready|Waiting/}, 90); await validate(c, S.d10);
    await totals(c, S.q10, 525, 52, 577); l = await charge(S.q10); c.eq('charge after delivery', l[0]?.Subtotal, 25);
  } finally { await ems.open('Delivery Methods', S.truck); if ((await names()).includes('Archive')) { c.saved('Archive', await ems.press('Archive')); await c.until('Delivery Methods', S.truck, {'Active': 'off'}, 40); } }
}, {limit: 290});
