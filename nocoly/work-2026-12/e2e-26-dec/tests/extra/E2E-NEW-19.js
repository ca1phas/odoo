// ═══ part 1
S.names = S.names || {worker: T.name('Phone Worker'), day: T.name('phone day off'), taxi: T.name('phone taxi'), ride: T.name('taxi to the customer')}; const N = S.names, me = 'Boon Hong Chai (Travis)';
const P = await process.mainModule.require(path.join(L.ROOT, 'lib/phone.js'))(ems, api, L);
await T.step(1, async c => {      // on the computer page
  if (!S.worker) { const r = await ems.create('Employees', {'Employee Name': N.worker, 'Time Off Approver': me, 'Expense Approver': me}, 'Employees'); c.saved('employee', r); S.worker = r.rowId; }
  if (!S.type) { const r = await ems.create('Time Off Types', {'Time Off Type': N.day, 'Duration Type': 'Day', 'Requires allocation': 'off', 'Allow Employee Requests': 'on', 'Time Off Validation': "By Employee's Approver", 'Approval': 'None needed'}, 'Time Off Types'); c.saved('type', r); S.type = r.rowId; }
  if (!S.taxi) { const r = await ems.create('Products', {'Name': N.taxi, 'Product Type': 'Service', 'Expenses': 'on', 'Purchase Taxes': '8% S', 'Expense Account': '660600'}, 'Expense Categories'); c.saved('category', r); S.taxi = r.rowId; }
  await c.rec('Employees', T.need('worker'), {'Time Off Approver': /Boon Hong Chai/, 'Expense Approver': /Boon Hong Chai/}); await c.rec('Time Off Types', T.need('type'), {'Duration Type': 'Day', 'Requires allocation': 'off', 'Allow Employee Requests': 'on', 'Time Off Validation': "By Employee's Approver"}); await c.rec('Products', T.need('taxi'), {'Product Type': 'Service', 'Expenses': 'on', 'Purchase Taxes': '8% S', 'Expense Account': /^660600/});
}, {limit: 240});

// ═══ part 2
const N = S.names; const P = await process.mainModule.require(path.join(L.ROOT, 'lib/phone.js'))(ems, api, L);
if (!S.on) {      // 5 January 2027, or the next working day on which nobody has set a mandatory day or a public holiday
  const no = [...await api.find('Mandatory Days', '', ['Start Date', 'End Date'], {pageSize: 100}), ...await api.find('Public Holidays', '', ['Start Date', 'End Date'], {pageSize: 100})].map(x => [String(x['Start Date']).slice(0, 10), String(x['End Date']).slice(0, 10)]);
  for (let d = Date.UTC(2027, 0, 5); !S.on; d += 864e5) { const t = new Date(d), s = t.toISOString().slice(0, 10); if (t.getUTCDay() % 6 && !no.some(([a, b]) => a <= s && s <= b)) S.on = s; }
}
const ask = async () => { await P.home(); await P.menu('Time Off', 'Time Off'); P.use('Time Off'); await P.start(); await P.fill({'Employee': N.worker}); await P.fill({'Time Off Type': N.day}); await P.fill({'Request Start Date': S.on, 'Request End Date': S.on}); };
await T.step(2, async c => {
  if (!S.off) { await ask(); c.eq('wider than the screen', (await P.wide()).join(' | '), ''); await P.shot('n19-ask'); const r = await P.submit(); c.saved('request', r); S.off = r.rowId; }
  await c.until('Time Off', T.need('off'), {'Status': 'To Approve', 'Duration (Days)': 1, 'Approver': /Boon Hong Chai/, 'Request Start Date': S.on, 'Request End Date': S.on}, 90);
  await P.open('Time Off', S.off, 'All'); c.eq('Status on the phone', await P.value('Status'), 'To Approve'); c.eq('Duration on the phone', await P.value('Duration (Days)'), /^1(\.0+)?\b/); c.eq('Approver on the phone', await P.value('Approver'), /Boon Hong Chai/); await P.shot('n19-off');
}, {limit: 220});
await T.step(3, async c => {
  if (!S.off2) { await ask(); const r = await P.submit(); await P.shot('n19-second'); if (r.rowId) S.off2 = r.rowId; else { c.refused('the same day again', r, /already|overlap/i); await P.cancel(); return; } }
  const v = await c.until('Time Off', S.off2, {'Status': 'Refused', 'Refused because': /already|overlap/i}, 90); log('refused because', v['Refused because']);
  await P.open('Time Off', S.off2, 'All'); c.eq('Status on the phone', await P.value('Status'), 'Refused'); c.eq('reason on the phone', await P.value('Refused because'), /already|overlap/i); await P.shot('n19-refused');
}, {limit: 220});

// ═══ part 3
const N = S.names; const P = await process.mainModule.require(path.join(L.ROOT, 'lib/phone.js'))(ems, api, L); const q = P.page;
const fs = process.getBuiltinModule('fs'), file = path.join(L.ROOT, 'tmp/extrap/taxi-receipt.jpg');      // the photo of the receipt: a small picture made here
if (!fs.existsSync(file)) { fs.mkdirSync(path.dirname(file), {recursive: true}); const p = await ems.ctx.newPage(); await p.setViewportSize({width: 420, height: 560}); await p.setContent('<body style="margin:0;background:#8a7a66"><div style="margin:40px 60px;padding:26px;background:#fff;font:18px monospace;transform:rotate(-2deg)"><b>TEKSI SHAH ALAM</b><br>TEST RECEIPT<br><br>Trip to customer<br>Fare ....... 50.00<br>SST 8% ..... 4.00<br><b>TOTAL RM ... 54.00</b><br><br>Thank you</div></body>'); await p.screenshot({path: file, type: 'jpeg', quality: 70}); await p.close(); }
await T.step(4, async c => {
  if (!S.ride) { await P.home(); await P.menu('Expenses', 'Expenses'); P.use('Expenses'); await P.start(); await P.fill({'Description': N.ride, 'Category': N.taxi, 'Employee': N.worker, 'Unit Price': 54}); await P.put('Attachments', file); await P.shot('n19-photo'); c.eq('wider than the screen', (await P.wide()).join(' | '), ''); const r = await P.submit(); c.saved('expense', r); S.ride = r.rowId; }
  await c.until('Expenses', T.need('ride'), {'Status': 'Draft', 'Total': 54, 'Tax': 4, 'Untaxed Amount': 50, 'Employee': new RegExp(N.worker), 'Included taxes': '8% S', 'Account': /^660600/, 'Attachments': /taxi-receipt/}, 90);
  await P.open('Expenses', S.ride, 'All'); for (const [f, w] of Object.entries({'Status': 'Draft', 'Total': 54, 'Tax': 4, 'Untaxed Amount': 50})) c.eq(f + ' on the phone', await P.value(f), w);
  await P.item('Attachments'); await P.shot('n19-exp'); const big = await P.photo('Attachments', 'n19-big'); c.ok('the photo opens on a tap', !!big, big);
}, {limit: 200});
await T.step(5, async c => {
  if ((await api.get('Expenses', T.need('ride'), ['Status'])).Status === 'Draft') { await P.open('Expenses', S.ride, 'All'); const r = await P.press('Submit'); c.saved('Submit', r); }
  await c.until('Expenses', S.ride, {'Status': 'Submitted', 'Manager': /Boon Hong Chai/}, 120); await P.open('Expenses', S.ride, 'All'); c.eq('Status on the phone', await P.value('Status'), 'Submitted'); c.eq('Manager on the phone', await P.value('Manager'), /Boon Hong Chai/);
}, {limit: 200});

// ═══ part 4
const N = S.names; const P = await process.mainModule.require(path.join(L.ROOT, 'lib/phone.js'))(ems, api, L); const who = (T.mark || 'NEW') + ' Phone Worker', esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), mine = new RegExp('^' + esc(N.worker) + ' on ' + esc(N.day));
const st = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
await T.step(6, async c => {      // the manager approves both from his lists
  if (await st('Time Off', T.need('off')) === 'To Approve') { await P.home(); await P.menu('Time Off', 'Time Off'); await P.view('To Approve'); const k = await P.search(who); log('to approve', k.map(x => x.title + ' {' + Object.keys(x.fields) + '}').join(' ; ').slice(0, 300)); c.eq('my request in To Approve', k.filter(x => mine.test(x.title)).length, 1); P.use('Time Off'); await P.tapCard(mine); const r = await P.press('Approve'); c.saved('Approve the day off', r); }
  await c.until('Time Off', S.off, {'Status': 'Approved', 'First Approval': /\S/}, 120);
  if (await st('Expenses', T.need('ride')) === 'Submitted') { await P.home(); await P.menu('Expenses', 'Expenses'); await P.view('To Approve'); const k = await P.search(N.ride.replace(/^TEST 26DEC /, '')); log('to approve', k.map(x => x.title + ' {' + Object.keys(x.fields) + '}').join(' ; ').slice(0, 300)); c.eq('my expense in To Approve', k.filter(x => x.title === N.ride).length, 1); P.use('Expenses'); await P.tapCard(N.ride); const big = await P.photo('Attachments'); c.ok('the manager can open the photo', !!big, big); await P.open('Expenses', S.ride, 'To Approve'); const r = await P.press('Approve'); c.saved('Approve the expense', r); }
  await c.until('Expenses', S.ride, {'Status': 'Approved', 'Approval Date': T.day(0)}, 120); await P.open('Expenses', S.ride, 'All'); c.eq('Status on the phone', await P.value('Status'), 'Approved'); await P.shot('n19-approved');
}, {limit: 280});

// ═══ part 5
const N = S.names; const P = await process.mainModule.require(path.join(L.ROOT, 'lib/phone.js'))(ems, api, L); const who = (T.mark || 'NEW') + ' Phone Worker', esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), mine = new RegExp('^' + esc(N.worker) + ' on ' + esc(N.day));
await T.step(7, async c => {      // the phone opens a list in the view that was used last: tap the view one needs
  await P.home(); await P.menu('Time Off', 'Time Off'); await P.view('Time Off'); const k = (await P.search(who)).filter(x => mine.test(x.title)); await P.shot('n19-list1'); c.eq('both requests in the list', k.length, 2);
  await P.home(); await P.menu('Expenses', 'Expenses'); await P.view('All'); const e = (await P.search(N.ride.replace(/^TEST 26DEC /, ''))).filter(x => x.title === N.ride); await P.shot('n19-list2'); c.eq('the expense in the list', e.length, 1); log('cards', k.map(x => x.text).join(' ; '), '|', (e[0] || {}).text);
  // then the computer page: the same values and the photo
  P.on = false; await ems.open('Time Off', T.need('off'), 'All'); await c.form({'Employee': new RegExp(N.worker), 'Time Off Type': new RegExp(N.day), 'Request Start Date': S.on, 'Request End Date': S.on, 'Duration (Days)': 1, 'Status': 'Approved'});
  await ems.open('Expenses', T.need('ride'), 'All'); await c.form({'Description': N.ride, 'Total': 54, 'Tax': 4, 'Untaxed Amount': 50, 'Status': 'Approved', 'Approval Date': T.day(0)}); const f = await ems.item('Attachments'); await f.loc.scrollIntoViewIfNeeded(); c.eq('photo on the computer page', await f.loc.locator('.attachmentImageCard .fileImage, .attachmentFile').first().count(), 1);
  // the state can be read in the lists of the phone without opening a record
  c.eq('state of the two requests on their cards', k.map(x => x.fields.Status || 'not on the card').sort().join(), 'Approved,Refused'); c.eq('state of the expense on its card', (e[0] || {fields: {}}).fields.Status || 'not on the card', 'Approved');
}, {limit: 200});
await P.quit();
