const exps = () => api.find('Expenses', '', ['Description', 'Status', 'Total'], {where: {'Description': N.park}});
const amounts = async f => { await sleep(2500); await Deck.quiet(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const g = re => { const m = t.match(re); return m ? num(m[1]) : NaN; }; return {submit: g(/RM (-?[\d,.]+) To Submit/), waiting: g(/RM (-?[\d,.]+) Waiting Approval/), reimburse: g(/RM (-?[\d,.]+) Waiting Reimbursement/)}; };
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
