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
  await ems.list('Leads', 'Pipeline'); let cols = []; for (let i = 0; i < 45 && !cols.includes(N.stage); i++) { if (i && i % 15 === 0) { await ems.reload(); await ems.list('Leads', 'Pipeline'); c.saw('the board did not yet have the new column: page reloaded'); } await sleep(1000); cols = (await ems.page.locator('.boardDataRecordListWrap .boardTitleWrap').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim().replace(/ \d+$/, '')); } between(c, 'column between Proposition and Won', cols, N.stage);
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

// ═══ part 2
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
const told = async since => { const run = process.mainModule.require('child_process').execFileSync; let out = ''; for (let i = 0; i < 16; i++) { out = run('python3', [L.ROOT + '/said.py', '--wf', '6b2e1f2bfde3866cd8d10287', '--since', since, '--steps'], { cwd: L.ROOT }).toString(); if (/still has opportunities/.test(out)) break; await sleep(5000); } return out.trim().slice(-500); };
await T.step(5, async c => {
  if ((await g('Leads', T.need('deal'), ['Stage'])).Stage !== N.stage) c.saved('stage on the form', await setStage(N.stage));
  await c.until('Leads', S.deal, { 'Stage': N.stage }, 40); const b = await board(N.deal); c.eq('card', b.at, N.stage);
  const since = new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' '); await ems.open('Stages', T.need('stage')); await ems.press('Archive');
  c.has('told', await told(since), 'This stage still has opportunities, so it was not archived. Move them to another stage first, the lost ones too.'); await c.rec('Stages', S.stage, { 'Active': /1|on/ });
}, { limit: 240 });
await T.step(6, async c => {
  await ems.open('Leads', T.need('deal')); await ems.tab('Extra Info'); if ((await g('Leads', S.deal, ['Sales Team']))['Sales Team'] !== N.north) { await ems.fill({ 'Sales Team': N.north }); c.saved('team', await ems.save()); }
  await c.until('Leads', S.deal, { 'Sales Team': N.north, 'Stage': 'New' }, 60); const b = await board(N.deal); c.eq('card', b.at, 'New');
}, { limit: 180 });
await T.step(7, async c => {
  const archive = async name => { if ((await stageActive()) !== (name === 'Archive')) return; await ems.open('Stages', S.stage, name === 'Archive' ? 'Stages' : 'Archived'); await press(c, name); };
  const cols = async () => (await board(N.deal)).columns;
  const offered = async () => { await ems.open('Leads', S.deal); const o = await Till.offers('Stage', ''); c.ok('the list of stages opens', o.includes('Qualified'), o.join(' | ')); return o.some(x => x.includes(N.stage)); };
  T.need('stage'); await archive('Archive'); await c.until('Stages', S.stage, { 'Active': /^(0|off)?$/i }, 60);
  c.eq('under Archived', await listed('Stages', 'Archived', N.stage), 1); c.eq('under Stages', await listed('Stages', 'Stages', N.stage), 0);
  c.eq('column on the board', (await cols()).includes(N.stage), false); c.eq('offered on the form', await offered(), false);
  await archive('Unarchive'); await c.until('Stages', S.stage, { 'Active': /1|on/ }, 60);
  between(c, 'back between Proposition and Won', await cols(), N.stage); c.eq('offered again for team North (stage is of South only)', await offered(), false);
  await archive('Archive'); await c.until('Stages', S.stage, { 'Active': /^(0|off)?$/i }, 60);
}, { limit: 290 });
await T.step(8, async c => {
  if (!/Won$/.test((await g('Leads', T.need('deal'), ['Stage'])).Stage)) c.saved('Won on the form', await setStage('Won'));
  await c.until('Leads', S.deal, { 'Stage': 'Won', 'Probability': 100, 'Status': 'Won', 'Closed On': new RegExp('^' + T.day(0)) }, 60);
  await ems.open('Leads', S.deal); const b = await names(); c.ok('Won and Lost not offered', !b.includes('Won') && !b.includes('Lost'), b.join(', '));
});
await T.step(9, async c => {
  if (!S.service) { await ems.startNew('Products', 'Products'); await ems.fill({ 'Name': N.service, 'Product Type': 'Service', 'Sales Price': 1000, 'Sales Taxes': ['8% S'] }); const r = await ems.submit(); c.saved('product', r); S.service = r.rowId; }
  await c.lines('Products', S.service, 'Variants', [{ 'Product': N.service }], { secs: 60 });
  await c.rec('Products', S.service, { 'Sales Taxes': '8% S', 'Sales Price': 1000 });
  if (!S.order) { await ems.open('Leads', T.need('deal')); await press(c, 'New Quotation'); }
  let rows = []; for (let t = 0; t < 45 && !rows.length; t++) { rows = await api.related('Leads', S.deal, 'Orders', ['Number']); if (!rows.length) await sleep(2000); } S.order = rows[0] && rows[0]._rowid; T.need('order');
  // the quotation is filled in by the app about 3 s after it appears: a person opens it later than that
  if ((await g('Orders', S.order, ['Status'])).Status !== 'Sales Order') await c.until('Orders', S.order, { 'Status': 'Quotation', 'Tax Mode': 'Tax Excluded', 'Quotation/Order Date': /\d/ }, 60); await sleep(3000);
  await ems.open('Orders', S.order);
  if (!(await api.related('Orders', S.order, 'Order Lines', ['Product'])).length) { await addLine('Order Lines', { 'Product': N.service, 'Quantity': 1 }); c.saved('line', await ems.save()); }
  await c.until('Orders', S.order, { 'Untaxed Amount': 1000, 'Tax': 80, 'Total': 1080 }, 60);
  if ((await g('Orders', S.order, ['Status'])).Status === 'Quotation') { await ems.open('Orders', S.order); await press(c, 'Confirm'); }
  await c.until('Orders', S.order, { 'Status': 'Sales Order' }, 90); await c.until('Leads', S.deal, { 'Sales Orders': 1, 'Sum of Orders': 1000, 'Expected Revenue': 2400 }, 90);
  await sleep(8000); await ems.open('Leads', S.deal); await c.form({ 'Sales Orders': 1, 'Sum of Orders': 1000, 'Expected Revenue': 2400 });
}, { limit: 290 });
await T.step(10, async c => {
  if ((await g('Orders', T.need('order'), ['Status'])).Status !== 'Cancelled') { await ems.open('Orders', S.order); await press(c, 'Cancel'); }
  await c.until('Orders', S.order, { 'Status': 'Cancelled' }, 90); await c.until('Leads', S.deal, { 'Sales Orders': x => !Number(x || 0), 'Sum of Orders': x => !Number(x || 0), 'Expected Revenue': 2400 }, 90);
}, { limit: 240 });
await T.step(11, async c => {
  if (!/Proposition$/.test((await g('Leads', T.need('deal'), ['Stage'])).Stage)) c.saved('Proposition on the form', await setStage('Proposition'));
  await c.until('Leads', S.deal, { 'Stage': 'Proposition', 'Status': 'Open', 'Closed On': '' }, 60); await ems.open('Leads', S.deal); const b = await names(); c.ok('Won and Lost offered', b.includes('Won') && b.includes('Lost'), b.join(', ')); c.saw('probability now ' + (await g('Leads', S.deal, ['Probability'])).Probability);
});
await T.step(12, async c => {
  if ((await g('Leads', T.need('deal'), ['Stage'])).Stage !== 'New') { await ems.open('Leads', S.deal); await press(c, 'New'); }
  await c.until('Leads', S.deal, { 'Stage': 'New', 'Probability': 10, 'Prorated Revenue': 240 }, 60);
});
await T.step(13, async c => {
  T.need('deal'); for (const [f, v, label] of [['Probability', 120, 'Probability 120'], ['Expected Revenue', -100, 'revenue -100'], ['Opportunity', '', 'empty name']]) {
    await ems.open('Leads', S.deal); const r = await ems.edit('Leads', S.deal, { [f]: v }); const e = await ems.formErrors(); c.refused(label, r); c.ok(label + ': message at the field', e.length > 0 || (r.errors || []).length > 0, [e, r.errors, r.messages]); await ems.discard(); }
  await c.rec('Leads', S.deal, { 'Probability': 10, 'Expected Revenue': 2400, 'Opportunity': N.deal });
}, { limit: 180 });
await T.step(14, async c => {
  if ((await g('Leads', T.need('deal'), ['Status'])).Status !== 'Lost') { await ems.open('Leads', S.deal); await press(c, 'Lost'); }
  await c.until('Leads', S.deal, { 'Status': 'Lost', 'Lost Reason': '' }, 60);
  for (const k of ['south', 'north']) { if (/1|on/.test((await g('Sales Teams', T.need(k), ['Active'])).Active)) { await ems.open('Sales Teams', S[k]); await press(c, 'Archive'); } await c.until('Sales Teams', S[k], { 'Active': /^(0|off)?$/i }, 60); }
  for (const v of ['Pipeline', 'My Pipeline']) c.eq(`card on ${v}`, (await board(N.deal, v)).at, '');
  for (const k of ['south', 'north']) c.eq(`${k} under Archived`, await listed('Sales Teams', 'Archived', N[k]), 1);
  c.eq('stage under Archived', await listed('Stages', 'Archived', N.stage), 1);
}, { limit: 290 });
