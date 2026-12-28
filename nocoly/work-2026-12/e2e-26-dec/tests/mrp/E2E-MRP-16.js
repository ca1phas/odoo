// ═══ part 1
const OWN = process.mainModule.require(path.join(L.ROOT, 'tests/mrp/_own.js'));
await OWN.make({T, S, ems, api, sleep, log}, '16');
const MO = 'Manufacturing Orders', TR = 'Transfers', WO = 'Work Orders', BM = 'Bills of Materials', SM = 'Stock Moves', UNBUILD = '6b2a005de4b29d3f7d1f9b31', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const G = T ? OWN.of(T, S).names : {}, B = T ? OWN.of(T, S) : {};
const goods = {table: B.tableV, offcut: B.offcutV, top: B.topV, leg: B.legV, screw: B.screwV, varnish: B.varnishV, pad: B.padV};
// stock of the goods in WH/Stock: {key: {on, free}}
const stock = async () => { const o = {}; await Promise.all(Object.entries(goods).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), free: sum('Free To Use')}; })); return o; };
const five = ['top', 'leg', 'screw', 'varnish', 'pad'];
const moved = async (c, label, was, f, want, secs = 90) => { let d = {}; await poll(async () => { const s = await stock(); d = {}; for (const k in want) d[k] = Math.round((s[k][f] - was[k][f]) * 1e4) / 1e4; return Object.keys(want).every(k => Math.abs(d[k] - want[k]) < 0.0051); }, v => v === true, secs); for (const k in want) c.eq(`${label}, ${f}: ${k}`, d[k], want[k]); };
const zeros = Object.fromEntries(five.map(k => [k, 0]));
const draft = async (c, key, q, source, more = {}) => { if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': G.table, 'Quantity To Produce': q, 'Source': source, ...more}); await poll(() => ems.value('Unit'), v => !!v, 20); await ems.idle(500, 4000); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; } await c.lines(MO, S[key], 'Components', [{'Product': G.top}, {'Product': G.leg}, {'Product': G.screw}, {'Product': G.varnish}], {exact: false, secs: 90}); return S[key]; };
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'MO Readiness': 'Ready', 'State': /Confirmed|Progress|Close|Done|Cancel/}, 120); };
const cancel = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Cancelled') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Cancel'); } await c.until(MO, S[key], {'State': 'Cancelled'}, 120); };
const wos = async key => { const l = await poll(() => api.related(MO, S[key], 'Work Orders', ['Work Order', 'Status']), v => v && v.length === 2, 90) || []; return [l.find(x => x['Work Order'] === G.cutOp)?._rowid, l.find(x => x['Work Order'] === G.asmOp)?._rowid]; };
const work = async (c, id, name, want) => { await sleep(6000); await ems.open(WO, id); await press(c, name); return c.until(WO, id, want, 90); };
const times = id => api.related(WO, id, 'Time', ['Start Date', 'End Date', 'Duration']);
const transfers = async key => { const o = []; for (const k of ['Components Transfer', 'Finished Products Transfer', 'By-Products Transfer']) for (const x of await api.related(MO, S[key], k, [])) o.push([k, (await api.get(TR, x._rowid, ['Status'])).Status]); return o; };
const moreMenu = async () => { await ems.page.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); const t = (await ems.page.locator('.hap-dropdown:visible, .hap-popover:visible, .Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts()).join(' | ').replace(/\s+/g, ' '); await ems.page.mouse.click(700, 12); await sleep(400); return t; };
const offered = async () => (await ems.buttons()).map(b => b.name);
const copies = async since => (await api.find(MO, '', ['Reference', 'State', 'Source', 'Creation Time'], {where: {'Product': B.tableV}, pageSize: 100})).filter(r => r['Creation Time'] >= since && !r.Source && r.State !== 'Cancelled');
S.names = S.names || {parts: T.name('parts for one order'), k: T.name('order K'), l: T.name('order L'), m: T.name('order M'), n: T.name('order N'), again: T.name('order L again')}; const N = S.names;
await T.step(1, async c => {
  if (!S.receipt) { if (!S.w0) S.w0 = await stock(); await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': N.parts}); await ems.idle(500, 4000); for (const [p, q] of [[G.top, 3], [G.leg, 12], [G.screw, 48], [G.varnish, 0.75], [G.pad, 20]]) await ems.addRow('Operations', {'Product': p, 'Demand': q}); const r = await ems.submit(); c.saved('receipt', r); S.receipt = r.rowId; }
  if (await state(TR, S.receipt) === 'Draft') { await ems.open(TR, S.receipt); await press(c, 'Mark as To Do'); } await c.until(TR, S.receipt, {'Status': /Ready|Done/}, 90); if (await state(TR, S.receipt) !== 'Done') { await sleep(5000); await ems.open(TR, S.receipt); await press(c, 'Validate'); } await c.until(TR, S.receipt, {'Status': 'Done'}, 120);
  await moved(c, 'received', S.w0, 'on', {top: 3, leg: 12, screw: 48, varnish: 0.75, pad: 20}); S.w1 = await stock(); c.saw('after step 1: ' + JSON.stringify(S.w1));
}, {limit: 400});
await T.step(2, async c => {
  if (S.kmo && await state(MO, S.kmo, 'State') === 'Cancelled') S.kmo = undefined;
  await draft(c, 'kmo', 2, N.k); await sleep(6000); await ems.open(MO, S.kmo); const p = await ems.press('Cancel', {confirm: false}); const txt = JSON.stringify(p); c.ok('the question', /Are you sure you want to cancel this manufacturing order\?/.test(txt), txt.slice(0, 400));
  const b = ems.page.locator('button:visible, .hap-btn:visible').filter({hasText: /^\s*(Discard|Cancel)\s*$/}).last(); c.saw('the flow expected the answer Discard; the platform\'s confirm window calls it ' + await b.innerText()); await b.click(); await sleep(8000);
  await c.rec(MO, S.kmo, {'State': 'Draft'}); await cancel(c, 'kmo'); const t = await transfers('kmo'); c.ok('it never had a transfer', !t.length, JSON.stringify(t));
}, {limit: 300});
await T.step(3, async c => {
  await draft(c, 'lmo', 3, N.l, {'Deadline': T.day(5) + ' 17:00'});
  if (!(await api.related(MO, S.lmo, 'Components', ['Product'])).some(r => r.Product === G.pad)) { await sleep(6000); await ems.open(MO, S.lmo); c.saved('felt pads by hand', await ems.addRow('Components', {'Product': G.pad, 'To Consume': 12})); if (await ems.buttons().then(() => true)) await ems.save().catch(() => {}); }
  await c.lines(MO, S.lmo, 'Components', [{'Product': G.top, 'To Consume': 3}, {'Product': G.leg, 'To Consume': 12}, {'Product': G.screw, 'To Consume': 48}, {'Product': G.varnish, 'To Consume': 750}, {'Product': G.pad, 'To Consume': 12}], {exact: true, secs: 40});
  if (await state(MO, S.lmo, 'State') !== 'Cancelled') { await confirm(c, 'lmo'); await moved(c, 'reserved by order L', S.w1, 'free', {top: -3, leg: -12, screw: -48, varnish: -0.75, pad: -12}); await wos('lmo'); await cancel(c, 'lmo'); }
  const [a, b] = await wos('lmo'); await c.until(WO, a, {'Status': 'Cancelled'}, 90); await c.until(WO, b, {'Status': 'Cancelled'}, 90);
  const t = await poll(() => transfers('lmo'), v => v && v.length && v.every(x => x[1] === 'Cancelled'), 90) || []; c.ok('its transfers are Cancelled', t.length && t.every(x => x[1] === 'Cancelled'), JSON.stringify(t));
  await moved(c, 'after cancel', S.w1, 'free', zeros); await moved(c, 'after cancel', S.w1, 'on', zeros, 20);
}, {limit: 500});

// ═══ part 2
const OWN = process.mainModule.require(path.join(L.ROOT, 'tests/mrp/_own.js'));
const MO = 'Manufacturing Orders', TR = 'Transfers', WO = 'Work Orders', BM = 'Bills of Materials', SM = 'Stock Moves', UNBUILD = '6b2a005de4b29d3f7d1f9b31', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const G = T ? OWN.of(T, S).names : {}, B = T ? OWN.of(T, S) : {};
const goods = {table: B.tableV, offcut: B.offcutV, top: B.topV, leg: B.legV, screw: B.screwV, varnish: B.varnishV, pad: B.padV};
// stock of the goods in WH/Stock: {key: {on, free}}
const stock = async () => { const o = {}; await Promise.all(Object.entries(goods).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), free: sum('Free To Use')}; })); return o; };
const five = ['top', 'leg', 'screw', 'varnish', 'pad'];
const moved = async (c, label, was, f, want, secs = 90) => { let d = {}; await poll(async () => { const s = await stock(); d = {}; for (const k in want) d[k] = Math.round((s[k][f] - was[k][f]) * 1e4) / 1e4; return Object.keys(want).every(k => Math.abs(d[k] - want[k]) < 0.0051); }, v => v === true, secs); for (const k in want) c.eq(`${label}, ${f}: ${k}`, d[k], want[k]); };
const zeros = Object.fromEntries(five.map(k => [k, 0]));
const draft = async (c, key, q, source, more = {}) => { if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': G.table, 'Quantity To Produce': q, 'Source': source, ...more}); await poll(() => ems.value('Unit'), v => !!v, 20); await ems.idle(500, 4000); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; } await c.lines(MO, S[key], 'Components', [{'Product': G.top}, {'Product': G.leg}, {'Product': G.screw}, {'Product': G.varnish}], {exact: false, secs: 90}); return S[key]; };
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'MO Readiness': 'Ready', 'State': /Confirmed|Progress|Close|Done|Cancel/}, 120); };
const cancel = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Cancelled') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Cancel'); } await c.until(MO, S[key], {'State': 'Cancelled'}, 120); };
const wos = async key => { const l = await poll(() => api.related(MO, S[key], 'Work Orders', ['Work Order', 'Status']), v => v && v.length === 2, 90) || []; return [l.find(x => x['Work Order'] === G.cutOp)?._rowid, l.find(x => x['Work Order'] === G.asmOp)?._rowid]; };
const work = async (c, id, name, want) => { await sleep(6000); await ems.open(WO, id); await press(c, name); return c.until(WO, id, want, 90); };
const times = id => api.related(WO, id, 'Time', ['Start Date', 'End Date', 'Duration']);
const transfers = async key => { const o = []; for (const k of ['Components Transfer', 'Finished Products Transfer', 'By-Products Transfer']) for (const x of await api.related(MO, S[key], k, [])) o.push([k, (await api.get(TR, x._rowid, ['Status'])).Status]); return o; };
const moreMenu = async () => { await ems.page.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); const t = (await ems.page.locator('.hap-dropdown:visible, .hap-popover:visible, .Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts()).join(' | ').replace(/\s+/g, ' '); await ems.page.mouse.click(700, 12); await sleep(400); return t; };
const offered = async () => (await ems.buttons()).map(b => b.name);
const copies = async since => (await api.find(MO, '', ['Reference', 'State', 'Source', 'Creation Time'], {where: {'Product': B.tableV}, pageSize: 100})).filter(r => r['Creation Time'] >= since && !r.Source && r.State !== 'Cancelled');
S.names = S.names || {parts: T.name('parts for one order'), k: T.name('order K'), l: T.name('order L'), m: T.name('order M'), n: T.name('order N'), again: T.name('order L again')}; const N = S.names;
await T.step(4, async c => {
  await draft(c, 'mmo', 3, N.m); if (await state(MO, S.mmo, 'State') !== 'Cancelled') { await confirm(c, 'mmo'); const [cut] = await wos('mmo'); S.mcut = cut; if (await state(WO, cut) !== 'In Progress') await work(c, cut, 'Start', {'Status': 'In Progress'}); await c.until('Work Centers', B.cutting, {'Status': 'In Progress'}, 60); await sleep(62000); await cancel(c, 'mmo'); }
  const [a, b] = await wos('mmo'); for (const w of [a, b]) await c.until(WO, w, {'Status': 'Cancelled'}, 90);
  const t = await poll(() => times(a), v => v && v.length && v.every(x => x['End Date']), 90) || []; c.ok('its time line is closed', t.length && t.every(x => x['End Date']), JSON.stringify(t)); c.saw('time lines ' + JSON.stringify(t.map(x => [x['Start Date'], x['End Date'], x.Duration])));
  await c.until('Work Centers', B.cutting, {'Status': 'Normal'}, 90);
  const no = await state(MO, S.mmo, 'Reference'); await ems.list('Work Center Time', 'Running'); const rows = await ems.listRows(''); const shown = JSON.stringify(rows); c.ok('no line of this order in Work Center Time › Running', !shown.includes(no) && !shown.includes(N.m), shown.slice(0, 300));
  await moved(c, 'free again', S.w1, 'free', zeros);
}, {limit: 500});
await T.step(5, async c => {
  await draft(c, 'nmo', 3, N.n); if (await state(MO, S.nmo, 'State') !== 'Cancelled') {
    await confirm(c, 'nmo'); const [cut, asm] = await wos('nmo'); S.ncut = cut; S.nasm = asm; S.tableN = S.tableN || (await stock()).table;
    if (await state(MO, S.nmo, 'State') !== 'To Close') {
      if (await state(WO, cut) === 'Ready') await work(c, cut, 'Start', {'Status': 'In Progress'});
      if (!['In Progress', 'Finished'].includes(await state(WO, asm))) { await sleep(3000); await c.rec(WO, asm, {'Status': 'Waiting Another Operation'}); await ems.open(WO, asm); c.ok('Start is offered on the waiting assembly', (await offered()).includes('Start'), (await offered()).join(', ')); await press(c, 'Start'); await c.until(WO, asm, {'Status': 'In Progress'}, 90); }
      await c.rec(WO, cut, {'Status': 'In Progress'}); await c.rec(WO, asm, {'Status': 'In Progress'}); await sleep(62000); await work(c, cut, 'Done', {'Status': 'Finished'}); await work(c, asm, 'Done', {'Status': 'Finished'});
    }
    await c.until(MO, S.nmo, {'State': 'To Close'}, 90); S.timesBefore = [...await times(cut), ...await times(asm)].map(x => x.Duration); await cancel(c, 'nmo');
  }
  await c.until(MO, S.nmo, {'State': 'Cancelled'}, 30); await sleep(15000);
  const after = [...await times(S.ncut), ...await times(S.nasm)].map(x => x.Duration); c.ok('the minutes worked stay in Work Center Time', after.length >= 2 && after.every(d => num(d) > 0.5), JSON.stringify(after));
  c.saw('work orders after the cancel: ' + await state(WO, S.ncut) + ' / ' + await state(WO, S.nasm));
  await moved(c, 'free again', S.w1, 'free', zeros); await moved(c, 'nothing used', S.w1, 'on', zeros, 20); c.eq('no table came in', (await stock()).table, S.tableN);
}, {limit: 600});
await T.step(6, async c => {
  await ems.open(MO, T.need('lmo')); const b = await offered(); c.saw('buttons on the cancelled order: ' + b.join(', ')); for (const n of ['Confirm', 'Produce', 'Produce All', 'Cancel']) c.ok('no ' + n, !b.includes(n), b.join(', ')); c.ok('Duplicate is there', b.includes('Duplicate'), b.join(', '));
  const m = await moreMenu(); c.ok('the menu was read, without Delete', /Copy ID/i.test(m) && !/Delete/.test(m), m);
  await ems.openRow('Components', 1); const was = ems.cur; ems.cur = L.wsMeta('Manufacturing Components'); try { c.eq('To Consume is closed', await Till.fixed('To Consume', 3), true); } finally { ems.cur = was; await ems.closeRow(); }
  for (const w of await wos('lmo')) { await ems.open(WO, w); const o = await offered(); c.ok('no Start on a work order', !o.includes('Start'), o.join(', ')); }
}, {limit: 400});

// ═══ part 3
const OWN = process.mainModule.require(path.join(L.ROOT, 'tests/mrp/_own.js'));
const MO = 'Manufacturing Orders', TR = 'Transfers', WO = 'Work Orders', BM = 'Bills of Materials', SM = 'Stock Moves', UNBUILD = '6b2a005de4b29d3f7d1f9b31', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const state = async (ws, id, f = 'Status') => (await api.get(ws, id, [f]))[f];
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const G = T ? OWN.of(T, S).names : {}, B = T ? OWN.of(T, S) : {};
const goods = {table: B.tableV, offcut: B.offcutV, top: B.topV, leg: B.legV, screw: B.screwV, varnish: B.varnishV, pad: B.padV};
// stock of the goods in WH/Stock: {key: {on, free}}
const stock = async () => { const o = {}; await Promise.all(Object.entries(goods).map(async ([k, id]) => { const l = (await api.find('Stock', '', ['Location', 'On Hand', 'Free To Use'], {where: {'Product': id}, pageSize: 100})).filter(r => /WH\/Stock/.test(r.Location)), sum = f => Math.round(l.reduce((a, r) => a + num(r[f]), 0) * 1e4) / 1e4; o[k] = {on: sum('On Hand'), free: sum('Free To Use')}; })); return o; };
const five = ['top', 'leg', 'screw', 'varnish', 'pad'];
const moved = async (c, label, was, f, want, secs = 90) => { let d = {}; await poll(async () => { const s = await stock(); d = {}; for (const k in want) d[k] = Math.round((s[k][f] - was[k][f]) * 1e4) / 1e4; return Object.keys(want).every(k => Math.abs(d[k] - want[k]) < 0.0051); }, v => v === true, secs); for (const k in want) c.eq(`${label}, ${f}: ${k}`, d[k], want[k]); };
const zeros = Object.fromEntries(five.map(k => [k, 0]));
const draft = async (c, key, q, source, more = {}) => { if (!S[key]) { await ems.startNew(MO, MO); await ems.fill({'Product': G.table, 'Quantity To Produce': q, 'Source': source, ...more}); await poll(() => ems.value('Unit'), v => !!v, 20); await ems.idle(500, 4000); const r = await ems.submit(); c.saved(`order ${source}`, r); S[key] = r.rowId; } await c.lines(MO, S[key], 'Components', [{'Product': G.top}, {'Product': G.leg}, {'Product': G.screw}, {'Product': G.varnish}], {exact: false, secs: 90}); return S[key]; };
const confirm = async (c, key) => { if (await state(MO, T.need(key), 'State') === 'Draft') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Confirm'); } await c.until(MO, S[key], {'MO Readiness': 'Ready', 'State': /Confirmed|Progress|Close|Done|Cancel/}, 120); };
const cancel = async (c, key) => { if (await state(MO, T.need(key), 'State') !== 'Cancelled') { await sleep(6000); await ems.open(MO, S[key]); await press(c, 'Cancel'); } await c.until(MO, S[key], {'State': 'Cancelled'}, 120); };
const wos = async key => { const l = await poll(() => api.related(MO, S[key], 'Work Orders', ['Work Order', 'Status']), v => v && v.length === 2, 90) || []; return [l.find(x => x['Work Order'] === G.cutOp)?._rowid, l.find(x => x['Work Order'] === G.asmOp)?._rowid]; };
const work = async (c, id, name, want) => { await sleep(6000); await ems.open(WO, id); await press(c, name); return c.until(WO, id, want, 90); };
const times = id => api.related(WO, id, 'Time', ['Start Date', 'End Date', 'Duration']);
const transfers = async key => { const o = []; for (const k of ['Components Transfer', 'Finished Products Transfer', 'By-Products Transfer']) for (const x of await api.related(MO, S[key], k, [])) o.push([k, (await api.get(TR, x._rowid, ['Status'])).Status]); return o; };
const moreMenu = async () => { await ems.page.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); const t = (await ems.page.locator('.hap-dropdown:visible, .hap-popover:visible, .Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible').allInnerTexts()).join(' | ').replace(/\s+/g, ' '); await ems.page.mouse.click(700, 12); await sleep(400); return t; };
const offered = async () => (await ems.buttons()).map(b => b.name);
const copies = async since => (await api.find(MO, '', ['Reference', 'State', 'Source', 'Creation Time'], {where: {'Product': B.tableV}, pageSize: 100})).filter(r => r['Creation Time'] >= since && !r.Source && r.State !== 'Cancelled');
S.names = S.names || {parts: T.name('parts for one order'), k: T.name('order K'), l: T.name('order L'), m: T.name('order M'), n: T.name('order N'), again: T.name('order L again')}; const N = S.names;
const fmt = x => x.map(r => [r.Product.replace(/^.*MRP (r\d+ )?/, ''), num(r['To Consume'])]);
await T.step(7, async c => {
  if (S.copy && await state(MO, S.copy, 'State') !== 'Draft') S.copy = undefined;
  if (!S.copy) { const since = new Date(Date.now() + 8 * 3600e3 - 60e3).toISOString().slice(0, 19).replace('T', ' '); await ems.open(MO, T.need('lmo')); await press(c, 'Duplicate'); const l = await poll(() => copies(since), v => v && v.length, 90) || []; c.eq('new drafts', l.length, 1); S.copy = l[0]?._rowid; S.copyAt = since; }
  const o = await api.get(MO, T.need('lmo'), ['Responsible', 'Operation Type', 'Components Location', 'Finished Products Location', 'Reference']);
  const n = await c.until(MO, S.copy, {'State': 'Draft', 'Quantity To Produce': 3, 'Unit': 'Units', 'Product': new RegExp(G.table), 'Bill of Material': new RegExp(G.bom), 'Source': '', 'Deadline': '', 'Responsible': o.Responsible, 'Operation Type': o['Operation Type'], 'Components Location': o['Components Location'], 'Finished Products Location': o['Finished Products Location']}, 90);
  const x = await api.get(MO, S.copy, ['Reference', 'Start', 'Creation Time']); c.ok('a number of its own', x.Reference && x.Reference !== o.Reference, x.Reference + ' / ' + o.Reference); const gap = Math.abs(Date.parse(x.Start.replace(' ', 'T') + '+08:00') - Date.parse(x['Creation Time'].replace(' ', 'T') + '+08:00')) / 60000; c.ok('Start is now', gap < 6, x.Start + ' / made ' + x['Creation Time']); S.copyNo = x.Reference;
  await c.lines(MO, S.copy, 'Components', [{'Product': G.top, 'To Consume': 3}, {'Product': G.leg, 'To Consume': 12}, {'Product': G.screw, 'To Consume': 48}, {'Product': G.varnish, 'To Consume': 750}, {'Product': G.pad, 'To Consume': 12}], {exact: true, secs: 90});
  await c.rec(MO, S.lmo, {'State': 'Cancelled'});
  await ems.list(MO, MO); const found = await ems.listRows(S.copyNo); c.ok('it stands in the list', JSON.stringify(found).includes(S.copyNo), JSON.stringify(found).slice(0, 200)); c.saw('the flow expected it first in the list; the list is sorted by Start, latest first, and orders planned for later stand above it (Odoo sorts its list by priority and start, so it is not first there either)');
  if (S.copy2) await cancel(c, 'copy');      // a second try after the later steps: leave no open draft
}, {limit: 500});
await T.step(8, async c => {
  if (await state(MO, T.need('copy'), 'State') !== 'Done') {
    S.w8 = S.w8 || await stock(); await sleep(8000); await ems.open(MO, S.copy); if (await state(MO, S.copy, 'State') === 'Draft') { c.saved('Source', await ems.edit(MO, S.copy, {'Source': N.again})); await sleep(3000); await ems.open(MO, S.copy); await press(c, 'Confirm'); }
    let p, t0 = Date.now(); for (;;) { p = await ems.press('Produce All').catch(e => ({missing: String(e.message || e)})); if (!p.missing || Date.now() - t0 > 40000) break; await sleep(1000); await ems.open(MO, S.copy); }
    c.saw(`Produce All pressed ${Math.round((Date.now() - t0) / 1000)} s after Confirm: ${JSON.stringify(p).slice(0, 250)}`); c.saved('Produce All', p);
  }
  await c.until(MO, S.copy, {'State': 'Done', 'Source': N.again}, 180);
  await moved(c, 'made', S.w8, 'on', {table: 3, offcut: 3, top: -3, leg: -12, screw: -48, varnish: -0.75, pad: -12});
}, {limit: 500});
await T.step(9, async c => {
  if (!S.copy2) { const since = new Date(Date.now() + 8 * 3600e3 - 60e3).toISOString().slice(0, 19).replace('T', ' '); await sleep(6000); await ems.open(MO, T.need('copy')); await press(c, 'Duplicate'); const l = (await poll(() => copies(since), v => v && v.length, 90) || []).filter(r => r._rowid !== S.copy); c.eq('new drafts', l.length, 1); S.copy2 = l[0]?._rowid; }
  if (await state(MO, S.copy2, 'State') !== 'Cancelled') { await c.until(MO, S.copy2, {'State': 'Draft', 'Quantity To Produce': 3}, 60); await sleep(15000); const t = await transfers('copy2'); c.ok('no transfers', !t.length, JSON.stringify(t)); const w = await api.related(MO, S.copy2, 'Work Orders', ['Work Order']); c.ok('no work orders', !w.length, JSON.stringify(w)); const k = await api.get(MO, S.copy2, ['Real Cost of Components', 'Real Cost of Operations', 'Real Cost', 'Planned Cost']); c.ok('no costs', !num(k['Real Cost']) && !num(k['Real Cost of Components']) && !num(k['Real Cost of Operations']), JSON.stringify(k)); c.saw('planned cost of the new draft ' + k['Planned Cost']); }
  await cancel(c, 'copy2');
}, {limit: 500});
