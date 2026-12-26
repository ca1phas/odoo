S.names = S.names || {box: T.name('box of 12'), carton: T.name('carton'), candle: T.name('candle'), ref: T.name('candles'), empty: T.name('empty pack'), loose: T.name('loose dozen')}; const N = S.names;
S.code = S.code || T.code('candcode', 8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); S.bar = S.bar || T.code('candbar', 13, '0123456789'); S.boxbar = S.boxbar || T.code('boxbar', 14, '0123456789');
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); const UV = 'Units & Packagings', V = 'MyInvois: sent as C62 (no UN/ECE code)';
const locked = async f => { const it = await ems.item(f); return (await it.loc.locator('.controlDisabled, .hap-select-disabled, input:disabled').count()) > 0 || (await ems.state(f)).readonly; };
await T.step(1, async c => {
  for (const [label, v, re] of [['contains 0', {'Unit Name': N.empty, 'Contains': 0, 'Reference Unit': 'Units'}, /conversion ratio for a unit of measure cannot be 0/i], ['no reference', {'Unit Name': N.loose, 'Contains': 12}, /Reference unit of measure is missing/i], ['name Units', {'Unit Name': 'Units', 'Contains': 1}, /already|unique|duplicate|exists|repeat/i]]) {
    await ems.startNew(UV, UV); await ems.fill(v); const r = await ems.submit(); c.refused(label, r, re); await ems.cancelNew(); }
  c.eq('bad units stored', (await api.find(UV, N.empty, ['Unit Name'])).length + (await api.find(UV, N.loose, ['Unit Name'])).length, 0);
});
await T.step(2, async c => {
  if (!S.box) { const r = await ems.create(UV, {'Unit Name': N.box, 'Contains': 12, 'Reference Unit': 'Units'}, UV); c.saved('box', r); S.box = r.rowId; }
  if (!S.carton) { const r = await ems.create(UV, {'Unit Name': N.carton, 'Contains': 10, 'Reference Unit': N.box}, UV); c.saved('carton', r); S.carton = r.rowId; }
  await ems.list(UV, UV); const l = JSON.stringify(await ems.listRows(N.box)); c.ok('box listed', l.includes(N.box), l.slice(0, 100)); await ems.list(UV, UV); const l2 = JSON.stringify(await ems.listRows(N.carton)); c.ok('carton listed', l2.includes(N.carton), l2.slice(0, 100));
  await ems.open(UV, S.box); for (const f of ['Contains', 'Reference Unit']) c.ok(f + ' grey on the saved box', await locked(f), 'open');
});
await T.step(3, async c => {
  const inView = async () => { const out = []; for (const n of [N.box, N.carton]) { await ems.list(UV, V); out.push(JSON.stringify(await ems.listRows(n)).includes(n)); } return out.join(); };
  if (!S.coded) { c.eq('box, carton listed at first', await inView(), 'true,true'); c.saved('code', await ems.edit(UV, T.need('box'), {'UN/ECE Code': 'XBX'})); S.coded = true; }
  c.eq('box, carton listed with the code', await inView(), 'false,true');
});
await T.step(4, async c => {
  if (!S.candle) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.candle, 'Sales': 'on', 'Purchase': 'on', 'Unit': 'Units', 'Sales Price': 4, 'Cost': 1.5, 'Category': 'Goods', 'Internal Reference': S.code});
    await sleep(2500); for (const f of ['Sales Taxes', 'Purchase Taxes']) if (await (await ems.item(f)).loc.locator('.hap-select-clear').count()) await ems.fill({[f]: ''}); await ems.tab('Sales'); const o = await Till.offers('Packagings', ''); const u = await Till.offers('Packagings', 'Units'); c.ok('Packagings does not offer Units', !u.concat(o).some(x => String(x).trim() === 'Units'), JSON.stringify(u).slice(0, 200));
    await ems.fill({'Packagings': [N.box, N.carton], 'Sales Order Line Warning': 'keep away from heat', 'Purchase Order Line Warning': 'whole boxes only'}); const r = await ems.submit(); c.saved('candle', r); S.candle = r.rowId; }
  const l = await c.lines('Products', T.need('candle'), 'Variants', [{'Product': N.candle}], {secs: 90}); S.candleV = l[0]._rowid;
  await c.until('Product Variants', S.candleV, {'Display Name': `[${S.code}] ${N.candle}`}, 60);
  await ems.open('Product Variants', S.candleV); await c.form({'Sales Price': 4, 'Cost': 1.5, 'Unit': 'Units'});
  await c.rec('Products', S.candle, {'Sales Taxes': '', 'Purchase Taxes': ''});
});
await T.step(5, async c => {
  c.saved('barcode', await ems.edit('Product Variants', T.need('candleV'), {'Barcode': S.bar})); await c.until('Product Variants', S.candleV, {'Barcode': S.bar}, 30);
  if (!S.pb) { await ems.startNew('Packaging Barcodes', 'Packaging Barcodes'); await ems.fill({'Barcode': S.boxbar, 'Product': `[${S.code}] ${N.candle}`}); await sleep(2500); const o = await Till.offers('Unit', ''); c.ok('offers only Units, box, carton', o.length === 3 && ['Units', N.box, N.carton].every(x => o.some(y => String(y).includes(x))), JSON.stringify(o).slice(0, 250));
    await ems.fill({'Unit': N.box}); const r = await ems.submit(); c.saved('packaging barcode', r); S.pb = r.rowId; }
});
await T.step(6, async c => {
  const r = await ems.edit('Product Variants', T.need('candleV'), {'Barcode': S.boxbar}); c.refused('box barcode on the variant', r, /A packaging already uses the barcode/i); await ems.discard(); await c.rec('Product Variants', S.candleV, {'Barcode': S.bar});
  await ems.startNew('Packaging Barcodes', 'Packaging Barcodes'); await ems.fill({'Barcode': S.bar, 'Product': `[${S.code}] ${N.candle}`}); await sleep(2000); await ems.fill({'Unit': N.carton}); const r2 = await ems.submit(); c.refused('candle barcode on the carton', r2, /A product already uses the barcode/i); await ems.cancelNew();
});
