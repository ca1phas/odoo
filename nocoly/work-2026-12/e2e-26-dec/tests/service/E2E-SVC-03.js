// ═══ part 1
const B = T.from('E2E-SVC-01'), N = B.names, num = v => Number(String(v ?? '').replace(/[^\d.-]/g, '') || 0);
const errs = p => [...(p.errors || []), ...(p.messages || []).filter(m => /not possible|error|fail|cannot/i.test(m))].join(' · ');
const press = async (c, ws, id, name, opts) => { await ems.open(ws, id); const p = await ems.press(name, opts); c.eq(`${name}: errors`, errs(p), ''); return p; };
const stock = async keys => { const o = {}; for (const k of keys) { const r = await api.get('Stock', B[k + 'Q'], ['On Hand', 'Reserved']); o[k] = {h: num(r['On Hand']), r: num(r['Reserved'])}; } return o; };
const I = 'Invoices', RO = 'Repair Orders', TR = 'Transfers', O = 'Orders';
const offered = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const fresh = async (ws, view) => {
  for (let i = 0; ; i++) { try { await ems.startNew(ws, view); break; } catch (e) { if (i >= 2 || !/no New button|Timeout/i.test(String(e.message))) throw e; await ems.idle(1500, 8000); } }
  await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000);
};
const status = async (ws, id) => (await api.get(ws, id, ['Status']))['Status'];
// Some buttons (Confirm of invoices and of orders, Cancel) ignore a press that follows another press by the same person within 5 seconds, also on another document.
// The testers share one user, so this can happen here: it is proved with the noted presses (Number Tickets) and only then the button is pressed again. Any other silence is a fault.
const act = async (c, ws, id, name, kind, want) => {
  const t0 = Date.now(), there = async secs => { for (const t = Date.now(); Date.now() - t < secs * 1000; await sleep(2000)) if (want.includes(await status(ws, id))) return true; return false; };
  await press(c, ws, id, name); if (await there(45)) return;
  const at = (await api.find('6b2b7770bb0a1fd6d9c3d82a', kind, ['Prefix', 'Pressed At'])).filter(x => x['Prefix'] === kind).map(x => Number(x['Pressed At'])).filter(x => x > t0 - 8000 && x < t0 + 60000).sort((a, b) => a - b), gap = at.map((x, i) => i ? x - at[i - 1] : 9e9).sort((a, b) => a - b)[0];
  c.ok(`${name} did something`, gap <= 5000, `still ${await status(ws, id)} after 45 s`); if (gap <= 5000) { c.saw(`${name} was ignored: the same user had pressed it on another document ${gap / 1000} s before; pressed again`); await press(c, ws, id, name); await there(60); }
};
// a repair taken through its buttons, each only when the repair is not there yet
const rank = ['New', 'Confirmed', 'Under Repair', 'Repaired'];
const go = async (c, id, name, to, secs = 90) => { if (rank.indexOf(await status(RO, id)) >= rank.indexOf(to)) return; await press(c, RO, id, name); await c.until(RO, id, {'Status': to}, secs); };
// Create Invoice on an order; the draft, checked, then confirmed
const invoiceOf = async (c, order, want, lines) => {
  if (!S.inv) { const p = await press(c, O, order, 'Create Invoice'); c.saw('window: ' + (p.window || 'none').slice(0, 200));
    let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90e3 && !r.length; await sleep(2000)) r = await api.related(O, order, 'Invoices', ['Number', 'Status']); c.eq('invoices of the order', r.length, 1); S.inv = r[0] && r[0]._rowid; }
  await c.until(I, T.need('inv'), {'Type': 'Customer Invoice', ...want}, 90); await c.lines(I, S.inv, 'Lines', lines, {exact: true, secs: 40});
  if (await status(I, S.inv) === 'Draft') await act(c, I, S.inv, 'Confirm', 'press/confirm', ['Posted']);
  await c.until(I, S.inv, {'Status': 'Posted', 'Number': /^INV\/\d{4}\/\d+/, 'Total': want['Total']}, 90); await c.until(O, order, {'Invoice Status': 'Fully Invoiced'}, 90);
};
await T.step(1, async c => {
  if (!S.repair) {
    await fresh(RO, RO); await ems.fill({'Customer': N.customer, 'Product to Repair': N.machine, 'Repair Description': T.name('no steam')});
    await ems.addRow('Parts', {'Type': 'Add', 'Product': N.valve, 'Demand': 1}); await ems.addRow('Parts', {'Type': 'Add', 'Product': N.gasket, 'Demand': 1}); await ems.addRow('Services', {'Service': N.labour, 'Quantity': 1});
    const r = await ems.submit(); c.saved('repair', r); S.repair = r.rowId;
  }
  await c.rec(RO, T.need('repair'), {'Status': 'New', 'Repair Reference': /^WH\/RO\/\d{5}$/, 'Customer': N.customer}); S.ref = (await api.get(RO, S.repair, ['Repair Reference']))['Repair Reference'];
  await c.lines(RO, S.repair, 'Parts', [{'Type': 'Add', 'Product': N.valve, 'Demand': 1}, {'Type': 'Add', 'Product': N.gasket, 'Demand': 1}], {exact: true, secs: 30}); await c.lines(RO, S.repair, 'Services', [{'Service': N.labour, 'Quantity': 1}], {exact: true, secs: 30});
  await ems.open(RO, S.repair); const b = await offered(); for (const x of ['Confirm Repair', 'Cancel Repair', 'Create Quotation']) c.ok(`${x} offered`, b.includes(x), b.join(', ')); for (const x of ['Start Repair', 'End Repair', 'Create Invoice']) c.ok(`${x} not offered`, !b.includes(x), b.join(', '));
}, {limit: 200});
await T.step(2, async c => {
  if (!S.order) {
    await press(c, RO, T.need('repair'), 'Create Quotation');
    let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90e3 && !r.length; await sleep(2000)) r = await api.find(O, '', ['Number'], {where: {'Source Document': S.ref}}); c.eq('quotations of this repair', r.length, 1); S.order = r[0] && r[0]._rowid;
  }
  await c.until(O, T.need('order'), {'Status': 'Quotation', 'Customer': N.customer, 'Source Document': S.ref, 'Payment Terms': '30 Days', 'Untaxed Amount': 140, 'Tax': 12.4, 'Total': 152.4}, 90);
  S.number = (await api.get(O, S.order, ['Number']))['Number']; await c.until(RO, S.repair, {'Sales Order': S.number}, 60);
  await c.lines(O, S.order, 'Order Lines', [{'Product': N.valve, 'Quantity': 1, 'Unit Price': 45, 'Taxes': '10% G'}, {'Product': N.gasket, 'Quantity': 1, 'Unit Price': 15, 'Taxes': '10% G'}, {'Product': N.labour, 'Quantity': 1, 'Unit Price': 80, 'Taxes': '8% S'}], {exact: true, secs: 40});
  await ems.open(RO, S.repair); await c.form({'Sales Order': S.number});
}, {limit: 240});
await T.step(3, async c => {
  await ems.open(RO, T.need('repair')); c.eq('Customer is read-only', (await ems.state('Customer')).readonly, true);
  const b = await offered(); for (const x of ['Create Quotation', 'Create Invoice']) c.ok(`${x} not offered`, !b.includes(x), b.join(', '));
}, {limit: 90});
await T.step(4, async c => {
  if (await status(O, T.need('order')) === 'Quotation') await act(c, O, S.order, 'Confirm', 'press/order confirm', ['Sales Order']);
  await c.until(O, S.order, {'Status': 'Sales Order'}, 90); await sleep(25000);                                   // time for a delivery to come, if one wrongly did
  c.eq('deliveries of the order', (await api.related(O, S.order, 'Deliveries', ['Reference'])).length, 0);
  await c.lines(O, S.order, 'Repairs', [{'Repair Reference': S.ref}], {exact: true, secs: 30});
}, {limit: 200});

// ═══ part 2
const B = T.from('E2E-SVC-01'), N = B.names, num = v => Number(String(v ?? '').replace(/[^\d.-]/g, '') || 0);
const errs = p => [...(p.errors || []), ...(p.messages || []).filter(m => /not possible|error|fail|cannot/i.test(m))].join(' · ');
const press = async (c, ws, id, name, opts) => { await ems.open(ws, id); const p = await ems.press(name, opts); c.eq(`${name}: errors`, errs(p), ''); return p; };
const stock = async keys => { const o = {}; for (const k of keys) { const r = await api.get('Stock', B[k + 'Q'], ['On Hand', 'Reserved']); o[k] = {h: num(r['On Hand']), r: num(r['Reserved'])}; } return o; };
const I = 'Invoices', RO = 'Repair Orders', TR = 'Transfers', O = 'Orders';
const offered = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const fresh = async (ws, view) => {
  for (let i = 0; ; i++) { try { await ems.startNew(ws, view); break; } catch (e) { if (i >= 2 || !/no New button|Timeout/i.test(String(e.message))) throw e; await ems.idle(1500, 8000); } }
  await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000);
};
const status = async (ws, id) => (await api.get(ws, id, ['Status']))['Status'];
// Some buttons (Confirm of invoices and of orders, Cancel) ignore a press that follows another press by the same person within 5 seconds, also on another document.
// The testers share one user, so this can happen here: it is proved with the noted presses (Number Tickets) and only then the button is pressed again. Any other silence is a fault.
const act = async (c, ws, id, name, kind, want) => {
  const t0 = Date.now(), there = async secs => { for (const t = Date.now(); Date.now() - t < secs * 1000; await sleep(2000)) if (want.includes(await status(ws, id))) return true; return false; };
  await press(c, ws, id, name); if (await there(45)) return;
  const at = (await api.find('6b2b7770bb0a1fd6d9c3d82a', kind, ['Prefix', 'Pressed At'])).filter(x => x['Prefix'] === kind).map(x => Number(x['Pressed At'])).filter(x => x > t0 - 8000 && x < t0 + 60000).sort((a, b) => a - b), gap = at.map((x, i) => i ? x - at[i - 1] : 9e9).sort((a, b) => a - b)[0];
  c.ok(`${name} did something`, gap <= 5000, `still ${await status(ws, id)} after 45 s`); if (gap <= 5000) { c.saw(`${name} was ignored: the same user had pressed it on another document ${gap / 1000} s before; pressed again`); await press(c, ws, id, name); await there(60); }
};
// a repair taken through its buttons, each only when the repair is not there yet
const rank = ['New', 'Confirmed', 'Under Repair', 'Repaired'];
const go = async (c, id, name, to, secs = 90) => { if (rank.indexOf(await status(RO, id)) >= rank.indexOf(to)) return; await press(c, RO, id, name); await c.until(RO, id, {'Status': to}, secs); };
// Create Invoice on an order; the draft, checked, then confirmed
const invoiceOf = async (c, order, want, lines) => {
  if (!S.inv) { const p = await press(c, O, order, 'Create Invoice'); c.saw('window: ' + (p.window || 'none').slice(0, 200));
    let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90e3 && !r.length; await sleep(2000)) r = await api.related(O, order, 'Invoices', ['Number', 'Status']); c.eq('invoices of the order', r.length, 1); S.inv = r[0] && r[0]._rowid; }
  await c.until(I, T.need('inv'), {'Type': 'Customer Invoice', ...want}, 90); await c.lines(I, S.inv, 'Lines', lines, {exact: true, secs: 40});
  if (await status(I, S.inv) === 'Draft') await act(c, I, S.inv, 'Confirm', 'press/confirm', ['Posted']);
  await c.until(I, S.inv, {'Status': 'Posted', 'Number': /^INV\/\d{4}\/\d+/, 'Total': want['Total']}, 90); await c.until(O, order, {'Invoice Status': 'Fully Invoiced'}, 90);
};
await T.step(5, async c => {
  T.need('repair'); if (!S.before) S.before = await stock(['valve', 'gasket']);
  await go(c, S.repair, 'Confirm Repair', 'Confirmed'); if (await status(RO, S.repair) === 'Confirmed') await c.until(RO, S.repair, {'Parts Availability': 'Available'}, 60);
  await go(c, S.repair, 'Start Repair', 'Under Repair'); await go(c, S.repair, 'End Repair', 'Repaired', 120);
  await c.until('Stock', B.valveQ, {'On Hand': S.before.valve.h - 1, 'Reserved': S.before.valve.r}, 60); await c.until('Stock', B.gasketQ, {'On Hand': S.before.gasket.h - 1, 'Reserved': S.before.gasket.r}, 60);
  c.eq('deliveries of the order', (await api.related(O, S.order, 'Deliveries', ['Reference'])).length, 0);
}, {limit: 420});
await T.step(6, async c => {
  await c.until(O, T.need('order'), {'Delivery Status': 'Fully Delivered', 'Invoice Status': 'To Invoice'}, 90);
  await c.lines(O, S.order, 'Order Lines', [{'Product': N.valve, 'Quantity Delivered': 1}, {'Product': N.gasket, 'Quantity Delivered': 1}, {'Product': N.labour, 'Quantity Delivered': 1}], {exact: true, secs: 60});
  await ems.open(O, S.order); await c.form({'Delivery Status': 'Fully Delivered', 'Invoice Status': 'To Invoice'});
}, {limit: 240});
await T.step(7, async c => {
  await invoiceOf(c, T.need('order'), {'Customer / Vendor': N.customer, 'Untaxed Amount': 140, 'Tax': 12.4, 'Total': 152.4}, [{'Product': N.valve, 'Quantity': 1, 'Unit Price': 45}, {'Product': N.gasket, 'Quantity': 1, 'Unit Price': 15}, {'Product': N.labour, 'Quantity': 1, 'Unit Price': 80}]);
  await c.lines(O, S.order, 'Order Lines', [{'Product': N.valve, 'Quantity Invoiced': 1}, {'Product': N.gasket, 'Quantity Invoiced': 1}, {'Product': N.labour, 'Quantity Invoiced': 1}], {exact: true, secs: 40});
}, {limit: 300});

// ═══ part 3
const B = T.from('E2E-SVC-01'), N = B.names, num = v => Number(String(v ?? '').replace(/[^\d.-]/g, '') || 0);
const errs = p => [...(p.errors || []), ...(p.messages || []).filter(m => /not possible|error|fail|cannot/i.test(m))].join(' · ');
const press = async (c, ws, id, name, opts) => { await ems.open(ws, id); const p = await ems.press(name, opts); c.eq(`${name}: errors`, errs(p), ''); return p; };
const stock = async keys => { const o = {}; for (const k of keys) { const r = await api.get('Stock', B[k + 'Q'], ['On Hand', 'Reserved']); o[k] = {h: num(r['On Hand']), r: num(r['Reserved'])}; } return o; };
const I = 'Invoices', RO = 'Repair Orders', TR = 'Transfers', O = 'Orders';
const offered = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const fresh = async (ws, view) => {
  for (let i = 0; ; i++) { try { await ems.startNew(ws, view); break; } catch (e) { if (i >= 2 || !/no New button|Timeout/i.test(String(e.message))) throw e; await ems.idle(1500, 8000); } }
  await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000);
};
const status = async (ws, id) => (await api.get(ws, id, ['Status']))['Status'];
// a repair taken through its buttons, each only when the repair is not there yet
const rank = ['New', 'Confirmed', 'Under Repair', 'Repaired'];
const go = async (c, id, name, to, secs = 90) => { if (rank.indexOf(await status(RO, id)) >= rank.indexOf(to)) return; await press(c, RO, id, name); await c.until(RO, id, {'Status': to}, secs); };
// Create Invoice on an order; the draft, checked, then confirmed
const invoiceOf = async (c, order, want, lines) => {
  if (!S.inv) { const p = await press(c, O, order, 'Create Invoice'); c.saw('window: ' + (p.window || 'none').slice(0, 200));
    let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90e3 && !r.length; await sleep(2000)) r = await api.related(O, order, 'Invoices', ['Number', 'Status']); c.eq('invoices of the order', r.length, 1); S.inv = r[0] && r[0]._rowid; }
  await c.until(I, T.need('inv'), {'Type': 'Customer Invoice', ...want}, 90); await c.lines(I, S.inv, 'Lines', lines, {exact: true, secs: 40});
  if (await status(I, S.inv) === 'Draft') await press(c, I, S.inv, 'Confirm');
  await c.until(I, S.inv, {'Status': 'Posted', 'Number': /^INV\/\d{4}\/\d+/, 'Total': want['Total']}, 90); await c.until(O, order, {'Invoice Status': 'Fully Invoiced'}, 90);
};
await T.step(8, async c => {
  T.need('repair'); await ems.list(RO, RO); await ems.idle(1500, 9000); const p = ems.page, wrap = p.locator('.quickFilterWrap').first(); await wrap.waitFor({timeout: 25000});
  const box = name => wrap.locator('.conditionItem').filter({has: p.locator(`.label[title="${name}"]`)}).first();
  if (!(await box('Customer').isVisible().catch(() => false))) { await wrap.getByText(/^\s*Expand\s*$/).last().click(); await box('Customer').waitFor({timeout: 8000}); }
  const all = await api.find(RO, '', ['Status'], {where: {'Customer': B.customer}}), done = all.filter(x => x['Status'] === 'Repaired').length;
  const shown = async n => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 25e3; await sleep(1000)) { r = await ems.listRows(); if (r.length === n && r.every(x => String(x['Customer']).includes(N.customer))) break; } return r; };
  await ems.pickRelation(box('Customer').locator('.content'), {controlName: 'Customer (filter)'}, N.customer);
  let r = await shown(Math.min(all.length, 50)); c.eq('rows with the customer filter', r.length, Math.min(all.length, 50)); c.ok('every row is of this customer', r.length > 0 && r.every(x => x['Customer'] === N.customer), [...new Set(r.map(x => x['Customer']))].join(' | ')); c.ok('this repair is in the list', r.some(x => x['Repair Reference'] === S.ref), S.ref);
  await box('Status').locator('button[title="Repaired"]').click(); await ems.idle(1200, 8000);
  r = await shown(Math.min(done, 50)); c.eq('rows with both filters', r.length, Math.min(done, 50)); c.ok('every row is of this customer and Repaired', r.length > 0 && r.every(x => x['Customer'] === N.customer && x['Status'] === 'Repaired'), [...new Set(r.map(x => `${x['Customer']}: ${x['Status']}`))].join(' | ')); c.ok('this repair is still in the list', r.some(x => x['Repair Reference'] === S.ref), S.ref);
  await ems.shot('svc03-filters'); await ems.list('Repair Tags', 'All');                                                              // leave no filter behind
}, {limit: 150});
