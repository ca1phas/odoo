const B = T.from('E2E-MRP-01'), G = B.names, N = S.names, MO = 'Manufacturing Orders', WO = 'Work Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, stamp = x => Date.parse(String(x || '').replace(' ', 'T') + '+08:00');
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
}, {limit: 200, again: true});
