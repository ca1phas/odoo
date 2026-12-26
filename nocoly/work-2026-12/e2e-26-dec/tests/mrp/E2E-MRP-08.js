// ═══ part 1
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
S.names = S.names || {shift: T.name('Day shift'), saw: T.name('Saw'), bench: T.name('Bench'), plank: T.name('Shelf Plank'), bookcase: T.name('Bookcase'), bom: T.name('BOM-BOOKCASE'), sawOp: T.name('Saw the planks'), benchOp: T.name('Screw the bookcase'), parts: T.name('bookcase parts'), order1: T.name('bookcases 1'), order2: T.name('bookcases 2'), reason: T.name('Blade change'), worn: T.name('blade worn')}; const N = S.names, goods = {plank: S.plankV, bookcase: S.bookcaseV}, WC = 'Work Centers', TIME = 'Work Center Time';
// planned Monday = the first Monday at least 3 days after the day of this run, planned Tuesday the day after
if (!S.mon) { let i = 3; while (new Date(T.day(i) + 'T00:00:00Z').getUTCDay() !== 1) i++; S.mon = T.day(i); S.tue = T.day(i + 1); } const M = S.mon, U = S.tue, at = (d, t) => new RegExp(`^${d} ${t}`);
// the two work orders of an order: S.o1Saw, S.o1Bench, …
const wos = async (c, key) => { const l = await poll(() => api.related(MO, S[key], 'Work Orders', ['Work Order']), v => v && v.length > 1, 90) || []; c.eq(`work orders of ${key}`, l.map(x => x['Work Order']).sort().join(', '), [N.sawOp, N.benchOp].sort().join(', ')); S[key + 'Saw'] = l.find(x => x['Work Order'] === N.sawOp)?._rowid; S[key + 'Bench'] = l.find(x => x['Work Order'] === N.benchOp)?._rowid; };
const planned = async (c, id, d, from, to, more = {}) => c.until(WO, id, {'Planned Start': at(d, from), 'Planned End': at(d, to), ...more}, 90);
const planIt = async (c, key) => { await sleep(5500); await ems.open(MO, T.need(key)); await press(c, 'Plan'); };
const order = async (c, key, q, source) => {
  if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': N.bookcase, 'Quantity To Produce': q, 'Source': source, 'Start': `${M} 09:00`}); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; }
  await c.lines(MO, T.need(key), 'Components', [{'Product': N.plank, 'To Consume': 5 * q}], {exact: true, secs: 90}); if (await state(MO, S[key], 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': 'Confirmed', 'Start': at(M, '09:00')}, 120); await wos(c, key);
};
const work = async (c, id, name, want) => { await sleep(5500); await ems.open(WO, id); await press(c, name); return c.until(WO, id, want, 90); };
const time = id => api.related(WO, id, 'Time', ['Start Date', 'End Date', 'Duration', 'Loss Reason']);
const G = T.from('E2E-MRP-01').names, BM = 'Bills of Materials';
// what stands in WH/Stock of the goods {key: id of the variant} → {key: {on, held, free}}
const stock = async (at = /WH\/Stock/) => { const o = {}; await Promise.all(Object.entries(goods).filter(([, id]) => id).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => at.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// On Hand (or another figure) of the goods in WH/Stock, waited for
const onHand = async (c, want, secs = 90, f = 'on') => { const s = await poll(stock, v => v && Object.keys(want).every(k => v[k] && Math.abs(v[k][f] - want[k]) < 0.0051), secs); for (const k of Object.keys(want)) c.eq(`${f === 'on' ? 'On Hand' : f} of ${k}`, s[k]?.[f], want[k]); };
// Inventory › Transfers › New, Shah Alam: Receipts, into WH/Stock, then Mark as To Do and Validate; lines = [[name, quantity], …]
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.rec(TR, T.need(key), {'Operation Type': 'Shah Alam: Receipts', 'Destination Location': 'WH/Stock', 'Source Document': source}); await c.lines(TR, S[key], 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// a product of this flow in the category Workshop; its variant is waited for
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) goods[key] = S[key + 'V'] = l[0]._rowid; };
// a bill of materials: head, components [[name, quantity], …], operations [{…}, …]
const bill = async (c, key, name, ref, components, operations = [], more = {}) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill({'Product': name, 'Reference': ref, ...more}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); const r = await ems.submit(); c.saved(`bill ${ref}`, r); S[key] = r.rowId; }
  const have = (await api.related(BM, T.need(key), 'Components', ['Component'])).map(r => r.Component), ops = (await api.related(BM, S[key], 'Operations', ['Operation'])).map(r => r.Operation); if (components.some(([p]) => !have.includes(p)) || operations.some(o => !ops.includes(o.Operation))) await ems.open(BM, S[key]);
  for (const [p, q] of components) if (!have.includes(p)) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) if (!ops.includes(o.Operation)) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o));
  await c.rec(BM, S[key], {'Product': name, 'Reference': ref, 'Quantity': 1, 'Unit': 'Units', 'Active': 'on', 'BoM Type': 'Manufacture this product', ...more}); await c.lines(BM, S[key], 'Components', components.map(([p, q, u]) => ({'Component': p, 'Quantity': q, 'Unit': u || 'Units'})), {exact: true, secs: 40});
};
await T.step(1, async c => {
  if (!S.shift) { await ems.startNew('Working Schedules', 'Working Schedules'); await ems.fill({'Name': N.shift}); for (const d of ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']) for (const [a, b, h] of [['09:00', '12:00', 3], ['13:00', '18:00', 5]]) await ems.addRow('Working Hours', {'Day of Week': d, 'Hours': h, 'Work from': a, 'Work to': b}); const r = await ems.submit(); c.saved('schedule', r); S.shift = r.rowId; }
  await c.until('Working Schedules', T.need('shift'), {'Hours per Week': 40, 'Days per Week': 5}, 90); const l = await api.related('Working Schedules', S.shift, 'Working Hours', ['Day of Week', 'Hours', 'Work from', 'Work to']); c.eq('lines', l.length, 10); c.eq('Friday', l.filter(r => r['Day of Week'] === 'Friday').map(r => `${r['Work from'].slice(0, 5)}-${r['Work to'].slice(0, 5)} ${num(r.Hours)}`).sort().join(', '), '09:00-12:00 3, 13:00-18:00 5');
  for (const [k, setup, clean] of [['saw', 10, 5], ['bench', 5, 5]]) { if (!S[k]) { const r = await ems.create(WC, {'Work Center': N[k], 'Cost per hour': 60, 'Setup Time': setup, 'Cleanup Time': clean, 'Working Hours': N.shift}, WC); c.saved(N[k], r); S[k] = r.rowId; } await c.until(WC, S[k], {'Setup Time': setup, 'Cleanup Time': clean, 'Cost per hour': 60, 'Working Hours': N.shift, 'Status': 'Normal'}, 60); await ems.open(WC, S[k]); await c.form({'Working Hours': N.shift, 'Status': 'Normal'}); }
}, {limit: 480});
await T.step(2, async c => {
  await product(c, 'plank', {'Cost': 12, 'Purchase': 'on'}); await product(c, 'bookcase', {}); await bill(c, 'bom', N.bookcase, N.bom, [[N.plank, 5]], [{'Operation': N.sawOp, 'Work Center': N.saw, 'Sequence': 10, 'Manual Duration': 18}, {'Operation': N.benchOp, 'Work Center': N.bench, 'Sequence': 20, 'Manual Duration': 30}]);
  await c.lines(BM, S.bom, 'Operations', [{'Operation': N.sawOp, 'Work Center': N.saw, 'Sequence': 10, 'Manual Duration': 18}, {'Operation': N.benchOp, 'Work Center': N.bench, 'Sequence': 20, 'Manual Duration': 30}], {exact: true, secs: 30}); await receive(c, 'receipt', N.parts, [[N.plank, 40]]); await onHand(c, {plank: 40});
}, {limit: 480});
await T.step(3, async c => {
  c.saw(`planned Monday ${M}`); await order(c, 'o1', 5, N.order1); if (!(await state(WO, S.o1Saw, 'Planned Start'))) await planIt(c, 'o1'); await planned(c, S.o1Saw, M, '09:00', '10:45', {'Expected Duration': 105, 'Status': 'Ready'}); await planned(c, S.o1Bench, M, '10:45', '14:25', {'Expected Duration': 160, 'Status': 'Waiting Another Operation'});
  await ems.open(MO, S.o1); c.ok('Unplan is offered', (await ems.buttons()).some(b => b.name === 'Unplan' && b.enabled), (await ems.buttons()).filter(b => b.enabled).map(b => b.name).join(', '));
}, {limit: 400});
await T.step(4, async c => { await order(c, 'o2', 3, N.order2); if (!(await state(WO, S.o2Saw, 'Planned Start'))) await planIt(c, 'o2'); await planned(c, S.o2Saw, M, '10:45', '11:54', {'Expected Duration': 69}); await planned(c, S.o2Bench, M, '14:25', '16:05', {'Expected Duration': 100}); await planned(c, S.o1Saw, M, '09:00', '10:45'); }, {limit: 400});

// ═══ part 2
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
S.names = S.names || {shift: T.name('Day shift'), saw: T.name('Saw'), bench: T.name('Bench'), plank: T.name('Shelf Plank'), bookcase: T.name('Bookcase'), bom: T.name('BOM-BOOKCASE'), sawOp: T.name('Saw the planks'), benchOp: T.name('Screw the bookcase'), parts: T.name('bookcase parts'), order1: T.name('bookcases 1'), order2: T.name('bookcases 2'), reason: T.name('Blade change'), worn: T.name('blade worn')}; const N = S.names, goods = {plank: S.plankV, bookcase: S.bookcaseV}, WC = 'Work Centers', TIME = 'Work Center Time';
// planned Monday = the first Monday at least 3 days after the day of this run, planned Tuesday the day after
if (!S.mon) { let i = 3; while (new Date(T.day(i) + 'T00:00:00Z').getUTCDay() !== 1) i++; S.mon = T.day(i); S.tue = T.day(i + 1); } const M = S.mon, U = S.tue, at = (d, t) => new RegExp(`^${d} ${t}`);
// the two work orders of an order: S.o1Saw, S.o1Bench, …
const wos = async (c, key) => { const l = await poll(() => api.related(MO, S[key], 'Work Orders', ['Work Order']), v => v && v.length > 1, 90) || []; c.eq(`work orders of ${key}`, l.map(x => x['Work Order']).sort().join(', '), [N.sawOp, N.benchOp].sort().join(', ')); S[key + 'Saw'] = l.find(x => x['Work Order'] === N.sawOp)?._rowid; S[key + 'Bench'] = l.find(x => x['Work Order'] === N.benchOp)?._rowid; };
const planned = async (c, id, d, from, to, more = {}) => c.until(WO, id, {'Planned Start': at(d, from), 'Planned End': at(d, to), ...more}, 90);
const planIt = async (c, key) => { await sleep(5500); await ems.open(MO, T.need(key)); await press(c, 'Plan'); };
const order = async (c, key, q, source) => {
  if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': N.bookcase, 'Quantity To Produce': q, 'Source': source, 'Start': `${M} 09:00`}); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; }
  await c.lines(MO, T.need(key), 'Components', [{'Product': N.plank, 'To Consume': 5 * q}], {exact: true, secs: 90}); if (await state(MO, S[key], 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': 'Confirmed', 'Start': at(M, '09:00')}, 120); await wos(c, key);
};
const work = async (c, id, name, want) => { await sleep(5500); await ems.open(WO, id); await press(c, name); return c.until(WO, id, want, 90); };
const time = id => api.related(WO, id, 'Time', ['Start Date', 'End Date', 'Duration', 'Loss Reason']);
const G = T.from('E2E-MRP-01').names, BM = 'Bills of Materials';
// what stands in WH/Stock of the goods {key: id of the variant} → {key: {on, held, free}}
const stock = async (at = /WH\/Stock/) => { const o = {}; await Promise.all(Object.entries(goods).filter(([, id]) => id).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => at.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// On Hand (or another figure) of the goods in WH/Stock, waited for
const onHand = async (c, want, secs = 90, f = 'on') => { const s = await poll(stock, v => v && Object.keys(want).every(k => v[k] && Math.abs(v[k][f] - want[k]) < 0.0051), secs); for (const k of Object.keys(want)) c.eq(`${f === 'on' ? 'On Hand' : f} of ${k}`, s[k]?.[f], want[k]); };
// Inventory › Transfers › New, Shah Alam: Receipts, into WH/Stock, then Mark as To Do and Validate; lines = [[name, quantity], …]
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.rec(TR, T.need(key), {'Operation Type': 'Shah Alam: Receipts', 'Destination Location': 'WH/Stock', 'Source Document': source}); await c.lines(TR, S[key], 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// a product of this flow in the category Workshop; its variant is waited for
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) goods[key] = S[key + 'V'] = l[0]._rowid; };
// a bill of materials: head, components [[name, quantity], …], operations [{…}, …]
const bill = async (c, key, name, ref, components, operations = [], more = {}) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill({'Product': name, 'Reference': ref, ...more}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); const r = await ems.submit(); c.saved(`bill ${ref}`, r); S[key] = r.rowId; }
  const have = (await api.related(BM, T.need(key), 'Components', ['Component'])).map(r => r.Component), ops = (await api.related(BM, S[key], 'Operations', ['Operation'])).map(r => r.Operation); if (components.some(([p]) => !have.includes(p)) || operations.some(o => !ops.includes(o.Operation))) await ems.open(BM, S[key]);
  for (const [p, q] of components) if (!have.includes(p)) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) if (!ops.includes(o.Operation)) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o));
  await c.rec(BM, S[key], {'Product': name, 'Reference': ref, 'Quantity': 1, 'Unit': 'Units', 'Active': 'on', 'BoM Type': 'Manufacture this product', ...more}); await c.lines(BM, S[key], 'Components', components.map(([p, q, u]) => ({'Component': p, 'Quantity': q, 'Unit': u || 'Units'})), {exact: true, secs: 40});
};
// the events of the calendar view Planning whose text holds the word: ['2027-01-04 09:00-10:45', …]; the times are read from where the box stands, to 5 minutes
const calendar = async (word, day) => { const p = ems.page; await ems.list(WO, 'Planning'); await p.locator('.fc-timeGridWeek-button').first().waitFor({timeout: 25000}); await p.locator('.fc-timeGridWeek-button').first().click(); await ems.idle(600, 6000); await p.locator('.fc-today-button').first().click().catch(() => {}); await ems.idle(500, 5000);
  for (let k = 0; k < 4; k++) { if (await p.locator(`.fc-timegrid-col[data-date="${day}"]`).count()) break; await p.locator('.fc-next-button').first().click(); await ems.idle(700, 6000); } await sleep(1500);
  return (await p.evaluate(w => { const lanes = [...document.querySelectorAll('.fc-timegrid-slot-lane[data-time]')]; if (!lanes.length) return []; const b = lanes[0].getBoundingClientRect(), clock = y => { const m = Math.round((y - b.top) / b.height * 30 / 5) * 5; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
    return [...document.querySelectorAll('.fc-event')].filter(e => e.innerText.replace(/\s+/g, ' ').includes(w)).map(e => { const r = e.getBoundingClientRect(), day = (e.closest('[data-date]') || document.createElement('i')).getAttribute('data-date'); return e.closest('.fc-timegrid-col') ? `${day} ${clock(r.top)}-${clock(r.bottom + 1)}` : `${day} whole day`; }); }, word)).sort(); };
await T.step(5, async c => {
  await ems.list(WO, 'Open Work Orders'); for (const [op, center] of [[N.sawOp, N.saw], [N.benchOp, N.bench]]) { const r = ((await ems.listRows(op)) || []).filter(x => Object.values(x).includes(op)); c.eq(`rows of ${op}`, r.length, 2); c.ok(`they stand under ${center}`, r.every(x => Object.values(x).includes(center)), JSON.stringify(r).slice(0, 200)); c.ok('none is finished or cancelled', r.every(x => !/Finished|Cancelled/.test(Object.values(x).join(' '))), r.map(x => x.Status).join(', ')); }
  c.eq('sawing in the calendar', (await calendar(N.sawOp, M)).join(', '), `${M} 09:00-10:45, ${M} 10:45-11:55`); c.eq('screwing in the calendar', (await calendar(N.benchOp, M)).join(', '), `${M} 10:45-14:25, ${M} 14:25-16:05`);
}, {limit: 240});
await T.step(6, async c => {
  if (!S.moved) { await c.rec(MO, T.need('o1'), {'State': 'Confirmed'}); c.saved('Start is Tuesday', await ems.edit(MO, S.o1, {'Start': `${U} 09:00`}, MO)); await c.until(MO, S.o1, {'Start': at(U, '09:00')}, 60); for (const f of ['Components Transfer', 'Finished Products Transfer']) await c.until(TR, await born(MO, S.o1, f), {'Scheduled Date': U, 'Status': /Ready|Waiting/}, 90); for (const k of ['o1Saw', 'o1Bench']) await c.until(WO, S[k], {'Planned Start': '', 'Planned End': ''}, 90); S.moved = 1; }
  if (!(await state(WO, S.o1Saw, 'Planned Start'))) await planIt(c, 'o1'); await planned(c, S.o1Saw, U, '09:00', '10:45'); await planned(c, S.o1Bench, U, '10:45', '14:25'); await planned(c, S.o2Bench, M, '14:25', '16:05');
}, {limit: 330});
await T.step(7, async c => {
  if (!S.reason) { const r = await ems.create('Productivity Losses', {'Blocking Reason': N.reason, 'Category': 'Availability', 'Is a Blocking Reason': 'on'}, 'Productivity Losses'); c.saved('the reason', r); S.reason = r.rowId; }
  if (await state(WC, T.need('saw')) !== 'Blocked') {
    if (await state(WO, T.need('o1Saw')) !== 'In Progress') { await work(c, S.o1Saw, 'Start', {'Status': 'In Progress', 'Working Since': /\d/}); await c.until(WC, S.saw, {'Status': 'In Progress'}, 60); await sleep(115000); }
    await ems.open(WC, S.saw); await ems.press('Block', {confirm: false}); c.refused('Block without a reason', await ems.submit(), /Please fill in Blocking Reason/i); await c.rec(WC, S.saw, {'Status': 'In Progress'}); await ems.fill({'Blocking Reason': N.reason, 'Blocking Description': N.worn}); c.saved('Block', await ems.submit());
  }
  await c.until(WC, S.saw, {'Status': 'Blocked'}, 90); await ems.open(WC, S.saw); await c.form({'Status': 'Blocked'}); const w = await c.until(WO, S.o1Saw, {'Working Since': '', 'Real Duration': x => num(x) >= 1.9 && num(x) < 6}, 90); S.minutes = num(w['Real Duration']); c.saw(`minutes so far: ${S.minutes}`);
  const l = await poll(() => api.find(TIME, '', ['Work Center', 'Work Order', 'Loss Reason', 'User', 'Description', 'Start Date', 'End Date'], {where: {'Work Center': S.saw}}), v => v && v.some(r => r['Loss Reason'] === N.reason), 60) || [], b = l.find(r => r['Loss Reason'] === N.reason) || {}; c.eq('user of the blocking line', b.User, ME); c.eq('its description', b.Description, N.worn); c.eq('its end', b['End Date'] || '', ''); c.eq('its work order', b['Work Order'] || '', '');
  await ems.list(TIME, 'Blocked'); const r = ((await ems.listRows(N.saw)) || []).filter(x => Object.values(x).includes(N.saw)); c.eq('lines of the saw in the view Blocked', r.length, 1);
}, {limit: 480});

// ═══ part 3
const MO = 'Manufacturing Orders', WO = 'Work Orders', TR = 'Transfers', SO = 'Orders', ME = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow told the user since a moment: the lines that carry every word of `words`, waited for
const told = async (wf, since, words, secs = 90) => { let l = []; for (const t0 = Date.now(); ; await sleep(3000)) { const o = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/said.py', ['--wf', wf, '--since', since], {maxBuffer: 2e7}).toString().trim(); l = o.split('\n').filter(x => words.every(w => x.includes(w)) && !/\| running \|/.test(x)); if (l.length || Date.now() - t0 > secs * 1000) return l.join('\n') || 'no message: ' + o.slice(-200); } };
S.names = S.names || {shift: T.name('Day shift'), saw: T.name('Saw'), bench: T.name('Bench'), plank: T.name('Shelf Plank'), bookcase: T.name('Bookcase'), bom: T.name('BOM-BOOKCASE'), sawOp: T.name('Saw the planks'), benchOp: T.name('Screw the bookcase'), parts: T.name('bookcase parts'), order1: T.name('bookcases 1'), order2: T.name('bookcases 2'), reason: T.name('Blade change'), worn: T.name('blade worn')}; const N = S.names, goods = {plank: S.plankV, bookcase: S.bookcaseV}, WC = 'Work Centers', TIME = 'Work Center Time';
// planned Monday = the first Monday at least 3 days after the day of this run, planned Tuesday the day after
if (!S.mon) { let i = 3; while (new Date(T.day(i) + 'T00:00:00Z').getUTCDay() !== 1) i++; S.mon = T.day(i); S.tue = T.day(i + 1); } const M = S.mon, U = S.tue, at = (d, t) => new RegExp(`^${d} ${t}`);
// the two work orders of an order: S.o1Saw, S.o1Bench, …
const wos = async (c, key) => { const l = await poll(() => api.related(MO, S[key], 'Work Orders', ['Work Order']), v => v && v.length > 1, 90) || []; c.eq(`work orders of ${key}`, l.map(x => x['Work Order']).sort().join(', '), [N.sawOp, N.benchOp].sort().join(', ')); S[key + 'Saw'] = l.find(x => x['Work Order'] === N.sawOp)?._rowid; S[key + 'Bench'] = l.find(x => x['Work Order'] === N.benchOp)?._rowid; };
const planned = async (c, id, d, from, to, more = {}) => c.until(WO, id, {'Planned Start': at(d, from), 'Planned End': at(d, to), ...more}, 90);
const planIt = async (c, key) => { await sleep(5500); await ems.open(MO, T.need(key)); await press(c, 'Plan'); };
const order = async (c, key, q, source) => {
  if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': N.bookcase, 'Quantity To Produce': q, 'Source': source, 'Start': `${M} 09:00`}); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; }
  await c.lines(MO, T.need(key), 'Components', [{'Product': N.plank, 'To Consume': 5 * q}], {exact: true, secs: 90}); if (await state(MO, S[key], 'State') === 'Draft') { await sleep(3000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'State': 'Confirmed', 'Start': at(M, '09:00')}, 120); await wos(c, key);
};
const work = async (c, id, name, want) => { await sleep(5500); await ems.open(WO, id); await press(c, name); return c.until(WO, id, want, 90); };
const time = id => api.related(WO, id, 'Time', ['Start Date', 'End Date', 'Duration', 'Loss Reason']);
const G = T.from('E2E-MRP-01').names, BM = 'Bills of Materials';
// what stands in WH/Stock of the goods {key: id of the variant} → {key: {on, held, free}}
const stock = async (at = /WH\/Stock/) => { const o = {}; await Promise.all(Object.entries(goods).filter(([, id]) => id).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Reserved', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => at.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), held: sum('Reserved'), free: sum('Free To Use')}; })); return o; };
// On Hand (or another figure) of the goods in WH/Stock, waited for
const onHand = async (c, want, secs = 90, f = 'on') => { const s = await poll(stock, v => v && Object.keys(want).every(k => v[k] && Math.abs(v[k][f] - want[k]) < 0.0051), secs); for (const k of Object.keys(want)) c.eq(`${f === 'on' ? 'On Hand' : f} of ${k}`, s[k]?.[f], want[k]); };
// Inventory › Transfers › New, Shah Alam: Receipts, into WH/Stock, then Mark as To Do and Validate; lines = [[name, quantity], …]
const receive = async (c, key, source, lines) => {
  if (!S[key]) { await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': source}); await ems.idle(500, 4000); for (const [p, q] of lines) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S[key] = r.rowId; }
  await c.rec(TR, T.need(key), {'Operation Type': 'Shah Alam: Receipts', 'Destination Location': 'WH/Stock', 'Source Document': source}); await c.lines(TR, S[key], 'Operations', lines.map(([p, q]) => ({'Product': p, 'Demand': q})), {exact: true, secs: 30});
  if (await state(TR, S[key]) === 'Draft') { await ems.open(TR, S[key]); await press(c, 'Mark as To Do'); } await c.until(TR, S[key], {'Status': /Ready|Done/}, 90); if (await state(TR, S[key]) !== 'Done') { await sleep(5000); await ems.open(TR, S[key]); await press(c, 'Validate'); } await c.until(TR, S[key], {'Status': 'Done'}, 120);
};
// a product of this flow in the category Workshop; its variant is waited for
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', {'Name': S.names[key], 'Category': G.category, 'Track Inventory': 'on', ...v}, 'Products'); c.saved(S.names[key], r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': S.names[key]}], {secs: 90}); if (l[0]) goods[key] = S[key + 'V'] = l[0]._rowid; };
// a bill of materials: head, components [[name, quantity, unit], …] and operations [{…}, …] typed in the new form and saved together, as a person does it
const bill = async (c, key, name, ref, components, operations = [], more = {}) => {
  if (!S[key]) { await ems.startNew(BM, BM); await ems.fill({'Product': name, 'Reference': ref, ...more}); await poll(() => ems.value('Unit'), v => /Units/.test(v || ''), 25); for (const [p, q] of components) c.saved(`component ${p}`, await ems.addRow('Components', {'Component': p, 'Quantity': q})); for (const o of operations) c.saved(`operation ${o.Operation}`, await ems.addRow('Operations', o)); const r = await ems.submit(); c.saved(`bill ${ref}`, r); S[key] = r.rowId; }
  await c.until(BM, T.need(key), {'Product': name, 'Reference': ref, 'Quantity': 1, 'Unit': 'Units', 'Active': 'on', 'BoM Type': 'Manufacture this product', ...more}, 30); await c.lines(BM, S[key], 'Components', components.map(([p, q, u]) => ({'Component': p, 'Quantity': q, 'Unit': u || 'Units'})), {exact: true, secs: 40}); if (operations.length) await c.lines(BM, S[key], 'Operations', operations, {exact: true, secs: 40});
};
await T.step(8, async c => {
  await c.rec(WC, T.need('saw'), {'Status': 'Blocked'}); const fields = ['Status', 'Real Duration', 'Working Since', 'Start', 'End'], was = await api.get(WO, T.need('o1Saw'), fields), lines = (await time(S.o1Saw)).length;
  for (const [name, wf, no, end] of [['Start', '6b29330affa867db91e7097c', 'was not started', 'to start the work order'], ['Done', '6b29332bffa867db91e70a12', 'was not finished', 'to finish the work order']]) {
    const t = now(); await sleep(5500); await ems.open(WO, S.o1Saw); await ems.press(name); const m = await told(wf, t, [N.sawOp]); c.has(`${name}: the message`, m, `${N.sawOp} ${no}: the work center ${N.saw} is blocked. Please unblock the work center ${end}.`); }
  await sleep(8000); const is = await api.get(WO, S.o1Saw, fields); for (const f of fields) c.eq(`${f} as before`, is[f] || '', was[f] || ''); c.eq('time lines as before', (await time(S.o1Saw)).length, lines); await c.rec(WC, S.saw, {'Status': 'Blocked'});
}, {limit: 300});
await T.step(9, async c => {
  if (await state(WC, T.need('saw')) === 'Blocked') { await ems.open(WC, S.saw); await press(c, 'Unblock'); } await c.until(WC, S.saw, {'Status': /^(Normal|In Progress)$/}, 90); await ems.open(WC, S.saw); await c.form({'Status': /^(Normal|In Progress)$/});
  if (await state(WO, S.o1Saw) !== 'Finished') { if (!(await state(WO, S.o1Saw, 'Working Since'))) await work(c, S.o1Saw, 'Start', {'Working Since': /\d/}); await sleep(62000); await work(c, S.o1Saw, 'Done', {'Status': 'Finished', 'End': /\d/}); } await c.until(WO, S.o1Bench, {'Status': 'Ready'}, 60);
  const l = await poll(() => time(S.o1Saw), v => v && v.length === 2 && v.every(r => r['End Date']), 60) || [], worked = l.reduce((a, r) => a + num(r.Duration), 0); c.eq('time lines of the work order', l.length, 2); c.ok('none of them is the blocking line', l.every(r => r['Loss Reason'] !== N.reason), l.map(r => r['Loss Reason']).join(', ')); const w = await api.get(WO, S.o1Saw, ['Real Duration']); c.ok('Real Duration holds the worked minutes only', Math.abs(num(w['Real Duration']) - worked) < 0.06 && num(w['Real Duration']) > num(S.minutes) + 0.9, `${w['Real Duration']} on the work order, ${worked.toFixed(2)} on its lines, ${S.minutes} before the break`);
  const b = (await api.find(TIME, '', ['Loss Reason', 'Work Order', 'Start Date', 'End Date', 'Duration'], {where: {'Work Center': S.saw}})).filter(r => r['Loss Reason'] === N.reason); c.eq('blocking lines', b.length, 1); c.ok('the blocking line is closed and has its minutes', !!b[0]?.['End Date'] && num(b[0]?.Duration) > 0.5, JSON.stringify(b[0] || {}).slice(0, 220)); c.eq('its work order', b[0]?.['Work Order'] || '', '');
}, {limit: 400});
await T.step(10, async c => {
  const was = await api.get(WO, T.need('o1Saw'), ['Planned Start', 'Planned End']); if (!S.replanned) { await ems.open(MO, S.o1); await press(c, 'Unplan'); await c.until(WO, S.o1Bench, {'Planned Start': '', 'Planned End': ''}, 90); await sleep(5000); await c.rec(WO, S.o1Saw, {'Planned Start': at(U, '09:00'), 'Planned End': at(U, '10:45'), 'Status': 'Finished'}); S.replanned = 1; } c.saw(`planned times of the finished work order: ${JSON.stringify(was).slice(0, 90)}`);
  if (!(await state(WO, S.o1Bench, 'Planned Start'))) await planIt(c, 'o1'); await planned(c, S.o1Bench, U, '09:00', '11:40'); await planned(c, S.o1Saw, U, '09:00', '10:45');
}, {limit: 300});
await T.step(11, async c => { if (await state(WO, T.need('o2Bench'), 'Work Center') !== N.saw) { await c.rec(WO, S.o2Bench, {'Expected Duration': 100, 'Work Center': N.bench}); c.saved('another work center', await ems.edit(WO, S.o2Bench, {'Work Center': N.saw}, WO)); } await c.until(WO, S.o2Bench, {'Work Center': N.saw, 'Expected Duration': 105}, 90); await ems.open(WO, S.o2Bench); await c.form({'Expected Duration': 105, 'Work Center': N.saw}); }, {limit: 200});
await T.step(12, async c => {
  for (const k of ['o1', 'o2']) if (await state(MO, T.need(k), 'State') !== 'Done') { await sleep(6000); await ems.open(MO, S[k]); await press(c, 'Produce All'); await c.until(MO, S[k], {'State': 'Done', 'Quantity Producing': k === 'o1' ? 5 : 3}, 150); }
  await onHand(c, {plank: 0, bookcase: 8}); await c.until('Products', S.bookcase, {'On Hand': 8}, 60); for (const [k, m] of [['o1Bench', 160], ['o2Saw', 69], ['o2Bench', 105]]) await c.until(WO, S[k], {'Status': 'Finished', 'Real Duration': m}, 90); await c.rec(WO, S.o1Saw, {'Status': 'Finished', 'Real Duration': x => num(x) < 12});
}, {limit: 420});
