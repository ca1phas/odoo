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
// the n-th line of a table on the open form that names a product
const lineOf = async (table, name) => { let rs = []; for (const t0 = Date.now(); Date.now() - t0 < 20e3; await sleep(700)) { rs = await ems.rows(table).catch(() => []); if (rs.length) break; } const i = rs.findIndex(r => Object.values(r).some(v => String(v).includes(name))); if (i < 0) throw new Error(`${table} shows no line of ${name}: ${JSON.stringify(rs).slice(0, 200)}`); return i + 1; };
// change one line of the repair and save
const change = async (c, table, name, values) => { await ems.open(RO, S.repair); await ems.idle(600, 6000); await ems.editRow(table, await lineOf(table, name), values); const s = await ems.save(); c.saved(`${name.split(' ').slice(-2).join(' ')}: ${JSON.stringify(values)}`, s); return s; };
const orderLines = async (c, want, secs = 90) => c.lines(O, S.order, 'Order Lines', want, {exact: true, secs});
const move = async key => (await api.related(TR, S.rep, 'Operations', ['Product', 'Demand', 'Quantity', 'Status'])).find(m => m['Product'] === N[key]) || {};
await T.step(1, async c => {
  if (!S.before) S.before = await stock(['pump', 'gasket', 'valve']);
  if (!S.repair) {
    await fresh(RO, RO); await ems.fill({'Customer': N.customer, 'Product to Repair': N.machine, 'Repair Description': T.name('pressure too low')});
    await ems.addRow('Parts', {'Type': 'Add', 'Product': N.pump, 'Demand': 1}); await ems.addRow('Parts', {'Type': 'Add', 'Product': N.gasket, 'Demand': 2}); await ems.addRow('Services', {'Service': N.labour, 'Quantity': 1});
    const r = await ems.submit(); c.saved('repair', r); S.repair = r.rowId;
  }
  S.ref = (await api.get(RO, T.need('repair'), ['Repair Reference']))['Repair Reference'];
  if (!S.order) {
    await press(c, RO, S.repair, 'Create Quotation'); let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90e3 && !r.length; await sleep(2000)) r = await api.find(O, '', ['Number'], {where: {'Source Document': S.ref}}); c.eq('quotations of this repair', r.length, 1); S.order = r[0] && r[0]._rowid;
  }
  await c.until(O, T.need('order'), {'Untaxed Amount': 230, 'Tax': 21.4, 'Total': 251.4}, 90); if (await status(O, S.order) === 'Quotation') await act(c, O, S.order, 'Confirm', 'press/order confirm', ['Sales Order']); await c.until(O, S.order, {'Status': 'Sales Order'}, 90);
  await go(c, S.repair, 'Confirm Repair', 'Confirmed'); await c.until(RO, S.repair, {'Parts Availability': 'Available', 'Parts Transfer': /^WH\/REP\//}, 90); await go(c, S.repair, 'Start Repair', 'Under Repair');
  const tr = await api.find(TR, '', ['Reference'], {where: {'Source Document': S.ref}}); c.eq('transfers of the repair', tr.length, 1); S.rep = tr[0] && tr[0]._rowid;
  await c.lines(TR, T.need('rep'), 'Operations', [{'Product': N.pump, 'Demand': 1, 'Quantity': 1, 'Status': 'Ready'}, {'Product': N.gasket, 'Demand': 2, 'Quantity': 2, 'Status': 'Ready'}], {exact: true, secs: 60});
  S.pumpMove = ((await api.related(TR, S.rep, 'Operations', ['Product'])).find(m => m['Product'] === N.pump) || {})._rowid;
}, {limit: 420});
await T.step(2, async c => {
  await change(c, 'Parts', T.need('repair') && N.gasket, {'Demand': 4});
  await c.lines(TR, T.need('rep'), 'Operations', [{'Product': N.pump, 'Demand': 1}, {'Product': N.gasket, 'Demand': 4, 'Quantity': 4, 'Status': 'Ready'}], {exact: true, secs: 90});
  await orderLines(c, [{'Product': N.pump, 'Quantity': 1}, {'Product': N.gasket, 'Quantity': 4, 'Unit Price': 15, 'Subtotal': 60}, {'Product': N.labour, 'Quantity': 1}]);
}, {limit: 280});
await T.step(3, async c => {
  if (!(await api.related(RO, T.need('repair'), 'Parts', ['Product'])).some(x => x['Product'] === N.valve)) { await ems.open(RO, S.repair); await ems.idle(600, 6000); await ems.addRow('Parts', {'Type': 'Add', 'Product': N.valve, 'Demand': 1}); const s = await ems.save(); c.saved('valve added', s); }
  await c.lines(TR, T.need('rep'), 'Operations', [{'Product': N.pump, 'Demand': 1}, {'Product': N.gasket, 'Demand': 4}, {'Product': N.valve, 'Demand': 1, 'Quantity': 1, 'Status': 'Ready'}], {exact: true, secs: 90});
  c.eq('transfers of the repair', (await api.find(TR, '', ['Reference'], {where: {'Source Document': S.ref}})).length, 1);
  await orderLines(c, [{'Product': N.pump, 'Quantity': 1}, {'Product': N.gasket, 'Quantity': 4}, {'Product': N.labour, 'Quantity': 1}, {'Product': N.valve, 'Quantity': 1, 'Unit Price': 45, 'Taxes': '10% G'}]);
}, {limit: 280});
await T.step(4, async c => {
  if ((await api.related(RO, T.need('repair'), 'Parts', ['Product'])).some(x => x['Product'] === N.pump)) { await ems.open(RO, S.repair); await ems.idle(600, 6000); await ems.deleteRow('Parts', await lineOf('Parts', N.pump)); const s = await ems.save(); c.saved('pump deleted', s); }
  await c.until('Stock Moves', T.need('pumpMove'), {'Product': N.pump, 'Status': 'Cancelled', 'Quantity': 0}, 90);                    // the app takes the cancelled move off the transfer
  await c.lines(TR, T.need('rep'), 'Operations', [{'Product': N.gasket, 'Demand': 4, 'Status': 'Ready'}, {'Product': N.valve, 'Demand': 1, 'Status': 'Ready'}], {exact: true, secs: 90});
  await c.until('Stock', B.pumpQ, {'On Hand': S.before.pump.h, 'Reserved': S.before.pump.r}, 60);
  await orderLines(c, [{'Product': N.pump, 'Quantity': 0}, {'Product': N.gasket, 'Quantity': 4}, {'Product': N.labour, 'Quantity': 1}, {'Product': N.valve, 'Quantity': 1}]);
}, {limit: 280});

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
// the n-th line of a table on the open form that names a product
const lineOf = async (table, name) => { let rs = []; for (const t0 = Date.now(); Date.now() - t0 < 20e3; await sleep(700)) { rs = await ems.rows(table).catch(() => []); if (rs.length) break; } const i = rs.findIndex(r => Object.values(r).some(v => String(v).includes(name))); if (i < 0) throw new Error(`${table} shows no line of ${name}: ${JSON.stringify(rs).slice(0, 200)}`); return i + 1; };
// change one line of the repair and save
const change = async (c, table, name, values) => { await ems.open(RO, S.repair); await ems.idle(600, 6000); await ems.editRow(table, await lineOf(table, name), values); const s = await ems.save(); c.saved(`${name.split(' ').slice(-2).join(' ')}: ${JSON.stringify(values)}`, s); return s; };
const orderLines = async (c, want, secs = 90) => c.lines(O, S.order, 'Order Lines', want, {exact: true, secs});
const move = async key => (await api.related(TR, S.rep, 'Operations', ['Product', 'Demand', 'Quantity', 'Status'])).find(m => m['Product'] === N[key]) || {};
await T.step(5, async c => {
  await change(c, 'Services', T.need('repair') && N.labour, {'Quantity': 2});
  await orderLines(c, [{'Product': N.pump, 'Quantity': 0}, {'Product': N.gasket, 'Quantity': 4}, {'Product': N.labour, 'Quantity': 2, 'Unit Price': 80, 'Subtotal': 160}, {'Product': N.valve, 'Quantity': 1}]);
  await ems.open(RO, S.repair); await ems.idle(600, 6000); await ems.addRow('Services', {'Service': N.labour, 'Quantity': 0.5}); let s = await ems.save(); c.saved('second labour line', s);
  await orderLines(c, [{'Product': N.pump, 'Quantity': 0}, {'Product': N.gasket, 'Quantity': 4}, {'Product': N.labour, 'Quantity': 2}, {'Product': N.labour, 'Quantity': 0.5}, {'Product': N.valve, 'Quantity': 1}]);
  await ems.open(RO, S.repair); await ems.idle(600, 6000); for (const t0 = Date.now(); Date.now() - t0 < 15e3 && (await ems.rows('Services').catch(() => [])).length < 2;) await sleep(700);
  const rs = await ems.rows('Services'), n = rs.findIndex(r => Object.values(r).some(v => /^0\.50?$/.test(String(v).trim()))); c.ok('the second labour line is on the form', n >= 0, JSON.stringify(rs).slice(0, 200)); await ems.deleteRow('Services', n + 1); s = await ems.save(); c.saved('second labour line deleted', s);
  await orderLines(c, [{'Product': N.pump, 'Quantity': 0}, {'Product': N.gasket, 'Quantity': 4}, {'Product': N.labour, 'Quantity': 2}, {'Product': N.labour, 'Quantity': 0}, {'Product': N.valve, 'Quantity': 1}]);
  await c.until(O, S.order, {'Untaxed Amount': 265, 'Tax': 23.3, 'Total': 288.3}, 90);
}, {limit: 420});
await T.step(6, async c => {
  const w = {ws: 'Repair Parts'}; await ems.open(RO, T.need('repair')); await ems.idle(600, 6000); await ems.openRow('Parts', await lineOf('Parts', N.gasket)); await ems.fill({'Demand': -1}, w); await ems.page.keyboard.press('Tab'); await sleep(900);
  c.eq('words at the field', (await ems.state('Demand', w)).error, /You can not enter negative quantities/i); await ems.closeRow();               // the words stand in the line's window and on the red cell
  const s = await ems.save(); c.refused('a demand of -1', s, /correct/i); await ems.discard(); await ems.reload();
  await c.lines(RO, S.repair, 'Parts', [{'Product': N.gasket, 'Demand': 4}, {'Product': N.valve, 'Demand': 1}], {exact: true, secs: 15});
}, {limit: 150});
await T.step(7, async c => {
  await ems.open(RO, T.need('repair')); await ems.idle(600, 6000); await ems.openRow('Parts', await lineOf('Parts', N.gasket)); const w = {ws: 'Repair Parts'};
  c.eq('Product read-only', (await ems.state('Product', w)).readonly, true); c.eq('Unit read-only', (await ems.state('Unit', w)).readonly, true); c.eq('Demand read-only', (await ems.state('Demand', w)).readonly, false); await ems.closeRow(); await ems.discard();
}, {limit: 120});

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
// the n-th line of a table on the open form that names a product
const lineOf = async (table, name) => { let rs = []; for (const t0 = Date.now(); Date.now() - t0 < 20e3; await sleep(700)) { rs = await ems.rows(table).catch(() => []); if (rs.length) break; } const i = rs.findIndex(r => Object.values(r).some(v => String(v).includes(name))); if (i < 0) throw new Error(`${table} shows no line of ${name}: ${JSON.stringify(rs).slice(0, 200)}`); return i + 1; };
// change one line of the repair and save
const change = async (c, table, name, values) => { await ems.open(RO, S.repair); await ems.idle(600, 6000); await ems.editRow(table, await lineOf(table, name), values); const s = await ems.save(); c.saved(`${name.split(' ').slice(-2).join(' ')}: ${JSON.stringify(values)}`, s); return s; };
const orderLines = async (c, want, secs = 90) => c.lines(O, S.order, 'Order Lines', want, {exact: true, secs});
const move = async key => (await api.related(TR, S.rep, 'Operations', ['Product', 'Demand', 'Quantity', 'Status'])).find(m => m['Product'] === N[key]) || {};
await T.step(8, async c => {
  if (await status(RO, T.need('repair')) === 'Under Repair') {
    await change(c, 'Parts', N.gasket, {'Demand': 3}); const p = await ems.press('End Repair'); c.saw(`End Repair at once: ${[...(p.messages || []), ...(p.errors || [])].join(' · ') || 'no message seen'}`);
    const first = await api.wait(RO, S.repair, 'Status', 'Repaired', 60).then(() => true).catch(() => false);
    const m = await move('gasket'); c.saw(`after the first press: ${await status(RO, S.repair)}, gasket move ${m['Demand']} asked, ${m['Quantity']} taken, ${m['Status']}`);
    if (await status(RO, S.repair) === 'Under Repair') { c.saw('asked to wait; pressed again'); await press(c, RO, S.repair, 'End Repair'); }
  }
  await c.until(RO, S.repair, {'Status': 'Repaired'}, 120);
  await c.lines(TR, T.need('rep'), 'Operations', [{'Product': N.gasket, 'Demand': 3, 'Quantity': 3, 'Status': 'Done'}, {'Product': N.valve, 'Demand': 1, 'Quantity': 1, 'Status': 'Done'}], {exact: true, secs: 60});
}, {limit: 360});
await T.step(9, async c => {
  await c.until('Stock', B.gasketQ, {'On Hand': S.before.gasket.h - 3, 'Reserved': S.before.gasket.r}, 60); await c.until('Stock', B.valveQ, {'On Hand': S.before.valve.h - 1, 'Reserved': S.before.valve.r}, 60); await c.until('Stock', B.pumpQ, {'On Hand': S.before.pump.h, 'Reserved': S.before.pump.r}, 60);
  const tr = await api.find(TR, '', ['Reference', 'Status'], {where: {'Source Document': S.ref}}); c.eq('transfers of the repair', tr.map(x => x['Status']).join(', '), 'Done');
}, {limit: 200});
await T.step(10, async c => {
  await ems.open(RO, T.need('repair')); await ems.idle(800, 8000);
  for (const [table, ws, n, f] of [['Parts', 'Repair Parts', 2, 'Demand'], ['Services', 'Repair Services', 1, 'Quantity']]) {
    for (const t0 = Date.now(); Date.now() - t0 < 15e3 && (await ems.rows(table).catch(() => [])).length < n;) await sleep(700);
    const {loc} = await ems.item(table); c.eq(`${table}: Add a row offered`, await loc.locator('.addRowByLine').filter({visible: true}).count(), 0);
    await ems.openRow(table, 1); const it = await ems.item(f, {ws}); c.ok(`${table}: ${f} read-only`, (await it.loc.locator('.customFormItemControl[disabled], .controlDisabled').count()) > 0 || (await ems.state(f, {ws})).readonly, (await ems.state(f, {ws})).text); await ems.closeRow();
  }
}, {limit: 150});

// ═══ part 4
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
// the n-th line of a table on the open form that names a product
const lineOf = async (table, name) => { let rs = []; for (const t0 = Date.now(); Date.now() - t0 < 20e3; await sleep(700)) { rs = await ems.rows(table).catch(() => []); if (rs.length) break; } const i = rs.findIndex(r => Object.values(r).some(v => String(v).includes(name))); if (i < 0) throw new Error(`${table} shows no line of ${name}: ${JSON.stringify(rs).slice(0, 200)}`); return i + 1; };
// change one line of the repair and save
const change = async (c, table, name, values) => { await ems.open(RO, S.repair); await ems.idle(600, 6000); await ems.editRow(table, await lineOf(table, name), values); const s = await ems.save(); c.saved(`${name.split(' ').slice(-2).join(' ')}: ${JSON.stringify(values)}`, s); return s; };
const orderLines = async (c, want, secs = 90) => c.lines(O, S.order, 'Order Lines', want, {exact: true, secs});
const move = async key => (await api.related(TR, S.rep, 'Operations', ['Product', 'Demand', 'Quantity', 'Status'])).find(m => m['Product'] === N[key]) || {};
await T.step(11, async c => {
  await invoiceOf(c, T.need('order'), {'Customer / Vendor': N.customer, 'Untaxed Amount': 250, 'Tax': 21.8, 'Total': 271.8}, [{'Product': N.gasket, 'Quantity': 3, 'Unit Price': 15}, {'Product': N.valve, 'Quantity': 1, 'Unit Price': 45}, {'Product': N.labour, 'Quantity': 2, 'Unit Price': 80}]);
}, {limit: 300});
