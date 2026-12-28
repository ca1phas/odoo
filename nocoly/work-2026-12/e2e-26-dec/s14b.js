const inLeads = async () => api.find('Leads', '', ['Opportunity', 'Stage', 'Salesperson', 'Expected Revenue', 'Status'], {where: {'Opportunity': N.enq}});
await T.step(2, async c => {
  let f = await view('CRM');
  if (!(await inLeads()).length) { await f.locator('button', {hasText: /^\s*New\s*$/}).first().click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta('Leads'); await ems.fill({'Opportunity': N.enq, 'Contact': kedai, 'Expected Revenue': 5000}, {ws: 'Leads'}); await sleep(1500); c.saved('opportunity', await ems.submit()); await sleep(4000); }
  const l = await inLeads(); c.eq('one opportunity', l.length, 1); S.lead = l[0]._rowid;
  await c.until('Leads', S.lead, {'Stage': /^New/, 'Salesperson': ME, 'Expected Revenue': 5000}, 60);
  f = await view('CRM'); const col = await column(f, 'New'); c.ok('card in the column New', col.cards.some(x => x.includes(N.enq) && x.includes('RM 5,000.00')), (col.cards.find(x => x.includes(N.enq)) || 'no card').slice(0, 120));
  const sum = cardSum(col), shown = shownSum(col.bar); c.ok('amount above the column is the sum of its cards', Math.abs(sum - shown) <= (/k/.test(col.bar) ? 60 : /M/.test(col.bar) ? 60000 : 0.01), `${col.bar} against ${sum.toFixed(2)} of ${col.cards.length} cards`);
}, {limit: 235});
await T.step(3, async c => {
  let f = await view('CRM');
  if (!/^Qualified/.test((await api.get('Leads', T.need('lead'), ['Stage'])).Stage)) { await column(f, 'New'); const card = f.locator(`.dk-card[data-row="${S.lead}"]`); await card.scrollIntoViewIfNeeded(); const a = await card.boundingBox(); const q = await f.locator('.dk-col', {has: f.locator('h3', {hasText: /^Qualified$/})}).boundingBox();
    await ems.page.mouse.move(a.x + 40, a.y + 15); await ems.page.mouse.down(); await ems.page.mouse.move(a.x + 60, a.y + 25, {steps: 4}); await ems.page.mouse.move(q.x + q.width / 2, Math.max(q.y + 90, 260), {steps: 12}); await sleep(300); await ems.page.mouse.up(); await sleep(5000); }
  await c.until('Leads', S.lead, {'Stage': /^Qualified/}, 60);
  f = await view('CRM'); const col = await column(f, 'Qualified'); c.ok('still in Qualified after the reload', col.cards.some(x => x.includes(N.enq)), col.cards.length + ' cards');
  await ems.open('Leads', S.lead); await c.form({'Stage': /Qualified/});
}, {limit: 235});
