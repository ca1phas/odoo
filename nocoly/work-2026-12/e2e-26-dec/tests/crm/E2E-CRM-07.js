// ═══ part 1
const me = 'Boon Hong Chai (Travis)';
const typed = async f => { const { loc } = await ems.item(f); return loc.locator('input:not([role=combobox]), textarea').first().inputValue().catch(() => ''); };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const itemText = async f => { const { loc } = await ems.item(f); return (await loc.count()) ? (await loc.innerText()).replace(/\s+/g, ' ') : ''; };
const waitText = async (f, good, secs = 20) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1000)) { t = await itemText(f); if (good(t) || Date.now() - t0 > secs * 1000) return t; } };
const pressForm = async name => { await ems.press(name, { confirm: false }); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.locator('.customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(500, 6000); return w; };
const confirmForm = async (c, w, label) => { await w.locator('button, .Button').filter({ hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/ }).filter({ hasText: /\S/ }).last().click(); for (let i = 0; i < 160 && await w.isVisible().catch(() => false); i++) await sleep(250); const e = await ems.formErrors().catch(() => []); c.ok(label + ': window saved', !(await w.isVisible().catch(() => false)), e); await ems.idle(600, 5000); };
// New Quotation… on a deal, unless it has its quotation already
const quote = async (c, id) => { if ((await api.related('Leads', id, 'Orders', ['Number'])).length) return; await ems.open('Leads', id); await confirmForm(c, await pressForm('New Quotation…'), 'New Quotation…'); };
const plan = async (c, deal, key, type, summary, due) => { if (S[key]) return; await ems.open('Leads', deal); await ems.press('Schedule Activity', { confirm: false }); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(600, 7000); ems.cur = L.wsMeta('Activities');
  await ems.fill({ 'Activity Types': type }); await ems.idle(700, 6000); await sleep(1000); await ems.fill({ 'Summary': summary, 'Due Date': due }); const r = await ems.submit(); c.saved(summary, r); S[key] = r.rowId; };
const searchList = async (ws, view, word) => { const p = ems.page; await ems.list(ws, view); await sleep(800); if (!(await p.locator('.inputCon input:visible').count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); } await p.locator('.inputCon input:visible').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(800); };
const listed = async (view, word, ws = 'Leads') => { await searchList(ws, view, word); const r = await ems.listRows(); return Array.isArray(r) ? r.filter(x => Object.values(x).includes(word)).length : -1; };
const boardTitles = async (view, word) => { await searchList('Leads', view, word); const cols = ems.page.locator('.boardDataRecordListWrap'), out = []; for (let k = 0; k < await cols.count(); k++) { const w = cols.nth(k); await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(600); out.push(...await w.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title') || e.innerText.trim()))); } return out; };
const merge = async (c, ids) => { const p = ems.page; await searchList('Leads', 'All Opportunities', T.name('').trim());
  for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({ force: true }); await sleep(250); }
  c.eq('rows ticked', (await p.locator('body').innerText()).match(/Selected (\d+) items?/)?.[1], ids.length);
  const since = new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
  await p.locator('.customButtonsCon:visible').last().getByText('Merge', { exact: true }).first().click(); const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({ timeout: 8000 }).catch(() => {}); await sleep(700);
  if (await w.isVisible().catch(() => false)) { await w.locator('button').filter({ hasText: /^\s*(OK|Confirm|Merge)\s*$/ }).last().click(); for (let t = 0; t < 100 && await w.isVisible().catch(() => false); t++) await sleep(250); } else c.saw('no question was asked before merging');
  return since; };
// what the merge workflow told the user, from its run history (messages on screen are not seen here)
const told = async (since, words, secs = 100) => { const run = process.mainModule.require('child_process').execFileSync; let out = ''; for (const t0 = Date.now(); ; await sleep(5000)) { out = run('python3', [L.ROOT + '/said.py', '--wf', '6b2e0d97e4b29d3f7dda70d1', '--since', since, '--steps'], { cwd: L.ROOT }).toString(); if (words.test(out) || Date.now() - t0 > secs * 1000) return out.trim().slice(-600); } };
const d = T.code('d', 6, '0123456789');
S.names = S.names || { repeat: T.name('Repeat buyer'), urgent: T.name('Urgent'), one: T.name('first enquiry'), two: T.name('second enquiry'), three: T.name('third enquiry'), four: T.name('fourth enquiry'), company: T.name('Dupli Trading'), farah: T.name('Farah'), azman: T.name('Azman'), call: T.name('call Farah back'), todo: T.name('send Farah the catalogue'), c1: T.name('call one'), c2: T.name('call two') }; const N = S.names;
S.mail = S.mail || `farah@dupli${d}.example.com`; S.mail2 = S.mail2 || `azman@dupli${d}.example.com`; S.phone = S.phone || `+60126${d}`; S.other = S.other || `someone${d}@gmail.com`;
// the tab Similar Leads of a deal as a person sees it: its text ('' when the deal has no such tab)
const similarTab = async (id, secs = 8) => { await ems.open('Leads', id); const tab = ems.page.getByText(/^\s*Similar Leads(\s*[（(]\d+[）)])?\s*$/).last(); if (!(await tab.count())) return ''; await tab.click(); await sleep(secs * 500);
  let t = ''; for (let i = 0; i < secs; i++) { t = (await ems.page.locator('.relateRecordBlock:visible, .customFieldsContainer .sheetViewTable:visible').allInnerTexts()).join(' ').replace(/\s+/g, ' '); if (/TEST |Total 0|No /.test(t)) break; await sleep(1000); } return t; };
await T.step(1, async c => {
  for (const [k, n, col] of [['tag1', N.repeat, 'Green'], ['tag2', N.urgent, 'Red']]) if (!S[k]) { const r = await ems.create('CRM Tags', { 'Tag Name': n, 'Color': col }, 'CRM Tags'); c.saved('tag ' + col, r); S[k] = r.rowId; }
  for (const n of [N.repeat, N.urgent]) c.eq(`tag ${n} listed`, await listed('CRM Tags', n, 'CRM Tags'), 1);
  if (!S.one) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N.one, 'Company Name': N.company, 'Contact Name': N.farah, 'Email': S.mail, 'Phone': S.phone, 'Expected Revenue': 5000, 'Priority': 1, 'Tags': [N.repeat] }); await ems.tab('Notes').catch(() => {}); await ems.fill({ 'Notes': 'First call: ten chairs' }); const r = await ems.submit(); c.saved('first enquiry', r); S.one = r.rowId; }
  if (!/Qualified$/.test((await api.get('Leads', S.one, ['Stage']))['Stage'])) { await ems.open('Leads', S.one); await press(c, 'Qualified'); }
  await c.until('Leads', S.one, { 'Stage': /Qualified$/ }, 60);
  await quote(c, S.one); await c.until('Leads', S.one, { 'Quotations': 1 }, 90);
  await plan(c, S.one, 'call', 'Call', N.call, `${T.day(1)} 10:00`);
  c.eq('planned activities', (await api.related('Leads', S.one, 'Activities', ['Summary'])).length, 1);
  const t = await similarTab(S.one); c.ok('no similar leads', !/enquiry/.test(t.replace(N.one, '')), t.slice(0, 200) || 'no tab or empty');
}, { limit: 240 });
await T.step(2, async c => {
  if (!S.two) {
    await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Email': S.mail2 });
    const t = await waitText('Similar Leads Already There', x => x.includes(N.one)); c.has('first enquiry shown as soon as the e-mail is typed', t, N.one); c.has('with its salesperson', t, 'Boon Hong'); await ems.shot('CRM-07-2-similar');
    await ems.fill({ 'Opportunity': N.two, 'Company Name': N.company, 'Contact Name': N.azman, 'Expected Revenue': 7000, 'Expected Closing': T.day(20), 'Priority': 3, 'Tags': [N.urgent] }); await ems.tab('Extra Info'); await ems.fill({ 'Referred By': 'Mr Tan' }); await ems.tab('Notes'); await ems.fill({ 'Notes': 'Second mail: two tables' });
    const r = await ems.submit(); c.saved('second enquiry', r); S.two = r.rowId;
  }
  await quote(c, S.two); await c.until('Leads', S.two, { 'Quotations': 1 }, 90);
}, { limit: 240 });
await T.step(3, async c => {
  if (!S.three) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N.three, 'Phone': S.phone }); const t = await waitText('Similar Leads Already There', x => x.includes(N.one)); c.has('first enquiry shown for the phone number', t, N.one); const r = await ems.submit(); c.saved('third enquiry', r); S.three = r.rowId; }
  await plan(c, S.three, 'todo', 'To-Do', N.todo, T.day(1));
  c.eq('planned activities', (await api.related('Leads', T.need('three'), 'Activities', ['Summary'])).length, 1);
}, { limit: 200 });
await T.step(4, async c => {
  let t = ''; for (const t0 = Date.now(); ; await sleep(3000)) { t = await similarTab(T.need('one')); if ((t.includes(N.two) && t.includes(N.three)) || Date.now() - t0 > 60000) break; }
  c.ok('tab lists second', t.includes(N.two), t.slice(0, 200)); c.ok('tab lists third', t.includes(N.three), t.includes(N.three)); await ems.shot('CRM-07-4-similar');
});

// ═══ part 2
const me = 'Boon Hong Chai (Travis)';
const typed = async f => { const { loc } = await ems.item(f); return loc.locator('input:not([role=combobox]), textarea').first().inputValue().catch(() => ''); };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const itemText = async f => { const { loc } = await ems.item(f); return (await loc.count()) ? (await loc.innerText()).replace(/\s+/g, ' ') : ''; };
const waitText = async (f, good, secs = 20) => { let t = ''; for (const t0 = Date.now(); ; await sleep(1000)) { t = await itemText(f); if (good(t) || Date.now() - t0 > secs * 1000) return t; } };
const pressForm = async name => { await ems.press(name, { confirm: false }); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.locator('.customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(500, 6000); return w; };
const confirmForm = async (c, w, label) => { await w.locator('button, .Button').filter({ hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/ }).filter({ hasText: /\S/ }).last().click(); for (let i = 0; i < 160 && await w.isVisible().catch(() => false); i++) await sleep(250); const e = await ems.formErrors().catch(() => []); c.ok(label + ': window saved', !(await w.isVisible().catch(() => false)), e); await ems.idle(600, 5000); };
// New Quotation… on a deal, unless it has its quotation already
const quote = async (c, id) => { if ((await api.related('Leads', id, 'Orders', ['Number'])).length) return; await ems.open('Leads', id); await confirmForm(c, await pressForm('New Quotation…'), 'New Quotation…'); };
const plan = async (c, deal, key, type, summary, due) => { if (S[key]) return; await ems.open('Leads', deal); await ems.press('Schedule Activity', { confirm: false }); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(600, 7000); ems.cur = L.wsMeta('Activities');
  await ems.fill({ 'Activity Types': type }); await ems.idle(700, 6000); await sleep(1000); await ems.fill({ 'Summary': summary, 'Due Date': due }); const r = await ems.submit(); c.saved(summary, r); S[key] = r.rowId; };
const searchList = async (ws, view, word) => { const p = ems.page; await ems.list(ws, view); await sleep(800); if (!(await p.locator('.inputCon input:visible').count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); } await p.locator('.inputCon input:visible').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(800); };
const listed = async (view, word, ws = 'Leads') => { await searchList(ws, view, word); const r = await ems.listRows(); return Array.isArray(r) ? r.filter(x => Object.values(x).includes(word)).length : -1; };
const boardTitles = async (view, word) => { await searchList('Leads', view, word); const cols = ems.page.locator('.boardDataRecordListWrap'), out = []; for (let k = 0; k < await cols.count(); k++) { const w = cols.nth(k); await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(600); out.push(...await w.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title') || e.innerText.trim()))); } return out; };
const merge = async (c, ids) => { const p = ems.page; await searchList('Leads', 'All Opportunities', T.name('').trim());
  for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({ force: true }); await sleep(250); }
  c.eq('rows ticked', (await p.locator('body').innerText()).match(/Selected (\d+) items?/)?.[1], ids.length);
  const since = new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
  await p.locator('.customButtonsCon:visible').last().getByText('Merge', { exact: true }).first().click(); const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({ timeout: 8000 }).catch(() => {}); await sleep(700);
  if (await w.isVisible().catch(() => false)) { await w.locator('button').filter({ hasText: /^\s*(OK|Confirm|Merge)\s*$/ }).last().click(); for (let t = 0; t < 100 && await w.isVisible().catch(() => false); t++) await sleep(250); } else c.saw('no question was asked before merging');
  return since; };
// what the merge workflow told the user, from its run history (messages on screen are not seen here)
const told = async (since, words, secs = 100) => { const run = process.mainModule.require('child_process').execFileSync; let out = ''; for (const t0 = Date.now(); ; await sleep(5000)) { out = run('python3', [L.ROOT + '/said.py', '--wf', '6b2e0d97e4b29d3f7dda70d1', '--since', since, '--steps'], { cwd: L.ROOT }).toString(); if (words.test(out) || Date.now() - t0 > secs * 1000) return out.trim().slice(-600); } };
const d = T.code('d', 6, '0123456789');
S.names = S.names || { repeat: T.name('Repeat buyer'), urgent: T.name('Urgent'), one: T.name('first enquiry'), two: T.name('second enquiry'), three: T.name('third enquiry'), four: T.name('fourth enquiry'), company: T.name('Dupli Trading'), farah: T.name('Farah'), azman: T.name('Azman'), call: T.name('call Farah back'), todo: T.name('send Farah the catalogue'), c1: T.name('call one'), c2: T.name('call two') }; const N = S.names;
S.mail = S.mail || `farah@dupli${d}.example.com`; S.mail2 = S.mail2 || `azman@dupli${d}.example.com`; S.phone = S.phone || `+60126${d}`; S.other = S.other || `someone${d}@gmail.com`;
// the tab Similar Leads of a deal as a person sees it: its text ('' when the deal has no such tab)
const similarTab = async (id, secs = 8) => { await ems.open('Leads', id); const tab = ems.page.getByText(/^\s*Similar Leads(\s*[（(]\d+[）)])?\s*$/).last(); if (!(await tab.count())) return ''; await tab.click(); await sleep(secs * 500);
  let t = ''; for (let i = 0; i < secs; i++) { t = (await ems.page.locator('.relateRecordBlock:visible, .customFieldsContainer .sheetViewTable:visible').allInnerTexts()).join(' ').replace(/\s+/g, ' '); if (/TEST |Total 0|No /.test(t)) break; await sleep(1000); } return t; };
const g = async (id, f) => api.get('Leads', id, f);
await T.step(5, async c => {
  await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Contact': N.company });
  const t = await waitText('Similar Leads Already There', x => x.includes(N.one) && x.includes(N.two)); c.has('Farah\'s deal shown for the company', t, N.one); c.has('Azman\'s deal shown for the company', t, N.two);
  await ems.fill({ 'Contact': '' }); await ems.idle(700, 6000);
  for (const f of ['Email', 'Phone', 'Company Name', 'Contact Name']) if (await ems.visible(f) && await typed(f)) await ems.fill({ [f]: '' });
  await ems.fill({ 'Email': S.other }); await ems.idle(900, 8000); await sleep(6000); const u = await itemText('Similar Leads Already There'); c.ok('nothing for a free mail address', !u.includes('enquiry'), u.slice(0, 200)); await ems.shot('CRM-07-5-gmail'); await ems.cancelNew();
}, { limit: 150 });
await T.step(6, async c => {
  const p = ems.page; await searchList('Leads', 'All Opportunities', N.one); const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${T.need('one')}`).first(); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({ force: true }); await sleep(1500);
  c.eq('rows ticked', (await p.locator('body').innerText()).match(/Selected (\d+) items?/)?.[1], 1);
  const bar = (await p.locator('.customButtonsCon:visible').allInnerTexts()).join(' ').replace(/\s+/g, ' ');
  if (/Merge/.test(bar)) { const since = await merge(c, [S.one]); const t = await told(since, /Nothing was merged/); c.has('told', t, 'Nothing was merged. Tick at least two opportunities.'); }
  else c.saw('with one row ticked Merge is not offered at all, so nothing can be merged and the message of the flow cannot come up; offered buttons: ' + bar);
  await c.rec('Leads', S.one, { 'Stage': /Qualified$/, 'Status': 'Open', 'Active': /1|on/, 'Quotations': 1, 'Priority': 1, 'Expected Revenue': 5000, 'Notes': /^[^:]*First call: ten chairs/ });
}, { limit: 180 });
await T.step(7, async c => {
  T.need('two'); T.need('three'); if ((await g(S.two, ['Status'])).Status !== 'Merged') { await merge(c, [S.one, S.two, S.three]).then(x => S.since7 = x); }
  await c.until('Leads', S.two, { 'Status': 'Merged' }, 120); await c.until('Leads', S.three, { 'Status': 'Merged' }, 60);
  await c.until('Leads', S.one, { 'Status': 'Open', 'Stage': /Qualified$/, 'Quotations': 2, 'Priority': 3, 'Expected Closing': T.day(20), 'Referred By': 'Mr Tan', 'Expected Revenue': 5000, 'Notes': /First call: ten chairs[\s\S]*Second mail: two tables/ }, 90);
  const tags = JSON.stringify((await g(S.one, ['Tags'])).Tags); c.has('tag one', tags, N.repeat); c.has('tag two', tags, N.urgent);
  const a = JSON.stringify(await api.related('Leads', S.one, 'Activities', ['Summary'])); c.has('call', a, N.call); c.has('to-do', a, N.todo);
  c.eq('first in the list', await listed('All Opportunities', N.one), 1); c.eq('second in the list', await listed('All Opportunities', N.two), 0); c.eq('third in the list', await listed('All Opportunities', N.three), 0);
  if (S.since7) { const t = await told(S.since7, /merged into/i, 40); c.has('notice', t, 'merged into'); c.has('notice names the deal', t, N.one); }
}, { limit: 290 });
await T.step(8, async c => {
  T.need('two'); for (const v of ['Pipeline', 'My Pipeline']) { const b = await boardTitles(v, T.name('').trim()); c.ok(`${v}: first there`, b.includes(N.one), b.length); c.ok(`${v}: merged ones not there`, !b.includes(N.two) && !b.includes(N.three), b.filter(x => /enquiry/.test(x))); }
  c.eq('second in Lost', await listed('Lost', N.two), 0); c.eq('third in Lost', await listed('Lost', N.three), 0);
  await ems.open('Leads', S.one); await sleep(2000); await ems.page.getByText(/^\s*Merged Opp/).last().click(); await sleep(3000); const t = (await ems.page.locator('.relateRecordBlock:visible, .sheetViewTable:visible').allInnerTexts()).join(' ').replace(/\s+/g, ' '); await ems.shot('CRM-07-8-merged'); c.has('lists second', t, N.two); c.has('lists third', t, N.three);
  const link = ems.page.getByText(N.two, { exact: true }).last(); if (await link.count()) { await link.click(); await sleep(3500); c.saw('opened from the list: ' + (await ems.page.locator('.recordHeader, .recordTitle, .hap-drawer-content:visible, .hap-modal:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160)); await ems.shot('CRM-07-8-second'); } else c.ok('second can be opened from the list', false, 'no link');
  await ems.open('Leads', S.two); await sleep(1500); c.has('Merged Into', await itemText('Merged Into'), N.one); const b = await names(); for (const x of ['Won', 'Lost', 'Restore', 'New Quotation', 'New Quotation…']) c.ok(x + ' not offered', !b.includes(x), b.join(', '));
}, { limit: 240 });
await T.step(9, async c => {
  if (!/Won$/.test((await g(T.need('one'), ['Stage'])).Stage)) { await ems.open('Leads', S.one); await press(c, 'Won'); }
  await c.until('Leads', S.one, { 'Stage': /Won$/ }, 60);
  if (!S.four) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N.four, 'Email': S.mail }); const r = await ems.submit(); c.saved('fourth enquiry', r); S.four = r.rowId; }
  const since = await merge(c, [S.one, S.four]); const t = await told(since, /merge/i); c.saw('history: ' + t.slice(-250));
  await sleep(10000); await c.rec('Leads', S.one, { 'Stage': /Won$/, 'Status': 'Won', 'Expected Revenue': 5000, 'Quotations': 2 }); await c.rec('Leads', S.four, { 'Stage': /New$/, 'Status': 'Open', 'Active': /1|on/ });
}, { limit: 240 });
await T.step(10, async c => {
  const p = ems.page; T.need('four'); const gone = async () => !!(await g(S.four, ['Status'])).missing;
  if (!(await gone())) {
    await plan(c, S.four, 'c1', 'Call', N.c1, `${T.day(1)} 10:00`); await plan(c, S.four, 'c2', 'Call', N.c2, `${T.day(1)} 11:00`);
    if ((await api.get('Activities', S.c1, ['Status'])).Status !== 'Done') { await ems.open('Activities', S.c1); await confirmForm(c, await pressForm('Mark Done'), 'Mark Done'); }
    await c.until('Activities', S.c1, { 'Status': 'Done' }, 60);
    await searchList('Leads', 'All Opportunities', N.four); const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${S.four}`).first(); await h.hover(); await h.locator('.moreOperate').click(); await sleep(600);
    await p.locator('.hap-dropdown:visible li[role=menuitem], .ming.Menu:visible .MenuItem').filter({ hasText: /^\s*Delete\s*$/ }).last().click(); const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({ timeout: 8000 }).catch(() => {}); const t = (await w.innerText().catch(() => '')).replace(/\s+/g, ' '); c.ok('asks before deleting', /delete/i.test(t), t.slice(0, 160)); await w.locator('button').filter({ hasText: /^\s*(Delete|Confirm|OK)\s*$/ }).last().click(); await ems.idle(900, 8000);
  }
  c.eq('opportunity gone from the list', await listed('All Opportunities', N.four), 0);
  await c.until('Activities', T.need('c2'), { 'Status': 'Cancelled' }, 90); await c.until('Activities', T.need('c1'), { 'Status': 'Done' }, 30);
  c.eq('call two in Upcoming', await listed('Upcoming', N.c2, 'Activities'), 0);
}, { limit: 290 });
