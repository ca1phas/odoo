const modal = () => ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}).then(() => sleep(5000));
const pcard = async () => { const f = await view('Project'); await Deck.go('Projects').catch(() => {}); await f.locator('button[title="Overview"]').first().click({timeout: 30000}); await f.locator('article.dk-bcard').first().waitFor({timeout: 45000}); await Deck.search(N.prj); const k = f.locator('article.dk-bcard').filter({hasText: N.prj}).first(); await k.waitFor({timeout: 30000}); await sleep(3000); return {f, k, text: (await k.innerText()).replace(/\s+/g, ' ')}; };
await T.step(8, async c => {
  const t = await one('Tasks', 'Title', N.task, ['Project', 'Assignees', 'State']); c.eq('one task in the project', t.length === 1 && t[0].Project, N.prj); c.eq('Assignees', t[0].Assignees, ''); S.taskId = t[0]._rowid; if (S.prefilled) c.saw('the new task form proposes the current user as Assignee; it was taken out before saving');
  let x;
  if (t[0].State !== 'Done') {
    x = await pcard(); c.eq('card: Tasks 1', x.text, /\b1 Tasks\b/); c.eq('card: Unassigned 1', x.text, /\b1 Unassigned\b/);
    await x.k.locator('.dk-bmain button', {hasText: /Tasks/}).first().click(); await x.f.locator('.dk-kanban:not(.bones) .dk-card:not(.ghost)').filter({hasText: N.task}).first().waitFor({timeout: 30000}); await sleep(2000); const all = (await x.f.locator('.dk-kanban:not(.bones) .dk-card:not(.ghost)').allInnerTexts()).filter(y => y.trim()); c.ok('Tasks opens the board of this project only', all.length === 1, all.join(' | ').slice(0, 200));
    await ems.open('Tasks', S.taskId); await ems.fill({'State': 'Done'}, {ws: 'Tasks'}); c.saved('state', await ems.save()); }
  await c.until('Tasks', S.taskId, {'State': 'Done'}, 60); await sleep(6000); x = await pcard(); c.ok('card after Done: no task left open', !/[1-9]\d* (Tasks|Late Tasks|Unassigned)/.test(x.text) && /Tasks 0 Late Tasks/.test(x.text), x.text);
}, {limit: 235});
