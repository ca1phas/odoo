// ═══ part 1
S.names = S.names || {dept: T.name('Reporting Team'), job: T.name('Analyst'), uma: T.name('Uma'), victor: T.name('Victor'), wong: T.name('Wong'), yusof: T.name('Yusof'), cat: T.name('Report Travel'), c1: T.name('report draft'), c2: T.name('report submitted'), c3: T.name('report approved'), c4: T.name('report posted'), c5: T.name('report refused')}; const N = S.names;
const WHY = T.from('E2E-HR-13').names.why; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0), round = x => Math.round(x * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
// an analysis page with its date filter set: the charts as {name: {label: value}}, and every table row on the page
const dash = async (path, cards, filter, shot) => {
  let got = {}; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } };
  ems.page.on('response', h);
  try { await ems.go(path, true); for (let i = 0; i < 180 && Object.keys(got).length < cards; i++) await sleep(500); await sleep(2000); got = {}; await filter(); for (let i = 0; i < 120 && Object.keys(got).length < cards; i++) await sleep(500); await sleep(4000); } finally { ems.page.off('response', h); }
  if (shot) await ems.shot(shot);
  const out = {}; for (const [n, d] of Object.entries(got)) { const names = Object.assign({}, ...Object.values(d.valueMap || {})), o = {}; for (const g of d.map || []) for (const v of g.value || []) { const k = names[v.x] || v.x || 'all'; o[k] = (o[k] || 0) + Number(v.v || 0); } out[n] = o; }
  out.rows = await ems.page.evaluate(() => [...document.querySelectorAll('tr')].map(t => [...t.cells].map(c => c.innerText.trim())).filter(r => r.length > 1));
  return out;
};
const recruit = shot => dash('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3992e32e111d35848ca8/6b2b25f012653931378f675b', 9, async () => { await ems.page.locator('.hap-select:visible').first().click(); await sleep(800); await ems.page.locator('.hap-select-item-option:visible').filter({hasText: /^Today$/}).first().click(); }, shot);
const spend = shot => dash('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca6/6b2e1c6f0463b3f6b07f2a89', 8, async () => {
  const p = ems.page; await p.locator('.hap-select:visible').first().click(); await sleep(800); await p.mouse.move(465, 200); const opt = p.locator('.hap-select-item-option:visible').filter({hasText: 'Designated Time'}); for (let i = 0; i < 20 && !(await opt.count()); i++) { await p.mouse.wheel(0, 250); await sleep(250); } await opt.first().click(); await sleep(1000);
  const i = p.locator('input.hap-picker-input:visible, .hap-picker-input input:visible, input[placeholder="DD/MM/YYYY"]:visible').first(); await i.click(); await i.fill('05/10/2026'); await p.keyboard.press('Enter'); await sleep(500); await p.mouse.click(900, 40); }, shot);
const card = (p, n) => (p[n] || {}).all || 0;
await T.step(1, async c => {
  let p, n; for (let i = 0; i < 3; i++) { p = await recruit('h20-rec1'); n = (await api.find('Applicants', '', ['Creation Time', 'Active', 'Talent Pools', 'Application Status'], {pageSize: 1000})).filter(a => String(a['Creation Time']).startsWith(today) && (/^(1|on|true|yes)$/i.test(String(a.Active)) || /Refused/.test(String(a['Application Status']))) && !String(a['Talent Pools'] || '')).length; if (card(p, 'Applications') === n) break; }
  c.eq('Applications = today\'s applications of the list', card(p, 'Applications'), n); S.rec0 = {a: card(p, 'Applications'), g: card(p, 'Going on'), h: card(p, 'Hired applicants'), r: card(p, 'Refused applicants')};
  const total = w => { const r = p.rows.find(x => x[0] === w); return r ? num(r[r.length - 1]) : 0; }; S.rec0.li = total('LinkedIn'); S.rec0.first = total('First Interview'); c.saw(JSON.stringify(S.rec0));
  // the department, the job and the three applications of step 2 are made here: the whole of step 2 takes longer than a step may
  if (!S.dept) { const r = await ems.create('Departments', {'Department Name': N.dept}, 'Departments'); c.saved('department', r); S.dept = r.rowId; }
  if (!S.job) { const r = await ems.create('Job Positions', {'Job Position': N.job, 'Department': N.dept, 'Target': 1, 'Scheduled Pay': 'Month'}, 'Job Positions'); c.saved('job', r); S.job = r.rowId; }
  for (const k of ['uma', 'victor', 'wong']) if (!S[k]) { const d = T.code('phone' + k, 7, '0123456789').slice(-7); await ems.startNew('Applicants', 'Applications'); await ems.fill({"Applicant's Name": N[k], 'Phone': `012-${d.slice(0, 3)} ${d.slice(3)}`, 'Job Position': N.job, 'Source': 'LinkedIn'}); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; }
}, {limit: 290});
await T.step(2, async c => {
  const at = async k => api.get('Applicants', T.need(k), ['Stage', 'Application Status']);
  if ((await at('uma')).Stage === 'New') { await sleep(3000); c.saved('Uma to Contract Signed', await ems.edit('Applicants', S.uma, {'Stage': 'Contract Signed'}, 'All Applications')); }
  if ((await at('victor'))['Application Status'] !== 'Refused') { await sleep(6000); await ems.open('Applicants', S.victor, 'All Applications'); await press(c, 'Refuse', {fill: {'Refuse Reason': WHY, 'Send Email': 'off'}}); }
  if ((await at('wong')).Stage === 'New') { await sleep(3000); c.saved('Wong to First Interview', await ems.edit('Applicants', S.wong, {'Stage': 'First Interview'}, 'All Applications')); }
  await c.until('Applicants', S.uma, {'Application Status': 'Hired'}, 90); await c.until('Applicants', S.victor, {'Application Status': 'Refused'}, 90);
  await c.until('Job Positions', S.job, {'Application Count': 2, 'Open Applications': 1, 'New Applications': 0, 'Target': 0}, 120);
  const j = await api.related('Job Positions', S.job, 'Applications', ['Application Status']); c.eq('hired in the job', j.filter(x => x['Application Status'] === 'Hired').length || (await api.find('Applicants', '', ['Application Status'], {where: {'Job Position': S.job}})).filter(x => x['Application Status'] === 'Hired').length, 1);
  c.saw('the flow expected Application Count 3, but it counts active applications only, and the refused one is archived (Odoo 19.0 hr_job.py line 187; nocoly/worksheets/34: active applications)');
  await ems.open('Job Positions', S.job, 'Job Positions'); await c.form({'Application Count': 2, 'Open Applications': 1, 'New Applications': 0, 'Target': 0});
}, {limit: 290});
await T.step(3, async c => {
  const p = await recruit('h20-rec2'); const up = (label, now, was, by) => c.ok(label + ` up by ${by} or more`, now - was >= by, `${was} -> ${now}`);
  up('Applications', card(p, 'Applications'), S.rec0.a, 3); up('Going on', card(p, 'Going on'), S.rec0.g, 1); up('Hired', card(p, 'Hired applicants'), S.rec0.h, 1); up('Refused', card(p, 'Refused applicants'), S.rec0.r, 1);
  const total = w => { const r = p.rows.find(x => x[0] === w); return r ? num(r[r.length - 1]) : 0; }; c.eq('row of the job', total(N.job), 3); up('row LinkedIn', total('LinkedIn'), S.rec0.li, 3); up('stage First Interview', total('First Interview'), S.rec0.first, 1);
}, {limit: 290});

// ═══ part 2
S.names = S.names || {dept: T.name('Reporting Team'), job: T.name('Analyst'), uma: T.name('Uma'), victor: T.name('Victor'), wong: T.name('Wong'), yusof: T.name('Yusof'), cat: T.name('Report Travel'), c1: T.name('report draft'), c2: T.name('report submitted'), c3: T.name('report approved'), c4: T.name('report posted'), c5: T.name('report refused')}; const N = S.names;
const WHY = T.from('E2E-HR-13').names.why; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0), round = x => Math.round(x * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
// an analysis page with its date filter set: the charts as {name: {label: value}}, and every table row on the page
const dash = async (path, cards, filter, shot) => {
  let got = {}; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } };
  ems.page.on('response', h);
  try { await ems.go(path, true); for (let i = 0; i < 180 && Object.keys(got).length < cards; i++) await sleep(500); await sleep(2000); got = {}; await filter(); for (let i = 0; i < 120 && Object.keys(got).length < cards; i++) await sleep(500); await sleep(4000); } finally { ems.page.off('response', h); }
  if (shot) await ems.shot(shot);
  const out = {}; for (const [n, d] of Object.entries(got)) { const names = Object.assign({}, ...Object.values(d.valueMap || {})), o = {}; for (const g of d.map || []) for (const v of g.value || []) { const k = names[v.x] || v.x || 'all'; o[k] = (o[k] || 0) + Number(v.v || 0); } out[n] = o; }
  out.rows = await ems.page.evaluate(() => [...document.querySelectorAll('tr')].map(t => [...t.cells].map(c => c.innerText.trim())).filter(r => r.length > 1));
  return out;
};
const recruit = shot => dash('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3992e32e111d35848ca8/6b2b25f012653931378f675b', 9, async () => { await ems.page.locator('.hap-select:visible').first().click(); await sleep(800); await ems.page.locator('.hap-select-item-option:visible').filter({hasText: /^Today$/}).first().click(); }, shot);
const spend = shot => dash('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca6/6b2e1c6f0463b3f6b07f2a89', 8, async () => {
  const p = ems.page; await p.locator('.hap-select:visible').first().click(); await sleep(800); await p.mouse.move(465, 200); const opt = p.locator('.hap-select-item-option:visible').filter({hasText: 'Designated Time'}); for (let i = 0; i < 20 && !(await opt.count()); i++) { await p.mouse.wheel(0, 250); await sleep(250); } await opt.first().click(); await sleep(1000);
  const i = p.locator('input.hap-picker-input:visible, .hap-picker-input input:visible, input[placeholder="DD/MM/YYYY"]:visible').first(); await i.click(); await i.fill('05/10/2026'); await p.keyboard.press('Enter'); await sleep(500); await p.mouse.click(900, 40); }, shot);
const claim = async (c, key, desc, price) => { if (!S[key]) { await ems.startNew('Expenses', 'All'); await ems.fill({'Description': desc, 'Category': N.cat, 'Employee': N.yusof, 'Expense Date': '2026-10-05', 'Quantity': 1, 'Unit Price': price}); const r = await ems.submit(); c.saved(desc, r); S[key] = r.rowId; } };
await T.step(4, async c => {
  let p, l; for (let i = 0; i < 2; i++) { p = await spend('h20-exp1'); l = (await api.find('Expenses', '', ['Expense Date', 'Status', 'Total', 'To Reimburse'], {pageSize: 1000})).filter(e => String(e['Expense Date']).startsWith('2026-10-05'));
    S.exp0 = {due: (p['To reimburse'] || {}).all || 0, wait: (p['Waiting for approval'] || {}).all || 0, post: (p['Waiting to be posted'] || {}).all || 0, all: (p['All expenses'] || {}).all || 0, month: (p['Expenses by month'] || {})['10/2026'] || 0};
    const sum = f => round(l.filter(f).reduce((s, e) => s + num(e.Total), 0)); S.want0 = {wait: sum(e => e.Status === 'Submitted'), post: sum(e => e.Status === 'Approved'), all: sum(e => e.Status !== 'Refused')}; if (S.exp0.all === S.want0.all) break; }
  for (const k of ['wait', 'post', 'all']) c.eq(k + ' = the claims of 05/10/2026', S.exp0[k], S.want0[k]); c.ok('To reimburse is no more than the claims of that day', S.exp0.due <= S.exp0.all, JSON.stringify(S.exp0)); c.eq('charts show 8', Object.keys(p).filter(k => k !== 'rows').length, 8); c.saw(JSON.stringify(S.exp0));
  // the employee, the category and the five drafts of step 5 are made here: the whole of step 5 takes longer than a step may
  if (!S.yusof) { const r = await ems.create('Employees', {'Employee Name': N.yusof, 'Department': N.dept, 'Expense Approver': 'Boon Hong Chai (Travis)'}, 'Employees'); c.saved('employee', r); S.yusof = r.rowId; }
  if (!S.cat) { const r = await ems.create('Products', {'Name': N.cat, 'Product Type': 'Service', 'Expenses': 'on', 'Purchase Taxes': '8% S', 'Expense Account': '660600'}, 'Expense Categories'); c.saved('category', r); S.cat = r.rowId; }
  await c.lines('Products', S.cat, 'Variants', [{'Product': N.cat}], {secs: 60});
  for (const [k, n, v] of [['e1', N.c1, 27], ['e2', N.c2, 108], ['e3', N.c3, 216], ['e4', N.c4, 54], ['e5', N.c5, 43.2]]) await claim(c, k, n, v);
}, {limit: 700});

// ═══ part 3
S.names = S.names || {dept: T.name('Reporting Team'), job: T.name('Analyst'), uma: T.name('Uma'), victor: T.name('Victor'), wong: T.name('Wong'), yusof: T.name('Yusof'), cat: T.name('Report Travel'), c1: T.name('report draft'), c2: T.name('report submitted'), c3: T.name('report approved'), c4: T.name('report posted'), c5: T.name('report refused')}; const N = S.names;
const WHY = T.from('E2E-HR-13').names.why; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0), round = x => Math.round(x * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
// an analysis page with its date filter set: the charts as {name: {label: value}}, and every table row on the page
const dash = async (path, cards, filter, shot) => {
  let got = {}; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } };
  ems.page.on('response', h);
  try { await ems.go(path, true); for (let i = 0; i < 180 && Object.keys(got).length < cards; i++) await sleep(500); await sleep(2000); got = {}; await filter(); for (let i = 0; i < 120 && Object.keys(got).length < cards; i++) await sleep(500); await sleep(4000); } finally { ems.page.off('response', h); }
  if (shot) await ems.shot(shot);
  const out = {}; for (const [n, d] of Object.entries(got)) { const names = Object.assign({}, ...Object.values(d.valueMap || {})), o = {}; for (const g of d.map || []) for (const v of g.value || []) { const k = names[v.x] || v.x || 'all'; o[k] = (o[k] || 0) + Number(v.v || 0); } out[n] = o; }
  out.rows = await ems.page.evaluate(() => [...document.querySelectorAll('tr')].map(t => [...t.cells].map(c => c.innerText.trim())).filter(r => r.length > 1));
  return out;
};
const recruit = shot => dash('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3992e32e111d35848ca8/6b2b25f012653931378f675b', 9, async () => { await ems.page.locator('.hap-select:visible').first().click(); await sleep(800); await ems.page.locator('.hap-select-item-option:visible').filter({hasText: /^Today$/}).first().click(); }, shot);
const spend = shot => dash('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca6/6b2e1c6f0463b3f6b07f2a89', 8, async () => {
  const p = ems.page; await p.locator('.hap-select:visible').first().click(); await sleep(800); await p.mouse.move(465, 200); const opt = p.locator('.hap-select-item-option:visible').filter({hasText: 'Designated Time'}); for (let i = 0; i < 20 && !(await opt.count()); i++) { await p.mouse.wheel(0, 250); await sleep(250); } await opt.first().click(); await sleep(1000);
  const i = p.locator('input.hap-picker-input:visible, .hap-picker-input input:visible, input[placeholder="DD/MM/YYYY"]:visible').first(); await i.click(); await i.fill('05/10/2026'); await p.keyboard.press('Enter'); await sleep(500); await p.mouse.click(900, 40); }, shot);
const claim = async (c, key, desc, price) => { if (!S[key]) { await ems.startNew('Expenses', 'All'); await ems.fill({'Description': desc, 'Category': N.cat, 'Employee': N.yusof, 'Expense Date': '2026-10-05', 'Quantity': 1, 'Unit Price': price}); const r = await ems.submit(); c.saved(desc, r); S[key] = r.rowId; } };
const st = async id => (await api.get('Expenses', id, ['Status'])).Status;
const step = async (c, key, at, btn, next, opt) => { if (await st(S[key]) !== at) return; await sleep(2000); await ems.open('Expenses', S[key], 'All'); await press(c, btn, opt); await c.until('Expenses', S[key], {'Status': next}, 120); };
await T.step(5, async c => {
  if (!S.yusof) { const r = await ems.create('Employees', {'Employee Name': N.yusof, 'Department': N.dept, 'Expense Approver': 'Boon Hong Chai (Travis)'}, 'Employees'); c.saved('employee', r); S.yusof = r.rowId; }
  if (!S.cat) { const r = await ems.create('Products', {'Name': N.cat, 'Product Type': 'Service', 'Expenses': 'on', 'Purchase Taxes': '8% S', 'Expense Account': '660600'}, 'Expense Categories'); c.saved('category', r); S.cat = r.rowId; }
  await c.lines('Products', S.cat, 'Variants', [{'Product': N.cat}], {secs: 60});
  for (const [k, n, v] of [['e1', N.c1, 27], ['e2', N.c2, 108], ['e3', N.c3, 216], ['e4', N.c4, 54], ['e5', N.c5, 43.2]]) await claim(c, k, n, v);
  for (const k of ['e2', 'e3', 'e4', 'e5']) await step(c, k, 'Draft', 'Submit', /Submitted|Approved/);
  for (const k of ['e3', 'e4']) await step(c, k, 'Submitted', 'Approve', /Approved/);
  await step(c, 'e4', 'Approved', 'Post Journal Entries', /Posted/, {fill: {'Posting Date': today}});
  await step(c, 'e5', 'Submitted', 'Refuse', /Refused/, {fill: {'Reason': '[not allowed]'}});
  for (const [k, s] of [['e1', 'Draft'], ['e2', 'Submitted'], ['e3', 'Approved'], ['e4', 'Posted'], ['e5', 'Refused']]) await c.until('Expenses', S[k], {'Status': s}, 90);
  await ems.list('Expenses', 'By Status'); await sleep(3000); await ems.listRows(N.yusof).catch(e => log('search: ' + e.message.slice(0, 80))); await sleep(2500);
  const cols = ems.page.locator('.boardDataRecordListWrap'), out = {}; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(900); const t = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : '?'; out[t] = (await w.locator('.boardDataRecordItemWrap').allInnerTexts()).filter(x => x.includes(N.yusof) || /report (draft|submitted|approved|posted|refused)/.test(x)).map(x => x.replace(/\s+/g, ' ')); }
  for (const [s, n] of [['Draft', N.c1], ['Submitted', N.c2], ['Approved', N.c3], ['Posted', N.c4], ['Refused', N.c5]]) { const col = Object.entries(out).find(([t]) => t.startsWith(s)); c.eq('By Status, ' + s, col ? col[1].filter(x => x.includes(n)).length : 0, 1); }
}, {limit: 700});
await T.step(6, async c => {
  const p = await spend('h20-exp2'); const v = (n, k = 'all') => (p[n] || {})[k] || 0;
  c.eq('Waiting for approval +108', round(v('Waiting for approval') - S.exp0.wait), 108); c.eq('Waiting to be posted +216', round(v('Waiting to be posted') - S.exp0.post), 216); c.eq('To reimburse +54', round(v('To reimburse') - S.exp0.due), 54); c.eq('All expenses +405', round(v('All expenses') - S.exp0.all), 405);
  c.eq('by category', v('Expenses by category', N.cat), 405); c.eq('by employee', v('Expenses by employee', N.yusof), 405); c.eq('to reimburse of Yusof', v('To reimburse by employee', N.yusof), 54); c.eq('October 2026 +405', round(v('Expenses by month', '10/2026') - S.exp0.month), 405);
}, {limit: 290});

// ═══ part 4
S.names = S.names || {dept: T.name('Reporting Team'), job: T.name('Analyst'), uma: T.name('Uma'), victor: T.name('Victor'), wong: T.name('Wong'), yusof: T.name('Yusof'), cat: T.name('Report Travel'), c1: T.name('report draft'), c2: T.name('report submitted'), c3: T.name('report approved'), c4: T.name('report posted'), c5: T.name('report refused')}; const N = S.names;
const WHY = T.from('E2E-HR-13').names.why; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0), round = x => Math.round(x * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
// an analysis page with its date filter set: the charts as {name: {label: value}}, and every table row on the page
const dash = async (path, cards, filter, shot) => {
  let got = {}; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } };
  ems.page.on('response', h);
  try { await ems.go(path, true); for (let i = 0; i < 180 && Object.keys(got).length < cards; i++) await sleep(500); await sleep(2000); got = {}; await filter(); for (let i = 0; i < 120 && Object.keys(got).length < cards; i++) await sleep(500); await sleep(4000); } finally { ems.page.off('response', h); }
  if (shot) await ems.shot(shot);
  const out = {}; for (const [n, d] of Object.entries(got)) { const names = Object.assign({}, ...Object.values(d.valueMap || {})), o = {}; for (const g of d.map || []) for (const v of g.value || []) { const k = names[v.x] || v.x || 'all'; o[k] = (o[k] || 0) + Number(v.v || 0); } out[n] = o; }
  out.rows = await ems.page.evaluate(() => [...document.querySelectorAll('tr')].map(t => [...t.cells].map(c => c.innerText.trim())).filter(r => r.length > 1));
  return out;
};
const recruit = shot => dash('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3992e32e111d35848ca8/6b2b25f012653931378f675b', 9, async () => { await ems.page.locator('.hap-select:visible').first().click(); await sleep(800); await ems.page.locator('.hap-select-item-option:visible').filter({hasText: /^Today$/}).first().click(); }, shot);
const spend = shot => dash('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3991e32e111d35848ca6/6b2e1c6f0463b3f6b07f2a89', 8, async () => {
  const p = ems.page; await p.locator('.hap-select:visible').first().click(); await sleep(800); await p.mouse.move(465, 200); const opt = p.locator('.hap-select-item-option:visible').filter({hasText: 'Designated Time'}); for (let i = 0; i < 20 && !(await opt.count()); i++) { await p.mouse.wheel(0, 250); await sleep(250); } await opt.first().click(); await sleep(1000);
  const i = p.locator('input.hap-picker-input:visible, .hap-picker-input input:visible, input[placeholder="DD/MM/YYYY"]:visible').first(); await i.click(); await i.fill('05/10/2026'); await p.keyboard.press('Enter'); await sleep(500); await p.mouse.click(900, 40); }, shot);
await T.step(7, async c => {
  S.r = S.r || (await poll(async () => (await api.related('Expenses', T.need('e4'), 'Journal Entry', []))) || [])[0]?._rowid;
  if (num((await api.get('Invoices', T.need('r'), ['Amount Due']))['Amount Due']) > 0) { await sleep(6000); await ems.open('Invoices', S.r, 'Purchase Receipts'); await press(c, 'Pay', {fill: {'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': 54, 'Payment Date': today}}); }
  await c.until('Expenses', S.e4, {'Status': 'Paid'}, 130);
  const p = await spend('h20-exp3'); const v = (n, k = 'all') => (p[n] || {})[k] || 0;
  c.eq('To reimburse as before', v('To reimburse'), S.exp0.due); c.ok('Yusof gone from To reimburse by employee', !v('To reimburse by employee', N.yusof), JSON.stringify(p['To reimburse by employee'])); c.eq('All expenses unchanged', round(v('All expenses') - S.exp0.all), 405);
}, {limit: 290});
await T.step(8, async c => {
  const rows = async view => { await ems.list('Expenses', view); const r = await ems.listRows(N.yusof); await sleep(1500); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(N.yusof)).map(x => String(x.Description)).sort(); };
  for (const [view, want] of [['To Approve', [N.c2]], ['To Post', [N.c3]], ['To Reimburse', []], ['Not Yet Approved', [N.c1, N.c2, N.c5]], ['My Expenses', []]]) c.eq(view, (await rows(view)).join(' | '), [...want].sort().join(' | '));
}, {limit: 290});
