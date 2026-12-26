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
await T.step(3, async c => {
  if (!S.order) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Create from Template': 'on'}); await ems.idle(500, 3000); await ems.fill({'Quotation Template': P.tpl}); await ems.idle(1500, 8000); await sleep(2500);
    let rows = []; for (let i = 0; i < 15 && rows.length < 6; i++) { rows = await ems.rows('Order Lines'); await sleep(700); } c.eq('lines filled in', rows.length, 6);
    c.eq('terms', String(await ems.value('Terms and conditions')), /Balance on delivery/); c.eq('expiration', await ems.value('Expiration'), T.day(10));
    await ems.fill({'Customer': D.names?.dealer || N.dealer, 'Customer Reference': T.name('starter')}); await sleep(2000); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
}, {limit: 240});
await T.step(4, async c => {
  await totals(c, T.need('order'), 758, 74.2, 832.2); await calm('Orders', S.order); await totals(c, S.order, 758, 74.2, 832.2); const l = await lines(S.order); c.saw(brief(l)); c.eq('lines', l.length, 6);
  const p = n => l.find(r => r.Product === n) || {}; c.eq('desk price', p(N.desk)['Unit Price'], 450); c.eq('chair price', p(N.chair)['Unit Price'], 120); c.eq('chair discount', p(N.chair).Discount, 5); c.eq('chairs', p(N.chair).Subtotal, 228); c.eq('assembly', p(N.assembly)['Unit Price'], 80);
  c.eq('Services copy', (l.find(r => r.Description === 'Services') || {})["Customer's Copy"], 'Hide Prices');
}, {limit: 240});
await T.step(5, async c => {
  await ems.open('Orders', T.need('order')); const p = await printed('Quotation'); const at = w => p.indexOf(w), seq = ['Furniture', N.desk, N.chair, 'Services', N.assembly, 'Delivery within two weeks'].map(at);
  c.ok('order of the lines', seq.every((x, i) => x >= 0 && (!i || x > seq[i - 1])), JSON.stringify(seq)); const seg = p.slice(at(N.assembly), at('Delivery within two weeks')); c.ok('assembly without price or amount', !/80\.00/.test(seg), seg.slice(0, 160)); c.has('total', p, '832.20'); c.saw('print: ' + p.slice(at('Furniture'), at('Furniture') + 420));
}, {limit: 220});
await T.step(6, async c => {
  const set = async v => { await ems.open('Orders', S.order); const n = await rowAt(r => r.Description === 'Furniture'); c.saved('copy ' + v, await ems.editRow('Order Lines', n, {"Customer's Copy": v})); c.saved('save ' + v, await ems.save()); await calm('Orders', S.order); };
  T.need('order'); await set('Hide Composition'); await ems.open('Orders', S.order); const p = await printed('Quotation'); const a = p.indexOf('Furniture'), seg = p.slice(a, p.indexOf('Services'));
  c.ok('one line 678.00', /678\.00/.test(seg), seg.slice(0, 200)); c.ok('desk and chairs not listed', !p.includes(N.desk) && !p.includes(N.chair), seg.slice(0, 200)); c.has('total', p, '832.20');
  await set('Show Everything'); await totals(c, S.order, 758, 74.2, 832.2);
}, {limit: 240});
