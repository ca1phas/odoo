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
const go = async (c, id, name, to, secs = 240) => { if (rank.indexOf(await status(RO, id)) >= rank.indexOf(to)) return; await press(c, RO, id, name); await c.until(RO, id, {'Status': to}, secs); };
// Create Invoice on an order; the draft, checked, then confirmed
const invoiceOf = async (c, order, want, lines) => {
  if (!S.inv) { const p = await press(c, O, order, 'Create Invoice'); c.saw('window: ' + (p.window || 'none').slice(0, 200));
    let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90e3 && !r.length; await sleep(2000)) r = await api.related(O, order, 'Invoices', ['Number', 'Status']); c.eq('invoices of the order', r.length, 1); S.inv = r[0] && r[0]._rowid; }
  await c.until(I, T.need('inv'), {'Type': 'Customer Invoice', ...want}, 90); await c.lines(I, S.inv, 'Lines', lines, {exact: true, secs: 40});
  if (await status(I, S.inv) === 'Draft') await act(c, I, S.inv, 'Confirm', 'press/confirm', ['Posted']);
  await c.until(I, S.inv, {'Status': 'Posted', 'Number': /^INV\/\d{4}\/\d+/, 'Total': want['Total']}, 90); await c.until(O, order, {'Invoice Status': 'Fully Invoiced'}, 90);
};
const repairsOf = async order => api.related(O, order, 'Repairs', ['Repair Reference', 'Status']);
const orderOf = async key => { if (S[key]) return; await fresh(O, 'Quotations & Orders'); await ems.fill({'Customer': N.customer, 'Customer Reference': T.name(key)}); await ems.addRow('Order Lines', {'Product': S.serviceName, 'Quantity': 1}); return ems.submit(); };
await T.step(1, async c => {
  S.serviceName = T.name('On-site repair');
  if (!S.service) {
    await fresh('Products', 'Products'); await ems.fill({'Name': S.serviceName, 'Product Type': 'Service', 'Sales Price': 150, 'Unit': 'Units', 'Sales Taxes': '8% S', 'Invoicing Policy': 'Ordered quantities'});
    const {loc} = await ems.item('Create on Order'); await loc.scrollIntoViewIfNeeded().catch(() => {}); await loc.locator('.hap-select').first().click(); await sleep(900);
    const seen = (await ems.menuPop().locator('.hap-select-item-option').allInnerTexts()).map(x => x.trim()).filter(Boolean); await ems.closePop(); c.eq('choices of Create on Order', seen.join(', '), 'Nothing, Task, Project & Task, Project, Repair Order');
    await ems.fill({'Create on Order': 'Repair Order'}); const r = await ems.submit(); c.saved('service', r); S.service = r.rowId;
  }
  await c.rec('Products', T.need('service'), {'Name': S.serviceName, 'Product Type': 'Service', 'Sales Price': 150, 'Unit': 'Units', 'Sales Taxes': '8% S', 'Invoicing Policy': 'Ordered quantities', 'Create on Order': 'Repair Order'});
  await c.lines('Products', S.service, 'Variants', [{'Sales Price': 150}], {exact: true, secs: 60});
}, {limit: 180});
await T.step(2, async c => {
  const r = await orderOf('order'); if (r) { c.saved('quotation', r); S.order = r.rowId; }
  await c.until(O, T.need('order'), {'Untaxed Amount': 150, 'Tax': 12, 'Total': 162, 'Customer': N.customer}, 60);
  if (await status(O, S.order) === 'Quotation') await act(c, O, S.order, 'Confirm', 'press/order confirm', ['Sales Order']);
  await c.until(O, S.order, {'Status': 'Sales Order'}, 90); S.number = (await api.get(O, S.order, ['Number']))['Number'];
}, {limit: 200});
await T.step(3, async c => {
  let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90e3; await sleep(2500)) { r = await repairsOf(S.order); if (r.length) break; } await sleep(12000); r = await repairsOf(T.need('order'));
  c.eq('repairs of the order', r.length, 1); S.repair = r[0] && r[0]._rowid;
  await c.until(RO, T.need('repair'), {'Status': 'Confirmed', 'Customer': N.customer, 'Sales Order': S.number, 'Operation Type': 'Shah Alam: Repairs', 'Location': 'WH/Stock', 'Responsible': /Boon Hong Chai/, 'Product to Repair': ''}, 60);
  c.eq('deliveries of the order', (await api.related(O, S.order, 'Deliveries', ['Reference'])).length, 0);
}, {limit: 200});
await T.step(4, async c => {
  if (!S.before) S.before = await stock(['gasket']);
  if (!(await api.related(RO, T.need('repair'), 'Parts', ['Product'])).length) {
    await ems.open(RO, S.repair); await ems.fill({'Product to Repair': N.machine}); await ems.addRow('Parts', {'Type': 'Add', 'Product': N.gasket, 'Demand': 2}); const r = await ems.save(); c.saved('machine and part', r);
  }
  await c.until(RO, S.repair, {'Product to Repair': N.machine, 'Parts Transfer': /^WH\/REP\/\d+/, 'Parts Availability': 'Available'}, 240);
  const ref = (await api.get(RO, S.repair, ['Repair Reference', 'Parts Transfer'])); S.ref = ref['Repair Reference'];
  const tr = await api.find(TR, '', ['Reference', 'Status'], {where: {'Source Document': S.ref}}); c.eq('transfers of the repair', tr.length, 1); S.rep = tr[0] && tr[0]._rowid;
  await c.lines(TR, T.need('rep'), 'Operations', [{'Product': N.gasket, 'Demand': 2, 'Quantity': 2, 'Status': 'Ready'}], {exact: true, secs: 60});
  await c.until('Stock', B.gasketQ, {'Reserved': S.before.gasket.r + 2, 'On Hand': S.before.gasket.h}, 30);
  await c.until(O, S.order, {'Untaxed Amount': 180, 'Tax': 15, 'Total': 195}, 90);
  await c.lines(O, S.order, 'Order Lines', [{'Product': S.serviceName, 'Quantity': 1, 'Unit Price': 150}, {'Product': N.gasket, 'Quantity': 2, 'Unit Price': 15, 'Taxes': '10% G'}], {exact: true, secs: 40});
}, {limit: 600});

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
const go = async (c, id, name, to, secs = 240) => { if (rank.indexOf(await status(RO, id)) >= rank.indexOf(to)) return; await press(c, RO, id, name); await c.until(RO, id, {'Status': to}, secs); };
// Create Invoice on an order; the draft, checked, then confirmed
const invoiceOf = async (c, order, want, lines) => {
  if (!S.inv) { const p = await press(c, O, order, 'Create Invoice'); c.saw('window: ' + (p.window || 'none').slice(0, 200));
    let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90e3 && !r.length; await sleep(2000)) r = await api.related(O, order, 'Invoices', ['Number', 'Status']); c.eq('invoices of the order', r.length, 1); S.inv = r[0] && r[0]._rowid; }
  await c.until(I, T.need('inv'), {'Type': 'Customer Invoice', ...want}, 90); await c.lines(I, S.inv, 'Lines', lines, {exact: true, secs: 40});
  if (await status(I, S.inv) === 'Draft') await act(c, I, S.inv, 'Confirm', 'press/confirm', ['Posted']);
  await c.until(I, S.inv, {'Status': 'Posted', 'Number': /^INV\/\d{4}\/\d+/, 'Total': want['Total']}, 90); await c.until(O, order, {'Invoice Status': 'Fully Invoiced'}, 90);
};
const repairsOf = async order => api.related(O, order, 'Repairs', ['Repair Reference', 'Status']);
await T.step(5, async c => {
  await go(c, T.need('repair'), 'Start Repair', 'Under Repair'); await go(c, S.repair, 'End Repair', 'Repaired', 240);
  await c.until('Stock', B.gasketQ, {'On Hand': S.before.gasket.h - 2, 'Reserved': S.before.gasket.r}, 60);
  await c.lines(O, S.order, 'Order Lines', [{'Product': S.serviceName}, {'Product': N.gasket, 'Quantity': 2, 'Quantity Delivered': 2}], {exact: true, secs: 60});
}, {limit: 600});
await T.step(6, async c => {
  await invoiceOf(c, T.need('order'), {'Customer / Vendor': N.customer, 'Untaxed Amount': 180, 'Tax': 15, 'Total': 195}, [{'Product': S.serviceName, 'Quantity': 1, 'Unit Price': 150}, {'Product': N.gasket, 'Quantity': 2, 'Unit Price': 15}]);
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
const go = async (c, id, name, to, secs = 240) => { if (rank.indexOf(await status(RO, id)) >= rank.indexOf(to)) return; await press(c, RO, id, name); await c.until(RO, id, {'Status': to}, secs); };
// Create Invoice on an order; the draft, checked, then confirmed
const invoiceOf = async (c, order, want, lines) => {
  if (!S.inv) { const p = await press(c, O, order, 'Create Invoice'); c.saw('window: ' + (p.window || 'none').slice(0, 200));
    let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90e3 && !r.length; await sleep(2000)) r = await api.related(O, order, 'Invoices', ['Number', 'Status']); c.eq('invoices of the order', r.length, 1); S.inv = r[0] && r[0]._rowid; }
  await c.until(I, T.need('inv'), {'Type': 'Customer Invoice', ...want}, 90); await c.lines(I, S.inv, 'Lines', lines, {exact: true, secs: 40});
  if (await status(I, S.inv) === 'Draft') await act(c, I, S.inv, 'Confirm', 'press/confirm', ['Posted']);
  await c.until(I, S.inv, {'Status': 'Posted', 'Number': /^INV\/\d{4}\/\d+/, 'Total': want['Total']}, 90); await c.until(O, order, {'Invoice Status': 'Fully Invoiced'}, 90);
};
const repairsOf = async order => api.related(O, order, 'Repairs', ['Repair Reference', 'Status']);
// waits until the repairs of the order stand as wanted: {id: status}
const until = async (c, order, want, secs = 90) => {
  let r = [], k = Object.keys(want); const right = () => k.every(id => (r.find(x => x._rowid === id) || {})['Status'] === want[id]);
  for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(3000)) { r = await repairsOf(order); if (right()) break; }
  for (const id of k) c.eq(`repair ${(r.find(x => x._rowid === id) || {})['Repair Reference'] || id.slice(0, 8)}`, (r.find(x => x._rowid === id) || {})['Status'], want[id]); c.eq('repairs of the order', r.length, k.length);
};
await T.step(7, async c => {
  if (!S.order2) { await fresh(O, 'Quotations & Orders'); await ems.fill({'Customer': N.customer, 'Customer Reference': T.name('changes his mind')}); await ems.addRow('Order Lines', {'Product': S.serviceName, 'Quantity': 1}); const r = await ems.submit(); c.saved('second quotation', r); S.order2 = r.rowId; }
  await c.until(O, T.need('order2'), {'Total': 162}, 60); if (await status(O, S.order2) === 'Quotation') await act(c, O, S.order2, 'Confirm', 'press/order confirm', ['Sales Order']); await c.until(O, S.order2, {'Status': 'Sales Order'}, 90);
  let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90e3 && !r.length; await sleep(2500)) r = await repairsOf(S.order2); c.ok('a repair came from the confirmation', r.length > 0, r.length); S.r1 = S.r1 || (r[0] && r[0]._rowid);
  if ((await api.related(O, S.order2, 'Order Lines', ['Product'])).length < 2) { await ems.open(O, S.order2); await ems.addRow('Order Lines', {'Product': S.serviceName, 'Quantity': 1}); const s = await ems.save(); c.saved('second line', s); }
  for (const t0 = Date.now(); Date.now() - t0 < 90e3; await sleep(2500)) { r = await repairsOf(S.order2); if (r.length > 1) break; } S.r2 = S.r2 || (r.find(x => x._rowid !== S.r1) || {})._rowid;
  await until(c, S.order2, {[T.need('r1')]: 'Confirmed', [T.need('r2')]: 'Confirmed'}, 60);
}, {limit: 400});
await T.step(8, async c => {
  if (await status(O, T.need('order2')) !== 'Cancelled') await act(c, O, S.order2, 'Cancel', 'press/cancel', ['Cancelled']);
  await c.until(O, S.order2, {'Status': 'Cancelled'}, 90); await until(c, S.order2, {[T.need('r1')]: 'Cancelled', [T.need('r2')]: 'Cancelled'}, 90);
}, {limit: 260});
await T.step(9, async c => {
  if (await status(O, T.need('order2')) === 'Cancelled') await press(c, O, S.order2, 'Set to Quotation'); await c.until(O, S.order2, {'Status': /Quotation|Sales Order/}, 60);
  if (await status(O, S.order2) === 'Quotation') await act(c, O, S.order2, 'Confirm', 'press/order confirm', ['Sales Order']); await c.until(O, S.order2, {'Status': 'Sales Order'}, 90);
  await until(c, S.order2, {[T.need('r1')]: 'Confirmed', [T.need('r2')]: 'Confirmed'}, 120);
}, {limit: 400});
await T.step(10, async c => {
  await ems.open(O, T.need('order2')); await ems.idle(800, 6000); await ems.editRow('Order Lines', 2, {'Quantity': 0}); const s = await ems.save(); c.saved('quantity 0 on the second line', s);
  await until(c, S.order2, {[T.need('r1')]: 'Confirmed', [T.need('r2')]: 'Cancelled'}, 90);
}, {limit: 240});
await T.step(11, async c => {
  if (await status(O, T.need('order2')) !== 'Cancelled') await act(c, O, S.order2, 'Cancel', 'press/cancel', ['Cancelled']); await c.until(O, S.order2, {'Status': 'Cancelled'}, 90);
  await until(c, S.order2, {[T.need('r1')]: 'Cancelled', [T.need('r2')]: 'Cancelled'}, 90); await c.rec(RO, T.need('repair'), {'Status': 'Repaired'});
}, {limit: 260});
