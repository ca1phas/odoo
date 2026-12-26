const status = async id => (await api.get('Transfers', id, ['Status'])).Status;
const todo = async (c, key, type, contact, lines, more) => { if (!S[key]) S[key] = await transfer(c, type, contact, lines, more); if ((await status(T.need(key))) === 'Draft') { await ems.open('Transfers', S[key]); await press(c, 'Mark as To Do'); await c.until('Transfers', S[key], {'Status': 'Ready'}, 90); } await ems.open('Transfers', S[key]); };
await T.step(10, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; await todo(c, 'R10', 'Receipts', B.supplier, [[N.valve, 4]], {'Source Document': T.name('R10')}); const no = (await api.get('Transfers', S.R10, ['Reference'])).Reference;
  c.saved('Scheduled Date two days ago', await ems.edit('Transfers', S.R10, {'Scheduled Date': `${T.day(-2)} 09:00`})); await c.until('Transfers', S.R10, {'Scheduled Date': T.day(-2)}, 30); c.has('Late Transfers lists it', (await listed('Late Transfers', no)).join(', '), no);
  const r = await ems.edit('Transfers', S.R10, {'Scheduled Date': ''}); c.refused('empty Scheduled Date', r, /date|required|fill/i); await ems.discard(); await c.rec('Transfers', S.R10, {'Scheduled Date': T.day(-2)});
  c.saved('new dates', await ems.edit('Transfers', S.R10, {'Scheduled Date': `${T.day(3)} 09:00`, 'Deadline': `${T.day(5)} 17:00`})); await c.until('Transfers', S.R10, {'Scheduled Date': T.day(3), 'Deadline': T.day(5)}, 30);
  c.not('it left Late Transfers', (await listed('Late Transfers', no)).join(', '), no); const op = (await api.related('Transfers', S.R10, 'Operations', ['Product']))[0]; await c.until('Stock Moves', op._rowid, {'Scheduled Date': T.day(3), 'Deadline': T.day(5)}, 90);
}, {limit: 260});
await T.step(11, async c => {
  const N = S.names; await ems.open('Transfers', T.need('R10')); const have = (await api.related('Transfers', S.R10, 'Operations', ['Product'])).map(x => x.Product);
  if (!have.includes(N.seal)) await addProduct(c, N.seal, 6);
  await c.lines('Transfers', S.R10, 'Operations', [{'Product': N.valve, 'Demand': 4}, {'Product': N.seal, 'Demand': 6}], {secs: 60}); await c.lines('Transfers', S.R10, 'Detailed Operations', [{'Product': N.valve, 'Quantity': 4}, {'Product': N.seal, 'Quantity': 6}], {secs: 90});
  if ((await status(S.R10)) !== 'Done') { await c.until('Transfers', S.R10, {'Status': 'Ready'}, 30); await ems.open('Transfers', S.R10); await press(c, 'Validate'); } await c.until('Transfers', S.R10, {'Status': 'Done'}, 90);
  await c.until('Product Variants', S.valveV, {'On Hand': 81}, 60); await c.until('Product Variants', S.sealV, {'On Hand': 6}, 60);
}, {limit: 260});
await T.step(12, async c => {
  const N = S.names, active = async () => (await api.get('Operation Types', T.need('split'), ['Active'])).Active, flip = async (name, want) => { await ems.open('Operation Types', S.split); await press(c, name); await c.until('Operation Types', S.split, {'Active': want}, 60); };
  const onNew = async () => { await fresh('Transfers', 'All Transfers'); const o = await offered('Operation Type', N.split); await ems.cancelNew(); return o.includes(N.split); };
  if ((await active()) === 'on') await flip('Archive', 'off'); await ems.list('Operation Types', 'Archived'); c.ok('it stands in the view Archived', (await search(N.split)).some(x => Object.values(x).includes(N.split))); c.eq('offered on a new transfer while archived', await onNew(), false);
  await flip('Unarchive', 'on'); c.eq('offered again', await onNew(), true); await flip('Archive', 'off');
}, {limit: 260});
await T.step(13, async c => {
  const N = S.names; await ems.list('Stock Move Lines', 'Moves History'); const r = (await search(N.valve)).filter(x => x.Product === N.valve); c.saw(`${r.length} rows`); c.eq('quantities', r.map(x => num(x.Quantity)).filter(Boolean).sort((a, b) => b - a).join(' + '), '40 + 15 + 12 + 5 + 4 + 3 + 2');
  await c.rec('Product Variants', S.valveV, {'On Hand': 81}); await stockIs(c, N.valve, {[st()]: [81, 0, 81]}); await ems.open('Products', S.valve); await c.form({'On Hand': 81});
}, {limit: 120});
