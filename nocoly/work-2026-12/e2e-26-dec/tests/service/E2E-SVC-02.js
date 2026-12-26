// ═══ part 1
const B = T.from('E2E-SVC-01'), N = B.names;
const fresh = async (ws, view) => {
  for (let i = 0; ; i++) { try { await ems.startNew(ws, view); break; } catch (e) { if (i >= 2 || !/no New button|Timeout/i.test(String(e.message))) throw e; await ems.idle(1500, 8000); } }
  await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000);
};
const errs = p => [...(p.errors || []), ...(p.messages || []).filter(m => /not possible|error|fail|cannot/i.test(m))].join(' · ');
await T.step(1, async c => {
  if (!S.receipt) {
    await fresh('Transfers', 'Receipts');
    await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Contact': N.customer, 'Source Document': T.name('machine to repair'), 'Assign Owner': N.customer});
    const a = await ems.addRow('Operations', {'Product': N.machine, 'Demand': 1}); c.saw(`line: ${a.ok} ${a.errors || ''}`);
    const r = await ems.submit(); c.saved('receipt', r); S.receipt = r.rowId;
  }
  await c.rec('Transfers', T.need('receipt'), {'Contact': N.customer, 'Assign Owner': N.customer, 'Operation Type': 'Shah Alam: Receipts'});
  if ((await api.get('Transfers', S.receipt, ['Status']))['Status'] === 'Draft') { await ems.open('Transfers', S.receipt); const p = await ems.press('Mark as To Do'); c.eq('Mark as To Do: errors', errs(p), ''); }
  await c.until('Transfers', S.receipt, {'Status': /Ready|Done/}, 90);
  if ((await api.get('Transfers', S.receipt, ['Status']))['Status'] !== 'Done') { await ems.open('Transfers', S.receipt); const p = await ems.press('Validate'); c.eq('Validate: errors', errs(p), ''); }
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 90);
  let q = []; for (const t0 = Date.now(); Date.now() - t0 < 60e3; await sleep(2500)) { q = (await api.find('Stock', '', ['Owner', 'Location', 'On Hand', 'Value'], {where: {'Product': B.machineV, 'Owner': B.customer}})).filter(x => x['Location'] === 'WH/Stock'); if (q.length && Number(q[0]['On Hand']) === 1) break; }
  c.eq('stock lines of the machine with Owner Kopi Corner in WH/Stock', q.length, 1); c.eq('its number', (q[0] || {})['On Hand'], 1); S.ownerLine = q[0] && q[0]._rowid;
  await c.rec('Stock', B.machineQ, {'On Hand': 20, 'Owner': ''});
}, {limit: 300});

await T.step(2, async c => {
  await ems.list('Repair Orders', 'All'); const RO = ems.cur;
  if (!S.repair) {
    await ems.open('Transfers', T.need('receipt')); await ems.press('Create Repair', {confirm: false}); await ems.idle(800, 8000);
    const keep = ems.cur; ems.cur = RO;
    try {
      const box = async f => ((await (await ems.item(f)).loc.innerText()) || '').replace(/\s+/g, ' ').trim();
      c.has('Customer comes along', await box('Customer'), N.customer); c.has('Transfer is this receipt', await box('Transfer'), 'WH/IN/'); c.has('Operation Type', await box('Operation Type'), 'Shah Alam: Repairs'); c.has('Location', await box('Location'), 'WH/Stock');
      await ems.fill({'Product to Repair': N.machine, 'Repair Description': T.name('leaks at the group head'), 'Tags': N.tag});
      await ems.addRow('Parts', {'Type': 'Add', 'Product': N.pump, 'Demand': 1}); await ems.addRow('Parts', {'Type': 'Add', 'Product': N.gasket, 'Demand': 2}); await ems.addRow('Services', {'Service': N.labour, 'Quantity': 1.5});
      await ems.shot('svc02-repair-form');
      const n = ems.net.length, w = ems.page.locator('.hap-modal:visible, .hap-drawer-content:visible').filter({has: ems.page.locator('.customFormItem')}).last();
      await w.locator('button').filter({hasText: /^\s*(Create Repair|Submit|Save)\s*$/}).last().click(); await sleep(1500); c.saw((await ems.msgs()).join(' · ')); await ems.idle(800, 8000);
    } finally { ems.cur = keep; }
    let made = []; for (const t0 = Date.now(); Date.now() - t0 < 60e3; await sleep(2000)) { made = await api.find('Repair Orders', '', ['Repair Reference', 'Transfer'], {where: {'Transfer': S.receipt}}); if (made.length) break; }
    c.eq('repairs made from this receipt', made.length, 1); S.repair = made[0] && made[0]._rowid;
  }
  await c.rec('Repair Orders', T.need('repair'), {'Repair Reference': /^WH\/RO\/\d{5}$/, 'Status': 'New', 'Customer': N.customer, 'Transfer': /^WH\/IN\//, 'Product to Repair': N.machine, 'Tags': N.tag, 'Parts Transfer': ''});
  S.ref = (await api.get('Repair Orders', S.repair, ['Repair Reference']))['Repair Reference'];
  await c.lines('Repair Orders', S.repair, 'Parts', [{'Type': 'Add', 'Product': N.pump, 'Demand': 1, 'Unit': 'Units'}, {'Type': 'Add', 'Product': N.gasket, 'Demand': 2, 'Unit': 'Units'}], {exact: true, secs: 30});
  await c.lines('Repair Orders', S.repair, 'Services', [{'Service': N.labour, 'Quantity': 1.5, 'Unit': 'Hours'}], {exact: true, secs: 30});
  await ems.open('Transfers', S.receipt); await ems.tab('Traceability'); let rows = []; for (const t0 = Date.now(); Date.now() - t0 < 25e3; await sleep(800)) { rows = await ems.rows('Repairs').catch(() => []); if (rows.length) break; } c.eq('repairs listed on the receipt', rows.length, 1); c.has('the repair on the receipt', JSON.stringify(rows[0] || {}), S.ref);
}, {limit: 280});

// ═══ part 2
const B = T.from('E2E-SVC-01'), N = B.names, num = v => Number(String(v ?? '').replace(/[^\d.-]/g, '') || 0);
const errs = p => [...(p.errors || []), ...(p.messages || []).filter(m => /not possible|error|fail|cannot/i.test(m))].join(' · ');
const press = async (c, ws, id, name, opts) => { await ems.open(ws, id); const p = await ems.press(name, opts); c.eq(`${name}: errors`, errs(p), ''); return p; };
const stock = async keys => { const o = {}; for (const k of keys) { const r = await api.get('Stock', B[k + 'Q'], ['On Hand', 'Reserved']); o[k] = {h: num(r['On Hand']), r: num(r['Reserved'])}; } return o; };
await T.step(3, async c => {
  const RO = 'Repair Orders'; if (!S.before) S.before = await stock(['pump', 'gasket']);
  if ((await api.get(RO, T.need('repair'), ['Status']))['Status'] === 'New') await press(c, RO, S.repair, 'Confirm Repair');
  await c.until(RO, S.repair, {'Status': 'Confirmed', 'Parts Transfer': /^WH\/REP\/\d+/, 'Parts Availability': 'Available'}, 90);
  const tr = await api.find('Transfers', '', ['Reference', 'Status'], {where: {'Source Document': S.ref}}); c.eq('transfers of this repair', tr.length, 1); S.rep = tr[0] && tr[0]._rowid;
  await c.until('Transfers', T.need('rep'), {'Status': 'Ready', 'Source Document': S.ref, 'Operation Type': 'Shah Alam: Repairs', 'Source Location': 'WH/Stock', 'Destination Location': /Production/}, 60);
  await c.lines('Transfers', S.rep, 'Operations', [{'Product': N.pump, 'Demand': 1, 'Status': 'Ready'}, {'Product': N.gasket, 'Demand': 2, 'Status': 'Ready'}], {exact: true, secs: 60});
  for (const m of await api.related('Transfers', S.rep, 'Operations', ['Product'])) await c.rec('Stock Moves', m._rowid, {'Source Location': 'WH/Stock', 'Destination Location': /Production/});
  await c.until('Stock', B.pumpQ, {'On Hand': S.before.pump.h, 'Reserved': S.before.pump.r + 1}, 60); await c.until('Stock', B.gasketQ, {'On Hand': S.before.gasket.h, 'Reserved': S.before.gasket.r + 2}, 60);
  await ems.open(RO, S.repair); await c.form({'Status': 'Confirmed', 'Parts Availability': 'Available'});
}, {limit: 300});
await T.step(4, async c => {
  const RO = 'Repair Orders'; if ((await api.get(RO, T.need('repair'), ['Status']))['Status'] === 'Confirmed') await press(c, RO, S.repair, 'Start Repair');
  await c.until(RO, S.repair, {'Status': 'Under Repair'}, 90);
  await ems.list(RO, 'By Status'); await ems.idle(1500, 9000);
  const col = ems.page.locator('.boardListWrap').filter({has: ems.page.getByText(S.ref, {exact: true})}).first(); await col.waitFor({timeout: 25000}).catch(() => {});
  const head = (await col.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 40), card = (await ems.page.locator('.boardDataRecordItemWrap').filter({has: ems.page.getByText(S.ref, {exact: true})}).first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  c.has('column of the card', head, 'Under Repair'); c.has('the card', card, S.ref); c.has('the card says that the parts are there', card, 'Available'); await ems.shot('svc02-board');
}, {limit: 200});
await T.step(5, async c => {
  const RO = 'Repair Orders'; if ((await api.get(RO, T.need('repair'), ['Status']))['Status'] === 'Under Repair') await press(c, RO, S.repair, 'End Repair');
  await c.until(RO, S.repair, {'Status': 'Repaired'}, 90); await c.until('Transfers', T.need('rep'), {'Status': 'Done'}, 60); S.ended = S.ended || Date.now();
  await c.until('Stock', B.pumpQ, {'On Hand': S.before.pump.h - 1, 'Reserved': S.before.pump.r}, 60); await c.until('Stock', B.gasketQ, {'On Hand': S.before.gasket.h - 2, 'Reserved': S.before.gasket.r}, 60);
  await c.rec('Stock', T.need('ownerLine'), {'On Hand': 1, 'Location': 'WH/Stock'});
  await ems.open(RO, S.repair); await c.form({'Status': 'Repaired'}); c.eq('Parts Availability shown', await ems.visible('Parts Availability'), false);
}, {limit: 240});

// ═══ part 3
const B = T.from('E2E-SVC-01'), N = B.names, num = v => Number(String(v ?? '').replace(/[^\d.-]/g, '') || 0);
const errs = p => [...(p.errors || []), ...(p.messages || []).filter(m => /not possible|error|fail|cannot/i.test(m))].join(' · ');
const press = async (c, ws, id, name, opts) => { await ems.open(ws, id); const p = await ems.press(name, opts); c.eq(`${name}: errors`, errs(p), ''); return p; };
const stock = async keys => { const o = {}; for (const k of keys) { const r = await api.get('Stock', B[k + 'Q'], ['On Hand', 'Reserved']); o[k] = {h: num(r['On Hand']), r: num(r['Reserved'])}; } return o; };
const I = 'Invoices', RO = 'Repair Orders';
await T.step(6, async c => {
  if (!S.inv) {
    const p = await press(c, RO, T.need('repair'), 'Create Invoice'); c.saw(`window: ${p.window || 'none'}; messages: ${(p.messages || []).join(' · ') || 'none seen (this browser does not show them)'}`);
    let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90e3; await sleep(2500)) { r = await api.related(RO, S.repair, 'Invoices', ['Number', 'Status']); if (r.length) break; }
    c.eq('invoices of this repair', r.length, 1); S.inv = r[0] && r[0]._rowid;
  }
  await c.until(I, T.need('inv'), {'Type': 'Customer Invoice', 'Status': 'Draft', 'Customer / Vendor': N.customer, 'Source Document': S.ref, 'Payment Terms': '30 Days', 'Untaxed Amount': 270, 'Tax': 24.6, 'Total': 294.6}, 90);
  await c.lines(I, S.inv, 'Lines', [{'Product': N.pump, 'Quantity': 1, 'Unit Price': 120, 'Taxes': '10% G', 'Subtotal': 120}, {'Product': N.gasket, 'Quantity': 2, 'Unit Price': 15, 'Taxes': '10% G', 'Subtotal': 30}, {'Product': N.labour, 'Quantity': 1.5, 'Unit Price': 80, 'Taxes': '8% S', 'Subtotal': 120}], {exact: true, secs: 40});
}, {limit: 240});
await T.step(7, async c => {
  if ((await api.get(I, T.need('inv'), ['Status']))['Status'] === 'Draft') { const p = await press(c, I, S.inv, 'Confirm'); c.saw(p.window ? 'window: ' + p.window.slice(0, 160) : 'no window'); }
  await c.until(I, S.inv, {'Status': 'Posted', 'Number': new RegExp(`^INV/${new Date().getFullYear()}/\\d+`), 'Total': 294.6, 'Amount Due': 294.6}, 90);
  const v = await api.get(I, S.inv, ['Invoice Date', 'Due Date', 'Number']); S.number = v['Number'];
  c.eq('days between Invoice Date and Due Date', Math.round((Date.parse(v['Due Date']) - Date.parse(v['Invoice Date'])) / 864e5), 30); c.eq('Invoice Date', v['Invoice Date'], T.day(0));
  let it = []; for (const t0 = Date.now(); Date.now() - t0 < 60e3; await sleep(2500)) { it = await api.related(I, S.inv, 'Items', ['Label', 'Account', 'Debit', 'Credit']); if (it.length && Math.abs(it.reduce((s, x) => s + num(x['Debit']), 0) - 294.6) < 0.005) break; }
  const sum = (k, f) => Math.round(it.filter(f).reduce((s, x) => s + num(x[k]), 0) * 100) / 100, isTax = x => /^\d+% [GS]$/.test(x['Label']), tax = it.filter(isTax);
  c.saw(it.map(x => `${x['Account']}: ${num(x['Debit'])} / ${num(x['Credit'])}`).join('; '));
  c.eq('debits', sum('Debit', () => true), 294.6); c.eq('credits', sum('Credit', () => true), 294.6); c.eq('receivable debit', sum('Debit', x => /receivable/i.test(x['Account'])), 294.6);
  c.eq('sales credit', sum('Credit', x => !isTax(x)), 270); c.eq('tax credits', tax.map(x => num(x['Credit'])).sort((a, b) => a - b).join(' and '), '9.6 and 15');
}, {limit: 240});
await T.step(8, async c => {
  if (num((await api.get(I, T.need('inv'), ['Amount Due']))['Amount Due']) > 0) {
    if (!(await ems.page.locator('.hap-modal:visible').filter({hasText: 'Payment Amount'}).count())) { await ems.open(I, S.inv); await ems.press('Pay', {confirm: false}); }
    c.eq('Payment Method offered', await ems.value('Payment Method'), 'Manual Payment (Bank)'); c.eq('Payment Amount offered', await ems.value('Payment Amount'), 294.6); c.eq('Payment Date offered', await ems.value('Payment Date'), T.day(0));
    const w = ems.page.locator('.hap-modal:visible').filter({hasText: 'Payment Amount'}).last(); await w.locator('button').filter({hasText: /^\s*OK\s*$/}).last().click(); await sleep(1200); c.eq('errors of the payment window', (await ems.formErrors()).join(' · '), '');
  }
  await c.until(I, S.inv, {'Amount Due': 0, 'Payment Status': 'Paid'}, 90);
  await c.lines(I, S.inv, 'Payments', [{'Amount': 294.6, 'Payment Method': /Manual Payment/, 'Date': T.day(0)}], {exact: true, secs: 40});
}, {limit: 200});

// ═══ part 4
const B = T.from('E2E-SVC-01'), N = B.names, num = v => Number(String(v ?? '').replace(/[^\d.-]/g, '') || 0);
const errs = p => [...(p.errors || []), ...(p.messages || []).filter(m => /not possible|error|fail|cannot/i.test(m))].join(' · ');
const press = async (c, ws, id, name, opts) => { await ems.open(ws, id); const p = await ems.press(name, opts); c.eq(`${name}: errors`, errs(p), ''); return p; };
const stock = async keys => { const o = {}; for (const k of keys) { const r = await api.get('Stock', B[k + 'Q'], ['On Hand', 'Reserved']); o[k] = {h: num(r['On Hand']), r: num(r['Reserved'])}; } return o; };
const I = 'Invoices', RO = 'Repair Orders', TR = 'Transfers';
await T.step(9, async c => {
  const own = num((await api.get('Stock', B.machineQ, ['On Hand']))['On Hand']);
  if (!S.ret) {
    await press(c, TR, T.need('receipt'), 'Create Return');
    let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90e3; await sleep(2500)) { r = await api.related(TR, S.receipt, 'Returns', ['Reference', 'Status']); if (r.length) break; }
    c.eq('returns of the receipt', r.length, 1); S.ret = r[0] && r[0]._rowid;
  }
  c.saw('the flow asked for a delivery with Assign Owner; that field stands on receipts only (rule of 25 Dec, and Odoo: stock_picking_views.xml, owner_id invisible unless incoming). As in Odoo the machine goes back with Create Return on its receipt');
  await c.lines(TR, T.need('ret'), 'Operations', [{'Product': N.machine}], {exact: true, secs: 60});
  const st = async () => (await api.get(TR, S.ret, ['Status']))['Status'];
  if (await st() === 'Draft') {
    await ems.open(TR, S.ret); const bs = (await ems.buttons()).map(x => x.name); c.saw('buttons: ' + bs.join(', '));
    if (num((await api.related(TR, S.ret, 'Operations', ['Demand']))[0]['Demand']) !== 1) await press(c, TR, S.ret, 'Return All');
    await c.lines(TR, S.ret, 'Operations', [{'Product': N.machine, 'Demand': 1}], {exact: true, secs: 60}); await press(c, TR, S.ret, 'Mark as To Do');
  }
  await c.until(TR, S.ret, {'Contact': N.customer, 'Status': /Ready|Done/}, 90);
  if (await st() !== 'Done') await press(c, TR, S.ret, 'Validate');
  await c.until(TR, S.ret, {'Status': 'Done'}, 90);
  await c.until('Stock', T.need('ownerLine'), {'On Hand': 0, 'Reserved': 0}, 60); await c.rec('Stock', B.machineQ, {'On Hand': own, 'Reserved': 0});
}, {limit: 400});
await T.step(10, async c => {
  await api.wait(RO, T.need('repair'), 'Closed', 'on', 420).catch(() => {}); await c.rec(RO, S.repair, {'Closed': 'on', 'Status': 'Repaired'});
  const text = (await api.get(RO, S.repair, ['Repair Description']))['Repair Description'];
  await ems.open(RO, S.repair); c.eq('Repair Description is read-only', (await ems.state('Repair Description')).readonly, true); c.eq('Customer is read-only', (await ems.state('Customer')).readonly, true);
  await ems.set('Repair Description', 'changed after the end').catch(e => c.saw('typing: ' + e.message.slice(0, 80))); const s = await ems.save(); c.eq('something was saved', s.ok, false); await ems.discard();
  await ems.reload(); c.eq('parts shown', (await ems.rows('Parts')).length, 2); const {loc} = await ems.item('Parts'); c.eq('Add a row under Parts', await loc.locator('.addRowByLine').filter({visible: true}).count(), 0);
  await ems.openRow('Parts', 1); c.eq('Demand of a part is read-only', (await ems.state('Demand', {ws: 'Repair Parts'})).readonly, true); await ems.closeRow();
  await c.form({'Transfer': /^WH\/IN\//, 'Status': 'Repaired'}); c.eq('invoices shown', (await ems.rows('Invoices')).length, 1);
  await c.rec(RO, S.repair, {'Repair Description': text}); await c.lines(RO, S.repair, 'Parts', [{'Product': N.pump, 'Demand': 1}, {'Product': N.gasket, 'Demand': 2}], {exact: true, secs: 20});
}, {limit: 520});
