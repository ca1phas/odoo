// ═══ part 1
S.names = S.names || {home: T.name('homeware'), candle: T.name('candleware'), vase: T.name('vase'), tea: T.name('tealight holder'), v1: T.name('vases 1'), v2: T.name('vases 2')}; const N = S.names;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
await T.step(1, async c => {
  if (!S.home) { await ems.startNew('Product Categories', 'Categories'); await sleep(2000); await ems.tab('Accounting').catch(() => {});
    c.has('default income', String(await ems.value('Income Account')), '510000'); c.has('default expense', String(await ems.value('Expense Account')), '610200'); c.has('default stock', String(await ems.value('Stock Valuation Account')), '260400');
    await ems.fill({'Name': N.home, 'Parent Category': 'Goods', 'Income Account': '520100', 'Expense Account': '610300', 'Inventory Valuation': 'Periodic (at closing)', 'Costing Method': 'Average Cost (AVCO)'}).catch(async e => { c.saw('fill: ' + e.message.slice(0, 200)); throw e; });
    const r = await ems.submit(); c.saved('category', r); S.home = r.rowId; }
  await c.until('Product Categories', T.need('home'), {'Complete Name': 'Goods / ' + N.home, 'Income Account': /^520100/, 'Expense Account': /^610300/, 'Costing Method': /AVCO/}, 60);
});
await T.step(2, async c => {
  await ems.open('Product Categories', T.need('home')); await ems.tab('Accounting');
  const r = await ems.edit('Product Categories', S.home, {'Inventory Valuation': 'Perpetual (at invoicing)', 'Expense Account': ''});
  c.refused('perpetual without expense account', r, /Perpetual valuation needs an Expense Account/i); c.saw(JSON.stringify([r.errors, r.messages]).slice(0, 250)); await ems.discard();
  await c.rec('Product Categories', S.home, {'Inventory Valuation': /Periodic/, 'Expense Account': /^610300/});
});
await T.step(3, async c => {
  if (!S.candle) { await ems.startNew('Product Categories', 'Categories'); await sleep(2000); await ems.fill({'Name': N.candle, 'Parent Category': N.home, 'Income Account': '', 'Expense Account': ''}); const r = await ems.submit(); c.saved('sub category', r); S.candle = r.rowId; }
  await c.until('Product Categories', T.need('candle'), {'Complete Name': `Goods / ${N.home} / ${N.candle}`, 'Income Account': '', 'Expense Account': ''}, 60);
  await ems.open('Product Categories', T.need('home')); ems.pickWait = 6000;
  const own = JSON.stringify(await Till.offers('Parent Category', N.home)); const sub = JSON.stringify(await Till.offers('Parent Category', N.candle)); const all = JSON.stringify(await Till.offers('Parent Category', 'Goods'));
  c.saw(`offers own=${own.slice(0,150)} sub=${sub.slice(0,150)} goods=${all.slice(0,200)}`);
  c.ok('itself not offered', !own.includes(N.home), own.slice(0, 200)); c.ok('candleware not offered', !sub.includes(N.candle), sub.slice(0, 200)); c.ok('Goods offered', all.includes('Goods'), all.slice(0,100));
  ems.pickWait = 25000; await ems.discard().catch(() => {});
});

// ═══ part 2
const N = S.names, V = T.from('E2E-MASTER-02').names, C = T.from('E2E-MASTER-01').names, today = T.day(0);
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => (await api.related(ws, id, table, [])))) || [])[0]?._rowid;
const press = async (c, name) => { const p = await ems.press(name); c.saved(name, p); return p; };
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', v, 'Products'); c.saved(key, r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': v.Name}], {secs: 60}); if (l[0]) S[key+'V'] = l[0]._rowid; };
const buy = async (c, key, price, ref) => { if (!S[key]) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': V.ven, 'Vendor Reference': ref}); await sleep(2500); await ems.addRow('Order Lines', {'Product': N.vase, 'Quantity': 10, 'Unit Price': price}); const r = await ems.submit(); c.saved('request '+key, r); S[key] = r.rowId; }
  await c.lines('Purchase Orders', S[key], 'Order Lines', [{'Unit Price': price, 'Quantity': 10}], {secs: 30});
  if (/^RFQ/.test((await api.get('Purchase Orders', S[key], ['Status'])).Status)) { await ems.open('Purchase Orders', S[key]); await press(c, 'Confirm Order'); }
  S[key+'R'] = S[key+'R'] || await born('Purchase Orders', S[key], 'Receipts'); await c.until('Transfers', S[key+'R'], {'Status': /Ready|Done/}, 90);
  if ((await api.get('Transfers', S[key+'R'], ['Status'])).Status === 'Ready') { await ems.open('Transfers', S[key+'R']); await press(c, 'Validate'); }
  await c.until('Transfers', S[key+'R'], {'Status': 'Done'}, 90); };
await T.step(4, async c => {
  await product(c, 'vase', {'Name': N.vase, 'Sales': 'on', 'Purchase': 'on', 'Unit': 'Units', 'Category': 'Goods / ' + N.home, 'Sales Price': 20, 'Cost': 0});
  await buy(c, 'po1', 5, N.v1); await c.until('Products', S.vase, {'Cost': 5}, 90);
  await buy(c, 'po2', 7, N.v2); await c.until('Products', S.vase, {'Cost': 6, 'On Hand': 20, 'Total Value': 120}, 90);
}, {limit: 360});
await T.step(5, async c => {
  await product(c, 'tea', {'Name': N.tea, 'Sales': 'on', 'Purchase': 'on', 'Unit': 'Units', 'Category': `Goods / ${N.home} / ${N.candle}`, 'Sales Price': 8});
  if (!S.inv) { await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': C.co}); await sleep(2000);
    await ems.addRow('Lines', {'Product': N.vase, 'Quantity': 1}); await ems.addRow('Lines', {'Product': N.tea, 'Quantity': 1}); const r = await ems.submit(); c.saved('invoice', r); S.inv = r.rowId; }
  await c.until('Invoices', T.need('inv'), {'Status': 'Draft', 'Total': 28}, 90);
  await c.lines('Invoices', S.inv, 'Lines', [{'Product': new RegExp(N.vase + '$'), 'Account': /^520100/}, {'Product': new RegExp(N.tea + '$'), 'Account': /^520100/}], {secs: 45});
}, {limit: 230});

// ═══ part 3
const N = S.names, today = T.day(0);
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name) => { const p = await ems.press(name); c.saved(name, p); return p; };
const items = async (c, ws_id, want) => { const rows = await poll(async () => await api.related('Invoices', ws_id, 'Items', ['Account', 'Debit', 'Credit']), v => v && v.length >= want.length, 90);
  const sum = {}; for (const r of rows) { const a = String(r.Account).slice(0, 6); const n = x => Number(String(x || 0).replace(/[^\d.-]/g, '')); sum[a] = sum[a] || [0, 0]; sum[a][0] += n(r.Debit); sum[a][1] += n(r.Credit); }
  const got = JSON.stringify(Object.keys(sum).sort().map(k => [k, sum[k][0], sum[k][1]])); c.ok('journal ' + want.map(w => w.join('/')).join(' '), got === JSON.stringify(want), got); };
await T.step(6, async c => {
  // the app fills a line's account by a run of its own, up to 20 s or more after the line: change the product only when every line is at least 45 s old and at rest
  const ms = x => Date.parse(String(x).replace(' ', 'T') + '+08:00'); const still = await poll(async () => await api.related('Invoices', S.inv, 'Lines', ['Account', 'Creation Time', 'Last Modified Time']), v => v && v.length && v.every(x => x.Account && Date.now() - ms(x['Creation Time']) > 45000 && Date.now() - ms(x['Last Modified Time']) > 10000), 90);
  c.ok('the lines of the draft are at rest', !!(still && still.length), JSON.stringify(still).slice(0, 150));
  c.saved('account on vase', await ems.edit('Products', T.need('vase'), {'Income Account': '520200'}));
  await c.until('Products', S.vase, {'Income Account': /^520200/}, 30);
  if (!S.added) { await ems.open('Invoices', T.need('inv')); await ems.addRow('Lines', {'Product': N.vase, 'Quantity': 1}); c.saved('invoice', await ems.save()); S.added = 1; }
  await c.until('Invoices', S.inv, {'Total': 48}, 90);
  const l = await poll(async () => await api.related('Invoices', S.inv, 'Lines', ['Product', 'Account']), v => v && v.length === 3 && v.every(x => x.Account), 45);
  const got = l.map(x => (new RegExp(N.tea + '$').test(x.Product) ? 'tea ' : 'vase ') + String(x.Account).slice(0, 6)).sort().join(', ');
  c.eq('accounts of the lines', got, 'tea 520100, vase 520100, vase 520200');
});
await T.step(7, async c => {
  if (!/Posted/.test((await api.get('Invoices', T.need('inv'), ['Status'])).Status)) { await ems.open('Invoices', S.inv); await press(c, 'Confirm'); }
  await c.until('Invoices', S.inv, {'Status': 'Posted', 'Total': 48}, 90);
  await items(c, S.inv, [['220100', 48, 0], ['520100', 0, 28], ['520200', 0, 20]]);
});
await T.step(8, async c => {
  if (!S.bill) { await ems.open('Purchase Orders', T.need('po1')); await press(c, 'Create Bill'); S.bill = (await poll(async () => await api.related('Purchase Orders', S.po1, 'Bills', [])))[0]._rowid; }
  await c.until('Invoices', S.bill, {'Type': 'Vendor Bill', 'Status': 'Draft', 'Total': 50}, 90);
  if (!S.tl) { await sleep(6000); await ems.open('Invoices', S.bill, 'Bills'); await ems.fill({'Invoice Date': today, 'Customer Reference': T.name('bill 07')}); await ems.addRow('Lines', {'Product': N.tea, 'Quantity': 1, 'Unit Price': 3}); const r = await ems.save(); c.saved('bill line and date', r); if (r.ok !== false) S.tl = 1; await sleep(3000); }
  await c.until('Invoices', S.bill, {'Total': 53}, 90);
  await c.lines('Invoices', S.bill, 'Lines', [{'Product': new RegExp(N.vase + '$'), 'Account': /^610300/}, {'Product': new RegExp(N.tea + '$'), 'Account': /^610300/}], {secs: 45});
  if (!/Posted/.test((await api.get('Invoices', S.bill, ['Status'])).Status)) { await ems.open('Invoices', S.bill, 'Bills'); await press(c, 'Confirm'); }
  await c.until('Invoices', S.bill, {'Status': 'Posted', 'Total': 53}, 90);
  await items(c, S.bill, [['440100', 0, 53], ['610300', 53, 0]]);
}, {limit: 240});
await T.step(9, async c => {
  await c.until('Product Categories', T.need('home'), {'# Products': 1}, 45); await c.until('Product Categories', T.need('candle'), {'# Products': 1}, 45);
  c.saved('move vase', await ems.edit('Products', S.vase, {'Category': `Goods / ${N.home} / ${N.candle}`}));
  await c.until('Product Categories', S.home, {'# Products': 0}, 90); await c.until('Product Categories', S.candle, {'# Products': 2}, 90);
});
