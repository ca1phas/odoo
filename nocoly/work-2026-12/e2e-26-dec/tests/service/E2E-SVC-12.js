// ═══ part 1
const M = T.from('E2E-SVC-10'), N = M.names, ME = /Boon Hong Chai/, REQ = 'Maintenance Requests', DESCALE = S.descale = T.name('monthly descaling');
// all requests of this subject, the oldest first
const all = async subject => (await api.find(REQ, subject, ['Subjects', 'State', 'Scheduled Date', 'Scheduled End'], { where: { 'Subjects': subject } })).reverse();
const nextOne = async (subject, count, secs = 90) => { let a = []; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(2000)) { a = await all(subject); if (a.length >= count) break; } return a; };
const SAME = { 'Subjects': DESCALE, 'Equipment': N.frother, 'Team': N.team, 'Technicians': ME, 'Priority': 'High', 'Maintenance Type': 'Preventive', 'Instructions': /Flush with descaler/, 'Recurrent': 'on', 'Repeat Every': 1, 'Repeat Unit': 'Months', 'Until': 'Until', 'End Date': '2027-02-28', 'State': 'In Progress', 'Stage': 'New Request', 'Close Date': '' };
await T.step(1, async c => {
  await ems.startNew(REQ, REQ); await ems.fill({ 'Subjects': DESCALE, 'Equipment': N.frother }); c.eq('Recurrent is shown for Corrective', await ems.visible('Recurrent'), false);
  await ems.set('Maintenance Type', 'Preventive'); await sleep(600); c.eq('Recurrent is shown for Preventive', await ems.visible('Recurrent'), true); await ems.set('Recurrent', 'on'); await sleep(800);
  for (const [f, w] of [['Repeat Every', /^1\b/], ['Repeat Unit', /^Weeks\b/], ['Until', /^Forever\b/]]) { c.eq(f, await ems.value(f), w); c.eq(`${f} is required`, (await ems.state(f)).required, true); }
});
await T.step(2, async c => { await ems.set('Repeat Every', 0); const r = await ems.submit(); c.refused('repeat every 0', r, /The repeat interval cannot be less than 1\./); });
await T.step(3, async c => {
  await ems.set('Repeat Every', 1); await ems.set('Repeat Unit', 'Months'); await ems.set('Until', 'Until'); await sleep(600); c.eq('End Date is required', (await ems.state('End Date')).required, true);
  const r = await ems.submit(); c.refused('until a date, without the date', r, /End Date/);
});
await T.step(4, async c => {
  await ems.fill({ 'End Date': '2027-02-28', 'Scheduled Date': '2026-12-30 09:00', 'Scheduled End': '2026-12-30 11:00', 'Priority': 'High', 'Instructions': 'Flush with descaler' });
  const r = await ems.submit(); c.saved('the monthly request', r); S.first = r.rowId;
  await c.until(REQ, S.first, { ...SAME, 'Duration': 2, 'Scheduled Date': /^2026-12-30 09:00/, 'Scheduled End': /^2026-12-30 11:00/ }, 90);
  await c.lines(REQ, S.first, 'Activities', [{ 'Status': 'Scheduled', 'Due Date': '2026-12-30' }], { secs: 90 });
}, { limit: 240 });
await T.step(5, async c => {
  c.saved('done', await ems.edit(REQ, T.need('first'), { 'State': 'Done' })); await c.until(REQ, S.first, { 'State': 'Done', 'Close Date': T.day(0) }, 60);
  const a = await nextOne(DESCALE, 2); c.eq('requests of this subject', a.length, 2); S.second = (a.find(x => x._rowid !== S.first) || {})._rowid; if (!S.second) return;
  await c.until(REQ, S.second, { ...SAME, 'Scheduled Date': /^2027-01-30 09:00/, 'Scheduled End': /^2027-01-30 11:00/ }, 60);
  await c.lines(REQ, S.second, 'Activities', [{ 'Status': 'Scheduled', 'Due Date': '2027-01-30', 'Assigned To': ME }], { secs: 90 });
}, { limit: 290 });
await T.step(6, async c => {
  c.saved('done', await ems.edit(REQ, T.need('second'), { 'State': 'Done' })); await c.until(REQ, S.second, { 'State': 'Done', 'Close Date': T.day(0) }, 60);
  const a = await nextOne(DESCALE, 3); c.eq('requests of this subject', a.length, 3); S.third = (a.find(x => ![S.first, S.second].includes(x._rowid)) || {})._rowid; if (!S.third) return;
  await c.until(REQ, S.third, { ...SAME, 'Scheduled Date': /^2027-02-28 09:00/, 'Scheduled End': /^2027-02-28 11:00/ }, 60);
}, { limit: 240 });
await T.step(7, async c => {
  c.saved('done', await ems.edit(REQ, T.need('third'), { 'State': 'Done' })); await c.until(REQ, S.third, { 'State': 'Done', 'Close Date': T.day(0) }, 60);
  const a = await nextOne(DESCALE, 4, 45); c.eq('requests of this subject after 45 s', a.length, 3);
}, { limit: 240 });

// ═══ part 2
const M = T.from('E2E-SVC-10'), N = M.names, REQ = 'Maintenance Requests', DESCALE = S.descale, STEAM = S.steam = T.name('wipe the steam wand');
const all = async subject => (await api.find(REQ, subject, ['Subjects', 'State', 'Scheduled Date', 'Scheduled End'], { where: { 'Subjects': subject } })).reverse();
const nextOne = async (subject, count, secs = 90) => { let a = []; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(2000)) { a = await all(subject); if (a.length >= count) break; } return a; };
const rowsOf = async (view, word) => { await ems.list(REQ, view); const p = ems.page, s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({ state: 'visible', timeout: 20000 }); if (!(await s.locator('input:visible').count())) await s.locator('.icon-search').first().click(); await s.locator('input').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000); await sleep(900); const r = await ems.listRows(); return Array.isArray(r) ? r : []; };
const ms = text => Date.parse(String(text).slice(0, 19).replace(' ', 'T') + '+08:00');   // a stored time (app time, UTC+8) as a moment
await T.step(8, async c => {
  await ems.startNew(REQ, REQ); await ems.fill({ 'Subjects': STEAM, 'Equipment': N.frother, 'Maintenance Type': 'Preventive' }); await sleep(500); await ems.set('Recurrent', 'on'); await sleep(600);
  await ems.fill({ 'Repeat Every': 1, 'Repeat Unit': 'Weeks', 'Until': 'Forever' }); const r = await ems.submit(); c.saved('the weekly request', r); S.steam1 = r.rowId;
  await c.until(REQ, S.steam1, { 'Stage': 'New Request', 'State': 'In Progress', 'Recurrent': 'on', 'Repeat Unit': 'Weeks', 'Scheduled Date': '' }, 60);
  const from = Date.now(); c.saved('done', await ems.edit(REQ, S.steam1, { 'State': 'Done' })); const to = Date.now();
  const a = await nextOne(STEAM, 2); c.eq('requests of this subject', a.length, 2); const n = a.find(x => x._rowid !== S.steam1) || {}; S.steam2 = n._rowid; if (!S.steam2) return;
  const g = await c.until(REQ, S.steam2, { 'State': 'In Progress', 'Stage': 'New Request', 'Recurrent': 'on', 'Repeat Every': 1, 'Repeat Unit': 'Weeks', 'Scheduled Date': /^\d{4}-/, 'Scheduled End': /^\d{4}-/ }, 60);
  const start = ms(g['Scheduled Date']) - 7 * 864e5, plan = `done ${new Date(to + 8 * 3600e3).toISOString().slice(0, 16)}, next ${g['Scheduled Date']} to ${g['Scheduled End']}`;
  c.ok('planned 7 days after it was done, at the same hour', start > from - 90e3 && start < to + 120e3, plan); c.eq('minutes it takes', (ms(g['Scheduled End']) - ms(g['Scheduled Date'])) / 60e3, 60);
}, { limit: 290 });
await T.step(9, async c => {
  await api.wait(REQ, T.need('steam2'), 'Activities', v => !!v, 5); await c.lines(REQ, S.steam2, 'Activities', [{ 'Status': 'Scheduled' }], { secs: 90 });
  await ems.open(REQ, S.steam2); const p = await ems.press('Cancel'); c.has('it asks', p.window || 'no window', 'Cancel this request? It then no longer repeats.');
  await c.until(REQ, S.steam2, { 'State': 'Cancelled', 'Recurrent': 'off' }, 60); await c.lines(REQ, S.steam2, 'Activities', [{ 'Status': 'Cancelled' }], { secs: 90 });
  c.eq('requests of this subject after 30 s', (await nextOne(STEAM, 3, 30)).length, 2);
}, { limit: 290 });
await T.step(10, async c => {
  let r = await rowsOf('All Requests', DESCALE); c.eq('states of the monthly ones', r.map(x => x.State).sort().join(', '), 'Done, Done, Done');
  r = await rowsOf('All Requests', STEAM); c.eq('states of the weekly ones', r.map(x => x.State).sort().join(', '), 'Cancelled, Done');
});
