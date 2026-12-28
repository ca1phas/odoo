// ═══ part 1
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
const validate = async (c, d) => { await calm('Transfers', d); if ((await api.get('Transfers', d, ['Status'])).Status !== 'Done') { await ems.open('Transfers', d); c.saved('Validate', await ems.press('Validate')); } await c.until('Transfers', d, {'Status': 'Done'}, 300); };
await T.step(1, async c => {
  if (!S.storeSet) { if (!String((await api.get('Contacts', B.store, ['Delivery Method']))['Delivery Method'] || '').includes(M.van)) c.saved('store', await ems.edit('Contacts', B.store, {'Delivery Method': M.van})); await c.rec('Contacts', B.store, {'Delivery Method': M.van}); S.storeSet = 1; }
  if (!S.q) S.q = await quote(c, 'truck chairs', [{'Product': N.chair, 'Quantity': 4}]); await c.until('Orders', S.q, {'Total': 528}, 75);
  if (!(await charge(S.q)).length) { const w = await ship(c, S.q); c.eq('method proposed', w.method, M.van); c.eq('cost shown', String(w.cost), /30/); }
  await totals(c, S.q, 510, 50.4, 560.4); await c.rec('Orders', S.q, {'Delivery Method': M.van}); const l = await charge(S.q); c.eq('one charge line', l.length, 1); c.eq('charge', l[0]?.Subtotal, 30); c.eq('charge tax', JSON.stringify(l[0]?.Taxes), /8% S/);
}, {limit: 720});
await T.step(2, async c => {
  const set = async q => { await calm('Orders', S.q); await ems.open('Orders', S.q); c.saved('line', await ems.editRow('Order Lines', await rowAt(r => r.Product === N.chair), {'Quantity': q})); c.saved('save', await ems.save()); };
  T.need('q'); await set(10); await ship(c, S.q, M.van); await c.until('Orders', S.q, {'Total': 1320}, 90); await calm('Orders', S.q);
  const l = await charge(S.q); c.eq('still one charge line', l.length, 1); c.eq('free', l[0]?.Subtotal, 0); c.eq('description', l[0]?.Description, /Free Shipping/i); await c.rec('Orders', S.q, {'Delivery Message': /free since the order amount exceeds 1,?000\.00/i, 'Total': 1320});
}, {limit: 720});
await T.step(3, async c => {
  T.need('q'); if (num((await api.related('Orders', S.q, 'Order Lines', ['Quantity'])).reduce((a, r) => a + num(r.Quantity), 0)) > 5) { await calm('Orders', S.q); await ems.open('Orders', S.q); c.saved('line', await ems.editRow('Order Lines', await rowAt(r => r.Product === N.chair), {'Quantity': 4})); c.saved('save', await ems.save()); }
  await ship(c, S.q, M.courier); await totals(c, S.q, 520.5, 51.24, 571.74); await calm('Orders', S.q);
  const l = await charge(S.q); c.eq('one charge line', l.length, 1); c.eq('charge', l[0]?.Subtotal, 40.5); await c.rec('Orders', S.q, {'Delivery Method': M.courier, 'Total': 571.74});
}, {limit: 720});
await T.step(4, async c => {
  await calm('Orders', T.need('q')); await ems.open('Orders', S.q); const p = await printed('Quotation'); c.has('charge', p, '40.50'); c.has('shipping description', p, 'Shipping Description: Collected every day at 4 pm.'); c.has('total', p, '571.74');
}, {limit: 720});

// ═══ part 2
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
const validate = async (c, d) => { await calm('Transfers', d); if ((await api.get('Transfers', d, ['Status'])).Status !== 'Done') { await ems.open('Transfers', d); c.saved('Validate', await ems.press('Validate')); } await c.until('Transfers', d, {'Status': 'Done'}, 300); };
await T.step(5, async c => {
  await confirm(c, T.need('q')); S.d = S.d || await born(S.q, 'Deliveries'); await c.until('Transfers', T.need('d'), {'Status': /Ready|Waiting/, 'Carrier': M.courier, 'Weight': 20}, 300);
  const ops = await api.related('Transfers', S.d, 'Operations', ['Product']); c.ok('no line for the charge', ops.length === 1 && ops[0].Product === N.chair, ops.map(o => o.Product).join(' | '));
  await validate(c, S.d); await c.until('Transfers', S.d, {'Shipping Cost': 40.5}, 90); await c.until('Orders', S.q, {'Delivery Status': 'Fully Delivered'}, 300);
  if (!S.invoice) { await calm('Orders', S.q); await ems.open('Orders', S.q); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.invoice = await born(S.q, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 520.5, 'Tax': 51.24, 'Total': 571.74}, 90);
}, {limit: 720});
await T.step(6, async c => {
  await calm('Orders', T.need('q')); await c.until('Orders', S.q, {'Invoice Status': /Fully Invoiced|Nothing/}, 60); await ems.open('Orders', S.q); const b = await names(); c.ok('Remove Shipping not offered', !b.includes('Remove Shipping'), b.join(', '));
  const number = (await api.get('Orders', S.q, ['Number'])).Number, since = new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' '), rx = /already invoiced/i; let text = '';
  if (b.includes('Add Shipping')) { const p = await ems.press('Add Shipping', {fill: {'Shipping Method': M.van}}).catch(e => ({errors: [e.message]})); text = JSON.stringify([p.errors, p.messages, p.text]); for (let i = 0; i < 20 && !rx.test(text); i++) { await sleep(3000); text += process.getBuiltinModule('child_process').execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', '6b252af3becccd95cfa9dfd4', '--since', since]).toString().split('\n').filter(l => l.includes(number)).join(' '); } } else text = 'Add Shipping is not offered';
  c.ok('refused: already invoiced', rx.test(text), text.slice(-250)); await sleep(5000); const l = await charge(S.q); c.eq('charge stays', l.map(r => num(r.Subtotal)).join(' '), '40.5'); await c.rec('Orders', S.q, {'Total': 571.74, 'Delivery Method': M.courier});
}, {limit: 720});
await T.step(7, async c => {
  if (!S.q7) S.q7 = await quote(c, 'one chair', [{'Product': N.chair, 'Quantity': 1}]); await c.until('Orders', S.q7, {'Total': 132}, 75);
  if (!(await charge(S.q7)).length) await ship(c, S.q7, M.courier); await c.until('Orders', S.q7, {'Delivery Method': M.courier}, 90); await calm('Orders', S.q7); c.eq('charge was', (await charge(S.q7))[0]?.Subtotal, 15.2);
  await ems.open('Orders', S.q7); await ems.deleteRow('Order Lines', await rowAt(r => r.Product === N.charge)); c.saved('delete the charge', await ems.save()); await c.until('Orders', S.q7, {'Total': 132, 'Delivery Method': ''}, 90);
}, {limit: 720});

// ═══ part 3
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
const validate = async (c, d) => { await calm('Transfers', d); if ((await api.get('Transfers', d, ['Status'])).Status !== 'Done') { await ems.open('Transfers', d); c.saved('Validate', await ems.press('Validate')); } await c.until('Transfers', d, {'Status': 'Done'}, 300); };
await T.step(8, async c => {
  if (!S.q8) S.q8 = await quote(c, 'desk transport', [{'Product': N.desk, 'Quantity': 1}]); await c.until('Orders', S.q8, {'Total': 550}, 75); await confirm(c, S.q8); S.d8 = S.d8 || await born(S.q8, 'Deliveries'); await c.until('Transfers', T.need('d8'), {'Status': /Ready|Waiting/}, 300);
  if (!(await charge(S.q8)).length) await ship(c, S.q8, M.van); await totals(c, S.q8, 530, 52.4, 582.4); await c.until('Transfers', S.d8, {'Carrier': M.van}, 90); await calm('Orders', S.q8);
  await ems.open('Orders', S.q8); let how = ''; try { await ems.deleteRow('Order Lines', await rowAt(r => r.Product === N.charge)); how = JSON.stringify(await ems.save()); } catch (e) { how = String(e.message).slice(0, 200); } c.saw('delete tried: ' + how); await ems.discard().catch(() => {}); await sleep(5000); c.eq('the line stays', (await charge(S.q8)).length, 1);
}, {limit: 720});
await T.step(9, async c => {
  await calm('Orders', T.need('q8')); await ems.open('Orders', S.q8); const p = await ems.press('Remove Shipping', {confirm: false}); const said = JSON.stringify(p) + ' ' + (await ems.page.locator('body').innerText()).replace(/\s+/g, ' '); c.has('the question', said, 'The shipping charge that is not invoiced yet is taken off this order, and its delivery method is emptied.');
  await ems.page.getByText('Remove', {exact: true}).last().click(); await sleep(3000); await c.until('Orders', S.q8, {'Total': 550, 'Delivery Method': ''}, 90); await calm('Orders', S.q8); const l = await lines(S.q8); c.ok('only the desk is left', l.length === 1 && l[0].Product === N.desk, l.map(r => r.Product).join(' | '));
}, {limit: 720});
await T.step(10, async c => {
  if (!S.truck) { const r = await ems.create('Delivery Methods', {'Delivery Method': S.names.truck, 'Provider': 'Fixed Price', 'Delivery Product': N.charge, 'Fixed Price': 25, 'Invoicing Policy': 'Real cost'}, 'All'); c.saved('truck', r); S.truck = r.rowId; }
  try {
    if (!S.q10) S.q10 = await quote(c, 'own truck', [{'Product': N.desk, 'Quantity': 1}]); await c.until('Orders', S.q10, {'Total': 550}, 75);
    if (!(await charge(S.q10)).length) await ship(c, S.q10, S.names.truck); await c.until('Orders', S.q10, {'Delivery Method': S.names.truck}, 90); await calm('Orders', S.q10); let l = await charge(S.q10); c.eq('charge on the quotation', l[0]?.Subtotal, 0); c.eq('estimate', l[0]?.Description, /\(Estimated Cost: RM ?25\.00\)/); await c.rec('Orders', S.q10, {'Total': 550});
    await confirm(c, S.q10); S.d10 = S.d10 || await born(S.q10, 'Deliveries'); await c.until('Transfers', T.need('d10'), {'Status': /Ready|Waiting/}, 300); await validate(c, S.d10);
    await totals(c, S.q10, 525, 52, 577); l = await charge(S.q10); c.eq('charge after delivery', l[0]?.Subtotal, 25);
  } finally { await ems.open('Delivery Methods', S.truck); if ((await names()).includes('Archive')) { c.saved('Archive', await ems.press('Archive')); await c.until('Delivery Methods', S.truck, {'Active': 'off'}, 40); } }
}, {limit: 720});
