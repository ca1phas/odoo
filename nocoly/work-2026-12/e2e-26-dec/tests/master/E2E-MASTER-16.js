// ═══ part 1
const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const B = T.from('E2E-MASTER-02').names, G = T.from('E2E-MASTER-08').names, H = T.from('E2E-MASTER-01').names.co;
const btn = (f, re) => f.locator('button:visible', {hasText: re}).first();
const newOn = async (f, ws, fields, table, line, label = /^\s*New\s*$/) => { await btn(f, label).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta(ws); await ems.fill(fields, {ws}); if (table) await ems.addRow(table, line); await sleep(1500); const r = await ems.submit(); await sleep(3000); return r; };
const listCount = async f => { await Deck.quiet(); const rows = await Deck.rows(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const m = t.match(/\d+-\d+ \/ (\d+)/); return {n: m ? Number(m[1]) : rows.length, rows}; };
const one = async (ws, col, value, show = []) => api.find(ws, '', [col, ...show], {where: {[col]: value}});
S.names = S.names || {svc: T.name('deck service'), park: T.name('deck parking'), job: T.name('glass blower'), app: T.name('deck applicant'), prj: T.name('deck project'), task: T.name('deck task')};
const N = S.names; const P = T.from('E2E-MASTER-08').names.parking;
const saleCard = f => f.locator('.dk-bcard').filter({has: f.locator('button', {hasText: /^\s*New Invoice\s*$/})}).first();
const kpi = async (f, label) => { const b = saleCard(f).locator('button').filter({hasText: label}).first(); await b.waitFor({timeout: 30000}); for (let i = 0; i < 40 && !/\d/.test(await b.innerText()); i++) await sleep(700); return {b, text: (await b.innerText()).replace(/\s+/g, ' ')}; };
const dash = async () => { const f = await view('Invoicing'); await Deck.go('Dashboard'); await saleCard(f).waitFor({timeout: 30000}); await sleep(3000); return f; };
const invoices = () => api.find('Invoices', '', ['Customer / Vendor', 'Status', 'Amount Due'], {where: {'Customer / Vendor': T.need('co')}, pageSize: 100});
await T.step(1, async c => {
  S.co = (await api.find('Contacts', '', ['Name'], {where: {'Name': H}}))[0]._rowid;
  let f = await dash();
  if (!S.inv) { const had = (await invoices()).map(x => x._rowid); await saleCard(f).locator('button', {hasText: /^\s*New Invoice\s*$/}).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta('Invoices'); await ems.fill({'Customer / Vendor': H}, {ws: 'Invoices'}); await sleep(3000); await ems.addRow('Lines', {'Label': N.svc, 'Quantity': 1, 'Unit Price': 100}); await sleep(1500); c.saved('draft', await ems.submit()); await sleep(3000);
    let m = []; for (let i = 0; i < 20 && !m.length; i++) { m = (await invoices()).filter(x => !had.includes(x._rowid)); if (!m.length) await sleep(2000); } c.eq('one new invoice', m.length, 1); S.inv = m[0]._rowid; }
  await c.until('Invoices', T.need('inv'), {'Type': 'Customer Invoice', 'Status': 'Draft', 'Total': 100, 'Tax': x => num(x) === 0}, 90);
  f = await dash(); const k = await kpi(f, 'To Validate'); const said = num(k.text.match(/\d[\d,]*/)[0]); await k.b.click(); await sleep(3000); const l = await listCount(f); c.eq('To Validate = the list', l.n, said);
  await Deck.search(H); const r = await Deck.rows(); c.ok('own draft of 100.00 in it', r.some(x => Object.values(x).some(v => /RM 100\.00/.test(v))), JSON.stringify(r[0]).slice(0, 220));
}, {limit: 235});
await T.step(2, async c => {
  let f = await dash();
  if ((await api.get('Invoices', T.need('inv'), ['Status'])).Status === 'Draft') { await (await kpi(f, 'To Validate')).b.click(); await sleep(2500); await Deck.search(H); await f.locator('.dk-row', {hasText: 'RM 100.00'}).first().locator('td').nth(2).click(); await f.locator('.dk-form').first().waitFor({timeout: 30000}); await Deck.quiet(); await Deck.press('Confirm'); await sleep(2000); const d = await Deck.dialog(); if (d) c.saw('window: ' + d.slice(0, 120)); }
  await c.until('Invoices', S.inv, {'Status': 'Posted', 'Amount Due': 100}, 90); S.no = (await api.get('Invoices', S.inv, ['Number'])).Number;
  await sleep(8000); c.eq('posted on the page', (await Deck.form().catch(() => ({on: ''}))).on || 'no form', /Posted|no form/);
  f = await dash(); await (await kpi(f, 'To Validate')).b.click(); await sleep(3000); await Deck.search(H); let r = await Deck.rows(); c.ok('left To Validate', !r.some(x => Object.values(x).includes(S.no) || Object.values(x).some(v => /RM 100\.00/.test(v))), r.length + ' rows');
  f = await dash(); const k = await kpi(f, 'Unpaid'); c.saw('button: ' + k.text); const said = num(k.text.match(/\d[\d,]*/)[0]), sum = k.text.match(/RM\s*(-?[\d,.]+)\s*([kM]?)/); const sv = sum ? num(sum[1]) * (sum[2] === 'k' ? 1000 : sum[2] === 'M' ? 1e6 : 1) : NaN;
  await k.b.click(); await sleep(4000); const l = await listCount(f); c.eq('Unpaid number = the list', l.n, said);
  let due = 0, other = []; for (let page = 0; page < 6; page++) { const x = await f.locator('.dk').first().evaluate(e => { const tb = [...e.querySelectorAll('table')].find(t => t.offsetWidth), h = [...tb.querySelectorAll('thead th')].map(t => t.innerText), i = h.indexOf('Amount Due'); return {foot: [...tb.querySelectorAll('tfoot tr')].map(r => r.children[i].innerText)[0] || '', cur: [...tb.querySelectorAll('tbody tr')].map(r => r.children[i] && r.children[i].innerText).filter(v => v && !/^RM/.test(v))}; });
    due += num(x.foot); other.push(...x.cur); const next = f.locator('button[title="Next"], button[aria-label="Next"]').first(); if (!(await next.count()) || await next.isDisabled()) break; await next.click(); await sleep(3500); await Deck.quiet(); }
  c.ok('Unpaid sum = sum of the list (ringgit)', Math.abs(due - sv) <= (sum[2] === 'k' ? 60 : sum[2] === 'M' ? 60000 : 1), `button ${k.text}; Amount Due of all pages ${due.toFixed(2)}; rows in another currency ${other.length}`);
  await Deck.search(S.no); r = await Deck.rows(); c.ok('own invoice with Amount Due 100.00', r.some(x => Object.values(x).includes(S.no) && x['Amount Due'] === 'RM 100.00'), JSON.stringify(r[0]).slice(0, 250));
  await c.rec('Invoices', S.inv, {'Status': 'Posted', 'Amount Due': 100});
}, {limit: 235});

// ═══ part 2
const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const B = T.from('E2E-MASTER-02').names, G = T.from('E2E-MASTER-08').names, H = T.from('E2E-MASTER-01').names.co;
const btn = (f, re) => f.locator('button:visible', {hasText: re}).first();
const newOn = async (f, ws, fields, table, line, label = /^\s*New\s*$/) => { await btn(f, label).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta(ws); await ems.fill(fields, {ws}); if (table) await ems.addRow(table, line); await sleep(1500); const r = await ems.submit(); await sleep(3000); return r; };
const listCount = async f => { await Deck.quiet(); const rows = await Deck.rows(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const m = t.match(/\d+-\d+ \/ (\d+)/); return {n: m ? Number(m[1]) : rows.length, rows}; };
const one = async (ws, col, value, show = []) => api.find(ws, '', [col, ...show], {where: {[col]: value}});
S.names = S.names || {svc: T.name('deck service'), park: T.name('deck parking'), job: T.name('glass blower'), app: T.name('deck applicant'), prj: T.name('deck project'), task: T.name('deck task')};
const N = S.names; const P = T.from('E2E-MASTER-08').names.parking;
const saleCard = f => f.locator('.dk-bcard').filter({has: f.locator('button', {hasText: /^\s*New Invoice\s*$/})}).first();
const kpi = async (f, label) => { const b = saleCard(f).locator('button').filter({hasText: label}).first(); await b.waitFor({timeout: 30000}); for (let i = 0; i < 40 && !/\d/.test(await b.innerText()); i++) await sleep(700); return {b, text: (await b.innerText()).replace(/\s+/g, ' ')}; };
const dash = async () => { const f = await view('Invoicing'); await Deck.go('Dashboard'); await saleCard(f).waitFor({timeout: 30000}); await sleep(3000); return f; };
const invoices = () => api.find('Invoices', '', ['Customer / Vendor', 'Status', 'Amount Due'], {where: {'Customer / Vendor': T.need('co')}, pageSize: 100});
const exps = () => api.find('Expenses', '', ['Description', 'Status', 'Total'], {where: {'Description': N.park}});
const amounts = async f => { await sleep(2500); await Deck.quiet(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const g = re => { const m = t.match(re); return m ? num(m[1]) : NaN; }; return {submit: g(/RM (-?[\d,.]+) To Submit/), waiting: g(/RM (-?[\d,.]+) Waiting Approval/)}; };
const mine = async () => { const f = await view('Expenses'); await Deck.go('My Expenses'); await f.locator('.dk-row').first().waitFor({timeout: 30000}); return f; };
const drafts = async f => { const rows = await Deck.rows(); return rows.filter(r => r.Status === 'Draft').reduce((a, r) => a + num(r.Total), 0); };
await T.step(3, async c => {
  let f = await mine();
  if (!(await exps()).length) { S.before = await amounts(f); await btn(f, /^\s*New\s*$/).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta('Expenses'); await ems.fill({'Description': N.park, 'Category': P}, {ws: 'Expenses'}); await sleep(2500); await ems.fill({'Unit Price': 12}, {ws: 'Expenses'}); await sleep(1500); c.saw('employee as filled in: ' + await ems.value('Employee').catch(() => '?')); c.saved('expense', await ems.submit()); await sleep(3000); }
  const e = await exps(); c.eq('one expense', e.length, 1); S.exp = e[0]._rowid; await c.until('Expenses', S.exp, {'Status': 'Draft', 'Total': 12}, 60);
  f = await mine(); const a = await amounts(f), d = await drafts(f); c.eq('To Submit = sum of the drafts', a.submit, d); c.ok('the 12.00 is in it', d >= 12, `To Submit ${a.submit}, before ${S.before && S.before.submit}`); S.after3 = a;
}, {limit: 235});
await T.step(4, async c => {
  let f = await mine(); const a = await amounts(f);
  const open = async () => { f = await mine(); await Deck.search(N.park); await f.locator('.dk-row', {hasText: N.park}).first().locator('td').nth(2).click(); await f.locator('.dk-form').first().waitFor({timeout: 30000}); await Deck.quiet(); };
  const act = async (name) => { await Deck.press(name); await sleep(1500); const d = await Deck.dialog(); if (d) { c.saw(name + ' window: ' + d.slice(0, 100)); await f.locator('.dk-dialog button:visible').filter({hasText: new RegExp('^\\s*(' + name + '|Confirm|OK|Yes|Delete)\\s*$')}).first().click(); } };
  await open(); await act('Submit'); await c.until('Expenses', T.need('exp'), {'Status': 'Submitted'}, 90);
  f = await mine(); const b = await amounts(f); c.eq('left To Submit', a.submit - b.submit, 12); c.eq('came to Waiting Approval', b.waiting - a.waiting, 12);
  await open(); await act('Reset'); await c.until('Expenses', S.exp, {'Status': 'Draft'}, 90);
  await open(); await act('Delete Expense'); for (let i = 0; i < 30 && (await exps()).length; i++) await sleep(2000); c.eq('gone', (await exps()).length, 0);
  f = await mine(); const z = await amounts(f); c.eq('To Submit as before step 3', z.submit, S.before.submit); c.eq('Waiting Approval as before step 3', z.waiting, S.before.waiting);
}, {limit: 235});

// ═══ part 3
const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const B = T.from('E2E-MASTER-02').names, G = T.from('E2E-MASTER-08').names, H = T.from('E2E-MASTER-01').names.co;
const btn = (f, re) => f.locator('button:visible', {hasText: re}).first();
const newOn = async (f, ws, fields, table, line, label = /^\s*New\s*$/) => { await btn(f, label).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta(ws); await ems.fill(fields, {ws}); if (table) await ems.addRow(table, line); await sleep(1500); const r = await ems.submit(); await sleep(3000); return r; };
const listCount = async f => { await Deck.quiet(); const rows = await Deck.rows(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const m = t.match(/\d+-\d+ \/ (\d+)/); return {n: m ? Number(m[1]) : rows.length, rows}; };
const one = async (ws, col, value, show = []) => api.find(ws, '', [col, ...show], {where: {[col]: value}});
S.names = S.names || {svc: T.name('deck service'), park: T.name('deck parking'), job: T.name('glass blower'), app: T.name('deck applicant'), prj: T.name('deck project'), task: T.name('deck task')};
const N = S.names; const P = T.from('E2E-MASTER-08').names.parking;
const saleCard = f => f.locator('.dk-bcard').filter({has: f.locator('button', {hasText: /^\s*New Invoice\s*$/})}).first();
const kpi = async (f, label) => { const b = saleCard(f).locator('button').filter({hasText: label}).first(); await b.waitFor({timeout: 30000}); for (let i = 0; i < 40 && !/\d/.test(await b.innerText()); i++) await sleep(700); return {b, text: (await b.innerText()).replace(/\s+/g, ' ')}; };
const dash = async () => { const f = await view('Invoicing'); await Deck.go('Dashboard'); await saleCard(f).waitFor({timeout: 30000}); await sleep(3000); return f; };
const invoices = () => api.find('Invoices', '', ['Customer / Vendor', 'Status', 'Amount Due'], {where: {'Customer / Vendor': T.need('co')}, pageSize: 100});
const exps = () => api.find('Expenses', '', ['Description', 'Status', 'Total'], {where: {'Description': N.park}});
const amounts = async f => { await sleep(2500); await Deck.quiet(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const g = re => { const m = t.match(re); return m ? num(m[1]) : NaN; }; return {submit: g(/RM (-?[\d,.]+) To Submit/), waiting: g(/RM (-?[\d,.]+) Waiting Approval/), reimburse: g(/RM (-?[\d,.]+) Waiting Reimbursement/)}; };
const mine = async () => { const f = await view('Expenses'); await Deck.go('My Expenses'); await f.locator('.dk-row').first().waitFor({timeout: 30000}); return f; };
const drafts = async f => { const rows = await Deck.rows(); return rows.filter(r => r.Status === 'Draft').reduce((a, r) => a + num(r.Total), 0); };
await T.step(4, async c => {
  let f = await mine(); const a = await amounts(f);
  const open = async () => { f = await mine(); await Deck.search(N.park); await f.locator('.dk-row', {hasText: N.park}).first().locator('td').nth(2).click(); await f.locator('.dk-form').first().waitFor({timeout: 30000}); await Deck.quiet(); };
  const act = async (name) => { await Deck.press(name); await sleep(1500); const d = await Deck.dialog(); if (d) { c.saw(name + ' window: ' + d.slice(0, 100)); await f.locator('.dk-dialog button:visible').filter({hasText: new RegExp('^\\s*(' + name + '|Confirm|OK|Yes|Delete)\\s*$')}).first().click(); } };
  const emp = await api.find('Employees', '', ['Employee Name', 'Manager'], {where: {'Employee Name': (await api.get('Expenses', T.need('exp'), ['Employee'])).Employee}}); const alone = emp[0] && !emp[0].Manager;
  await open(); await act('Submit'); const want = alone ? 'Approved' : 'Submitted'; if (alone) c.saw('the flow expected Submitted and Waiting Approval, but worksheets/37-expenses.md says: no approver, approved at once; the employee filled in has no manager'); await c.until('Expenses', S.exp, {'Status': want}, 90);
  f = await mine(); const b = await amounts(f); c.eq('left To Submit', a.submit - b.submit, 12); if (alone) c.eq('came to Waiting Reimbursement', b.reimburse - a.reimburse, 12); else c.eq('came to Waiting Approval', b.waiting - a.waiting, 12);
  await open(); await act('Reset'); await c.until('Expenses', S.exp, {'Status': 'Draft'}, 90);
  await open(); const fm = await Deck.form(); await f.locator('button[title="Actions"]').first().click(); await sleep(800); const gear = (await f.locator('[class*=menu]:visible').allInnerTexts()).join(' ').replace(/\s+/g, ' '); await ems.page.keyboard.press('Escape');
  c.ok('the open expense offers to delete it', fm.buttons.includes('Delete Expense') || /Delete/.test(gear), `buttons ${fm.buttons.join()}; gear menu ${gear}`);
  f = await mine(); await Deck.search(N.park); await f.locator('.dk-row', {hasText: N.park}).first().locator('input[type=checkbox]').click(); await sleep(1200); await f.locator('button:visible', {hasText: /^\s*Actions\s*$/}).first().click(); await sleep(800); await f.locator('button:visible, [role=menuitem]:visible').filter({hasText: /^\s*Delete Expense\s*$/}).last().click(); await sleep(1500); const d = await Deck.dialog(); if (d) { c.saw('delete window: ' + d.slice(0, 100)); await f.locator('.dk-dialog button:visible').filter({hasText: /^\s*(Delete Expense|Delete|Confirm|OK|Yes)\s*$/}).first().click(); }
  for (let i = 0; i < 30 && (await exps()).length; i++) await sleep(2000); c.eq('gone', (await exps()).length, 0);
  f = await mine(); const z = await amounts(f); c.eq('To Submit as before step 3', z.submit, S.before.submit); c.eq('Waiting Approval as before step 3', z.waiting, S.before.waiting);
}, {limit: 235});

// ═══ part 4
const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const B = T.from('E2E-MASTER-02').names, G = T.from('E2E-MASTER-08').names, H = T.from('E2E-MASTER-01').names.co;
const btn = (f, re) => f.locator('button:visible', {hasText: re}).first();
const newOn = async (f, ws, fields, table, line, label = /^\s*New\s*$/) => { await btn(f, label).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta(ws); await ems.fill(fields, {ws}); if (table) await ems.addRow(table, line); await sleep(1500); const r = await ems.submit(); await sleep(3000); return r; };
const listCount = async f => { await Deck.quiet(); const rows = await Deck.rows(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const m = t.match(/\d+-\d+ \/ (\d+)/); return {n: m ? Number(m[1]) : rows.length, rows}; };
const one = async (ws, col, value, show = []) => api.find(ws, '', [col, ...show], {where: {[col]: value}});
S.names = S.names || {svc: T.name('deck service'), park: T.name('deck parking'), job: T.name('glass blower'), app: T.name('deck applicant'), prj: T.name('deck project'), task: T.name('deck task')};
const N = S.names; const P = T.from('E2E-MASTER-08').names.parking;
const saleCard = f => f.locator('.dk-bcard').filter({has: f.locator('button', {hasText: /^\s*New Invoice\s*$/})}).first();
const kpi = async (f, label) => { const b = saleCard(f).locator('button').filter({hasText: label}).first(); await b.waitFor({timeout: 30000}); for (let i = 0; i < 40 && !/\d/.test(await b.innerText()); i++) await sleep(700); return {b, text: (await b.innerText()).replace(/\s+/g, ' ')}; };
const dash = async () => { const f = await view('Invoicing'); await Deck.go('Dashboard'); await saleCard(f).waitFor({timeout: 30000}); await sleep(3000); return f; };
const invoices = () => api.find('Invoices', '', ['Customer / Vendor', 'Status', 'Amount Due'], {where: {'Customer / Vendor': T.need('co')}, pageSize: 100});
const modal = () => ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}).then(() => sleep(5000));
const shut = async () => { await ems.page.locator('.hap-modal:visible .hap-modal-close, .hap-modal:visible .icon-close, .mdModal:visible .icon-close').last().click().catch(() => {}); await sleep(1500); const y = ems.page.locator('.hap-modal:visible button, .mdModal:visible button, .ming.Dialog:visible button').filter({hasText: /^\s*(Discard|Close|Leave|Don't save|OK|Yes)\s*$/}); if (await y.count()) await y.last().click().catch(() => {}); await sleep(1200); };
await T.step(5, async c => {
  const all = await api.find('Employees', '', ['Employee Name', 'Related User', 'Department', 'Job Position', 'Active'], {pageSize: 2000}), active = all.filter(x => x.Active !== 'off'), me = active.find(x => x['Related User'] === 'Boon Hong Chai (Travis)'); c.saw(`the employee of Boon Hong Chai (Travis) is named ${me['Employee Name']}`);
  let f = await view('Employees'); await f.locator('.dk-card:not(.ghost), .dk-row').first().waitFor({timeout: 45000}); await Deck.quiet(); const n = num(((await f.locator('.dk').first().innerText()).match(/\d+-\d+ \/ (\d+)/) || [])[1]); c.eq('active employees on the page', n, active.length);
  const bad = []; for (const m of ['Departments', 'Org Chart', 'Directory']) { await Deck.go(m); await sleep(2500); const x = await f.evaluate(() => ({err: [...document.querySelectorAll('.dk-alert.danger, .dk-problem')].filter(e => e.offsetWidth).map(e => e.innerText).join(' ; ') + (window.__deckErrors || []).join(' ; '), len: (document.querySelector('.dk-body') || document.querySelector('.dk')).innerText.length})); if (x.err || x.len < 30) bad.push(m + ': ' + JSON.stringify(x).slice(0, 150)); }
  c.ok('the pages open without an error', !bad.length, bad.join(' | ') || 'Departments, Org Chart, Directory');
  await Deck.go('Employees'); await sleep(1500); await Deck.search(me['Employee Name']); await f.locator('.dk-card:not(.ghost), .dk-row').filter({hasText: me['Employee Name']}).first().click(); await f.locator('.dk-form').first().waitFor({timeout: 30000}); await Deck.quiet(); await sleep(2000);
  const fm = await Deck.form(); c.eq('Department on the card', fm.fields.Department || '', me.Department || ''); c.eq('Job Position on the card', fm.fields['Job Position'] || '', me['Job Position'] || '');
}, {limit: 235});
await T.step(6, async c => {
  let f = await view('Time Off'); await f.locator('.to-card').first().waitFor({timeout: 45000}); await Deck.quiet(); await sleep(2000);
  const me = (await api.find('Employees', '', ['Employee Name', 'Related User'], {pageSize: 2000})).find(x => x['Related User'] === 'Boon Hong Chai (Travis)')['Employee Name'];
  const mine = (await api.find('Time Off Balances', '', ['Employee', 'Time Off Type', 'Allocated', 'Taken', 'Waiting for approval', 'Left', 'Counted in'], {pageSize: 3000})).filter(x => x.Employee === me), cards = (await f.locator('.to-card').allInnerTexts()).map(t => t.replace(/\s+/g, ' '));
  if (!mine.length) c.ok('says No time off allocated', cards.some(t => /No time off allocated/.test(t)), cards.join(' | ')); else for (const b of mine) { const t = cards.find(x => x.includes(b['Time Off Type'])) || ''; const nOf = re => num((t.match(re) || [])[1]); c.ok('card of ' + b['Time Off Type'], t && nOf(/(-?[\d.]+) (?:hours|days) available/) === num(b.Left) && nOf(/(-?[\d.]+) allocated/) === num(b.Allocated) && nOf(/(-?[\d.]+) taken/) === num(b.Taken) && (num(b['Waiting for approval']) === (nOf(/(-?[\d.]+) (?:waiting|to approve|requested)/) || 0)), `page "${t}" balance left ${b.Left}, allocated ${b.Allocated}, taken ${b.Taken}, waiting ${b['Waiting for approval']}`); }
  const had = (await api.find('Time Off', '', [], {pageSize: 3000})).length; await btn(f, /^\s*New Time Off\s*$/).click(); await modal(); c.ok('the window for a new request opens', /Time Off Type/.test(await ems.page.locator('.hap-modal:visible, .mdModal:visible').last().innerText()), 'no window'); await shut(); c.eq('nothing saved', (await api.find('Time Off', '', [], {pageSize: 3000})).length, had);
  f = await view('Time Off'); await Deck.go('Overview'); await sleep(4000); const o = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); c.ok('Overview shows who is away', o.length > 200 && !(await Deck.errors()), o.slice(0, 250));
}, {limit: 235});
await T.step(7, async c => {
  let f = await view('Recruitment');
  if (!(await one('Job Positions', 'Job Position', N.job)).length) { await Deck.go('Configuration', 'Job Positions'); c.saved('job', await newOn(f, 'Job Positions', {'Job Position': N.job, 'Target': 2}, null, null)); }
  S.jobId = (await one('Job Positions', 'Job Position', N.job))[0]._rowid;
  const card = async () => { f = await view('Recruitment'); await Deck.go('Applications', 'By Job Positions').catch(() => {}); const k = f.locator('article.dk-bcard').filter({hasText: N.job}).first(); await k.waitFor({timeout: 45000}); await Deck.quiet(); await sleep(2000); return k; };
  let k = await card();
  if (!(await one('Applicants', "Applicant's Name", N.app)).length) { await k.locator('header button[title="More"]').click(); await sleep(700); await f.locator('button:visible, [role=menuitem]:visible').filter({hasText: /^\s*New Application\s*$/}).last().click(); await modal(); ems.cur = L.wsMeta('Applicants'); await ems.fill({"Applicant's Name": N.app}, {ws: 'Applicants'}); await sleep(1500); c.saved('applicant', await ems.submit()); await sleep(3000); }
  const a = await one('Applicants', "Applicant's Name", N.app); c.eq('one applicant', a.length, 1); S.appId = a[0]._rowid; await c.until('Applicants', S.appId, {'Job Position': N.job}, 60);
  await c.until('Job Positions', S.jobId, {'New Applications': 1, 'Target': 2}, 90); k = await card(); const t = (await k.innerText()).replace(/\s+/g, ' '); c.eq('card', t, /\b1 new\b/i);
  await k.locator('.jc-nums button', {hasText: /new/i}).click(); await f.locator('.dk-card:not(.ghost), .dk-row').filter({hasText: /\w/}).first().waitFor({timeout: 30000}); await Deck.quiet(); await sleep(2500); const l = (await f.locator('.dk-kanban:not(.bones) .dk-card:not(.ghost), .dk-row').allInnerTexts()).filter(x => x.trim()); c.ok('the list holds this one applicant', l.length === 1 && l[0].includes(N.app), l.join(' | ').slice(0, 200));
  await ems.list('Applicants', 'All').catch(() => ems.list('Applicants')); await ems.listRows(N.app); await sleep(2500); c.has('in Recruitment > Applicants', await ems.page.locator('body').innerText(), N.app);
}, {limit: 235});

// ═══ part 5
const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const B = T.from('E2E-MASTER-02').names, G = T.from('E2E-MASTER-08').names, H = T.from('E2E-MASTER-01').names.co;
const btn = (f, re) => f.locator('button:visible', {hasText: re}).first();
const newOn = async (f, ws, fields, table, line, label = /^\s*New\s*$/) => { await btn(f, label).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta(ws); await ems.fill(fields, {ws}); if (table) await ems.addRow(table, line); await sleep(1500); const r = await ems.submit(); await sleep(3000); return r; };
const listCount = async f => { await Deck.quiet(); const rows = await Deck.rows(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const m = t.match(/\d+-\d+ \/ (\d+)/); return {n: m ? Number(m[1]) : rows.length, rows}; };
const one = async (ws, col, value, show = []) => api.find(ws, '', [col, ...show], {where: {[col]: value}});
S.names = S.names || {svc: T.name('deck service'), park: T.name('deck parking'), job: T.name('glass blower'), app: T.name('deck applicant'), prj: T.name('deck project'), task: T.name('deck task')};
const N = S.names; const P = T.from('E2E-MASTER-08').names.parking;
const saleCard = f => f.locator('.dk-bcard').filter({has: f.locator('button', {hasText: /^\s*New Invoice\s*$/})}).first();
const kpi = async (f, label) => { const b = saleCard(f).locator('button').filter({hasText: label}).first(); await b.waitFor({timeout: 30000}); for (let i = 0; i < 40 && !/\d/.test(await b.innerText()); i++) await sleep(700); return {b, text: (await b.innerText()).replace(/\s+/g, ' ')}; };
const dash = async () => { const f = await view('Invoicing'); await Deck.go('Dashboard'); await saleCard(f).waitFor({timeout: 30000}); await sleep(3000); return f; };
const invoices = () => api.find('Invoices', '', ['Customer / Vendor', 'Status', 'Amount Due'], {where: {'Customer / Vendor': T.need('co')}, pageSize: 100});
const modal = () => ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}).then(() => sleep(5000));
const pcard = async () => { const f = await view('Project'); await Deck.go('Projects').catch(() => {}); await f.locator('button[title="Overview"]').first().click({timeout: 30000}); await f.locator('article.dk-bcard').first().waitFor({timeout: 45000}); await Deck.search(N.prj); const k = f.locator('article.dk-bcard').filter({hasText: N.prj}).first(); await k.waitFor({timeout: 30000}); await sleep(3000); return {f, k, text: (await k.innerText()).replace(/\s+/g, ' ')}; };
await T.step(8, async c => {
  if (!(await one('Projects', 'Name', N.prj)).length) { const f = await view('Project'); await Deck.go('Projects').catch(() => {}); await sleep(2500); c.saved('project', await newOn(f, 'Projects', {'Name': N.prj}, null, null)); }
  S.prjId = (await one('Projects', 'Name', N.prj))[0]._rowid; await sleep(8000);
  let x = await pcard();
  if (!(await one('Tasks', 'Title', N.task)).length) { await x.k.locator('.dk-bmain button', {hasText: /Tasks/}).first().click(); await sleep(4000); await btn(x.f, /^\s*New\s*$/).click(); await modal(); ems.cur = L.wsMeta('Tasks'); await ems.fill({'Title': N.task}, {ws: 'Tasks'}); if (await ems.value('Assignees').catch(() => '')) { c.saw('Assignees was filled: ' + await ems.value('Assignees')); await ems.fill({'Assignees': ''}, {ws: 'Tasks'}); } await sleep(1500); c.saved('task', await ems.submit()); await sleep(3000); }
  const t = await one('Tasks', 'Title', N.task, ['Project', 'Assignees', 'State']); c.eq('one task in the project', t.length === 1 && t[0].Project, N.prj); c.eq('Assignees', t[0].Assignees, ''); S.taskId = t[0]._rowid;
  if ((await api.get('Tasks', S.taskId, ['State'])).State !== 'Done') {
    x = await pcard(); c.eq('card: Tasks 1', x.text, / Tasks 1\b/); c.eq('card: Unassigned 1', x.text, /Unassigned 1\b/);
    await x.k.locator('.dk-bmain button', {hasText: /Tasks/}).first().click(); await x.f.locator('.dk-kanban:not(.bones) .dk-card:not(.ghost)').filter({hasText: N.task}).first().waitFor({timeout: 30000}); await sleep(2000); const all = (await x.f.locator('.dk-kanban:not(.bones) .dk-card:not(.ghost)').allInnerTexts()).filter(y => y.trim()); c.ok('Tasks opens the board of this project only', all.length === 1, all.join(' | ').slice(0, 200));
    await ems.open('Tasks', S.taskId); await ems.fill({'State': 'Done'}, {ws: 'Tasks'}).catch(async () => { await ems.press('Done'); }); if (await ems.page.locator('button:visible, .Button:visible', {hasText: /^\s*Save\s*$/}).count()) c.saved('state', await ems.save()); }
  await c.until('Tasks', S.taskId, {'State': 'Done'}, 60); await sleep(8000); x = await pcard(); c.ok('card after Done: Tasks 0', / Tasks 0\b/.test(x.text), x.text);
}, {limit: 235});

// ═══ part 6
const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const B = T.from('E2E-MASTER-02').names, G = T.from('E2E-MASTER-08').names, H = T.from('E2E-MASTER-01').names.co;
const btn = (f, re) => f.locator('button:visible', {hasText: re}).first();
const newOn = async (f, ws, fields, table, line, label = /^\s*New\s*$/) => { await btn(f, label).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta(ws); await ems.fill(fields, {ws}); if (table) await ems.addRow(table, line); await sleep(1500); const r = await ems.submit(); await sleep(3000); return r; };
const listCount = async f => { await Deck.quiet(); const rows = await Deck.rows(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const m = t.match(/\d+-\d+ \/ (\d+)/); return {n: m ? Number(m[1]) : rows.length, rows}; };
const one = async (ws, col, value, show = []) => api.find(ws, '', [col, ...show], {where: {[col]: value}});
S.names = S.names || {svc: T.name('deck service'), park: T.name('deck parking'), job: T.name('glass blower'), app: T.name('deck applicant'), prj: T.name('deck project'), task: T.name('deck task')};
const N = S.names; const P = T.from('E2E-MASTER-08').names.parking;
const saleCard = f => f.locator('.dk-bcard').filter({has: f.locator('button', {hasText: /^\s*New Invoice\s*$/})}).first();
const kpi = async (f, label) => { const b = saleCard(f).locator('button').filter({hasText: label}).first(); await b.waitFor({timeout: 30000}); for (let i = 0; i < 40 && !/\d/.test(await b.innerText()); i++) await sleep(700); return {b, text: (await b.innerText()).replace(/\s+/g, ' ')}; };
const dash = async () => { const f = await view('Invoicing'); await Deck.go('Dashboard'); await saleCard(f).waitFor({timeout: 30000}); await sleep(3000); return f; };
const invoices = () => api.find('Invoices', '', ['Customer / Vendor', 'Status', 'Amount Due'], {where: {'Customer / Vendor': T.need('co')}, pageSize: 100});
const modal = () => ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}).then(() => sleep(5000));
const pcard = async () => { const f = await view('Project'); await Deck.go('Projects').catch(() => {}); await f.locator('button[title="Overview"]').first().click({timeout: 30000}); await f.locator('article.dk-bcard').first().waitFor({timeout: 45000}); await Deck.search(N.prj); const k = f.locator('article.dk-bcard').filter({hasText: N.prj}).first(); await k.waitFor({timeout: 30000}); await sleep(3000); return {f, k, text: (await k.innerText()).replace(/\s+/g, ' ')}; };
if (!(await one('Projects', 'Name', N.prj)).length) { const f = await view('Project'); await Deck.go('Projects').catch(() => {}); await sleep(2500); const r = await newOn(f, 'Projects', {'Name': N.prj}, null, null); if (!r.ok && r.errors && r.errors.length) throw new Error('project not saved ' + JSON.stringify(r).slice(0, 200)); await sleep(8000); }
S.prjId = (await one('Projects', 'Name', N.prj))[0]._rowid;
if (!(await one('Tasks', 'Title', N.task)).length) { const x = await pcard(); await x.k.locator('.dk-bmain button', {hasText: /Tasks/}).first().click(); await sleep(4000); await btn(x.f, /^\s*New\s*$/).click(); await modal(); ems.cur = L.wsMeta('Tasks'); await ems.fill({'Title': N.task}, {ws: 'Tasks'});
  const who = ems.page.locator('.hap-modal:visible .customFormItem, .mdModal:visible .customFormItem').filter({hasText: /^\s*Assignees/}).first(); if (/Boon Hong/.test(await who.innerText())) { S.prefilled = 1; await who.getByText('Boon Hong Chai (Travis)').hover(); await sleep(600); await who.locator('.tagDel, .icon-close, .icon-cancel, [class*=remove], [class*=del]').filter({visible: true}).first().click(); await sleep(800); if (/Boon Hong/.test(await who.innerText())) throw new Error('the assignee stays in the form'); }
  await sleep(1000); const r = await ems.submit(); log('task submitted ' + JSON.stringify(r).slice(0, 150)); await sleep(3000); }
log('prefilled assignee: ' + S.prefilled);

// ═══ part 7
const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const B = T.from('E2E-MASTER-02').names, G = T.from('E2E-MASTER-08').names, H = T.from('E2E-MASTER-01').names.co;
const btn = (f, re) => f.locator('button:visible', {hasText: re}).first();
const newOn = async (f, ws, fields, table, line, label = /^\s*New\s*$/) => { await btn(f, label).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta(ws); await ems.fill(fields, {ws}); if (table) await ems.addRow(table, line); await sleep(1500); const r = await ems.submit(); await sleep(3000); return r; };
const listCount = async f => { await Deck.quiet(); const rows = await Deck.rows(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const m = t.match(/\d+-\d+ \/ (\d+)/); return {n: m ? Number(m[1]) : rows.length, rows}; };
const one = async (ws, col, value, show = []) => api.find(ws, '', [col, ...show], {where: {[col]: value}});
S.names = S.names || {svc: T.name('deck service'), park: T.name('deck parking'), job: T.name('glass blower'), app: T.name('deck applicant'), prj: T.name('deck project'), task: T.name('deck task')};
const N = S.names; const P = T.from('E2E-MASTER-08').names.parking;
const saleCard = f => f.locator('.dk-bcard').filter({has: f.locator('button', {hasText: /^\s*New Invoice\s*$/})}).first();
const kpi = async (f, label) => { const b = saleCard(f).locator('button').filter({hasText: label}).first(); await b.waitFor({timeout: 30000}); for (let i = 0; i < 40 && !/\d/.test(await b.innerText()); i++) await sleep(700); return {b, text: (await b.innerText()).replace(/\s+/g, ' ')}; };
const dash = async () => { const f = await view('Invoicing'); await Deck.go('Dashboard'); await saleCard(f).waitFor({timeout: 30000}); await sleep(3000); return f; };
const invoices = () => api.find('Invoices', '', ['Customer / Vendor', 'Status', 'Amount Due'], {where: {'Customer / Vendor': T.need('co')}, pageSize: 100});
const modal = () => ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}).then(() => sleep(5000));
const pcard = async () => { const f = await view('Project'); await Deck.go('Projects').catch(() => {}); await f.locator('button[title="Overview"]').first().click({timeout: 30000}); await f.locator('article.dk-bcard').first().waitFor({timeout: 45000}); await Deck.search(N.prj); const k = f.locator('article.dk-bcard').filter({hasText: N.prj}).first(); await k.waitFor({timeout: 30000}); await sleep(3000); return {f, k, text: (await k.innerText()).replace(/\s+/g, ' ')}; };
await T.step(8, async c => {
  const t = await one('Tasks', 'Title', N.task, ['Project', 'Assignees', 'State']); c.eq('one task in the project', t.length === 1 && t[0].Project, N.prj); c.eq('Assignees', t[0].Assignees, ''); S.taskId = t[0]._rowid; if (S.prefilled) c.saw('the new task form proposes the current user as Assignee; it was taken out before saving');
  let x;
  if (t[0].State !== 'Done') {
    x = await pcard(); c.eq('card: Tasks 1', x.text, /\b1 Tasks\b/); c.eq('card: Unassigned 1', x.text, /\b1 Unassigned\b/);
    await x.k.locator('.dk-bmain button', {hasText: /Tasks/}).first().click(); await x.f.locator('.dk-kanban:not(.bones) .dk-card:not(.ghost)').filter({hasText: N.task}).first().waitFor({timeout: 30000}); await sleep(2000); const all = (await x.f.locator('.dk-kanban:not(.bones) .dk-card:not(.ghost)').allInnerTexts()).filter(y => y.trim()); c.ok('Tasks opens the board of this project only', all.length === 1, all.join(' | ').slice(0, 200));
    await ems.open('Tasks', S.taskId); await ems.fill({'State': 'Done'}, {ws: 'Tasks'}); c.saved('state', await ems.save()); }
  await c.until('Tasks', S.taskId, {'State': 'Done'}, 60); await sleep(6000); x = await pcard(); c.ok('card after Done: no task left open', !/[1-9]\d* (Tasks|Late Tasks|Unassigned)/.test(x.text) && /Tasks 0 Late Tasks/.test(x.text), x.text);
}, {limit: 235});

// ═══ part 8
const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const B = T.from('E2E-MASTER-02').names, G = T.from('E2E-MASTER-08').names, H = T.from('E2E-MASTER-01').names.co;
const btn = (f, re) => f.locator('button:visible', {hasText: re}).first();
const newOn = async (f, ws, fields, table, line, label = /^\s*New\s*$/) => { await btn(f, label).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta(ws); await ems.fill(fields, {ws}); if (table) await ems.addRow(table, line); await sleep(1500); const r = await ems.submit(); await sleep(3000); return r; };
const listCount = async f => { await Deck.quiet(); const rows = await Deck.rows(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const m = t.match(/\d+-\d+ \/ (\d+)/); return {n: m ? Number(m[1]) : rows.length, rows}; };
const one = async (ws, col, value, show = []) => api.find(ws, '', [col, ...show], {where: {[col]: value}});
S.names = S.names || {svc: T.name('deck service'), park: T.name('deck parking'), job: T.name('glass blower'), app: T.name('deck applicant'), prj: T.name('deck project'), task: T.name('deck task')};
const N = S.names; const P = T.from('E2E-MASTER-08').names.parking;
const saleCard = f => f.locator('.dk-bcard').filter({has: f.locator('button', {hasText: /^\s*New Invoice\s*$/})}).first();
const kpi = async (f, label) => { const b = saleCard(f).locator('button').filter({hasText: label}).first(); await b.waitFor({timeout: 30000}); for (let i = 0; i < 40 && !/\d/.test(await b.innerText()); i++) await sleep(700); return {b, text: (await b.innerText()).replace(/\s+/g, ' ')}; };
const dash = async () => { const f = await view('Invoicing'); await Deck.go('Dashboard'); await saleCard(f).waitFor({timeout: 30000}); await sleep(3000); return f; };
const invoices = () => api.find('Invoices', '', ['Customer / Vendor', 'Status', 'Amount Due'], {where: {'Customer / Vendor': T.need('co')}, pageSize: 100});
await T.step(9, async c => {
  const job = (await one('Job Positions', 'Job Position', N.job))[0]._rowid, prj = (await one('Projects', 'Name', N.prj))[0]._rowid;
  for (const [ws, id] of [['Job Positions', job], ['Projects', prj]]) if ((await api.get(ws, id, ['Active'])).Active !== 'off') { await ems.open(ws, id); await ems.fill({'Active': 'off'}, {ws}); c.saved('untick ' + ws, await ems.save()); }
  await c.until('Job Positions', job, {'Active': 'off'}, 60); await c.until('Projects', prj, {'Active': 'off'}, 60);
  let f = await view('Recruitment'); await Deck.go('Applications', 'By Job Positions').catch(() => {}); await f.locator('article.dk-bcard').first().waitFor({timeout: 45000}); await Deck.quiet(); await sleep(2500); c.eq('job cards left', await f.locator('article.dk-bcard').filter({hasText: N.job}).count(), 0);
  f = await view('Project'); await Deck.go('Projects').catch(() => {}); await f.locator('button[title="Overview"]').first().click({timeout: 30000}); await f.locator('article.dk-bcard').first().waitFor({timeout: 45000}); await Deck.search(N.prj); await sleep(3000); c.eq('project cards left', await f.locator('article.dk-bcard').filter({hasText: N.prj}).count(), 0);
  for (const [ws, view_, word] of [['Job Positions', 'Archived', N.job], ['Projects', 'Archived', N.prj]]) { await ems.list(ws, view_); await ems.listRows(word); await sleep(2500); c.ok(`${ws} stands under Archived`, (await ems.page.locator('body').innerText()).includes(word), 'not found'); }
}, {limit: 235});
