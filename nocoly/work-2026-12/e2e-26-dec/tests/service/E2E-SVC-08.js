// ═══ part 1
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const go = async (c, id, from, button, st) => { await ems.open(RO, id); if ((await api.get(RO, id, ['Status'])).Status === from) await press(c, button); await c.until(RO, id, {'Status': st}, 90); };
const pump = async () => { const r = await api.get('Stock', B.pumpQ, ['On Hand', 'Reserved']); return {h: num(r['On Hand']), r: num(r['Reserved'])}; };
const quote = async (c, q, lab, unt, tax, total) => { await c.until(O, S.quote, {'Untaxed Amount': unt, 'Tax': tax, 'Total': total}, 90); await c.lines(O, S.quote, 'Order Lines', [{'Product': M.pump, 'Quantity': q}, {'Product': M.labour, 'Quantity': lab}], {exact: true, secs: 90}); };
await T.step(1, async c => {
  if (!S.before) S.before = await pump();
  if (!S.repair) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Customer': M.customer, 'Product to Repair': M.machine, 'Repair Description': T.name('too expensive')}); await ems.addRow('Parts', {'Type': 'Add', 'Product': M.pump, 'Demand': 1}); await ems.addRow('Services', {'Service': M.labour, 'Quantity': 1}); const r = await ems.submit(); c.saved('repair', r); S.repair = r.rowId; }
  if (!S.quote) { await ems.open(RO, T.need('repair')); await press(c, 'Create Quotation'); const no = await poll(async () => (await api.get(RO, S.repair, ['Sales Order']))['Sales Order']); const o = await poll(() => api.find(O, no, ['Number'])); S.quote = (o || []).find(x => x.Number === no)?._rowid; }
  T.need('quote'); await quote(c, 1, 1, 200, 18.4, 218.4);
  await go(c, S.repair, 'New', 'Confirm Repair', /Confirmed|Cancelled/);
  await c.until('Stock', B.pumpQ, {'On Hand': S.before.h, 'Reserved': S.before.r + 1}, 60);
  const ref = (await api.get(RO, S.repair, ['Repair Reference']))['Repair Reference']; S.rep = S.rep || (await poll(() => api.find('Transfers', '', ['Reference'], {where: {'Source Document': ref}})))?.[0]?._rowid;
}, {limit: 290});
await T.step(2, async c => {
  await ems.open(RO, T.need('repair'));
  if ((await api.get(RO, S.repair, ['Status'])).Status === 'Confirmed') { const p = await press(c, 'Cancel Repair'); c.has('the question', JSON.stringify(p).replace(/\\n/g, ' '), 'Cancel this repair? Its parts that are not taken yet are let go.'); }
  await c.until(RO, S.repair, {'Status': 'Cancelled'}, 90); await c.until('Transfers', T.need('rep'), {'Status': 'Cancelled'}, 60);
  await c.until('Stock', B.pumpQ, {'On Hand': S.before.h, 'Reserved': S.before.r}, 60);
  await quote(c, 0, 0, 0, 0, 0);
}, {limit: 240});
await T.step(3, async c => {
  await ems.open(RO, T.need('repair')); const b = await names(); c.eq('buttons offered', b.join(','), 'Set to Draft');
  await ems.tab('Parts').catch(() => {});
  for (const t of ['Parts', 'Services']) { const st = await ems.state(t); c.ok(`${t} read-only`, st.readonly, JSON.stringify(st)); }
  await ems.shot('svc08-cancelled');
}, {limit: 150});
await T.step(4, async c => {
  await go(c, T.need('repair'), 'Cancelled', 'Set to Draft', /New|Repaired|Under Repair|Confirmed/);
  await c.until(RO, S.repair, {'Parts Transfer': ''}, 60); await quote(c, 1, 1, 200, 18.4, 218.4);
}, {limit: 240});
await T.step(5, async c => {
  await ems.open(RO, T.need('repair')); c.saved('labour 2', await ems.editRow('Services', 1, {'Quantity': 2})); c.saved('save the repair', await ems.save()); await c.lines(RO, S.repair, 'Services', [{'Service': M.labour, 'Quantity': 2}], {exact: true, secs: 30});
  await quote(c, 1, 2, 280, 24.8, 304.8);
}, {limit: 200});
await T.step(6, async c => {
  await go(c, T.need('repair'), 'New', 'Confirm Repair', /Confirmed|Under Repair|Repaired/); await go(c, S.repair, 'Confirmed', 'Start Repair', /Under Repair|Repaired/); await go(c, S.repair, 'Under Repair', 'End Repair', 'Repaired');
  const ref = (await api.get(RO, S.repair, ['Repair Reference']))['Repair Reference']; const tr = await poll(() => api.find('Transfers', '', ['Status'], {where: {'Source Document': ref}}), v => v && v.some(x => x.Status === 'Done'), 60);
  c.eq('transfers, one cancelled and a new one done', tr.map(x => x.Status).sort().join(), 'Cancelled,Done');
  await c.until('Stock', B.pumpQ, {'On Hand': S.before.h - 1, 'Reserved': S.before.r}, 60);
}, {limit: 290});
await T.step(7, async c => {
  const p = ems.page; await ems.open(RO, T.need('repair')); const b = await names(); c.ok('no Cancel Repair', !b.includes('Cancel Repair'), b.join(','));
  await p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900);
  const menu = (await p.locator('.hap-dropdown:visible li, .hap-popover:visible li, .rc-trigger-popup:visible li, .ming.Menu:visible .MenuItem').allInnerTexts()).map(x => x.trim()); c.ok('menu read', menu.length > 0, menu.join('|')); c.ok('no Delete on the record', !menu.some(x => /^Delete/.test(x)), menu.join('|'));
  await p.keyboard.press('Escape'); await ems.list(RO, 'All'); const ref = (await api.get(RO, S.repair, ['Repair Reference']))['Repair Reference']; await ems.listRows(ref); await sleep(1500);
  const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${S.repair}`).first(); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(1500);
  const body = await p.locator('body').innerText(); c.eq('rows ticked', body.match(/Selected (\d+) items?/)?.[1], 1);
  const bar = p.locator('[class*=batch]:visible, [class*=Batch]:visible').first(); const t = (await bar.innerText().catch(() => '')).replace(/\s+/g, ' '); c.saw('bar: ' + t.slice(0, 200)); await ems.shot('svc08-ticked');
  c.ok('no Delete above the ticked row', t.length > 0 && !/\bDelete\b/.test(t), t.slice(0, 200));
}, {limit: 200});
await T.step(8, async c => {
  await ems.open(O, T.need('quote')); if ((await api.get(O, S.quote, ['Status'])).Status === 'Quotation') await press(c, 'Confirm');
  await c.until(O, S.quote, {'Status': 'Sales Order'}, 90); await sleep(8000);
  if (!S.inv) { await ems.open(O, S.quote); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.inv = (await poll(() => api.related(O, S.quote, 'Invoices', [])))?.[0]?._rowid; }
  await c.until('Invoices', T.need('inv'), {'Status': /Draft|Posted/, 'Total': 304.8}, 90);
  await ems.open('Invoices', S.inv); if ((await api.get('Invoices', S.inv, ['Status'])).Status === 'Draft') await press(c, 'Confirm');
  await c.until('Invoices', S.inv, {'Status': 'Posted', 'Total': 304.8}, 90);
  await c.lines('Invoices', S.inv, 'Lines', [{'Product': M.pump, 'Quantity': 1, 'Unit Price': 120}, {'Product': M.labour, 'Quantity': 2, 'Unit Price': 80}], {exact: true, secs: 60});
  await c.until(O, S.quote, {'Invoice Status': 'Fully Invoiced'}, 90); c.eq('invoices', (await api.related(O, S.quote, 'Invoices', [])).length, 1);
}, {limit: 290});
await T.step(9, async c => {
  if (!S.r2) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Customer': M.customer, 'Product to Repair': M.machine, 'Repair Description': T.name('takes it back')}); await ems.addRow('Parts', {'Type': 'Add', 'Product': M.pump, 'Demand': 1}); const r = await ems.submit(); c.saved('repair 2', r); S.r2 = r.rowId; S.p9 = await pump(); }
  await go(c, T.need('r2'), 'New', 'Confirm Repair', /Confirmed|Under Repair|Cancelled/); await go(c, S.r2, 'Confirmed', 'Start Repair', /Under Repair|Cancelled/); await go(c, S.r2, 'Under Repair', 'Cancel Repair', 'Cancelled');
  const ref = (await api.get(RO, S.r2, ['Repair Reference']))['Repair Reference']; const tr = await poll(() => api.find('Transfers', '', ['Status'], {where: {'Source Document': ref}}), v => v && v.length && v.every(x => x.Status === 'Cancelled'), 60);
  c.eq('its transfer', (tr || []).map(x => x.Status).join(), 'Cancelled');
  await c.until('Stock', B.pumpQ, {'On Hand': S.p9.h, 'Reserved': S.p9.r}, 60);
}, {limit: 290});

// ═══ part 2
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const go = async (c, id, from, button, st) => { await ems.open(RO, id); if ((await api.get(RO, id, ['Status'])).Status === from) await press(c, button); await c.until(RO, id, {'Status': st}, 90); };
const pump = async () => { const r = await api.get('Stock', B.pumpQ, ['On Hand', 'Reserved']); return {h: num(r['On Hand']), r: num(r['Reserved'])}; };
const quote = async (c, q, lab, unt, tax, total) => { await c.until(O, S.quote, {'Untaxed Amount': unt, 'Tax': tax, 'Total': total}, 90); await c.lines(O, S.quote, 'Order Lines', [{'Product': M.pump, 'Quantity': q}, {'Product': M.labour, 'Quantity': lab}], {exact: true, secs: 90}); };
await T.step(1, async c => {
  if (!S.before) S.before = await pump();
  if (!S.repair) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Customer': M.customer, 'Product to Repair': M.machine, 'Repair Description': T.name('too expensive')}); await ems.addRow('Parts', {'Type': 'Add', 'Product': M.pump, 'Demand': 1}); await ems.addRow('Services', {'Service': M.labour, 'Quantity': 1}); const r = await ems.submit(); c.saved('repair', r); S.repair = r.rowId; }
  if (!S.quote) { await ems.open(RO, T.need('repair')); await press(c, 'Create Quotation'); const no = await poll(async () => (await api.get(RO, S.repair, ['Sales Order']))['Sales Order']); const o = await poll(() => api.find(O, no, ['Number'])); S.quote = (o || []).find(x => x.Number === no)?._rowid; }
  T.need('quote'); await quote(c, 1, 1, 200, 18.4, 218.4);
  await go(c, S.repair, 'New', 'Confirm Repair', /Confirmed|Cancelled/);
  await c.until('Stock', B.pumpQ, {'On Hand': S.before.h, 'Reserved': S.before.r + 1}, 60);
  const ref = (await api.get(RO, S.repair, ['Repair Reference']))['Repair Reference']; S.rep = S.rep || (await poll(() => api.find('Transfers', '', ['Reference'], {where: {'Source Document': ref}})))?.[0]?._rowid;
}, {limit: 290});
await T.step(2, async c => {
  await ems.open(RO, T.need('repair'));
  if ((await api.get(RO, S.repair, ['Status'])).Status === 'Confirmed') { const p = await press(c, 'Cancel Repair'); c.has('the question', JSON.stringify(p).replace(/\\n/g, ' '), 'Cancel this repair? Its parts that are not taken yet are let go.'); }
  await c.until(RO, S.repair, {'Status': 'Cancelled'}, 90); await c.until('Transfers', T.need('rep'), {'Status': 'Cancelled'}, 60);
  await c.until('Stock', B.pumpQ, {'On Hand': S.before.h, 'Reserved': S.before.r}, 60);
  await quote(c, 0, 0, 0, 0, 0);
}, {limit: 240});
await T.step(3, async c => {
  await ems.open(RO, T.need('repair')); const b = await names(); c.eq('buttons offered', b.join(','), 'Set to Draft');
  await ems.tab('Parts').catch(() => {});
  for (const t of ['Parts', 'Services']) { const st = await ems.state(t); c.ok(`${t} read-only`, st.readonly, JSON.stringify(st)); }
  await ems.shot('svc08-cancelled');
}, {limit: 150});
await T.step(4, async c => {
  await go(c, T.need('repair'), 'Cancelled', 'Set to Draft', /New|Repaired|Under Repair|Confirmed/);
  await c.until(RO, S.repair, {'Parts Transfer': ''}, 60); await quote(c, 1, 1, 200, 18.4, 218.4);
}, {limit: 240});
await T.step(5, async c => {
  await ems.open(RO, T.need('repair')); c.saved('labour 2', await ems.editRow('Services', 1, {'Quantity': 2}));
  await quote(c, 1, 2, 280, 24.8, 304.8);
}, {limit: 200});
await T.step(6, async c => {
  await go(c, T.need('repair'), 'New', 'Confirm Repair', /Confirmed|Under Repair|Repaired/); await go(c, S.repair, 'Confirmed', 'Start Repair', /Under Repair|Repaired/); await go(c, S.repair, 'Under Repair', 'End Repair', 'Repaired');
  const ref = (await api.get(RO, S.repair, ['Repair Reference']))['Repair Reference']; const tr = await poll(() => api.find('Transfers', '', ['Status'], {where: {'Source Document': ref}}), v => v && v.some(x => x.Status === 'Done'), 60);
  c.eq('transfers, one cancelled and a new one done', tr.map(x => x.Status).sort().join(), 'Cancelled,Done');
  await c.until('Stock', B.pumpQ, {'On Hand': S.before.h - 1, 'Reserved': S.before.r}, 60);
}, {limit: 290});
await T.step(7, async c => {
  const p = ems.page; await ems.open(RO, T.need('repair')); const b = await names(); c.ok('no Cancel Repair', !b.includes('Cancel Repair'), b.join(','));
  await p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900);
  const menu = (await p.locator('.hap-dropdown:visible li, .hap-popover:visible li, .rc-trigger-popup:visible li, .ming.Menu:visible .MenuItem').allInnerTexts()).map(x => x.trim()); c.ok('menu read', menu.length > 0, menu.join('|')); c.ok('no Delete on the record', !menu.some(x => /^Delete/.test(x)), menu.join('|'));
  await p.keyboard.press('Escape'); await ems.list(RO, 'All'); const ref = (await api.get(RO, S.repair, ['Repair Reference']))['Repair Reference']; await ems.listRows(ref); await sleep(1500);
  const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${S.repair}`).first(); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(1500);
  const body = await p.locator('body').innerText(); c.eq('rows ticked', body.match(/Selected (\d+) items?/)?.[1], 1);
  const bar = p.locator('[class*=batch]:visible, [class*=Batch]:visible').first(); const t = (await bar.innerText().catch(() => '')).replace(/\s+/g, ' '); c.saw('bar: ' + t.slice(0, 200)); await ems.shot('svc08-ticked');
  c.ok('no Delete above the ticked row', t.length > 0 && !/\bDelete\b/.test(t), t.slice(0, 200));
}, {limit: 200});
