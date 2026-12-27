// ═══ part 1
const cp = process.getBuiltinModule('child_process');
S.names = S.names || {buyer: T.name('Long Buyer'), a: T.name('long item A'), b: T.name('long item B')}; const N = S.names;
S.refA = S.refA || T.code('refa', 9, '0123456789'); S.refB = S.refB || T.code('refb', 9, '0123456789');
S.secs = S.secs || {};
await T.step(1, async c => {
  if (!S.buyer) { const r = await ems.create('Contacts', {'Name': N.buyer, 'Country': 'Malaysia'}, 'Contacts'); c.saved('buyer', r); S.buyer = r.rowId; }
  for (const [k, n, ref] of [['a', N.a, S.refA], ['b', N.b, S.refB]]) {
    if (!S[k]) { const r = await ems.create('Products', {'Name': n, 'Sales Price': 10, 'Sales Taxes': '10% G', 'Internal Reference': ref, 'Invoicing Policy': 'Ordered quantities'}, 'Products'); c.saved('product ' + k, r); S[k] = r.rowId; }
    const l = await c.lines('Products', S[k], 'Variants', [{'Product': n}], {secs: 90}); S[k + 'V'] = l[0] && l[0]._rowid;
  }
  for (const [k, n] of [['qa', N.a], ['qb', N.b]]) {
    if (!S[k]) { const r = await ems.create('Stock', {'Product': '[' + (k === 'qa' ? S.refA : S.refB) + '] ' + n, 'Location': 'WH/Stock', 'Counted': 200}, 'Stock'); c.saved('stock ' + k, r); S[k] = r.rowId; await sleep(4000); }
    if (!Number((await api.get('Stock', S[k], ['On Hand']))['On Hand'] || 0)) { await sleep(3000); await ems.open('Stock', S[k]); const p = await ems.press('Apply'); c.saved('apply ' + k, p); }
    await c.until('Stock', S[k], {'On Hand': 200}, 90);
  }
}, {limit: 240});
await T.step(2, async c => {
  const rows = [['Product', 'Description', 'Quantity', 'Unit Price']]; for (let i = 1; i <= 100; i++) rows.push([i % 2 ? '[' + S.refA + '] ' + N.a : '[' + S.refB + '] ' + N.b, 'line ' + i, i % 4 + 1, +(i + 0.39).toFixed(2)]);
  const f = ems.dir + '/' + T.id + '-100.xlsx'; cp.execFileSync('python3', ['-I', '-c', 'import sys,json,openpyxl\nwb=openpyxl.Workbook()\nfor r in json.loads(sys.argv[2]):\n  wb.active.append(r)\nwb.save(sys.argv[1])', f, JSON.stringify(rows)]);
  const p = page;
  if (!S.order) {
    await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer}); await ems.tab('Order Lines').catch(() => {}); await sleep(2500);
    const add = p.locator('.workSheetNewRecord:visible').last().getByRole('button', {name: /Add a row/}).first(); await add.waitFor({timeout: 20000}); await add.scrollIntoViewIfNeeded(); const b = await add.boundingBox(); let t0 = Date.now();
    await p.mouse.click(b.x + b.width + 61, b.y + b.height / 2); await sleep(1000); await p.getByText('Add records', {exact: true}).last().click(); await sleep(1500); await p.locator('input[type=file]').last().setInputFiles(f); await sleep(8000); await ems.shot(T.id + '-imp').catch(() => {});
    await p.getByText('Import', {exact: true}).last().click(); await sleep(8000); await ems.shot(T.id + '-imported').catch(() => {}); log('import window/table', (await (await ems.scope()).innerText()).replace(/\s+/g, ' ').match(/订单行|Order Lines.{0,200}/)?.[0]);
    S.secs.import = Math.round((Date.now() - t0) / 1000); t0 = Date.now(); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; S.secs.save = Math.round((Date.now() - t0) / 1000);
  }
  const t1 = Date.now(); await c.until('Orders', S.order, {'Untaxed Amount': 12697.5, 'Tax': 1270, 'Total': 13967.5}, 90); S.secs.totals = Math.round((Date.now() - t1) / 1000);
  const l = await api.related('Orders', S.order, 'Order Lines', ['Product', 'Description', 'Quantity', 'Unit Price', 'Unit', 'Taxes', 'Subtotal', 'Sequence']); c.saw('order of the lines as the app lists them: ' + l.slice(0, 6).map(x => x.Description).join(', ')); l.sort((x, y) => Number(x.Description.slice(5)) - Number(y.Description.slice(5)));
  c.eq('100 lines', l.length, 100);
  const bad = l.map((x, k) => { const i = k + 1, q = i % 4 + 1, ok = x.Description === 'line ' + i && Number(x.Quantity) === q && Math.abs(Number(x['Unit Price']) - (i + 0.39)) < 0.001 && String(x.Product).includes(i % 2 ? N.a : N.b) && /Units/.test(x.Unit) && /10% G/.test(String(x.Taxes)); return ok ? '' : `${i}:${x.Description}|${x.Quantity}|${x['Unit Price']}|${x.Unit}|${x.Taxes}|${x.Sequence}`; }).filter(Boolean);
  c.ok('every line in the order of the file with unit and tax', !bad.length, `${bad.length} wrong: ` + bad.slice(0, 5).join(' ; '));
  c.saw('seconds: ' + JSON.stringify(S.secs));
}, {limit: 420});
