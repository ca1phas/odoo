// ═══ part 1
const M = T.from('E2E-SVC-10'), N = M.names, ME = /Boon Hong Chai/; S.noise = S.noise || ''; const NOISE = S.noiseName = T.name('grinder makes a loud noise'), LEAK = S.leakName = T.name('frother leaks');
// the board of requests after a search: column → titles of its cards
const board = async word => { await ems.list('Maintenance Requests', 'Maintenance Requests'); const p = ems.page, s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({ state: 'visible', timeout: 20000 }); if (!(await s.locator('input:visible').count())) await s.locator('.icon-search').first().click(); await s.locator('input').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000); await sleep(800);
  const cols = p.locator('.boardDataRecordListWrap'), out = {}; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i), t = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'; if (!(await w.locator('.boardDataRecordItemWrap').count())) { out[t] = []; continue; } await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700); out[t] = (await w.locator('.boardDataRecordItemWrap .titleText').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()); } return out; };
const column = async (name, want) => { let at = ''; for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(2000)) { const b = await board(name); at = Object.keys(b).filter(k => b[k].includes(name)).join(', '); if (at === want) break; } return at; };
await T.step(1, async c => {
  await ems.startNew('Maintenance Requests', 'Maintenance Requests'); await ems.fill({ 'Subjects': NOISE, 'Equipment': N.grinder, 'Request Date': T.day(-6) }); await sleep(1500);
  await c.form({ 'Team': N.team, 'Technicians': ME, 'Equipment Category': N.coffee, 'Maintenance Type': 'Corrective', 'State': /^In Progress\b/, 'Scheduled Date': '' });
  const r = await ems.submit(); c.saved('the report', r); S.noise = r.rowId;
  await c.until('Maintenance Requests', S.noise, { 'Stage': 'New Request', 'State': 'In Progress', 'Team': N.team, 'Technicians': ME, 'Request Date': T.day(-6), 'Maintenance Type': 'Corrective', 'Close Date': '' }, 90);
  c.eq('column of the board', await column(NOISE, 'New Request'), 'New Request');
  await sleep(8000); await c.lines('Maintenance Requests', S.noise, 'Activities', []);
}, { limit: 280 });
await T.step(2, async c => {
  await ems.startNew('Maintenance Requests', 'Maintenance Requests'); await ems.set('Subjects', T.name('nobody can take this')); const r = await ems.submit(); c.refused('a request without a team', r, /Team/); await ems.cancelNew();
});
await T.step(3, async c => {
  const r = await ems.create('Maintenance Requests', { 'Subjects': LEAK, 'Equipment': N.frother }, 'Maintenance Requests'); c.saved('the second report', r); S.leak = r.rowId;
  await c.until('Maintenance Requests', S.leak, { 'Technicians': ME, 'Team': N.team, 'Stage': 'New Request' }, 90);
}, { limit: 200 });

// ═══ part 2
const M = T.from('E2E-SVC-10'), N = M.names, ME = /Boon Hong Chai/, NOISE = S.noiseName;
const dmy = d => d.split('-').reverse().join('/');
const search = async word => { const p = ems.page, s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({ state: 'visible', timeout: 20000 }); if (!(await s.locator('input:visible').count())) await s.locator('.icon-search').first().click(); await s.locator('input').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000); await sleep(900); };
// the jobs of this name in the calendar: [day, …]
const calendar = async name => { await ems.list('Maintenance Requests', 'Calendar'); await search(name); return ems.page.evaluate(n => [...document.querySelectorAll('.fc-event')].filter(e => (e.innerText || '').replace(/\s+/g, ' ').includes(n)).map(e => { let x = e, d = ''; while (x && !d) { d = x.getAttribute && x.getAttribute('data-date') || ''; x = x.parentElement; } return d; }), name); };
const inCalendar = async (name, want) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 30000; await sleep(2000)) { r = await calendar(name); if (r.join() === want) break; } return r.join(); };
const rowsOf = async (ws, view, word) => { await ems.list(ws, view); await search(word); const r = await ems.listRows(); return Array.isArray(r) ? r : []; };
await T.step(4, async c => {
  await ems.open('Maintenance Requests', T.need('noise')); await ems.set('Scheduled Date', T.day(2) + ' 09:00'); await sleep(1500);
  c.eq('Scheduled End is filled in', await ems.value('Scheduled End'), `${dmy(T.day(2))} 10:00:00 AM`);
  await ems.set('Scheduled End', T.day(2) + ' 11:30'); await sleep(800); const r = await ems.save(); c.saved('the plan', r);
  await c.until('Maintenance Requests', S.noise, { 'Scheduled Date': new RegExp(`^${T.day(2)} 09:00`), 'Scheduled End': new RegExp(`^${T.day(2)} 11:30`), 'Duration': 2.5 }, 60);
  await ems.reload(); await c.form({ 'Duration': 2.5 }); c.eq('day in the calendar', await inCalendar(NOISE, T.day(2)), T.day(2));
}, { limit: 240 });
await T.step(5, async c => {
  const rows = await c.lines('Maintenance Requests', T.need('noise'), 'Activities', [{ 'Activity Types': 'Maintenance Request', 'Status': 'Scheduled', 'Assigned To': ME, 'Due Date': T.day(2) }], { secs: 90 });
  S.activity = rows[0] && rows[0]._rowid; await c.until('Activities', S.activity, { 'Document': [NOISE] }, 30); await ems.open('Maintenance Requests', S.noise); await ems.tab('Activities'); await sleep(1500); c.ok('the tab shows the activity', await ems.page.getByText('Maintenance Request', { exact: true }).last().isVisible().catch(() => false));
  const my = await rowsOf('Activities', 'My Activities', NOISE); c.eq('lines under My Activities', my.length, 1); c.has('its document', JSON.stringify(my[0] || {}), NOISE);
}, { limit: 240 });
await T.step(6, async c => {
  await ems.open('Maintenance Requests', T.need('noise')); await ems.set('Scheduled Date', T.day(3) + ' 14:00'); await sleep(1200); c.saw('Scheduled End then shows ' + await ems.value('Scheduled End')); await ems.set('Scheduled End', T.day(3) + ' 15:00'); const r = await ems.save(); c.saved('the job is moved', r);
  const rows = await c.lines('Maintenance Requests', S.noise, 'Activities', [{ 'Activity Types': 'Maintenance Request', 'Status': 'Scheduled', 'Due Date': T.day(3) }], { secs: 90 }); c.eq('the same activity', rows[0] && rows[0]._rowid, S.activity);
  await sleep(8000); await c.lines('Maintenance Requests', S.noise, 'Activities', [{ 'Status': 'Scheduled', 'Due Date': T.day(3) }]);
}, { limit: 240 });
await T.step(7, async c => {
  await ems.open('Maintenance Requests', T.need('noise')); await ems.set('Scheduled End', T.day(3) + ' 13:00'); let r = await ems.save(); c.refused('an end before the start', r, /The end cannot be earlier than the start\./);
  await ems.set('Scheduled End', ''); r = await ems.save(); c.refused('a start without an end', r, /Fill in both the Scheduled Date and the Scheduled End, or neither\./);
  await ems.set('Scheduled End', T.day(3) + ' 15:00'); await ems.save(); await ems.discard(); await c.rec('Maintenance Requests', S.noise, { 'Scheduled Date': new RegExp(`^${T.day(3)} 14:00`), 'Scheduled End': new RegExp(`^${T.day(3)} 15:00`) });
}, { limit: 200 });

// ═══ part 3
const M = T.from('E2E-SVC-10'), N = M.names, NOISE = S.noiseName, REQ = 'Maintenance Requests';
const search = async word => { const p = ems.page, s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({ state: 'visible', timeout: 20000 }); if (!(await s.locator('input:visible').count())) await s.locator('.icon-search').first().click(); await s.locator('input').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000); await sleep(900); };
const until = async (get, want) => { let r = ''; for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(2000)) { r = await get(); if (r === want) break; } return r; };
// where the card of this name stands on the board ('' = not on the board)
const column = name => async () => { await ems.list(REQ, REQ); await search(name); const cols = ems.page.locator('.boardDataRecordListWrap'), at = []; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); if (!(await w.locator('.boardDataRecordItemWrap').count())) continue; await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700); const ts = (await w.locator('.boardDataRecordItemWrap .titleText').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()); if (ts.includes(name)) at.push((await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'); } return at.join(', '); };
const calendar = name => async () => { await ems.list(REQ, 'Calendar'); await search(name); return ems.page.evaluate(n => [...document.querySelectorAll('.fc-event')].filter(e => (e.innerText || '').replace(/\s+/g, ' ').includes(n)).length, name); };
const inList = (view, name) => async () => { await ems.list(REQ, view); await search(name); const r = await ems.listRows(); return Array.isArray(r) && r.some(x => x.Subjects === name); };
// another record in a relation: the box is emptied first, because a click on a long name in it opens that record
const change = async (field, name) => { await ems.open(REQ, T.need('noise')); await ems.set(field, ''); await ems.set(field, name); return ems.save(); };
await T.step(8, async c => {
  c.saved('the work starts', await change('Stage', 'In Progress')); await c.until(REQ, S.noise, { 'Stage': 'In Progress', 'State': 'In Progress' }, 30);
  c.saved('a part is missing', await ems.edit(REQ, S.noise, { 'State': 'Changes Requested' })); await c.until(REQ, S.noise, { 'State': 'Changes Requested' }, 30);
  c.saved('waiting for the part', await change('Stage', N.stage)); await c.until(REQ, S.noise, { 'Stage': N.stage, 'State': 'In Progress' }, 90);
}, { limit: 240 });
await T.step(9, async c => {
  c.saved('to the other team', await change('Team', 'Internal Maintenance')); await c.until(REQ, S.noise, { 'Team': 'Internal Maintenance', 'Stage': 'New Request' }, 90);
  c.saved('back to the own team', await change('Team', N.team)); await sleep(6000); await c.until(REQ, S.noise, { 'Team': N.team, 'Stage': 'New Request', 'State': 'In Progress' }, 60);
}, { limit: 240 });
await T.step(10, async c => {
  c.saved('repaired', await change('Stage', 'Repaired')); await sleep(6000); await c.rec(REQ, S.noise, { 'Stage': 'Repaired', 'State': 'In Progress', 'Close Date': '' });
  c.saved('done', await ems.edit(REQ, S.noise, { 'State': 'Done' }, 'All Requests')); await c.until(REQ, S.noise, { 'State': 'Done', 'Close Date': T.day(0) }, 90);
  await c.lines(REQ, S.noise, 'Activities', [{ 'Status': 'Done' }], { secs: 90 });
  c.eq('column of the board', await until(column(NOISE), ''), ''); c.eq('jobs in the calendar', await until(calendar(NOISE), 0), 0); c.eq('in All Requests', await until(inList('All Requests', NOISE), true), true);
}, { limit: 290 });
await T.step(11, async c => {
  // a done request is not on the board any more: it is opened from All Requests
  c.saved('in progress again', await ems.edit(REQ, T.need('noise'), { 'State': 'In Progress' }, 'All Requests')); await c.until(REQ, S.noise, { 'State': 'In Progress', 'Close Date': '' }, 90);
  await c.lines(REQ, S.noise, 'Activities', [{ 'Status': 'Scheduled', 'Due Date': T.day(3) }], { exact: false, secs: 90 }); c.eq('column of the board', await until(column(NOISE), 'Repaired'), 'Repaired');
  c.saved('done again', await ems.edit(REQ, S.noise, { 'State': 'Done' }, 'All Requests')); await c.until(REQ, S.noise, { 'State': 'Done', 'Close Date': T.day(0) }, 90);
  let open = -1; for (const t0 = Date.now(); Date.now() - t0 < 90000 && open !== 0; await sleep(2000)) open = (await api.related(REQ, S.noise, 'Activities', ['Status'])).filter(a => a.Status === 'Scheduled').length; c.eq('open activities', open, 0);
}, { limit: 290 });
await T.step(12, async c => {
  await c.lines('Equipment', M.grinder, 'Maintenance', [{ 'Subjects': NOISE, 'Request Date': T.day(-6), 'Maintenance Type': 'Corrective', 'Stage': 'Repaired', 'State': 'Done' }], { exact: false, secs: 30 });
  await ems.open('Equipment', M.grinder); let rows = []; for (const t0 = Date.now(); Date.now() - t0 < 15000 && !rows.length; await sleep(700)) rows = (await ems.rows('Maintenance')).filter(r => r.Subjects === NOISE); c.eq('lines on the page of the grinder', rows.length, 1); c.has('the line on the page', JSON.stringify(rows[0] || {}), 'Repaired');
});
