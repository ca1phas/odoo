// ═══ part 1
S.names = S.names || {site: T.name('Site Travel'), car: T.name('Own Car'), rizal: T.name('Rizal'), siva: T.name('Siva'), hotel: T.name('hotel in Penang'), siv: T.name('site visit of Siva'), taxi1: T.name('taxi to site'), taxi2: T.name('taxi to site again'), noprice: T.name('claim without price'), drive: T.name('drive with own car'), lunch: T.name('own lunch')}; const N = S.names;
const B = T.from('E2E-HR-04').names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
await T.step(1, async c => {
  if (!S.site) { const r = await ems.create('Products', {'Name': N.site, 'Product Type': 'Service', 'Expenses': 'on', 'Purchase Taxes': '8% S', 'Expense Account': '660600'}, 'Expense Categories'); c.saved('Site Travel', r); S.site = r.rowId; }
  if (!S.car) { await ems.startNew('Products', 'Expense Categories'); await ems.fill({'Name': N.car, 'Product Type': 'Service', 'Expenses': 'on', 'Cost': 0.8, 'Expense Account': '660600'}); for (const t of await ems.page.locator('.hap-modal:visible .tagDel, .mdModal:visible .tagDel').all()) await t.click().catch(() => {}); const r = await ems.submit(); c.saved('Own Car', r); S.car = r.rowId; }
  if (!S.rizal) { const r = await ems.create('Employees', {'Employee Name': N.rizal, 'Department': B.pack, 'Job Position': B.oper, 'Expense Approver': 'Boon Hong Chai (Travis)'}, 'Employees'); c.saved('Rizal', r); S.rizal = r.rowId; }
  if (!S.siva) { const r = await ems.create('Employees', {'Employee Name': N.siva, 'Department': B.pack, 'Expense Approver': 'Boon Hong Chai (Travis)'}, 'Employees'); c.saved('Siva', r); S.siva = r.rowId; }
  const m = await api.get('Products', S.car, ['Purchase Taxes', 'Cost']); c.ok('Own Car without purchase tax', !String(m['Purchase Taxes'] || '').includes('%'), m['Purchase Taxes']); c.eq('cost', num(m.Cost), 0.8);
  c.eq('Site Travel in view', (await found('Products', 'Expense Categories', N.site)).length, 1); c.eq('Own Car in view', (await found('Products', 'Expense Categories', N.car)).length, 1);
  for (const k of ['rizal', 'siva']) await c.until('Employees', S[k], {'Department': new RegExp(B.pack)}, 60);
}, {limit: 280});

// ═══ part 2
S.names = S.names || {site: T.name('Site Travel'), car: T.name('Own Car'), rizal: T.name('Rizal'), siva: T.name('Siva'), hotel: T.name('hotel in Penang'), siv: T.name('site visit of Siva'), taxi1: T.name('taxi to site'), taxi2: T.name('taxi to site again'), noprice: T.name('claim without price'), drive: T.name('drive with own car'), lunch: T.name('own lunch')}; const N = S.names;
const B = T.from('E2E-HR-04').names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const claim = async (c, key, vals) => { if (!S[key]) { await ems.startNew('Expenses', 'All'); await ems.fill(vals); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const body = async () => (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ');
await T.step(2, async c => {
  await ems.open('Products', T.need('site'), 'Expense Categories');
  if (!S.lim1) { const r = await ems.addRow('Expense Limits', {'Limit': 400}); c.saved('limit for everybody', r); S.lim1 = r.rowId || true; }
  if (!S.lim2) { await ems.open('Products', S.site, 'Expense Categories'); const r = await ems.addRow('Expense Limits', {'Limit': 250, 'Job Positions': [B.oper]}); c.saved('limit for the job', r); S.lim2 = r.rowId || true; }
  await ems.open('Products', S.site, 'Expense Categories'); const r = await ems.addRow('Expense Limits', {'Limit': 300}); c.refused('second limit for everybody', r, /has a limit for everybody already/i);
  await ems.cancelNew().catch(() => {});
  const f = async () => (await api.related('Products', S.site, 'Expense Limits', ['Limit', 'Job Positions']));
  await sleep(3000); const l = await f(); c.eq('limits stored', l.map(x => Number(String(x.Limit).replace(/[^\d.]/g, ''))).sort((a, b) => a - b).join(), '250,400');
}, {limit: 240});
await T.step(3, async c => {
  await claim(c, 'e1', {'Description': N.hotel, 'Category': N.site, 'Employee': N.rizal, 'Quantity': 1, 'Unit Price': 324});
  await c.until('Expenses', T.need('e1'), {'Total': 324, 'Tax': 24, 'Untaxed Amount': 300, 'Job Position Limit': 250, 'Over the Limit': 74}, 90);
  await ems.open('Expenses', S.e1, 'All'); await c.form({'Job Position Limit': 250, 'Over the Limit': 74}); log('warn', ((await body()).match(/.{0,60}limit.{0,100}/ig) || []).slice(0, 3));
  if ((await api.get('Expenses', S.e1, ['Status'])).Status === 'Draft') { await press(c, 'Submit'); }
  await c.until('Expenses', S.e1, {'Status': 'Submitted', 'Manager': /Boon Hong Chai/}, 90);
  await ems.open('Expenses', S.e1, 'To Approve'); await c.form({'Job Position Limit': 250, 'Over the Limit': 74}); c.ok('cap button offered', (await names()).includes('Cap Reimbursement to Policy'), await names()); await ems.shot('over');
}, {limit: 280});
await T.step(4, async c => {
  if ((await api.get('Expenses', T.need('e1'), ['Status'])).Status === 'Submitted') { await sleep(6000); await ems.open('Expenses', S.e1, 'To Approve'); await press(c, 'Cap Reimbursement to Policy'); }
  await c.until('Expenses', S.e1, {'Status': 'Approved', 'Total': 250, 'Tax': 18.52}, 120);
  let p; for (let i = 0; i < 30; i++) { p = (await api.find('Expenses', N.hotel, ['Status', 'Total'], {where: {'Employee': T.need('rizal')}})).filter(x => x._rowid !== S.e1); if (p.length) break; await sleep(2000); }
  c.eq('one part', p.length, 1); S.e1b = p[0] && p[0]._rowid;
  await c.until('Expenses', T.need('e1b'), {'Status': 'Refused', 'Total': 74, 'Tax': 5.48, 'Refuse Reason': /Exceeds company limit/i}, 90);
  await c.until('Expenses', S.e1b, {'Split From': new RegExp(N.hotel)}, 60);
  await ems.open('Expenses', S.e1b, 'All'); await c.form({'Status': 'Refused', 'Total': 74, 'Split From': new RegExp(N.hotel)});
}, {limit: 280});

// ═══ part 3
S.names = S.names || {site: T.name('Site Travel'), car: T.name('Own Car'), rizal: T.name('Rizal'), siva: T.name('Siva'), hotel: T.name('hotel in Penang'), siv: T.name('site visit of Siva'), taxi1: T.name('taxi to site'), taxi2: T.name('taxi to site again'), noprice: T.name('claim without price'), drive: T.name('drive with own car'), lunch: T.name('own lunch')}; const N = S.names;
const B = T.from('E2E-HR-04').names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const claim = async (c, key, vals) => { if (!S[key]) { await ems.startNew('Expenses', 'All'); await ems.fill(vals); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const body = async () => (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ');
const num2 = x => (x === undefined || x === null || x === '') ? 0 : num(x);
const nowS = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = (wf, since, title) => process.getBuiltinModule('child_process').execFileSync('python3', ['./said.py', '--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8'}).slice(0, 600);
const tell = async (wf, title, p, since) => { await sleep(12000); return [...(p.messages || []), ...(p.errors || []), p.window || ''].join(' | ') + ' ' + said(wf, since, title); };
const st = async id => (await api.get('Expenses', id, ['Status'])).Status;
await T.step(5, async c => {
  await claim(c, 'e2', {'Description': N.siv, 'Category': N.site, 'Employee': N.siva, 'Quantity': 1, 'Unit Price': 300});
  await c.until('Expenses', T.need('e2'), {'Total': 300}, 60);
  if (await st(S.e2) === 'Draft') { await sleep(6000); await ems.open('Expenses', S.e2, 'All'); await press(c, 'Submit'); }
  await c.until('Expenses', S.e2, {'Status': 'Submitted'}, 90);
  if (!S.jobSet) { await sleep(5000); const v = await api.get('Expenses', S.e2, ['Over the Limit', 'Job Position Limit']); c.ok('not over the limit first', num2(v['Over the Limit']) <= 0, v['Over the Limit']); await ems.open('Expenses', S.e2, 'All'); c.ok('no warning first', !(await ems.visible('Over the Limit')), 'Over the Limit on the form'); c.saw('before the job: ' + JSON.stringify(v).slice(0, 200));
    c.saved('job of Siva', await ems.edit('Employees', T.need('siva'), {'Job Position': B.oper}, 'Employees')); S.jobSet = true; }
  await c.until('Expenses', S.e2, {'Job Position Limit': 250, 'Over the Limit': 50}, 70);
  await ems.open('Expenses', S.e2, 'To Approve'); await c.form({'Job Position Limit': 250, 'Over the Limit': 50});
}, {limit: 280});
const limits = async () => { await ems.open('Products', T.need('site'), 'Expense Categories'); let l = []; for (let i = 0; i < 20 && !l.length; i++) { l = await ems.rows('Expense Limits'); if (!l.length) await sleep(1000); } return l; };
await T.step(6, async c => {
  if (!S.deleted) { const l = await limits(); const j = l.findIndex(r => r['Job Positions']) + 1; c.ok('row of the job limit', j > 0, JSON.stringify(l).slice(0, 200)); if (j) { await ems.deleteRow('Expense Limits', j); const b = ems.page.getByRole('button', {name: 'Delete Record'}); if (await b.count()) await b.first().click(); else await ems.page.getByText('Delete Record', {exact: true}).filter({visible: true}).first().click().catch(() => {}); await sleep(4000); } const left = await api.related('Products', S.site, 'Expense Limits', ['Limit']); c.eq('limits left', left.length, 1); S.deleted = left.length === 1; S.changed = false; }
  if (!S.changed) { await c.until('Expenses', T.need('e2'), {'Job Position Limit': v => num2(v) === 400 || num2(v) === 0, 'Over the Limit': v => num2(v) <= 0}, 70); const v = await api.get('Expenses', S.e2, ['Over the Limit', 'Job Position Limit']); c.saw('after the deletion: ' + JSON.stringify(v).slice(0, 200));
    await ems.open('Expenses', S.e2, 'To Approve'); c.ok('warning gone', !(await ems.visible('Over the Limit')), await ems.visible('Over the Limit'));
    const l = await limits(); c.saved('limit 280', await ems.editRow('Expense Limits', l.findIndex(r => !r['Job Positions']) + 1, {'Limit': 280})); S.changed = true; }
  await c.until('Expenses', S.e2, {'Job Position Limit': 280, 'Over the Limit': 20}, 70);
  await ems.open('Expenses', S.e2, 'To Approve'); await c.form({'Job Position Limit': 280, 'Over the Limit': 20});
}, {limit: 290});
await T.step(7, async c => {
  for (const [k, n] of [['t1', N.taxi1], ['t2', N.taxi2]]) await claim(c, k, {'Description': n, 'Category': N.site, 'Employee': N.rizal, 'Expense Date': '2026-12-23', 'Quantity': 1, 'Unit Price': 108});
  if (!S.fixed) { await c.until('Expenses', T.need('t1'), {'Possible Duplicates': new RegExp(N.taxi2)}, 70); await c.until('Expenses', T.need('t2'), {'Possible Duplicates': new RegExp(N.taxi1)}, 70);
    await ems.open('Expenses', S.t1, 'All'); await c.form({'Possible Duplicates': new RegExp(N.taxi2)});
    c.saved('corrected', await ems.edit('Expenses', S.t2, {'Unit Price': 54}, 'All')); S.fixed = true; }
  await c.until('Expenses', S.t2, {'Total': 54, 'Possible Duplicates': v => !String(v || '').includes('taxi')}, 70); await c.until('Expenses', S.t1, {'Possible Duplicates': v => !String(v || '').includes('taxi')}, 70);
  await ems.open('Expenses', S.t1, 'All'); c.ok('notice gone', !(await ems.visible('Possible Duplicates')), await ems.visible('Possible Duplicates'));
}, {limit: 290});
await T.step(8, async c => {
  await claim(c, 'np', {'Description': N.noprice, 'Category': N.site, 'Employee': N.rizal});
  await sleep(6000); await ems.open('Expenses', T.need('np'), 'All'); const since = nowS(); const p = await ems.press('Submit'); const s = await tell('6b20b5c17550ca82e625b928', N.noprice, p, since);
  c.ok('the notice step ran', s.includes('Only draft expenses can have a total of 0') || s.includes('Say why: no amount'), s.slice(0, 300)); c.saw('the notice itself cannot be seen in this browser; the step "Say why: no amount" holds the expected text'); await c.rec('Expenses', S.np, {'Status': 'Draft'});
}, {limit: 200});
await T.step(9, async c => {
  const open = async () => { await sleep(6000); await ems.open('Expenses', T.need('np'), 'All'); };
  if (!S.split) { await open(); c.saved('price', await ems.edit('Expenses', S.np, {'Unit Price': 100}, 'All')); await c.until('Expenses', S.np, {'Total': 100}, 60);
    await open(); const since = nowS(); const p = await ems.press('Split', {fill: {'Amount to split off': 100}}); const s = await tell('6b2ad42dffa867db91ab69af', N.noprice, p, since);
    c.ok('100.00 refused', /The amount to split off has to be more than 0 and less than the total of (RM ?)?100(\.00)?/.test(s), s.slice(0, 300)); await ems.cancelNew().catch(() => {}); await c.rec('Expenses', S.np, {'Total': 100});
    await open(); await press(c, 'Split', {fill: {'Amount to split off': 40, 'Its category': N.car, 'Its description': N.drive}}); S.split = true; }
  await c.until('Expenses', S.np, {'Total': 60, 'Status': 'Draft', 'Split Into': new RegExp(N.drive)}, 90);
  let p; for (let i = 0; i < 30; i++) { p = await api.find('Expenses', N.drive, ['Status'], {where: {'Employee': T.need('rizal')}}); if (p.length) break; await sleep(2000); }
  c.eq('new claim', p.length, 1); S.dr = p[0] && p[0]._rowid;
  await c.until('Expenses', T.need('dr'), {'Status': 'Draft', 'Total': 40, 'Category': new RegExp(N.car), 'Split From': new RegExp(N.noprice)}, 90);
}, {limit: 290});

// ═══ part 4
S.names = S.names || {site: T.name('Site Travel'), car: T.name('Own Car'), rizal: T.name('Rizal'), siva: T.name('Siva'), hotel: T.name('hotel in Penang'), siv: T.name('site visit of Siva'), taxi1: T.name('taxi to site'), taxi2: T.name('taxi to site again'), noprice: T.name('claim without price'), drive: T.name('drive with own car'), lunch: T.name('own lunch')}; const N = S.names;
const B = T.from('E2E-HR-04').names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const claim = async (c, key, vals) => { if (!S[key]) { await ems.startNew('Expenses', 'All'); await ems.fill(vals); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const body = async () => (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ');
const num2 = x => (x === undefined || x === null || x === '') ? 0 : num(x);
const nowS = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = (wf, since, title) => process.getBuiltinModule('child_process').execFileSync('python3', ['./said.py', '--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8'}).slice(0, 600);
const tell = async (wf, title, p, since) => { await sleep(12000); return [...(p.messages || []), ...(p.errors || []), p.window || ''].join(' | ') + ' ' + said(wf, since, title); };
const st = async id => (await api.get('Expenses', id, ['Status'])).Status;
const P2 = process.getBuiltinModule('path'), fs = process.getBuiltinModule('fs'); fs.mkdirSync('tmp', {recursive: true}); const file = '/tmp/claude-0/s/540252497051/scratchpad/uft/tmp/hr-receipt.txt'; fs.writeFileSync(file, 'invented test file\n');
const attach = async (field, f) => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Add files').first().click(); const pop = ems.page.locator('.UploadFilesTriggerPanel:visible').last(); await pop.waitFor({timeout: 10000});
  const [fc] = await Promise.all([ems.page.waitForEvent('filechooser', {timeout: 15000}), pop.getByText(/^\s*Local\s*$/).last().click()]); await fc.setFiles(f); await pop.getByText(P2.basename(f)).first().waitFor({timeout: 30000}); await ems.idle(1500, 20000); await pop.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1000); };
const refuse = async (why) => { await ems.press('Refuse', {confirm: false}); await ems.fill({'Reason': why}); return await ems.submit(); };
await T.step(10, async c => {
  if (await st(T.need('np')) === 'Draft' && !S.refused10) { await sleep(6000); await ems.open('Expenses', S.np, 'All'); await press(c, 'Submit'); }
  if (!S.refused10) { await c.until('Expenses', S.np, {'Status': 'Submitted'}, 90); await sleep(6000);
    await ems.open('Expenses', S.np, 'To Approve'); await ems.press('Refuse', {confirm: false}); c.ok('window asks for the reason', /Reason/.test((await body())), (await body()).slice(-200)); const e = await ems.submit(); c.ok('no reason is not accepted', (await st(S.np)) === 'Submitted', JSON.stringify(e).slice(0, 200)); await ems.cancelNew().catch(() => {});
    await ems.open('Expenses', S.np, 'To Approve'); c.saved('refused', await refuse('[no receipt]')); S.refused10 = true; }
  await c.until('Expenses', S.np, {'Status': /Refused|Draft|Submitted|Approved/}, 30); await ems.open('Expenses', S.np, 'All');
  if (!S.seen10) { await c.until('Expenses', S.np, {'Status': 'Refused', 'Refuse Reason': '[no receipt]'}, 90); await ems.reload(); await c.form({'Status': 'Refused', 'Refuse Reason': '[no receipt]'});
    for (const f of ['Category', 'Unit Price', 'Employee']) c.ok(f + ' is locked', (await ems.state(f)).readonly === true, JSON.stringify(await ems.state(f))); S.seen10 = true; }
}, {limit: 290});
await T.step(11, async c => {
  const open = async (v = 'All') => { await sleep(6000); await ems.open('Expenses', T.need('np'), v); };
  if (await st(S.np) === 'Refused' && !S.again) { await open(); await press(c, 'Reset'); await c.until('Expenses', S.np, {'Status': 'Draft', 'Refuse Reason': '', 'Approval Date': ''}, 90); S.again = true; }
  if (await st(S.np) === 'Draft') { await open(); await attach('Attachments', file); c.saved('receipt', await ems.save()); await open(); await press(c, 'Submit'); await c.until('Expenses', S.np, {'Status': 'Submitted'}, 90); }
  if (await st(S.np) === 'Submitted') { await open('To Approve'); await press(c, 'Approve'); await c.until('Expenses', S.np, {'Status': 'Approved'}, 90); }
  if (await st(S.np) === 'Approved') { await open(); c.saved('refused after all', await refuse('[wrong month]')); }
  await c.until('Expenses', S.np, {'Status': 'Refused', 'Refuse Reason': '[wrong month]'}, 90);
  const v = await api.get('Expenses', S.np, ['Attachments']); c.ok('receipt kept', String(JSON.stringify(v.Attachments)).includes('hr-receipt'), JSON.stringify(v.Attachments).slice(0, 80));
}, {limit: 290});
await T.step(12, async c => {
  await claim(c, 'own', {'Description': N.lunch, 'Category': N.site, 'Employee': 'TEST Expense 37 - Mona (manager)', 'Quantity': 1, 'Unit Price': 54});
  if (!S.ownDone) { if (await st(S.own) === 'Draft') { await sleep(6000); await ems.open('Expenses', S.own, 'All'); await press(c, 'Submit'); }
    await c.until('Expenses', S.own, {'Status': 'Approved'}, 90); await sleep(6000); await ems.open('Expenses', S.own, 'All'); const since = nowS();
    const off = (await names()).includes('Refuse'); if (off) { const p = await refuse('[not mine to refuse]'); const s = await tell('6b20b5c1a7d279fdd1c66e85', N.lunch, p, since); c.ok('refusal of the own expense stopped', s.includes('Say why: own expense') || /cannot refuse/i.test(s), s.slice(0, 300)); c.saw('the notice cannot be seen here; the step "Say why: own expense" ran: You cannot refuse ... It is your own expense'); } else c.saw('Refuse is not offered on the own expense');
    await sleep(5000); await c.rec('Expenses', S.own, {'Status': 'Approved'}); S.ownDone = true; }
}, {limit: 290});
await T.step(13, async c => {
  if (!S.gone) { await sleep(6000); await ems.open('Expenses', T.need('own'), 'All'); await press(c, 'Reset'); await c.until('Expenses', S.own, {'Status': 'Draft'}, 90); await sleep(6000); await ems.open('Expenses', S.own, 'All');
    const q = await ems.press('Delete Expense', {confirm: false}); const b = await body(); c.ok('question', /The expense goes to the recycle bin\./.test(b + ' ' + (q.window || '')), (q.window || b.slice(-200))); await ems.page.getByText(/^\s*Delete\s*$/).filter({visible: true}).last().click(); S.gone = true; await sleep(5000); }
  await sleep(3000); c.eq('gone from the list', (await found('Expenses', 'All', N.lunch)).length, 0);
  await ems.open('Expenses', T.need('e1'), 'All'); await sleep(1500); c.ok('approved claim offers no Delete Expense', !(await names()).includes('Delete Expense'), await names());
}, {limit: 290});
