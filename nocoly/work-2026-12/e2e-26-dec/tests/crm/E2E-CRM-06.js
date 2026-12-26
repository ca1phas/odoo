// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const shut = async () => { const p = ems.page, b = p.locator('.hap-modal:visible button, .mdModal:visible button').filter({ hasText: /^\s*Cancel\s*$/ }).last(); if (await b.count()) await b.click(); else await p.locator('.hap-modal:visible .hap-modal-close').last().click(); await sleep(700); };
const cards = async (view, word) => { await ems.list('Leads', view); const p = ems.page; let i = p.locator('.inputCon input:visible').first(); if (!(await i.count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); i = p.locator('.inputCon input:visible').first(); } await i.fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(900);
  return p.evaluate(() => [...document.querySelectorAll('.boardDataRecordListWrap')].flatMap(w => { const t = ((w.querySelector('.boardTitleWrap') || {}).innerText || '').replace(/\s+/g, ' ').trim().replace(/ \d+$/, ''); return [...w.querySelectorAll('.boardDataRecordItemWrap')].map(e => ({ col: t, title: (e.querySelector('.titleText') || e).getAttribute('title') || '' })); })); };
const inList = async (view, word) => { await ems.list('Leads', view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length; };
// where the deal stands: {My Pipeline: column or '', Pipeline, Forecast, All Opportunities: n, Lost: n}
const places = async (word, views = ['My Pipeline', 'Pipeline', 'Forecast']) => { const o = {}; for (const v of views) o[v] = (await cards(v, word)).filter(x => x.title === word).map(x => x.col).join(','); o['All Opportunities'] = await inList('All Opportunities', word); o.Lost = await inList('Lost', word); return o; };
// the table Lost by reason of the page Pipeline Analysis: {reason: {month: number of deals}}
const lostBy = async shot => { let d; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name === 'Lost by reason') d = j.data; } }; ems.page.on('response', h);
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398e292b4a9e0865a703/6b2bab9612653931378f72cc', true); for (let i = 0; i < 60 && !d; i++) await sleep(500); await sleep(1500); ems.page.off('response', h); if (!d) throw new Error('the page gave no Lost by reason'); if (shot) await ems.shot(shot);
  const cols = Object.values(d.data.x[0] || {})[0] || [], o = {}; for (const row of d.data.data) if (row.t_id === 'record_count' && !row.summary_col) cols.forEach((n, i) => { if (row.data[i]) (o[n] = o[n] || {})[row.y[0]] = row.data[i]; }); return o; };
const month = T.day(0).slice(0, 7).replace('-', '/');
S.names = S.names || { reason: T.name('Chose a competitor'), opp: T.name('meeting room tables'), company: T.name('Table Trading'), shelf: T.name('small shelf'), shelfCo: T.name('Shelf Trading') }; const N = S.names;
await T.step(1, async c => {
  if (!S.reason) { const r = await ems.create('Lost Reasons', { 'Description': N.reason }, 'Lost Reasons'); c.saved('reason', r); S.reason = r.rowId; }
  await c.rec('Lost Reasons', S.reason, { 'Description': N.reason, 'Active': /1|on|true/ });
  await ems.list('Lost Reasons', 'Lost Reasons'); const l = await ems.listRows(N.reason); c.has('reason listed', l, N.reason);
  if (!S.opp) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N.opp, 'Company Name': N.company, 'Expected Revenue': 3500, 'Expected Closing': T.day(45) }); const r = await ems.submit(); c.saved('opportunity', r); S.opp = r.rowId; }
  await ems.open('Leads', S.opp); if (!/Proposition$/.test((await api.get('Leads', S.opp, ['Stage']))['Stage'])) await press(c, 'Proposition');
  await c.until('Leads', S.opp, { 'Stage': /Proposition$/, 'Probability': 70, 'Prorated Revenue': 2450 }, 60);
}, { limit: 180 });
await T.step(2, async c => {
  await ems.open('Leads', T.need('opp')); const p = await ems.press('Lost', { confirm: false }); c.has('window asks reason', p.window, 'Lost Reason'); c.has('window asks note', p.window, 'Closing Note'); await shut(); await sleep(6000);
  await c.rec('Leads', S.opp, { 'Stage': /Proposition$/, 'Probability': 70, 'Active': /1|on/, 'Lost Reason': '' }); await ems.reload(); await c.form({ 'Stage': /Proposition$/, 'Probability': 70 });
});
await T.step(3, async c => {
  await ems.open('Leads', T.need('opp'));
  if (!(await api.get('Leads', S.opp, ['Lost Reason']))['Lost Reason']) await press(c, 'Lost', { fill: { 'Lost Reason': N.reason, 'Closing Note': '10 % cheaper, delivery in one week' } });
  await c.until('Leads', S.opp, { 'Probability': 0, 'Lost Reason': N.reason, 'Closing Note': '10 % cheaper, delivery in one week', 'Status': 'Lost' }, 60);
  const w = await places(N.opp); c.eq('Lost view', w.Lost, 1); for (const v of ['My Pipeline', 'Pipeline', 'Forecast']) c.eq(v, w[v], ''); c.eq('All Opportunities', w['All Opportunities'], 0);
}, { limit: 240 });
await T.step(4, async c => {
  await ems.open('Leads', T.need('opp'), 'Lost'); const b = await names(); c.saw('buttons on the lost deal: ' + b.join(', '));
  for (const x of ['Won', 'Lost', 'New', 'Qualified', 'Proposition', 'New Quotation…', 'New Quotation']) c.ok(x + ' not offered', !b.includes(x), b.join(', '));
  c.ok('Restore offered', b.includes('Restore'), b.join(', '));
  for (const f of ['Stage', 'Probability']) { const s = await ems.state(f); c.ok(f + ' greyed', !!s.readonly, JSON.stringify(s)); }
  await ems.shot('CRM-06-4-lost');
});
await T.step(5, async c => {
  await ems.startNew('Orders', 'Quotations & Orders'); await ems.tab('Other Info');
  const all = await Till.offers('Opportunity', ''); c.ok('the picker offers deals', all.length > 0 && !/No matching/.test(all[0]), all.length);
  const o = await Till.offers('Opportunity', N.opp); c.ok('lost deal not offered', !o.some(x => x.includes(N.opp)), o.slice(0, 5)); await ems.cancelNew();
});
