// ═══ part 1
S.names = S.names || {tan: T.name('Tan'), leave: T.name('Survey Leave'), hours: T.name('Survey Hours')}; const N = S.names;
const B = T.from('E2E-HR-02').names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const st = async id => (await api.get('Time Off', id, ['Status'])).Status;
const balances = () => api.find('Time Off Balances', '', ['Time Off Type', 'Balance', 'Allocated', 'Taken', 'Waiting for approval', 'Left'], {where: {'Employee': T.need('tan')}, pageSize: 20});
const balance = async (c, type, text) => { const l = await poll(balances, v => v && v.some(x => String(x['Time Off Type']) === type && x.Balance === text), 90); const b = (l || []).find(x => String(x['Time Off Type']) === type) || {}; c.eq('balance of ' + type, b.Balance, text); return b; };
// the page Dashboards > HR > Time Off Overview: what each chart was given, as {chart: {label: value}}
const overview = async shot => { const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; ems.page.on('response', h);
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3992e32e111d35848ca8/6b2aa571880b6e1f7f905ed5', true); for (let i = 0; i < 60; i++) { await sleep(500); } ems.page.off('response', h); if (shot) await ems.shot(shot);
  const out = {}; for (const [n, d] of Object.entries(got)) { const names = Object.assign({}, ...Object.values(d.valueMap || {})), o = {}; for (const g of d.map || []) for (const v of g.value || []) { const k = names[v.x] || v.x || 'all'; o[k] = (o[k] || 0) + Number(v.v || 0); } if (!d.map && d.value !== undefined) o.all = d.value; out[n] = o; } return {charts: out, raw: got}; };
await T.step(1, async c => {
  if (!S.tan) { const r = await ems.create('Employees', {'Employee Name': N.tan, 'Department': B.dept, 'Time Off Approver': 'Boon Hong Chai (Travis)'}, 'Employees'); c.saved('employee', r); S.tan = r.rowId; }
  for (const [k, unit] of [['leave', 'Day'], ['hours', 'Hours']]) { if (S[k]) continue; await ems.startNew('Time Off Types', 'Time Off Types'); await ems.fill({'Time Off Type': N[k], 'Time Off Validation': "By Employee's Approver", 'Requires allocation': 'on', 'Approval': 'None needed', 'Duration Type': unit}); const r = await ems.submit(); c.saved('type ' + k, r); S[k] = r.rowId; }
  for (const [k, field, n] of [['leave', 'Number of Days', 10], ['hours', 'Number of Hours', 16]]) { if (S['a' + k]) continue; await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.tan, 'Time Off Type': N[k], 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'End Date': '2027-12-31'}); const f = await ems.visible(field) ? field : 'Number of Days'; c.saw(`the amount field of ${k}: ${f}`); await ems.fill({[f]: n}); const r = await ems.submit(); c.saved('allocation ' + k, r); S['a' + k] = r.rowId; }
  for (const k of ['aleave', 'ahours']) await c.until('Allocations', T.need(k), {'Status': 'Approved'}, 90);
  await balance(c, N.leave, '10 of 10 days left, to be taken by 31 Dec 2027'); await balance(c, N.hours, '16 of 16 hours left, to be taken by 31 Dec 2027');
}, {limit: 290});
