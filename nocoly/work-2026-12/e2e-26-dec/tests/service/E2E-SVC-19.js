// ═══ part 1
const G = T.from('E2E-SVC-14'), F = G.names, CT = 'Contracts', VC = 'Vehicle Costs', today = T.day(0); if (!S.plate) S.plate = 'SLD ' + T.code('sld', 4, '0123456789'); S.names = S.names || {car: `${F.citraFull}/${S.plate}`, visit: T.name('check at 60')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), poll = async (read, good, secs = 60) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
// how many rows of a list carry the word; none is believed only when it is seen twice
const inView = async (c, ws, view, word, want) => { let n = -1; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2500)) { await ems.list(ws, view); const r = await ems.listRows(word).catch(() => null); n = Array.isArray(r) ? r.length : -1; if (n === want && want === 0) { await sleep(3000); const again = await ems.listRows(word).catch(() => null); n = Array.isArray(again) ? again.length : -1; } if (n === want) break; } c.eq(`${ws} › ${view} shows`, n, want); };
// the board after a search: column → titles of its cards. A column off the screen draws its cards only when it is scrolled to
const board = async word => { await ems.list('Vehicles', 'Vehicles'); const p = ems.page, s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({state: 'visible', timeout: 20000}); if (!(await s.locator('input:visible').count())) await s.locator('.icon-search').first().click(); await s.locator('input').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000); await sleep(800);
  const cols = p.locator('.boardDataRecordListWrap'), out = {}; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i), t = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'; if (!(await w.locator('.boardDataRecordItemWrap').count())) { out[t] = []; continue; } await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700); out[t] = (await w.locator('.boardDataRecordItemWrap .titleText').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()); } return out; };
const column = async (c, want) => { let b = {}; const at = () => Object.keys(b).filter(k => (b[k] || []).includes(N.car)).join(', '); for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(2500)) { b = await board(N.car); if (at() === want) break; } c.eq('the card stands in the column', at() || 'none', want || 'none'); };
const lines = async () => (await api.find(VC, '', ['Date', 'Cost'], {where: {'Contract': S.lease}})).map(l => `${String(l.Date).slice(0, 7)} ${num(l.Cost).toFixed(2)}`).sort();
const oneLine = async (c, want) => { const l = await poll(lines, v => v && v.join() === want.join(), 90); c.eq('cost lines of the contract', (l || []).join(', '), want.join(', ')); };
await T.step(1, async c => {
  if (!S.car) { const r = await ems.create('Vehicles', {'Model': F.citra, 'License Plate': S.plate, 'State': 'Registered', 'Purchase Value': 68000}, 'Vehicles'); c.saved('vehicle', r); S.car = r.rowId; } await c.until('Vehicles', T.need('car'), {'Name': N.car, 'State': 'Registered', 'Purchase Value': 68000, 'Active': 'on'}, 90);
  if (!S.lease) { const r = await ems.create(CT, {'Type': 'Leasing', 'Vehicle': N.car, 'Contract Start Date': '2026-12-01', 'Contract Expiration Date': T.day(15), 'Recurring Cost': 100, 'Recurring Cost Frequency': 'Monthly', 'Responsible': 'Boon Hong Chai (Travis)'}, 'Contracts'); c.saved('contract', r); S.lease = r.rowId; }
  if (!S.visit) { const r = await ems.create('Services', {'Service Type': F.oil, 'Vehicle': N.car, 'Date': today, 'Cost': 60, 'Description': N.visit}, 'Services'); c.saved('visit', r); S.visit = r.rowId; }
  await c.until(CT, T.need('lease'), {'Status': 'Running', 'Expiring Soon': 'on'}, 90); await oneLine(c, ['2026-12 100.00']); await c.until('Vehicles', S.car, {'Cost this Year': 160, 'Has Contracts to renew': 'on'}, 90);
  await inView(c, CT, 'Expiring Soon', S.plate, 1); await inView(c, 'Services', 'Services', N.visit, 1);
}, {limit: 330});
await T.step(2, async c => {
  c.saved('sold', await ems.edit('Vehicles', T.need('car'), {'State': 'Downgraded', 'Cancellation Date': today, 'Residual Value': 40000})); await c.until('Vehicles', S.car, {'State': 'Downgraded', 'Cancellation Date': today, 'Residual Value': 40000}, 60); await column(c, 'Downgraded');
}, {limit: 240});
await T.step(3, async c => {
  if ((await api.get('Vehicles', T.need('car'), ['Active'])).Active === 'on') c.saved('put away', await ems.edit('Vehicles', S.car, {'Active': 'off'})); await c.until('Vehicles', S.car, {'Active': 'off'}, 60);
  await column(c, ''); await inView(c, 'Vehicles', 'All Vehicles', S.plate, 0); await inView(c, 'Vehicles', 'All', S.plate, 1);
}, {limit: 300});
await T.step(4, async c => {
  T.need('lease'); await inView(c, CT, 'Contracts', S.plate, 0); await inView(c, CT, 'Expiring Soon', S.plate, 0); await inView(c, CT, 'All', S.plate, 1);
  await inView(c, 'Services', 'Services', N.visit, 0); await inView(c, 'Services', 'All', N.visit, 1); await c.rec(CT, S.lease, {'Status': 'Running'});
}, {limit: 330});
await T.step(5, async c => {
  await ems.open(CT, T.need('lease'), 'All'); await ems.fill({'Recurring Cost': 120}); c.saved('120 a month', await ems.save()); await c.until(CT, S.lease, {'Recurring Cost': 120}, 30);
  await sleep(60000); c.eq('cost lines of the contract', (await lines()).join(', '), '2026-12 100.00'); await c.rec(CT, S.lease, {'Status': 'Running'});
}, {limit: 240});

// ═══ part 2
const G = T.from('E2E-SVC-14'), F = G.names, CT = 'Contracts', VC = 'Vehicle Costs', today = T.day(0); if (!S.plate) S.plate = 'SLD ' + T.code('sld', 4, '0123456789'); S.names = S.names || {car: `${F.citraFull}/${S.plate}`, visit: T.name('check at 60')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), poll = async (read, good, secs = 60) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
// how many rows of a list carry the word; none is believed only when it is seen twice
const inView = async (c, ws, view, word, want) => { let n = -1; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(2500)) { await ems.list(ws, view); const r = await ems.listRows(word).catch(() => null); n = Array.isArray(r) ? r.length : -1; if (n === want && want === 0) { await sleep(3000); const again = await ems.listRows(word).catch(() => null); n = Array.isArray(again) ? again.length : -1; } if (n === want) break; } c.eq(`${ws} › ${view} shows`, n, want); };
// the board after a search: column → titles of its cards. A column off the screen draws its cards only when it is scrolled to
const board = async word => { await ems.list('Vehicles', 'Vehicles'); const p = ems.page, s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({state: 'visible', timeout: 20000}); if (!(await s.locator('input:visible').count())) await s.locator('.icon-search').first().click(); await s.locator('input').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000); await sleep(800);
  const cols = p.locator('.boardDataRecordListWrap'), out = {}; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i), t = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'; if (!(await w.locator('.boardDataRecordItemWrap').count())) { out[t] = []; continue; } await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700); out[t] = (await w.locator('.boardDataRecordItemWrap .titleText').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()); } return out; };
const column = async (c, want) => { let b = {}; const at = () => Object.keys(b).filter(k => (b[k] || []).includes(N.car)).join(', '); for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(2500)) { b = await board(N.car); if (at() === want) break; } c.eq('the card stands in the column', at() || 'none', want || 'none'); };
const lines = async () => (await api.find(VC, '', ['Date', 'Cost'], {where: {'Contract': S.lease}})).map(l => `${String(l.Date).slice(0, 7)} ${num(l.Cost).toFixed(2)}`).sort();
const oneLine = async (c, want) => { const l = await poll(lines, v => v && v.join() === want.join(), 90); c.eq('cost lines of the contract', (l || []).join(', '), want.join(', ')); };
// the figures of the page Fleet Costs, as the page itself gets them: {total, card, months, vehicles, types, kmMonths, kmVehicles}
// S.car set: the two charts by vehicle are asked for this car only (they name just the 14 highest vehicles of all)
const figures = async shot => { const own = [['6b2ab9851e8c1bff625acd3d', '6b2ab76dbb0a1fd6d9c22835'], ['6b2ab9881e8c1bff625acd40', '6b203974a62994a5e39a530d']], narrow = async route => { const b = JSON.parse(route.request().postData()), m = own.find(o => o[0] === b.reportId); if (m && S.car) b.filters = [[{spliceType: 1, controlId: m[1], dataType: 29, filterType: 24, dateRange: 0, value: '', values: [S.car]}]]; await route.continue({postData: JSON.stringify(b)}); }; await ems.page.route('**/report/report/getData', narrow);
const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; ems.page.on('response', h);
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca3/6b2ab983c67c90b7049c2bdf', true); for (let i = 0; i < 80 && Object.keys(got).length < 6; i++) await sleep(500); await sleep(2500); ems.page.off('response', h); await ems.page.unroute('**/report/report/getData', narrow); if (shot) await ems.shot(shot);
  const read = n => { const d = got[n], o = {}; if (!d) return null; const names = Object.assign({}, ...Object.values(d.valueMap || {})); for (const g of d.map || []) for (const v of g.value || []) o[names[v.x] || v.x || 'all'] = (o[names[v.x] || v.x || 'all'] || 0) + Number(v.v || 0); return o; };
  const text = (await ems.page.locator('body').innerText()).replace(/\s+/g, ' '); return {charts: Object.keys(got), card: num((text.match(/Cost of the last twelve months\s*RM\s*([\d,.]+)/) || [])[1]), total: (read('Cost of the last twelve months') || {}).all, months: read('Cost by month'), vehicles: read('Cost by vehicle'), types: read('Cost by type'), kmMonths: read('Distance by month'), kmVehicles: read('Distance by vehicle')}; };
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
await T.step(6, async c => {
  T.need('car'); const other = `${F.citraFull}/${G.plate}`;      // the car of E2E-SVC-14 is active: it shows that the picker works
  for (const [ws, view] of [[CT, 'Contracts'], ['Services', 'Services'], ['Odometer Readings', 'All']]) { await ems.startNew(ws, view); const a = await Till.offers('Vehicle', other), o = await Till.offers('Vehicle', N.car); await ems.cancelNew(); c.ok(`${ws}: an active car is offered`, a.includes(other), a.slice(0, 3).join(' | ') || 'nothing'); c.ok(`${ws}: the sold car is not offered`, !o.includes(N.car), o.slice(0, 3).join(' | ') || 'nothing'); }
}, {limit: 240});
await T.step(7, async c => {
  await c.rec('Vehicles', T.need('car'), {'Cost this Year': 160, 'Active': 'off'}); await ems.open('Vehicles', S.car, 'All'); await c.form({'Cost this Year': 160}); const p = await figures('SVC-19-7-page'); c.eq('the car on the page Fleet Costs', (p.vehicles || {})[N.car], 160);
}, {limit: 200});
await T.step(8, async c => {
  if ((await api.get('Vehicles', T.need('car'), ['Active'])).Active !== 'on') { await ems.open('Vehicles', S.car, 'All'); await ems.fill({'Active': 'on'}); c.saved('taken back', await ems.save()); await c.until('Vehicles', S.car, {'Active': 'on'}, 60); }
  await ems.open('Vehicles', S.car, 'All'); await ems.fill({'State': 'Registered', 'Cancellation Date': ''}); c.saved('registered again', await ems.save()); await c.until('Vehicles', S.car, {'State': 'Registered', 'Cancellation Date': ''}, 60);
  await column(c, 'Registered'); await inView(c, 'Vehicles', 'All Vehicles', S.plate, 1); await inView(c, CT, 'Contracts', S.plate, 1); await inView(c, CT, 'Expiring Soon', S.plate, 1); await inView(c, 'Services', 'Services', N.visit, 1);
}, {limit: 330});
await T.step(9, async c => {
  c.saved('130 a month', await ems.edit(CT, T.need('lease'), {'Recurring Cost': 130})); await oneLine(c, ['2026-12 130.00']); await c.until('Vehicles', S.car, {'Cost this Year': 190}, 90); await ems.open('Vehicles', S.car); await c.form({'Cost this Year': 190});
}, {limit: 240});
await T.step(10, async c => {
  await ems.open(CT, T.need('lease')); const p = await ems.press('Close'); c.saved('Close', p); await c.until(CT, S.lease, {'Status': 'Closed'}, 90); await c.until('Vehicles', S.car, {'Has Contracts to renew': 'off'}, 90); await sleep(8000); await oneLine(c, ['2026-12 130.00']); await c.until('Vehicles', S.car, {'Cost this Year': 190}, 30);
}, {limit: 240});
