// ═══ part 1
S.names = S.names || {farid: T.name('Farid Omar'), budget: T.name('training budget'), travel: T.name('Travel'), mileage: T.name('Mileage'), hotel: T.name('hotel, customer visit'), drive: T.name('drive to Klang'), lunch: T.name('lunch with customer')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const found = async (ws, view, word) => { await ems.list(ws, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)); };
const P = process.getBuiltinModule('path');
const attach = async (field, file) => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Add files').first().click(); const pop = ems.page.locator('.UploadFilesTriggerPanel:visible').last(); await pop.waitFor({timeout: 10000});
  const [fc] = await Promise.all([ems.page.waitForEvent('filechooser', {timeout: 15000}), pop.getByText(/^\s*Local\s*$/).last().click()]); await fc.setFiles(file); await pop.getByText(P.basename(file)).first().waitFor({timeout: 30000}); await ems.idle(1500, 20000); await pop.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1000); };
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
  await c.until('Expenses', T.need('e1'), {'Status': 'Draft', 'Expense Date': T.day(0), 'Paid By': 'Employee (to reimburse)', 'Included taxes': /8% S/, 'Account': /^660600/, 'Total': 216, 'Tax': 16, 'Untaxed Amount': 200, 'Currency': /MYR/}, 90);
  await ems.open('Expenses', S.e1, 'All'); const st = await ems.state('Currency'); c.ok('Currency locked', st.readonly === true, JSON.stringify(st));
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
await T.step(6, async c => {
  for (const k of ['e1', 'e2', 'e3']) if ((await api.get('Expenses', T.need(k), ['Status'])).Status === 'Submitted') { await sleep(6000); await ems.open('Expenses', S[k], 'To Approve'); await press(c, 'Approve'); await c.until('Expenses', S[k], {'Status': 'Approved'}, 60); }
  for (const k of ['e1', 'e2', 'e3']) { const v = await api.get('Expenses', S[k], ['Status', 'Approval Date']); c.eq('status', v.Status, 'Approved'); c.ok('Approval Date now', Math.abs(Date.now() - Date.parse(String(v['Approval Date']).replace(' ', 'T') + '+08:00')) < 900000, v['Approval Date']); }
  for (const n of [N.hotel, N.drive, N.lunch]) { c.eq('left To Approve: ' + n, (await found('Expenses', 'To Approve', n)).length, 0); c.eq('in To Post: ' + n, (await found('Expenses', 'To Post', n)).length, 1); }
}, {limit: 280});
