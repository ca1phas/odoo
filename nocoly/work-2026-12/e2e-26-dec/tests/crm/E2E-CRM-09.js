// ═══ part 1
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const g = async (ws, id, f) => api.get(ws, id, f);
const handles = async table => (await ems.rowHeads(table)).filter({ has: ems.page.locator('.open') }).count();
const addLine = async (table, v) => { const { loc, c } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); await ems.idle(500, 5000); const n0 = await handles(table); await loc.locator('.addRowByLine').first().click(); for (let t = 0; t < 40 && await handles(table) <= n0; t++) await sleep(300); await ems.openRow(table, 'last'); const back = await ems.fill(v, { ws: c.dataSource }); await ems.closeRow(); return back; };
const searchIn = async (ws, view, word) => { const p = ems.page; await ems.list(ws, view); await sleep(800); if (!(await p.locator('.inputCon input:visible').count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); } await p.locator('.inputCon input:visible').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(800); };
const listed = async (ws, view, word) => { await searchIn(ws, view, word); const r = await ems.listRows(); return Array.isArray(r) ? r.filter(x => Object.values(x).includes(word)).length : -1; };
// the board Pipeline after a search: {columns: [titles in order], at: the column of the card with this title}
const board = async (word, view = 'Pipeline') => { await searchIn('Leads', view, word); const cols = ems.page.locator('.boardDataRecordListWrap'), out = { columns: [], at: '' }; for (let k = 0; k < await cols.count(); k++) { const w = cols.nth(k); await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(600); const t = (await w.locator('.boardTitleWrap').first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim().replace(/ \d+$/, ''); out.columns.push(t); if ((await w.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title') || e.innerText.trim()))).includes(word)) out.at += t; } return out; };
const between = (c, label, cols, stage) => { const i = cols.indexOf(stage), a = cols.indexOf('Proposition'), w = cols.indexOf('Won'); c.ok(label, a >= 0 && i > a && w > i, cols.join(' | ')); };
const stageActive = async () => /1|on/.test((await g('Stages', T.need('stage'), ['Active'])).Active);
const setStage = async name => { await ems.open('Leads', T.need('deal')); await ems.fill({ 'Stage': name }); const r = await ems.save(); return r; };
S.names = S.names || { south: T.name('South'), north: T.name('North'), stage: T.name('Negotiation'), cust: T.name('Desk Customer'), deal: T.name('reception desk'), service: T.name('desk service') }; const N = S.names;
await T.step(1, async c => {
  for (const k of ['south', 'north']) if (!S[k]) { const r = await ems.create('Sales Teams', { 'Sales Team': N[k] }, 'Sales Teams'); c.saved('team ' + k, r); S[k] = r.rowId; }
  if (!S.stage) { const r = await ems.create('Stages', { 'Stage Name': N.stage, 'Sales Teams': [N.south], 'Sequence': 4, 'Days to rot': 5, 'Requirements': 'The customer has the final price' }, 'Stages'); c.saved('stage', r); S.stage = r.rowId; }
  await c.rec('Stages', S.stage, { 'Stage Name': N.stage, 'Sequence': 4, 'Days to rot': 5, 'Active': /1|on/ });
  await ems.list('Stages', 'Stages'); const l = (await ems.listRows()).map(r => r['Stage Name']); between(c, 'listed between Proposition and Won', l, N.stage);
  await ems.list('Leads', 'Pipeline'); await sleep(2500); const cols = (await ems.page.locator('.boardDataRecordListWrap .boardTitleWrap').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim().replace(/ \d+$/, '')); between(c, 'column between Proposition and Won', cols, N.stage);
}, { limit: 240 });
await T.step(2, async c => {
  await ems.open('Stages', T.need('stage')); const r = await ems.edit('Stages', S.stage, { 'Days to rot': -1 }); const e = await ems.formErrors(); c.refused('-1 days', r); c.ok('message at the field', e.length > 0 || (r.errors || []).length > 0, [e, r.errors, r.messages]); await ems.discard(); await c.rec('Stages', S.stage, { 'Days to rot': 5 });
});
await T.step(3, async c => {
  await ems.startNew('Leads', 'My Pipeline');
  for (const [k, want] of [['south', true], ['north', false]]) { await ems.tab('Extra Info'); await ems.fill({ 'Sales Team': N[k] }); await ems.idle(700, 6000); await sleep(1500); const o = await Till.offers('Stage', ''); c.eq(`with ${k}: Negotiation offered`, o.some(x => x.includes(N.stage)), want); c.ok(`with ${k}: common stages offered`, ['New', 'Qualified', 'Proposition', 'Won'].every(s => o.some(x => x === s)), o.join(' | ')); }
  await ems.cancelNew();
});
await T.step(4, async c => {
  if (!S.cust) { const r = await ems.create('Contacts', { 'Name': N.cust }, 'Contacts'); c.saved('customer', r); S.cust = r.rowId; }
  if (!S.deal) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N.deal, 'Contact': N.cust, 'Expected Revenue': 2400 }); await ems.tab('Extra Info'); await ems.fill({ 'Sales Team': N.south }); const r = await ems.submit(); c.saved('opportunity', r); S.deal = r.rowId; }
  await c.until('Leads', S.deal, { 'Sales Team': N.south, 'Stage': 'New' }, 60);
  const p0 = (await g('Leads', S.deal, ['Probability'])).Probability;
  if ((await g('Leads', S.deal, ['Stage'])).Stage === 'New') {
    await searchIn('Leads', 'Pipeline', N.deal); const cols = ems.page.locator('.boardDataRecordListWrap'), col = n => cols.filter({ has: ems.page.locator('.boardTitleWrap', { hasText: new RegExp('^\\s*' + n + '(\\s*\\d+)?\\s*$') }) }).first();
    const card = col('New').locator('.boardDataRecordItemWrap').first(); await card.waitFor({ timeout: 15000 }); const to = col('Qualified'); const a = await card.boundingBox(), b = await to.boundingBox();
    await ems.page.mouse.move(a.x + 40, a.y + 15); await ems.page.mouse.down(); for (let i = 1; i <= 15; i++) { await ems.page.mouse.move(a.x + 40 + (b.x + 80 - a.x - 40) * i / 15, a.y + 15 + (b.y + 120 - a.y - 15) * i / 15); await sleep(60); } await sleep(500); await ems.page.mouse.up(); await ems.idle(900, 9000); await sleep(1500);
  }
  await c.until('Leads', S.deal, { 'Stage': 'Qualified' }, 40); await ems.page.reload(); await sleep(4000); const v = await board(N.deal); c.eq('card after reload', v.at, 'Qualified'); await sleep(8000); await c.rec('Leads', S.deal, { 'Stage': 'Qualified', 'Probability': p0 }); c.saw('probability ' + p0);
}, { limit: 240 });
