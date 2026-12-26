// ═══ part 1
S.names = S.names || { kv: T.name('Klang Valley'), pg: T.name('Penang'), web: T.name('enquiry from the website'), walk: T.name('Walk-in Trading'), tel: T.name('enquiry by phone'), telco: T.name('Phone Trading'), mail: T.name('enquiry by mail'), mailco: T.name('Mail Trading') }; const N = S.names, p = ems.page, me = 'Boon Hong Chai (Travis)';
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const teams = async () => Object.fromEntries((await api.find('Sales Teams', '', ['Sales Team', 'Team Leader', 'Members', 'Active'], { pageSize: 200 })).map(x => [x._rowid, { n: x['Sales Team'], l: x['Team Leader'] || '', m: x['Members'] || '', a: x.Active }]));
const team = async k => { const v = await api.get('Sales Teams', T.need(k), ['Team Leader', 'Members', 'Already in Other Teams', 'Active']); return { l: v['Team Leader'] || '', m: v['Members'] || '', a: v.Active }; };
const clearPerson = async field => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded().catch(() => {}); await it.loc.getByText('Boon Hong').first().hover(); await sleep(500); await it.loc.locator('.tagDel').first().click({ force: true }); await sleep(900); };
const lead = async (c, k, more, nobody) => { if (!S[k]) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N[k], ...more }); if (nobody) { await clearPerson('Salesperson'); c.eq('Salesperson emptied on the form', await ems.value('Salesperson'), ''); } const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; } return S[k]; };
const L1 = k => api.get('Leads', T.need(k), ['Salesperson', 'Owner', 'Sales Team', 'Stage', 'Status']);
const listOf = async view => { await ems.list('Leads', view); await p.locator('button:visible, span:visible').filter({ hasText: /^\s*New Opportunity\s*$/ }).first().waitFor({ timeout: 60000 }); await sleep(2500); };
const find = async word => { let i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); if (!(await i.count())) { for (const h of await p.locator('.icon-search:visible').all()) { const b = await h.boundingBox(); if (b && b.y < 45 && b.x > 300 && b.x < 1500) { await h.click(); break; } } await sleep(900); i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); } await i.fill(word); await i.press('Enter'); await ems.idle(900, 9000); await sleep(2500); };
const cards = async (view, word) => { await listOf(view); await find(word); return p.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); };
const offered = async name => { await ems.startNew('Leads', 'My Pipeline'); await ems.tab('Extra Info'); const l = await Till.offers('Sales Team', name); await ems.cancelNew(); return l.some(x => x.includes(name)); };
await T.step(1, async c => {
  if (!S.before) S.before = await teams();
  const mine = Object.values(S.before).filter(t => (t.m + t.l).includes(me)).map(t => `${t.n} [leader ${t.l}; members ${t.m}]`); log('teams with me before', mine.join(' · ') || 'none');
  if (!S.kv) { await ems.startNew('Sales Teams', 'Sales Teams'); await ems.fill({ 'Sales Team': N.kv, 'Team Leader': me, 'Members': [me], 'Invoicing Target': 20000 }); await sleep(3000);
    const was = Object.values(S.before).filter(t => /1|on/.test(t.a) && t.m.includes(me)).map(t => t.n); const other = String(await ems.value('Already in Other Teams') || ''); if (was.length) c.eq('Already in Other Teams names them', other, was); else c.eq('Already in Other Teams is empty', other, ''); c.eq('Accept Emails From', await ems.value('Accept Emails From'), 'Everyone'); const r = await ems.submit(); c.saved('team', r); S.kv = r.rowId; }
  await c.rec('Sales Teams', S.kv, { 'Sales Team': N.kv, 'Team Leader': me, 'Members': me, 'Invoicing Target': 20000, 'Accept Emails From': 'Everyone', 'Active': /1|on/ });
  await ems.list('Sales Teams', 'Sales Teams'); await ems.listRows(N.kv); const row = JSON.stringify((await ems.listRows()).filter(r => Object.values(r).includes(N.kv))[0] || null); c.ok('listed with leader, member and target', /Boon Hong/.test(row) && /20,000\.00/.test(row), row);
  await sleep(8000); const now = await teams(); c.eq('teams with me as member', Object.values(now).filter(t => /1|on/.test(t.a) && t.m.includes(me)).map(t => t.n).join(' | '), N.kv);
}, { limit: 200 });
await T.step(2, async c => {
  if (!S.pg) { S.since = new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' '); await ems.startNew('Sales Teams', 'Sales Teams'); await ems.fill({ 'Sales Team': N.pg, 'Members': [me] }); await sleep(3000); c.eq('Team Leader left empty', String(await ems.value('Team Leader') || ''), ''); c.eq('Already in Other Teams names Klang Valley', await ems.value('Already in Other Teams'), new RegExp(N.kv)); const r = await ems.submit(); c.saved('team', r); S.pg = r.rowId; }
  await c.until('Sales Teams', T.need('kv'), { 'Members': '', 'Team Leader': me }, 60); c.eq('Penang members', (await team('pg')).m, me);
  let said = ''; for (let i = 0; i < 12 && !said.includes(N.kv); i++) { await sleep(5000); said = ['6b2e1bc8fde3866cd8cb4ae4', '6b2e8144ffa867db918eb2f7'].map(w => process.mainModule.require('child_process').execFileSync('python3', [L.ROOT + '/said.py', '--wf', w, '--since', S.since], { cwd: L.ROOT }).toString()).join('\n'); }
  const lines = said.split('\n').filter(x => x.includes(N.kv) && !/\|\s*-\s*$/.test(x)); log('notices', lines.join(' // ').slice(0, 500) || said.slice(0, 500)); c.eq('notices naming the team', lines.length, 1); c.ok('the notice names the person', lines.some(x => x.includes('Boon Hong')), lines.join(' // ').slice(0, 300));
}, { limit: 220 });
await T.step(3, async c => {
  await ems.open('Sales Teams', T.need('kv')); await ems.fill({ 'Invoicing Target': -500 }); const r = await ems.save(); const st = await ems.state('Invoicing Target'); c.refused('target -500', r); c.ok('message at the field', !!st.error || (r.errors || []).some(x => /Invoicing Target/.test(x)), `${st.error} ${(r.errors || []).join(' ')}`); await ems.discard(); await c.rec('Sales Teams', S.kv, { 'Invoicing Target': 20000 });
}, { limit: 120 });
await T.step(4, async c => {
  if ((await team('kv')).m !== me) { c.saved('member', await ems.edit('Sales Teams', S.kv, { 'Members': [me] })); }
  await c.until('Sales Teams', T.need('pg'), { 'Members': '' }, 60); await c.rec('Sales Teams', S.kv, { 'Members': me });
}, { limit: 150 });
await T.step(5, async c => {
  await lead(c, 'web', { 'Company Name': N.walk, 'Expected Revenue': 1800 }, true); await sleep(15000);
  const v = await L1('web'); c.eq('Salesperson', v['Salesperson'] || '', ''); c.ok('Sales Team empty, or the form default of the person signed in', !v['Sales Team'] || v['Sales Team'] === N.kv, v['Sales Team']); if (v['Sales Team']) c.saw('the flow expected no Sales Team, but the new form fills the team of the person signed in before the salesperson is emptied, and Odoo keeps a team when the user is cleared (crm_lead.py _compute_team_id)'); c.eq('Stage', v['Stage'], 'New');
  c.ok('on Pipeline', (await cards('Pipeline', N.web)).includes(N.web), ''); c.ok('not on My Pipeline', !(await cards('My Pipeline', N.web)).includes(N.web), '');
}, { limit: 200 });
await T.step(6, async c => {
  await listOf('All Opportunities'); await p.mouse.click(1187, 22); await sleep(1800); await p.getByText('Salesperson', { exact: true }).locator('visible=true').last().click(); await sleep(1200);
  await p.getByText('is', { exact: true }).locator('visible=true').last().click(); await sleep(900); await p.getByText(/^\s*(is )?empty\s*$/i).locator('visible=true').last().click(); await sleep(4000); await ems.shot('CRM-08-6-filter');
  const rows = (await ems.listRows()).filter(r => r.Opportunity); c.ok('the list shows the enquiry', rows.some(r => r.Opportunity === N.web), rows.map(r => r.Opportunity).slice(0, 8).join(' | ')); c.eq('deals in it with a salesperson', rows.filter(r => r.Salesperson).map(r => r.Opportunity).slice(0, 5).join(' | '), '');
  await p.getByText('Clear', { exact: true }).locator('visible=true').last().click().catch(() => {}); await sleep(1000); await p.keyboard.press('Escape');
}, { limit: 150 });
// ═══ part 2
S.names = S.names || { kv: T.name('Klang Valley'), pg: T.name('Penang'), web: T.name('enquiry from the website'), walk: T.name('Walk-in Trading'), tel: T.name('enquiry by phone'), telco: T.name('Phone Trading'), mail: T.name('enquiry by mail'), mailco: T.name('Mail Trading') }; const N = S.names, p = ems.page, me = 'Boon Hong Chai (Travis)';
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const teams = async () => Object.fromEntries((await api.find('Sales Teams', '', ['Sales Team', 'Team Leader', 'Members', 'Active'], { pageSize: 200 })).map(x => [x._rowid, { n: x['Sales Team'], l: x['Team Leader'] || '', m: x['Members'] || '', a: x.Active }]));
const team = async k => { const v = await api.get('Sales Teams', T.need(k), ['Team Leader', 'Members', 'Already in Other Teams', 'Active']); return { l: v['Team Leader'] || '', m: v['Members'] || '', a: v.Active }; };
const clearPerson = async field => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded().catch(() => {}); await it.loc.getByText('Boon Hong').first().hover(); await sleep(500); await it.loc.locator('.tagDel').first().click({ force: true }); await sleep(900); };
const lead = async (c, k, more, nobody) => { if (!S[k]) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N[k], ...more }); if (nobody) { await clearPerson('Salesperson'); c.eq('Salesperson emptied on the form', await ems.value('Salesperson'), ''); } const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; } return S[k]; };
const L1 = k => api.get('Leads', T.need(k), ['Salesperson', 'Owner', 'Sales Team', 'Stage', 'Status']);
const listOf = async view => { await ems.list('Leads', view); await p.locator('button:visible, span:visible').filter({ hasText: /^\s*New Opportunity\s*$/ }).first().waitFor({ timeout: 60000 }); await sleep(2500); };
const find = async word => { let i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); if (!(await i.count())) { for (const h of await p.locator('.icon-search:visible').all()) { const b = await h.boundingBox(); if (b && b.y < 45 && b.x > 300 && b.x < 1500) { await h.click(); break; } } await sleep(900); i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); } await i.fill(word); await i.press('Enter'); await ems.idle(900, 9000); await sleep(2500); };
const cards = async (view, word) => { await listOf(view); await find(word); return p.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); };
const offered = async name => { await ems.startNew('Leads', 'My Pipeline'); await ems.tab('Extra Info'); const l = await Till.offers('Sales Team', name); await ems.cancelNew(); return l.some(x => x.includes(name)); };
const orders = async () => api.related('Leads', T.need('web'), 'Orders', ['Number']);
await T.step(7, async c => {
  if (!(await orders()).length) { await ems.open('Leads', T.need('web')); await ems.press('New Quotation…', { confirm: false }); await sleep(2500); c.eq('Contact left empty', String(await ems.value('Contact') || ''), ''); c.saved('New Quotation…', await ems.submit()); }
  let o = []; for (let i = 0; i < 30 && !o.length; i++) { await sleep(2000); o = await orders(); } c.eq('quotations', o.length, 1);
  const co = (await api.find('Contacts', N.walk, ['Name'])).filter(r => r.Name === N.walk); c.eq('company contact', co.length, 1);
  await c.until('Orders', o[0] && o[0]._rowid, { 'Salesperson': /Boon Hong/, 'Status': 'Quotation' }, 60); c.eq('deal still without salesperson', (await L1('web'))['Salesperson'] || '', '');
}, { limit: 200 });
await T.step(8, async c => {
  if (!(await L1('web'))['Salesperson']) { await sleep(5000); c.saved('salesperson', await ems.edit('Leads', S.web, { 'Salesperson': me }, 'All Opportunities')); }
  await c.until('Leads', S.web, { 'Salesperson': /Boon Hong/, 'Owner': /Boon Hong/, 'Sales Team': N.kv }, 60); c.ok('on My Pipeline', (await cards('My Pipeline', N.web)).includes(N.web), '');
}, { limit: 180 });
await T.step(9, async c => {
  await ems.open('Leads', T.need('web'), 'All Opportunities'); await ems.tab('Extra Info'); await ems.fill({ 'Sales Team': N.pg }); c.saved('team by hand', await ems.save()); await sleep(65000);
  await c.rec('Leads', S.web, { 'Sales Team': N.pg }); await ems.open('Leads', S.web); await ems.tab('Extra Info'); await sleep(800); await c.form({ 'Sales Team': N.pg });
}, { limit: 180 });
await T.step(10, async c => {
  if ((await team('kv')).m) { await ems.open('Sales Teams', T.need('kv')); await clearPerson('Members'); c.saved('member removed', await ems.save()); } await c.until('Sales Teams', S.kv, { 'Members': '', 'Team Leader': me }, 40);
  await sleep(5000); await lead(c, 'tel', { 'Company Name': N.telco, 'Expected Revenue': 500 }); const older = Object.values(S.before).filter(t => /1|on/.test(t.a) && t.l.includes(me)).map(t => t.n); log('older teams I lead', older.join() || 'none');
  await c.until('Leads', S.tel, { 'Sales Team': older.length ? older[0] : N.kv }, 60);
}, { limit: 180 });
await T.step(11, async c => {
  if ((await team('kv')).l) { await ems.open('Sales Teams', T.need('kv')); await clearPerson('Team Leader'); c.saved('leader removed', await ems.save()); } await c.until('Sales Teams', S.kv, { 'Members': '', 'Team Leader': '' }, 40);
  const now = await teams(); c.eq('teams with me in them', Object.values(now).filter(t => /1|on/.test(t.a) && (t.m + t.l).includes(me)).map(t => t.n).join(' | '), '');
  await sleep(5000); await lead(c, 'mail', { 'Company Name': N.mailco, 'Expected Revenue': 600 }); await c.until('Leads', S.mail, { 'Sales Team': 'Sales' }, 60);
}, { limit: 200 });
await T.step(12, async c => {
  const on = async () => /1|on/.test((await team('pg')).a);
  if (await on()) { await ems.open('Sales Teams', T.need('pg')); const r = await press(c, 'Archive'); c.ok('asked first', !!r.window, r.window || 'no window'); } await c.until('Sales Teams', S.pg, { 'Active': /^(0|off)?$/i }, 60);
  for (const [view, n] of [['Sales Teams', 0], ['Archived', 1]]) { await ems.list('Sales Teams', view); await ems.listRows(N.pg); c.eq(`rows in ${view}`, (await ems.listRows()).filter(r => Object.values(r).includes(N.pg)).length, n); }
  await ems.open('Sales Teams', S.pg, 'Archived'); c.eq('buttons of the archived team', (await ems.buttons()).map(b => b.name).join(', '), 'Unarchive');
  c.eq('archived team offered on a new deal', await offered(N.pg), false); await c.rec('Leads', T.need('web'), { 'Sales Team': N.pg });
  await ems.open('Sales Teams', S.pg, 'Archived'); await press(c, 'Unarchive'); await c.until('Sales Teams', S.pg, { 'Active': /1|on/ }, 60);
  await ems.list('Sales Teams', 'Sales Teams'); await ems.listRows(N.pg); c.eq('listed again', (await ems.listRows()).filter(r => Object.values(r).includes(N.pg)).length, 1); c.eq('offered again', await offered(N.pg), true);
}, { limit: 230 });
// ═══ part 3
S.names = S.names || { kv: T.name('Klang Valley'), pg: T.name('Penang'), web: T.name('enquiry from the website'), walk: T.name('Walk-in Trading'), tel: T.name('enquiry by phone'), telco: T.name('Phone Trading'), mail: T.name('enquiry by mail'), mailco: T.name('Mail Trading') }; const N = S.names, p = ems.page, me = 'Boon Hong Chai (Travis)';
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const teams = async () => Object.fromEntries((await api.find('Sales Teams', '', ['Sales Team', 'Team Leader', 'Members', 'Active'], { pageSize: 200 })).map(x => [x._rowid, { n: x['Sales Team'], l: x['Team Leader'] || '', m: x['Members'] || '', a: x.Active }]));
const team = async k => { const v = await api.get('Sales Teams', T.need(k), ['Team Leader', 'Members', 'Already in Other Teams', 'Active']); return { l: v['Team Leader'] || '', m: v['Members'] || '', a: v.Active }; };
const clearPerson = async field => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded().catch(() => {}); await it.loc.getByText('Boon Hong').first().hover(); await sleep(500); await it.loc.locator('.tagDel').first().click({ force: true }); await sleep(900); };
const lead = async (c, k, more, nobody) => { if (!S[k]) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N[k], ...more }); if (nobody) { await clearPerson('Salesperson'); c.eq('Salesperson emptied on the form', await ems.value('Salesperson'), ''); } const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; } return S[k]; };
const L1 = k => api.get('Leads', T.need(k), ['Salesperson', 'Owner', 'Sales Team', 'Stage', 'Status']);
const listOf = async view => { await ems.list('Leads', view); await p.locator('button:visible, span:visible').filter({ hasText: /^\s*New Opportunity\s*$/ }).first().waitFor({ timeout: 60000 }); await sleep(2500); };
const find = async word => { let i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); if (!(await i.count())) { for (const h of await p.locator('.icon-search:visible').all()) { const b = await h.boundingBox(); if (b && b.y < 45 && b.x > 300 && b.x < 1500) { await h.click(); break; } } await sleep(900); i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); } await i.fill(word); await i.press('Enter'); await ems.idle(900, 9000); await sleep(2500); };
const cards = async (view, word) => { await listOf(view); await find(word); return p.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); };
const offered = async name => { await ems.startNew('Leads', 'My Pipeline'); await ems.tab('Extra Info'); const l = await Till.offers('Sales Team', name); await ems.cancelNew(); return l.some(x => x.includes(name)); };
await T.step(13, async c => {
  for (const k of ['pg', 'kv']) if (S[k] && /1|on/.test((await team(k)).a)) { await ems.open('Sales Teams', S[k]); await press(c, 'Archive'); await c.until('Sales Teams', S[k], { 'Active': /^(0|off)?$/i }, 60); }
  // put back what stood before step 1 (only teams that had me)
  if (S.before) for (const [id, t] of Object.entries(S.before)) { if (!/1|on/.test(t.a)) continue; const now = await api.get('Sales Teams', id, ['Team Leader', 'Members']); const put = {};
    if (t.m.includes(me) && !(now['Members'] || '').includes(me)) put['Members'] = t.m.split(', '); if (t.l === me && !now['Team Leader']) put['Team Leader'] = me;
    if (Object.keys(put).length) { log('putting back', t.n, Object.keys(put).join()); c.saved('put back ' + t.n, await ems.edit('Sales Teams', id, put)); await sleep(5000); } }
  const now = await teams(); const diff = Object.entries(S.before || {}).filter(([id, t]) => /1|on/.test(t.a)).filter(([id, t]) => { const n = now[id] || {}; const s = x => String(x || '').split(', ').sort().join(); return s(n.m) !== s(t.m) || s(n.l) !== s(t.l); }).map(([id, t]) => `${t.n}: ${t.l}/${t.m} → ${(now[id] || {}).l}/${(now[id] || {}).m}`);
  c.eq('teams that differ from before', diff.join(' · '), '');
  for (const k of ['web', 'tel', 'mail']) if (S[k]) { if ((await L1(k)).Status !== 'Lost') { await ems.open('Leads', S[k]); await press(c, 'Lost'); } await c.until('Leads', S[k], { 'Status': 'Lost' }, 60); }
  for (const view of ['Pipeline', 'My Pipeline']) { const left = []; for (const k of ['web', 'tel', 'mail']) if ((await cards(view, N[k])).includes(N[k])) left.push(N[k]); c.eq(`deals left on ${view}`, left.join(' | '), ''); }
}, { limit: 290 });
