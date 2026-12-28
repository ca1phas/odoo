// ═══ part 1
const M = T.from('E2E-SVC-10'), N = M.names, REQ = 'Maintenance Requests', TEAMS = 'Maintenance Teams';
const X = S.names = { team: T.name('Bakery team'), oven: T.name('Oven O1'), hot: T.name('thermostat broken'), door: T.name('door does not close'), yearly: T.name('yearly check') };
const search = async word => { const p = ems.page, s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({ state: 'visible', timeout: 20000 }); if (!(await s.locator('input:visible').count())) await s.locator('.icon-search').first().click(); await s.locator('input').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000); await sleep(900); };
const until = async (get, want) => { let r = ''; for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(2000)) { r = await get(); if (r === want) break; } return r; };
const rowsOf = async (ws, view, word) => { await ems.list(ws, view); await search(word); const r = await ems.listRows(); return Array.isArray(r) ? r : []; };
const column = name => async () => { await ems.list(REQ, REQ); await search(name); const cols = ems.page.locator('.boardDataRecordListWrap'), at = []; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); if (!(await w.locator('.boardDataRecordItemWrap').count())) continue; await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700); const ts = (await w.locator('.boardDataRecordItemWrap .titleText').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()); if (ts.includes(name)) at.push((await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'); } return at.join(', '); };
// the five numbers: stored, on the page of the team and in the list of teams
const five = (a, b, d, e, f) => ({ 'To Do': a, 'Scheduled': b, 'Unscheduled': d, 'High Priority': e, 'Blocked': f });
const counts = async (c, w) => { await c.until(TEAMS, S.team, w, 90); await ems.open(TEAMS, S.team); await c.form(w); const r = (await rowsOf(TEAMS, TEAMS, X.team))[0] || {}; for (const [k, v] of Object.entries(w)) c.eq(`list of teams, ${k}`, r[k], v); };
const make = async (c, name, values) => { const r = await ems.create(REQ, { 'Subjects': name, 'Equipment': X.oven, ...values }, REQ); c.saved(name, r); return r.rowId; };
await T.step(1, async c => {
  let r = await ems.create(TEAMS, { 'Team Name': X.team, 'Team Members': 'Boon Hong Chai' }, TEAMS); c.saved('team', r); S.team = r.rowId;
  r = await ems.create('Equipment', { 'Equipment Name': X.oven, 'Equipment Category': N.coffee, 'Maintenance Team': X.team }, 'Equipment'); c.saved('oven', r); S.oven = r.rowId;
  await c.rec('Equipment', S.oven, { 'Maintenance Team': X.team, 'Technician': /Boon Hong Chai/, 'Active': 'on' }); await counts(c, five(0, 0, 0, 0, 0)); await c.lines(TEAMS, S.team, 'Requests', []);
}, { limit: 240 });
await T.step(2, async c => {
  S.hot = await make(c, X.hot, { 'Scheduled Date': T.day(1) + ' 10:00', 'Scheduled End': T.day(1) + ' 12:00' });
  S.door = await make(c, X.door, { 'Priority': 'High' }); S.yearly = await make(c, X.yearly, { 'Maintenance Type': 'Preventive' });
  await counts(c, five(3, 1, 2, 1, 0)); await c.lines(TEAMS, S.team, 'Requests', [{ 'Subjects': X.hot }, { 'Subjects': X.door }, { 'Subjects': X.yearly }], { secs: 30 });
}, { limit: 290 });
await T.step(3, async c => { c.saved('changes requested', await ems.edit(REQ, T.need('yearly'), { 'State': 'Changes Requested' }, 'All Requests')); await counts(c, five(3, 1, 2, 1, 1)); }, { limit: 240 });
await T.step(4, async c => {
  await ems.open(REQ, T.need('door'), 'All Requests'); const p = await ems.press('Cancel'); c.has('it asks', p.window || 'no window', 'Cancel this request?'); await c.until(REQ, S.door, { 'State': 'Cancelled' }, 60);
  await ems.open(REQ, S.door, 'All Requests'); c.eq('Stage is shown', await ems.visible('Stage'), false); c.eq('column of the board', await until(column(X.door), ''), ''); c.eq('lines in All Requests', (await rowsOf(REQ, 'All Requests', X.door)).length, 1);
  await counts(c, five(2, 1, 1, 0, 1));
}, { limit: 290 });

// ═══ part 2
const M = T.from('E2E-SVC-10'), N = M.names, X = S.names, REQ = 'Maintenance Requests', TEAMS = 'Maintenance Teams';
const search = async word => { const p = ems.page, s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({ state: 'visible', timeout: 20000 }); if (!(await s.locator('input:visible').count())) await s.locator('.icon-search').first().click(); await s.locator('input').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000); await sleep(900); };
const until = async (get, want) => { let r = ''; for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(2000)) { r = await get(); if (r === want) break; } return r; };
const rowsOf = async (ws, view, word) => { await ems.list(ws, view); await search(word); const r = await ems.listRows(); return Array.isArray(r) ? r : []; };
const inList = (ws, view, name) => async () => (await rowsOf(ws, view, name)).some(x => Object.values(x).includes(name));
const cards = async () => { const cols = ems.page.locator('.boardDataRecordListWrap'), out = []; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); if (!(await w.locator('.boardDataRecordItemWrap').count())) continue; await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700); const t = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'; for (const x of await w.locator('.boardDataRecordItemWrap .titleText').allInnerTexts()) out.push([t, x.replace(/\s+/g, ' ').trim()]); } return out; };
const column = name => async () => { await ems.list(REQ, REQ); await search(name); return (await cards()).filter(x => x[1] === name).map(x => x[0]).join(', '); };
const five = (a, b, d, e, f) => ({ 'To Do': a, 'Scheduled': b, 'Unscheduled': d, 'High Priority': e, 'Blocked': f });
const counts = async (c, w) => { await c.until(TEAMS, S.team, w, 90); await ems.open(TEAMS, S.team); await c.form(w); const r = (await rowsOf(TEAMS, TEAMS, X.team))[0] || {}; for (const [k, v] of Object.entries(w)) c.eq(`list of teams, ${k}`, r[k], v); };
// the quick filter Team above the list and the board; the calendar has none, there the filter is made with the funnel
const quick = async (view, name) => { await ems.list(REQ, view); const it = ems.page.locator('.quickFilterWrap .conditionItem').filter({ has: ems.page.locator('.label .name', { hasText: /^Team$/ }) }).first(); await it.waitFor({ state: 'visible', timeout: 20000 }); await ems.pickRelation(it.locator('.content').first(), { controlName: 'Team' }, name); await ems.idle(900, 8000); await sleep(1200); };
const funnel = async name => { await ems.list(REQ, 'Calendar'); const p = ems.page, f = p.locator('.sheetHeader .icon-worksheet_filter').first(); await f.waitFor({ state: 'visible', timeout: 20000 }); await f.click(); await sleep(1200); await p.locator('.hap-popover:visible').last().getByText('Team', { exact: true }).first().click(); await sleep(900); await p.locator('.worksheetFilterRelateRecordCondition .hap-select').first().click(); const d = p.locator('.selectRecordsDialog:visible').last(); await d.waitFor({ state: 'visible', timeout: 9000 }); await d.locator('input[type=text]').first().fill(name); await p.keyboard.press('Enter'); await ems.idle(800, 7000); await d.locator('[class*="control-val-"]').filter({ hasText: name }).first().click(); await sleep(500); await d.getByText('Confirm', { exact: true }).click(); await ems.idle(900, 8000); await sleep(1500); };
const offers = async (field, name) => { const w = ems.pickWait; ems.pickWait = 5000; try { await ems.set(field, name); return true; } catch (e) { if (/does not (offer|list)/.test(e.message)) return false; throw e; } finally { ems.pickWait = w; } };
await T.step(5, async c => {
  await ems.open(REQ, T.need('door'), 'All Requests'); const p = await ems.press('Reopen Request'); c.ok('no error', !(p.errors || []).length, p.errors || []);
  await c.until(REQ, S.door, { 'State': 'In Progress', 'Stage': 'New Request' }, 60); c.eq('column of the board', await until(column(X.door), 'New Request'), 'New Request');
  await ems.open(REQ, S.door, 'All Requests'); const b = (await ems.buttons()).map(x => x.name); c.eq('Reopen Request is offered', b.includes('Reopen Request'), false); c.eq('Cancel is offered', b.includes('Cancel'), true);
  await counts(c, five(3, 1, 2, 1, 1));
}, { limit: 290 });
await T.step(6, async c => {
  c.saved('done', await ems.edit(REQ, T.need('hot'), { 'State': 'Done' }, 'All Requests')); await counts(c, five(2, 0, 2, 1, 1));
  await c.lines(TEAMS, S.team, 'Requests', [{ 'Subjects': X.hot, 'State': 'Done' }, { 'Subjects': X.door, 'State': 'In Progress' }, { 'Subjects': X.yearly, 'State': 'Changes Requested' }], { secs: 30 });
}, { limit: 240 });
await T.step(7, async c => {
  await quick('All Requests', X.team); let r = await ems.listRows(); c.eq('All Requests', r.map(x => x.Subjects).sort().join(', '), [X.door, X.hot, X.yearly].sort().join(', '));
  await quick(REQ, X.team); c.eq('board', (await cards()).map(x => x[1]).sort().join(', '), [X.door, X.yearly].sort().join(', '));
  await funnel(X.team); const seen = await ems.page.evaluate(() => ({ jobs: [...document.querySelectorAll('.fc-event')].map(e => (e.innerText || '').replace(/\s+/g, ' ').trim()).join(', '), open: ((document.querySelector('.worksheetSheet') || document.body).innerText.match(/(\d+) unscheduled/) || [])[1] })); c.eq('jobs in the calendar', seen.jobs, ''); c.eq('unscheduled beside the calendar', seen.open, 2);
}, { limit: 200 });

// ═══ part 3
const M = T.from('E2E-SVC-10'), N = M.names, X = S.names, REQ = 'Maintenance Requests', TEAMS = 'Maintenance Teams';
const search = async word => { const p = ems.page, s = p.locator('.sheetHeader .searchInputComp').first(); await s.waitFor({ state: 'visible', timeout: 20000 }); if (!(await s.locator('input:visible').count())) await s.locator('.icon-search').first().click(); await s.locator('input').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 8000); await sleep(900); };
const until = async (get, want) => { let r = ''; for (const t0 = Date.now(); Date.now() - t0 < 45000; await sleep(2000)) { r = await get(); if (r === want) break; } return r; };
const rowsOf = async (ws, view, word) => { await ems.list(ws, view); await search(word); const r = await ems.listRows(); return Array.isArray(r) ? r : []; };
const inList = (ws, view, name) => async () => (await rowsOf(ws, view, name)).some(x => Object.values(x).includes(name));
const five = (a, b, d, e, f) => ({ 'To Do': a, 'Scheduled': b, 'Unscheduled': d, 'High Priority': e, 'Blocked': f });
const counts = async (c, w) => { await c.until(TEAMS, S.team, w, 90); await ems.open(TEAMS, S.team); await c.form(w); const r = (await rowsOf(TEAMS, TEAMS, X.team))[0] || {}; for (const [k, v] of Object.entries(w)) c.eq(`list of teams, ${k}`, r[k], v); };
const offers = async (field, name) => { const w = ems.pickWait; ems.pickWait = 5000; try { await ems.set(field, name); return true; } catch (e) { if (/does not (offer|list)/.test(e.message)) return false; throw e; } finally { ems.pickWait = w; } };
await T.step(8, async c => {
  await ems.open(REQ, T.need('door'), 'All Requests'); await ems.set('Stage', ''); await ems.set('Stage', 'Scrap'); await ems.set('State', 'Done'); c.saved('beyond repair', await ems.save());
  await sleep(6000); await c.until(REQ, S.door, { 'Stage': 'Scrap', 'State': 'Done', 'Close Date': T.day(0) }, 60);
  c.saved('scrap date', await ems.edit('Equipment', T.need('oven'), { 'Scrap Date': T.day(0) })); await ems.reload(); const p = await ems.press('Archive'); c.has('it asks whether you are sure', p.window || 'no window', '?'); await c.until('Equipment', S.oven, { 'Active': 'off', 'Scrap Date': T.day(0) }, 60);
  c.eq('the oven in the view Equipment', await until(inList('Equipment', 'Equipment', X.oven), false), false); c.eq('the oven in the view Archived', await until(inList('Equipment', 'Archived', X.oven), true), true);
  await ems.open('Equipment', S.oven, 'Archived'); await c.form({ 'Scrap Date': T.day(0) }); await c.lines('Equipment', S.oven, 'Maintenance', [{ 'Subjects': X.hot }, { 'Subjects': X.door }, { 'Subjects': X.yearly }]); let rows = []; for (const t0 = Date.now(); Date.now() - t0 < 15000 && rows.length < 3; await sleep(700)) rows = await ems.rows('Maintenance'); c.eq('requests on the page of the oven', rows.length, 3);
  await ems.startNew(REQ, REQ); c.eq('a request offers another machine', await offers('Equipment', N.frother), true); c.eq('a request offers the oven', await offers('Equipment', X.oven), false); await ems.cancelNew();
}, { limit: 290 });
await T.step(9, async c => {
  await ems.open(REQ, T.need('yearly'), 'All Requests'); let p = await ems.press('Cancel'); await c.until(REQ, S.yearly, { 'State': 'Cancelled' }, 60); await counts(c, five(0, 0, 0, 0, 0));
  await ems.open(TEAMS, S.team); p = await ems.press('Archive'); c.has('it asks whether you are sure', p.window || 'no window', '?'); await c.until(TEAMS, S.team, { 'Active': 'off' }, 60);
  c.eq('the team in the view Maintenance Teams', await until(inList(TEAMS, TEAMS, X.team), false), false); c.eq('the team in the view Archived', await until(inList(TEAMS, 'Archived', X.team), true), true);
  await ems.startNew(REQ, REQ); c.eq('a request offers another team', await offers('Team', 'Internal Maintenance'), true); c.eq('a request offers the archived team', await offers('Team', X.team), false); await ems.cancelNew();
}, { limit: 290 });
await T.step(10, async c => {
  await ems.open(TEAMS, T.need('team'), 'Archived'); const p = await ems.press('Unarchive'); c.ok('no error', !(p.errors || []).length, p.errors || []); await c.until(TEAMS, S.team, { 'Active': 'on' }, 60);
  c.eq('the team in the view Maintenance Teams', await until(inList(TEAMS, TEAMS, X.team), true), true); await ems.startNew(REQ, REQ); c.eq('a request offers the team', await offers('Team', X.team), true); await ems.cancelNew();
}, { limit: 240 });
