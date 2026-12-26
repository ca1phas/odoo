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
const fromTpl = async (c, tpl, ref, then) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Create from Template': 'on'}); await ems.idle(500, 3000); await ems.fill({'Quotation Template': tpl}); await ems.idle(1500, 8000); await sleep(3000); if (then) { await ems.fill({'Quotation Template': then}); await ems.idle(1500, 8000); await sleep(4000); } await ems.fill({'Customer': N.dealer, 'Customer Reference': T.name(ref)}); await sleep(2000); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
await T.step(10, async c => {
  if (!S.second) { await ems.open('Orders', T.need('tpl'), 'Templates'); const n = await rowAt(r => r.Product === N.desk); c.saved('template line', await ems.editRow('Order Lines', n, {'Quantity': 2})); c.saved('save', await ems.save()); await calm('Orders', S.tpl); S.second = await fromTpl(c, P.tpl, 'starter two'); }
  await totals(c, T.need('second'), 1208, 119.2, 1327.2); await calm('Orders', S.second); await totals(c, S.second, 1208, 119.2, 1327.2); c.saw(brief(await lines(S.second)));
  c.eq('the confirmed order keeps one desk', (await lines(T.need('order'))).find(r => r.Product === N.desk).Quantity, 1);
}, {limit: 300});
await T.step(11, async c => {
  if (!S.roomTpl) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Create': 'Create Template'}); await ems.idle(500, 4000); await ems.fill({'Template Name': P.room, 'Quotation Duration': 10}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 6}); const r = await ems.submit(); c.saved('second template', r); S.roomTpl = r.rowId; await calm('Orders', S.roomTpl); }
  if (!S.third) S.third = await fromTpl(c, P.tpl, 'room', P.room);
  await calm('Orders', S.third); const l = await lines(S.third); c.saw(brief(l)); c.eq('only the lines of Meeting room', l.length, 2); await totals(c, S.third, 1134, 113.4, 1247.4);
}, {limit: 300});
await T.step(12, async c => {
  const o = await api.get('Orders', T.need('order'), ['Number']);
  if (!S.again) { const had = (await api.find('Orders', '', ['Number'], {where: {'Customer': (await T.from('E2E-SALES-01')).dealer}, pageSize: 100})).map(r => r._rowid);
    await ems.list('Orders', 'Quotations & Orders'); await ems.listRows(o.Number); const cell = ems.page.getByText(o.Number, {exact: true}).last(); const b = await cell.boundingBox(); await ems.page.mouse.move(b.x + 10, b.y + b.height / 2); await sleep(400); await ems.page.mouse.click(b.x - 72, b.y + b.height / 2); await sleep(1200);
    const item = ems.page.locator('li:visible, .MenuItem:visible, [role=menuitem]:visible').filter({hasText: /^\s*Recreate\s*$/}).first(); if (!(await item.count())) { await ems.shot('rowmenu'); c.ok('Recreate in the menu of the row', false, (await ems.page.locator('li:visible, .MenuItem:visible').allInnerTexts()).join(', ').slice(0, 200)); return; }
    await item.click(); await ems.idle(1500, 8000); await sleep(3000); const r = await ems.submit(); c.saved('recreated', r); S.again = r.rowId; if (!S.again) { await sleep(4000); S.again = (await api.find('Orders', '', ['Number'], {where: {'Customer': B.dealer}, pageSize: 100})).map(r => r._rowid).find(x => !had.includes(x)); } }
  await sleep(30000); await calm('Orders', T.need('again')); const g = await api.get('Orders', S.again, ['Number', 'Status', 'Quotation/Order Date', 'Expiration', 'Customer Reference', 'Total', 'Invoice Status']); c.saw(JSON.stringify(g));
  c.eq('status', g.Status, 'Quotation'); c.ok('new number', g.Number && g.Number !== o.Number, g.Number); c.eq('order date today', String(g['Quotation/Order Date']).slice(0, 10), today); c.ok('new expiration', String(g.Expiration).slice(0, 10) > today, g.Expiration); c.eq('reference empty', g['Customer Reference'] || '', '');
  c.eq('total', g.Total, 957.6); const l = await lines(S.again); c.saw(brief(l)); const q = n => l.filter(r => r.Product === n).map(r => num(r.Quantity)).join(' '); c.eq('desk', q(N.desk), '1'); c.eq('chairs', q(N.chair), '2 1'); c.eq('assembly', q(N.assembly), '1');
  c.eq('no delivery', (await api.related('Orders', S.again, 'Deliveries', [])).length, 0); c.eq('no invoice', (await api.related('Orders', S.again, 'Invoices', [])).length, 0);
}, {limit: 300});
