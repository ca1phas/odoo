// ═══ part 1
// A meeting reminds in time. Everything is reckoned from the clock of the moment, so the flow also works over midnight. About 35 minutes, most of it waiting.
const me = 'Boon Hong Chai (Travis)', A = 'Activities', MOVED = '6b2fb511becccd95cf01d1e8', MIN = 60000;
const clock = ms => new Date(ms + 288e5).toISOString().slice(0, 16).replace('T', ' '), at = ms => new RegExp('^' + clock(ms));      // the time in the app
S.names = S.names || {deal: T.name('showroom'), one: T.name('meeting one'), two: T.name('meeting two'), three: T.name('meeting three')}; const N = S.names;
// Schedule Activity on the opportunity, type Meeting, filled and saved
const plan = async (c, key, more = {}) => { if (S[key]) return;
  await ems.open('Leads', T.need('deal')); await ems.press('Schedule Activity', {confirm: false}); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(600, 7000); ems.cur = L.wsMeta(A);
  await ems.fill({'Activity Types': 'Meeting'}); await ems.idle(700, 6000); await sleep(1000);
  await ems.fill({'Summary': N[key], 'All Day': 'off', 'Meeting Start': clock(S.start), 'Meeting End': clock(S.start + 30 * MIN), 'Location': 'Showroom Shah Alam', 'Reminder': 15, ...more});
  const who = await ems.value('Assigned To'); if (!String(who).includes('Boon Hong')) await ems.fill({'Assigned To': me});
  const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
// the block of a meeting in the Meetings Calendar (weeks): day and time it begins, read from its place between the hours
const calendar = async (word, day) => { const p = ems.page; await ems.list(A, 'Meetings Calendar'); await p.locator('.fc-timeGridWeek-button').first().waitFor({timeout: 25000}); await p.locator('.fc-timeGridWeek-button').first().click(); await ems.idle(600, 6000);
  await p.locator('.fc-today-button').first().click().catch(() => {}); await ems.idle(500, 5000); if (!(await p.locator('.inputCon input:visible').count())) { await p.locator('.inputCon:visible').first().click(); await sleep(400); } await p.locator('.inputCon input:visible').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000);
  for (let k = 0; k < 3 && !(await p.locator(`.fc-timegrid-col[data-date="${day}"]`).count()); k++) { await p.locator('.fc-next-button').first().click(); await ems.idle(700, 6000); } await sleep(700);
  return p.evaluate(w => { const lanes = [...document.querySelectorAll('.fc-timegrid-slot-lane[data-time]')], top = lanes[0].getBoundingClientRect().top, h = lanes[0].getBoundingClientRect().height; return [...document.querySelectorAll('.fc-timegrid-col .fc-event')].filter(e => e.innerText.replace(/\s+/g, ' ').includes(w)).map(e => ({day: e.closest('[data-date]').getAttribute('data-date'), minute: Math.round((e.getBoundingClientRect().top - top) / h * 30)})); }, word); };

await T.step(1, async c => {
  if (!S.deal) { const r = await ems.create('Leads', {'Opportunity': N.deal, 'Expected Revenue': 5000}, 'My Pipeline'); c.saved('opportunity', r); S.deal = r.rowId; }
  await c.until('Leads', T.need('deal'), {'Opportunity': N.deal, 'Expected Revenue': 5000, 'Stage': /New/}, 40);
});
await T.step(2, async c => {
  if (!S.start) { S.since = clock(Date.now() - MIN) + ':00'; S.start = Math.floor(Date.now() / MIN) * MIN + 25 * MIN; }
  await plan(c, 'one', {'Videocall URL': 'https://meet.example.com/showroom'});
  await c.until(A, T.need('one'), {'Status': 'Scheduled', 'Meeting Start': at(S.start), 'Meeting End': at(S.start + 30 * MIN), 'Due Date': at(S.start), 'Location': 'Showroom Shah Alam', 'Reminder': 15, 'Assigned To': me, 'Lead': N.deal}, 40);
  const day = clock(S.start).slice(0, 10), min = Number(clock(S.start).slice(11, 13)) * 60 + Number(clock(S.start).slice(14)), b = (await calendar(N.one, day)).filter(x => x.day === day); c.ok('stands in the Meetings Calendar at its time', b.some(x => Math.abs(x.minute - min) <= 5), JSON.stringify(b) + ` start ${clock(S.start)}`);
}, {limit: 240});
await T.step(3, async c => {
  await plan(c, 'two'); await c.until(A, T.need('two'), {'Due Date': at(S.start)}, 40);
  if (!S.start2) { await ems.open(A, S.two); const p = await ems.press('Reschedule', {fill: {'Meeting Start': clock(S.start + 20 * MIN), 'Meeting End': clock(S.start + 50 * MIN)}}); c.saved('Reschedule', p); S.start2 = S.start + 20 * MIN; }
  await c.until(A, S.two, {'Meeting Start': at(S.start2), 'Meeting End': at(S.start2 + 30 * MIN), 'Due Date': at(S.start2), 'Status': 'Scheduled'}, 60);
  await plan(c, 'three'); await c.until(A, T.need('three'), {'Due Date': at(S.start)}, 40);
  if ((await api.get(A, S.three, ['Status'])).Status === 'Scheduled') { await ems.open(A, S.three); const p = await ems.press('Cancel'); c.ok('asks first', /Cancel this activity\?/.test(p.window || ''), p.window); c.ok('no error', !(p.errors || []).length, p.errors); }
  await c.until(A, S.three, {'Status': 'Cancelled'}, 60); c.ok('done before the first reminder is due', Date.now() < S.start - 15 * MIN, clock(Date.now()));
}, {limit: 400});

// ═══ part 2
const A = 'Activities', REMIND = '6ab10ee694093ab76bcccf21', MIN = 60000, N = S.names, me = 'Boon Hong Chai (Travis)';
const clock = ms => new Date(ms + 288e5).toISOString().slice(0, 16).replace('T', ' ');
// what this workflow did for my three meetings since the flow began: which meeting, when, how it ended, who was told, the words
const PY = `import sys, json
from hap_cli.core.session import Session
from hap_cli.core import instance as I
s = Session.load('nocoly'); wf, since, names = sys.argv[1], sys.argv[2], sys.argv[3:]
r = s.workflow_call('instance/getHistoryList', {'pageIndex': 1, 'pageSize': 100, 'processId': wf, 'startDate': I._history_moment(since)}, method='GET'); r = r if isinstance(r, list) else (r.get('data') or r.get('list') or [])
out = []
for x in r:
    if x.get('title') not in names: continue
    said = [((i.get('workItemAccount') or {}).get('fullName'), i.get('opinion')) for w in I.get_history_detail(s, x['id']).get('works') or [] for i in w.get('workItems') or [] if i.get('opinion')]
    out.append({'title': x['title'], 'at': (x.get('createDate') or '')[:16], 'status': x.get('status'), 'who': ', '.join(sorted({str(a) for a, _ in said})), 'text': ' '.join(str(o) for _, o in said)})
print(json.dumps(out))`;
const runs = async wf => { for (let k = 0; ; k++) try { return JSON.parse(process.getBuiltinModule('child_process').execFileSync('python3', ['-c', PY, wf, S.since, N.one, N.two, N.three], {encoding: 'utf8', timeout: 60000})); } catch (e) { if (k > 2) throw e; await sleep(3000); } };
const till = async ms => { while (Date.now() < ms) await sleep(Math.min(5000, ms - Date.now() + 50)); };
// one notice in the right minute, to the right person, with subject, day and time, opportunity, place (and link)
const told = (c, all, key, start, more = []) => { const mine = all.filter(x => x.title === N[key]), dmy = clock(start).slice(0, 10).split('-').reverse().join('/'), h = Number(clock(start).slice(11, 13)), hour = `${String(h % 12 || 12).padStart(2, '0')}:${clock(start).slice(14)}:00 ${h < 12 ? 'AM' : 'PM'}`;
  c.eq(`notices for ${key}`, mine.length, 1); const x = mine[0]; if (!x) return; c.eq(`${key}: minute`, x.at, clock(start - 15 * MIN)); c.eq(`${key}: run done`, x.status, 2); c.eq(`${key}: told`, x.who, me); for (const w of [N[key], `${dmy} ${hour}`, N.deal, 'Showroom Shah Alam', ...more]) c.has(`${key}: words`, x.text, w); };
await T.step(4, async c => {
  T.need('one'); T.need('three'); await till(S.start - 13 * MIN); const all = (await runs(REMIND)).filter(x => x.text);          // a run that ends at the question "Still Scheduled and Active?" tells nobody
  told(c, all, 'one', S.start, ['https://meet.example.com/showroom']);
  for (const k of ['two', 'three']) c.eq(`notices for ${k}`, all.filter(x => x.title === N[k]).length, 0);
}, {limit: 1200});

// ═══ part 3
const A = 'Activities', REMIND = '6ab10ee694093ab76bcccf21', MIN = 60000, N = S.names, me = 'Boon Hong Chai (Travis)';
const clock = ms => new Date(ms + 288e5).toISOString().slice(0, 16).replace('T', ' ');
// what this workflow did for my three meetings since the flow began: which meeting, when, how it ended, who was told, the words
const PY = `import sys, json
from hap_cli.core.session import Session
from hap_cli.core import instance as I
s = Session.load('nocoly'); wf, since, names = sys.argv[1], sys.argv[2], sys.argv[3:]
r = s.workflow_call('instance/getHistoryList', {'pageIndex': 1, 'pageSize': 100, 'processId': wf, 'startDate': I._history_moment(since)}, method='GET'); r = r if isinstance(r, list) else (r.get('data') or r.get('list') or [])
out = []
for x in r:
    if x.get('title') not in names: continue
    said = [((i.get('workItemAccount') or {}).get('fullName'), i.get('opinion')) for w in I.get_history_detail(s, x['id']).get('works') or [] for i in w.get('workItems') or [] if i.get('opinion')]
    out.append({'title': x['title'], 'at': (x.get('createDate') or '')[:16], 'status': x.get('status'), 'who': ', '.join(sorted({str(a) for a, _ in said})), 'text': ' '.join(str(o) for _, o in said)})
print(json.dumps(out))`;
const runs = async wf => { for (let k = 0; ; k++) try { return JSON.parse(process.getBuiltinModule('child_process').execFileSync('python3', ['-c', PY, wf, S.since, N.one, N.two, N.three], {encoding: 'utf8', timeout: 60000})); } catch (e) { if (k > 2) throw e; await sleep(3000); } };
const till = async ms => { while (Date.now() < ms) await sleep(Math.min(5000, ms - Date.now() + 50)); };
// one notice in the right minute, to the right person, with subject, day and time, opportunity, place (and link)
const told = (c, all, key, start, more = []) => { const mine = all.filter(x => x.title === N[key]), dmy = clock(start).slice(0, 10).split('-').reverse().join('/'), h = Number(clock(start).slice(11, 13)), hour = `${String(h % 12 || 12).padStart(2, '0')}:${clock(start).slice(14)}:00 ${h < 12 ? 'AM' : 'PM'}`;
  c.eq(`notices for ${key}`, mine.length, 1); const x = mine[0]; if (!x) return; c.eq(`${key}: minute`, x.at, clock(start - 15 * MIN)); c.eq(`${key}: run done`, x.status, 2); c.eq(`${key}: told`, x.who, me); for (const w of [N[key], `${dmy} ${hour}`, N.deal, 'Showroom Shah Alam', ...more]) c.has(`${key}: words`, x.text, w); };
const MOVED = '6b2fb511becccd95cf01d1e8';
await T.step(5, async c => {
  T.need('two'); await till(S.start2 - 13 * MIN); const all = (await runs(REMIND)).filter(x => x.text);          // a run that ends at the question "Still Scheduled and Active?" tells nobody
  told(c, all, 'two', S.start2); c.eq('notices for three', all.filter(x => x.title === N.three).length, 0); c.eq('notices for one, still', all.filter(x => x.title === N.one).length, 1);
  const m = await runs(MOVED); c.ok('no run of "People are told when a meeting is moved" failed', m.every(x => x.status !== 4), JSON.stringify(m.map(x => [x.title, x.at, x.status, x.who])).slice(0, 300)); c.eq('nobody is told about the move he made himself', m.filter(x => x.text).length, 0);
}, {limit: 1800});
await T.step(6, async c => {
  for (const k of ['one', 'two']) { if ((await api.get(A, T.need(k), ['Status'])).Status !== 'Done') { await ems.open(A, S[k]); const p = await ems.press('Mark Done', {fill: {'Feedback': 'Went well'}}); c.saved('Mark Done ' + k, p); } await c.until(A, S[k], {'Status': 'Done', 'Feedback': 'Went well'}, 60); }
  for (const v of ['My Activities', 'Upcoming']) { await ems.list(A, v); const r = await ems.listRows(N.deal), l = (Array.isArray(r) ? r : []).filter(x => [N.one, N.two].some(n => Object.values(x).includes(n))); c.eq(`left in ${v}`, l.length, 0); }
  await c.until('Leads', S.deal, {'Activity State': '', 'Next Activity Deadline': ''}, 60); await ems.open('Leads', S.deal); await ems.reload(); c.eq('Activity State on the screen', (await ems.value('Activity State').catch(() => '')) || '', '');
  c.eq('planned activities of the opportunity', (await api.related('Leads', S.deal, 'Activities', ['Status'])).filter(x => x.Status === 'Scheduled').length, 0);
}, {limit: 300});
