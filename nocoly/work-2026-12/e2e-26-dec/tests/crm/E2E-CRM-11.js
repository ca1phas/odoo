// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const g = async (ws, k, f) => api.get(ws, T.need(k), f);
const searchIn = async (ws, view, word) => { const p = ems.page; await ems.list(ws, view); await sleep(800); if (!(await p.locator('.inputCon input:visible').count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); } await p.locator('.inputCon input:visible').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(800); };
const listed = async (ws, view, word) => { await searchIn(ws, view, word); const r = await ems.listRows(); return Array.isArray(r) ? r.filter(x => Object.values(x).includes(word)).length : -1; };
S.names = S.names || { campaign: T.name('Year-end fair'), medium: T.name('Fair booth'), source: T.name('Fair visitor'), tag: T.name('Fair lead'), plan: T.name('Quarterly'), team: T.name('Fair team'), cust: T.name('Fair Customer'), small: T.name('fair deal small'), big: T.name('fair deal big'), wrong: T.name('typed wrong') }; const N = S.names;
// [key, worksheet, view, name field, other values]
const LISTS = [['campaign', 'Campaigns', 'Campaigns', 'Campaign Name', { 'Responsible': 'Boon Hong Chai (Travis)' }], ['medium', 'Mediums', 'Mediums', 'Medium Name', {}], ['source', 'Sources', 'Sources', 'Source Name', {}], ['tag', 'CRM Tags', 'CRM Tags', 'Tag Name', { 'Color': 'Blue' }], ['plan', 'Recurring Plans', 'All Recurring Plans', 'Plan Name', { '# Months': 3 }], ['team', 'Sales Teams', 'Sales Teams', 'Sales Team', {}]];
await T.step(1, async c => {
  for (const [k, ws, view, f, more] of LISTS) { if (!S[k]) { const r = await ems.create(ws, { [f]: N[k], ...more }, view); c.saved(k, r); S[k] = r.rowId; } await c.rec(ws, S[k], { [f]: N[k], ...(k === 'plan' ? { '# Months': 3 } : {}), ...(k === 'tag' ? { 'Color': 'Blue' } : {}), ...(k === 'campaign' ? { 'Responsible': /Boon Hong Chai/ } : {}) }); c.eq(`${k} listed`, await listed(ws, view, N[k]), 1); }
}, { limit: 290 });
await T.step(2, async c => {
  for (const [k, ws, view, f, more] of LISTS.slice(0, 4)) { await ems.startNew(ws, view); await ems.fill({ [f]: N[k], ...more }); const r = await ems.submit(); const e = await ems.formErrors(); c.refused(`second ${k}`, r); c.ok(`${k}: message at the name`, e.concat(r.errors || []).some(x => String(x).includes(f)), [e, r.errors, r.messages]); await ems.cancelNew(); c.eq(`${k}: stands once`, await listed(ws, view, N[k]), 1); }
  await ems.open('Recurring Plans', T.need('plan')); const r = await ems.edit('Recurring Plans', S.plan, { '# Months': -3 }); const e = await ems.formErrors(); c.refused('-3 months', r); c.ok('message at the field', e.concat(r.errors || []).some(x => /# Months/.test(x)), [e, r.errors, r.messages]); await ems.discard(); await c.rec('Recurring Plans', S.plan, { '# Months': 3 });
}, { limit: 290 });
await T.step(3, async c => {
  if (!S.cust) { const r = await ems.create('Contacts', { 'Name': N.cust }, 'Contacts'); c.saved('customer', r); S.cust = r.rowId; }
  for (const [k, rev] of [['small', 4000], ['big', 6000]]) { if (!S[k]) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N[k], 'Contact': N.cust, 'Expected Revenue': rev, 'Tags': [N.tag] }); await ems.tab('Extra Info'); await ems.fill({ 'Campaign': N.campaign, 'Medium': N.medium, 'Source': N.source, 'Sales Team': N.team }); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; }
    await c.until('Leads', S[k], { 'Expected Revenue': rev, 'Contact': N.cust, 'Tags': N.tag, 'Campaign': N.campaign, 'Medium': N.medium, 'Source': N.source, 'Sales Team': N.team }, 60); }
}, { limit: 240 });
await T.step(4, async c => {
  if (!S.order) { await ems.open('Leads', T.need('big')); await press(c, 'New Quotation'); }
  let o = []; for (let t = 0; t < 40 && !o.length; t++) { o = await api.related('Leads', S.big, 'Orders', ['Number']); if (!o.length) await sleep(2000); } S.order = o[0] && o[0]._rowid; T.need('order');
  await c.until('Orders', S.order, { 'Status': 'Quotation', 'Campaign': N.campaign, 'Medium': N.medium, 'Source': N.source, 'Tags': N.tag, 'Sales Teams': N.team, 'Opportunity': N.big, 'Customer': N.cust }, 60);
  await sleep(3000); await ems.open('Orders', S.order); await ems.tab('Other Info'); await sleep(800); await c.form({ 'Campaign': N.campaign, 'Medium': N.medium, 'Source': N.source, 'Sales Teams': N.team });
}, { limit: 240 });

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const g = async (ws, k, f) => api.get(ws, T.need(k), f);
const searchIn = async (ws, view, word) => { const p = ems.page; await ems.list(ws, view); await sleep(800); if (!(await p.locator('.inputCon input:visible').count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); } await p.locator('.inputCon input:visible').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(800); };
const listed = async (ws, view, word) => { await searchIn(ws, view, word); const r = await ems.listRows(); return Array.isArray(r) ? r.filter(x => Object.values(x).includes(word)).length : -1; };
S.names = S.names || { campaign: T.name('Year-end fair'), medium: T.name('Fair booth'), source: T.name('Fair visitor'), tag: T.name('Fair lead'), plan: T.name('Quarterly'), team: T.name('Fair team'), cust: T.name('Fair Customer'), small: T.name('fair deal small'), big: T.name('fair deal big'), wrong: T.name('typed wrong') }; const N = S.names;
// [key, worksheet, view, name field, other values]
const LISTS = [['campaign', 'Campaigns', 'Campaigns', 'Campaign Name', { 'Responsible': 'Boon Hong Chai (Travis)' }], ['medium', 'Mediums', 'Mediums', 'Medium Name', {}], ['source', 'Sources', 'Sources', 'Source Name', {}], ['tag', 'CRM Tags', 'CRM Tags', 'Tag Name', { 'Color': 'Blue' }], ['plan', 'Recurring Plans', 'All Recurring Plans', 'Plan Name', { '# Months': 3 }], ['team', 'Sales Teams', 'Sales Teams', 'Sales Team', {}]];
const BASE_APP = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398e292b4a9e0865a703/';
const FOUR = [['Pipeline by campaign', 'campaign'], ['Pipeline by source', 'source'], ['Pipeline by medium', 'medium'], ['Pipeline by sales team', 'team']];
const scroll = async () => { for (let i = 0; i < 6; i++) { await ems.page.mouse.move(900, 600); await ems.page.mouse.wheel(0, 900); await sleep(900); } };
// the four tables of Pipeline Analysis with the filter Created set to `created` ('' = not set): {campaign: {label: [deals, revenue]} of December 2026, …}
const tables = async (created, shot) => { const p = ems.page, got = {}; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } };
  p.on('response', h); try { await ems.go(BASE_APP + '6b2bab9612653931378f72cc', true); await p.locator('.hap-select-placeholder').first().waitFor({ timeout: 30000 }); await sleep(3000);
    if (created) { const b = await p.locator('.hap-select-placeholder').first().boundingBox(); for (const k of Object.keys(got)) delete got[k]; await p.mouse.click(b.x + 100, b.y + b.height / 2); await sleep(900); await p.locator('[class*=option]:visible').filter({ hasText: new RegExp('^\\s*' + created + '\\s*$') }).first().click(); await sleep(3000); }
    await scroll(); for (let i = 0; i < 40 && !FOUR.every(([n]) => got[n]); i++) await sleep(700); if (shot) await ems.shot(shot); } finally { p.off('response', h); }
  const out = {}; for (const [n, k] of FOUR) { const d = got[n]; if (!d) throw new Error('the page gave no ' + n); const f = Object.keys((d.data.x || [])[0] || {})[0], ids = f ? d.data.x[0][f] : [], names = (d.valueMap || {})[f] || {}; const rev = d.yaxisList.find(y => /expected revenue/i.test(y.controlName + ' ' + (y.rename || ''))).controlId; out[k] = {};
    for (const [t, at] of [['record_count', 0], [rev, 1]]) { const row = d.data.data.find(r => r.t_id === t && !r.summary_col && r.y[0] === '2026/12'); ids.forEach((id, i) => { if (row && row.data[i]) { const l = names[id] || id; (out[k][l] = out[k][l] || [0, 0])[at] = row.data[i]; } }); } } return out; };
const lines = (c, t, want, label) => { for (const [, k] of FOUR) { const v = t[k][N[k]]; c.eq(`${label}${N[k]}`, v ? v.join(' / ') : 'no line', want); } };
// choose in a filter box above a list, then click beside it
const pickFilter = async (placeholder, name) => { const p = ems.page; const b = await p.getByText(placeholder, { exact: true }).first().boundingBox(); await p.mouse.click(b.x + 60, b.y + b.height / 2); await sleep(800); await p.keyboard.type(name); await sleep(2500); await p.getByText(name, { exact: true }).last().click(); await sleep(800); await p.mouse.click(700, 22); await sleep(3500); };
const offeredNew = async () => { await ems.startNew('Leads', 'My Pipeline'); await ems.tab('Extra Info'); const o = {}; for (const [f, k] of [['Campaign', 'campaign'], ['Medium', 'medium'], ['Source', 'source']]) o[k] = (await Till.offers(f, N[k])).some(x => x.includes(N[k])); await ems.cancelNew(); return o; };
const active = async (ws, k) => /1|on/.test((await g(ws, k, ['Active'])).Active);
await T.step(5, async c => { lines(c, await tables('', 'CRM-11-5-tables'), '2 / 10000', ''); }, { limit: 150 });
await T.step(6, async c => {
  const a = await tables('Last Month'); lines(c, a, 'no line', 'last month: '); const b = await tables('This Month'); lines(c, b, '2 / 10000', 'this month: '); lines(c, await tables(''), '2 / 10000', 'cleared: ');
}, { limit: 280 });
await T.step(7, async c => {
  const p = ems.page, mine = async () => (await ems.listRows()).filter(r => r.Opportunity).map(r => r.Opportunity);
  await ems.list('Leads', 'All Opportunities'); await sleep(2500); await pickFilter('Select a sales team', N.team); let l = await mine(); c.eq('with the team: rows', l.sort().join(' | '), [N.big, N.small].sort().join(' | ')); c.eq('a Query button', await p.getByText('Query', { exact: true }).count(), 0);
  await p.locator('input[placeholder="Min"]').first().fill('5000'); await p.locator('input[placeholder="Max"]').first().fill('7000'); await p.mouse.click(700, 22); await sleep(3500); l = await mine(); c.eq('with the amount: rows', l.join(' | '), N.big); await ems.shot('CRM-11-7-filtered');
  await p.locator('input[placeholder="Min"]').first().fill(''); await p.locator('input[placeholder="Max"]').first().fill(''); const x = p.locator('.hap-select-selection-item-remove:visible, .hap-select-selection-item [class*=close]:visible').first(); await x.click(); await p.mouse.click(700, 22); await sleep(3500); c.ok('cleared: all come back', (await mine()).length > 2, (await mine()).length);
}, { limit: 180 });
await T.step(8, async c => {
  const p = ems.page; let tiles = {}; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null), v = j && j.data && j.data.map && j.data.map[0]; if (j && j.data && j.data.name) tiles[j.data.name] = v ? Number(v.value.reduce((s, x) => s + Number(x.v || 0), 0)) : 0; } };
  p.on('response', h); try { await ems.go(BASE_APP + '6ab3ab4e2606f8c886a7e811', true); for (let i = 0; i < 40 && Object.keys(tiles).length < 5; i++) await sleep(700); await sleep(1500);
    const before = { ...tiles }; tiles = {}; await pickFilter('Select a sales team', N.team); await sleep(5000); const shown = { ...before, ...tiles }; await ems.shot('CRM-11-8-page');
    const cards = await p.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); c.eq('board: cards of the team', cards.sort().join(' | '), [N.big, N.small].sort().join(' | '));
    for (const [k, w] of [['Open Opportunities', 2], ['New', 2], ['New Opportunities', 2], ['Proposition', 0], ['Won', 0]]) c.eq(`tile ${k} with the team chosen`, shown[k], w);
  } finally { p.off('response', h); }
}, { limit: 150 });
await T.step(9, async c => {
  if ((await g('Leads', 'small', ['Status'])).Status !== 'Lost') { await ems.open('Leads', S.small); await press(c, 'Lost'); } await c.until('Leads', S.small, { 'Status': 'Lost' }, 60);
  lines(c, await tables(''), '1 / 6000', '');
}, { limit: 240 });

// ═══ part 3
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const g = async (ws, k, f) => api.get(ws, T.need(k), f);
const searchIn = async (ws, view, word) => { const p = ems.page; await ems.list(ws, view); await sleep(800); if (!(await p.locator('.inputCon input:visible').count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); } await p.locator('.inputCon input:visible').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(800); };
const listed = async (ws, view, word) => { await searchIn(ws, view, word); const r = await ems.listRows(); return Array.isArray(r) ? r.filter(x => Object.values(x).includes(word)).length : -1; };
S.names = S.names || { campaign: T.name('Year-end fair'), medium: T.name('Fair booth'), source: T.name('Fair visitor'), tag: T.name('Fair lead'), plan: T.name('Quarterly'), team: T.name('Fair team'), cust: T.name('Fair Customer'), small: T.name('fair deal small'), big: T.name('fair deal big'), wrong: T.name('typed wrong') }; const N = S.names;
// [key, worksheet, view, name field, other values]
const LISTS = [['campaign', 'Campaigns', 'Campaigns', 'Campaign Name', { 'Responsible': 'Boon Hong Chai (Travis)' }], ['medium', 'Mediums', 'Mediums', 'Medium Name', {}], ['source', 'Sources', 'Sources', 'Source Name', {}], ['tag', 'CRM Tags', 'CRM Tags', 'Tag Name', { 'Color': 'Blue' }], ['plan', 'Recurring Plans', 'All Recurring Plans', 'Plan Name', { '# Months': 3 }], ['team', 'Sales Teams', 'Sales Teams', 'Sales Team', {}]];
const BASE_APP = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398e292b4a9e0865a703/';
const FOUR = [['Pipeline by campaign', 'campaign'], ['Pipeline by source', 'source'], ['Pipeline by medium', 'medium'], ['Pipeline by sales team', 'team']];
const scroll = async () => { for (let i = 0; i < 6; i++) { await ems.page.mouse.move(900, 600); await ems.page.mouse.wheel(0, 900); await sleep(900); } };
// the four tables of Pipeline Analysis with the filter Created set to `created` ('' = not set): {campaign: {label: [deals, revenue]} of December 2026, …}
const tables = async (created, shot) => { const p = ems.page, got = {}; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } };
  p.on('response', h); try { await ems.go(BASE_APP + '6b2bab9612653931378f72cc', true); await p.locator('.hap-select-placeholder').first().waitFor({ timeout: 30000 }); await sleep(3000);
    if (created) { const b = await p.locator('.hap-select-placeholder').first().boundingBox(); for (const k of Object.keys(got)) delete got[k]; await p.mouse.click(b.x + 100, b.y + b.height / 2); await sleep(900); await p.locator('[class*=option]:visible').filter({ hasText: new RegExp('^\\s*' + created + '\\s*$') }).first().click(); await sleep(3000); }
    await scroll(); for (let i = 0; i < 40 && !FOUR.every(([n]) => got[n]); i++) await sleep(700); if (shot) await ems.shot(shot); } finally { p.off('response', h); }
  const out = {}; for (const [n, k] of FOUR) { const d = got[n]; if (!d) throw new Error('the page gave no ' + n); const f = Object.keys((d.data.x || [])[0] || {})[0], ids = f ? d.data.x[0][f] : [], names = (d.valueMap || {})[f] || {}; const rev = d.yaxisList.find(y => /expected revenue/i.test(y.controlName + ' ' + (y.rename || ''))).controlId; out[k] = {};
    for (const [t, at] of [['record_count', 0], [rev, 1]]) { const row = d.data.data.find(r => r.t_id === t && !r.summary_col && r.y[0] === '2026/12'); ids.forEach((id, i) => { if (row && row.data[i]) { const l = names[id] || id; (out[k][l] = out[k][l] || [0, 0])[at] = row.data[i]; } }); } } return out; };
const lines = (c, t, want, label) => { for (const [, k] of FOUR) { const v = t[k][N[k]]; c.eq(`${label}${N[k]}`, v ? v.join(' / ') : 'no line', want); } };
// choose in a filter box above a list, then click beside it
const pickFilter = async (placeholder, name) => { const p = ems.page; const b = await p.getByText(placeholder, { exact: true }).first().boundingBox(); await p.mouse.click(b.x + 60, b.y + b.height / 2); await sleep(800); await p.keyboard.type(name); await sleep(2500); await p.getByText(name, { exact: true }).last().click(); await sleep(800); await p.mouse.click(700, 22); await sleep(3500); };
const offeredNew = async () => { await ems.startNew('Leads', 'My Pipeline'); await ems.tab('Extra Info'); const o = {}; for (const [f, k] of [['Campaign', 'campaign'], ['Medium', 'medium'], ['Source', 'source']]) o[k] = (await Till.offers(f, N[k])).some(x => x.includes(N[k])); await ems.cancelNew(); return o; };
const active = async (ws, k) => /1|on/.test((await g(ws, k, ['Active'])).Active);
const FOURA = ['campaign', 'medium', 'source', 'plan'], META = Object.fromEntries(LISTS.map(([k, ws, view]) => [k, [ws, view]]));
const openButtons = async k => { await ems.open(META[k][0], S[k], 'Archived'); return (await ems.buttons()).map(b => b.name).join(', '); };
await T.step(10, async c => {
  for (const k of FOURA) { const [ws, view] = META[k]; if (await active(ws, k)) { await ems.open(ws, S[k]); const p = await ems.press('Archive'); c.saved(`Archive ${k}`, p); c.ok(`${k}: asked first`, !!p.window, p.window || 'no window'); }
    await c.until(ws, S[k], { 'Active': /^(0|off)?$/i }, 60); c.eq(`${k} gone from its list`, await listed(ws, view, N[k]), 0); c.eq(`${k} under Archived`, await listed(ws, 'Archived', N[k]), 1); c.eq(`${k}: buttons`, await openButtons(k), 'Unarchive'); }
  const o = await offeredNew(); for (const k of ['campaign', 'medium', 'source']) c.eq(`${k} offered on a new deal`, o[k], false);
  await ems.open('Leads', T.need('big')); await ems.tab('Extra Info'); await sleep(800); await c.form({ 'Campaign': N.campaign, 'Medium': N.medium, 'Source': N.source });
}, { limit: 290 });
await T.step(11, async c => {
  for (const k of FOURA) { const [ws, view] = META[k]; T.need(k); if (!(await active(ws, k))) { await ems.open(ws, S[k], 'Archived'); await press(c, 'Unarchive'); } await c.until(ws, S[k], { 'Active': /1|on/ }, 60); c.eq(`${k} back in its list`, await listed(ws, view, N[k]), 1); }
  const o = await offeredNew(); for (const k of ['campaign', 'medium', 'source']) c.eq(`${k} offered again`, o[k], true);
}, { limit: 290 });
await T.step(12, async c => {
  const p = ems.page, menu = async (ws, view, word, id) => { await searchIn(ws, view, word); const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.hover(); await h.locator('.moreOperate').click(); await sleep(800); return p.locator('.hap-dropdown:visible li[role=menuitem], .ming.Menu:visible .MenuItem'); };
  if (!S.wrong) { const r = await ems.create('CRM Tags', { 'Tag Name': N.wrong }, 'CRM Tags'); c.saved('tag typed wrong', r); S.wrong = r.rowId; }
  if (!(await api.get('CRM Tags', S.wrong, ['Tag Name'])).missing) { const items = await menu('CRM Tags', 'CRM Tags', N.wrong, S.wrong); await items.filter({ hasText: /^\s*Delete\s*$/ }).last().click(); const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({ timeout: 8000 }).catch(() => {}); const t = (await w.innerText().catch(() => '')).replace(/\s+/g, ' '); c.ok('asks before deleting', /delete/i.test(t), t.slice(0, 160)); await w.locator('button').filter({ hasText: /^\s*(Delete|Confirm|OK)\s*$/ }).last().click(); await ems.idle(900, 8000); }
  c.eq('tag typed wrong in the list', await listed('CRM Tags', 'CRM Tags', N.wrong), 0); c.eq('tag Fair lead still there', await listed('CRM Tags', 'CRM Tags', N.tag), 1);
  const items = await menu('Campaigns', 'Campaigns', N.campaign, T.need('campaign')); const all = (await items.allInnerTexts()).map(x => x.trim()); c.ok('the row menu of the campaign opens', all.length > 0, all.join(', ')); c.ok('no Delete on a campaign', !all.some(x => /^Delete/.test(x)), all.join(', ')); await p.keyboard.press('Escape');
}, { limit: 240 });
await T.step(13, async c => {
  if ((await g('Leads', 'big', ['Status'])).Status !== 'Lost') { await ems.open('Leads', S.big); await press(c, 'Lost'); } await c.until('Leads', S.big, { 'Status': 'Lost', 'Lost Reason': '' }, 60);
  for (const k of [...FOURA, 'team']) { const [ws] = META[k]; T.need(k); if (await active(ws, k)) { await ems.open(ws, S[k]); await press(c, 'Archive'); } await c.until(ws, S[k], { 'Active': /^(0|off)?$/i }, 60); c.eq(`${k} under Archived`, await listed(ws, 'Archived', N[k]), 1); }
  await searchIn('Leads', 'Pipeline', T.name('fair deal')); const left = await ems.page.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); c.eq('deals of this flow on Pipeline', left.join(' | '), '');
}, { limit: 290 });
