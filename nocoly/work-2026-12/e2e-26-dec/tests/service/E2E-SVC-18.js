// ═══ part 1
const F = T.from('E2E-SVC-14').names, CT = 'Contracts', VC = 'Vehicle Costs', OR = 'Odometer Readings'; if (!S.plate) S.plate = 'COS ' + T.code('cos', 4, '0123456789'); S.names = S.names || {car: `${F.citraFull}/${S.plate}`}; const N = S.names, today = T.day(0);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
// the figures of the page Fleet Costs, as the page itself gets them: {total, card, months, vehicles, types, kmMonths, kmVehicles}
const figures = async shot => { const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; ems.page.on('response', h);
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca3/6b2ab983c67c90b7049c2bdf', true); for (let i = 0; i < 80 && Object.keys(got).length < 6; i++) await sleep(500); await sleep(2500); ems.page.off('response', h); if (shot) await ems.shot(shot);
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
