// ═══ part 1
const B4 = T.from('E2E-HR-04').names, B2 = T.from('E2E-HR-02').names, B8 = T.from('E2E-HR-08').names;
S.names = S.names || {chong: T.name('Chong Wei'), devi: T.name('Devi Raj'), shut: T.name('workshop closed'), count: T.name('stock count')}; const N = S.names;
const me = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const bals = async () => (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type'], {where: {'Employee': T.need('chong')}, pageSize: 20})).filter(x => String(x['Time Off Type']).includes(B2.type)).map(x => x.Balance).join(';');
const balance = async (c, want) => { for (let i = 0; i < 40 && (await bals()) !== want; i++) await sleep(2000); c.eq('balance', await bals(), want); };
const sheet = async () => { const l = (await api.find('Analytic Lines', '', ['Date', 'Quantity'], {where: {'Employee': T.need('chong')}, pageSize: 40})).filter(x => String(x.Date).startsWith('2027-04')); return `${l.length} lines ${l.reduce((a, x) => a + num(x.Quantity), 0)} h, 14 April ${l.some(x => String(x.Date).startsWith('2027-04-14')) ? 'yes' : 'no'}`; };
const sheetIs = async (c, want) => { for (let i = 0; i < 40 && (await sheet()) !== want; i++) await sleep(2000); await sleep(5000); c.eq('timesheet', await sheet(), want); };
const newOff = async (who, type, from, to) => { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': who}); await ems.fill({'Time Off Type': type}); await ems.fill({'Request Start Date': from, 'Request End Date': to}); return await ems.submit(); };
await T.step(1, async c => {
  if (!S.chong) { const r = await ems.create('Employees', {'Employee Name': N.chong, 'Department': B4.pack, 'Time Off Approver': me}, 'Employees'); c.saved('employee', r); S.chong = r.rowId; }
  await c.until('Employees', T.need('chong'), {'Current Version': /\d/}, 90);
  S.v1 = S.v1 || (await api.find('Employee Versions', '', ['Effective Date'], {where: {'Employee': S.chong}}))[0]?._rowid;
  c.saved('version', await ems.edit('Employee Versions', T.need('v1'), {'Effective Date': '2026-12-01', 'Working Hours': B4.sched}, 'All'));
  await c.until('Employees', S.chong, {'Working Hours': B4.sched}, 90);
  if (!S.alloc) { await ems.startNew('Allocations', 'Allocations'); await ems.fill({'Employee': N.chong, 'Time Off Type': B2.type, 'Allocation Type': 'Regular Allocation', 'Start Date': '2026-12-01', 'End Date': '2027-12-31', 'Number of Days': 14}); const r = await ems.submit(); c.saved('allocation', r); S.alloc = r.rowId; }
  await c.until('Allocations', T.need('alloc'), {'Status': 'To Approve'}, 90); await sleep(6000);
  await ems.open('Allocations', S.alloc, 'All'); await press(c, 'Validate'); await c.until('Allocations', S.alloc, {'Status': 'Approved'}, 90);
  await balance(c, '14 of 14 days left, to be taken by 31 Dec 2027');
}, {limit: 290});
await T.step(2, async c => {
  if (!S.apr) { const r = await newOff(N.chong, B2.type, '2027-04-12', '2027-04-17'); c.saved('request', r); S.apr = r.rowId; }
  await c.until('Time Off', T.need('apr'), {'Status': 'To Approve', 'Duration (Days)': 6, 'Duration (Hours)': 44}, 90); await sleep(6000);
  await ems.open('Time Off', S.apr, 'All'); await press(c, 'Approve'); await c.until('Time Off', S.apr, {'Status': 'Approved'}, 90);
  await balance(c, '8 of 14 days left, to be taken by 31 Dec 2027');
  await sheetIs(c, '6 lines 44 h, 14 April yes');
}, {limit: 290});
await T.step(3, async c => {
  if (!S.may) { const r = await newOff(N.chong, B8.emer, '2027-05-03', '2027-05-08'); c.saved('request', r); S.may = r.rowId; }
  await c.until('Time Off', T.need('may'), {'Status': 'To Approve', 'Duration (Days)': 5.5}, 90);
}, {limit: 240});

// ═══ part 2
const B4 = T.from('E2E-HR-04').names, B2 = T.from('E2E-HR-02').names, B8 = T.from('E2E-HR-08').names, N = S.names;
const me = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const bals = async () => (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type'], {where: {'Employee': T.need('chong')}, pageSize: 20})).filter(x => String(x['Time Off Type']).includes(B2.type)).map(x => x.Balance).join(';');
const balance = async (c, want) => { for (let i = 0; i < 40 && (await bals()) !== want; i++) await sleep(2000); c.eq('balance', await bals(), want); };
const sheet = async () => { const l = (await api.find('Analytic Lines', '', ['Date', 'Quantity'], {where: {'Employee': T.need('chong')}, pageSize: 40})).filter(x => String(x.Date).startsWith('2027-04')); return `${l.length} lines ${l.reduce((a, x) => a + num(x.Quantity), 0)} h, 14 April ${l.some(x => String(x.Date).startsWith('2027-04-14')) ? 'yes' : 'no'}`; };
const sheetIs = async (c, want) => { for (let i = 0; i < 40 && (await sheet()) !== want; i++) await sleep(2000); await sleep(5000); c.eq('timesheet', await sheet(), want); };
const newOff = async (who, type, from, to) => { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': who}); await ems.fill({'Time Off Type': type}); await ems.fill({'Request Start Date': from, 'Request End Date': to}); return await ems.submit(); };
const away = async name => (await api.find('Who Is Away', name, ['What', 'Start Date', 'Kind'], {pageSize: 30})).filter(x => String(x.What).includes(name) && x.Kind !== 'No longer').map(x => `${String(x['Start Date']).slice(0, 10)} ${x.Kind}`).join(';');
const awayIs = async (c, name, want) => { for (let i = 0; i < 40 && (await away(name)) !== want; i++) await sleep(2000); c.eq('Who Is Away', await away(name), want); };
const removeOpen = async c => { const p = ems.page; await p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); await p.locator('.hap-dropdown:visible li, .hap-popover:visible li, .rc-trigger-popup:visible li, .ming.Menu:visible .MenuItem').filter({hasText: /^\s*Delete\s*$/}).last().click({timeout: 8000});
  const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({timeout: 10000}); await w.locator('button, .Button').filter({hasText: /^\s*(Delete|Confirm|OK)\s*$/}).last().click(); await ems.idle(900, 8000); };
await T.step(4, async c => {
  if (!S.ph) { const r = await ems.create('Public Holidays', {'Name': N.shut, 'Start Date': '2027-04-14', 'End Date': '2027-04-14', 'Company': 'NOCOLY SDN. BHD.', 'Working Hours': B4.sched}, 'Public Holidays'); c.saved('holiday', r); S.ph = r.rowId; }
  await c.until('Time Off', T.need('apr'), {'Duration (Days)': 5, 'Duration (Hours)': 36}, 90);
  await balance(c, '9 of 14 days left, to be taken by 31 Dec 2027'); await sheetIs(c, '5 lines 36 h, 14 April no');
  await awayIs(c, N.shut, '2027-04-14 Public holiday');
}, {limit: 290});
await T.step(5, async c => {
  await ems.startNew('Public Holidays', 'Public Holidays'); await ems.fill({'Name': N.shut + ' bad', 'Start Date': '2027-04-22', 'End Date': '2027-04-21', 'Company': 'NOCOLY SDN. BHD.', 'Working Hours': B4.sched}); const r = await ems.submit(); c.refused('end before start', r, /start date of the time off must be earlier than the end date/i); await ems.cancelNew();
}, {limit: 200});
await T.step(6, async c => {
  if ((await api.find('Public Holidays', N.shut, ['Name'])).length) { await ems.open('Public Holidays', T.need('ph'), 'Public Holidays'); await removeOpen(c); }
  await c.until('Time Off', T.need('apr'), {'Duration (Days)': 6, 'Duration (Hours)': 44}, 90);
  await balance(c, '8 of 14 days left, to be taken by 31 Dec 2027'); await sheetIs(c, '6 lines 44 h, 14 April yes');
  await awayIs(c, N.shut, '');
}, {limit: 290});
await T.step(7, async c => {
  if (!S.md) {
    await ems.startNew('Mandatory Days', 'All'); await ems.fill({'Name': N.count, 'Company': 'NOCOLY SDN. BHD.', 'Departments': [B4.ops], 'Start Date': '2027-06-30', 'End Date': '2027-06-29'}); let r = await ems.submit(); c.refused('end before start', r, /start date must be anterior than the end date/i);
    await ems.fill({'Start Date': '2027-06-30', 'End Date': '2027-06-30'}); r = await ems.submit(); c.saved('mandatory day', r); S.md = r.rowId;
  }
  await awayIs(c, N.count, '2027-06-30 Mandatory day');
}, {limit: 240});
await T.step(8, async c => {
  if (!S.blocked) { const r = await newOff(N.chong, B8.emer, '2027-06-29', '2027-07-01'); log(JSON.stringify([r.ok, r.errors, r.messages]).slice(0, 300)); c.saved('request', r); S.blocked = r.rowId; }
  await c.until('Time Off', T.need('blocked'), {'Status': 'Refused', 'Refused because': /You are not allowed to request time off on a Mandatory Day/}, 90);
}, {limit: 240});

// ═══ part 3
const B4 = T.from('E2E-HR-04').names, B2 = T.from('E2E-HR-02').names, B8 = T.from('E2E-HR-08').names, N = S.names;
const me = 'Boon Hong Chai (Travis)';
const bals = async () => (await api.find('Time Off Balances', '', ['Balance', 'Time Off Type'], {where: {'Employee': T.need('chong')}, pageSize: 20})).filter(x => String(x['Time Off Type']).includes(B2.type)).map(x => x.Balance).join(';');
const balance = async (c, want) => { for (let i = 0; i < 40 && (await bals()) !== want; i++) await sleep(2000); c.eq('balance', await bals(), want); };
const newOff = async (who, type, from, to) => { await ems.startNew('Time Off', 'Time Off'); await sleep(2500); await ems.fill({'Employee': who}); await ems.fill({'Time Off Type': type}); await ems.fill({'Request Start Date': from, 'Request End Date': to}); return await ems.submit(); };
const away = async name => (await api.find('Who Is Away', name, ['What', 'Start Date', 'Kind'], {pageSize: 30})).filter(x => String(x.What).includes(name) && x.Kind !== 'No longer').map(x => `${String(x['Start Date']).slice(0, 10)} ${x.Kind}`).join(';');
const awayIs = async (c, name, want) => { for (let i = 0; i < 40 && (await away(name)) !== want; i++) await sleep(2000); c.eq('Who Is Away', await away(name), want); };
const removeOpen = async c => { const p = ems.page; await p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last().click(); await sleep(900); await p.locator('.hap-dropdown:visible li, .hap-popover:visible li, .rc-trigger-popup:visible li, .ming.Menu:visible .MenuItem').filter({hasText: /^\s*Delete\s*$/}).last().click({timeout: 8000});
  const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({timeout: 10000}); await w.locator('button, .Button').filter({hasText: /^\s*(Delete|Confirm|OK)\s*$/}).last().click(); await ems.idle(900, 8000); };
await T.step(9, async c => {
  if (!S.devi) { const r = await ems.create('Employees', {'Employee Name': N.devi, 'Department': B2.dept}, 'Employees'); c.saved('employee', r); S.devi = r.rowId; await sleep(6000); }
  if (!S.dreq) { const r = await newOff(N.devi, B8.emer, '2027-06-30', '2027-06-30'); c.saved('request', r); S.dreq = r.rowId; }
  await c.until('Time Off', T.need('dreq'), {'Status': 'To Approve', 'Duration (Days)': 1}, 90);
  c.saved('approver', await ems.edit('Employees', S.devi, {'Time Off Approver': me}, 'Employees'));
  await c.until('Time Off', S.dreq, {'Approver': /Boon Hong Chai/}, 90);
  await ems.list('Time Off', 'My Team'); const l = await ems.listRows(N.devi); c.ok('in My Team', Array.isArray(l) && l.length >= 1, JSON.stringify(l).slice(0, 150));
}, {limit: 290});
await T.step(10, async c => {
  if (!S.v2) { await ems.startNew('Employee Versions', 'All'); await ems.fill({'Employee': N.chong, 'Effective Date': '2027-04-01', 'Working Hours': '40 hours/week'}); const r = await ems.submit(); c.saved('version', r); S.v2 = r.rowId; }
  await c.until('Time Off', T.need('apr'), {'Duration (Days)': 5, 'Duration (Hours)': 40}, 90);
  await c.until('Time Off', T.need('may'), {'Duration (Days)': 5}, 90);
  await balance(c, '9 of 14 days left, to be taken by 31 Dec 2027');
  await c.rec('Employees', T.need('chong'), {'Working Hours': B4.sched});
}, {limit: 290});
await T.step(11, async c => {
  if ((await api.find('Mandatory Days', N.count, ['Name'])).length) { await ems.open('Mandatory Days', T.need('md'), 'All'); await removeOpen(c); }
  await awayIs(c, N.count, '');
  if (!S.again) { const r = await newOff(N.chong, B8.emer, '2027-06-29', '2027-07-01'); c.saved('request', r); S.again = r.rowId; }
  await c.until('Time Off', T.need('again'), {'Status': 'To Approve', 'Duration (Days)': 3}, 90);
}, {limit: 290});
