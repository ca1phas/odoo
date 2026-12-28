// ═══ part 1
const OWN = process.mainModule.require(path.join(L.ROOT, 'tests/mrp/_own.js'));
await OWN.make({T, S, ems, api, sleep, log}, '02');
const B = OWN.of(T, S), G = B.names, MO = 'Manufacturing Orders', PO = 'Purchase Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
S.names = S.names || {supplier: T.name('Timber Supplier'), order: T.name('order 1'), parts: T.name('parts for five tables')}; const N = S.names;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
// may a person not change this field now? A person field is open when it offers to add or take off somebody
const closed = async (f, secs) => { const { loc } = await ems.item(f); return await loc.locator('.customFormControlUser').count() ? !(await loc.locator('.controlAddButton, .tagDel').count()) : Till.fixed(f, secs); };
// what stands in WH/Stock of the goods: {top: {on, held, free}, …}
const stock = async () => { const o = {}; await Promise.all(['top', 'leg', 'screw', 'varnish', 'offcut', 'table'].map(async k => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': B[k + 'V']}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// waits until the stock has moved by the wanted figures since `was`
const moved = async (c, label, was, field, want, secs = 90) => { let d = {}; await poll(async () => { const now = await stock(); d = {}; for (const k of Object.keys(want)) d[k] = Math.round((now[k][field] - was[k][field]) * 1e4) / 1e4; return Object.keys(want).every(k => Math.abs(d[k] - want[k]) < 0.0051); }, v => v === true, secs); for (const k of Object.keys(want)) c.eq(`${label}: ${k}`, d[k], want[k]); };
await T.step(1, async c => {
  if (!S.supplier) { const r = await ems.create('Contacts', {'Name': N.supplier, 'Street': '8 Jalan Balak', 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Shah Alam', 'ZIP': '40000'}, 'Vendors'); c.saved('supplier', r); S.supplier = r.rowId; }
  if (!S.po) { await ems.startNew(PO, 'Requests for Quotation'); await ems.fill({'Vendor': N.supplier, 'Vendor Reference': N.parts}); for (const [p, q, u] of [[G.top, 6, 50], [G.leg, 24, 8], [G.screw, 100, 0.1], [G.varnish, 2, 20]]) await ems.addRow('Order Lines', {'Product': p, 'Quantity': q, 'Unit Price': u}); const r = await ems.submit(); c.saved('purchase order', r); S.po = r.rowId; }
  await c.until(PO, T.need('po'), {'Untaxed Amount': 542, 'Taxes': zero, 'Total': 542}, 90); await c.lines(PO, S.po, 'Order Lines', [{'Product': G.top, 'Quantity': 6, 'Unit': 'Units', 'Unit Price': 50}, {'Product': G.leg, 'Quantity': 24, 'Unit Price': 8}, {'Product': G.screw, 'Quantity': 100, 'Unit Price': 0.1}, {'Product': G.varnish, 'Quantity': 2, 'Unit': 'L', 'Unit Price': 20}], {secs: 30});
  if (/^RFQ/.test((await api.get(PO, S.po, ['Status'])).Status)) { await ems.open(PO, S.po); await press(c, 'Confirm Order'); } await c.until(PO, S.po, {'Status': 'Purchase Order'}, 90);
  S.receipt = S.receipt || await born(PO, S.po, 'Receipts'); await c.until('Transfers', T.need('receipt'), {'Status': /Ready|Done/, 'Destination Location': /WH\/Stock/}, 90);
  if (!S.stock0) S.stock0 = await stock(); if ((await api.get('Transfers', S.receipt, ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.receipt); await press(c, 'Validate'); } await c.until('Transfers', S.receipt, {'Status': 'Done'}, 120);
  await moved(c, 'On Hand', S.stock0, 'on', {top: 6, leg: 24, screw: 100, varnish: 2}); for (const [k, v] of [['top', 50], ['leg', 8], ['screw', 0.1], ['varnish', 20]]) await c.rec('Products', B[k], {'Cost': v});
}, {limit: 400});
await T.step(2, async c => {
  if (!S.mo) {
    await ems.startNew(MO, MO); await ems.fill({'Product': G.table, 'Quantity To Produce': 0}); const no = await ems.submit(); c.refused('quantity 0', no, /The quantity to produce must be positive!/);
    await ems.fill({'Quantity To Produce': 5, 'Deadline': T.day(7) + ' 17:00', 'Source': N.order}); S.savedAt = Date.now(); const r = await ems.submit(); c.saved('order', r); S.mo = r.rowId;
  }
  await c.until(MO, T.need('mo'), {'State': 'Draft', 'Reference': /^WH\/MO\//, 'Product': G.table, 'Quantity To Produce': 5, 'Unit': 'Units', 'Responsible': ME, 'Operation Type': 'Shah Alam: Manufacturing', 'Components Location': 'WH/Stock', 'Finished Products Location': 'WH/Stock', 'Bill of Material': new RegExp(G.bom), 'Deadline': T.day(7), 'Source': N.order}, 60);
  const o = await api.get(MO, S.mo, ['Reference', 'Start']); S.number = o.Reference; const gap = Math.abs(Date.parse(o.Start.replace(' ', 'T') + '+08:00') - S.savedAt) / 60000; c.ok('Start is now', gap < 6, `${o.Start}, ${gap.toFixed(1)} minutes from saving`);
  await c.lines(MO, S.mo, 'Components', [{'Product': G.top, 'To Consume': 5, 'Unit': 'Units'}, {'Product': G.leg, 'To Consume': 20, 'Unit': 'Units'}, {'Product': G.screw, 'To Consume': 80, 'Unit': 'Units'}, {'Product': G.varnish, 'To Consume': 1250, 'Unit': 'ml'}], {exact: true, secs: 60}); await ems.open(MO, S.mo); await c.form({'State': 'Draft', 'Source': N.order});
}, {limit: 240});
await T.step(3, async c => {
  if ((await api.get(MO, T.need('mo'), ['State'])).State === 'Draft') { S.stock1 = await stock(); await ems.open(MO, S.mo); await press(c, 'Confirm'); } await c.until(MO, S.mo, {'State': 'Confirmed', 'MO Readiness': 'Ready'}, 120);
  await ems.reload(); c.ok('the button Confirm is gone', !(await ems.buttons()).some(b => b.name === 'Confirm'), (await ems.buttons()).map(b => b.name).join(', '));
  const a = await api.related(MO, S.mo, 'Components Transfer', ['Status']), b = await api.related(MO, S.mo, 'Finished Products Transfer', ['Status']); c.eq('components transfers', a.length, 1); c.eq('finished products transfers', b.length, 1); S.out = a[0]?._rowid; S.in = b[0]?._rowid;
  await c.until('Transfers', T.need('out'), {'Status': 'Ready', 'Source Location': 'WH/Stock'}, 60); await c.lines('Transfers', S.out, 'Operations', [{'Product': G.top, 'Demand': 5, 'Quantity': 5}, {'Product': G.leg, 'Demand': 20, 'Quantity': 20}, {'Product': G.screw, 'Demand': 80, 'Quantity': 80}, {'Product': G.varnish, 'Demand': 1250, 'Quantity': 1250, 'Unit': 'ml'}], {exact: true, secs: 60});
  await c.lines('Transfers', T.need('in'), 'Operations', [{'Product': G.table, 'Demand': 5}], {exact: true, secs: 60});
  await moved(c, 'Free To Use', S.stock1, 'free', {top: -5, leg: -20, screw: -80, varnish: -1.25}); await moved(c, 'On Hand', S.stock1, 'on', {top: 0, leg: 0, screw: 0, varnish: 0, table: 0}, 10);
}, {limit: 300});
await T.step(4, async c => {
  await c.lines(MO, T.need('mo'), 'Work Orders', [{'Work Order': G.cutOp, 'Expected Duration': 90, 'Status': 'Ready'}, {'Work Order': G.asmOp, 'Expected Duration': 160, 'Status': 'Waiting Another Operation'}], {exact: true, secs: 60}); for (const w of await api.related(MO, S.mo, 'Work Orders', [])) await c.until('Work Orders', w._rowid, {'Quantity': 5}, 30);
  const l = await c.lines(MO, S.mo, 'By-Products', [{'By-product': G.offcut}], {exact: true, secs: 60}); await c.until('By-products', l[0]._rowid, {'To Produce': 5}, 40); await ems.open(MO, S.mo); c.eq('by-products on the screen', (await poll(() => ems.rows('By-Products'), v => v && v.length, 25) || []).map(r => r['By-product']).join(','), G.offcut);
}, {limit: 200});
await T.step(5, async c => { const want = {'Planned Cost of Components': 443, 'Planned Cost of Operations': 295, 'Planned Extra Cost': 15, 'Planned Cost': 753, 'Real Cost': zero}; await c.until(MO, T.need('mo'), want, 60); await ems.open(MO, S.mo); await c.form(want); }, {limit: 200});
await T.step(6, async c => {
  await ems.open(MO, T.need('mo')); for (const f of ['Product', 'Bill of Material', 'Quantity To Produce', 'Unit', 'Operation Type', 'Components Location', 'Finished Products Location']) c.eq(`${f} is closed`, await closed(f), true); for (const f of ['Start', 'Deadline', 'Responsible', 'Source']) c.eq(`${f} is closed`, await closed(f, 1), false);
}, {limit: 200});

// ═══ part 2
const OWN = process.mainModule.require(path.join(L.ROOT, 'tests/mrp/_own.js'));
const B = OWN.of(T, S), G = B.names, N = S.names, MO = 'Manufacturing Orders', WO = 'Work Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, stamp = x => Date.parse(String(x || '').replace(' ', 'T') + '+08:00');
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const time = id => api.related(WO, id, 'Time', ['Start Date', 'End Date', 'Duration', 'Loss Reason', 'User']);
// a button of a work order: press, wait for the status; the same user may not press twice within five seconds
const work = async (c, id, name, want) => { await sleep(5500); await ems.open(WO, id); await press(c, name); return c.until(WO, id, want, 90); };
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(15000); await n.screenshot({path: `${ems.dir}/${T.id}-print.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await (await w).saveAs(f);
    return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
const wos = async () => { const l = await poll(() => api.related(MO, T.need('mo'), 'Work Orders', ['Work Order']), v => v && v.length > 1, 60); S.cut = l.find(x => x['Work Order'] === G.cutOp)._rowid; S.asm = l.find(x => x['Work Order'] === G.asmOp)._rowid; };
await T.step(7, async c => {
  await wos(); let st = (await api.get(WO, S.cut, ['Status'])).Status;
  if (st === 'Ready') {
    await work(c, S.cut, 'Start', {'Status': 'In Progress', 'Working Since': /\d/}); await c.until(MO, S.mo, {'State': 'In Progress'}, 90); await c.until('Work Centers', B.cutting, {'Status': 'In Progress'}, 60); const t = await time(S.cut); c.eq('time lines', t.length, 1); c.eq('its end', t[0]?.['End Date'] || '', '');
    await ems.list('Work Center Time', 'Running'); const r = ((await ems.listRows()) || []).filter(x => x['Manufacturing Order'] === S.number); c.eq('lines of this order in the view Running', r.length, 1); await sleep(62000);
    await work(c, S.cut, 'Pause', {'Working Since': ''}); await poll(() => time(S.cut), v => v && v[0] && v[0]['End Date'], 60); c.ok('the line is closed after Pause', !!(await time(S.cut))[0]['End Date'], JSON.stringify(await time(S.cut)).slice(0, 200));
    await work(c, S.cut, 'Start', {'Status': 'In Progress', 'Working Since': /\d/}); await poll(() => time(S.cut), v => v && v.length === 2, 60); await sleep(62000); await work(c, S.cut, 'Done', {'Status': 'Finished', 'End': /\d/}); await c.until(WO, S.asm, {'Status': 'Ready'}, 60);
  }
  const t = await poll(() => time(S.cut), v => v && v.length === 2 && v.every(x => x['End Date']), 60); c.eq('time lines after Done', t.length, 2); for (const x of t) { c.eq('reason', x['Loss Reason'], 'Fully Productive Time'); const m = (stamp(x['End Date']) - stamp(x['Start Date'])) / 60000; c.ok('minutes of the line fit its start and end (the app counts whole minutes)', Math.abs(num(x.Duration) - m) < 1, `${x.Duration} and ${m.toFixed(2)}`); c.ok('a minute at least', m >= 1, m.toFixed(2)); }
  const real = num((await api.get(WO, S.cut, ['Real Duration']))['Real Duration']), sum = t.reduce((a, x) => a + num(x.Duration), 0); c.ok('Real Duration is the sum of both lines', Math.abs(real - sum) < 0.015, `${real} and ${sum}`); S.cutMinutes = real;
}, {limit: 500});
await T.step(8, async c => {
  await wos(); if ((await api.get(WO, S.asm, ['Status'])).Status === 'Ready') { await work(c, S.asm, 'Start', {'Status': 'In Progress'}); await sleep(62000); await work(c, S.asm, 'Done', {'Status': 'Finished', 'End': /\d/}); }
  const t = await poll(() => time(S.asm), v => v && v.length && v.every(x => x['End Date'] && num(x.Duration)), 60), real = num((await api.get(WO, S.asm, ['Real Duration']))['Real Duration']); c.eq('time lines', t.length, 1); c.ok('Real Duration is its line', Math.abs(real - num(t[0]?.Duration)) < 0.015 && real >= 1, `${real} and ${t[0]?.Duration}`); S.asmMinutes = real;
  await ems.open(WO, S.asm); for (const f of ['Work Center', 'Expected Duration']) c.eq(`${f} of the finished work order is closed`, await Till.fixed(f), true); await c.until(MO, S.mo, {'State': 'To Close'}, 90); await ems.open(MO, S.mo); await c.form({'State': 'To Close'}); c.eq('Start of the order is closed', await Till.fixed('Start'), true);
}, {limit: 300});
await T.step(9, async c => {
  await ems.open(MO, T.need('mo')); const p = await printed('Production Order'); c.saw(p.slice(0, 900)); for (const [l, w] of [['number', S.number], ['product', G.table], ['5 units', /\b5(\.0+)?\s*Units/], ['table tops', G.top], ['legs', G.leg], ['screws', G.screw], ['varnish', G.varnish], ['quantities', /1,?250(\.0+)?\s*ml/], ['cutting', G.cutOp], ['assembly', G.asmOp], ['minutes of the cutting', /\b90(\.0+)?\b/], ['minutes of the assembly', /\b160(\.0+)?\b/]]) c.ok(l + ' stands on the page', w instanceof RegExp ? w.test(p) : p.includes(w), String(w));
}, {limit: 200});
await T.step(10, async c => {
  if (!S.labels) { await ems.open(MO, T.need('mo')); await press(c, 'Print Labels'); S.labels = await born(MO, S.mo, 'Labels'); }
  const l = await poll(() => api.related(MO, S.mo, 'Labels', []), v => v && v.length, 60); c.eq('label prints', l.length, 1); await c.until('Label Prints', T.need('labels'), {'Label File': /\w/}, 90); const f = await api.get('Label Prints', S.labels, ['Labels Of', 'Quantity to Print', 'Format', 'Copies', 'Products', 'Manufacturing Order', 'Label File', 'Message']); c.saw(`${f.Name}, ${f.Format}, file ${(String(f['Label File']).match(/originalFilename\\*":\\*"([^"\\]*)/) || [])[1]}`); c.eq('product of the labels', f.Products, G.table); c.eq('number of labels', f.Copies, 5);
}, {limit: 200});

// ═══ part 3
const OWN = process.mainModule.require(path.join(L.ROOT, 'tests/mrp/_own.js'));
const B = OWN.of(T, S), G = B.names, N = S.names, MO = 'Manufacturing Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, cents = x => Math.round(x * 100) / 100;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
// may a person not change this field now? A person field is open when it offers to add or take off somebody
const closed = async (f, secs) => { const { loc } = await ems.item(f); return await loc.locator('.customFormControlUser').count() ? !(await loc.locator('.controlAddButton, .tagDel').count()) : Till.fixed(f, secs); };
const stock = async () => { const o = {}; await Promise.all(['top', 'leg', 'screw', 'varnish', 'offcut', 'table'].map(async k => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': B[k + 'V']}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
const moved = async (c, label, was, field, want, secs = 90) => { let d = {}; await poll(async () => { const now = await stock(); d = {}; for (const k of Object.keys(want)) d[k] = Math.round((now[k][field] - was[k][field]) * 1e4) / 1e4; return Object.keys(want).every(k => Math.abs(d[k] - want[k]) < 0.0051); }, v => v === true, secs); for (const k of Object.keys(want)) c.eq(`${label}: ${k}`, d[k], want[k]); };
const moreMenu = async () => { const b = ems.page.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last(); await b.click(); await sleep(900); const t = await ems.page.locator('.hap-dropdown:visible, .hap-popover:visible, .Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts(); await ems.page.mouse.click(700, 12); await sleep(300); return t.join(' | ').replace(/\s+/g, ' '); };
await T.step(11, async c => {
  if ((await api.get(MO, T.need('mo'), ['State'])).State !== 'Done') { S.stock2 = await stock(); await ems.open(MO, S.mo); await press(c, 'Produce All'); } await c.until(MO, S.mo, {'State': 'Done', 'End': /\d/, 'Quantity Producing': 5}, 150); S.doneAt = S.doneAt || Date.now();
  for (const t of ['Components Transfer', 'Finished Products Transfer', 'By-Products Transfer']) { const id = await born(MO, S.mo, t); c.ok(`${t} is there`, !!id, id); if (id) await c.until('Transfers', id, {'Status': 'Done'}, 90); if (/^By/.test(t)) S.byIn = id; }
  await moved(c, 'On Hand', T.need('stock2'), 'on', {table: 5, offcut: 5, top: -5, leg: -20, screw: -80, varnish: -1.25});
}, {limit: 300});
await T.step(12, async c => {
  const oper = T.need('cutMinutes') / 60 * 90 + T.need('asmMinutes') / 60 * 60, real = 443 + oper + 15; await c.until(MO, T.need('mo'), {'Real Cost of Components': 443, 'Real Cost of Operations': cents(oper), 'Real Extra Cost': 15, 'Real Cost': cents(real)}, 90); await ems.open(MO, S.mo); await c.form({'Real Cost of Components': 443, 'Real Cost of Operations': cents(oper), 'Real Extra Cost': 15, 'Real Cost': cents(real)});
  const m = await poll(() => api.related(MO, S.mo, 'Finished Products', ['Product', 'Quantity', 'Value', 'Value Description']), v => v && v.length, 60), f = m.find(x => x.Product === G.table) || {}, own = f._rowid ? await poll(() => api.get('Stock Moves', f._rowid, ['Value', 'Value Description', 'Unit Cost']), v => v && /by-product/i.test(v['Value Description'] || ''), 120) : {}; c.saw(JSON.stringify(own).slice(0, 500));
  c.ok('the five tables carry 90 % of Real Cost', Math.abs(num(own.Value) - real * 0.9) < 0.011, `${own.Value}, 90 % is ${(real * 0.9).toFixed(3)}`); c.ok('the text says that by-products take 10 %', /10(\.0+)?\s*%/.test(own['Value Description'] || '') && /by-product/i.test(own['Value Description'] || ''), own['Value Description']);
}, {limit: 200});
await T.step(13, async c => {
  while (Date.now() < T.need('doneAt') + 6.2 * 60000) await sleep(5000);
  await ems.open(MO, T.need('mo')); for (const f of ['Source', 'Deadline', 'Responsible', 'Start', 'Product', 'Quantity Producing', 'Quantity To Produce']) c.eq(`${f} is closed`, await closed(f), true);
  c.eq('buttons left', (await ems.buttons()).map(b => b.name).sort().join(', '), 'Duplicate, Print Labels'); const m = await moreMenu(); c.ok('the menu was read', /Copy ID/i.test(m), m); c.not('no Delete in the menu', m, 'Delete');
  await ems.openRow('Components', 1); const keep = ems.cur; ems.cur = L.wsMeta('Manufacturing Components'); try { c.eq('To Consume of a component is closed', await Till.fixed('To Consume'), true); } finally { ems.cur = keep; } await ems.closeRow();
}, {limit: 600});
