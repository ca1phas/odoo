// ═══ part 1
const B = T.from('E2E-HR-02').names;
S.names = S.names || {emer: T.name('Emergency Leave'), med: T.name('Medical Leave'), lieu: T.name('Time in Lieu'), repl: T.name('Replacement Leave'), study: T.name('Study Leave'), jamal: T.name('Jamal Osman')}; const N = S.names;
const me = 'Boon Hong Chai (Travis)';
const mkType = async (c, key, v) => { if (S[key]) return; await ems.startNew('Time Off Types', 'Time Off Types'); await ems.fill({'Time Off Type': N[key], 'Notify HR': me, ...v}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
await T.step(1, async c => {
  await mkType(c, 'emer', {'Duration Type': 'Half-Day', 'Requires allocation': 'off', 'Time Off Validation': "By Employee's Approver and Time Off Officer", 'Kind of Time Off': 'Absence'});
  await mkType(c, 'med', {'Duration Type': 'Day', 'Requires allocation': 'off', 'Time Off Validation': 'By Time Off Officer', 'Supporting Document Expected': 'on', 'Kind of Time Off': 'Absence'});
  await mkType(c, 'lieu', {'Duration Type': 'Hours', 'Requires allocation': 'on', 'Time Off Validation': "By Employee's Approver", 'Approval': "By Employee's Approver", 'Kind of Time Off': 'Absence'});
}, {limit: 280});
await T.step(2, async c => {
  if (!S.repl) {
    await ems.startNew('Time Off Types', 'Time Off Types'); await ems.fill({'Time Off Type': N.repl, 'Notify HR': me, 'Duration Type': 'Day', 'Requires allocation': 'on', 'Time Off Validation': "By Employee's Approver", 'Approval': "By Employee's Approver and Time Off Officer", 'Kind of Time Off': 'Absence', 'Allow Negative Cap': 'on'});
    const r = await ems.submit(); c.refused('no maximum', r, /maximum excess amount should be greater than 0/i);
    await ems.fill({'Maximum Excess Amount': 2}); const r2 = await ems.submit(); c.saved('type', r2); S.repl = r2.rowId;
  }
  await c.rec('Time Off Types', T.need('repl'), {'Maximum Excess Amount': 2});
}, {limit: 240});
await T.step(3, async c => {
  await ems.startNew('Allocations', 'Allocations');
  for (const [k, offered] of [['lieu', true], ['repl', true], ['emer', false], ['med', false]]) {
    ems.pickWait = offered ? undefined : 6000; let got = 'offered';
    try { await ems.fill({'Time Off Type': N[k]}); } catch (e) { got = e.message.slice(0, 160); await ems.page.keyboard.press('Tab').catch(() => {}); } finally { ems.pickWait = undefined; }
    c.ok((offered ? 'offered: ' : 'not offered: ') + k, offered ? got === 'offered' : /does not offer/.test(got), got);
  }
  await ems.cancelNew();
}, {limit: 240});
await T.step(4, async c => {
  if (!S.jamal) { const r = await ems.create('Employees', {'Employee Name': N.jamal, 'Department': B.dept, 'Time Off Approver': me}, 'Employees'); c.saved('employee', r); S.jamal = r.rowId; await sleep(6000); }
  c.saw('the flow says Half-Day on; a type with duration type Half-Day has no tick box, the form asks Date Period Start and End at once');
  if (!S.half) { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.jamal}); await ems.fill({'Time Off Type': N.emer}); await ems.fill({'Request Start Date': '2027-04-01', 'Request End Date': '2027-04-02', 'Date Period Start': 'Afternoon', 'Date Period End': 'Morning'}); const r = await ems.submit(); c.saved('half days', r); S.half = r.rowId; }
  await c.until('Time Off', T.need('half'), {'Status': 'To Approve', 'Duration (Days)': 1}, 90); await sleep(6000);
  await ems.open('Time Off', S.half, 'All'); let p = await ems.press('Approve'); c.saved('Approve', p);
  await c.until('Time Off', S.half, {'Status': 'Second Approval', 'First Approval': /\S/}, 90); await sleep(6000);
  await ems.open('Time Off', S.half, 'All'); p = await ems.press('Validate'); c.saved('Validate', p);
  await c.until('Time Off', S.half, {'Status': 'Approved', 'Second Approval': /\S/}, 90);
  const lines = async () => (await api.find('Analytic Lines', '', ['Date', 'Quantity'], {where: {'Employee': S.jamal}, pageSize: 40})).map(x => String(x.Date).slice(5, 10) + '/' + Number(x.Quantity)).sort().join(' ');
  for (let i = 0; i < 30 && (await lines()) !== '04-01/4 04-02/4'; i++) await sleep(2000); await sleep(5000); c.eq('timesheet lines', await lines(), '04-01/4 04-02/4');
}, {limit: 290});

// ═══ part 2
const N = S.names, me = 'Boon Hong Chai (Travis)';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const newOff = async (type, ...steps) => { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.jamal}); await ems.fill({'Time Off Type': type}); for (const s of steps) await ems.fill(s); return await ems.submit(); };
const bal = async type => (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type'], {where: {'Employee': T.need('jamal')}, pageSize: 20})).filter(x => String(x['Time Off Type']).includes(type)).map(x => x.Balance).join(';');
const balance = async (c, type, want) => { for (let i = 0; i < 40 && (await bal(type)) !== want; i++) await sleep(2000); c.eq('balance ' + type, await bal(type), want); };
const lines = async () => (await api.find('Analytic Lines', '', ['Date', 'Quantity'], {where: {'Employee': T.need('jamal')}, pageSize: 40})).map(x => String(x.Date).slice(5, 10) + '/' + num(x.Quantity)).sort();
await T.step(5, async c => {
  for (const [k, part] of [['am', 'Morning'], ['pm', 'Afternoon']]) {
    if (!S[k]) { const r = await newOff(N.emer, {'Request Start Date': '2027-04-05', 'Request End Date': '2027-04-05', 'Date Period Start': part, 'Date Period End': part}); c.saved(part, r); S[k] = r.rowId; }
    await c.until('Time Off', T.need(k), {'Status': 'To Approve', 'Duration (Days)': 0.5}, 90);
  }
}, {limit: 280});
await T.step(6, async c => {
  const r = await newOff(N.emer, {'Request Start Date': '2027-04-09', 'Request End Date': '2027-04-09', 'Date Period Start': 'Afternoon', 'Date Period End': 'Morning'}); c.refused('ends before start', r, /time off must end after it starts/i); await ems.cancelNew();
}, {limit: 200});
await T.step(7, async c => {
  if (!S.al) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.jamal, 'Time Off Type': N.lieu, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01'}); await sleep(2000); c.ok('asks hours', await ems.visible('Number of Hours')); c.ok('not days', !(await ems.visible('Number of Days'))); await ems.fill({'Number of Hours': 16}); const r = await ems.submit(); c.saved('allocation', r); S.al = r.rowId; }
  await c.until('Allocations', T.need('al'), {'Status': 'To Approve'}, 90); await sleep(6000);
  await ems.open('Allocations', S.al, 'All'); await press(c, 'Approve'); await c.until('Allocations', S.al, {'Status': 'Approved'}, 90);
  await balance(c, N.lieu, '16 of 16 hours left');
}, {limit: 280});
await T.step(8, async c => {
  if (!S.hrs) {
    let r = await newOff(N.lieu, {'Request Start Date': '2027-04-14', 'Request End Date': '2027-04-14'}, {'Hour from': '12:30', 'Hour to': '10:00'}); c.refused('ends before start', r, /time off must end after it starts/i);
    await ems.fill({'Hour from': '10:00', 'Hour to': '12:30'}); r = await ems.submit(); c.saved('hours', r); S.hrs = r.rowId;
  }
  await c.until('Time Off', T.need('hrs'), {'Status': 'To Approve', 'Duration (Hours)': 2.5}, 90); await sleep(6000);
  await ems.open('Time Off', S.hrs, 'All'); await press(c, 'Approve'); await c.until('Time Off', S.hrs, {'Status': 'Approved'}, 90);
  await balance(c, N.lieu, '13.5 of 16 hours left');
  for (let i = 0; i < 30 && !(await lines()).includes('04-14/2.5'); i++) await sleep(2000); await sleep(5000); c.eq('lines of 14 April', (await lines()).filter(x => x.startsWith('04-14')).join(' '), '04-14/2.5');
}, {limit: 290});
await T.step(9, async c => {
  if (!S.sick) { const r = await newOff(N.med, {'Request Start Date': '2026-12-24', 'Request End Date': '2026-12-28'}); c.saved('sick leave', r); S.sick = r.rowId; }
  await c.until('Time Off', T.need('sick'), {'Status': 'To Approve', 'Duration (Days)': 2}, 90);
  await ems.open('Time Off', S.sick, 'All'); c.ok('shows Supporting Document', await ems.visible('Supporting Document'));
  await ems.list('Time Off', 'Missing Document'); await ems.listRows(N.jamal); await sleep(2000); const md = await ems.listRows(N.jamal); c.eq('rows in Missing Document', (Array.isArray(md) ? md : []).length, 1);
}, {limit: 280});

// ═══ part 3
const N = S.names, me = 'Boon Hong Chai (Travis)';
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const nowS = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const newOff = async (type, ...steps) => { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.jamal}); await ems.fill({'Time Off Type': type}); for (const s of steps) await ems.fill(s); return await ems.submit(); };
const bal = async type => (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type'], {where: {'Employee': T.need('jamal')}, pageSize: 20})).filter(x => String(x['Time Off Type']).includes(type)).map(x => x.Balance).join(';');
const balance = async (c, type, want) => { for (let i = 0; i < 40 && (await bal(type)) !== want; i++) await sleep(2000); c.eq('balance ' + type, await bal(type), want); };
const fs = process.getBuiltinModule('fs'); const file = '/tmp/claude-0/s/540252497051/scratchpad/uft/tmp/hr-certificate.txt'; fs.mkdirSync('/tmp/claude-0/s/540252497051/scratchpad/uft/tmp', {recursive: true}); fs.writeFileSync(file, 'invented medical certificate for a test\n');
const P = process.getBuiltinModule('path');
const attach = async (field, f) => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Add files').first().click(); const pop = ems.page.locator('.UploadFilesTriggerPanel:visible').last(); await pop.waitFor({timeout: 10000});
  const [fc] = await Promise.all([ems.page.waitForEvent('filechooser', {timeout: 15000}), pop.getByText(/^\s*Local\s*$/).last().click()]); await fc.setFiles(f); await pop.getByText(P.basename(f)).first().waitFor({timeout: 30000}); await ems.idle(1500, 20000); await pop.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1000); };
await T.step(10, async c => {
  if ((await api.get('Time Off', T.need('sick'), ['Status'])).Status === 'To Approve') {
    const since = nowS(); await ems.open('Time Off', S.sick, 'All'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); log('buttons ' + b.join());
    if (b.includes('Approve')) { const p = await ems.press('Approve'); await sleep(15000); let said = [...(p.messages || []), ...(p.errors || [])].join(' | ');
      if (!/officer/i.test(said)) said += ' ' + process.getBuiltinModule('child_process').execFileSync('python3', ['./said.py', '--wf', '6b2034347550ca82e62158bd', '--since', since, '--title', N.jamal, '--steps'], {encoding: 'utf8'}).slice(0, 500) + String(p.window || '');
      log(said.slice(0, 400)); c.ok('message: officer validates', /officer/i.test(said), said.slice(0, 400)); }
    else c.saw('Approve is not offered on this request');
    await c.rec('Time Off', S.sick, {'Status': 'To Approve'});
    await ems.open('Time Off', S.sick, 'All'); await attach('Supporting Document', file); c.saved('certificate', await ems.save());
    await ems.list('Time Off', 'Missing Document'); await ems.listRows(N.jamal); await sleep(2000); const md = await ems.listRows(N.jamal); c.eq('left Missing Document', (Array.isArray(md) ? md : []).length, 0);
    await ems.open('Time Off', S.sick, 'All'); await press(c, 'Validate');
  }
  await c.until('Time Off', S.sick, {'Status': 'Approved'}, 90);
  await c.until('Employees', T.need('jamal'), {'Presence': 'On Time Off'}, 90);
}, {limit: 290});
await T.step(11, async c => {
  if (!S.al2) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.jamal, 'Time Off Type': N.repl, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'Number of Days': 1}); const r = await ems.submit(); c.saved('allocation', r); S.al2 = r.rowId; }
  await c.until('Allocations', T.need('al2'), {'Status': v => v !== ''}, 90);
  if ((await api.get('Allocations', S.al2, ['Status'])).Status === 'To Approve') { await sleep(6000); await ems.open('Allocations', S.al2, 'All'); await press(c, 'Approve'); await c.until('Allocations', S.al2, {'Status': 'Second Approval', 'First Approval': /\S/}, 90); await sleep(6000); await ems.open('Allocations', S.al2, 'All'); await press(c, 'Validate'); }
  await c.until('Allocations', S.al2, {'Status': 'Approved', 'Second Approval': /\S/}, 90);
  await balance(c, N.repl, '1 of 1 days left, up to 2 more than that can be asked for');
  c.saved('3', await ems.edit('Time Off Types', T.need('repl'), {'Maximum Excess Amount': 3}, 'All')); await balance(c, N.repl, '1 of 1 days left, up to 3 more than that can be asked for');
  c.saved('2', await ems.edit('Time Off Types', S.repl, {'Maximum Excess Amount': 2}, 'All')); await balance(c, N.repl, '1 of 1 days left, up to 2 more than that can be asked for');
}, {limit: 290});
await T.step(12, async c => {
  if (!S.adv) { const r = await newOff(N.repl, {'Request Start Date': '2027-04-19', 'Request End Date': '2027-04-21'}); c.saved('3 days', r); S.adv = r.rowId; }
  await c.until('Time Off', T.need('adv'), {'Status': 'To Approve', 'Duration (Days)': 3}, 90);
  await balance(c, N.repl, '2 days more than the 1 given, 3 waiting for approval');
}, {limit: 240});
await T.step(13, async c => {
  if (!S.more) { const r = await newOff(N.repl, {'Request Start Date': '2027-04-22', 'Request End Date': '2027-04-22'}); log(JSON.stringify([r.ok, r.errors, r.messages]).slice(0, 300)); S.more = r.rowId || 'refused on the form'; if (!r.rowId) { c.refused('refused', r, /does not have a valid allocation/i); await ems.cancelNew(); return; } }
  await c.until('Time Off', T.need('more'), {'Status': 'Refused', 'Refused because': new RegExp(N.jamal + ' does not have a valid allocation for the leave type ' + N.repl + ' to cover that request')}, 90);
}, {limit: 240});
await T.step(14, async c => {
  if (!S.study) { await ems.startNew('Time Off Types', 'Time Off Types'); await ems.fill({'Time Off Type': N.study, 'Notify HR': me, 'Duration Type': 'Day', 'Requires allocation': 'off', 'Time Off Validation': 'None needed', 'Ignore Public Holidays': 'on', 'Kind of Time Off': 'Worked Time'}); const r = await ems.submit(); c.saved('study type', r); S.study = r.rowId; }
  if (!S.st) { const r = await newOff(N.study, {'Request Start Date': '2027-05-17', 'Request End Date': '2027-05-21'}); c.saved('study leave', r); S.st = r.rowId; }
  await c.until('Time Off', T.need('st'), {'Status': 'Approved', 'Duration (Days)': 5}, 90); await sleep(20000);
  const l = await api.find('Analytic Lines', '', ['Date'], {where: {'Employee': S.jamal}, pageSize: 40}); c.eq('no line in the study week', l.filter(x => /^2027-05/.test(x.Date)).length, 0);
}, {limit: 280});
