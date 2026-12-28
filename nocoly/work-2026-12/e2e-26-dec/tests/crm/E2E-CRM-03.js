// ═══ part 1
const me = 'Boon Hong Chai (Travis)';
// the cards of a board of Leads after a search: column, title, text
const cards = async (view, word) => { await ems.list('Leads', view); const p = ems.page; let i = p.locator('.inputCon input:visible').first(); if (!(await i.count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); i = p.locator('.inputCon input:visible').first(); } await i.fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(600);
  return p.evaluate(() => [...document.querySelectorAll('.boardDataRecordListWrap')].flatMap(w => { const t = ((w.querySelector('.boardTitleWrap') || {}).innerText || '').replace(/\s+/g, ' ').trim().replace(/ \d+$/, ''); return [...w.querySelectorAll('.boardDataRecordItemWrap')].map(e => ({ col: t, title: (e.querySelector('.titleText') || e).getAttribute('title') || '', text: e.innerText.replace(/\s+/g, ' ').trim() })); })); };
// the card stands in this column and shows these parts (waits: a board can be a moment late)
const inColumn = async (c, view, title, col, parts = [], secs = 40) => { let k = []; for (let t0 = Date.now(); ;) { k = (await cards(view, title)).filter(x => x.title === title); if (k.length === 1 && k[0].col === col && parts.every(x => k[0].text.includes(x))) break; if (Date.now() - t0 > secs * 1000) break; await sleep(2500); }
  c.ok(`${view}: one card in column ${col}`, k.length === 1 && k[0].col === col, k.map(x => x.col + ': ' + x.text).join(' ; ') || 'no card'); for (const x of parts) c.has(`${view}: card shows ${x}`, k.map(q => q.text).join(' '), x); };
// a list of related records that stands in its own tab of the record: its rows, and one opened by its title
const tabRows = async (tab, secs = 15) => { await ems.tab(tab); const read = () => ems.page.evaluate(() => { const b = [...document.querySelectorAll('.relateRecordBlock')].find(e => e.offsetWidth > 0); if (!b) return []; const t = e => (e.innerText || '').replace(/\s+/g, ' ').trim(), cols = {}; b.querySelectorAll('.columnHead').forEach(h => { const id = (h.className.match(/control-head-([0-9a-z]+)/) || [])[1]; if (id) cols[id] = (h.querySelector('.text') || h).getAttribute('title') || t(h); }); const out = {}; b.querySelectorAll('[class*="control-val-"]').forEach(x => { const id = (x.className.match(/control-val-([0-9a-z]+)/) || [])[1], r = (x.className.match(/\brow-(\d+)\b/) || [])[1]; if (!cols[id] || r === undefined || /row-id-(undefined|empty)/.test(x.className)) return; (out[r] = out[r] || {})[cols[id]] = t(x); }); return Object.values(out).filter(o => Object.values(o).some(Boolean)); }); for (let k = 0; ; k++) { const r = await read(); if (r.length || k > secs * 2) return r; await sleep(500); } };
// Open the window of a button and wait until its fields are drawn (OK pressed on a window without fields yet turns for ever).
const openForm = async name => { const q = await ems.press(name, { confirm: false }); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.locator('.customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(500, 6000); return { q, w }; };
// Press a button that has a window, fill it, confirm it and wait until it has saved and closed.
const pressForm = async (name, fill) => { const { q, w } = await openForm(name); const shown = fill ? await ems.fill(fill) : undefined; const seen = new Set(q.messages || []), up = () => w.isVisible().catch(() => false); let errors = []; const t1 = Date.now();
  await w.locator('button, .Button').filter({ hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/ }).filter({ hasText: /\S/ }).last().click();
  while (Date.now() - t1 < 40000) { for (const m of await ems.msgs().catch(() => [])) seen.add(m); if (!(await up())) break; errors = await ems.formErrors().catch(() => []); if (errors.length && Date.now() - t1 > 1500) break; await sleep(200); }
  const secs = Math.round((Date.now() - t1) / 100) / 10, win = await ems.errorWindow().catch(() => ''); if (win) errors.push(win); const open = await up(); if (open && !errors.length) errors.push(`the window did not close in ${secs} s`); await ems.idle(600, 5000);
  return { ok: !open && !errors.length, secs, errors, messages: [...seen], window: q.window, shown }; };
const cancelWindow = async () => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.locator('button, .Button').filter({ hasText: /^\s*Cancel\s*$/ }).last().click(); await sleep(900); };
const dmy = d => d.split('-').reverse().join('/');
// Schedule Activity on an opportunity: its new form, with the fields of Activities
const openActivity = async oppId => { await ems.open('Leads', oppId); await ems.press('Schedule Activity', { confirm: false }); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(600, 7000); ems.cur = L.wsMeta('Activities'); };
// how many rows with this summary a view of Activities shows
const inView = async (view, word) => { const p = ems.page; await ems.list('Activities', view); await sleep(600); if (!(await p.locator('.inputCon input:visible').count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); } await p.locator('.inputCon input:visible').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(400); const r = await ems.listRows(); return Array.isArray(r) ? r.filter(x => Object.values(x).includes(word)).length : 0; };
await T.step(1, async c => {
  const N = S.names = { offer: T.name('Send offer'), visit: T.name('Site visit'), sOffer: T.name('send the offer'), sVisit: T.name('visit the customer'), deal: T.name('follow-up deal'), company: T.name('Follow-up Trading'), call: T.name('call about the counter'), cat: T.name('bring the catalogue'), ring: T.name('ring back'), tidy: T.name('tidy the showroom') };
  const offer = { 'Name': N.offer, 'Default Summary': N.sOffer, 'Action': 'None', 'Model': 'Lead', 'Default User': me, 'Schedule': 2, 'Delay Unit': 'Days', 'Delay Type': 'After Previous Activity Deadline', 'Chaining Type': 'Suggest Next Activity' };
  const visit = { 'Name': N.visit, 'Default Summary': N.sVisit, 'Action': 'None', 'Model': 'Lead', 'Schedule': 3, 'Delay Unit': 'Days', 'Delay Type': 'After Previous Activity Deadline', 'Chaining Type': 'Trigger Next Activity', 'Next Activity': N.offer, 'Default Note': 'Take the sample chairs' };
  if (!S.offer) { const r = await ems.create('Activity Types', offer, 'Activity Types'); c.saved('Send offer', r); S.offer = r.rowId; }
  if (!S.visit) { const r = await ems.create('Activity Types', visit, 'Activity Types'); c.saved('Site visit', r); S.visit = r.rowId; }
  await c.rec('Activity Types', T.need('offer'), offer); await c.rec('Activity Types', T.need('visit'), { ...visit, 'Default Note': /Take the sample chairs/ });
}, { limit: 200 });
await T.step(2, async c => {
  await ems.open('Activity Types', T.need('offer'));
  for (const [f, v] of [['Schedule', -1], ['Default Duration', -1], ['Default Reminder', -5]]) { const back = await ems.fill({ [f]: v }); const r = await ems.save(); const st = await ems.state(f); c.refused(`${f} ${v}`, r); c.ok(`${f}: message at its field`, !!st.error || (r.errors || []).some(x => x.includes(f)), `${back[f]} ${st.error} ${(r.errors || []).join(' ')}`); await ems.discard(); }
  await c.rec('Activity Types', S.offer, { 'Schedule': 2, 'Default Duration': x => !(Number(x) < 0), 'Default Reminder': x => !(Number(x) < 0) });
});
await T.step(3, async c => {
  const N = S.names;
  if (!S.deal) { const r = await ems.create('Leads', { 'Opportunity': N.deal, 'Company Name': N.company, 'Expected Revenue': 2000 }, 'My Pipeline'); c.saved('opportunity', r); S.deal = r.rowId; }
  if (!S.visitAct) { await openActivity(T.need('deal')); await ems.fill({ 'Activity Types': N.visit }); await ems.idle(700, 6000); await sleep(1200);
    c.eq('the opportunity is filled in', await ems.value('Lead'), N.deal); c.eq('Summary filled in', await ems.value('Summary'), N.sVisit); c.eq('Due Date filled in', await ems.value('Due Date'), T.day(3)); c.eq('Notes filled in', await ems.value('Notes'), /Take the sample chairs/); c.eq('Assigned To filled in', await ems.value('Assigned To'), me);
    const r = await ems.submit(); c.saved('activity', r); S.visitAct = r.rowId; }
  await c.rec('Activities', T.need('visitAct'), { 'Summary': N.sVisit, 'Lead': N.deal, 'Activity Types': N.visit, 'Due Date': T.day(3), 'Status': 'Scheduled', 'Notes': /Take the sample chairs/, 'Assigned To': me });
}, { limit: 180 });
await T.step(4, async c => {
  const want = ['Activity State Planned', `Next Activity Deadline ${dmy(T.day(3))}`]; T.need('visitAct');
  await inColumn(c, 'Pipeline', S.names.deal, 'New', want, 90); await inColumn(c, 'My Pipeline', S.names.deal, 'New', [`Planned ${dmy(T.day(3))}`], 60);   // the cards of My Pipeline show the values without the names of the fields
}, { limit: 200 });
await T.step(5, async c => {
  const N = S.names, due = `${T.day(2)} 10:00`;
  if (!S.call) { await openActivity(T.need('deal')); await ems.fill({ 'Activity Types': 'Call' }); await ems.idle(700, 6000); await sleep(1000); await ems.fill({ 'Summary': N.call, 'Due Date': due }); const r = await ems.submit(); c.saved('call', r); S.call = r.rowId; await sleep(45000); }
  await ems.open('Activities', T.need('call')); await c.form({ 'Status': 'Scheduled', 'Due Date': new RegExp('^' + dmy(T.day(2)) + ' 10:00') }); await c.rec('Activities', S.call, { 'Status': 'Scheduled', 'Due Date': new RegExp('^' + due), 'Summary': N.call, 'Activity Types': 'Call', 'Lead': N.deal });
  for (const [v, n] of [['My Activities', 1], ['All', 1], ['Upcoming', 1], ['Today', 0], ['Overdue', 0]]) c.eq(`rows in ${v}`, await inView(v, N.call), n);
  await inColumn(c, 'Pipeline', N.deal, 'New', ['Activity State Planned', `Next Activity Deadline ${dmy(T.day(2))}`], 60);
}, { limit: 260 });
await T.step(6, async c => {
  const N = S.names, due = `${T.day(4)} 15:00`; await ems.open('Activities', T.need('call')); await openForm('Reschedule');
  c.eq('asks for the due date', await ems.visible('Due Date'), true); c.eq('asks for a start', await ems.visible('Meeting Start'), false); c.eq('asks for an end', await ems.visible('Meeting End'), false); await cancelWindow();
  const p = await pressForm('Reschedule', { 'Due Date': due }); c.saved('window', p); await c.until('Activities', S.call, { 'Due Date': new RegExp('^' + due), 'Status': 'Scheduled' }, 30);
  await inColumn(c, 'Pipeline', N.deal, 'New', ['Activity State Planned', `Next Activity Deadline ${dmy(T.day(3))}`], 90);
}, { limit: 200 });

// ═══ part 2
const me = 'Boon Hong Chai (Travis)';
// the cards of a board of Leads after a search: column, title, text
const cards = async (view, word) => { await ems.list('Leads', view); const p = ems.page; let i = p.locator('.inputCon input:visible').first(); if (!(await i.count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); i = p.locator('.inputCon input:visible').first(); } await i.fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(600);
  return p.evaluate(() => [...document.querySelectorAll('.boardDataRecordListWrap')].flatMap(w => { const t = ((w.querySelector('.boardTitleWrap') || {}).innerText || '').replace(/\s+/g, ' ').trim().replace(/ \d+$/, ''); return [...w.querySelectorAll('.boardDataRecordItemWrap')].map(e => ({ col: t, title: (e.querySelector('.titleText') || e).getAttribute('title') || '', text: e.innerText.replace(/\s+/g, ' ').trim() })); })); };
// the card stands in this column and shows these parts (waits: a board can be a moment late)
const inColumn = async (c, view, title, col, parts = [], secs = 40) => { let k = []; for (let t0 = Date.now(); ;) { k = (await cards(view, title)).filter(x => x.title === title); if (k.length === 1 && k[0].col === col && parts.every(x => k[0].text.includes(x))) break; if (Date.now() - t0 > secs * 1000) break; await sleep(2500); }
  c.ok(`${view}: one card in column ${col}`, k.length === 1 && k[0].col === col, k.map(x => x.col + ': ' + x.text).join(' ; ') || 'no card'); for (const x of parts) c.has(`${view}: card shows ${x}`, k.map(q => q.text).join(' '), x); };
// a list of related records that stands in its own tab of the record: its rows, and one opened by its title
const tabRows = async (tab, secs = 15) => { await ems.tab(tab); const read = () => ems.page.evaluate(() => { const b = [...document.querySelectorAll('.relateRecordBlock')].find(e => e.offsetWidth > 0); if (!b) return []; const t = e => (e.innerText || '').replace(/\s+/g, ' ').trim(), cols = {}; b.querySelectorAll('.columnHead').forEach(h => { const id = (h.className.match(/control-head-([0-9a-z]+)/) || [])[1]; if (id) cols[id] = (h.querySelector('.text') || h).getAttribute('title') || t(h); }); const out = {}; b.querySelectorAll('[class*="control-val-"]').forEach(x => { const id = (x.className.match(/control-val-([0-9a-z]+)/) || [])[1], r = (x.className.match(/\brow-(\d+)\b/) || [])[1]; if (!cols[id] || r === undefined || /row-id-(undefined|empty)/.test(x.className)) return; (out[r] = out[r] || {})[cols[id]] = t(x); }); return Object.values(out).filter(o => Object.values(o).some(Boolean)); }); for (let k = 0; ; k++) { const r = await read(); if (r.length || k > secs * 2) return r; await sleep(500); } };
// Open the window of a button and wait until its fields are drawn (OK pressed on a window without fields yet turns for ever).
const openForm = async name => { const q = await ems.press(name, { confirm: false }); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.locator('.customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(500, 6000); return { q, w }; };
// Press a button that has a window, fill it, confirm it and wait until it has saved and closed.
const pressForm = async (name, fill) => { const { q, w } = await openForm(name); const shown = fill ? await ems.fill(fill) : undefined; const seen = new Set(q.messages || []), up = () => w.isVisible().catch(() => false); let errors = []; const t1 = Date.now();
  await w.locator('button, .Button').filter({ hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/ }).filter({ hasText: /\S/ }).last().click();
  while (Date.now() - t1 < 40000) { for (const m of await ems.msgs().catch(() => [])) seen.add(m); if (!(await up())) break; errors = await ems.formErrors().catch(() => []); if (errors.length && Date.now() - t1 > 1500) break; await sleep(200); }
  const secs = Math.round((Date.now() - t1) / 100) / 10, win = await ems.errorWindow().catch(() => ''); if (win) errors.push(win); const open = await up(); if (open && !errors.length) errors.push(`the window did not close in ${secs} s`); await ems.idle(600, 5000);
  return { ok: !open && !errors.length, secs, errors, messages: [...seen], window: q.window, shown }; };
const cancelWindow = async () => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.locator('button, .Button').filter({ hasText: /^\s*Cancel\s*$/ }).last().click(); await sleep(900); };
const typed = async f => { const { loc } = await ems.item(f); return loc.locator('input:not([role=combobox]), textarea').first().inputValue().catch(() => ''); };
const dmy = d => d.split('-').reverse().join('/');
// Schedule Activity on an opportunity: its new form, with the fields of Activities
const openActivity = async oppId => { await ems.open('Leads', oppId); await ems.press('Schedule Activity', { confirm: false }); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(600, 7000); ems.cur = L.wsMeta('Activities'); };
// how many rows with this summary a view of Activities shows
const inView = async (view, word) => { const p = ems.page; await ems.list('Activities', view); await sleep(600); if (!(await p.locator('.inputCon input:visible').count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); } await p.locator('.inputCon input:visible').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(400); const r = await ems.listRows(); return Array.isArray(r) ? r.filter(x => Object.values(x).includes(word)).length : 0; };
const acts = () => api.related('Leads', S.deal, 'Activities', ['Summary', 'Status', 'Due Date', 'Activity Types']);
await T.step(7, async c => {
  const N = S.names; await ems.open('Activities', T.need('call')); const p = await pressForm('Mark Done', { 'Feedback': 'Wants oak, not pine' }); c.saved('window', p);
  await c.until('Activities', S.call, { 'Status': 'Done', 'Done Date': T.day(0), 'Feedback': 'Wants oak, not pine' }, 60);
  await ems.reload(); await c.form({ 'Status': 'Done', 'Feedback': 'Wants oak, not pine' }); const b = await ems.buttons(); c.eq('buttons left', b.map(x => x.name).join(', '), '');
  await ems.open('Leads', S.deal); const rows = await tabRows('Activities'); c.has('feedback in the list Activities of the opportunity', rows.filter(r => Object.values(r).includes(N.call)), 'Wants oak, not pine');
  c.eq('rows in Upcoming', await inView('Upcoming', N.call), 0); c.eq('rows in Done', await inView('Done', N.call), 1);
}, { limit: 200 });
await T.step(8, async c => {
  const N = S.names; await ems.open('Activities', T.need('visitAct')); const p = await pressForm('Mark Done'); c.saved('window', p);
  await c.until('Activities', S.visitAct, { 'Status': 'Done', 'Feedback': '', 'Done Date': T.day(0) }, 60);
  let next = []; for (let t = 0; t < 45 && !next.length; t++) { next = (await acts()).filter(a => a.Summary === N.sOffer); if (!next.length) await sleep(2000); } c.eq('next activities made', next.length, 1); S.next = next[0] && next[0]._rowid;
  await c.until('Activities', T.need('next'), { 'Activity Types': N.offer, 'Status': 'Scheduled', 'Lead': N.deal, 'Assigned To': me, 'Due Date': T.day(5) }, 30);
}, { limit: 200 });
await T.step(9, async c => {
  const N = S.names, due = `${T.day(0)} 23:55`;
  if (!S.cat) { await openActivity(T.need('deal')); await ems.fill({ 'Activity Types': 'To-Do' }); await ems.idle(700, 6000); await ems.fill({ 'Summary': N.cat, 'Due Date': due }); const r = await ems.submit(); c.saved('to-do', r); S.cat = r.rowId; }
  await inColumn(c, 'Pipeline', N.deal, 'New', ['Activity State Today', `Next Activity Deadline ${dmy(T.day(0))}`], 90); c.eq('rows in Today', await inView('Today', N.cat), 1);
  await ems.open('Activities', T.need('cat')); const p = await ems.press('Cancel'); c.ok('asks', /Cancel this activity\?/.test(p.window || ''), p.window); c.ok('no error', !(p.errors || []).length, [p.messages, p.errors]); await c.until('Activities', S.cat, { 'Status': 'Cancelled' }, 60);
  c.eq('rows in Today after Cancel', await inView('Today', N.cat), 0); await inColumn(c, 'Pipeline', N.deal, 'New', ['Activity State Planned', `Next Activity Deadline ${dmy(T.day(5))}`], 90);
}, { limit: 260 });
await T.step(10, async c => {
  const N = S.names, due = new Date(Math.ceil((Date.now() + 288e5) / 60e3) * 60e3 + 17 * 60e3), at = due.toISOString().slice(0, 16).replace('T', ' '), remind = new Date(+due - 15 * 60e3).toISOString().slice(0, 16).replace('T', ' '), since = new Date(Date.now() + 288e5 - 60e3).toISOString().slice(0, 16).replace('T', ' ');
  const runs = () => process.mainModule.require('child_process').execFileSync(L.ROOT + '/hist.py', ['--since', since, '--wf', '6ab10ee694093ab76bcccf21', '--status', 'all', '--grep', N.ring], { encoding: 'utf8', timeout: 100000 }).split('\n').filter(l => / › /.test(l));
  await ems.startNew('Activities', 'My Activities'); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({ timeout: 25000 }); await ems.fill({ 'Activity Types': 'To-Do' }); await ems.idle(500, 5000); await ems.fill({ 'About': 'Lead' }); await ems.fill({ 'Lead': N.deal, 'Summary': N.ring, 'Due Date': at }); const r = await ems.submit(); c.saved('to-do', r); S.ring = r.rowId;
  await c.rec('Activities', T.need('ring'), { 'Due Date': new RegExp('^' + at), 'Lead': N.deal, 'About': 'Lead' }); let l = []; for (const t0 = Date.now(); Date.now() - t0 < 480e3;) { l = runs(); if (l.length) break; await sleep(10000); }
  await sleep(45000); l = runs(); c.eq('reminders', l.length, 1); c.ok('successful', / done /.test(l[0] || ''), l[0] || 'none'); c.eq('at 15 minutes before', (l[0] || '').slice(0, 16), remind); c.saw(`due ${at}`);
}, { limit: 700 });
await T.step(11, async c => {
  const N = S.names, kinds = { 'Lead': 'Lead', 'Order': 'Order', 'Invoice': 'Invoice', 'Contact': 'Contact', 'Purchase Order': 'Purchase Order', 'Task': 'Task', 'Employee': 'Employee', 'Applicant': 'Applicant', 'Maintenance Request': 'Maintenance Request' };
  if (!S.tidy) { await ems.startNew('Activities', 'My Activities'); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({ timeout: 25000 }); await ems.fill({ 'Activity Types': 'To-Do' }); await ems.idle(500, 5000); await ems.fill({ 'Summary': N.tidy, 'Due Date': `${T.day(1)} 09:00` }); const r = await ems.submit(); c.saved('own to-do', r); S.tidy = r.rowId; }
  await c.rec('Activities', T.need('tidy'), { 'About': '', 'Lead': '', 'Order': '', 'Contact': '', 'Due Date': T.day(1), 'Status': 'Scheduled' });
  await ems.startNew('Activities', 'My Activities'); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({ timeout: 25000 });
  for (const k of Object.keys(kinds)) { await ems.fill({ 'About': k }); await ems.idle(400, 3000); const seen = []; for (const f of Object.keys(kinds)) if (await ems.visible(f)) seen.push(f); c.eq(`About ${k}: fields shown`, seen.join(', '), k); }
  await ems.cancelNew();
}, { limit: 260 });
await T.step(12, async c => {
  await ems.startNew('Activities', 'My Activities'); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({ timeout: 25000 }); await ems.fill({ 'Activity Types': 'To-Do' }); await ems.idle(500, 5000); await ems.fill({ 'Summary': '' }); const { loc } = await ems.item('Assigned To'); await loc.hover(); await loc.locator('.tagDel').first().click(); await sleep(500);
  c.eq('nobody assigned', await ems.value('Assigned To'), x => !/Travis/.test(x || '')); c.eq('summary empty', await typed('Summary'), ''); const r = await ems.submit(); const t = [...r.errors, ...r.messages, ...await ems.formErrors()].join(' · '); c.refused('empty summary and nobody assigned', r); c.has('message at Summary', t, 'Summary'); c.has('message at Assigned To', t, 'Assigned To'); await ems.cancelNew();
}, { limit: 120 });
await T.step(13, async c => {
  const N = S.names; for (const k of ['offer', 'visit']) { const r = await ems.edit('Activity Types', T.need(k), { 'Active': 'off' }); c.saved(`Active off on ${N[k]}`, r); }
  await ems.startNew('Activities', 'My Activities'); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({ timeout: 25000 }); const w = ems.pickWait; ems.pickWait = 6000;
  for (const k of ['offer', 'visit']) { const e = await ems.fill({ 'Activity Types': N[k] }).then(() => 'OFFERED', x => String(x.message)); c.ok(`${N[k]} not offered`, /does not offer/.test(e), e.slice(0, 160)); } ems.pickWait = w; await ems.cancelNew();
  for (const k of ['next', 'ring', 'tidy']) { await ems.open('Activities', T.need(k)); const p = await ems.press('Cancel'); c.ok(`${k} cancelled without error`, !(p.errors || []).length, p.errors); await c.until('Activities', S[k], { 'Status': 'Cancelled' }, 60); }
  await ems.open('Leads', T.need('deal')); const p = await pressForm('Lost'); c.saved('Lost', p); await c.until('Leads', S.deal, { 'Status': 'Lost', 'Lost Reason': '' }, 60);
  for (const v of ['Today', 'Upcoming']) { let n = 0; for (const k of ['sVisit', 'call', 'cat', 'ring', 'tidy', 'sOffer']) n += await inView(v, N[k]); c.eq(`left in ${v}`, n, 0); }
  for (const v of ['Pipeline', 'My Pipeline']) c.eq(`cards on ${v}`, (await cards(v, N.deal)).filter(x => x.title === N.deal).length, 0);
}, { limit: 330 });
