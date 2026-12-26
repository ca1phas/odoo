// ═══ part 1
const B = T.from('E2E-SALES-01'), N = B.names, today = T.day(0); const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const names = async () => (await ems.buttons()).map(x => x.name);
const press = async (c, ws, id, name, opt) => { await ems.open(ws, id); const p = await ems.press(name, opt); c.saved(name, p); return p; };
const status = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const invoicesOf = async o => api.related('Orders', o, 'Invoices', []);
const newInvoice = async (o, had) => { for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(2000)) { const x = (await invoicesOf(o)).find(r => !had.includes(r._rowid)); if (x) return x._rowid; } };
const WIN = '.hap-modal:visible, .mdModal:visible';
// tick rows in a list and press a button above them (itself or in one of its menus), fill its window, press its OK
const above = async (c, ws, view, word, ids, name, fill) => { const p = ems.page; await ems.list(ws, view); await sleep(2500); await ems.listRows(word).catch(async () => { await sleep(5000); await ems.list(ws, view); await sleep(4000); await ems.listRows(word); });
  for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); }
  let n = 0; for (let k = 0; k < 12 && n !== ids.length; k++) { await sleep(500); n = Number((await p.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } c.eq(`rows ticked for ${name}`, n, ids.length); if (n !== ids.length) throw new Error('wrong rows ticked, nothing pressed');
  const bar = p.locator('.customButtonsCon:visible').last(); await bar.waitFor({timeout: 15000}); let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count())) for (const g of ['Other Ways to Send', 'Undo or Stop', 'Discount & Shipping', 'More']) { const m = bar.getByText(g, {exact: true}).first(); if (!(await m.count())) continue; await m.click(); await sleep(900); const i = p.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await i.count()) { b = i; break; } await p.keyboard.press('Escape'); await sleep(400); }
  await b.click(); await p.locator(WIN).last().waitFor({timeout: 15000}); await sleep(1500);
  if (fill) { await p.locator('.fillRecordControls .customFormItem, .hap-modal .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 5000); await ems.fill(fill); await ems.idle(600, 4000); }
  const w = p.locator(WIN).last(); await w.locator('button').filter({hasNotText: /^\s*(Cancel|Back|Close)\s*$/}).filter({hasText: /\S/}).last().click(); for (let t = 0; t < 100 && await p.locator(WIN).count(); t++) await sleep(250); await sleep(1500); };
await T.step(1, async c => {
  for (const [k, product, qty, total, label] of [['a', N.desk, 1, 550, 'group A'], ['b', N.assembly, 2, 172.8, 'group B'], ['cc', N.desk, 1, 550, 'group C']]) {
    if (!S[k]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name(label)}); if (k === 'cc') { await sleep(3000); const card = (await ems.item('Delivery Address')).loc.locator('.recordCoverCard').first(); if (await card.count()) { await card.hover(); await card.locator('.operateButton .icon-close').click(); await sleep(800); } await ems.fill({'Delivery Address': N.buyer}); }
      await ems.addRow('Order Lines', {'Product': product, 'Quantity': qty}); const r = await ems.submit(); c.saved(label, r); S[k] = r.rowId; }
    await c.until('Orders', S[k], {'Total': total}, 60); if (await status('Orders', S[k]) === 'Quotation') {
      if (k === 'cc') { await sleep(30000); const kept = (await api.get('Orders', S.cc, ['Delivery Address']))['Delivery Address']; if (!new RegExp(N.buyer + '$').test(kept)) { c.ok('C keeps the Delivery Address chosen by hand on the new form', false, kept); await ems.open('Orders', S.cc); const card = (await ems.item('Delivery Address')).loc.locator('.recordCoverCard').first(); await card.hover(); await card.locator('.operateButton .icon-close').click(); await sleep(800); await ems.fill({'Delivery Address': N.buyer}); c.saved('way round: address chosen again on the saved order', await ems.save()); await c.until('Orders', S.cc, {'Delivery Address': new RegExp(N.buyer + '$')}, 30); } }
      await press(c, 'Orders', S[k], 'Confirm'); }
    await c.until('Orders', S[k], {'Status': 'Sales Order', 'Invoice Status': 'To Invoice'}, 90); S[k + 'no'] = await status('Orders', S[k], 'Number');
  }
  await sleep(30000); for (const k of ['a', 'b']) await c.until('Orders', S[k], {'Delivery Address': new RegExp(N.store + '$')}, 20);
  await c.until('Orders', S.cc, {'Delivery Address': new RegExp(N.buyer + '$')}, 20);
}, {limit: 480});

// ═══ part 2
const B = T.from('E2E-SALES-01'), N = B.names, today = T.day(0); const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
const names = async () => (await ems.buttons()).map(x => x.name);
const press = async (c, ws, id, name, opt) => { await ems.open(ws, id); const p = await ems.press(name, opt); c.saved(name, p); return p; };
const status = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const invoicesOf = async o => api.related('Orders', o, 'Invoices', []);
const newInvoice = async (o, had) => { for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(2000)) { const x = (await invoicesOf(o)).find(r => !had.includes(r._rowid)); if (x) return x._rowid; } };
const WIN = '.hap-modal:visible, .mdModal:visible';
// tick rows in a list and press a button above them (itself or in one of its menus), fill its window, press its OK
const above = async (c, ws, view, word, ids, name, fill) => { const p = ems.page; await ems.list(ws, view); await sleep(2500); await ems.listRows(word).catch(async () => { await sleep(5000); await ems.list(ws, view); await sleep(4000); await ems.listRows(word); });
  for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); }
  let n = 0; for (let k = 0; k < 12 && n !== ids.length; k++) { await sleep(500); n = Number((await p.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } c.eq(`rows ticked for ${name}`, n, ids.length); if (n !== ids.length) throw new Error('wrong rows ticked, nothing pressed');
  const bar = p.locator('.customButtonsCon:visible').last(); await bar.waitFor({timeout: 15000}); let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count())) for (const g of ['Other Ways to Send', 'Undo or Stop', 'Discount & Shipping', 'More']) { const m = bar.getByText(g, {exact: true}).first(); if (!(await m.count())) continue; await m.click(); await sleep(900); const i = p.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await i.count()) { b = i; break; } await p.keyboard.press('Escape'); await sleep(400); }
  await b.click(); await p.locator(WIN).last().waitFor({timeout: 15000}); await sleep(1500);
  if (fill) { await p.locator('.fillRecordControls .customFormItem, .hap-modal .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(700, 5000); await ems.fill(fill); await ems.idle(600, 4000); }
  const w = p.locator(WIN).last(); await w.locator('button').filter({hasNotText: /^\s*(Cancel|Back|Close)\s*$/}).filter({hasText: /\S/}).last().click(); for (let t = 0; t < 100 && await p.locator(WIN).count(); t++) await sleep(250); await sleep(1500); };
await T.step(2, async c => {
  if (!S.ab) { await above(c, 'Orders', 'Quotations & Orders', N.buyer, [S.a, S.b, S.cc], 'Create Invoice', {'One Invoice For': 'Each customer'}); S.ab = await newInvoice(S.a, []); S.ci = await newInvoice(S.cc, []); }
  c.ok('A and B on one invoice', (await invoicesOf(S.b)).some(r => r._rowid === S.ab) && S.ab !== S.ci, `${S.ab} / ${S.ci}`);
  await c.until('Invoices', T.need('ab'), {'Status': 'Draft', 'Total': 722.8, 'Source Document': new RegExp(`(?=.*${S.ano})(?=.*${S.bno})`)}, 90); await c.until('Invoices', T.need('ci'), {'Status': 'Draft', 'Total': 550, 'Source Document': S.ccno}, 60);
  const lines = await api.related('Invoices', S.ab, 'Lines', ['Display Type', 'Label', 'Product']); const heads = lines.filter(l => l['Display Type'] === 'Section').map(l => l.Label || ''); c.ok('a heading for each order', heads.some(h => h.includes(S.ano)) && heads.some(h => h.includes(S.bno)), JSON.stringify(heads));
  for (const k of ['a', 'b', 'cc']) await c.until('Orders', S[k], {'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 300});
await T.step(3, async c => {
  if (await status('Invoices', S.ab) === 'Draft') await press(c, 'Invoices', S.ab, 'Cancel'); await c.until('Invoices', S.ab, {'Status': 'Cancelled'}, 90);
  for (const k of ['a', 'b']) await c.until('Orders', S[k], {'Invoice Status': 'To Invoice'}, 90); await c.until('Orders', S.cc, {'Invoice Status': 'Fully Invoiced'}, 10);
}, {limit: 240});
await T.step(4, async c => {
  if (!S.ai) { await above(c, 'Orders', 'Quotations & Orders', N.buyer, [S.a, S.b], 'Create Invoice', {'One Invoice For': 'Each order'}); S.ai = await newInvoice(S.a, [S.ab]); S.bi = await newInvoice(S.b, [S.ab]); }
  c.ok('two different drafts', S.ai && S.bi && S.ai !== S.bi, `${S.ai} / ${S.bi}`);
  await c.until('Invoices', T.need('ai'), {'Status': 'Draft', 'Total': 550, 'Source Document': S.ano}, 90); await c.until('Invoices', T.need('bi'), {'Status': 'Draft', 'Total': 172.8, 'Source Document': S.bno}, 90);
  for (const k of ['a', 'b']) await c.until('Orders', S[k], {'Invoice Status': 'Fully Invoiced'}, 90);
}, {limit: 240});
await T.step(5, async c => {
  await ems.open('Orders', S.a); const b = await names(); c.ok('no Create Invoice and no Down Payment', !b.includes('Create Invoice') && !b.includes('Down Payment'), b.join(', '));
});
