// ═══ part 1
const B4 = T.from('E2E-HR-04').names, B1 = T.from('E2E-HR-01').names;
S.names = S.names || {badrul: T.name('Badrul'), bh: T.name('Badrul Hisham'), dina: T.name('Dina'), why: T.name('chose somebody else')}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const jobId = async n => (await api.find('Job Positions', n, ['Job Position', 'Department'])).find(x => x['Job Position'] === n && x.Department === B4.pack)._rowid;
const open = async id => num((await api.get('Job Positions', id, ['Open Applications']))['Open Applications']);
await T.step(1, async c => {
  S.oper = await jobId(B4.oper); S.lead = await jobId(B4.lead);
  S.digits = S.digits || T.code('phone13', 7, '0123456789').slice(-7);
  for (const k of ['oper', 'lead']) if (S['before_' + k] === undefined) S['before_' + k] = await open(S[k]);
  const d = S.digits, p1 = `012-${d.slice(0, 3)} ${d.slice(3)}`, p2 = `+60 12-${d.slice(0, 3)} ${d.slice(3)}`;
  for (const [k, n, job, ph] of [['a', N.badrul, B4.oper, p1], ['b', N.bh, B4.lead, p2]]) if (!S[k]) { await ems.startNew('Applicants', 'Applications'); await ems.fill({"Applicant's Name": n, 'Phone': ph, 'Job Position': job}); const r = await ems.submit(); c.saved('application ' + k, r); S[k] = r.rowId; }
  for (const k of ['a', 'b']) await c.until('Applicants', T.need(k), {'Stage': 'New', 'Application Status': 'Ongoing'}, 90);
  await c.lines('Applicants', S.a, 'Other Applications', [{"Applicant's Name": N.bh}], {secs: 90}); await c.lines('Applicants', S.b, 'Other Applications', [{"Applicant's Name": N.badrul}], {secs: 90});
  for (const [k, j] of [['a', 'oper'], ['b', 'lead']]) c.eq('job of ' + k + ' is the one of Packing', (await api.related('Applicants', S[k], 'Job Position', []))[0]?._rowid, S[j]);
  await ems.open('Applicants', S.a, 'All Applications'); const txt = await ems.page.locator('body').innerText(); c.ok('screen says applied before', /applied (before|already)|Other Applications/i.test(txt) && txt.includes(N.bh), (txt.match(/.{0,60}applied.{0,80}/i) || [''])[0]); await ems.shot('13-before');
  for (const k of ['oper', 'lead']) { for (let i = 0; i < 30 && (await open(S[k])) < S['before_' + k] + 1; i++) await sleep(2000); S['open_' + k] = await open(S[k]); c.eq(k + ' counts it', S['open_' + k], S['before_' + k] + 1); c.saw(k + ' open applications ' + S['open_' + k]); }
}, {limit: 290});
await T.step(2, async c => {
  await ems.open('Applicants', T.need('a'), 'All Applications'); const p = await ems.press('Refuse'); log(JSON.stringify(p).slice(0, 300));
  c.ok('asks for the reason', /Refuse Reason/.test(JSON.stringify([p.errors, p.messages, p.msgs])) || p.ok === false, JSON.stringify(p).slice(0, 250));
  await ems.cancelNew().catch(() => {}); await sleep(5000); await c.rec('Applicants', S.a, {'Application Status': 'Ongoing', 'Refuse Reason': ''});
}, {limit: 200});
await T.step(3, async c => {
  if (!S.why) { const r = await ems.create('Refuse Reasons', {'Description': N.why}, 'All'); c.saved('reason', r); S.why = r.rowId; }
  if ((await api.get('Applicants', T.need('a'), ['Application Status']))['Application Status'] !== 'Refused') { await ems.open('Applicants', S.a, 'All Applications'); c.saved('Refuse', await ems.press('Refuse', {fill: {'Refuse Reason': N.why, 'Send Email': 'off', 'Refuse the Other Applications': 'on'}})); }
  for (const k of ['a', 'b']) await c.until('Applicants', T.need(k), {'Application Status': 'Refused', 'Refuse Reason': N.why, 'Refuse Date': v => String(v).startsWith(T.day(0)), 'Email': ''}, 90);
  for (const k of ['oper', 'lead']) { for (let i = 0; i < 30 && (await open(S[k])) !== S['open_' + k] - 1; i++) await sleep(2000); c.eq(k + ' open applications', await open(S[k]), S['open_' + k] - 1); }
  for (const [view, there] of [['Applications', false], ['Refused and Archived', true]]) { await ems.list('Applicants', view); await ems.listRows(N.badrul); await sleep(2000); const t = await ems.page.locator('body').innerText(); c.ok((there ? 'in ' : 'not in ') + view, t.includes(N.badrul) === there && t.includes(N.bh) === there, `${t.includes(N.badrul)} ${t.includes(N.bh)}`); }
}, {limit: 290});
await T.step(4, async c => {
  if ((await api.get('Applicants', T.need('a'), ['Application Status']))['Application Status'] === 'Refused') { await sleep(3000); await ems.open('Applicants', S.a, 'Refused and Archived'); const p = await ems.press('Restore'); c.saved('Restore', p); c.has('question', JSON.stringify(p), 'Restore this applicant?'); }
  await c.until('Applicants', S.a, {'Active': 'on', 'Application Status': 'Ongoing', 'Stage': 'New', 'Refuse Reason': '', 'Refuse Date': ''}, 90);
  await c.rec('Applicants', T.need('b'), {'Application Status': 'Refused'});
}, {limit: 240});
await T.step(5, async c => {
  await ems.open('Applicants', T.need('a'), 'All Applications'); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('buttons drawn', b.includes('Refuse'), b.join()); c.ok('no Create Employee', !b.includes('Create Employee'), b.join());
}, {limit: 200});

// ═══ part 2
const B4 = T.from('E2E-HR-04').names, B1 = T.from('E2E-HR-01').names, N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const target = async () => num((await api.get('Job Positions', T.need('oper'), ['Target'])).Target);
await T.step(6, async c => {
  if (S.target === undefined) S.target = await target(); c.saw('Target before: ' + S.target);
  if ((await api.get('Applicants', T.need('a'), ['Stage'])).Stage === 'New') { await sleep(3000); c.saved('to Contract Signed', await ems.edit('Applicants', S.a, {'Stage': 'Contract Signed'}, 'All Applications')); }
  if (!S.signed) { await c.until('Applicants', S.a, {'Stage': 'Contract Signed', 'Application Status': 'Hired', 'Hire Date': v => String(v).startsWith(T.day(0))}, 90); for (let i = 0; i < 30 && (await target()) !== S.target - 1; i++) await sleep(2000); c.eq('target lowered', await target(), S.target - 1); S.signed = true;
    await sleep(8000); c.saved('back', await ems.edit('Applicants', S.a, {'Stage': 'Second Interview'}, 'All Applications')); }
  await c.until('Applicants', S.a, {'Stage': 'Second Interview', 'Application Status': 'Ongoing', 'Hire Date': '', 'Days to Close': v => !v || num(v) === 0}, 90);
  const d = (await api.get('Applicants', S.a, ['Days to Close']))['Days to Close']; c.saw('Days to Close stored: "' + d + '"');
  let shown; for (let i = 0; i < 6; i++) { await ems.open('Applicants', S.a, 'All Applications'); shown = String(await ems.value('Days to Close')); if (!shown) break; c.saw('just after going back the form showed Days to Close ' + shown + '; read again'); await sleep(10000); } c.eq('Days to Close on screen', shown, '');
  for (let i = 0; i < 30 && (await target()) !== S.target; i++) await sleep(2000); c.eq('target as before', await target(), S.target);
}, {limit: 290});
await T.step(7, async c => {
  if (!S.dina) { const d = T.code('phone13d', 7, '0123456789').slice(-7); await ems.startNew('Applicants', 'Applications'); await ems.fill({"Applicant's Name": N.dina, 'Phone': `012-${d.slice(0, 3)} ${d.slice(3)}`}); const r = await ems.submit(); c.saved('walk-in', r); S.dina = r.rowId; }
  await c.until('Applicants', T.need('dina'), {'Stage': 'New', 'Application Status': 'Ongoing', 'Active': 'on'}, 90);
  await ems.list('Applicants', 'Applications'); await ems.listRows(N.dina); await sleep(2000);
  const cols = ems.page.locator('.boardDataRecordListWrap'); let col = ''; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); if (await w.getByText(N.dina).count()) col = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : '?'; }
  c.ok('on the board in New', /^New\b/.test(col), col);
  await sleep(5000); c.saved('first job', await ems.edit('Applicants', S.dina, {'Job Position': B4.oper}, 'All Applications'));
  await c.until('Applicants', S.dina, {'Department': B4.pack, 'Recruiter': /Boon Hong Chai/, 'Company': /NOCOLY SDN/}, 90);
  await sleep(8000); c.saved('second job', await ems.edit('Applicants', S.dina, {'Job Position': B1.job}, 'All Applications'));
  await c.until('Applicants', S.dina, {'Department': B1.dept}, 90);
}, {limit: 290});
