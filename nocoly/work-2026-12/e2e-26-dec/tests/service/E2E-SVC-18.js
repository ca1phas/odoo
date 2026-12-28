// ═══ part 1
const F = T.from('E2E-SVC-14').names, CT = 'Contracts', VC = 'Vehicle Costs', OR = 'Odometer Readings'; if (!S.plate) S.plate = 'COS ' + T.code('cos', 4, '0123456789'); S.names = S.names || {car: `${F.citraFull}/${S.plate}`}; const N = S.names, today = T.day(0);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
// the figures of the page Fleet Costs, as the page itself gets them (a month is called 3/2026): {total, card, months, vehicles, types, kmMonths, kmVehicles}
// S.car set: the two charts by vehicle are asked for this car only (they name just the 14 highest vehicles of all)
const figures = async shot => { const own = [['6b2ab9851e8c1bff625acd3d', '6b2ab76dbb0a1fd6d9c22835'], ['6b2ab9881e8c1bff625acd40', '6b203974a62994a5e39a530d']], narrow = async route => { const b = JSON.parse(route.request().postData()), m = own.find(o => o[0] === b.reportId); if (m && S.car) b.filters = [[{spliceType: 1, controlId: m[1], dataType: 29, filterType: 24, dateRange: 0, value: '', values: [S.car]}]]; await route.continue({postData: JSON.stringify(b)}); }; await ems.page.route('**/report/report/getData', narrow);
const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; ems.page.on('response', h);
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca3/6b2ab983c67c90b7049c2bdf', true); for (let i = 0; i < 80 && Object.keys(got).length < 6; i++) await sleep(500); await sleep(2500); ems.page.off('response', h); await ems.page.unroute('**/report/report/getData', narrow); if (shot) await ems.shot(shot);
  const read = n => { const d = got[n], o = {}; if (!d) return null; const names = Object.assign({}, ...Object.values(d.valueMap || {})); for (const g of d.map || []) for (const v of g.value || []) o[names[v.x] || v.x || 'all'] = (o[names[v.x] || v.x || 'all'] || 0) + Number(v.v || 0); return o; };
  const text = (await ems.page.locator('body').innerText()).replace(/\s+/g, ' '); return {charts: Object.keys(got), card: num((text.match(/Cost of the last twelve months\s*RM\s*([\d,.]+)/) || [])[1]), total: (read('Cost of the last twelve months') || {}).all, months: read('Cost by month'), vehicles: read('Cost by vehicle'), types: read('Cost by type'), kmMonths: read('Distance by month'), kmVehicles: read('Distance by vehicle')}; };
const lines = async (col, id) => (await api.find(VC, '', ['Date', 'Cost'], {where: {[col]: id}})).map(l => `${String(l.Date).slice(0, 7)} ${num(l.Cost).toFixed(2)}`).sort();
const costLines = async (c, label, col, id, want) => { const l = await poll(() => lines(col, id), v => v && v.join() === want.join()); c.eq(`cost lines of ${label}`, (l || []).join(', '), want.join(', ')); };
const contract = async (c, key, v) => { if (!S[key]) { const r = await ems.create(CT, {'Vehicle': N.car, ...v}, 'Contracts'); c.saved(key, r); S[key] = r.rowId; } return T.need(key); };
await T.step(1, async c => {
  if (!S.car) { const r = await ems.create('Vehicles', {'Model': F.citra, 'License Plate': S.plate, 'State': 'Registered'}, 'Vehicles'); c.saved('vehicle', r); S.car = r.rowId; } await c.until('Vehicles', T.need('car'), {'Name': N.car}, 90);
  const p = await figures('SVC-18-1-page'); S.page0 = p; c.eq('charts on the page', p.charts.length, 6); c.ok('the figure on the card is the total', Math.abs(p.card - p.total) < 0.005, `${p.card} and ${p.total}`); c.ok('COS 6 is not on it yet', !(N.car in (p.vehicles || {})) && !(N.car in (p.kmVehicles || {})), Object.keys(p.vehicles || {}).length + ' vehicles');
  c.saw(`twelve months ${p.total}; by month ${JSON.stringify(p.months)}; km ${JSON.stringify(p.kmMonths)}`);
}, {limit: 240});
await T.step(2, async c => {
  await contract(c, 'lease', {'Type': 'Leasing', 'Contract Start Date': '2026-10-15', 'Contract Expiration Date': '2027-10-14', 'Cost': 500, 'Recurring Cost': 1000, 'Recurring Cost Frequency': 'Monthly'});
  await c.until(CT, S.lease, {'Status': 'Running', 'Cost per Month': 1000}, 90); await costLines(c, 'the leasing', 'Contract', S.lease, ['2026-10 1500.00', '2026-11 1000.00', '2026-12 1000.00']);
}, {limit: 240});
await T.step(3, async c => {
  await contract(c, 'daily', {'Type': F.road, 'Contract Start Date': '2026-11-16', 'Contract Expiration Date': '2027-11-15', 'Recurring Cost': 10, 'Recurring Cost Frequency': 'Daily'});
  await c.until(CT, S.daily, {'Status': 'Running', 'Cost per Month': 304.38}, 90); await costLines(c, 'the daily contract', 'Contract', S.daily, ['2026-11 150.00', '2026-12 310.00']);
}, {limit: 240});
await T.step(4, async c => {
  await contract(c, 'weekly', {'Type': F.road, 'Contract Start Date': '2026-12-07', 'Contract Expiration Date': '2027-12-06', 'Recurring Cost': 35, 'Recurring Cost Frequency': 'Weekly'});
  await c.until(CT, S.weekly, {'Status': 'Running', 'Cost per Month': 152.19}, 90); await costLines(c, 'the weekly contract', 'Contract', S.weekly, ['2026-12 140.00']);
}, {limit: 240});
await T.step(5, async c => {
  await contract(c, 'insurance', {'Type': 'Insurance', 'Contract Start Date': '2025-03-10', 'Contract Expiration Date': '2027-03-09', 'Recurring Cost': 1200, 'Recurring Cost Frequency': 'Yearly'});
  await contract(c, 'tax', {'Type': 'Road Tax', 'Contract Start Date': today, 'Cost': 250, 'Recurring Cost Frequency': 'No'});
  await c.until(CT, S.insurance, {'Cost per Month': 100}, 90); await costLines(c, 'the insurance', 'Contract', S.insurance, ['2025-03 1200.00', '2026-03 1200.00']); await c.until(CT, S.tax, {'Cost per Month': 0}, 60); await costLines(c, 'the road tax', 'Contract', S.tax, [today.slice(0, 7) + ' 250.00']);
}, {limit: 300});
await T.step(6, async c => {
  for (const [k, v] of [['visit', {'Cost': 180}], ['off', {'Cost': 99, 'Stage': 'Cancelled'}]]) if (!S[k]) { const r = await ems.create('Services', {'Service Type': F.oil, 'Vehicle': N.car, 'Date': today, ...v}, 'Services'); c.saved('visit of ' + v.Cost, r); S[k] = r.rowId; }
  await c.until('Services', T.need('off'), {'Stage': 'Cancelled', 'Cost': 99}, 30); await costLines(c, 'the visit of 180', 'Service', T.need('visit'), [today.slice(0, 7) + ' 180.00']); await sleep(12000); await costLines(c, 'the cancelled visit', 'Service', S.off, []);
}, {limit: 300});

// ═══ part 2
const F = T.from('E2E-SVC-14').names, CT = 'Contracts', VC = 'Vehicle Costs', OR = 'Odometer Readings'; const N = S.names, today = T.day(0);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
// the figures of the page Fleet Costs, as the page itself gets them (a month is called 3/2026): {total, card, months, vehicles, types, kmMonths, kmVehicles}
// S.car set: the two charts by vehicle are asked for this car only (they name just the 14 highest vehicles of all)
const figures = async shot => { const own = [['6b2ab9851e8c1bff625acd3d', '6b2ab76dbb0a1fd6d9c22835'], ['6b2ab9881e8c1bff625acd40', '6b203974a62994a5e39a530d']], narrow = async route => { const b = JSON.parse(route.request().postData()), m = own.find(o => o[0] === b.reportId); if (m && S.car) b.filters = [[{spliceType: 1, controlId: m[1], dataType: 29, filterType: 24, dateRange: 0, value: '', values: [S.car]}]]; await route.continue({postData: JSON.stringify(b)}); }; await ems.page.route('**/report/report/getData', narrow);
const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; ems.page.on('response', h);
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca3/6b2ab983c67c90b7049c2bdf', true); for (let i = 0; i < 80 && Object.keys(got).length < 6; i++) await sleep(500); await sleep(2500); ems.page.off('response', h); await ems.page.unroute('**/report/report/getData', narrow); if (shot) await ems.shot(shot);
  const read = n => { const d = got[n], o = {}; if (!d) return null; const names = Object.assign({}, ...Object.values(d.valueMap || {})); for (const g of d.map || []) for (const v of g.value || []) o[names[v.x] || v.x || 'all'] = (o[names[v.x] || v.x || 'all'] || 0) + Number(v.v || 0); return o; };
  const text = (await ems.page.locator('body').innerText()).replace(/\s+/g, ' '); return {charts: Object.keys(got), card: num((text.match(/Cost of the last twelve months\s*RM\s*([\d,.]+)/) || [])[1]), total: (read('Cost of the last twelve months') || {}).all, months: read('Cost by month'), vehicles: read('Cost by vehicle'), types: read('Cost by type'), kmMonths: read('Distance by month'), kmVehicles: read('Distance by vehicle')}; };
const lines = async (col, id) => (await api.find(VC, '', ['Date', 'Cost'], {where: {[col]: id}})).map(l => `${String(l.Date).slice(0, 7)} ${num(l.Cost).toFixed(2)}`).sort();
const costLines = async (c, label, col, id, want) => { const l = await poll(() => lines(col, id), v => v && v.join() === want.join()); c.eq(`cost lines of ${label}`, (l || []).join(', '), want.join(', ')); };
// the more menu of the open record › Delete › yes
const removeOpen = async c => { const p = ems.page; await p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); await p.locator('.hap-dropdown:visible li, .hap-popover:visible li, .rc-trigger-popup:visible li, .ming.Menu:visible .MenuItem').filter({hasText: /^\s*Delete\s*$/}).last().click({timeout: 8000});
  const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({timeout: 10000}); const t = (await w.innerText()).replace(/\s+/g, ' '); c.ok('asks before deleting', /delete/i.test(t), t.slice(0, 160)); await w.locator('button, .Button').filter({hasText: /^\s*(Delete|Confirm|OK)\s*$/}).last().click(); await ems.idle(900, 8000); };
// the page against step 1: what the other vehicles cost must be as it was; if somebody works in Fleet meanwhile only the line of the own car is judged
const against = (c, p, want) => { const own = (p.vehicles || {})[N.car] || 0, others = p.total - own, still = Math.abs(others - S.page0.total) < 0.005; c.eq('COS 6 on the page', own, want.total); c.ok('the figure on the card is the total', Math.abs(p.card - p.total) < 0.005, `${p.card} and ${p.total}`);
  if (!still) c.saw(`somebody else changed the page meanwhile: the other vehicles from ${S.page0.total} to ${others}; judged by the line of the own car`); else { c.eq('up by, twelve months', p.total - S.page0.total, want.total); for (const [m, v] of Object.entries(want.months || {})) c.eq('up by, ' + m, ((p.months || {})[m] || 0) - ((S.page0.months || {})[m] || 0), v); } return still; };
await T.step(7, async c => {
  for (const [k, d, v, km] of [['r1', '2026-11-30', 20000, 0], ['r2', '2026-12-15', 20450, 450], ['r3', today, 21000, 550]]) { if (!S[k]) { const r = await ems.create(OR, {'Date': d, 'Vehicle': N.car, 'Odometer Value': v}, 'All'); c.saved('reading ' + v, r); S[k] = r.rowId; } await c.until(OR, T.need(k), {'Date': d, 'Distance (km)': km}, 90); }
}, {limit: 240});
await T.step(8, async c => {
  T.need('r3'); await c.until('Vehicles', T.need('car'), {'Cost this Year': 5730, 'Distance this Year (km)': 1000, 'Cost per km': 5.73}, 90); await ems.open('Vehicles', S.car); await c.form({'Cost this Year': 5730, 'Distance this Year (km)': 1000, 'Cost per km': 5.73});
  const sum = {}; for (const l of await lines('Vehicle', S.car)) { const [m, v] = l.split(' '); sum[m] = (sum[m] || 0) + Number(v); } for (const [m, v] of [['2025-03', 1200], ['2026-03', 1200], ['2026-10', 1500], ['2026-11', 1150], ['2026-12', 1880]]) c.eq('costs of ' + m, sum[m], v); c.eq('months with a cost', Object.keys(sum).length, 5);
}, {limit: 240});
await T.step(9, async c => {
  if (num((await api.get(CT, T.need('lease'), ['Recurring Cost']))['Recurring Cost']) !== 1100) c.saved('1,100 a month', await ems.edit(CT, S.lease, {'Recurring Cost': 1100}));
  await costLines(c, 'the leasing', 'Contract', S.lease, ['2026-10 1600.00', '2026-11 1100.00', '2026-12 1100.00']); await c.until(CT, S.lease, {'Cost per Month': 1100}, 60); await c.until('Vehicles', S.car, {'Cost this Year': 6030, 'Cost per km': 6.03}, 90);
}, {limit: 240});
await T.step(10, async c => {
  if (!S.page0) throw new Error('the page was not read in step 1'); T.need('r3'); const p = await figures('SVC-18-10-page'), still = against(c, p, {total: 6030, months: {'3/2026': 1200, '10/2026': 1600, '11/2026': 1250, '12/2026': 1980}});
  c.eq('distance of COS 6 on the page', (p.kmVehicles || {})[N.car], 1000); const km = ((p.kmMonths || {})['12/2026'] || 0) - ((S.page0.kmMonths || {})['12/2026'] || 0); if (still) c.eq('distance of December up by', km, 1000); else c.saw('distance of December up by ' + km);
  const up = t => ((p.types || {})[t] || 0) - ((S.page0.types || {})[t] || 0), kinds = {'Leasing': 3800, 'Insurance': 1200, 'Road Tax': 250, [F.road]: 600, [F.oil]: 180}; if (still) for (const [t, v] of Object.entries(kinds)) c.eq('type up by, ' + t, up(t), v);
}, {limit: 200});
await T.step(11, async c => {
  if (!S.weeklyGone) { await ems.open(CT, T.need('weekly'), 'Contracts'); await removeOpen(c); S.weeklyGone = true; }
  await costLines(c, 'the deleted contract', 'Contract', S.weekly, []); await c.until('Vehicles', S.car, {'Cost this Year': 5890, 'Contract Count': 4}, 90); c.ok('no line of 140 is left', !(await lines('Vehicle', S.car)).some(l => / 140\.00$/.test(l)), '');
}, {limit: 240});
await T.step(12, async c => {
  T.need('weeklyGone'); if (!S.visitGone) { await ems.open('Services', T.need('visit'), 'Services'); await removeOpen(c); S.visitGone = true; }
  await c.until('Vehicles', S.car, {'Cost this Year': 5710, 'Cost per km': 5.71}, 90); c.ok('no line of 180 is left', !(await lines('Vehicle', S.car)).some(l => / 180\.00$/.test(l)), '');
  await ems.open('Vehicles', S.car); await c.form({'Cost this Year': 5710, 'Cost per km': 5.71}); against(c, await figures('SVC-18-12-page'), {total: 5710, months: {'12/2026': 1660}});
}, {limit: 300});

// ═══ part 3
// the page as it is, and the page with names of a normal length: the answers are changed in this browser only, nothing is stored
const real = ['Perodua/Bezza/WXY 1234', 'Proton/Saga/VAB 8812', 'Toyota/Hilux Double Cab/BMA 4471', 'Mercedes-Benz/Sprinter 316 CDI/VDK 2093', 'Honda/City/WRT 5560', 'Nissan/NV200/JTV 7718', 'Isuzu/D-Max/PLX 3021', 'Ford/Ranger/VFA 9004', 'Hyundai/Starex/WUU 1177', 'Perodua/Axia/BQC 6402', 'Toyota/Vios/VCA 3308', 'Proton/X50/JWE 2256', 'Yamaha/Y15ZR/QAB 5049', 'Honda/HR-V/SAB 7763', 'Kia/Carnival/VBT 4120', 'Mazda/CX-5/WTS 6631'], kinds = ['Insurance', 'Leasing', 'Road Tax', 'Road assistance', 'Oil change', 'Tyre change', 'Repair', 'Omnium', 'Brake service', 'Car wash', 'Battery', 'Inspection'];
const open = async shot => { await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca3/6b2ab983c67c90b7049c2bdf', true); await sleep(9000); await ems.idle(1500, 15000); return ems.shot(shot); };
if (T.from) try {
  await open('SVC-18-13-as-it-is');
  await ems.page.route(/report\/getData/i, async route => { const r = await route.fetch(), j = await r.json(), d = j.data || {}; if (d.valueMap) for (const m of Object.values(d.valueMap)) { const ids = Object.keys(m); if (!ids.some(k => /^[0-9a-f-]{36}$/.test(k))) continue; const pool = /type/i.test(d.name) ? kinds : real; ids.forEach((k, i) => { m[k] = pool[i % pool.length] + (i >= pool.length ? ' ' + i : ''); }); } await route.fulfill({response: r, json: j}); });

  try { await open('SVC-18-13-normal-names'); } finally { await ems.page.unroute(/report\/getData/i); }
} catch (e) { log('no picture of the page: ' + e.message.slice(0, 200)); }
T.judge(13, false, 'Every chart has a title that says what it shows; the total, the months, the types and all amounts can be read. With names of a normal length Cost by vehicle leaves out every second name as soon as there are 15 or more vehicles.');
