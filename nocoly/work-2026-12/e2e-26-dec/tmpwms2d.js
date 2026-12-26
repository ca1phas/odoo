await T.step(8, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names, st = `${B.MA}/Stock`;
  if (!S.second) {
    await fresh('Transfers', 'All Transfers'); await ems.fill({'Operation Type': `${B.main}: Receipts`, 'Contact': B.supplier});
    await newLine('Operations', 'Stock Moves', async () => { await ems.fill({'Product': N.bracket, 'Demand': 10}); const r = await ems.submit(); c.saved('operation', r); return r; }); const r = await ems.submit(); c.saved('receipt', r); S.second = r.rowId;
  }
  await c.lines('Transfers', T.need('second'), 'Operations', [{'Product': N.bracket, 'Demand': 10, 'Unit': 'Units'}], {secs: 30});
  if ((await api.get('Transfers', S.second, ['Status'])).Status === 'Draft') { await ems.open('Transfers', S.second); await press(c, 'Validate'); }
  await c.until('Transfers', S.second, {'Status': 'Done', 'Effective Date': now}, 90); await stockIs(c, N.bracket, {[st]: [10, 0, 10], [`${st}/${B.shelfA}`]: [100, 0, 100]});
  await c.until('Product Variants', S.bracketV, {'On Hand': 110, 'Total Value': 880}, 60);
}, {limit: 240});
await T.step(9, async c => {
  const N = S.names; await ems.open('Transfers', T.need('receipt')); const b = await names();
  c.ok('Validate and Cancel Transfer are not offered', !b.includes('Validate') && !b.includes('Cancel Transfer'), b.join(', ')); c.ok('Create Return is offered', b.includes('Create Return'), b.join(', '));
  for (const f of ['Contact', 'Scheduled Date', 'Operation Type', 'Source Location', 'Destination Location']) { const s = await ems.state(f); c.ok(`${f} is read-only`, s.shown && s.readonly, JSON.stringify(s)); }
  await openLine('Operations', 'Stock Moves', N.bracket); for (const f of ['Demand', 'Product', 'Unit']) { const s = await ems.state(f, {ws: 'Stock Moves'}); c.ok(`${f} of the operation is read-only`, s.shown && s.readonly, JSON.stringify(s)); } await shutLine();
  await openLine('Detailed Operations', 'Stock Move Lines', N.bracket); for (const f of ['Quantity', 'To']) { const s = await ems.state(f, {ws: 'Stock Move Lines'}); c.ok(`${f} of the detailed line is read-only`, s.shown && s.readonly, JSON.stringify(s)); } await shutLine();
}, {limit: 200});
await T.step(10, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names, st = `${B.MA}/Stock`; await ems.open('Products', T.need('bracket')); await ems.tab('Stock'); await ems.idle(900, 9000);
  const until = async (f, good) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !good(r); await sleep(800)) r = await ems.rows(f).catch(() => []); return r; };
  const a = await until('Stock by Location', r => r.length >= 2); c.saw('Stock by Location: ' + JSON.stringify(a).slice(0, 260));
  c.ok('Stock by Location shows Shelf A 100', a.some(x => x.Location === `${st}/${B.shelfA}` && num(x['On Hand']) === 100), JSON.stringify(a.map(x => [x.Location, x['On Hand']]))); c.ok('and MA/Stock 10', a.some(x => x.Location === st && num(x['On Hand']) === 10), JSON.stringify(a.map(x => [x.Location, x['On Hand']])));
  const m = await until('Moves History', r => r.length >= 2); c.ok('Moves History shows 100 and 10 from Vendors', m.length === 2 && m.every(x => x.From === 'Vendors') && m.map(x => num(x.Quantity)).sort((p, q) => q - p).join() === '100,10', JSON.stringify(m.map(x => [x.From, x.To, x.Quantity])));
  c.eq('Reordering Rules', (await ems.rows('Reordering Rules').catch(() => [])).length, 0);
  await ems.open('Transfers', S.receipt); await ems.press('Moves', {confirm: false}); const w = page1.locator('.hap-modal:visible, .mdModal:visible').last(); let t = ''; for (const t0 = Date.now(); Date.now() - t0 < 20000; await sleep(600)) { const n = (await w.innerText()).replace(/\s+/g, ' ').trim(); if (n === t && /Total \d+ row/.test(n)) break; t = n; }
  c.has('Moves lists two lines', t, 'Total 2 row'); c.has('the bracket', t, N.bracket); c.has('the hinge', t, N.hinge); c.has('in cartons', t, B.carton); await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {});
}, {limit: 200});
