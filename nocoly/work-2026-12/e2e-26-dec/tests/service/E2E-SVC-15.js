// ═══ part 1
const F = T.from('E2E-SVC-14').names; if (!S.plate1) { S.plate1 = 'DRV ' + T.code('drv1', 4, '0123456789'); S.plate2 = 'DRV ' + T.code('drv2', 4, '0123456789'); }
S.names = S.names || {aina: T.name('Driver Aina'), badrul: T.name('Driver Badrul'), car1: `${F.citraFull}/${S.plate1}`, car2: `${F.citraFull}/${S.plate2}`}; const N = S.names, today = T.day(0);
const history = async car => api.find('Driver History', '', ['Vehicle', 'Driver', 'Start Date', 'End Date'], {where: {'Vehicle': car}});
// the rows of a table that is itself a tab of the open form (Vehicles on an employee): ems.rows looks for a field and does not find it
const tabRows = async (tab, n) => { await ems.tab(tab); let rows = []; for (const t0 = Date.now(); Date.now() - t0 < 20000; await sleep(1200)) { rows = await ems.page.locator('.relateRecordBlock:visible').last().evaluate(el => { const t = e => (e.innerText || '').replace(/\s+/g, ' ').trim(), cols = {}, out = {}; el.querySelectorAll('.columnHead').forEach(h => { const id = (h.className.match(/control-head-([0-9a-z]+)/) || [])[1]; if (id) cols[id] = t(h); }); el.querySelectorAll('[class*="control-val-"]').forEach(x => { const id = (x.className.match(/control-val-([0-9a-z]+)/) || [])[1], r = (x.className.match(/\brow-(\d+)\b/) || [])[1]; if (!id || !cols[id] || r === undefined || /row-id-(undefined|empty)/.test(x.className)) return; (out[r] = out[r] || {})[cols[id]] = t(x); }); return Object.values(out).filter(o => Object.values(o).some(Boolean)); }, null, {timeout: 5000}).catch(() => []); if (rows.length === n) break; } return rows; };
const carsOf = async (c, id, who, want) => {      // the cars on the page of an employee: stored, then on the screen, tab Vehicles
  await c.lines('Employees', id, 'Vehicles', want.map(x => ({'Name': x})), {secs: 60}); await ems.open('Employees', id);
  const seen = await tabRows('Vehicles', want.length); c.eq(`cars on the page of ${who}`, seen.map(r => r.Name).join(' | '), want.join(' | ')); };
await T.step(1, async c => {
  for (const k of ['aina', 'badrul']) if (!S[k]) { const r = await ems.create('Employees', {'Employee Name': N[k]}, 'Employees'); c.saved('employee ' + k, r); S[k] = r.rowId; }
  for (const k of ['aina', 'badrul']) await c.until('Employees', T.need(k), {'Work Contact': N[k]}, 90);
  for (const [k, p] of [['car1', S.plate1], ['car2', S.plate2]]) if (!S[k]) { const r = await ems.create('Vehicles', {'Model': F.citra, 'License Plate': p, 'State': 'Registered'}, 'Vehicles'); c.saved('vehicle ' + p, r); S[k] = r.rowId; }
  for (const k of ['car1', 'car2']) { await c.until('Vehicles', T.need(k), {'Name': N[k], 'State': 'Registered', 'Driver': '', 'Future Driver': ''}, 90); }
  await sleep(8000); for (const k of ['car1', 'car2']) c.eq('history lines of ' + k, (await history(S[k])).length, 0);
}, {limit: 300});
await T.step(2, async c => {
  for (const [k, d] of [['car1', 'aina'], ['car2', 'badrul']]) { if (!(await api.get('Vehicles', T.need(k), ['Driver'])).Driver) c.saved(`${k} to ${d}`, await ems.edit('Vehicles', S[k], {'Driver': N[d]})); }
  for (const [k, d] of [['car1', 'aina'], ['car2', 'badrul']]) {
    await c.until('Vehicles', S[k], {'Driver': N[d], 'Driver (Employee)': N[d]}, 90);
    await c.lines('Vehicles', S[k], 'Assignment Logs', [{'Driver': N[d], 'Start Date': today, 'End Date': ''}], {secs: 60});
    c.eq(`lines in Driver History of ${k}`, (await history(S[k])).length, 1);
  }
  await ems.open('Vehicles', S.car1); await c.form({'Driver': N.aina, 'Driver (Employee)': N.aina});
  await carsOf(c, S.aina, 'Aina', [N.car1]); await carsOf(c, S.badrul, 'Badrul', [N.car2]);
}, {limit: 300});
await T.step(3, async c => {
  c.saved('plan', await ems.edit('Vehicles', T.need('car1'), {'Future Driver': N.badrul}));
  await c.until('Vehicles', S.car1, {'Driver': N.aina, 'Future Driver': N.badrul, 'Future Driver (Employee)': N.badrul}, 90);
  await c.until('Vehicles', S.car2, {'Driver': N.badrul, 'Plan To Change Car': 'on'}, 90);
  await ems.open('Vehicles', S.car2); await c.form({'Plan To Change Car': 'on'}); const b2 = (await ems.buttons()).map(b => b.name); c.ok('DRV 2 has no future driver: no button', !b2.includes('Apply New Driver'), b2.join(', '));
  await ems.open('Vehicles', S.car1); await c.form({'Future Driver': N.badrul, 'Future Driver (Employee)': N.badrul}); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('DRV 1 offers Apply New Driver', b.includes('Apply New Driver'), b.join(', '));
}, {limit: 300});
await T.step(4, async c => {
  await ems.open('Vehicles', T.need('car1')); const p = await ems.press('Apply New Driver'); c.saved('Apply New Driver', p); c.has('question', p.window, 'Give this vehicle to its future driver now?');
  await c.until('Vehicles', S.car1, {'Driver': N.badrul, 'Future Driver': '', 'Driver (Employee)': N.badrul, 'Future Driver (Employee)': ''}, 90);
  await c.until('Vehicles', S.car2, {'Driver': '', 'Plan To Change Car': 'off', 'Driver (Employee)': ''}, 90);
  await ems.reload(); await c.form({'Driver': N.badrul, 'Future Driver': ''}); const b = (await ems.buttons()).map(x => x.name); c.ok('the button is gone', !b.includes('Apply New Driver'), b.join(', '));
  await ems.open('Vehicles', S.car2); await c.form({'Driver': '', 'Plan To Change Car': 'off'});
}, {limit: 300});

// ═══ part 2
const N = S.names, today = T.day(0), DH = 'Driver History';
const history = async car => api.find(DH, '', ['Vehicle', 'Driver', 'Start Date', 'End Date'], {where: {'Vehicle': car}});
const poll = async (read, good, secs = 30) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
// the rows of a table that is itself a tab of the open form (Vehicles on an employee): ems.rows looks for a field and does not find it
const tabRows = async (tab, n) => { await ems.tab(tab); let rows = []; for (const t0 = Date.now(); Date.now() - t0 < 20000; await sleep(1200)) { rows = await ems.page.locator('.relateRecordBlock:visible').last().evaluate(el => { const t = e => (e.innerText || '').replace(/\s+/g, ' ').trim(), cols = {}, out = {}; el.querySelectorAll('.columnHead').forEach(h => { const id = (h.className.match(/control-head-([0-9a-z]+)/) || [])[1]; if (id) cols[id] = t(h); }); el.querySelectorAll('[class*="control-val-"]').forEach(x => { const id = (x.className.match(/control-val-([0-9a-z]+)/) || [])[1], r = (x.className.match(/\brow-(\d+)\b/) || [])[1]; if (!id || !cols[id] || r === undefined || /row-id-(undefined|empty)/.test(x.className)) return; (out[r] = out[r] || {})[cols[id]] = t(x); }); return Object.values(out).filter(o => Object.values(o).some(Boolean)); }, null, {timeout: 5000}).catch(() => []); if (rows.length === n) break; } return rows; };
const carsOf = async (c, id, who, want) => {      // the cars on the page of an employee: stored, then on the screen, tab Vehicles
  await c.lines('Employees', id, 'Vehicles', want.map(x => ({'Name': x})), {secs: 60}); await ems.open('Employees', id);
  const seen = await tabRows('Vehicles', want.length); c.eq(`cars on the page of ${who}`, seen.map(r => r.Name).join(' | '), want.join(' | ')); };
const tick = async ids => { const p = ems.page; for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 20000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(250); } let n = 0; for (let i = 0; i < 12 && n < ids.length; i++) { await sleep(500); n = Number((await p.locator('body').innerText()).replace(/\s+/g, ' ').match(/Selected\s*(\d+)\s*item/)?.[1] || 0); } return n; };
await T.step(5, async c => {
  T.need('car1'); T.need('car2'); const one = [{'Driver': N.aina, 'Start Date': today, 'End Date': today}, {'Driver': N.badrul, 'Start Date': today, 'End Date': ''}], two = [{'Driver': N.badrul, 'Start Date': today, 'End Date': today}];
  await c.lines('Vehicles', S.car1, 'Assignment Logs', one, {secs: 90}); await c.lines('Vehicles', S.car2, 'Assignment Logs', two, {secs: 60});
  c.eq('lines in Driver History of DRV 1', (await history(S.car1)).length, 2); c.eq('lines in Driver History of DRV 2', (await history(S.car2)).length, 1);
  await ems.list(DH, 'All'); const rows = await poll(() => ems.listRows(S.plate1), v => Array.isArray(v) && v.length === 2, 30); c.eq('the list Driver History shows for DRV 1', (rows || []).length, 2); c.saw(JSON.stringify((rows || [])[0] || {}).slice(0, 200));
  for (const [k, n] of [['car1', 2], ['car2', 1]]) { await ems.open('Vehicles', S[k]); const r = await poll(() => ems.rows('Assignment Logs'), v => v && v.length === n, 20) || []; c.eq(`Assignment Logs on the screen of ${k}`, r.length, n); }
}, {limit: 300});
await T.step(6, async c => {
  if (!(await api.get('Vehicles', T.need('car2'), ['Driver'])).Driver) c.saved('DRV 2 to Aina', await ems.edit('Vehicles', S.car2, {'Driver': N.aina}));
  await c.until('Vehicles', S.car2, {'Driver': N.aina, 'Driver (Employee)': N.aina}, 90);
  await c.lines('Vehicles', S.car2, 'Assignment Logs', [{'Driver': N.badrul, 'Start Date': today, 'End Date': today}, {'Driver': N.aina, 'Start Date': today, 'End Date': ''}], {secs: 90});
  await carsOf(c, S.aina, 'Aina', [N.car2]); await carsOf(c, S.badrul, 'Badrul', [N.car1]);
  S.line = ((await api.related('Vehicles', S.car2, 'Assignment Logs', ['Driver'])).find(r => r.Driver === N.aina) || {})._rowid;
}, {limit: 300});
await T.step(7, async c => {
  await ems.open(DH, T.need('line'), 'All'); await ems.fill({'End Date': T.day(-1)}); const r = await ems.save(); c.refused('end yesterday', r, /The end date cannot be before the start date\./); await ems.discard();
  await c.rec(DH, S.line, {'Driver': N.aina, 'Start Date': today, 'End Date': ''});
}, {limit: 200});
await T.step(8, async c => {
  if ((await api.get('Vehicles', T.need('car2'), ['Driver'])).Driver) c.saved('the car is handed in', await ems.edit('Vehicles', S.car2, {'Driver': ''}));
  await c.until('Vehicles', S.car2, {'Driver': '', 'Driver (Employee)': ''}, 90); await c.until(DH, S.line, {'End Date': today}, 90);
  await sleep(6000); await c.lines('Vehicles', S.car2, 'Assignment Logs', [{'Driver': N.badrul, 'Start Date': today, 'End Date': today}, {'Driver': N.aina, 'Start Date': today, 'End Date': today}], {secs: 30}); c.eq('lines in Driver History of DRV 2', (await history(S.car2)).length, 2);
  await ems.reload(); await c.form({'Driver': '', 'Driver (Employee)': ''}); await carsOf(c, S.aina, 'Aina', []);
}, {limit: 300});
await T.step(9, async c => {
  const since = new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
  await ems.list('Vehicles', 'All Vehicles'); await poll(() => ems.listRows(S.plate1), v => Array.isArray(v) && v.length === 1, 30); c.eq('rows ticked', await tick([T.need('car1')]), 1);
  await ems.page.locator('.customButtonsCon:visible').last().getByText('Email the Drivers', {exact: true}).first().click(); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last(); await w.waitFor({timeout: 15000}); await sleep(1500);
  const t = (await w.innerText()).replace(/\s+/g, ' '); for (const f of ['Email Subject', 'Email Text', 'Email Attachments']) c.has('the window asks for', t, f); await ems.shot('SVC-15-9-window');
  await w.locator('.hap-modal-close, .icon-close').first().click(); await sleep(2500); c.eq('windows still open', await ems.page.locator('.hap-modal:visible').count(), 0);
  await sleep(8000); const runs = process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/hist.py', ['--wf', '6b2b5b5dffa867db9103d49e', '--since', since, '--status', 'all'], {maxBuffer: 2e7}).toString().trim(); c.ok('nothing is sent: the button did not run', !/completed|running|failed|stopped/i.test(runs), runs.slice(0, 200));
}, {limit: 200});
