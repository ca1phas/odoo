const status = async id => (await api.get('Transfers', id, ['Status'])).Status;
const todo = async (c, key, type, contact, lines, more) => { if (!S[key]) S[key] = await transfer(c, type, contact, lines, more); if ((await status(T.need(key))) === 'Draft') { await ems.open('Transfers', S[key]); await press(c, 'Mark as To Do'); await c.until('Transfers', S[key], {'Status': 'Ready'}, 90); } await ems.open('Transfers', S[key]); };
const backorders = async (c, id, n) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && r.length < n; await sleep(1500)) r = await api.related('Transfers', id, 'Backorders', ['Reference']); if (!n) { await sleep(6000); r = await api.related('Transfers', id, 'Backorders', ['Reference']); } c.eq('backorders', r.length, n); return r[0] && r[0]._rowid; };
const cancel = async (c, id) => { if ((await status(id)) === 'Cancelled') return; await ems.open('Transfers', id); await press(c, 'Cancel Transfer'); await c.until('Transfers', id, {'Status': 'Cancelled'}, 90); };
const LINE = 'Stock Move Lines', DET = 'Detailed Operations';
await T.step(6, async c => {
  const N = S.names; if ((await status(T.need('R5'))) !== 'Cancelled') { await c.until('Product Variants', S.sealV, {'Forecasted': 8}, 60); await cancel(c, S.R5); }
  const ops = await api.related('Transfers', S.R5, 'Operations', ['Product']); for (const o of ops) await c.until('Stock Moves', o._rowid, {'Status': 'Cancelled'}, 60); await c.until('Product Variants', S.sealV, {'Forecasted': zero, 'On Hand': zero}, 60);
}, {limit: 200});
await T.step(7, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; await todo(c, 'R6', 'Receipts', B.supplier, [[N.valve, 5]], {'Source Document': T.name('R6')});
  if ((await status(S.R6)) !== 'Cancelled') {
    await openLine(DET, LINE, N.valve); await ems.fill({'Quantity': -5}, {ws: LINE}); const r = await ems.save(); c.refused('-5', r, /negative/i); await ems.discard(); await shutLine(); await editLine(c, DET, LINE, N.valve, {'Quantity': 0}); await press(c, 'Validate');
    let m = ''; for (const t0 = Date.now(); Date.now() - t0 < 45000 && !/quantity|nothing/i.test(m); await sleep(2000)) m = (await api.get('Transfers', S.R6, ['Stock Validation Message']))['Stock Validation Message']; c.ok('Validate is refused and says why', /quantity|nothing/i.test(m), m); await c.rec('Transfers', S.R6, {'Status': 'Ready'}); await c.rec('Product Variants', S.valveV, {'On Hand': 72});
  }
  await cancel(c, S.R6); await c.until('Product Variants', S.valveV, {'On Hand': 72, 'Forecasted': 72}, 60);
}, {limit: 260});
await T.step(8, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names;
  if (!S.split) { await fresh('Operation Types', 'Operation Types'); await ems.fill({'Operation Type': N.split}); await choose({'Type of Operation': 'Receipt'}); await ems.fill({'Sequence Prefix': `${B.MA}/SPL/`, 'Warehouse': B.main, 'Source Location': 'Vendors', 'Destination Location': st()}); await choose({'Create Backorder': 'Always'}); const r = await ems.submit(); c.saved('operation type', r); S.split = r.rowId; }
  await c.rec('Operation Types', T.need('split'), {'Operation Type': N.split, 'Type of Operation': 'Receipt', 'Sequence Prefix': `${B.MA}/SPL/`, 'Warehouse': B.main});
  if (!S.R7 || (await status(S.R7)) !== 'Done') { await todo(c, 'R7', N.split, B.supplier, [[N.valve, 5]], {'Source Document': T.name('R7')}); await editLine(c, DET, LINE, N.valve, {'Quantity': 3}); await press(c, 'Validate'); }
  await c.until('Transfers', S.R7, {'Status': 'Done', 'Reference': new RegExp(`^${B.MA}/SPL/`)}, 90); S.R8 = await backorders(c, S.R7, 1); await c.lines('Transfers', T.need('R8'), 'Operations', [{'Product': N.valve, 'Demand': 2}], {secs: 30}); await cancel(c, S.R8); await c.until('Product Variants', S.valveV, {'On Hand': 75, 'Forecasted': 75}, 60);
}, {limit: 300});
await T.step(9, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if ((await api.get('Operation Types', T.need('split'), ['Create Backorder']))['Create Backorder'] !== 'Never') { await ems.open('Operation Types', S.split); await choose({'Create Backorder': 'Never'}); c.saved('Never', await ems.save()); }
  if (!S.R9 || (await status(S.R9)) !== 'Done') { await todo(c, 'R9', N.split, B.supplier, [[N.valve, 5]], {'Source Document': T.name('R9')}); await editLine(c, DET, LINE, N.valve, {'Quantity': 2}); await press(c, 'Validate'); }
  await c.until('Transfers', S.R9, {'Status': 'Done'}, 90); await backorders(c, S.R9, 0); await c.until('Product Variants', S.valveV, {'On Hand': 77, 'Forecasted': 77}, 60);
}, {limit: 200});
