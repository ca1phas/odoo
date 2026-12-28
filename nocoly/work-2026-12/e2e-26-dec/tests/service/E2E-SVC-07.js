// ═══ part 1
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const onhand = async (v, loc = /^WH\/Stock$/) => (await api.find('Stock', '', ['Location', 'On Hand', 'Owner'], {where: {'Product': v}, pageSize: 50})).filter(x => loc.test(x.Location) && !x.Owner).reduce((a, x) => a + num(x['On Hand']), 0);
const act = async (id, button, status, c) => { await ems.open('Transfers', id); if ((await api.get('Transfers', id, ['Status'])).Status !== status) await press(c, button); await c.until('Transfers', id, {'Status': status}, 90); };
await T.step(1, async c => {
  if (S.m0 === undefined) S.m0 = await onhand(B.machineV);
  if (!S.order) { await ems.startNew(O, 'Quotations & Orders'); await ems.fill({'Customer': M.customer, 'Customer Reference': T.name('machine sale')}); await ems.addRow('Order Lines', {'Product': M.machine, 'Quantity': 1, 'Unit Price': 2500}); const r = await ems.submit(); c.saved('order', r); S.order = r.rowId; }
  await c.until(O, S.order, {'Untaxed Amount': 2500, 'Tax': 250, 'Total': 2750}, 60);
  if ((await api.get(O, S.order, ['Status'])).Status === 'Quotation') { await ems.open(O, S.order); await press(c, 'Confirm'); }
  await c.until(O, S.order, {'Status': 'Sales Order'}, 90);
  S.delivery = S.delivery || await born(O, S.order, 'Deliveries'); await c.until('Transfers', T.need('delivery'), {'Status': /Ready|Done/}, 90);
  await act(S.delivery, 'Validate', 'Done', c);
  const left = await poll(() => onhand(B.machineV), v => v === S.m0 - 1, 60); c.eq('machines in WH/Stock', left, S.m0 - 1);
}, {limit: 290});
await T.step(2, async c => {
  await ems.open('Transfers', T.need('delivery')); const b = await names(); c.ok('delivery does not offer Create Repair', !b.includes('Create Repair'), b.join(','));
  if (!S.ret) { await press(c, 'Create Return'); S.ret = await born('Transfers', S.delivery, 'Returns'); }
  await sleep(8000);
  const lines = await api.related('Transfers', T.need('ret'), 'Operations', ['Demand']);
  if (lines.length && !num(lines[0].Demand)) { await ems.open('Transfers', S.ret); c.saved('demand', await ems.editRow('Operations', 1, {'Demand': 1})); }
  if ((await api.get('Transfers', S.ret, ['Status'])).Status === 'Draft') { await ems.open('Transfers', S.ret); await press(c, 'Mark as To Do'); }
  await c.until('Transfers', S.ret, {'Status': /Ready|Done/}, 90); await act(S.ret, 'Validate', 'Done', c);
  await c.rec('Transfers', S.ret, {'Return Of': /OUT/});
  const back = await poll(() => onhand(B.machineV), v => v === S.m0, 60); c.eq('machine back in WH/Stock', back, S.m0);
}, {limit: 290});
// ═══ part 2
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const onhand = async (v, loc = /^WH\/Stock$/) => (await api.find('Stock', '', ['Location', 'On Hand', 'Owner'], {where: {'Product': v}, pageSize: 50})).filter(x => loc.test(x.Location) && !x.Owner).reduce((a, x) => a + num(x['On Hand']), 0);
const act = async (id, button, status, c) => { await ems.open('Transfers', id); if ((await api.get('Transfers', id, ['Status'])).Status !== status) await press(c, button); await c.until('Transfers', id, {'Status': status}, 90); };
await T.step(3, async c => {
  await ems.list(RO, 'All'); const meta = ems.cur;
  if (!S.repair) {
    await ems.open('Transfers', T.need('ret')); await ems.press('Create Repair', {confirm: false}); await ems.idle(800, 8000);
    const keep = ems.cur; ems.cur = meta;
    try {
      const box = async f => ((await (await ems.item(f)).loc.innerText()) || '').replace(/\s+/g, ' ').trim();
      c.has('Customer comes along', await poll(() => box('Customer'), v => v && v.includes(M.customer), 15), M.customer); c.has('Transfer is the return', await box('Transfer'), '/'); c.has('Operation Type', await box('Operation Type'), 'Shah Alam: Repairs'); c.saw('Transfer: ' + await box('Transfer'));
      await ems.fill({'Product to Repair': M.machine, 'Repair Description': T.name('no pressure, under warranty'), 'Under Warranty': 'on'});
      await ems.addRow('Parts', {'Type': 'Add', 'Product': M.pump, 'Demand': 1}); await ems.addRow('Parts', {'Type': 'Remove', 'Product': M.pump, 'Demand': 1}); await ems.addRow('Parts', {'Type': 'Recycle', 'Product': M.valve, 'Demand': 1}); await ems.addRow('Services', {'Service': M.labour, 'Quantity': 1});
      const w = ems.page.locator('.hap-modal:visible, .hap-drawer-content:visible').filter({has: ems.page.locator('.customFormItem')}).last();
      await w.locator('button').filter({hasText: /^\s*(Create Repair|Submit|Save)\s*$/}).last().click(); await sleep(1500); c.saw((await ems.msgs()).join(' · ')); await ems.idle(800, 8000);
    } finally { ems.cur = keep; }
    const made = await poll(() => api.find(RO, '', ['Transfer'], {where: {'Transfer': S.ret}})); c.eq('repairs made from the return', (made || []).length, 1); S.repair = made && made[0] && made[0]._rowid;
  }
  await c.rec(RO, T.need('repair'), {'Status': 'New', 'Customer': M.customer, 'Under Warranty': v => /1|on|true|yes/i.test(String(v)), 'Product to Repair': M.machine});
  await c.lines(RO, S.repair, 'Parts', [{'Type': 'Add', 'Product': M.pump, 'Demand': 1}, {'Type': 'Remove', 'Product': M.pump, 'Demand': 1}, {'Type': 'Recycle', 'Product': M.valve, 'Demand': 1}], {exact: true, secs: 30});
  await c.lines(RO, S.repair, 'Services', [{'Service': M.labour, 'Quantity': 1}], {exact: true, secs: 30});
}, {limit: 290});
const quote = async (c, pump, lab, total, tax) => {
  await c.until(O, S.quote, {'Untaxed Amount': pump + lab, 'Tax': tax, 'Total': total}, 90);
  await c.lines(O, S.quote, 'Order Lines', [{'Product': M.pump, 'Quantity': 1, 'Unit Price': pump}, {'Product': M.labour, 'Quantity': 1, 'Unit Price': lab}], {exact: true, secs: 90});
};
await T.step(4, async c => {
  if (!S.quote) { await ems.open(RO, T.need('repair')); await press(c, 'Create Quotation'); S.quoteNo = await poll(async () => (await api.get(RO, S.repair, ['Sales Order']))['Sales Order']); const o = await poll(() => api.find(O, S.quoteNo, ['Number'])); S.quote = (o || []).find(x => x.Number === S.quoteNo)?._rowid; }
  T.need('quote'); await quote(c, 0, 0, 0, 0);
}, {limit: 290});
await T.step(5, async c => {
  await ems.open(RO, T.need('repair')); c.saved('untick', await ems.edit(RO, S.repair, {'Under Warranty': 'off'}));
  await quote(c, 120, 80, 218.4, 18.4);
}, {limit: 240});
await T.step(6, async c => {
  await ems.open(RO, T.need('repair')); c.saved('tick', await ems.edit(RO, S.repair, {'Under Warranty': 'on'}));
  await quote(c, 0, 0, 0, 0);
}, {limit: 240});
// ═══ part 3
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const stock = async (v, loc = /^WH\/Stock$/) => (await api.find('Stock', '', ['Location', 'On Hand', 'Owner'], {where: {'Product': v}, pageSize: 50})).filter(x => loc.test(x.Location) && !x.Owner).reduce((a, x) => a + num(x['On Hand']), 0);
const go = async (c, id, from, button, st) => { await ems.open(RO, id); if ((await api.get(RO, id, ['Status'])).Status === from) await press(c, button); await c.until(RO, id, {'Status': st}, 90); };
await T.step(7, async c => {
  await go(c, T.need('repair'), 'New', 'Confirm Repair', /Confirmed|Under Repair|Repaired/);
  await c.until(RO, S.repair, {'Parts Transfer': /^WH\/REP/}, 60); S.ref = (await api.get(RO, S.repair, ['Repair Reference']))['Repair Reference'];
  const tr = await api.find('Transfers', '', ['Reference'], {where: {'Source Document': S.ref}}); c.eq('transfers', tr.length, 1);
  await c.lines('Transfers', tr[0]._rowid, 'Operations', [{'Product': M.pump, 'Demand': 1, 'Status': 'Ready'}], {exact: true, secs: 60});
  const l = await api.related(RO, S.repair, 'Parts', ['Type', 'Product', 'Stock Move', 'Availability']);
  for (const t of ['Remove', 'Recycle']) { const x = l.find(r => r.Type === t) || {}; c.ok(`${t}: no stock move, no Availability`, !x['Stock Move'] && !x.Availability, JSON.stringify(x)); }
}, {limit: 240});
await T.step(8, async c => {
  if (!S.before) S.before = {pump: await stock(B.pumpV), valve: await stock(B.valveV), scrap: await stock(B.pumpV, /scrap/i)};
  await go(c, T.need('repair'), 'Confirmed', 'Start Repair', /Under Repair|Repaired/); await go(c, S.repair, 'Under Repair', 'End Repair', 'Repaired');
  const tr = await poll(() => api.find('Transfers', '', ['Reference', 'Status', 'Source Location', 'Destination Location'], {where: {'Source Document': S.ref}}), v => v && v.length === 3 && v.every(x => x.Status === 'Done'), 70);
  c.eq('transfers', (tr || []).length, 3); c.ok('all Done', tr.every(x => x.Status === 'Done'), tr.map(x => x.Status).join());
  const way = tr.map(x => `${x['Source Location']} > ${x['Destination Location']}`).join(' ; '); c.saw(way);
  c.ok('WH/Stock > Production', /WH\/Stock > \S*Production/.test(way), way); c.ok('Production > Scrap', /Production > \S*Scrap/i.test(way), way); c.ok('Production > WH/Stock', /Production > WH\/Stock/.test(way), way);
}, {limit: 290});
await T.step(9, async c => {
  const v = await poll(async () => ({pump: await stock(B.pumpV), valve: await stock(B.valveV), scrap: await stock(B.pumpV, /scrap/i)}), x => x && x.pump === S.before.pump - 1 && x.valve === S.before.valve + 1 && x.scrap === S.before.scrap + 1, 60);
  c.eq('pump in WH/Stock', v.pump, S.before.pump - 1); c.eq('valve in WH/Stock', v.valve, S.before.valve + 1); c.eq('pump in scrap', v.scrap, S.before.scrap + 1);
});
// ═══ part 4
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const stock = async (v, loc = /^WH\/Stock$/) => (await api.find('Stock', '', ['Location', 'On Hand', 'Owner'], {where: {'Product': v}, pageSize: 50})).filter(x => loc.test(x.Location) && !x.Owner).reduce((a, x) => a + num(x['On Hand']), 0);
const go = async (c, id, from, button, st) => { await ems.open(RO, id); if ((await api.get(RO, id, ['Status'])).Status === from) await press(c, button); await c.until(RO, id, {'Status': st}, 90); };
await T.step(10, async c => {
  await ems.open(O, T.need('quote')); if ((await api.get(O, S.quote, ['Status'])).Status === 'Quotation') await press(c, 'Confirm');
  await c.until(O, S.quote, {'Status': 'Sales Order', 'Total': 0}, 90);
  await c.lines(O, S.quote, 'Order Lines', [{'Product': M.pump, 'Quantity Delivered': 1}, {'Product': M.labour, 'Quantity Delivered': 1}], {secs: 60});
  const o = await api.get(O, S.quote, ['Invoice Status', 'Total']); c.saw('Invoice Status ' + o['Invoice Status']); await sleep(10000); c.eq('invoices made', (await api.related(O, S.quote, 'Invoices', [])).length, 0);
}, {limit: 240});
await T.step(11, async c => {
  if (!S.back) { await ems.open('Transfers', T.need('ret')); await press(c, 'Create Return'); S.back = await born('Transfers', S.ret, 'Returns'); }
  await sleep(8000);
  const l = await api.related('Transfers', T.need('back'), 'Operations', ['Demand']);
  if (l.length && !num(l[0].Demand)) { await ems.open('Transfers', S.back); c.saved('demand', await ems.editRow('Operations', 1, {'Demand': 1})); }
  if ((await api.get('Transfers', S.back, ['Status'])).Status === 'Draft') { await ems.open('Transfers', S.back); await press(c, 'Mark as To Do'); }
  await c.until('Transfers', S.back, {'Status': /Ready|Done/}, 90);
  await ems.open('Transfers', S.back); if ((await api.get('Transfers', S.back, ['Status'])).Status !== 'Done') await press(c, 'Validate');
  await c.until('Transfers', S.back, {'Status': 'Done', 'Source Location': 'WH/Stock', 'Destination Location': /Customer/, 'Return Of': /IN/}, 90);
  await c.lines(O, S.order, 'Order Lines', [{'Product': M.machine, 'Quantity Delivered': 1}], {secs: 60});
}, {limit: 290});
// ═══ part 5
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const stock = async (v, loc = /^WH\/Stock$/) => (await api.find('Stock', '', ['Location', 'On Hand', 'Owner'], {where: {'Product': v}, pageSize: 50})).filter(x => loc.test(x.Location) && !x.Owner).reduce((a, x) => a + num(x['On Hand']), 0);
const go = async (c, id, from, button, st) => { await ems.open(RO, id); if ((await api.get(RO, id, ['Status'])).Status === from) await press(c, button); await c.until(RO, id, {'Status': st}, 90); };
await T.step(12, async c => {
  if (!S.r2) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Customer': M.customer, 'Product to Repair': M.machine, 'Under Warranty': 'on', 'Repair Description': T.name('second warranty')}); await ems.addRow('Parts', {'Type': 'Add', 'Product': M.gasket, 'Demand': 1}); await ems.addRow('Services', {'Service': M.labour, 'Quantity': 0.5}); const r = await ems.submit(); c.saved('repair 2', r); S.r2 = r.rowId; }
  await go(c, T.need('r2'), 'New', 'Confirm Repair', /Confirmed|Under Repair|Repaired/); await go(c, S.r2, 'Confirmed', 'Start Repair', /Under Repair|Repaired/); await go(c, S.r2, 'Under Repair', 'End Repair', 'Repaired');
  if (!S.inv) { await ems.open(RO, S.r2); await press(c, 'Create Invoice'); S.inv = await born(RO, S.r2, 'Invoices'); }
  await c.until('Invoices', T.need('inv'), {'Status': /Draft|Cancelled/, 'Total': 0}, 90);
  await c.lines('Invoices', S.inv, 'Lines', [{'Product': M.gasket, 'Quantity': 1, 'Unit Price': 0}, {'Product': M.labour, 'Quantity': 0.5, 'Unit Price': 0}], {exact: true, secs: 60});
  await ems.open('Invoices', S.inv); if ((await api.get('Invoices', S.inv, ['Status'])).Status === 'Draft') await press(c, 'Cancel');
  await c.until('Invoices', S.inv, {'Status': 'Cancelled'}, 60); await c.rec(RO, S.r2, {'Status': 'Repaired'});
}, {limit: 290});
// ═══ part 6
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).last().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(6000); await n.screenshot({path: `${ems.dir}/${T.id}-print.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await (await w).saveAs(f);
    return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
const B = T.from('E2E-SVC-01'), M = B.names;
await T.step(13, async c => {
  await ems.open('Repair Orders', T.need('repair')); const p = await printed('Repair Order'); c.saw('services are not on the paper (the flow asks for parts only); read from the Word file, the preview window stayed blank');
  for (const [l, w] of [['customer', M.customer], ['machine', M.machine], ['warranty', /warranty/i], ['description', T.name('no pressure, under warranty')], ['pump', M.pump], ['valve', M.valve], ['reference', S.ref]]) c.ok('paper names ' + l, w instanceof RegExp ? w.test(p) : p.includes(w), '');
}, {limit: 240});
