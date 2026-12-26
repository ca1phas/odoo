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
