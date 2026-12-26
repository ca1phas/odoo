// the page as it is, and the page with names of a normal length: the answers are changed in this browser only, nothing is stored
const real = ['Perodua/Bezza/WXY 1234', 'Proton/Saga/VAB 8812', 'Toyota/Hilux Double Cab/BMA 4471', 'Mercedes-Benz/Sprinter 316 CDI/VDK 2093', 'Honda/City/WRT 5560', 'Nissan/NV200/JTV 7718', 'Isuzu/D-Max/PLX 3021', 'Ford/Ranger/VFA 9004', 'Hyundai/Starex/WUU 1177', 'Perodua/Axia/BQC 6402', 'Toyota/Vios/VCA 3308', 'Proton/X50/JWE 2256', 'Yamaha/Y15ZR/QAB 5049', 'Honda/HR-V/SAB 7763', 'Kia/Carnival/VBT 4120', 'Mazda/CX-5/WTS 6631'], kinds = ['Insurance', 'Leasing', 'Road Tax', 'Road assistance', 'Oil change', 'Tyre change', 'Repair', 'Omnium', 'Brake service', 'Car wash', 'Battery', 'Inspection'];
const open = async shot => { await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca3/6b2ab983c67c90b7049c2bdf', true); await sleep(9000); await ems.idle(1500, 15000); return ems.shot(shot); };
if (T.from) try {
  await open('SVC-18-13-as-it-is');
  await ems.page.route(/report\/getData/i, async route => { const r = await route.fetch(), j = await r.json(), d = j.data || {}; if (d.valueMap) for (const m of Object.values(d.valueMap)) { const ids = Object.keys(m); if (!ids.some(k => /^[0-9a-f-]{36}$/.test(k))) continue; const pool = /type/i.test(d.name) ? kinds : real; ids.forEach((k, i) => { m[k] = pool[i % pool.length] + (i >= pool.length ? ' ' + i : ''); }); } await route.fulfill({response: r, json: j}); });

  try { await open('SVC-18-13-normal-names'); } finally { await ems.page.unroute(/report\/getData/i); }
} catch (e) { log('no picture of the page: ' + e.message.slice(0, 200)); }
T.judge(13, false, 'Every chart has a title that says what it shows; the total, the months, the types and all amounts can be read. With names of a normal length Cost by vehicle leaves out every second name as soon as there are 14 or more vehicles.');
