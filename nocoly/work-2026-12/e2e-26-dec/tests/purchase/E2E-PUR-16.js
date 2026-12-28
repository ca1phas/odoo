// ═══ part 1
const B = T.from('E2E-PUR-01');
S.names = S.names || {paper: T.name('copy paper')}; const N = {...B.names, ...S.names}; const PO = 'Purchase Orders', V = 'Requests for Quotation';
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const make = async (c, key, ref, vendor, extra, lines, total) => {
  for (let turn = 0; !S[key]; turn++) { try { await fresh(PO, V); await ems.fill({'Vendor': vendor, 'Vendor Reference': T.name(ref), ...extra}); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('request ' + ref, r); S[key] = r.rowId; break; } catch (e) { if (turn > 1) throw e; c.saw('the form was tried again: ' + e.message.slice(0, 120)); await ems.cancelNew().catch(() => {}); await ems.page.reload({waitUntil: 'domcontentloaded'}).catch(() => {}); await sleep(4000); } }
  await c.until(PO, S[key], {'Status': 'RFQ', 'Total': total}, 90);
};
// tick rows of the list (searched by the mark of this run), press a button above them, answer yes
const merge = async (c, ids) => {
  const p = ems.page; await p.reload({waitUntil: 'domcontentloaded'}).catch(() => {}); await sleep(2000); await ems.list(PO, V); await ems.listRows(T.name('Q-16')).catch(() => c.saw('the list was not searched: the newest requests stand on its first page')); await sleep(1500);
  for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(300); }
  const n = await poll(async () => Number((await p.locator('body').innerText()).match(/Selected (\d+) items?/)?.[1] || 0), v => v === ids.length, 8); c.eq('rows ticked', n, ids.length); if (n !== ids.length) return;
  const btn = p.locator('.customButtonsCon:visible').last().getByText('Merge', {exact: true}).first(); await btn.waitFor({timeout: 15000}); await btn.click(); await sleep(1200);
  const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); if (await w.count()) { c.saw('asks: ' + (await w.innerText()).replace(/\s+/g, ' ').slice(0, 120)); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|No)\s*$/}).filter({hasText: /\S/}).last().click(); }
  const m = await ems.watch(3000); if (m.length) c.saw('seen: ' + m.join(' ').slice(0, 200)); await sleep(20000);
};
await T.step(1, async c => {
  if (!S.paper) { const r = await ems.create('Products', {'Name': N.paper, 'Purchase': 'on', 'Unit': 'Units', 'Cost': 6, 'Purchase Taxes': '5% G'}, 'Products'); c.saved('paper', r); S.paper = r.rowId; }
  await c.lines('Products', S.paper, 'Variants', [{'Product': N.paper}], {secs: 60});
  await make(c, 'a', 'Q-16a', N.beta, {'Order Deadline': T.day(0) + ' 09:00', 'Source': 'List A'}, [{'Product': N.paper, 'Quantity': 10, 'Unit Price': 6}], 63);
  await make(c, 'b', 'Q-16b', N.beta, {'Order Deadline': T.day(0) + ' 15:00', 'Source': 'List B'}, [{'Product': N.paper, 'Quantity': 5, 'Unit Price': 5.6}, {'Product': N.chair, 'Quantity': 3, 'Unit Price': 80}], 293.4);
  await make(c, 'cc', 'Q-16c', N.beta, {'Order Deadline': T.day(0) + ' 16:00', 'Deliver To': 'Kuala Lumpur Warehouse: Receipts'}, [{'Product': N.paper, 'Quantity': 4, 'Unit Price': 6}], 25.2);
}, {limit: 900});
await T.step(2, async c => {
  const p = ems.page; await p.reload({waitUntil: 'domcontentloaded'}).catch(() => {}); await sleep(2000); await ems.list(PO, V); await ems.listRows(T.name('Q-16')); await sleep(1500);
  const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${T.need('a')}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true});
  c.eq('rows ticked', await poll(async () => Number((await p.locator('body').innerText()).match(/Selected (\d+) items?/)?.[1] || 0), v => v === 1, 10), 1); await sleep(1500);
  const bar = (await p.locator('.customButtonsCon:visible').last().innerText()).replace(/\s+/g, ' ');
  c.not('Merge with one request ticked', bar, 'Merge');
  c.saw('the flow expected to press Merge and read a message; with one row ticked the app does not offer Merge at all, so nothing can happen to the request. Offered: ' + bar);
  await c.until(PO, S.a, {'Status': 'RFQ', 'Total': 63, 'Source': 'List A', 'Merged Into': ''}, 20);
  await h.locator('.checkbox label, .checkbox input').first().click({force: true}).catch(() => {}); await sleep(800);
}, {limit: 200});
await T.step(3, async c => {
  await merge(c, [T.need('a'), T.need('b'), T.need('cc')]);
  await c.until(PO, S.a, {'Status': 'RFQ', 'Untaxed Amount': 324, 'Taxes': 28.2, 'Total': 352.2, 'Source': 'List A, List B', 'Vendor Reference': [T.name('Q-16a'), T.name('Q-16b')]}, 60);
  await c.lines(PO, S.a, 'Order Lines', [{'Product': N.paper, 'Quantity': 15, 'Unit Price': 5.6}, {'Product': N.chair, 'Quantity': 3, 'Unit Price': 80}], {secs: 60});
  const an = (await api.get(PO, S.a, ['Order Reference']))['Order Reference'];
  await c.until(PO, S.b, {'Status': 'Cancelled', 'Merged Into': new RegExp(an)}, 60);
  await c.until(PO, S.cc, {'Status': 'RFQ', 'Total': 25.2, 'Merged Into': ''}, 20);
}, {limit: 600});
await T.step(4, async c => {
  await make(c, 'd', 'Q-16d', N.alpha, {}, [{'Product': N.chair, 'Quantity': 1}], 110);
  await merge(c, [S.cc, S.d]);
  await c.until(PO, S.d, {'Status': 'RFQ', 'Total': 110, 'Merged Into': ''}, 20); await c.until(PO, S.cc, {'Status': 'RFQ', 'Total': 25.2, 'Merged Into': ''}, 20);
}, {limit: 600});
// ═══ part 2
const B = T.from('E2E-PUR-01');
S.names = S.names || {paper: T.name('copy paper')}; const N = {...B.names, ...S.names}; const PO = 'Purchase Orders', V = 'Requests for Quotation';
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const make = async (c, key, ref, vendor, extra, lines, total) => {
  for (let turn = 0; !S[key]; turn++) { try { await fresh(PO, V); await ems.fill({'Vendor': vendor, 'Vendor Reference': T.name(ref), ...extra}); for (const l of lines) await ems.addRow('Order Lines', l); const r = await ems.submit(); c.saved('request ' + ref, r); S[key] = r.rowId; break; } catch (e) { if (turn > 1) throw e; c.saw('the form was tried again: ' + e.message.slice(0, 120)); await ems.cancelNew().catch(() => {}); await ems.page.reload({waitUntil: 'domcontentloaded'}).catch(() => {}); await sleep(4000); } }
  await c.until(PO, S[key], {'Status': 'RFQ', 'Total': total}, 90);
};
// tick rows of the list (searched by the mark of this run), press a button above them, answer yes
const merge = async (c, ids) => {
  const p = ems.page; await ems.list(PO, V); await ems.listRows(T.name('Q-16')).catch(() => c.saw('the list was not searched: the newest requests stand on its first page')); await sleep(1500);
  for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(300); }
  const n = Number((await p.locator('body').innerText()).match(/Selected (\d+) items?/)?.[1] || 0); c.eq('rows ticked', n, ids.length); if (n !== ids.length) return;
  await p.locator('.customButtonsCon:visible').last().getByText('Merge', {exact: true}).first().click(); await sleep(1200);
  const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); if (await w.count()) { c.saw('asks: ' + (await w.innerText()).replace(/\s+/g, ' ').slice(0, 120)); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|No)\s*$/}).filter({hasText: /\S/}).last().click(); }
  const m = await ems.watch(3000); if (m.length) c.saw('seen: ' + m.join(' ').slice(0, 200)); await sleep(20000);
};
await T.step(5, async c => {
  if ((await api.get(PO, T.need('a'), ['Status'])).Status === 'RFQ') { await ems.open(PO, S.a); await press(c, 'Confirm Order'); }
  await c.until(PO, S.a, {'Status': 'Purchase Order', 'Total': 352.2}, 90);
  S.aIn = S.aIn || await born(PO, S.a, 'Receipts'); await c.until('Transfers', T.need('aIn'), {'Status': 'Ready'}, 90);
  await c.lines('Transfers', S.aIn, 'Detailed Operations', [{'Product': N.paper, 'Quantity': 15}, {'Product': N.chair, 'Quantity': 3}], {secs: 60});
  c.eq('one receipt', (await api.related(PO, S.a, 'Receipts', [])).length, 1);
}, {limit: 600});
await T.step(6, async c => {
  await make(c, 'e', 'Q-16d', N.alpha, {}, [{'Product': N.chair, 'Quantity': 1}], 110); await sleep(15000);
  const no = async id => (await api.get(PO, id, ['Order Reference']))['Order Reference']; S.dNo = await no(T.need('d')); S.eNo = await no(T.need('e'));
  for (const [id, other] of [[S.d, S.eNo], [S.e, S.dNo]]) {
    await c.until(PO, id, {'Possible duplicates': new RegExp(other)}, 60);
    await ems.open(PO, id); const v = await ems.visible('Possible duplicates'); c.eq('Possible duplicates shown', v, true);
    const text = (await ems.page.locator('.workSheetRecordInfo:visible, .recordInfoCon:visible, .hap-modal:visible').last().innerText()).replace(/\s+/g, ' '); c.has('names the other', text, other);
    const m = text.match(/[^.]{0,80}(same vendor reference|duplicat|twice|already)[^.]{0,100}\./i); c.ok('a line warns the buyer', !!m, m ? m[0] : text.slice(0, 250));
  }
  await ems.shot('PUR-16-dup');
}, {limit: 600});
await T.step(7, async c => {
  const cancel = async key => { if ((await api.get(PO, T.need(key), ['Status'])).Status !== 'Cancelled') { await ems.open(PO, S[key]); await press(c, 'Cancel'); } await c.until(PO, S[key], {'Status': 'Cancelled'}, 90); };
  await cancel('e');
  await c.until(PO, S.d, {'Possible duplicates': ''}, 60); await ems.open(PO, S.d); c.eq('Possible duplicates gone', await ems.visible('Possible duplicates'), false);
  await cancel('d'); await cancel('cc');
}, {limit: 600});
