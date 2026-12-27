const O = 'Orders', N = S.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const quotes = async () => Promise.all((await api.find(O, '', ['Number'], {where: {'Customer': T.need('buyer')}})).map(x => api.get(O, x._rowid, ['Customer Reference', 'Status', 'Total', 'Number']).then(y => ({...y, _rowid: x._rowid}))));
await T.step(9, async c => {
  const ref = S.off = T.name('offline') + ' ' + (Date.now() % 100000); const mine = async () => (await quotes()).filter(x => x['Customer Reference'] === ref);
  await ems.startNew(O, 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': ref}); await ems.addRow('Order Lines', {'Product': N.item, 'Quantity': 1}); await sleep(2000);
  const w = ems.page.locator('.workSheetNewRecord:visible').last();
  // every text that appears on the page while it is offline
  await ems.page.evaluate(() => { window.__seen = []; new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) { const t = (n.innerText || n.textContent || '').replace(/\s+/g, ' ').trim(); if (t && t.length < 300) window.__seen.push(t); } }).observe(document.body, {subtree: true, childList: true}); });
  try {
    await ems.ctx.setOffline(true); await w.locator('button, .Button').filter({hasText: /^\s*Submit\s*$/}).last().click(); await sleep(10000);
    const said = await ems.page.evaluate(() => [...new Set(window.__seen)].filter(x => /network|connect|offline|fail|could not|unable|not saved|error|try again|网络|失败/i.test(x)).slice(0, 5));
    await ems.shot('30-9-offline');
    c.ok('offline the app says that it could not save', said.length > 0, `no message at all within 10 s ${JSON.stringify(said)}`);
    const kept = await ems.value('Customer Reference'), text = (await w.innerText().catch(() => '')).replace(/\s+/g, ' ');
    c.eq('the form keeps the reference', kept, ref); const l = await ems.rows('Order Lines'); c.ok('the form keeps customer and line', text.includes(N.buyer) && l.length === 1 && JSON.stringify(l[0]).includes(N.item), 'customer ' + text.includes(N.buyer) + ', lines ' + JSON.stringify(l).slice(0, 150));
  } finally { await ems.ctx.setOffline(false); }
  await sleep(6000); c.eq('stored before the second press', (await mine()).length, 0);
  const r = await ems.submit(); c.saved('second press', r);
  await sleep(8000); const m = await mine(); c.eq('quotations with this reference', m.length, 1); S.offOrder = m[0] && m[0]._rowid; S.offNo = m[0] && m[0].Number;
  await c.until(O, T.need('offOrder'), {'Status': 'Quotation', 'Untaxed Amount': 50, 'Tax': 5, 'Total': 55}, 60);
}, {limit: 300});
await T.step(10, async c => {
  await ems.open(O, T.need('offOrder')); await ems.editRow('Order Lines', 1, {'Quantity': 9}); await sleep(3000);
  await ems.page.reload({waitUntil: 'domcontentloaded'}); await ems.page.waitForSelector('.customFormItem', {timeout: 45000}); await ems.idle(1500, 30000); await sleep(5000);
  const bar = (await ems.page.locator('.editingBar').allInnerTexts()).join(' ').replace(/\s+/g, ' ').trim(); c.saw(`after the reload the page shows the bar "${bar}"`);
  await c.rec(O, S.offOrder, {'Total': 55, 'Untaxed Amount': 50}); await c.lines(O, S.offOrder, 'Order Lines', [{'Quantity': 1}], {secs: 10});
  const rows = await ems.rows('Order Lines'); c.eq('quantity on the screen after the reload', num(rows[0] && rows[0].Quantity), 1);
  await ems.dropRestored(); await sleep(2000);
  const since = (await api.get('Contacts', T.need('buyer'), ['Creation Time']))['Creation Time'].slice(0, 16);
  const refs = [N.buyer, N.item, S.no, S.offNo, S.invNo, (await api.get('Transfers', S.delivery, ['Reference'])).Reference].filter(Boolean);
  const read = () => process.getBuiltinModule('child_process').execFileSync('python3', [path.join(L.ROOT, 'hist.py'), '--since', since, '--status', 'all', '--ws', 'Orders,Order Lines,Transfers,Stock Moves,Stock Move Lines,Invoices,Invoice Lines,Journal Items,Payments,Products,Product Variants,Contacts,Stock,Reconciliations'], {maxBuffer: 3e7, cwd: L.ROOT, timeout: 90000}).toString().split('\n');
  let all, mine; const busy = l => / \| (running|waiting) \| /.test(l);
  for (const t0 = Date.now(); ; await sleep(20000)) { all = read(); mine = all.filter(l => refs.some(x => l.includes(x))); if (!mine.some(busy) || Date.now() - t0 > 130000) break; }
  const count = s => mine.filter(l => l.includes(` | ${s} | `)).length; c.saw(`run history since ${since}: ${mine.length} runs name a record of this flow; ${count('done')} done, ${count('failed')} failed, ${count('stopped')} stopped, ${count('running') + count('waiting')} running or waiting (${all.at(-2) || ''})`);
  c.ok('runs of the flow were found', mine.length > 0, mine.length); c.eq('failed runs', mine.filter(l => / \| failed \| /.test(l)).map(l => l.slice(0, 220)).join(' ;; '), ''); c.eq('still running or waiting', mine.filter(busy).map(l => l.slice(0, 220)).join(' ;; '), '');
}, {limit: 420});
