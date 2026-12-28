await T.step(6, async c => {
  const all = () => api.find('Repair Orders', '', ['Repair Reference', 'Status', 'Customer', 'Product to Repair', 'Creation Time'], {pageSize: 1000});
  let f = await view('Repairs'); await Deck.go('Orders').catch(() => {}); await sleep(1500);
  if (!S.repair || (await api.get('Repair Orders', S.repair, ['Status'])).Status !== 'New') { const had = (await all()).map(x => x._rowid); c.saved('repair', await newOn(f, 'Repair Orders', {'Product to Repair': B.glass, 'Customer': H}, null, null)); let m = []; for (let i = 0; i < 20 && !m.length; i++) { m = (await all()).filter(x => !had.includes(x._rowid) && String(x['Product to Repair']).endsWith(B.glass)); if (!m.length) await sleep(2000); } c.eq('one new repair', m.length, 1); S.repair = m[0]._rowid; }
  await c.until('Repair Orders', T.need('repair'), {'Status': 'New', 'Customer': H}, 60); S.repNo = (await api.get('Repair Orders', S.repair, ['Repair Reference']))['Repair Reference'];
  f = await view('Repairs'); await Deck.go('Orders').catch(() => {}); await Deck.clear(); const l = await listCount(f); c.eq('page and app: number of repair orders', l.n, (await all()).length);
  await Deck.search(S.repNo); const r = await Deck.rows(); c.ok('on the page with Status New', r.some(x => Object.values(x).includes(S.repNo) && Object.values(x).includes('New')), JSON.stringify(r[0]).slice(0, 200));
  await Deck.openRow(S.repNo); await Deck.press('Cancel Repair'); await sleep(1500); const d = await Deck.dialog(); if (d) { c.saw('window: ' + d.slice(0, 120)); await f.locator('.dk-dialog button:visible').filter({hasText: /Cancel Repair|Confirm|OK|Yes/}).first().click(); }
  await c.until('Repair Orders', S.repair, {'Status': 'Cancelled'}, 90); const t0 = Date.now(); let on = ''; while (Date.now() - t0 < 45000) { on = (await Deck.form()).on; if (on === 'Cancelled') break; await sleep(1500); } c.eq('status on the page, without a reload', on, 'Cancelled'); c.saw(`the page showed it ${Math.round((Date.now() - t0) / 1000)} s after the stored status`);
}, {limit: 235});
await T.step(7, async c => {
  let f = await view('Maintenance');
  if (!(await one('Maintenance Teams', 'Team Name', N.team)).length) { await Deck.go('Configuration', 'Maintenance Teams'); c.saved('team', await newOn(f, 'Maintenance Teams', {'Team Name': N.team}, null, null)); }
  S.team = (await one('Maintenance Teams', 'Team Name', N.team))[0]._rowid;
  if (!(await one('Maintenance Requests', 'Subjects', N.tap)).length) { await Deck.go('Maintenance', 'Maintenance Requests'); c.saved('request', await newOn(f, 'Maintenance Requests', {'Subjects': N.tap, 'Team': N.team, 'Priority': 'High'}, null, null)); }
  S.req = (await one('Maintenance Requests', 'Subjects', N.tap))[0]._rowid;
  await c.until('Maintenance Teams', S.team, {'To Do': 1, 'High Priority': 1, 'Unscheduled': 1}, 90);
  f = await view('Maintenance'); await Deck.go('Dashboard'); const card = f.locator('.dk-bcard').filter({hasText: N.team}).first(); await card.waitFor({timeout: 30000}); await sleep(2500);
  const t = (await card.innerText()).replace(/\s+/g, ' '); c.eq('card', t, /1 To Do/); c.ok('Top Priorities 1 and Unscheduled 1', /\b1 Top Priorities/.test(t) && /\b1 Unscheduled/.test(t), t); c.ok('nothing Scheduled or Blocked', /\b0 Scheduled/.test(t) && /\b0 Blocked/.test(t), t);
  await card.locator('.dk-bmain button', {hasText: /To Do/}).first().click(); await f.locator('.dk-kanban:not(.bones) .dk-card:not(.ghost)').filter({hasText: /\w/}).first().waitFor({timeout: 30000}); await Deck.quiet(); await sleep(2500); const cards = (await f.locator('.dk-kanban:not(.bones) .dk-card:not(.ghost)').allInnerTexts()).filter(x => x.trim()); c.eq('one request behind To Do', cards.length, 1); c.ok('it is this one', cards.some(x => x.includes(N.tap)), cards.join(' | ').slice(0, 150));
}, {limit: 235});
