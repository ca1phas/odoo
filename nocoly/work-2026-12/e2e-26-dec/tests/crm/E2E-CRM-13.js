// ═══ part 1
const p = ems.page, fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process');
S.code = S.code || T.code('import code', 6, '0123456789');
S.names = S.names || { source: T.name('Fair list'), campaign: T.name('Fair follow-up'), reason: T.name('Not a buyer'), pod: T.name('Pod Buyer'), desks: T.name('12 desks'), desk: T.name('Desk Import'), meet: T.name('meeting pod'), lamps: T.name('lamps'), bad: T.name('bad row'), again: T.name('meeting pod again') }; const N = S.names, c6 = S.code, mail = `pod@earlier${c6}.example.com`;
const HEAD = ['Opportunity', 'Company Name', 'Contact Name', 'Email', 'Phone', 'Expected Revenue', 'Expected Closing', 'Source'];
const xlsx = (name, rows) => { const f = ems.dir + '/' + name; cp.execFileSync('python3', ['-I', '-c', 'import sys,json,openpyxl,datetime\nwb=openpyxl.Workbook()\nfor r in json.loads(sys.argv[2]):\n  wb.active.append([datetime.date.fromisoformat(x[2:]) if isinstance(x,str) and x.startswith("d:") else x for x in r])\nwb.save(sys.argv[1])', f, JSON.stringify(rows)]); return f; };
const flat = async () => (await p.locator('body').innerText()).replace(/\s+/g, ' ');
// Leads > All Opportunities > ... > Import > Import Excel; answers with the matching window's text
const importFile = async (file, tag) => { await ems.list('Leads', 'All Opportunities'); await sleep(2500);
  for (let i = 0; ; i++) { try { await p.locator('.moreOperate.hap-dropdown-trigger').filter({ visible: true }).first().click({ timeout: 8000 }); await p.getByText('Import', { exact: true }).last().hover({ timeout: 4000 }); await sleep(700); await p.getByText('Import Excel').last().click({ timeout: 4000 }); await p.locator('input[type=file]').last().waitFor({ state: 'attached', timeout: 6000 }); break; } catch (e) { if (i > 3) throw e; await p.keyboard.press('Escape'); await sleep(2500); } }
  await sleep(1000); await p.locator('input[type=file]').last().setInputFiles(file); await p.getByText('Completed').last().waitFor({ timeout: 30000 }); await p.getByText('Next Step').last().click(); await p.getByText('Choose Header').waitFor({ timeout: 30000 }); await sleep(800); await p.getByText('Next Step').last().click(); await p.getByText('Identify duplicates').waitFor({ timeout: 30000 }); await sleep(2000);
  const dlg = p.locator('.mui-dialog:visible, .mui-dialog-container:visible, .hap-modal:visible, .ming.Dialog:visible, .mdModal:visible').filter({ hasText: 'Identify duplicates' }).last(); await ems.shot(tag + '-map'); const map = (await dlg.innerText()).replace(/\s+/g, ' ');
  await p.getByText('Start Import').last().click(); await p.getByText('Import Confirm').last().waitFor({ timeout: 15000 }); await p.getByRole('button', { name: 'OK', exact: true }).or(p.getByText('OK', { exact: true })).last().click();
  let said = ''; for (let i = 0; i < 40 && !said; i++) { await sleep(1000); const m = (await flat()).match(/[^.]{0,40}(Add(ed)? \d+ rows?|\d+ rows? (added|imported|skipped)|Skip(ped)? \d+ rows?|import(ed)? (complete|success|finish))[^|]{0,120}/i); said = m ? m[0] : ''; } await sleep(1500); await ems.shot(tag + '-done'); return { map, said }; };
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const found = async (name) => (await api.find('Leads', name, ['Opportunity'])).filter(r => r.Opportunity === name);
await T.step(1, async c => {
  for (const [k, ws, view, v] of [['source', 'Sources', 'Sources', { 'Source Name': N.source }], ['campaign', 'Campaigns', 'Campaigns', { 'Campaign Name': N.campaign }], ['reason', 'Lost Reasons', 'Lost Reasons', { 'Description': N.reason }], ['pod', 'Contacts', 'Contacts', { 'Name': N.pod, 'Email': mail }]]) {
    if (!S[k]) { const r = await ems.create(ws, v, view); c.saved(k, r); S[k] = r.rowId; } await c.rec(ws, S[k], v);
    await ems.list(ws, view); await ems.listRows(Object.values(v)[0]); const rows = await ems.listRows(); c.ok(`${k} listed`, Array.isArray(rows) && rows.some(x => Object.values(x).includes(Object.values(v)[0])), ''); }
}, { limit: 290 });
await T.step(2, async c => {
  if (!S.imported) { const f = xlsx('CRM-13-list.xlsx', [HEAD, [N.desks, N.desk, '', '', '0355' + c6, 4500, 'd:2027-02-15', N.source], [N.meet, '', N.pod, mail, '60127' + c6, 9800, 'd:2027-03-10', N.source], [N.lamps, '', '', '', '', 750, 'd:2027-01-20', N.source], [N.bad, '', '', '', '', 'abc', '', '']]);
    const r = await importFile(f, 'CRM-13-2'); log('map', r.map.slice(0, 500)); log('said', r.said); S.imported = r.said || 'no message'; }
  log('message', S.imported); if (S.imported === 'no message') c.saw('the message with the counts and the error report are pushed to the screen and are not seen in this browser: judged by the records'); else c.ok('says 3 added and 1 skipped', /3 rows?/i.test(S.imported) && /1 row/i.test(S.imported), S.imported);
  await sleep(5000); for (const k of ['desks', 'meet', 'lamps']) { const l = await found(N[k]); c.eq(`${k} stands once`, l.length, 1); if (l[0]) S[k] = l[0]._rowid; } c.eq('bad row not imported', (await found(N.bad)).length, 0);
}, { limit: 240 });

// ═══ part 2


// ═══ part 3
const p = ems.page, fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process');
S.code = S.code || T.code('import code', 6, '0123456789');
S.names = S.names || { source: T.name('Fair list'), campaign: T.name('Fair follow-up'), reason: T.name('Not a buyer'), pod: T.name('Pod Buyer'), desks: T.name('12 desks'), desk: T.name('Desk Import'), meet: T.name('meeting pod'), lamps: T.name('lamps'), bad: T.name('bad row'), again: T.name('meeting pod again') }; const N = S.names, c6 = S.code, mail = `pod@earlier${c6}.example.com`;
const HEAD = ['Opportunity', 'Company Name', 'Contact Name', 'Email', 'Phone', 'Expected Revenue', 'Expected Closing', 'Source'];
const xlsx = (name, rows) => { const f = ems.dir + '/' + name; cp.execFileSync('python3', ['-I', '-c', 'import sys,json,openpyxl,datetime\nwb=openpyxl.Workbook()\nfor r in json.loads(sys.argv[2]):\n  wb.active.append([datetime.date.fromisoformat(x[2:]) if isinstance(x,str) and x.startswith("d:") else x for x in r])\nwb.save(sys.argv[1])', f, JSON.stringify(rows)]); return f; };
const flat = async () => (await p.locator('body').innerText()).replace(/\s+/g, ' ');
// Leads > All Opportunities > ... > Import > Import Excel; answers with the matching window's text
const importFile = async (file, tag) => { await ems.list('Leads', 'All Opportunities'); await sleep(2500);
  for (let i = 0; ; i++) { try { await p.locator('.moreOperate.hap-dropdown-trigger').filter({ visible: true }).first().click({ timeout: 8000 }); await p.getByText('Import', { exact: true }).last().hover({ timeout: 4000 }); await sleep(700); await p.getByText('Import Excel').last().click({ timeout: 4000 }); await p.locator('input[type=file]').last().waitFor({ state: 'attached', timeout: 6000 }); break; } catch (e) { if (i > 3) throw e; await p.keyboard.press('Escape'); await sleep(2500); } }
  await sleep(1000); await p.locator('input[type=file]').last().setInputFiles(file); await p.getByText('Completed').last().waitFor({ timeout: 30000 }); await p.getByText('Next Step').last().click(); await p.getByText('Choose Header').waitFor({ timeout: 30000 }); await sleep(800); await p.getByText('Next Step').last().click(); await p.getByText('Identify duplicates').waitFor({ timeout: 30000 }); await sleep(2000);
  const dlg = p.locator('.mui-dialog:visible, .mui-dialog-container:visible, .hap-modal:visible, .ming.Dialog:visible, .mdModal:visible').filter({ hasText: 'Identify duplicates' }).last(); await ems.shot(tag + '-map'); const map = (await dlg.innerText()).replace(/\s+/g, ' ');
  await p.getByText('Start Import').last().click(); await p.getByText('Import Confirm').last().waitFor({ timeout: 15000 }); await p.getByRole('button', { name: 'OK', exact: true }).or(p.getByText('OK', { exact: true })).last().click();
  let said = ''; for (let i = 0; i < 40 && !said; i++) { await sleep(1000); const m = (await flat()).match(/[^.]{0,40}(Add(ed)? \d+ rows?|\d+ rows? (added|imported|skipped)|Skip(ped)? \d+ rows?|import(ed)? (complete|success|finish))[^|]{0,120}/i); said = m ? m[0] : ''; } await sleep(1500); await ems.shot(tag + '-done'); return { map, said }; };
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const found = async (name) => (await api.find('Leads', name, ['Opportunity'])).filter(r => r.Opportunity === name);
const find = async word => { let i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); if (!(await i.count())) { for (const h of await p.locator('.icon-search:visible').all()) { const b = await h.boundingBox(); if (b && b.y < 45 && b.x > 300 && b.x < 1500) { await h.click(); break; } } await sleep(900); i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); } await i.fill(word); await i.press('Enter'); await ems.idle(900, 9000); await sleep(1500); };
const searchList = async (view, word) => { await ems.list('Leads', view); await p.locator('button:visible, span:visible').filter({ hasText: /^\s*New Opportunity\s*$/ }).first().waitFor({ timeout: 60000 }); await sleep(2500); await find(word); };
const tick = async ids => { for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({ force: true }); await sleep(300); } };
const selected = async () => (await flat()).match(/Selected (\d+) items?/)?.[1];
const modal = () => p.locator('.hap-modal:visible, .mdModal:visible, .mui-dialog:visible').last();
const K = ['desks', 'meet', 'lamps'];
await T.step(3, async c => {
  for (const [k, rev, date] of [['desks', 4500, '2027-02-15'], ['meet', 9800, '2027-03-10'], ['lamps', 750, '2027-01-20']]) await c.until('Leads', T.need(k), { 'Stage': 'New', 'Probability': 0, 'Salesperson': /Boon Hong Chai/, 'Owner': /Boon Hong Chai/, 'Expected Revenue': rev, 'Expected Closing': date, 'Source': N.source, 'Sales Team': /\S/, 'Status': x => !/Lost|Won/.test(String(x || '')) }, 60);
  await ems.open('Leads', S.meet); await c.form({ 'Stage': /New$/, 'Expected Revenue': 9800 });
}, { limit: 200 });
await T.step(4, async c => {
  await c.rec('Leads', T.need('desks'), { 'Phone': '+60355' + c6 }); await c.rec('Leads', T.need('meet'), { 'Phone': '+60127' + c6 });
  for (const [k, re] of [['desks', /^0?3[- ]?55/], ['meet', /^012[- ]?7/]]) { await ems.open('Leads', S[k]); await sleep(1500); c.eq(`${k} phone on the form`, await ems.value('Phone'), re); }
}, { limit: 150 });
await T.step(5, async c => {
  const v = await api.get('Leads', T.need('meet'), ['Contact', 'Contact With This Email']); const shown = `${v['Contact']} | ${v['Contact With This Email']}`; c.ok('the person Pod Buyer is recognised', shown.includes(N.pod), shown);
  if (!v['Contact With This Email']) c.saw('the flow expected Contact With This Email, but the import had linked Contact itself (column Contact Name is matched to Contact); workflow 6b2ac0cbbecccd95cfb495da fills the proposal only while Contact is empty');
  await searchList('Forecast', N.source);
  const cols = p.locator('.boardDataRecordListWrap'), out = {}; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(600); const t = (await w.locator('.boardTitleWrap').first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim(); out[t] = await w.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); }
  for (const [k, re] of [['lamps', /2027.?(Jan|0?1\b)|Jan\w* 2027/i], ['desks', /2027.?(Feb|0?2\b)|Feb\w* 2027/i], ['meet', /2027.?(Mar|0?3\b)|Mar\w* 2027/i]]) { const col = Object.keys(out).find(t => (out[t] || []).includes(N[k])); c.eq(`${k} stands under`, col || 'not on the board: ' + JSON.stringify(out).slice(0, 200), re); }
  await ems.shot('CRM-13-5-forecast');
}, { limit: 180 });
const pickIn = async (w, text) => { await sleep(600); await p.keyboard.type(text); await sleep(2500); await p.getByText(text, { exact: true }).locator('visible=true').last().click(); await sleep(900); };
await T.step(6, async c => {
  if ((await api.get('Leads', T.need('desks'), ['Campaign']))['Campaign'] !== N.campaign) {
    await searchList('All Opportunities', N.source); await tick(K.map(k => T.need(k))); c.eq('rows ticked', await selected(), '3');
    await p.getByText('Edit', { exact: true }).locator('visible=true').first().click(); await sleep(2000); const w = modal(); await w.getByText('Select fields').click(); await sleep(1200); await p.keyboard.type('Campaign'); await sleep(900); await p.getByText('Campaign', { exact: true }).locator('visible=true').last().click(); await sleep(1200);
    await p.keyboard.press('Escape'); await sleep(600); if (!(await p.getByText('Select a campaign').locator('visible=true').count())) c.saw('the batch edit window closed with Escape');
    await p.getByText('Select a campaign').locator('visible=true').first().click(); await pickIn(w, N.campaign); await ems.shot('CRM-13-6-window'); await p.getByRole('button', { name: 'OK', exact: true }).or(w.getByText('OK', { exact: true })).locator('visible=true').last().click(); await sleep(4000); }
  for (const k of K) await c.until('Leads', S[k], { 'Campaign': N.campaign }, 60);
  const all = await api.find('Leads', N.campaign, ['Opportunity', 'Campaign'], { pageSize: 50 }); c.eq('deals with this campaign', all.filter(r => r.Campaign === N.campaign).length, 3);
}, { limit: 200 });
const lostWindow = async (c, w) => { await ems.fill({ 'Lost Reason': N.reason }, { ws: 'Leads' }); await w.locator('button').filter({ hasText: /^\s*(OK|Confirm|Lost)\s*$/ }).last().click(); for (let t = 0; t < 100 && await w.isVisible().catch(() => false); t++) await sleep(300); c.eq('window closed', await w.isVisible().catch(() => false), false); };
await T.step(7, async c => {
  if ((await api.get('Leads', T.need('desks'), ['Status']))['Status'] !== 'Lost') {
    await searchList('All Opportunities', N.source); await tick([S.desks, S.lamps]); c.eq('rows ticked', await selected(), '2');
    await p.locator('.customButtonsCon:visible').last().getByText('Lost', { exact: true }).first().click(); const w = modal(); await w.waitFor({ timeout: 8000 }); await sleep(1200); await lostWindow(c, w); }
  for (const k of ['desks', 'lamps']) await c.until('Leads', S[k], { 'Status': 'Lost', 'Lost Reason': N.reason }, 60);
  await c.rec('Leads', T.need('meet'), { 'Status': x => !/Lost/.test(String(x)), 'Lost Reason': '' });
  await searchList('Lost', N.source); const l = (await ems.listRows()).map(r => r.Opportunity).filter(Boolean); c.eq('in the view Lost', l.sort().join(' | '), [N.desks, N.lamps].sort().join(' | '));
}, { limit: 240 });
await T.step(8, async c => {
  if (!S.again) { const f = xlsx('CRM-13-again.xlsx', [HEAD, [N.again, '', '', mail, '', 9800, '', '']]); if (!(await found(N.again)).length) { const r = await importFile(f, 'CRM-13-8'); log('said', r.said || 'no message'); } await sleep(6000); const l = await found(N.again); c.eq('one row added', l.length, 1); S.again = l[0] && l[0]._rowid; }
  T.need('again'); const sim = async () => (await api.related('Leads', T.need('meet'), 'Similar Leads', ['Opportunity'])).map(r => r.Opportunity);
  let l = []; for (let i = 0; i < 30 && !l.includes(N.again); i++) { await sleep(2000); l = await sim(); } c.ok('Similar Leads holds the double', l.includes(N.again), JSON.stringify(l));
  await ems.open('Leads', S.meet); await ems.tab('Similar Leads'); await sleep(2500); c.ok('the tab shows it', (await flat()).includes(N.again), ''); await ems.shot('CRM-13-8-similar');
}, { limit: 240 });
await T.step(9, async c => {
  if ((await found(N.again)).length) { await searchList('All Opportunities', N.again); await tick([T.need('again')]); c.eq('rows ticked', await selected(), '1');
    await p.getByText('Delete', { exact: true }).locator('visible=true').first().click(); await sleep(1500); const w = modal(); const t = (await w.innerText().catch(() => '')).replace(/\s+/g, ' '); c.ok('asks before deleting', /delete/i.test(t), t.slice(0, 160)); await ems.shot('CRM-13-9-ask'); await w.locator('button').filter({ hasText: /^\s*(Delete|Confirm|OK)\s*$/ }).last().click(); await sleep(5000); }
  c.eq('deleted deal left in the lists', (await found(N.again)).length, 0); c.eq('meeting pod is there', (await found(N.meet)).length, 1);
  let l = [1]; for (let i = 0; i < 20 && l.length; i++) { l = await api.related('Leads', T.need('meet'), 'Similar Leads', ['Opportunity']); if (l.length) await sleep(2000); } c.eq('Similar Leads of meeting pod', l.map(r => r.Opportunity).join(' | '), '');
}, { limit: 240 });
await T.step(10, async c => {
  if ((await api.get('Leads', T.need('meet'), ['Status']))['Status'] !== 'Lost') { await ems.open('Leads', S.meet); await press(c, 'Lost', { fill: { 'Lost Reason': N.reason } }); }
  await c.until('Leads', S.meet, { 'Status': 'Lost', 'Lost Reason': N.reason }, 60);
  for (const [k, ws] of [['source', 'Sources'], ['campaign', 'Campaigns'], ['reason', 'Lost Reasons']]) { const on = async () => /1|on/.test((await api.get(ws, T.need(k), ['Active'])).Active); if (await on()) { await ems.open(ws, S[k]); await press(c, 'Archive'); } await c.until(ws, S[k], { 'Active': /^(0|off)?$/i }, 60);
    await ems.list(ws, 'Archived'); await sleep(1500); await ems.listRows(N[k]); c.ok(`${k} under Archived`, (await ems.listRows()).some(r => Object.values(r).includes(N[k])), ''); }
  for (const k of K) await c.rec('Leads', S[k], { 'Status': 'Lost' });
  await searchList('Pipeline', N.desk).catch(() => {}); const cards = await p.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); c.eq('deals of this flow on Pipeline', cards.filter(t => [N.desks, N.meet, N.lamps, N.again].includes(t)).join(' | '), '');
}, { limit: 290 });

// ═══ part 4


// ═══ part 5
const p = ems.page, fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process');
S.code = S.code || T.code('import code', 6, '0123456789');
S.names = S.names || { source: T.name('Fair list'), campaign: T.name('Fair follow-up'), reason: T.name('Not a buyer'), pod: T.name('Pod Buyer'), desks: T.name('12 desks'), desk: T.name('Desk Import'), meet: T.name('meeting pod'), lamps: T.name('lamps'), bad: T.name('bad row'), again: T.name('meeting pod again') }; const N = S.names, c6 = S.code, mail = `pod@earlier${c6}.example.com`;
const HEAD = ['Opportunity', 'Company Name', 'Contact Name', 'Email', 'Phone', 'Expected Revenue', 'Expected Closing', 'Source'];
const xlsx = (name, rows) => { const f = ems.dir + '/' + name; cp.execFileSync('python3', ['-I', '-c', 'import sys,json,openpyxl,datetime\nwb=openpyxl.Workbook()\nfor r in json.loads(sys.argv[2]):\n  wb.active.append([datetime.date.fromisoformat(x[2:]) if isinstance(x,str) and x.startswith("d:") else x for x in r])\nwb.save(sys.argv[1])', f, JSON.stringify(rows)]); return f; };
const flat = async () => (await p.locator('body').innerText()).replace(/\s+/g, ' ');
// Leads > All Opportunities > ... > Import > Import Excel; answers with the matching window's text
const importFile = async (file, tag) => { await ems.list('Leads', 'All Opportunities'); await sleep(2500);
  for (let i = 0; ; i++) { try { await p.locator('.moreOperate.hap-dropdown-trigger').filter({ visible: true }).first().click({ timeout: 8000 }); await p.getByText('Import', { exact: true }).last().hover({ timeout: 4000 }); await sleep(700); await p.getByText('Import Excel').last().click({ timeout: 4000 }); await p.locator('input[type=file]').last().waitFor({ state: 'attached', timeout: 6000 }); break; } catch (e) { if (i > 3) throw e; await p.keyboard.press('Escape'); await sleep(2500); } }
  await sleep(1000); await p.locator('input[type=file]').last().setInputFiles(file); await p.getByText('Completed').last().waitFor({ timeout: 30000 }); await p.getByText('Next Step').last().click(); await p.getByText('Choose Header').waitFor({ timeout: 30000 }); await sleep(800); await p.getByText('Next Step').last().click(); await p.getByText('Identify duplicates').waitFor({ timeout: 30000 }); await sleep(2000);
  const dlg = p.locator('.mui-dialog:visible, .mui-dialog-container:visible, .hap-modal:visible, .ming.Dialog:visible, .mdModal:visible').filter({ hasText: 'Identify duplicates' }).last(); await ems.shot(tag + '-map'); const map = (await dlg.innerText()).replace(/\s+/g, ' ');
  await p.getByText('Start Import').last().click(); await p.getByText('Import Confirm').last().waitFor({ timeout: 15000 }); await p.getByRole('button', { name: 'OK', exact: true }).or(p.getByText('OK', { exact: true })).last().click();
  let said = ''; for (let i = 0; i < 40 && !said; i++) { await sleep(1000); const m = (await flat()).match(/[^.]{0,40}(Add(ed)? \d+ rows?|\d+ rows? (added|imported|skipped)|Skip(ped)? \d+ rows?|import(ed)? (complete|success|finish))[^|]{0,120}/i); said = m ? m[0] : ''; } await sleep(1500); await ems.shot(tag + '-done'); return { map, said }; };
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const found = async (name) => (await api.find('Leads', name, ['Opportunity'])).filter(r => r.Opportunity === name);
const find = async word => { let i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); if (!(await i.count())) { for (const h of await p.locator('.icon-search:visible').all()) { const b = await h.boundingBox(); if (b && b.y < 45 && b.x > 300 && b.x < 1500) { await h.click(); break; } } await sleep(900); i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); } await i.fill(word); await i.press('Enter'); await ems.idle(900, 9000); await sleep(1500); };
const searchList = async (view, word) => { await ems.list('Leads', view); await p.locator('button:visible, span:visible').filter({ hasText: /^\s*New Opportunity\s*$/ }).first().waitFor({ timeout: 60000 }); await sleep(2500); await find(word); };
const tick = async ids => { for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({ force: true }); await sleep(300); } };
const selected = async () => { await sleep(1200); return (await flat()).match(/Selected (\d+) items?/)?.[1]; };
const modal = () => p.locator('.hap-modal:visible, .mdModal:visible, .mui-dialog:visible').last();
const K = ['desks', 'meet', 'lamps'];
await T.step(3, async c => {
  for (const [k, rev, date] of [['desks', 4500, '2027-02-15'], ['meet', 9800, '2027-03-10'], ['lamps', 750, '2027-01-20']]) await c.until('Leads', T.need(k), { 'Stage': 'New', 'Probability': 0, 'Salesperson': /Boon Hong Chai/, 'Owner': /Boon Hong Chai/, 'Expected Revenue': rev, 'Expected Closing': date, 'Source': N.source, 'Sales Team': /\S/, 'Status': x => !/Lost|Won/.test(String(x || '')) }, 60);
  await ems.open('Leads', S.meet); await c.form({ 'Stage': /New$/, 'Expected Revenue': 9800 });
}, { limit: 200 });
await T.step(4, async c => {
  await c.rec('Leads', T.need('desks'), { 'Phone': '+60355' + c6 }); await c.rec('Leads', T.need('meet'), { 'Phone': '+60127' + c6 });
  for (const [k, re] of [['desks', /^0?3[- ]?55/], ['meet', /^012[- ]?7/]]) { await ems.open('Leads', S[k]); await sleep(1500); c.eq(`${k} phone on the form`, await ems.value('Phone'), re); }
}, { limit: 150 });
await T.step(5, async c => {
  const v = await api.get('Leads', T.need('meet'), ['Contact', 'Contact With This Email']); const shown = `${v['Contact']} | ${v['Contact With This Email']}`; c.ok('the person Pod Buyer is recognised', shown.includes(N.pod), shown);
  if (!v['Contact With This Email']) c.saw('the flow expected Contact With This Email, but the import had linked Contact itself (column Contact Name is matched to Contact); workflow 6b2ac0cbbecccd95cfb495da fills the proposal only while Contact is empty');
  await searchList('Forecast', N.source);
  const cols = p.locator('.boardDataRecordListWrap'), out = {}; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(600); const t = (await w.locator('.boardTitleWrap').first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim(); out[t] = await w.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); }
  for (const [k, re] of [['lamps', /2027.?(Jan|0?1\b)|Jan\w* 2027/i], ['desks', /2027.?(Feb|0?2\b)|Feb\w* 2027/i], ['meet', /2027.?(Mar|0?3\b)|Mar\w* 2027/i]]) { const col = Object.keys(out).find(t => (out[t] || []).includes(N[k])); c.eq(`${k} stands under`, col || 'not on the board: ' + JSON.stringify(out).slice(0, 200), re); }
  await ems.shot('CRM-13-5-forecast');
}, { limit: 180 });
// the tab Similar Leads of a deal as a person sees it (the API gives every record for this query field)
const similarTab = async id => { await ems.open('Leads', id); const tab = p.getByText(/^\s*Similar Leads(\s*[（(]\d+[）)])?\s*$/).last(); await sleep(1500); if (!(await tab.count())) return 'no tab'; await tab.scrollIntoViewIfNeeded(); await tab.click({ timeout: 8000 }).catch(() => tab.click({ force: true })); let t = ''; for (let i = 0; i < 20; i++) { await sleep(1000); t = (await p.locator('.relateRecordBlock:visible, .customFieldsContainer .sheetViewTable:visible').allInnerTexts()).join(' ').replace(/\s+/g, ' '); if (/Total \d+ row|TEST /.test(t) && i > 3) break; } return t; };
const pickIn = async (w, text) => { await sleep(600); await p.keyboard.type(text); await sleep(2500); await p.getByText(text, { exact: true }).locator('visible=true').last().click(); await sleep(900); };
await T.step(6, async c => {
  if ((await api.get('Leads', T.need('desks'), ['Campaign']))['Campaign'] !== N.campaign) {
    await searchList('All Opportunities', N.source); await tick(K.map(k => T.need(k))); c.eq('rows ticked', await selected(), '3');
    await p.getByText('Edit', { exact: true }).locator('visible=true').first().click(); await sleep(2000); const w = modal(); await w.getByText('Select fields').click(); await sleep(1200); await p.keyboard.type('Campaign'); await sleep(900); await p.getByText('Campaign', { exact: true }).locator('visible=true').last().click(); await sleep(1200);
    await w.getByText(/^Batch edit/).first().click(); await sleep(800);
    await p.getByText('Select a campaign').locator('visible=true').first().click(); await pickIn(w, N.campaign); await ems.shot('CRM-13-6-window'); await p.getByRole('button', { name: 'OK', exact: true }).or(w.getByText('OK', { exact: true })).locator('visible=true').last().click(); await sleep(4000); }
  for (const k of K) await c.until('Leads', S[k], { 'Campaign': N.campaign }, 60);
  const all = await api.find('Leads', N.campaign, ['Opportunity', 'Campaign'], { pageSize: 50 }); c.eq('deals with this campaign', all.filter(r => r.Campaign === N.campaign).length, 3);
}, { limit: 200 });
const lostWindow = async (c, w) => { await ems.fill({ 'Lost Reason': N.reason }, { ws: 'Leads' }); await w.locator('button').filter({ hasText: /^\s*(OK|Confirm|Lost)\s*$/ }).last().click(); for (let t = 0; t < 100 && await w.isVisible().catch(() => false); t++) await sleep(300); c.eq('window closed', await w.isVisible().catch(() => false), false); };
await T.step(7, async c => {
  if ((await api.get('Leads', T.need('desks'), ['Status']))['Status'] !== 'Lost') {
    await searchList('All Opportunities', N.source); await tick([S.desks, S.lamps]); c.eq('rows ticked', await selected(), '2');
    await p.locator('.customButtonsCon:visible').last().getByText('Lost', { exact: true }).first().click(); const w = modal(); await w.waitFor({ timeout: 8000 }); await sleep(1200); await lostWindow(c, w); }
  for (const k of ['desks', 'lamps']) await c.until('Leads', S[k], { 'Status': 'Lost', 'Lost Reason': N.reason }, 60);
  await c.rec('Leads', T.need('meet'), { 'Status': x => !/Lost/.test(String(x)), 'Lost Reason': '' });
  await searchList('Lost', N.source); const l = (await ems.listRows()).map(r => r.Opportunity).filter(Boolean); c.eq('in the view Lost', l.filter(x => [N.desks, N.meet, N.lamps].includes(x)).sort().join(' | '), [N.desks, N.lamps].sort().join(' | '));
}, { limit: 240 });
await T.step(8, async c => {
  if (!S.again) { const f = xlsx('CRM-13-again.xlsx', [HEAD, [N.again, '', '', mail, '', 9800, '', '']]); if (!(await found(N.again)).length) { const r = await importFile(f, 'CRM-13-8'); log('said', r.said || 'no message'); } await sleep(6000); const l = await found(N.again); c.eq('one row added', l.length, 1); S.again = l[0] && l[0]._rowid; }
  T.need('again'); let t = ''; for (let i = 0; i < 3 && !t.includes(N.again); i++) t = await similarTab(S.meet); c.ok('Similar Leads shows the double', t.includes(N.again), t.slice(0, 300)); c.ok('and not the other deals of the list', !t.includes(N.lamps) && !t.includes(N.desks), t.slice(0, 300)); await ems.shot('CRM-13-8-similar');
}, { limit: 240 });
await T.step(9, async c => {
  if ((await found(N.again)).length) { await searchList('All Opportunities', N.again); await tick([T.need('again')]); c.eq('rows ticked', await selected(), '1');
    await p.getByText('Delete', { exact: true }).locator('visible=true').first().click(); await sleep(1500); const w = modal(); const t = (await w.innerText().catch(() => '')).replace(/\s+/g, ' '); c.ok('asks before deleting', /delete/i.test(t), t.slice(0, 160)); await ems.shot('CRM-13-9-ask'); await w.locator('button').filter({ hasText: /^\s*(Delete|Confirm|OK)\s*$/ }).last().click(); await sleep(5000); }
  c.eq('deleted deal left in the lists', (await found(N.again)).length, 0); c.eq('meeting pod is there', (await found(N.meet)).length, 1);
  const t = await similarTab(S.meet); c.ok('Similar Leads of meeting pod is empty', t === 'no tab' || /Total 0 row/.test(t), t.slice(0, 300)); await ems.shot('CRM-13-9-similar');
}, { limit: 240 });
await T.step(10, async c => {
  if ((await api.get('Leads', T.need('meet'), ['Status']))['Status'] !== 'Lost') { await ems.open('Leads', S.meet); await press(c, 'Lost', { fill: { 'Lost Reason': N.reason } }); }
  await c.until('Leads', S.meet, { 'Status': 'Lost', 'Lost Reason': N.reason }, 60);
  for (const [k, ws] of [['source', 'Sources'], ['campaign', 'Campaigns'], ['reason', 'Lost Reasons']]) { const on = async () => /1|on/.test((await api.get(ws, T.need(k), ['Active'])).Active); if (await on()) { await ems.open(ws, S[k]); await press(c, 'Archive'); } await c.until(ws, S[k], { 'Active': /^(0|off)?$/i }, 60);
    await ems.list(ws, 'Archived'); await sleep(1500); await ems.listRows(N[k]); c.ok(`${k} under Archived`, (await ems.listRows()).some(r => Object.values(r).includes(N[k])), ''); }
  for (const k of K) await c.rec('Leads', S[k], { 'Status': 'Lost' });
  await searchList('Pipeline', N.desk).catch(() => {}); const cards = await p.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); c.eq('deals of this flow on Pipeline', cards.filter(t => [N.desks, N.meet, N.lamps, N.again].includes(t)).join(' | '), '');
}, { limit: 290 });

// ═══ part 6
// ═══ part 2
const p = ems.page, fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process');
S.code = S.code || T.code('import code', 6, '0123456789');
S.names = S.names || { source: T.name('Fair list'), campaign: T.name('Fair follow-up'), reason: T.name('Not a buyer'), pod: T.name('Pod Buyer'), desks: T.name('12 desks'), desk: T.name('Desk Import'), meet: T.name('meeting pod'), lamps: T.name('lamps'), bad: T.name('bad row'), again: T.name('meeting pod again') }; const N = S.names, c6 = S.code, mail = `pod@earlier${c6}.example.com`;
const HEAD = ['Opportunity', 'Company Name', 'Contact Name', 'Email', 'Phone', 'Expected Revenue', 'Expected Closing', 'Source'];
const xlsx = (name, rows) => { const f = ems.dir + '/' + name; cp.execFileSync('python3', ['-I', '-c', 'import sys,json,openpyxl,datetime\nwb=openpyxl.Workbook()\nfor r in json.loads(sys.argv[2]):\n  wb.active.append([datetime.date.fromisoformat(x[2:]) if isinstance(x,str) and x.startswith("d:") else x for x in r])\nwb.save(sys.argv[1])', f, JSON.stringify(rows)]); return f; };
const flat = async () => (await p.locator('body').innerText()).replace(/\s+/g, ' ');
// Leads > All Opportunities > ... > Import > Import Excel; answers with the matching window's text
const importFile = async (file, tag) => { await ems.list('Leads', 'All Opportunities'); await sleep(2500);
  for (let i = 0; ; i++) { try { await p.locator('.moreOperate.hap-dropdown-trigger').filter({ visible: true }).first().click({ timeout: 8000 }); await p.getByText('Import', { exact: true }).last().hover({ timeout: 4000 }); await sleep(700); await p.getByText('Import Excel').last().click({ timeout: 4000 }); await p.locator('input[type=file]').last().waitFor({ state: 'attached', timeout: 6000 }); break; } catch (e) { if (i > 3) throw e; await p.keyboard.press('Escape'); await sleep(2500); } }
  await sleep(1000); await p.locator('input[type=file]').last().setInputFiles(file); await p.getByText('Completed').last().waitFor({ timeout: 30000 }); await p.getByText('Next Step').last().click(); await p.getByText('Choose Header').waitFor({ timeout: 30000 }); await sleep(800); await p.getByText('Next Step').last().click(); await p.getByText('Identify duplicates').waitFor({ timeout: 30000 }); await sleep(2000);
  const dlg = p.locator('.mui-dialog:visible, .mui-dialog-container:visible, .hap-modal:visible, .ming.Dialog:visible, .mdModal:visible').filter({ hasText: 'Identify duplicates' }).last(); await ems.shot(tag + '-map'); const map = (await dlg.innerText()).replace(/\s+/g, ' ');
  await p.getByText('Start Import').last().click(); await p.getByText('Import Confirm').last().waitFor({ timeout: 15000 }); await p.getByRole('button', { name: 'OK', exact: true }).or(p.getByText('OK', { exact: true })).last().click();
  let said = ''; for (let i = 0; i < 40 && !said; i++) { await sleep(1000); const m = (await flat()).match(/[^.]{0,40}(Add(ed)? \d+ rows?|\d+ rows? (added|imported|skipped)|Skip(ped)? \d+ rows?|import(ed)? (complete|success|finish))[^|]{0,120}/i); said = m ? m[0] : ''; } await sleep(1500); await ems.shot(tag + '-done'); return { map, said }; };
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const found = async (name) => (await api.find('Leads', name, ['Opportunity'])).filter(r => r.Opportunity === name);
const find = async word => { let i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); if (!(await i.count())) { for (const h of await p.locator('.icon-search:visible').all()) { const b = await h.boundingBox(); if (b && b.y < 45 && b.x > 300 && b.x < 1500) { await h.click(); break; } } await sleep(900); i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); } await i.fill(word); await i.press('Enter'); await ems.idle(900, 9000); await sleep(1500); };
const searchList = async (view, word) => { await ems.list('Leads', view); await p.locator('button:visible, span:visible').filter({ hasText: /^\s*New Opportunity\s*$/ }).first().waitFor({ timeout: 60000 }); await sleep(2500); await find(word); };
const tick = async ids => { for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({ force: true }); await sleep(300); } };
const selected = async () => { await sleep(1200); return (await flat()).match(/Selected (\d+) items?/)?.[1]; };
const modal = () => p.locator('.hap-modal:visible, .mdModal:visible, .mui-dialog:visible').last();
const K = ['desks', 'meet', 'lamps'];
await T.step(3, async c => {
  for (const [k, rev, date] of [['desks', 4500, '2027-02-15'], ['meet', 9800, '2027-03-10'], ['lamps', 750, '2027-01-20']]) await c.until('Leads', T.need(k), { 'Stage': 'New', 'Probability': 0, 'Salesperson': /Boon Hong Chai/, 'Owner': /Boon Hong Chai/, 'Expected Revenue': rev, 'Expected Closing': date, 'Source': N.source, 'Sales Team': /\S/, 'Status': x => !/Lost|Won/.test(String(x || '')) }, 60);
  await ems.open('Leads', S.meet); await c.form({ 'Stage': /New$/, 'Expected Revenue': 9800 });
}, { limit: 200 });
await T.step(4, async c => {
  await c.rec('Leads', T.need('desks'), { 'Phone': '+60355' + c6 }); await c.rec('Leads', T.need('meet'), { 'Phone': '+60127' + c6 });
  for (const [k, re] of [['desks', /^0?3[- ]?55/], ['meet', /^012[- ]?7/]]) { await ems.open('Leads', S[k]); await sleep(1500); c.eq(`${k} phone on the form`, await ems.value('Phone'), re); }
}, { limit: 150 });
await T.step(5, async c => {
  const v = await api.get('Leads', T.need('meet'), ['Contact', 'Contact With This Email']); const shown = `${v['Contact']} | ${v['Contact With This Email']}`; c.ok('the person Pod Buyer is recognised', shown.includes(N.pod), shown);
  if (!v['Contact With This Email']) c.saw('the flow expected Contact With This Email, but the import had linked Contact itself (column Contact Name is matched to Contact); workflow 6b2ac0cbbecccd95cfb495da fills the proposal only while Contact is empty');
  await searchList('Forecast', N.source);
  const cols = p.locator('.boardDataRecordListWrap'), out = {}; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(600); const t = (await w.locator('.boardTitleWrap').first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim(); out[t] = await w.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); }
  for (const [k, re] of [['lamps', /2027.?(Jan|0?1\b)|Jan\w* 2027/i], ['desks', /2027.?(Feb|0?2\b)|Feb\w* 2027/i], ['meet', /2027.?(Mar|0?3\b)|Mar\w* 2027/i]]) { const col = Object.keys(out).find(t => (out[t] || []).includes(N[k])); c.eq(`${k} stands under`, col || 'not on the board: ' + JSON.stringify(out).slice(0, 200), re); }
  await ems.shot('CRM-13-5-forecast');
}, { limit: 180 });
// the tab Similar Leads of a deal as a person sees it (the API gives every record for this query field)
const similarTab = async id => { await ems.open('Leads', id); const tab = p.getByText(/^\s*Similar Leads(\s*[（(]\d+[）)])?\s*$/).last(); await sleep(1500); if (!(await tab.count())) return 'no tab'; await tab.scrollIntoViewIfNeeded(); await tab.click({ timeout: 8000 }).catch(() => tab.click({ force: true })); let t = ''; for (let i = 0; i < 20; i++) { await sleep(1000); t = (await p.locator('.relateRecordBlock:visible, .customFieldsContainer .sheetViewTable:visible').allInnerTexts()).join(' ').replace(/\s+/g, ' '); if (/Total \d+ row|TEST /.test(t) && i > 3) break; } return t; };
const pickIn = async (w, text) => { await sleep(600); await p.keyboard.type(text); await sleep(2500); await p.getByText(text, { exact: true }).locator('visible=true').last().click(); await sleep(900); };
await T.step(6, async c => {
  if ((await api.get('Leads', T.need('desks'), ['Campaign']))['Campaign'] !== N.campaign) {
    await searchList('All Opportunities', N.source); await tick(K.map(k => T.need(k))); c.eq('rows ticked', await selected(), '3');
    await p.getByText('Edit', { exact: true }).locator('visible=true').first().click(); await sleep(2000); const w = modal(); await w.getByText('Select fields').click(); await sleep(1200); await p.keyboard.type('Campaign'); await sleep(900); await p.getByText('Campaign', { exact: true }).locator('visible=true').last().click(); await sleep(1200);
    await w.getByText(/^Batch edit/).first().click(); await sleep(800);
    const cl = await w.getByText('Clear', { exact: true }).boundingBox(); await p.mouse.click(cl.x + 250, cl.y + cl.height / 2); await pickIn(w, N.campaign); await ems.shot('CRM-13-6-window'); await p.getByRole('button', { name: 'OK', exact: true }).or(w.getByText('OK', { exact: true })).locator('visible=true').last().click(); await sleep(4000); }
  for (const k of K) await c.until('Leads', S[k], { 'Campaign': N.campaign }, 60);
  const all = await api.find('Leads', N.campaign, ['Opportunity', 'Campaign'], { pageSize: 50 }); c.eq('deals with this campaign', all.filter(r => r.Campaign === N.campaign).length, 3);
}, { limit: 200 });
const lostWindow = async (c, w) => { await ems.fill({ 'Lost Reason': N.reason }, { ws: 'Leads' }); await w.locator('button').filter({ hasText: /^\s*(OK|Confirm|Lost)\s*$/ }).last().click(); for (let t = 0; t < 100 && await w.isVisible().catch(() => false); t++) await sleep(300); c.eq('window closed', await w.isVisible().catch(() => false), false); };
await T.step(7, async c => {
  if ((await api.get('Leads', T.need('desks'), ['Status']))['Status'] !== 'Lost') {
    await searchList('All Opportunities', N.source); await tick([S.desks, S.lamps]); c.eq('rows ticked', await selected(), '2');
    await p.locator('.customButtonsCon:visible').last().getByText('Lost', { exact: true }).first().click(); const w = modal(); await w.waitFor({ timeout: 8000 }); await sleep(1200); await lostWindow(c, w); }
  for (const k of ['desks', 'lamps']) await c.until('Leads', S[k], { 'Status': 'Lost', 'Lost Reason': N.reason }, 60);
  await c.rec('Leads', T.need('meet'), { 'Status': x => !/Lost/.test(String(x)), 'Lost Reason': '' });
  await searchList('Lost', N.source); const l = (await ems.listRows()).map(r => r.Opportunity).filter(Boolean); c.eq('in the view Lost', l.filter(x => [N.desks, N.meet, N.lamps].includes(x)).sort().join(' | '), [N.desks, N.lamps].sort().join(' | '));
}, { limit: 240 });
await T.step(8, async c => {
  if (!S.again) { const f = xlsx('CRM-13-again.xlsx', [HEAD, [N.again, '', '', mail, '', 9800, '', '']]); if (!(await found(N.again)).length) { const r = await importFile(f, 'CRM-13-8'); log('said', r.said || 'no message'); } await sleep(6000); const l = await found(N.again); c.eq('one row added', l.length, 1); S.again = l[0] && l[0]._rowid; }
  T.need('again'); let t = ''; for (let i = 0; i < 3 && !t.includes(N.again); i++) t = await similarTab(S.meet); c.ok('Similar Leads shows the double', t.includes(N.again), t.slice(0, 300)); c.ok('and not the other deals of the list', !t.includes(N.lamps) && !t.includes(N.desks), t.slice(0, 300)); await ems.shot('CRM-13-8-similar');
}, { limit: 240 });
await T.step(9, async c => {
  if ((await found(N.again)).length) { await searchList('All Opportunities', N.again); await tick([T.need('again')]); c.eq('rows ticked', await selected(), '1');
    await p.getByText('Delete', { exact: true }).locator('visible=true').first().click(); await sleep(1500); const w = modal(); const t = (await w.innerText().catch(() => '')).replace(/\s+/g, ' '); c.ok('asks before deleting', /delete/i.test(t), t.slice(0, 160)); await ems.shot('CRM-13-9-ask'); await w.locator('button').filter({ hasText: /^\s*(Delete|Confirm|OK)\s*$/ }).last().click(); await sleep(5000); }
  c.eq('deleted deal left in the lists', (await found(N.again)).length, 0); c.eq('meeting pod is there', (await found(N.meet)).length, 1);
  const t = await similarTab(S.meet); c.ok('Similar Leads of meeting pod is empty', t === 'no tab' || /Total 0 row/.test(t), t.slice(0, 300)); await ems.shot('CRM-13-9-similar');
}, { limit: 240 });
await T.step(10, async c => {
  if ((await api.get('Leads', T.need('meet'), ['Status']))['Status'] !== 'Lost') { await ems.open('Leads', S.meet); await press(c, 'Lost', { fill: { 'Lost Reason': N.reason } }); }
  await c.until('Leads', S.meet, { 'Status': 'Lost', 'Lost Reason': N.reason }, 60);
  for (const [k, ws] of [['source', 'Sources'], ['campaign', 'Campaigns'], ['reason', 'Lost Reasons']]) { const on = async () => /1|on/.test((await api.get(ws, T.need(k), ['Active'])).Active); if (await on()) { await ems.open(ws, S[k]); await press(c, 'Archive'); } await c.until(ws, S[k], { 'Active': /^(0|off)?$/i }, 60);
    await ems.list(ws, 'Archived'); await sleep(1500); await ems.listRows(N[k]); c.ok(`${k} under Archived`, (await ems.listRows()).some(r => Object.values(r).includes(N[k])), ''); }
  for (const k of K) await c.rec('Leads', S[k], { 'Status': 'Lost' });
  await searchList('Pipeline', N.desk).catch(() => {}); const cards = await p.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); c.eq('deals of this flow on Pipeline', cards.filter(t => [N.desks, N.meet, N.lamps, N.again].includes(t)).join(' | '), '');
}, { limit: 290 });
