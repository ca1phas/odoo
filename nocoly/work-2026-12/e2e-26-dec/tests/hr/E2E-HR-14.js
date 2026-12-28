// ═══ part 1
const B4 = T.from('E2E-HR-04').names, B1 = T.from('E2E-HR-01').names;
S.names = S.names || {tag: T.name('reserve'), pool: T.name('Technicians 2027'), cindy: T.name('Cindy'), eddy: T.name('Eddy'), zahra: T.name('Zahra')}; const N = S.names;
const me = 'Boon Hong Chai (Travis)', num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
await T.step(1, async c => {
  if (!S.tag) { const r = await ems.create('Applicant Tags', {'Tag Name': N.tag}, 'All'); c.saved('tag', r); S.tag = r.rowId; }
  if (!S.pool) { const r = await ems.create('Talent Pools', {'Title': N.pool, 'Pool Manager': me}, 'Talent Pools'); c.saved('pool', r); S.pool = r.rowId; }
  await c.until('Talent Pools', T.need('pool'), {'# Talents': 0, 'Active': 'on'}, 60);
}, {limit: 240});

// ═══ part 2
const B4 = T.from('E2E-HR-04').names, B1 = T.from('E2E-HR-01').names, N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const jobId = async n => (await api.find('Job Positions', n, ['Job Position', 'Department'])).find(x => x['Job Position'] === n && x.Department === B4.pack)._rowid;
const phone = tag => { const d = T.code(tag, 7, '0123456789').slice(-7); return `012-${d.slice(0, 3)} ${d.slice(3)}`; };
const count = async () => num((await api.get('Talent Pools', T.need('pool'), ['# Talents']))['# Talents']);
const talentOf = async n => (await api.find('Applicants', n, ["Applicant's Name", 'Phone', 'Evaluation', 'Job Position', 'Stage', 'Talent Pools'])).filter(x => x["Applicant's Name"] === n);
const apply = async (key, name, ph, extra) => { if (!S[key]) { await ems.startNew('Applicants', 'Applications'); await ems.fill({"Applicant's Name": name, 'Phone': ph, 'Job Position': B4.oper, ...extra}); const r = await ems.submit(); if (!r.ok) throw new Error(JSON.stringify(r.errors)); S[key] = r.rowId; } };
await T.step(2, async c => {
  S.pc = S.pc || phone('p14a'); await apply('cin', N.cindy, S.pc, {'Evaluation': 3, 'Tags': [B1.tag]});
  await c.until('Applicants', T.need('cin'), {'Stage': 'New'}, 90);
  if (!(await api.get('Applicants', S.cin, ['Talent']))['Talent']) { await sleep(5000); await ems.open('Applicants', S.cin, 'All Applications'); c.saved('Add to Pool', await ems.press('Add to Pool', {fill: {'Pools to add': [N.pool], 'Tags to add': [N.tag]}})); }
  for (let i = 0; i < 40 && (await count()) !== 1; i++) await sleep(2000); c.eq('# Talents', await count(), 1);
  const all = (await talentOf(N.cindy)).filter(x => x._rowid !== S.cin); c.eq('one talent record', all.length, 1); S.tal = all[0]?._rowid;
  const t = await api.get('Applicants', T.need('tal'), ['Phone', 'Evaluation', 'Stage', 'Job Position']); c.eq('talent phone', t.Phone, S.pc); c.eq('talent stars', num(t.Evaluation), 3); c.eq('talent without stage and job', [t.Stage, t['Job Position']].join(''), '');
  const tags = (await api.related('Applicants', S.tal, 'Tags', ['Tag Name'])).map(x => x['Tag Name']); c.eq('talent tags', tags.sort().join(), [B1.tag, N.tag].sort().join());
  await c.rec('Applicants', S.cin, {'Stage': 'New', 'Application Status': 'Ongoing'}); const a = await api.related('Applicants', S.cin, 'Talent', []); c.eq('application names the talent', a[0]?._rowid, S.tal);
  await ems.open('Applicants', S.cin, 'All Applications'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('no Add to Pool again', b.includes('Refuse') && !b.includes('Add to Pool'), b.join());
}, {limit: 290});
await T.step(3, async c => {
  S.pe = S.pe || phone('p14b'); await apply('eddy', N.eddy, S.pe, {}); await c.until('Applicants', T.need('eddy'), {'Stage': 'New'}, 90); await sleep(5000);
  await ems.open('Applicants', S.eddy, 'All Applications'); const p = await ems.press('Add to Pool'); log(JSON.stringify([p.ok, p.errors, p.messages]).slice(0, 250));
  c.ok('asks for the pool', !p.ok && /Pools? to add|pool/i.test(JSON.stringify([p.errors, p.messages])), JSON.stringify([p.errors, p.messages]).slice(0, 200));
  await ems.cancelNew().catch(() => {}); await sleep(8000); c.eq('no talent made', (await talentOf(N.eddy)).length, 1); c.eq('# Talents', await count(), 1);
}, {limit: 280});
await T.step(4, async c => {
  S.pz = S.pz || phone('p14d');
  if (!S.zah) { await ems.open('Talent Pools', T.need('pool'), 'Talent Pools'); const p = await ems.press('New Talent', {fill: {"Applicant's Name": N.zahra, 'Phone': S.pz}}); c.saved('New Talent', p); for (let i = 0; i < 30 && !S.zah; i++) { S.zah = (await talentOf(N.zahra))[0]?._rowid; if (!S.zah) await sleep(2000); } }
  for (let i = 0; i < 40 && (await count()) !== 2; i++) await sleep(2000); c.eq('# Talents', await count(), 2);
  await c.rec('Applicants', T.need('zah'), {'Job Position': '', 'Stage': '', 'Email': ''});
  for (const [view, there] of [['Talents', true], ['Applications', false]]) { await ems.list('Applicants', view); const l = await ems.listRows(N.zahra); await sleep(2000); const has = (await ems.page.locator('.sheetViewTable, .boardDataRecordListWrap, .boardDataRecordItemWrap, .galleryViewItem').filter({hasText: N.zahra}).count()) > 0; c.eq((there ? 'in ' : 'not in ') + view, has, there); }
}, {limit: 290});

// ═══ part 3
const B4 = T.from('E2E-HR-04').names, N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const jobId = async n => (await api.find('Job Positions', n, ['Job Position', 'Department'])).find(x => x['Job Position'] === n && x.Department === B4.pack)._rowid;
const apps = async id => num((await api.get('Job Positions', id, ['Application Count']))['Application Count']);
const mine = async () => (await api.find('Applicants', N.zahra, ["Applicant's Name", 'Job Position', 'Stage', 'Department', 'Recruiter'])).filter(x => x["Applicant's Name"] === N.zahra && x._rowid !== S.zah);
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
await T.step(5, async c => {
  S.oper = await jobId(B4.oper); S.lead = await jobId(B4.lead);
  if (!S.applied) { S.n_oper = await apps(S.oper); S.n_lead = await apps(S.lead); await ems.open('Applicants', T.need('zah'), 'Talents'); await ems.press('Apply to Jobs', {confirm: false}); const pg = ems.page, top = () => pg.locator('.hap-modal:visible, .mdModal:visible').last();
    await pg.getByText(/^\s*Job Position\s*$/).last().click(); await top().locator('.cellControl, [class*=row-id-]').first().waitFor({timeout: 20000}); await sleep(1500); const d = top();
    for (const id of [S.oper, S.lead]) { const h = d.locator(`.control-rowHead.row-id-${id}`).first(), cell = d.locator(`.row-id-${id}.control-2`).first(); await cell.waitFor({timeout: 15000}); await h.hover(); await h.locator('label').first().click({force: true}); await sleep(700); }
    await d.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1500); c.saved('Apply to Jobs', await ems.submit()); S.applied = true; }
  let a = []; for (let i = 0; i < 45; i++) { a = await mine(); if (a.length === 2 && a.every(x => x.Stage === 'New' && x.Department === B4.pack && x.Recruiter)) break; await sleep(2000); }
  log(JSON.stringify(a.map(x => [x['Job Position'], x.Stage, x.Department, x.Recruiter]))); c.eq('two applications', a.length, 2); c.eq('jobs', a.map(x => x['Job Position']).sort().join(), [B4.oper, B4.lead].sort().join()); c.ok('New, Packing, Travis', a.every(x => x.Stage === 'New' && x.Department === B4.pack && /Boon Hong Chai/.test(x.Recruiter)));
  await c.lines('Applicants', S.zah, 'Applications', [{"Applicant's Name": N.zahra}, {"Applicant's Name": N.zahra}], {secs: 60});
  for (const k of ['oper', 'lead']) { for (let i = 0; i < 30 && (await apps(S[k])) !== S['n_' + k] + 1; i++) await sleep(2000); c.eq(k + ' Application Count', await apps(S[k]), S['n_' + k] + 1); }
}, {limit: 290});
await T.step(6, async c => {
  await sleep(5000); const r = await ems.edit('Applicants', T.need('zah'), {'Talent Pools': ''}, 'Talents'); log(JSON.stringify([r.ok, r.errors, r.messages]).slice(0, 300));
  c.refused('pool emptied', r, /Talent must belong to at least one Talent Pool/); c.ok('field stays', await ems.visible('Talent Pools'));
  if (!r.ok) { await ems.fill({'Talent Pools': [N.pool]}).catch(e => c.saw('putting the pool back: ' + e.message.slice(0, 150))); c.ok('pool can be put back', String(await ems.value('Talent Pools')).includes(N.pool), await ems.value('Talent Pools')); await ems.discard().catch(() => {}); }
  await sleep(3000); const p = await api.related('Applicants', S.zah, 'Talent Pools', []); c.eq('pool stored', p.length, 1);
  await ems.list('Applicants', 'Talents'); await ems.listRows(N.zahra); await sleep(2000); c.ok('still in Talents', (await ems.page.locator('.sheetViewTable, .boardDataRecordListWrap, .boardDataRecordItemWrap, .galleryViewItem').filter({hasText: N.zahra}).count()) > 0);
}, {limit: 280});
await T.step(7, async c => {
  if ((await api.get('Talent Pools', T.need('pool'), ['Active'])).Active === 'on') c.saved('untick Active', await ems.edit('Talent Pools', S.pool, {'Active': 'off'}, 'Talent Pools'));
  await c.until('Talent Pools', S.pool, {'Active': v => v !== 'on', '# Talents': 2}, 60);
  for (const [view, there] of [['Archived', true], ['Talent Pools', false]]) { await ems.list('Talent Pools', view); const l = await ems.listRows(N.pool); await sleep(2000); const rows = await ems.listRows(N.pool); const has = JSON.stringify(rows || []).includes(N.pool) || (await ems.page.locator('.sheetViewTable, .boardDataRecordItemWrap, .galleryViewItem').filter({hasText: N.pool}).count()) > 0; c.eq((there ? 'in ' : 'not in ') + view, has, there); }
  await ems.open('Applicants', T.need('eddy'), 'All Applications'); await ems.press('Add to Pool', {confirm: false}); const pg = ems.page;
  await pg.getByText(/^\s*(New )?Talent Pool\s*$/).filter({visible: true}).last().click(); await sleep(3000); const txt = (await pg.locator('body').innerText()).replace(/\s+/g, ' '); await ems.shot('14-pools'); const list = (txt.match(/Select Pools to add.{0,400}/) || [''])[0]; log(list.slice(0, 250)); c.ok('the list of pools is open', !!list, txt.slice(-200)); c.ok('pool not offered', !list.includes(N.pool), list.slice(0, 250));
  await ems.page.keyboard.press('Escape'); await sleep(500); await ems.cancelNew().catch(() => {});
}, {limit: 290});
