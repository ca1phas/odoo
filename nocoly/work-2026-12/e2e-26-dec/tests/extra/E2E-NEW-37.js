// ═══ part 1
// a replay (LIVE = false) leaves Email of both applicants empty: nothing is mailed
const LIVE = !T.round && T.run === 1, own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), ME = 'Boon Hong Chai (Travis)', STAGE = '6b2abd98e4b29d3f7db4e98d';
S.names = S.names || {room: T.name('Mail Room'), job: T.name('Mail Clerk'), aina: T.name('Aina'), badrul: T.name('Badrul'), place: T.name('meeting room')}; const N = S.names;
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l));
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
await T.step(1, async c => {
  if (!S.room) { const r = await ems.create('Departments', {'Department Name': N.room}, 'Departments'); c.saved('department', r); S.room = r.rowId; }
  if (!S.job) { const r = await ems.create('Job Positions', {'Job Position': N.job, 'Department': N.room, 'Target': 1, 'Scheduled Pay': 'Month', 'Interviewers': ME, 'Recruiter': ME}, 'Job Positions'); c.saved('job', r); S.job = r.rowId; }
  await c.until('Job Positions', S.job, {'Recruiter': /Boon Hong Chai/, 'Interviewers': /Boon Hong Chai/, 'Department': N.room, 'Target': 1, 'Scheduled Pay': 'Month', 'Application Count': 0}, 60);
}, {limit: 150});
await T.step(2, async c => {
  if (!S.aina) {
    await ems.startNew('Applicants', 'Applications'); await ems.fill({"Applicant's Name": N.aina, ...(LIVE ? {'Email': T.mail} : {}), 'Phone': '012-555 0909', 'Job Position': N.job, 'Source': 'LinkedIn'});
    const to = own(await ems.value('Email')); c.eq('address on the form', to, LIVE ? 'own address' : 'empty'); if (to !== (LIVE ? 'own address' : 'empty')) { await ems.cancelNew(); throw new Error('The recipient is not the one allowed: not saved'); }
    S.since2 = nowS(); const r = await ems.submit(); c.saved('applicant', r); S.aina = r.rowId;
  }
  await c.until('Applicants', S.aina, {'Stage': 'New', 'Application Status': 'Ongoing', 'Kanban State': 'In Progress', 'Recruiter': /Boon Hong Chai/, 'Department': N.room}, 90); c.eq('address stored', own((await api.get('Applicants', S.aina, ['Email'])).Email), LIVE ? 'own address' : 'empty');
  const l = await poll(async () => said(STAGE, S.since2, N.aina), v => v && v.length && v.every(x => /\| done \|/.test(x)), 90); await sleep(20000); const all = said(STAGE, S.since2, N.aina);
  c.eq('mails of the stage New', all.filter(x => /Email to the applicant/.test(x)).length, LIVE ? 1 : 0); c.saw('runs: ' + all.map(x => x.slice(0, 26)).join(' ; ')); if (LIVE) mailed(2, (all.find(x => /Email to the applicant/.test(x)) || S.since2).slice(0, 19), 'application received', `Your Job Application: ${N.job}`, '', N.aina);
}, {limit: 200});
