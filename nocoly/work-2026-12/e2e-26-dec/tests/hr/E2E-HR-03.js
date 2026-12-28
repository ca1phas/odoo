// ═══ part 1
S.names = S.names || {farid: T.name('Farid Omar'), budget: T.name('training budget'), travel: T.name('Travel'), mileage: T.name('Mileage'), hotel: T.name('hotel, customer visit'), drive: T.name('drive to Klang'), lunch: T.name('lunch with customer')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const P = process.getBuiltinModule('path');
const attach = async (field, file) => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Add files').first().click(); const pop = ems.page.locator('.UploadFilesTriggerPanel:visible').last(); await pop.waitFor({timeout: 10000});
  const [fc] = await Promise.all([ems.page.waitForEvent('filechooser', {timeout: 15000}), pop.getByText(/^\s*Local\s*$/).last().click()]); await fc.setFiles(file); await pop.getByText(P.basename(file)).first().waitFor({timeout: 30000}); await ems.idle(1500, 20000); await pop.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1000); };
process.getBuiltinModule('fs').mkdirSync('/tmp/claude-0/s/540252497051/scratchpad/uft/tmp', {recursive: true}); process.getBuiltinModule('fs').writeFileSync('/tmp/claude-0/s/540252497051/scratchpad/uft/tmp/hr-receipt.txt', 'invented test file\n');
await T.step(1, async c => {
  if (!S.farid) { const r = await ems.create('Employees', {'Employee Name': N.farid, 'Expense Approver': 'Boon Hong Chai (Travis)'}, 'Employees'); c.saved('employee', r); S.farid = r.rowId; }
  if (!S.budget) { await ems.startNew('Analytic Accounts'); await ems.fill({'Analytic Account': N.budget}); const r = await ems.submit(); c.saved('analytic account', r); S.budget = r.rowId; }
  if (!S.travel) { const r = await ems.create('Products', {'Name': N.travel, 'Product Type': 'Service', 'Expenses': 'on', 'Purchase Taxes': '8% S', 'Expense Account': '660600'}, 'Expense Categories'); c.saved('Travel', r); S.travel = r.rowId; }
  if (!S.mileage) { await ems.startNew('Products', 'Expense Categories'); await ems.fill({'Name': N.mileage, 'Product Type': 'Service', 'Expenses': 'on', 'Cost': 0.8, 'Expense Account': '660600'}); for (const t of await ems.page.locator('.hap-modal:visible .tagDel, .mdModal:visible .tagDel').all()) await t.click().catch(() => {}); const r = await ems.submit(); c.saved('Mileage', r); S.mileage = r.rowId; }
  for (const k of ['travel', 'mileage']) await c.until('Products', T.need(k), {'Purchase': v => /^(1|true|on|yes|checked)$/i.test(String(v))}, 60);
  const m = await api.get('Products', S.mileage, ['Purchase Taxes', 'Cost']); c.ok('no purchase tax on Mileage', !String(m['Purchase Taxes'] || '').includes('%'), m['Purchase Taxes']); c.eq('cost', num(m.Cost), 0.8);
  c.eq('Travel in view', (await found('Products', 'Expense Categories', N.travel)).length, 1); c.eq('Mileage in view', (await found('Products', 'Expense Categories', N.mileage)).length, 1);
  await c.until('Employees', T.need('farid'), {'Work Contact': new RegExp(N.farid)}, 90);
}, {limit: 280});
const claim = async (c, key, vals, file) => { if (!S[key]) { await ems.startNew('Expenses', 'All'); await ems.fill(vals); if (file) await attach('Attachments', file); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } };
await T.step(2, async c => {
  await claim(c, 'e1', {'Description': N.hotel, 'Category': N.travel, 'Employee': N.farid, 'Quantity': 2, 'Unit Price': 108, 'Analytic Distribution': N.budget}, '/tmp/claude-0/s/540252497051/scratchpad/uft/tmp/hr-receipt.txt');
  await c.until('Expenses', T.need('e1'), {...(S.sent ? {} : {'Status': 'Draft'}), 'Expense Date': T.day(0), 'Paid By': 'Employee (to reimburse)', 'Included taxes': /8% S/, 'Account': /^660600/, 'Total': 216, 'Tax': 16, 'Untaxed Amount': 200, 'Currency': /MYR/}, 90);
  await ems.open('Expenses', S.e1, 'All'); const cur = (await ems.item('Currency')).loc; c.eq('Currency cannot be chosen (no box to type or pick in)', await cur.locator('input, .ant-select, .hap-select, .customFormItemControl .ant-picker').count(), 0); c.has('Currency shown', await cur.innerText(), 'MYR');
}, {limit: 240});
await T.step(3, async c => {
  await claim(c, 'e2', {'Description': N.drive, 'Category': N.mileage, 'Employee': N.farid, 'Quantity': 50});
  await c.until('Expenses', T.need('e2'), {'Unit Price': 0.8, 'Total': 40, 'Tax': 0, 'Untaxed Amount': 40}, 90);
}, {limit: 200});
await T.step(4, async c => {
  await claim(c, 'e3', {'Description': N.lunch, 'Category': 'Meals', 'Employee': N.farid, 'Quantity': 1, 'Unit Price': 27});
  await c.until('Expenses', T.need('e3'), {'Account': /^610200/, 'Total': 27}, 90);
}, {limit: 200});
await T.step(5, async c => {
  for (const k of ['e1', 'e2', 'e3']) if ((await api.get('Expenses', T.need(k), ['Status'])).Status === 'Draft') { await sleep(6000); await ems.open('Expenses', S[k], 'All'); await press(c, 'Submit'); await c.until('Expenses', S[k], {'Status': 'Submitted'}, 60); }
  for (const k of ['e1', 'e2', 'e3']) await c.until('Expenses', S[k], {'Status': 'Submitted', 'Manager': /Boon Hong Chai/}, 60);
  for (const n of [N.hotel, N.drive, N.lunch]) c.eq('in To Approve: ' + n, (await found('Expenses', 'To Approve', n)).length, 1);
}, {limit: 280});
await T.step(6, async c => { S.sent = true;
  for (const k of ['e1', 'e2', 'e3']) if ((await api.get('Expenses', T.need(k), ['Status'])).Status === 'Submitted') { await sleep(6000); await ems.open('Expenses', S[k], 'To Approve'); await press(c, 'Approve'); await c.until('Expenses', S[k], {'Status': 'Approved'}, 60); }
  for (const k of ['e1', 'e2', 'e3']) { const v = await api.get('Expenses', S[k], ['Status', 'Approval Date']); c.eq('status', v.Status, 'Approved'); c.ok('Approval Date now', Math.abs(Date.now() - Date.parse(String(v['Approval Date']).replace(' ', 'T') + '+08:00')) < 900000, v['Approval Date']); }
  for (const n of [N.hotel, N.drive, N.lunch]) { c.eq('left To Approve: ' + n, (await found('Expenses', 'To Approve', n)).length, 0); c.eq('in To Post: ' + n, (await found('Expenses', 'To Post', n)).length, 1); }
}, {limit: 280});

// ═══ part 2
S.names = S.names || {farid: T.name('Farid Omar'), budget: T.name('training budget'), travel: T.name('Travel'), mileage: T.name('Mileage'), hotel: T.name('hotel, customer visit'), drive: T.name('drive to Klang'), lunch: T.name('lunch with customer')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const P = process.getBuiltinModule('path');
const attach = async (field, file) => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Add files').first().click(); const pop = ems.page.locator('.UploadFilesTriggerPanel:visible').last(); await pop.waitFor({timeout: 10000});
  const [fc] = await Promise.all([ems.page.waitForEvent('filechooser', {timeout: 15000}), pop.getByText(/^\s*Local\s*$/).last().click()]); await fc.setFiles(file); await pop.getByText(P.basename(file)).first().waitFor({timeout: 30000}); await ems.idle(1500, 20000); await pop.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1000); };
const born = async (ws, id, table) => ((await poll(() => api.related(ws, id, table, []))) || [])[0]?._rowid;
const today = T.day(0);
await T.step(7, async c => {
  if ((await api.get('Expenses', T.need('e1'), ['Status'])).Status === 'Approved') { await ems.open('Expenses', S.e1, 'To Post'); await press(c, 'Post Journal Entries', {fill: {'Posting Date': today}}); }
  await c.until('Expenses', S.e1, {'Status': 'Posted', 'Amount Due': 216}, 120); S.r1 = await born('Expenses', S.e1, 'Journal Entry');
  await c.until('Invoices', T.need('r1'), {'Type': 'Purchase Receipt', 'Number': /^BILL\//, 'Journal': /Purchases/, 'Customer / Vendor': new RegExp(N.farid), 'Status': 'Posted', 'Total': 216}, 120);
  const i = await api.get('Invoices', S.r1, ['Customer Reference', "Vendor's Document", 'Payment Reference']); c.ok('reference of the claim', JSON.stringify([i['Customer Reference'], i['Payment Reference']]).includes(N.hotel), JSON.stringify([i['Customer Reference'], i['Payment Reference']]));
  await ems.open('Invoices', S.r1, 'Purchase Receipts'); await sleep(1500); c.ok('receipt file on the receipt', (await ems.page.getByText('hr-receipt', {exact: false}).filter({visible: true}).count()) > 0, JSON.stringify(i["Vendor's Document"] || '').slice(0, 100));
  await c.lines('Invoices', S.r1, 'Items', [{'Account': /^660600/, 'Debit': 200}, {'Account': /^660600/, 'Debit': 16}, {'Account': /^440100/, 'Credit': 216}], {secs: 60});
  c.eq('stands in To Reimburse', (await found('Expenses', 'To Reimburse', N.hotel)).length, 1);
}, {limit: 280});
await T.step(8, async c => {
  const f = () => api.find('Analytic Lines', '', ['Description', 'Amount'], {where: {'Analytic Account': T.need('budget')}, pageSize: 20});
  await poll(f, v => v && v.length, 90); await sleep(5000); const l = await f(); c.eq('cost on the account', l.reduce((s, x) => s + num(x.Amount), 0), -216); c.saw('the flow expected -200.00, but 8% S has no tax account, so the SST is part of the cost: Odoo 19.0 (account_tax.py line 2354, use_in_tax_closing line 5416) also books it to the analytic account. Lines: ' + l.map(x => num(x.Amount)).join(', '));
}, {limit: 200});
const pay = async (c, amount) => { await ems.open('Invoices', T.need('r1'), 'Purchase Receipts'); await press(c, 'Pay', {fill: {'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': amount, 'Payment Date': today}}); };
await T.step(9, async c => {
  if (num((await api.get('Invoices', T.need('r1'), ['Amount Due']))['Amount Due']) === 216) await pay(c, 100);
  await c.until('Invoices', S.r1, {'Payment Status': 'Partially Paid', 'Amount Due': 116}, 120);
  await c.until('Expenses', S.e1, {'Status': 'In Payment', 'Amount Due': 116}, 130);
}, {limit: 280});
await T.step(10, async c => {
  if (num((await api.get('Invoices', T.need('r1'), ['Amount Due']))['Amount Due']) === 116) { await sleep(6000); await pay(c, 116); }
  await c.until('Invoices', S.r1, {'Payment Status': 'Paid'}, 120);
  await c.until('Expenses', S.e1, {'Status': 'Paid', 'Amount Due': 0}, 130);
  c.eq('left To Reimburse', (await found('Expenses', 'To Reimburse', N.hotel)).length, 0);
}, {limit: 280});

// ═══ part 3
S.names = S.names || {farid: T.name('Farid Omar'), budget: T.name('training budget'), travel: T.name('Travel'), mileage: T.name('Mileage'), hotel: T.name('hotel, customer visit'), drive: T.name('drive to Klang'), lunch: T.name('lunch with customer')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const P = process.getBuiltinModule('path');
const attach = async (field, file) => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Add files').first().click(); const pop = ems.page.locator('.UploadFilesTriggerPanel:visible').last(); await pop.waitFor({timeout: 10000});
  const [fc] = await Promise.all([ems.page.waitForEvent('filechooser', {timeout: 15000}), pop.getByText(/^\s*Local\s*$/).last().click()]); await fc.setFiles(file); await pop.getByText(P.basename(file)).first().waitFor({timeout: 30000}); await ems.idle(1500, 20000); await pop.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1000); };
const born = async (ws, id, table) => ((await poll(() => api.related(ws, id, table, []))) || [])[0]?._rowid;
const today = T.day(0);
const nowS = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
await T.step(11, async c => {
  for (const k of ['e2', 'e3']) { if ((await api.get('Expenses', T.need(k), ['Status'])).Status === 'Approved') { await sleep(6000); await ems.open('Expenses', S[k], 'To Post'); await press(c, 'Post Journal Entries', {fill: {'Posting Date': today}}); } await c.until('Expenses', S[k], {'Status': /Posted|Paid/}, 120); S['r' + k[1]] = await born('Expenses', S[k], 'Journal Entry'); await c.until('Invoices', T.need('r' + k[1]), {'Status': 'Posted'}, 120); }
  if ((await api.get('Invoices', S.r2, ['Payment Status']))['Payment Status'] !== 'Paid') {
    const p = ems.page; await ems.list('Invoices', 'Purchase Receipts'); const s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({state: 'visible', timeout: 40000}); if (!(await s.locator('input:visible').count())) { await s.locator('.icon-search').first().click(); await sleep(400); } await s.locator('input').first().fill(N.farid); await p.keyboard.press('Enter'); await sleep(2000); await ems.idle(900, 9000);
    for (const id of [S.r2, S.r3]) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(300); }
    await sleep(600); c.eq('rows ticked', (await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1], '2'); S.since11 = nowS();
    await p.locator('.customButtonsCon:visible').last().getByText('Register Payments', {exact: true}).first().click(); await sleep(2500); await ems.idle(600, 8000);
    await ems.fill({'Payment Date': today, 'Payment Journal': 'Bank', 'One Payment For': 'Each customer or vendor'}); await ems.idle(600, 4000);
    await ems.shot('regpay'); const r = await ems.submit(); c.ok('window accepted', !(r.errors || []).length, r.errors);
  }
  for (const k of ['r2', 'r3']) await c.until('Invoices', S[k], {'Payment Status': 'Paid'}, 120);
  for (const k of ['e2', 'e3']) await c.until('Expenses', S[k], {'Status': 'Paid'}, 130);
  const a = await api.related('Invoices', S.r2, 'Payments', ['Amount', 'Customer/Vendor']), b = await api.related('Invoices', S.r3, 'Payments', ['Amount']); S.pay = a[0]?._rowid;
  c.ok('one payment of 67 for both', a.length === 1 && b.length === 1 && a[0]._rowid === b[0]._rowid && num(a[0].Amount) === 67 && String(a[0]['Customer/Vendor']).includes(N.farid), JSON.stringify([a, b]).slice(0, 300));
}, {limit: 290});

// ═══ part 4
S.names = S.names || {farid: T.name('Farid Omar'), budget: T.name('training budget'), travel: T.name('Travel'), mileage: T.name('Mileage'), hotel: T.name('hotel, customer visit'), drive: T.name('drive to Klang'), lunch: T.name('lunch with customer')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const P = process.getBuiltinModule('path');
const attach = async (field, file) => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Add files').first().click(); const pop = ems.page.locator('.UploadFilesTriggerPanel:visible').last(); await pop.waitFor({timeout: 10000});
  const [fc] = await Promise.all([ems.page.waitForEvent('filechooser', {timeout: 15000}), pop.getByText(/^\s*Local\s*$/).last().click()]); await fc.setFiles(file); await pop.getByText(P.basename(file)).first().waitFor({timeout: 30000}); await ems.idle(1500, 20000); await pop.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1000); };
const nowS = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
await T.step(12, async c => {
  await ems.open('Expenses', T.need('e1'), 'All'); await sleep(1500);
  for (const f of ['Category', 'Quantity', 'Unit Price']) c.ok(f + ' is locked', (await ems.state(f)).readonly === true, JSON.stringify(await ems.state(f)));
  const since = nowS(); const p = await ems.press('Reset'); await sleep(15000);
  const s = [...(p.messages || []), ...(p.errors || [])].join(' | ') + ' ' + process.getBuiltinModule('child_process').execFileSync('python3', ['./said.py', '--wf', '6b20b5c1a7d279fdd1c66e8c', '--since', since, '--title', N.hotel, '--steps'], {encoding: 'utf8'}).slice(0, 600);
  c.ok('message', s.includes('You cannot reset to draft an expense linked to a posted journal entry.'), s.slice(0, 350));
  await c.rec('Expenses', S.e1, {'Status': 'Paid', 'Unit Price': 108, 'Amount Due': 0});
}, {limit: 200});
