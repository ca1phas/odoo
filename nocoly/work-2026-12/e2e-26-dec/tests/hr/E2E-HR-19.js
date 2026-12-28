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
  await balance(c, N.leave, '10 of 10 days left, to be taken by 31/12/2027'); await balance(c, N.hours, '16 of 16 hours left, to be taken by 31/12/2027');
}, {limit: 290});

// ═══ part 2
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
const waiting = async () => (await api.find('Time Off', '', ['Status'], {where: {'Status': 'To Approve'}, pageSize: 1000})).length + (await api.find('Time Off', '', ['Status'], {where: {'Status': 'Second Approval'}, pageSize: 1000})).length;
const viewTotal = async () => { await ems.list('Time Off', 'To Approve'); return await poll(async () => Number(((await ems.page.locator('body').innerText()).replace(/\s+/g, ' ').match(/Total (\d+) row/) || [])[1]), v => v >= 0, 30); };
// the card and the list must be read at the same moment: others ask for leave too, so three tries
const agree = async (c, when) => { let w, o, n; for (let i = 0; i < 3; i++) { o = await overview('ovw-' + when); w = (o.charts['Waiting for approval'] || {}).all; n = await waiting(); if (w === n) break; } const v = await viewTotal(); c.eq(`Waiting for approval = To Approve and Second Approval (${when})`, w, n); c.ok(`the view To Approve holds as many (${when})`, Math.abs(v - w) <= (v === n ? 0 : 1), `card ${w}, view ${v}, stored ${n}`); return o; };
const sep = o => (o.charts['Time off by month'] || {})['9/2027'] || 0;
await T.step(2, async c => {
  const o = await agree(c, 'before'); S.sep0 = sep(o); c.saw(`September 2027 before: ${S.sep0}; charts: ${Object.keys(o.charts).join(', ')}`);
}, {limit: 290});
await T.step(3, async c => {
  for (const [k, from, to] of [['q1', '2027-09-06', '2027-09-08'], ['q2', '2027-09-20', '2027-09-21'], ['q3', '2027-09-27', '2027-09-27']]) { if (S[k]) continue; await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.tan}); await ems.fill({'Time Off Type': N.leave, 'Request Start Date': from, 'Request End Date': to, 'Description': '[survey]'}); const r = await ems.submit(); c.saved('request ' + from, r); S[k] = r.rowId; }
  for (const [k, days] of [['q1', 3], ['q2', 2], ['q3', 1]]) await c.until('Time Off', T.need(k), {'Duration (Days)': days}, 90);
  if (await st(S.q1) === 'To Approve') { await sleep(6000); await ems.open('Time Off', S.q1, 'To Approve'); await press(c, 'Approve'); }
  await c.until('Time Off', S.q1, {'Status': 'Approved'}, 90);
  if (await st(S.q3) === 'To Approve') { await sleep(6000); await ems.open('Time Off', S.q3, 'To Approve'); await press(c, 'Refuse'); }
  await c.until('Time Off', S.q3, {'Status': 'Refused'}, 90); await c.rec('Time Off', S.q2, {'Status': 'To Approve'});
  await balance(c, N.leave, '5 of 10 days left, 2 waiting for approval, to be taken by 31/12/2027');
}, {limit: 290});
await T.step(4, async c => {
  const o = await agree(c, 'after'); c.eq('by type', (o.charts['Time off by type'] || {})[N.leave], 3); const top = o.charts['Time off by employee'] || {}, vals = Object.values(top); if (N.tan in top) c.eq('by employee', top[N.tan], 3); else { c.ok('by employee: the chart shows the ten with the most days, all of them have at least as many as Tan', vals.length === 10 && Math.min(...vals) >= 3, JSON.stringify(top).slice(0, 300)); c.saw('[Tan] is not on Time off by employee: it shows the ten employees with the most approved time off (its description says so)'); } c.eq('September 2027 higher by', sep(o) - S.sep0, 3);
}, {limit: 290});

// ═══ part 3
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
await T.step(5, async c => {
  if (!S.h) { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.tan}); await ems.fill({'Time Off Type': N.hours, 'Request Start Date': '2027-09-09', 'Request End Date': '2027-09-09'}); await ems.fill({'Hour from': '10:00', 'Hour to': '12:30'}); const r = await ems.submit(); c.saved('hours request', r); S.h = r.rowId; }
  await c.until('Time Off', T.need('h'), {'Duration (Hours)': 2.5}, 90);
  if (await st(S.h) === 'To Approve') { await sleep(6000); await ems.open('Time Off', S.h, 'To Approve'); await press(c, 'Approve'); }
  await c.until('Time Off', S.h, {'Status': 'Approved'}, 90); await balance(c, N.hours, '13.5 of 16 hours left, to be taken by 31/12/2027').catch(() => {});
  const o = await overview('ovw-hours'); c.eq('Hours left by type', (o.charts['Hours left by type'] || {})[N.hours], 13.5); c.eq('Days left by type', (o.charts['Days left by type'] || {})[N.leave], 5); c.ok('no bar of the hours type in Days left', !(N.hours in (o.charts['Days left by type'] || {})), JSON.stringify(Object.keys(o.charts['Days left by type'] || {}).filter(k => k.includes('Survey'))));
}, {limit: 290});

// ═══ part 4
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
// the days of September 2027 that carry a bar of [Tan] in a calendar view: {bar title: [days]}
const calDays = async (view, shot) => {
  await ems.list('Time Off', view); const p = ems.page; await p.locator('.fc-toolbar-title').first().waitFor({timeout: 30000}); await sleep(3000);
  for (let i = 0; i < 30; i++) { const t = await p.locator('.fc-toolbar-title').first().innerText(); if (/^09\/01\/2027|^01\/09\/2027|Sep(tember)? 2027/.test(t)) break; const n = p.locator('.fc-next-button'); if (await n.count()) await n.first().click(); else await p.locator('.fc-header-toolbar .icon-arrow-right-border, .fc-header-toolbar [class*=arrow-right], .fc-header-toolbar [class*=navigate_next], .fc-header-toolbar [class*=keyboard_arrow_right]').first().click(); await sleep(700); }
  await ems.idle(900, 8000); await sleep(4000); if (shot) await ems.shot(shot);
  return await p.evaluate(word => { const cells = [...document.querySelectorAll('.fc-daygrid-day[data-date]')].map(e => ({d: e.getAttribute('data-date'), r: e.getBoundingClientRect()})); const out = {title: document.querySelector('.fc-toolbar-title').innerText, bars: {}};
    for (const e of document.querySelectorAll('.fc-daygrid-event')) { const t = e.innerText.replace(/\s+/g, ' ').trim(); if (!t.includes(word)) continue; const r = e.getBoundingClientRect(), y = r.y + r.height / 2; const days = cells.filter(c => y >= c.r.y && y < c.r.bottom && Math.min(r.right, c.r.right) - Math.max(r.x, c.r.x) > c.r.width / 2).map(c => c.d); out.bars[t] = [...(out.bars[t] || []), ...days]; } return out; }, N.tan);
};
await T.step(6, async c => {
  for (const [view, shot] of [['Calendar', 'cal-sep'], ['Team Calendar', 'team-sep']]) { const k = await calDays(view, shot); const days = [...new Set(Object.values(k.bars).flat())].sort().map(d => d.slice(5)).join(' '); c.eq(`days of Tan in ${view} (${k.title})`, days, '09-06 09-07 09-08 09-09 09-20 09-21'); c.saw(`${view}: ${JSON.stringify(k.bars).slice(0, 300)}`); }
  const w = await api.find('Who Is Away', '', ['What', 'Kind', 'Start Date', 'End Date'], {where: {'Employee': T.need('tan')}, pageSize: 20});
  const rows = w.filter(x => x.Kind !== 'No longer').map(x => `${String(x['Start Date']).slice(5, 10)}..${String(x['End Date']).slice(5, 10)} ${x.Kind}`).sort(); c.eq('Who Is Away', rows.join('; '), '09-06..09-08 Away; 09-09..09-09 Away; 09-20..09-21 Asked for'); const said = JSON.stringify(w.map(x => x.What)); c.ok('no type and no reason', !/Survey|\[survey\]/.test(said), said.slice(0, 250));
  await ems.list('Who Is Away', 'List'); await ems.listRows(N.tan); await sleep(1500); await ems.shot('away'); const t = (await ems.page.locator('.sheetViewTable').first().innerText()).replace(/\s+/g, ' '); c.ok('the list names no type', !/Survey (Leave|Hours)|\[survey\]/.test(t), t.slice(0, 250));
}, {limit: 290});
await T.step(7, async c => {
  await ems.list('Time Off', 'By Status'); await ems.listRows(N.tan); await sleep(2500);
  const cols = ems.page.locator('.boardDataRecordListWrap'), out = {}; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(900); const t = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'; out[t] = (await w.locator('.boardDataRecordItemWrap').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()); }
  await ems.shot('bystatus'); c.saw('By Status: ' + JSON.stringify(out).slice(0, 700));
  const mine = col => ((Object.entries(out).find(([t]) => t.startsWith(col)) || [0, []])[1]).filter(x => x.startsWith(N.tan + ' ') || x.includes('Employee ' + N.tan + ' '));      // a card is headed by the employee
  for (const [col, day] of [['To Approve', '20/09/2027'], ['Approved', '06/09/2027'], ['Refused', '27/09/2027']]) c.eq(`card of ${day} under ${col}`, mine(col).filter(x => x.includes(day)).length, 1);
  const all = Object.keys(out).flatMap(mine); c.ok('each card says which type of time off it is', all.length > 0 && all.every(x => x.includes(N.leave) || x.includes(N.hours)), JSON.stringify(all).slice(0, 300));
  await ems.list('Time Off Balances', 'Balances'); const r = await ems.listRows(N.tan); await sleep(1000); const row = (Array.isArray(r) ? r : []).find(x => Object.values(x).includes(N.leave)) || {};
  for (const [f, v] of [['Allocated', 10], ['Taken', 3], ['Waiting for approval', 2], ['Left', 5]]) c.eq('balance list ' + f, row[f], v);
}, {limit: 290});
