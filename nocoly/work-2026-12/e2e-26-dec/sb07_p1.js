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
await T.step(1, async c => {
  if (!S.tpl) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Create': 'Create Template'}); await ems.idle(500, 4000);
    c.ok('no Customer field', !(await ems.visible('Customer')), 'Customer shown');
    await ems.fill({'Quotation Duration': 10, 'Terms and conditions': 'Balance on delivery'});
    for (const l of [{'Display Type': 'Section', 'Description': 'Furniture'}, {'Product': N.desk, 'Quantity': 1}, {'Product': N.chair, 'Quantity': 2}, {'Display Type': 'Section', 'Description': 'Services', "Customer's Copy": 'Hide Prices'}, {'Product': N.assembly, 'Quantity': 1}, {'Display Type': 'Note', 'Description': 'Delivery within two weeks'}]) await ems.addRow('Order Lines', l);
    const no = await ems.submit(); c.refused('no template name', no, /Template Name|fill in|required/i);
    await ems.fill({'Template Name': P.tpl}); const r = await ems.submit(); c.saved('template', r); S.tpl = r.rowId; }
  await c.rec('Orders', T.need('tpl'), {'Template Name': P.tpl, 'Customer': ''}); await calm('Orders', S.tpl); const l = await lines(S.tpl); c.eq('lines', l.length, 6); c.saw(brief(l));
}, {limit: 240});
await T.step(2, async c => {
  const number = (await api.get('Orders', T.need('tpl'), ['Number'])).Number; c.saw('template number ' + number);
  const has = async view => { await ems.list('Orders', view); const r = await ems.listRows(number || P.tpl); return (Array.isArray(r) ? r : []).filter(x => JSON.stringify(x).includes(number)).length; };
  c.eq('in Templates', await has('Templates'), 1); c.eq('not in Quotations & Orders', await has('Quotations & Orders'), 0);
  await ems.open('Orders', S.tpl, 'Templates'); await sleep(2000); const b = await names(); c.ok('no order buttons on a template', !b.some(x => ['Confirm', 'Send', 'Cancel', 'Create Invoice'].includes(x)), b.join(', '));
}, {limit: 200});
