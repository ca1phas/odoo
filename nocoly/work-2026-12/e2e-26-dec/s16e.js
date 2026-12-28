await T.step(9, async c => {
  const job = (await one('Job Positions', 'Job Position', N.job))[0]._rowid, prj = (await one('Projects', 'Name', N.prj))[0]._rowid;
  for (const [ws, id] of [['Job Positions', job], ['Projects', prj]]) if ((await api.get(ws, id, ['Active'])).Active !== 'off') { await ems.open(ws, id); await ems.fill({'Active': 'off'}, {ws}); c.saved('untick ' + ws, await ems.save()); }
  await c.until('Job Positions', job, {'Active': 'off'}, 60); await c.until('Projects', prj, {'Active': 'off'}, 60);
  let f = await view('Recruitment'); await Deck.go('Applications', 'By Job Positions').catch(() => {}); await f.locator('article.dk-bcard').first().waitFor({timeout: 45000}); await Deck.quiet(); await sleep(2500); c.eq('job cards left', await f.locator('article.dk-bcard').filter({hasText: N.job}).count(), 0);
  f = await view('Project'); await Deck.go('Projects').catch(() => {}); await f.locator('button[title="Overview"]').first().click({timeout: 30000}); await f.locator('article.dk-bcard').first().waitFor({timeout: 45000}); await Deck.search(N.prj); await sleep(3000); c.eq('project cards left', await f.locator('article.dk-bcard').filter({hasText: N.prj}).count(), 0);
  for (const [ws, view_, word] of [['Job Positions', 'Archived', N.job], ['Projects', 'Archived', N.prj]]) { await ems.list(ws, view_); await ems.listRows(word); await sleep(2500); c.ok(`${ws} stands under Archived`, (await ems.page.locator('body').innerText()).includes(word), 'not found'); }
}, {limit: 235});
