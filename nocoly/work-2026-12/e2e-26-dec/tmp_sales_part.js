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
