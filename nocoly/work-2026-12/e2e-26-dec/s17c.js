await T.step(8, async c => {
  const one = async n => api.find('Country Groups', '', ['Group Name', 'Code', 'Countries'], {where: {'Group Name': n}});
  if (!(await one(N.area)).length) { const r = await ems.create('Country Groups', {'Group Name': N.area, 'Code': S.code, 'Countries': ['Malaysia', 'Singapore']}, 'Country Groups'); c.saved('group', r); }
  const g = await one(N.area); c.eq('saved with its two countries', g[0] && g[0].Countries, ['Malaysia', 'Singapore']); c.eq('code', g[0] && g[0].Code, S.code);
  await ems.startNew('Country Groups', 'Country Groups'); await ems.fill({'Group Name': N.eu, 'Code': 'EU'}); const r = await ems.submit(); c.refused('second group with EU', r, /code|unique|already|exist|duplicate/i); c.saw(JSON.stringify([r.errors, r.messages]).slice(0, 150)); await ems.cancelNew(); c.eq('not stored', (await one(N.eu)).length, 0);
}, {limit: 200});
await T.step(9, async c => {
  const seg = (await api.find('Contact Tags', '', ['Name'], {where: {'Name': M1.seg}}))[0]; await ems.open('Contact Tags', seg._rowid, 'Contact Tags'); ems.pickWait = 6000;
  const a = await Till.offers('Category', M1.seg), b = await Till.offers('Category', M1.key); ems.pickWait = 25000; const names = x => (x || []).map(y => String(y).replace(/\s+/g, ' ').trim());
  c.ok('[segment] is not offered under itself', !names(a).some(x => x.endsWith(M1.seg)), names(a).slice(0, 6).join(' | ')); c.ok('[key client] is not offered', !names(b).some(x => x.endsWith(M1.key)), names(b).slice(0, 6).join(' | ')); await ems.discard().catch(() => {});
}, {limit: 200});
await T.step(10, async c => {
  const tag = async () => api.find('Contact Tags', '', ['Name', 'Active'], {where: {'Name': N.old}}); const ind = (await api.find('Industries', '', ['Name'], {where: {'Name': M1.ind}}))[0];
  if (!(await tag()).length) c.saved('tag', await ems.create('Contact Tags', {'Name': N.old}, 'Contact Tags'));
  const t = (await tag())[0]; if (t.Active !== 'off') { await ems.open('Contact Tags', t._rowid, 'Contact Tags'); await ems.fill({'Active': 'off'}); c.saved('tag off', await ems.save()); }
  try { if ((await api.get('Industries', ind._rowid, ['Active'])).Active !== 'off') { await ems.open('Industries', ind._rowid, 'Industries'); await ems.fill({'Active': 'off'}); c.saved('industry off', await ems.save()); }
    await c.until('Contact Tags', t._rowid, {'Active': 'off'}, 30); await c.until('Industries', ind._rowid, {'Active': 'off'}, 30);
    for (const [ws, word] of [['Contact Tags', N.old], ['Industries', M1.ind]]) { await ems.list(ws, 'Archived'); await ems.listRows(word); await sleep(2500); c.ok(`${word} in Archived of ${ws}`, (await ems.page.locator('body').innerText()).includes(word), 'not found'); }
    await ems.startNew('Contacts', 'Contacts'); ems.pickWait = 6000; const o = await Till.offers('Tags', N.old), s = await Till.offers('Tags', M1.seg), i = await Till.offers('Industry', M1.ind); ems.pickWait = 25000;
    c.ok('[old label] not offered', !(o || []).some(x => String(x).includes(N.old)), String(o).slice(0, 150)); c.ok('[segment] offered', (s || []).some(x => String(x).includes(M1.seg)), String(s).slice(0, 150)); c.ok('[crafts] not offered', !(i || []).some(x => String(x).includes(M1.ind)), String(i).slice(0, 150)); await ems.cancelNew();
  } finally { ems.pickWait = 25000; await ems.cancelNew().catch(() => {}); await ems.open('Industries', ind._rowid, 'Archived'); await ems.fill({'Active': 'on'}); await ems.save(); }
  await c.until('Industries', ind._rowid, {'Active': 'on'}, 30); await ems.startNew('Contacts', 'Contacts'); const i2 = await Till.offers('Industry', M1.ind); c.ok('[crafts] offered again', (i2 || []).some(x => String(x).includes(M1.ind)), String(i2).slice(0, 150)); await ems.cancelNew();
}, {limit: 235});
