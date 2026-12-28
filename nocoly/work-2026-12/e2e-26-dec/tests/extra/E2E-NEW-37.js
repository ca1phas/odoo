// ═══ part 1
// a replay (LIVE = false) leaves Email of both applicants empty: nothing is mailed
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), ME = 'Boon Hong Chai (Travis)', STAGE = '6b2abd98e4b29d3f7db4e98d';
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

// ═══ part 2
const cp = process.getBuiltinModule('child_process'), STAGE = '6b2abd98e4b29d3f7db4e98d', PLAN = '6b2ac35dfde3866cd8701c52', N = S.names, ME = 'Boon Hong Chai (Travis)';
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const acts = () => api.find('Activities', '', ['Summary', 'Status', 'Meeting Start', 'Meeting End', 'Location', 'Assigned To '], {where: {'Applicant': T.need('aina')}, pageSize: 50});
await T.step(3, async c => {
  for (const stage of ['Qualification', 'New', 'First Interview']) {
    if (S.moved && S.moved.includes(stage)) continue; const t = nowS(); c.saved(`moved to ${stage}`, await ems.edit('Applicants', T.need('aina'), {'Stage': stage}, 'All Applications')); await c.until('Applicants', S.aina, {'Stage': stage}, 60);
    const l = await poll(async () => said(STAGE, t, N.aina), v => v && v.length && v.every(x => /\| done \|/.test(x)), 75); c.eq(`runs after ${stage}`, (l || []).length, 1); c.eq(`mails after ${stage}`, (l || []).filter(x => /Email to the applicant/.test(x)).length, 0); S.moved = [...(S.moved || []), stage]; await sleep(6000);
  }
  const all = await poll(async () => said(STAGE, S.since2, N.aina), v => v && v.length >= 4 && v.every(x => /\| done \|/.test(x)), 60); c.eq('runs since the application (one for each stage reached)', (all || []).length, 4); c.eq('mails since the application', (all || []).filter(x => /Email to the applicant/.test(x)).length, process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L) ? 1 : 0);
}, {limit: 420});
await T.step(4, async c => {
  const t = nowS(); await ems.open('Applicants', S.aina, 'All Applications'); const p = await ems.press('Meeting', {fill: {'Interviewers': ME, 'Interview Start': T.day(1) + ' 10:00', 'Interview End': T.day(1) + ' 09:00', 'Invite the Applicant': 'on'}});
  const l = await poll(async () => said(PLAN, t, N.aina), v => v && v.length && v.every(x => /\| done \|/.test(x)), 60); c.has('what Travis is told', [...(p.messages || []), ...(p.errors || []), ...(l || []).map(x => x.split('|')[3])].join(' '), `No interview with ${N.aina} was planned: it has to end after it starts.`);
  c.eq('mails', (l || []).filter(x => /Email to the applicant/.test(x)).length, 0); c.eq('activities', (await acts()).length, 0);
}, {limit: 150});

// ═══ part 3
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), STAGE = '6b2abd98e4b29d3f7db4e98d', PLAN = '6b2ac35dfde3866cd8701c52', N = S.names, ME = 'Boon Hong Chai (Travis)';
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const acts = () => api.find('Activities', '', ['Summary', 'Status', 'Meeting Start', 'Meeting End', 'Location', 'Assigned To '], {where: {'Applicant': T.need('aina')}, pageSize: 50}), at = t => new RegExp('^' + T.day(1) + ' ' + t);
await T.step(5, async c => {
  const to = own((await api.get('Applicants', T.need('aina'), ['Email'])).Email); c.eq('recipient (Email of the applicant)', to, LIVE ? 'own address' : 'empty'); if (to !== (LIVE ? 'own address' : 'empty')) throw new Error('The recipient is not the one allowed: nothing was sent');
  if (!S.sent5) {
    await ems.open('Applicants', S.aina, 'All Applications'); await ems.press('Meeting', {confirm: false, fill: {'Interviewers': ME, 'Interview Start': T.day(1) + ' 10:00', 'Interview End': T.day(1) + ' 11:00', 'Interview Place': N.place, 'Invite the Applicant': 'on'}});
    const text = String(await ems.value('Invitation') || ''); c.has('invitation in the window', text, 'We would like to meet you about your application'); c.eq('Invite the Applicant', await ems.value('Invite the Applicant'), /on|yes|true|1/i);
    S.sent5 = nowS(); c.saved('Meeting', await ems.submit());
  }
  const l = await poll(async () => said(PLAN, S.sent5, N.aina), v => v && v.length && v.every(x => /\| done \|/.test(x)), 90); c.eq('mails', (l || []).filter(x => /Email to the applicant/.test(x)).length, LIVE ? 1 : 0); if (!LIVE) c.has('what Travis is told', (l || []).join(' '), 'no email address');
  const a = await poll(acts, v => v && v.length, 60); c.eq('interviews planned', (a || []).length, 1); S.act = (a || [])[0]?._rowid; await c.until('Activities', T.need('act'), {'Summary': 'Interview: ' + N.aina, 'Status': 'Scheduled', 'Meeting Start': at('10:00'), 'Meeting End': at('11:00'), 'Location': N.place, 'Assigned To ': /Boon Hong Chai/}, 60); await c.until('Applicants', S.aina, {'Next Interview': at('10:00')}, 60);
  if (LIVE) mailed(5, S.sent5, 'interview', `Your interview: ${N.job}`, '', N.aina);
}, {limit: 200});
await T.step(6, async c => {
  if (!S.since6) S.since6 = nowS();
  if ((await api.get('Activities', T.need('act'), ['Status'])).Status !== 'Done') { await ems.open('Activities', S.act, 'All'); c.saved('Mark Done', await ems.press('Mark Done')); } await c.until('Activities', S.act, {'Status': 'Done'}, 60);
  if ((await api.get('Applicants', S.aina, ['Stage'])).Stage !== 'Contract Signed') c.saved('moved to Contract Signed', await ems.edit('Applicants', S.aina, {'Stage': 'Contract Signed'}, 'All Applications')); await c.until('Applicants', S.aina, {'Stage': 'Contract Signed', 'Application Status': 'Hired'}, 90);
  const emps = () => api.find('Employees', '', ['Employee Name'], {where: {'Employee Name': N.aina}, pageSize: 10}); if (!(await emps()).length) { await ems.open('Applicants', S.aina, 'All Applications'); c.saved('Create Employee', await ems.press('Create Employee')); }
  const e = await poll(emps, v => v && v.length, 90); c.eq('employees', (e || []).length, 1); S.emp = (e || [])[0]?._rowid; await c.until('Employees', T.need('emp'), {'Department': N.room, 'Job Position': N.job}, 60); c.eq('Private Email', own((await api.get('Employees', S.emp, ['Private Email']))['Private Email']), LIVE ? 'own address' : 'empty');
  const l = [...said(STAGE, S.since6, N.aina), ...said(PLAN, S.since6, N.aina)]; c.eq('mails since the interview', l.filter(x => /Email to the applicant/.test(x)).length, 0);
}, {limit: 420});

// ═══ part 4
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), STAGE = '6b2abd98e4b29d3f7db4e98d', PLAN = '6b2ac35dfde3866cd8701c52', REF = '6b2037eea7d279fdd1bfd68a', N = S.names, MAIL = /Email to the applicant/;
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x));
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
// fills the window Refuse, reads it back, then OK
const refuse = async (c, view) => {
  await ems.open('Applicants', S.badrul, view); await ems.press('Refuse', {confirm: false}); await ems.fill({'Refuse Reason': 'Job already fulfilled'}); await sleep(1500); await ems.fill({'Send Email': 'on', 'Refuse the Other Applications': 'off'}); await sleep(800);
  c.eq('Email Subject in the window', await ems.value('Email Subject'), 'Your Job Application: {job}'); c.has('Email Text in the window', String(await ems.value('Email Text') || ''), 'our hiring team reviewed your application and did not select it for further consideration'); c.eq('Refuse the Other Applications', await ems.value('Refuse the Other Applications'), /^(off|no|false|0)?$/i);
  const t = nowS(); c.saved('Refuse', await ems.submit()); return t;
};
await T.step(7, async c => {
  if (!S.badrul) { S.since7 = nowS(); const r = await ems.create('Applicants', {"Applicant's Name": N.badrul, 'Phone': '012-555 0808', 'Job Position': N.job}, 'Applications'); c.saved('applicant without an address', r); S.badrul = r.rowId; }
  const e = (await api.get('Applicants', S.badrul, ['Email'])).Email; if (!S.sent8 && e) throw new Error('he has an address already'); c.eq('Email', e || '', ''); const first = await poll(async () => said(STAGE, S.since7, N.badrul), done, 60); c.eq('mails of the stage New', (first || []).filter(x => MAIL.test(x)).length, 0);
  if (!S.refused7) { const t = await refuse(c, 'All Applications'); S.refused7 = t; } const l = await poll(async () => said(REF, S.refused7, N.badrul), done, 60);
  c.eq('what Travis is told', (l || []).map(x => x.split('|')[3].trim()).join(' / '), `${N.badrul} was refused. No email was sent: there is no email address.`); c.eq('mails of the refusal', (l || []).filter(x => MAIL.test(x)).length, 0); await c.until('Applicants', S.badrul, {'Application Status': 'Refused', 'Refuse Reason': 'Job already fulfilled'}, 60);
  if (!S.restored) { S.restored = nowS(); await ems.open('Applicants', S.badrul, 'Refused and Archived'); c.saved('Restore', await ems.press('Restore')); } await c.until('Applicants', S.badrul, {'Application Status': 'Ongoing', 'Refuse Reason': ''}, 60); c.saw('after Restore he stands in the stage ' + (await api.get('Applicants', S.badrul, ['Stage'])).Stage);
}, {limit: 200});

// ═══ part 5
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), STAGE = '6b2abd98e4b29d3f7db4e98d', PLAN = '6b2ac35dfde3866cd8701c52', REF = '6b2037eea7d279fdd1bfd68a', N = S.names, MAIL = /Email to the applicant/;
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x));
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
// fills the window Refuse, reads it back, then OK
const refuse = async (c, view) => {
  await ems.open('Applicants', S.badrul, view); await ems.press('Refuse', {confirm: false}); await ems.fill({'Refuse Reason': 'Job already fulfilled'}); await sleep(1500); await ems.fill({'Send Email': 'on', 'Refuse the Other Applications': 'off'}); await sleep(800);
  c.eq('Email Subject in the window', await ems.value('Email Subject'), 'Your Job Application: {job}'); c.has('Email Text in the window', String(await ems.value('Email Text') || ''), 'our hiring team reviewed your application and did not select it for further consideration'); c.eq('Refuse the Other Applications', await ems.value('Refuse the Other Applications'), /^(off|no|false|0)?$/i);
  const t = nowS(); c.saved('Refuse', await ems.submit()); return t;
};
await T.step(8, async c => {
  if (LIVE && !S.addressed) { const t = nowS(); c.saved('Email filled in', await ems.edit('Applicants', T.need('badrul'), {'Email': T.mail}, 'All Applications')); S.addressed = t; await sleep(50000); }
  if (LIVE) c.eq('mails after filling in the address', said(STAGE, S.addressed, N.badrul).filter(x => MAIL.test(x)).length, 0);
  const to = own((await api.get('Applicants', S.badrul, ['Email'])).Email); c.eq('recipient (Email of the applicant)', to, LIVE ? 'own address' : 'empty'); if (to !== (LIVE ? 'own address' : 'empty')) throw new Error('The recipient is not the one allowed: nothing was sent');
  if (!S.sent8) S.sent8 = await refuse(c, 'All Applications');
  const l = await poll(async () => said(REF, S.sent8, N.badrul), done, 90); c.eq('runs of Refuse', (l || []).length, 1); c.eq('mails of the refusal', (l || []).filter(x => MAIL.test(x)).length, LIVE ? 1 : 0); await c.until('Applicants', S.badrul, {'Application Status': 'Refused'}, 60);
  if (LIVE) mailed(8, S.sent8, 'refusal', `Your Job Application: ${N.job}`, '', N.badrul);
  c.saw('the flow expected a letter that says the job is filled; the reason Job already fulfilled has the general refusal, as in Odoo 19.0 (addons/hr_recruitment/data/hr_recruitment_data.xml, email_template_data_applicant_refuse)');
  await ems.list('Applicants', 'Applications'); await ems.listRows(N.badrul); await sleep(2500); c.eq('cards on the board', await ems.page.locator('.boardDataRecordItemWrap').filter({hasText: N.badrul}).count(), 0);
}, {limit: 420});
await T.step(9, async c => {
  const since = S.since2, runs = [], out = []; for (const [wf, kind] of [[STAGE, 'stage'], [PLAN, 'interview'], [REF, 'refusal']]) for (const n of [N.aina, N.badrul]) for (const l of said(wf, since, n)) { runs.push(l); if (MAIL.test(l)) out.push(`${l.slice(0, 19)} ${kind} ${n}`); }
  c.saw('mails: ' + out.join(' ; ')); c.eq('mails', out.length, LIVE ? 3 : 0); c.eq('failed or stopped runs', runs.filter(l => /\| (failed|stopped) \|/.test(l)).length, 0);
}, {limit: 90});
