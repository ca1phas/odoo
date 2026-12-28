const status = async id => (await api.get('Transfers', id, ['Status'])).Status;
// a transfer that is typed and marked as to do
const todo = async (c, key, type, contact, lines, more) => { if (!S[key]) S[key] = await transfer(c, type, contact, lines, more); if ((await status(T.need(key))) === 'Draft') { await ems.open('Transfers', S[key]); await press(c, 'Mark as To Do'); await c.until('Transfers', S[key], {'Status': 'Ready'}, 90); } await ems.open('Transfers', S[key]); };
// Validate that asks: wait for the two buttons
const asks = async c => { let b = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !b.includes('Create Backorder'); await sleep(2500)) { await ems.reload(); b = await names(); } c.ok('Create Backorder and No Backorder appear', b.includes('Create Backorder') && b.includes('No Backorder'), b.join(', ')); };
const backorders = async (c, id, n) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && r.length < n; await sleep(1500)) r = await api.related('Transfers', id, 'Backorders', ['Reference']); if (!n) { await sleep(6000); r = await api.related('Transfers', id, 'Backorders', ['Reference']); } c.eq('backorders', r.length, n); return r[0] && r[0]._rowid; };
const LINE = 'Stock Move Lines', DET = 'Detailed Operations';
await T.step(1, async c => {
  const B = T.from('E2E-WMS-01').names; if (!S.names) S.names = {valve: T.name('valve'), seal: T.name('seal'), split: T.name('Split receipts')}; const N = S.names; await product(c, 'valve', {'Cost': 4}); await product(c, 'seal', {'Cost': 1});
  await todo(c, 'R1', 'Receipts', B.supplier, [[N.valve, 60]], {'Source Document': T.name('R1')}); await editLine(c, DET, LINE, N.valve, {'Quantity': 40}); await press(c, 'Validate'); await asks(c);
  const m = await ems.value('Stock Validation Message'); c.ok('a message says that not everything is done', /backorder|not everything|less|remaining|not done/i.test(m || ''), m); await c.rec('Transfers', S.R1, {'Status': 'Ready'}); await stockIs(c, N.valve, {}, 5); await c.rec('Product Variants', S.valveV, {'On Hand': zero});
}, {limit: 300});
await T.step(2, async c => {
  const N = S.names; await ems.open('Transfers', T.need('R1')); if ((await status(S.R1)) !== 'Done') await press(c, 'Create Backorder'); await c.until('Transfers', S.R1, {'Status': 'Done'}, 90); S.R2 = await backorders(c, S.R1, 1);
  const no = (await api.get('Transfers', S.R1, ['Reference'])).Reference, r2 = await c.until('Transfers', T.need('R2'), {'Status': 'Ready', 'Backorder Of': no, 'Reference': new RegExp('^' + T.from('E2E-WMS-01').names.MA + '/IN/')}, 60); await c.rec('Transfers', S.R1, {'Backorder': r2.Reference});
  await c.lines('Transfers', S.R2, 'Operations', [{'Product': N.valve, 'Demand': 20}], {secs: 30}); await c.until('Product Variants', S.valveV, {'On Hand': 40, 'Forecasted': 60}, 60); c.has('view Backorders', (await listed('Backorders', r2.Reference)).join(', '), r2.Reference);
}, {limit: 200});
await T.step(3, async c => {
  const N = S.names; await ems.open('Transfers', T.need('R2')); if ((await status(S.R2)) !== 'Done') { await editLine(c, DET, LINE, N.valve, {'Quantity': 15}); await press(c, 'Validate'); await asks(c); await press(c, 'No Backorder'); }
  await c.until('Transfers', S.R2, {'Status': 'Done'}, 90); await backorders(c, S.R2, 0); await c.until('Product Variants', S.valveV, {'On Hand': 55, 'Forecasted': 55}, 60); await stockIs(c, N.valve, {[st()]: [55, 0, 55]});
}, {limit: 200});
await T.step(4, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if (!S.R3 || (await status(S.R3)) !== 'Done') { await todo(c, 'R3', 'Receipts', B.supplier, [[N.valve, 10]], {'Source Document': T.name('R3')}); await editLine(c, DET, LINE, N.valve, {'Quantity': 12}); await press(c, 'Validate'); }
  await c.until('Transfers', S.R3, {'Status': 'Done'}, 60); await backorders(c, S.R3, 0); await c.until('Product Variants', S.valveV, {'On Hand': 67, 'Forecasted': 67}, 60);
}, {limit: 200});
await T.step(5, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names;
  if (!S.R4 || (await status(S.R4)) !== 'Done') { await todo(c, 'R4', 'Receipts', B.supplier, [[N.valve, 5], [N.seal, 8]], {'Source Document': T.name('R4')}); await editLine(c, DET, LINE, N.seal, {'Quantity': 0}); await press(c, 'Validate'); await asks(c); await press(c, 'Create Backorder'); }
  await c.until('Transfers', S.R4, {'Status': 'Done'}, 90); S.R5 = await backorders(c, S.R4, 1); await c.until('Product Variants', S.valveV, {'On Hand': 72}, 60); await c.rec('Product Variants', S.sealV, {'On Hand': zero}); await c.lines('Transfers', T.need('R5'), 'Operations', [{'Product': N.seal, 'Demand': 8}], {secs: 30});
}, {limit: 240});
