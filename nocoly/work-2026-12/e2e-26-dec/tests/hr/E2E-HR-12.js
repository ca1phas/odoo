// ═══ part 1
const B2 = T.from('E2E-HR-02').names, B8 = T.from('E2E-HR-08').names;
S.names = S.names || {paint: T.name('Paint Shop'), nora: T.name('Nora Idris'), omar: T.name('Omar Hakim'), peter: T.name('Peter Ong'), quinn: T.name('Quinn Ali'), shut: T.name('paint shop shutdown'), count: T.name('day for the stock count'), nobody: T.name('day for nobody')}; const N = S.names;
const me = 'Boon Hong Chai (Travis)', company = 'NOCOLY SDN. BHD.';
await T.step(1, async c => {
  if (!S.paint) { const r = await ems.create('Departments', {'Department Name': N.paint}, 'Departments'); c.saved('department', r); S.paint = r.rowId; }
  for (const [k, d] of [['nora', N.paint], ['omar', N.paint], ['peter', N.paint], ['quinn', B2.dept]]) if (!S[k]) { const r = await ems.create('Employees', {'Employee Name': N[k], 'Department': d, 'Time Off Approver': me}, 'Employees'); c.saved(k, r); S[k] = r.rowId; }
  if (!S.own) { await sleep(6000); await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N.nora}); await ems.fill({'Time Off Type': B8.emer}); await ems.fill({'Request Start Date': '2027-04-27', 'Request End Date': '2027-04-27'}); const r = await ems.submit(); c.saved('request', r); S.own = r.rowId; }
  await c.until('Time Off', T.need('own'), {'Status': 'To Approve', 'Duration (Days)': 1}, 90);
}, {limit: 290});
await T.step(2, async c => {
  await ems.startNew('Multiple Requests', 'Multiple Requests'); await ems.fill({'Description': N.shut, 'What to give': 'Time off'}); await ems.fill({'Time Off Type': B8.emer, 'Start Date': '2027-04-26', 'End Date': '2027-04-25', 'Date Period Start': 'Morning', 'Date Period End': 'Afternoon', 'Company': company, 'Employees': [N.nora, N.omar, N.peter]});
  const r = await ems.submit(); c.refused('end before start', r, /The end date is before the start date/); S.bad = r.ok ? r.rowId : undefined;
  if (!r.ok) { await ems.fill({'End Date': '2027-04-28'}); const s = await ems.submit(); c.saved('corrected', s); S.multi = s.rowId; }
}, {limit: 280});
await T.step(3, async c => {
  await ems.open('Multiple Requests', T.need('multi'), 'Multiple Requests');
  if ((await api.get('Multiple Requests', S.multi, ['Status'])).Status !== 'Done') { const p = await ems.press('Generate'); c.saved('Generate', p); log(JSON.stringify(p).slice(0, 250)); c.has('question', JSON.stringify(p), 'Make a record for each of these employees now?'); }
  await c.until('Multiple Requests', S.multi, {'Status': 'Done', 'Result': /Time off was made for 2 employees\.\s*1 employee was left out: see Left Out\./}, 120);
  for (const k of ['omar', 'peter']) { let l = []; for (let i = 0; i < 40; i++) { l = await api.find('Time Off', '', ['Status', 'Duration (Days)'], {where: {'Employee': T.need(k)}}); if (l.length === 1 && l[0].Status === 'Approved') break; await sleep(2000); } c.eq(k + ' time off', l.map(x => x.Status + ' ' + Number(x['Duration (Days)'])).join(), 'Approved 3'); }
}, {limit: 290});
await T.step(4, async c => {
  await c.lines('Multiple Requests', T.need('multi'), 'Left Out', [{'Employee Name': N.nora}], {secs: 60});
  const l = await api.related('Multiple Requests', S.multi, 'Left Out', ['Employee Name', 'Reason']); log(JSON.stringify(l.map(x => x.Reason))); c.ok('reason says she has time off already', /time off|already/i.test(String(l[0]?.Reason)), l[0]?.Reason);
  await c.rec('Time Off', T.need('own'), {'Status': 'To Approve', 'Duration (Days)': 1, 'Request Start Date': '2027-04-27'});
}, {limit: 200});

// ═══ part 2
const B8 = T.from('E2E-HR-08').names, N = S.names;
const me = 'Boon Hong Chai (Travis)', company = 'NOCOLY SDN. BHD.';
const bal = async (emp, type) => (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type'], {where: {'Employee': emp}, pageSize: 20})).filter(x => String(x['Time Off Type']).includes(type)).map(x => x.Balance).join(';');
await T.step(5, async c => {
  await ems.open('Multiple Requests', T.need('multi'), 'Multiple Requests');
  for (const f of ['Start Date', 'End Date']) { const s = await ems.state(f); c.ok('locked: ' + f, !!s.readonly, JSON.stringify(s).slice(0, 120)); }
  const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('no Generate', !b.includes('Generate'), b.join());
}, {limit: 200});
const multi = async (name, extra) => { await ems.startNew('Multiple Requests', 'Multiple Requests'); await ems.fill({'Description': name, 'What to give': 'Allocation'}); await ems.fill({'Time Off Type': B8.repl, 'Allocation Type': 'Regular Allocation', 'Start Date': T.day(0), 'Number of Days': 0, 'Company': company, ...extra}); return await ems.submit(); };
const generate = async (c, id, want) => { if ((await api.get('Multiple Requests', id, ['Status'])).Status !== 'Done') { await sleep(3000); await ems.open('Multiple Requests', id, 'Multiple Requests'); c.saved('Generate', await ems.press('Generate')); } await c.until('Multiple Requests', id, {'Status': 'Done', 'Result': want}, 120); };
await T.step(6, async c => {
  if (!S.cnt) { const r = await multi(N.count, {'Departments': [N.paint]}); c.refused('zero days', r, /The duration must be greater than 0/); if (!r.ok) { await ems.fill({'Number of Days': 1}); const s = await ems.submit(); c.saved('with 1 day', s); S.cnt = s.rowId; } else S.cnt = r.rowId; }
}, {limit: 280});
await T.step(7, async c => {
  await generate(c, T.need('cnt'), /An allocation was made for 3 employees\./);
  for (const k of ['nora', 'omar', 'peter', 'quinn']) { let l = []; for (let i = 0; i < 30; i++) { l = await api.find('Allocations', '', ['Status', 'Number of Days'], {where: {'Employee': T.need(k)}}); if (k === 'quinn' || (l.length === 1 && l[0].Status === 'Approved')) break; await sleep(2000); } c.eq(k + ' allocation', l.map(x => x.Status + ' ' + Number(x['Number of Days'])).join(), k === 'quinn' ? '' : 'Approved 1'); }
  const want = '1 of 1 days left, up to 2 more than that can be asked for'; for (let i = 0; i < 40 && (await bal(S.omar, B8.repl)) !== want; i++) await sleep(2000); c.eq('balance of Omar', await bal(S.omar, B8.repl), want);
}, {limit: 290});
await T.step(8, async c => {
  if (!S.nob) { const r = await multi(N.nobody, {'Number of Days': 1, 'Employees': [N.quinn], 'Departments': [N.paint]}); c.saved('request', r); S.nob = r.rowId; }
  await generate(c, T.need('nob'), /No employee fits what is asked for, so nothing was made\./);
  c.eq('allocations of Quinn', (await api.find('Allocations', '', ['Status'], {where: {'Employee': S.quinn}})).length, 0);
  c.eq('allocations of Omar', (await api.find('Allocations', '', ['Status'], {where: {'Employee': S.omar}})).length, 1);
}, {limit: 280});

// ═══ part 3
const B8 = T.from('E2E-HR-08').names, N = S.names;
const tick = async ids => { const p = ems.page; for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await p.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
const above = async name => { const p = ems.page, bar = p.locator('.customButtonsCon:visible').last(); await bar.waitFor({timeout: 15000}); let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count())) for (const g of ['More Actions', 'Undo or Stop', 'More']) { const m = bar.getByText(g, {exact: true}).first(); if (!(await m.count())) continue; await m.click(); await sleep(900); const i = p.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await i.count()) { b = i; break; } await p.keyboard.press('Escape'); await sleep(400); }
  await b.click(); await sleep(2000); const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); let said = ''; if (await w.count()) { said = (await w.innerText()).replace(/\s+/g, ' ').trim(); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|No|Close)\s*$/}).filter({hasText: /\S/}).last().click(); await sleep(1500); } return said; };
await T.step(9, async c => {
  for (const k of ['omar', 'peter']) if (!S['j' + k]) { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': N[k]}); await ems.fill({'Time Off Type': B8.emer}); await ems.fill({'Request Start Date': '2027-06-21', 'Request End Date': '2027-06-21'}); const r = await ems.submit(); c.saved('request ' + k, r); S['j' + k] = r.rowId; }
  for (const k of ['jomar', 'jpeter']) await c.until('Time Off', T.need(k), {'Status': /To Approve|Second Approval|Approved/}, 90);
  for (const [button, st] of [['Approve', 'Second Approval'], ['Validate', 'Approved']]) {
    if ((await api.get('Time Off', S.jomar, ['Status'])).Status === 'Approved') break;
    await sleep(6000); await ems.list('Time Off', 'To Approve'); await ems.listRows(N.paint.replace(/ Paint Shop$/, '')); await sleep(1500);
    c.eq('rows ticked before ' + button, await tick([S.jomar, S.jpeter]), 2);
    log(button, (await above(button)).slice(0, 200));
    for (const k of ['jomar', 'jpeter']) await c.until('Time Off', S[k], {'Status': st}, 90);
  }
}, {limit: 290});
