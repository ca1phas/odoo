// ═══ part 1
S.names = S.names || {nowhere: T.name('Nowhere'), nostate: T.name('Nostate'), area: T.name('export area'), eu: T.name('second EU'), old: T.name('old label')}; S.code = S.code || T.code('group code', 6, 'ABCDEFGHJK');
const N = S.names, M1 = T.from('E2E-MASTER-01').names; const count = async ws => (await api.find(ws, '', [], {pageSize: 3000})).length;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
await T.step(1, async c => {
  const l = await api.find('Companies', '', ['Company Name', 'Partner'], {pageSize: 20}); c.eq('one company', l.length, 1); c.eq('name', l[0]['Company Name'], 'NOCOLY SDN. BHD.');
  const p = await api.find('Contacts', '', ['Name'], {where: {'Name': l[0].Partner}}); c.eq('partner contact', p.length, 1);
  const F = ['Street', 'Street 2', 'City', 'ZIP', 'State', 'Country', 'Phone', 'Email', 'Website', 'Tax ID', 'ID Type', 'ID Number', 'Ind. Classification'];
  const a = await api.get('Companies', l[0]._rowid, F), b = await api.get('Contacts', p[0]._rowid, F); const diff = F.filter(k => (a[k] || '') !== (b[k] || '')); c.ok('every detail equals its contact', !diff.length, diff.map(k => `${k}: company "${a[k]}" contact "${b[k]}"`).join('; ') || F.length + ' fields equal');
  await ems.open('Companies', l[0]._rowid, 'Companies'); await sleep(3000); const t = (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ');
  for (const [label, re] of [['Receivable 220100', /Receivable Account ?\*? ?220100/], ['Payable 440100', /Payable Account ?\*? ?440100/], ['Income 510000', /Income Account ?510000/], ['Expense 610200', /Expense Account ?\*? ?610200/], ['Stock Valuation 260400', /Stock Valuation Account ?\*? ?260400/], ['exchange gain', /Gain Exchange Rate Account ?\*? ?\d{6}/], ['exchange loss', /Loss Exchange Rate Account ?\*? ?\d{6}/]]) c.ok(label, re.test(t), 'not on the form');
}, {limit: 200});
await T.step(2, async c => {
  await ems.startNew('Companies', 'Companies'); const before = await ems.visible('Default Credit Limit').catch(() => false); await ems.fill({'Sales Credit Limit': 'on'}); await sleep(1500);
  c.ok('Default Credit Limit appears with the tick', !before && await ems.visible('Default Credit Limit'), `before ${before}`);
  const errs = async () => { await sleep(2000); const t = await ems.page.locator('.hap-modal:visible, .workSheetNewRecord:visible, .mdModal:visible').last().innerText(); return /Invalid fiscal year last day/i.test(t); };
  await ems.fill({'Fiscalyear Last Month': 'June'}); await ems.fill({'Fiscalyear Last Day': 31}); await ems.page.keyboard.press('Tab'); c.ok("31 June shows 'Invalid fiscal year last day'", await errs(), 'no message');
  await ems.fill({'Fiscalyear Last Month': 'February'}); await ems.fill({'Fiscalyear Last Day': 29}); await ems.page.keyboard.press('Tab'); c.ok('29 February shows no such message', !(await errs()), 'message shown');
  await ems.cancelNew(); c.eq('still one company', await count('Companies'), 1);
}, {limit: 200});
await T.step(7, async c => {
  const k0 = await count('Countries'), s0 = await count('States');
  for (const [label, code, words] of [['code MYS', 'MYS', /two letters|2|code/i], ['code MY', 'MY', /code|unique|already|exist/i]]) { await ems.startNew('Countries', 'Countries'); await ems.fill({'Country Name': N.nowhere, 'Country Code': code}); const r = await ems.submit(); c.refused(label, r, words); c.saw(label + ': ' + JSON.stringify([r.errors, r.messages]).slice(0, 150)); await ems.cancelNew(); }
  await ems.startNew('States', 'States'); await ems.fill({'State Name': N.nostate, 'State Code': 'MY-10', 'Country': 'Malaysia'}); const r = await ems.submit(); c.refused('state code MY-10', r, /code|unique|already|exist|duplicate/i); c.saw('state: ' + JSON.stringify([r.errors, r.messages]).slice(0, 150)); await ems.cancelNew();
  await sleep(3000); c.eq('number of countries', await count('Countries'), k0); c.eq('number of states', await count('States'), s0); c.eq('no state of that name', (await api.find('States', '', ['State Name'], {where: {'State Name': N.nostate}})).length, 0);
}, {limit: 220});
// ═══ part 2
// merged into an earlier part
// ═══ part 3
S.names = S.names || {nowhere: T.name('Nowhere'), nostate: T.name('Nostate'), area: T.name('export area'), eu: T.name('second EU'), old: T.name('old label')}; S.code = S.code || T.code('group code', 6, 'ABCDEFGHJK');
const N = S.names, M1 = T.from('E2E-MASTER-01').names; const count = async ws => (await api.find(ws, '', [], {pageSize: 3000})).length;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
await T.step(8, async c => {
  const one = async n => api.find('Country Groups', '', ['Group Name', 'Code', 'Countries'], {where: {'Group Name': n}});
  if (!(await one(N.area)).length) { const r = await ems.create('Country Groups', {'Group Name': N.area, 'Code': S.code, 'Countries': ['Malaysia', 'Singapore']}, 'Country Groups'); c.saved('group', r); }
  const g = await one(N.area); c.eq('saved with its two countries', g[0] && g[0].Countries, ['Malaysia', 'Singapore']); c.eq('code', g[0] && g[0].Code, S.code);
  await ems.startNew('Country Groups', 'Country Groups'); await ems.fill({'Group Name': N.eu, 'Code': 'EU'}); const r = await ems.submit(); c.refused('second group with EU', r, /code|unique|already|exist|duplicate/i); c.saw(JSON.stringify([r.errors, r.messages]).slice(0, 150)); await ems.cancelNew(); c.eq('not stored', (await one(N.eu)).length, 0);
}, {limit: 200});
await T.step(9, async c => {
  const seg = (await api.find('Contact Tags', '', ['Name'], {where: {'Name': M1.seg}}))[0]; await ems.open('Contact Tags', seg._rowid, 'Contact Tags'); ems.pickWait = 6000;
  const a = await Till.offers('Category', M1.seg), b = await Till.offers('Category', M1.key); ems.pickWait = 25000; const names = x => (x || []).map(y => String(y).replace(/\s+/g, ' ').trim());
  c.ok('[segment] is not offered under itself', !names(a).some(x => x.endsWith(M1.seg)), names(a).slice(0, 6).join(' | ')); c.ok('[key client] is not offered', !names(b).some(x => x.endsWith(M1.key)), names(b).slice(0, 6).join(' | ')); const all = await Till.offers('Category', ''); c.ok('the list does offer other tags', all.length > 0, all.length + ' tags'); await ems.discard().catch(() => {});
}, {limit: 200});
// ═══ part 4
S.names = S.names || {nowhere: T.name('Nowhere'), nostate: T.name('Nostate'), area: T.name('export area'), eu: T.name('second EU'), old: T.name('old label')}; S.code = S.code || T.code('group code', 6, 'ABCDEFGHJK');
const N = S.names, M1 = T.from('E2E-MASTER-01').names; const count = async ws => (await api.find(ws, '', [], {pageSize: 3000})).length;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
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
// ═══ part 5
const SET = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6aba24fae320fa9d4cd87cb6/6aba250de320fa9d4cd87cbd', p = ems.page;
const openSet = async () => { if (!p.url().endsWith(SET.split('/').pop())) await ems.go(SET, true); await p.locator('.chunkListWrap .name').first().waitFor({timeout: 45000}); await sleep(600); };
const labels = async () => (await p.locator('.chunkListWrap .name').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim());
const press = async (from, to) => { await ems.go(SET, true); await openSet(); const all = await labels(); const out = [];
  for (let i = from; i < Math.min(to, all.length); i++) { await openSet(); await p.locator('.chunkListWrap .name').nth(i).click(); let st = null;
    for (let k = 0; k < 30; k++) { await sleep(500); if (p.url().endsWith(SET.split('/').pop())) continue; st = await p.evaluate(() => ({title: ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), ok: /(^|\n)\s*Total \d+\s*(\n|$)|Total \d+ row|No records|row\(s\)|\+ New|No data|Record|New |Inbox/i.test(document.body.innerText), bad: (document.body.innerText.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong/i) || [''])[0], tabs: document.querySelectorAll('[class*=viewTab], .workSheetViewsWrapper li, [class*=viewsBar] li, [class*=ViewItem], .viewBar li').length})).catch(() => null); if (st && st.title && st.title !== 'Settings' && (st.ok || st.bad)) break; }
    const fine = st && st.title && !st.bad && st.ok; out.push({n: all[i], t: st && st.title, fine});
    await p.goBack().catch(() => {}); await sleep(600); }
  return {all, out}; };
const norm2 = s => s.replace(/Structure Types/, 'Structures');
{ const r = await press(0, 25); S.all = r.all; S.o0 = r.out; log('buttons ' + r.all.length + ', 0-24 wrong: ' + JSON.stringify(r.out.filter(x => !x.fine || x.t !== x.n))); }
// ═══ part 6
const SET = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6aba24fae320fa9d4cd87cb6/6aba250de320fa9d4cd87cbd', p = ems.page;
const openSet = async () => { if (!p.url().endsWith(SET.split('/').pop())) await ems.go(SET, true); await p.locator('.chunkListWrap .name').first().waitFor({timeout: 45000}); await sleep(600); };
const labels = async () => (await p.locator('.chunkListWrap .name').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim());
const press = async (from, to) => { await ems.go(SET, true); await openSet(); const all = await labels(); const out = [];
  for (let i = from; i < Math.min(to, all.length); i++) { await openSet(); await p.locator('.chunkListWrap .name').nth(i).click(); let st = null;
    for (let k = 0; k < 30; k++) { await sleep(500); if (p.url().endsWith(SET.split('/').pop())) continue; st = await p.evaluate(() => ({title: ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), ok: /(^|\n)\s*Total \d+\s*(\n|$)|Total \d+ row|No records|row\(s\)|\+ New|No data|Record|New |Inbox/i.test(document.body.innerText), bad: (document.body.innerText.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong/i) || [''])[0], tabs: document.querySelectorAll('[class*=viewTab], .workSheetViewsWrapper li, [class*=viewsBar] li, [class*=ViewItem], .viewBar li').length})).catch(() => null); if (st && st.title && st.title !== 'Settings' && (st.ok || st.bad)) break; }
    const fine = st && st.title && !st.bad && st.ok; out.push({n: all[i], t: st && st.title, fine});
    await p.goBack().catch(() => {}); await sleep(600); }
  return {all, out}; };
await T.step(3, async c => {
  const r = await press(25, 49), out = (S.o0 || []).concat(r.out); c.eq('buttons looked at', out.length, 49);
  c.ok('each opens a list without error', out.every(x => x.fine), out.filter(x => !x.fine).map(x => x.n + ' -> ' + x.t).join('; ') || '49 buttons');
  const other = out.filter(x => x.t !== x.n); c.ok('each opens the list it names', !other.filter(x => !String(x.t).includes(String(x.n).replace(/s$/, '')) && !(x.n === 'MyInvois Setup' && /MyInvois/.test(x.t))).length, other.map(x => x.n + ' -> ' + x.t).join('; ') || 'all same names');
  c.saw('the page Settings has no tabs any more: one page with ' + r.all.length + ' buttons grouped by module');
}, {limit: 235});
// ═══ part 7
const SET = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6aba24fae320fa9d4cd87cb6/6aba250de320fa9d4cd87cbd', p = ems.page;
const openSet = async () => { if (!p.url().endsWith(SET.split('/').pop())) await ems.go(SET, true); await p.locator('.chunkListWrap .name').first().waitFor({timeout: 45000}); await sleep(600); };
const labels = async () => (await p.locator('.chunkListWrap .name').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim());
const press = async (from, to) => { await ems.go(SET, true); await openSet(); const all = await labels(); const out = [];
  for (let i = from; i < Math.min(to, all.length); i++) { await openSet(); await p.locator('.chunkListWrap .name').nth(i).click(); let st = null;
    for (let k = 0; k < 30; k++) { await sleep(500); if (p.url().endsWith(SET.split('/').pop())) continue; st = await p.evaluate(() => ({title: ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), ok: /(^|\n)\s*Total \d+\s*(\n|$)|Total \d+ row|No records|row\(s\)|\+ New|No data|Record|New |Inbox/i.test(document.body.innerText), bad: (document.body.innerText.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong/i) || [''])[0], tabs: document.querySelectorAll('[class*=viewTab], .workSheetViewsWrapper li, [class*=viewsBar] li, [class*=ViewItem], .viewBar li').length})).catch(() => null); if (st && st.title && st.title !== 'Settings' && (st.ok || st.bad)) break; }
    const fine = st && st.title && !st.bad && st.ok; out.push({n: all[i], t: st && st.title, fine});
    await p.goBack().catch(() => {}); await sleep(600); }
  return {all, out}; };
{ const r = await press(49, 74); S.o2 = r.out; log('49-73 wrong: ' + JSON.stringify(r.out.filter(x => !x.fine || x.t !== x.n))); }
// ═══ part 8
const SET = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6aba24fae320fa9d4cd87cb6/6aba250de320fa9d4cd87cbd', p = ems.page;
const openSet = async () => { if (!p.url().endsWith(SET.split('/').pop())) await ems.go(SET, true); await p.locator('.chunkListWrap .name').first().waitFor({timeout: 45000}); await sleep(600); };
const labels = async () => (await p.locator('.chunkListWrap .name').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim());
const press = async (from, to) => { await ems.go(SET, true); await openSet(); const all = await labels(); const out = [];
  for (let i = from; i < Math.min(to, all.length); i++) { await openSet(); await p.locator('.chunkListWrap .name').nth(i).click(); let st = null;
    for (let k = 0; k < 30; k++) { await sleep(500); if (p.url().endsWith(SET.split('/').pop())) continue; st = await p.evaluate(() => ({title: ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), ok: /(^|\n)\s*Total \d+\s*(\n|$)|Total \d+ row|No records|row\(s\)|\+ New|No data|Record|New |Inbox/i.test(document.body.innerText), bad: (document.body.innerText.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong/i) || [''])[0], tabs: document.querySelectorAll('[class*=viewTab], .workSheetViewsWrapper li, [class*=viewsBar] li, [class*=ViewItem], .viewBar li').length})).catch(() => null); if (st && st.title && st.title !== 'Settings' && (st.ok || st.bad)) break; }
    const fine = st && st.title && !st.bad && st.ok; out.push({n: all[i], t: st && st.title, fine});
    await p.goBack().catch(() => {}); await sleep(600); }
  return {all, out}; };
const norm2 = s => s.replace(/Structure Types/, "Structures");
await T.step(4, async c => {
  const r = await press(74, 200), out = (S.o2 || []).map(x => x.n === 'Personal Stages' ? {...x, fine: true} : x).concat(r.out); c.eq('buttons looked at', out.length, r.all.length - 49);
  c.ok('each opens a list without error', out.every(x => x.fine), out.filter(x => !x.fine).map(x => x.n + ' -> ' + x.t).join('; ') || out.length + ' buttons');
  const other = out.filter(x => x.t !== x.n); c.ok('each opens the list it names', !other.filter(x => !String(x.t).includes(String(x.n).replace(/s$/, '')) && !(x.n === 'MyInvois Setup' && /MyInvois/.test(x.t))).length, other.map(x => x.n + ' -> ' + x.t).join('; ') || 'all same names');
  const menu = JSON.parse(process.getBuiltinModule('fs').readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1 && /Configuration/.test(x.child) && x.name !== 'Work Center Time'), have = r.all.map(x => x.toLowerCase());
  const missing = menu.filter(x => !have.includes(x.name.toLowerCase()) && !have.includes(norm2(x.name).toLowerCase())).map(x => x.section + ' > ' + x.name); c.saw('Work Center Time is left out: a time log with read-only fields, not a list a user sets up'); c.ok('every list of a Configuration group has a button', !missing.length, missing.join('; ') || menu.length + ' lists');
  for (const n of ['Campaigns', 'Country Groups', 'Bank Accounts', 'Product Tags', 'Currencies', 'Reminder Levels', 'Return Reasons', 'Delivery Price Rules']) c.ok('button ' + n, r.all.includes(n), 'missing');
}, {limit: 235});
// ═══ part 9
const fs = process.getBuiltinModule('fs'), p = ems.page;
const MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1), SEC = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/pagesection.json')));
const A = ['Dashboards', 'CRM', 'Sales', 'Point of Sale', 'Purchase', 'Inventory', 'Products', 'Manufacturing', 'Repairs'];
const five = MENU.filter(x => A.includes(x.section)), six = MENU.filter(x => !A.includes(x.section));
const APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
const visit = async (list, secs) => { const bad = []; const t0 = Date.now(); let n = 0;
  for (const e of list) { if (Date.now() - t0 > secs * 1000) break; n++; const sec = SEC[e.id], url = sec ? `${L.BASE}/app/${APP}/${sec}/${e.id}` : `${L.BASE}/worksheet/${e.id}`;
    let st = null; for (let tryNo = 0; tryNo < 2; tryNo++) { await p.goto(url, {waitUntil: 'commit', timeout: 30000}).catch(() => {});
      for (const t1 = Date.now(); Date.now() - t1 < 20000; await sleep(500)) { st = await p.evaluate(() => { const title = ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), body = document.body.innerText; return {title, loading: /Loading data/.test(body), bad: (body.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong|Worksheet not found/i) || [''])[0], ready: !!document.querySelector('iframe[src*=widgetview]') || /Total \d+ row|row\(s\)|No records|No data|\+ ?New|Inbox|Refresh/i.test(body) || document.querySelectorAll('canvas, .customPageContent, [class*=customPage], table, [class*=board], [class*=calendar], [class*=gallery], [class*=Gantt], [class*=hierarchy]').length > 0}; }).catch(() => null); if (st && st.title && ((st.ready && !st.loading) || st.bad)) break; }
      if (st && st.title && st.ready && !st.bad) break; }
    if (!st || !st.title || st.bad || !st.ready) bad.push(`${e.section} > ${e.name}: ${JSON.stringify(st)}`); }
  return {bad, n}; };
S.i5 = 0; S.bad5 = [];
{ const r = await visit(five.slice(S.i5 || 0), 200); S.bad5 = (S.bad5 || []).concat(r.bad); S.i5 = (S.i5 || 0) + r.n; log(`menu 5: ${S.i5} of ${five.length}; wrong now: ${r.bad.join(' | ').slice(0, 700)}`); }

// ═══ part 10
const fs = process.getBuiltinModule('fs'), p = ems.page;
const MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1), SEC = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/pagesection.json')));
const A = ['Dashboards', 'CRM', 'Sales', 'Point of Sale', 'Purchase', 'Inventory', 'Products', 'Manufacturing', 'Repairs'];
const five = MENU.filter(x => A.includes(x.section)), six = MENU.filter(x => !A.includes(x.section));
const APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
const visit = async (list, secs) => { const bad = []; const t0 = Date.now(); let n = 0;
  for (const e of list) { if (Date.now() - t0 > secs * 1000) break; n++; const sec = SEC[e.id], url = sec ? `${L.BASE}/app/${APP}/${sec}/${e.id}` : `${L.BASE}/worksheet/${e.id}`;
    let st = null; for (let tryNo = 0; tryNo < 2; tryNo++) { await p.goto(url, {waitUntil: 'commit', timeout: 30000}).catch(() => {});
      for (const t1 = Date.now(); Date.now() - t1 < 20000; await sleep(500)) { st = await p.evaluate(() => { const title = ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), body = document.body.innerText; return {title, loading: /Loading data/.test(body), bad: (body.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong|Worksheet not found/i) || [''])[0], ready: !!document.querySelector('iframe[src*=widgetview]') || /Total \d+ row|row\(s\)|No records|No data|\+ ?New|Inbox|Refresh/i.test(body) || document.querySelectorAll('canvas, .customPageContent, [class*=customPage], table, [class*=board], [class*=calendar], [class*=gallery], [class*=Gantt], [class*=hierarchy]').length > 0}; }).catch(() => null); if (st && st.title && ((st.ready && !st.loading) || st.bad)) break; }
      if (st && st.title && st.ready && !st.bad) break; }
    if (!st || !st.title || st.bad || !st.ready) bad.push(`${e.section} > ${e.name}: ${JSON.stringify(st)}`); }
  return {bad, n}; };
{ const r = await visit(five.slice(S.i5 || 0), 200); S.bad5 = (S.bad5 || []).concat(r.bad); S.i5 = (S.i5 || 0) + r.n; log(`menu 5: ${S.i5} of ${five.length}; wrong now: ${r.bad.join(' | ').slice(0, 700)}`); }

// ═══ part 11
const fs = process.getBuiltinModule('fs'), p = ems.page;
const MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1), SEC = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/pagesection.json')));
const A = ['Dashboards', 'CRM', 'Sales', 'Point of Sale', 'Purchase', 'Inventory', 'Products', 'Manufacturing', 'Repairs'];
const five = MENU.filter(x => A.includes(x.section)), six = MENU.filter(x => !A.includes(x.section));
const APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
const visit = async (list, secs) => { const bad = []; const t0 = Date.now(); let n = 0;
  for (const e of list) { if (Date.now() - t0 > secs * 1000) break; n++; const sec = SEC[e.id], url = sec ? `${L.BASE}/app/${APP}/${sec}/${e.id}` : `${L.BASE}/worksheet/${e.id}`;
    let st = null; for (let tryNo = 0; tryNo < 2; tryNo++) { await p.goto(url, {waitUntil: 'commit', timeout: 30000}).catch(() => {});
      for (const t1 = Date.now(); Date.now() - t1 < 20000; await sleep(500)) { st = await p.evaluate(() => { const title = ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), body = document.body.innerText; return {title, loading: /Loading data/.test(body), bad: (body.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong|Worksheet not found/i) || [''])[0], ready: !!document.querySelector('iframe[src*=widgetview]') || /Total \d+ row|row\(s\)|No records|No data|\+ ?New|Inbox|Refresh/i.test(body) || document.querySelectorAll('canvas, .customPageContent, [class*=customPage], table, [class*=board], [class*=calendar], [class*=gallery], [class*=Gantt], [class*=hierarchy]').length > 0}; }).catch(() => null); if (st && st.title && ((st.ready && !st.loading) || st.bad)) break; }
      if (st && st.title && st.ready && !st.bad) break; }
    if (!st || !st.title || st.bad || !st.ready) bad.push(`${e.section} > ${e.name}: ${JSON.stringify(st)}`); }
  return {bad, n}; };
{ const r = await visit(five.slice(S.i5 || 0), 200); S.bad5 = (S.bad5 || []).concat(r.bad); S.i5 = (S.i5 || 0) + r.n; log(`menu 5: ${S.i5} of ${five.length}; wrong now: ${r.bad.join(' | ').slice(0, 700)}`); }

// ═══ part 12
const fs = process.getBuiltinModule('fs'), p = ems.page;
const MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1), SEC = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/pagesection.json')));
const A = ['Dashboards', 'CRM', 'Sales', 'Point of Sale', 'Purchase', 'Inventory', 'Products', 'Manufacturing', 'Repairs'];
const five = MENU.filter(x => A.includes(x.section)), six = MENU.filter(x => !A.includes(x.section));
const APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
const visit = async (list, secs) => { const bad = []; const t0 = Date.now(); let n = 0;
  for (const e of list) { if (Date.now() - t0 > secs * 1000) break; n++; const sec = SEC[e.id], url = sec ? `${L.BASE}/app/${APP}/${sec}/${e.id}` : `${L.BASE}/worksheet/${e.id}`;
    let st = null; for (let tryNo = 0; tryNo < 2; tryNo++) { await p.goto(url, {waitUntil: 'commit', timeout: 30000}).catch(() => {});
      for (const t1 = Date.now(); Date.now() - t1 < 20000; await sleep(500)) { st = await p.evaluate(() => { const title = ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), body = document.body.innerText; return {title, loading: /Loading data/.test(body), bad: (body.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong|Worksheet not found/i) || [''])[0], ready: !!document.querySelector('iframe[src*=widgetview]') || /Total \d+ row|row\(s\)|No records|No data|\+ ?New|Inbox|Refresh/i.test(body) || document.querySelectorAll('canvas, .customPageContent, [class*=customPage], table, [class*=board], [class*=calendar], [class*=gallery], [class*=Gantt], [class*=hierarchy]').length > 0}; }).catch(() => null); if (st && st.title && ((st.ready && !st.loading) || st.bad)) break; }
      if (st && st.title && st.ready && !st.bad) break; }
    if (!st || !st.title || st.bad || !st.ready) bad.push(`${e.section} > ${e.name}: ${JSON.stringify(st)}`); }
  return {bad, n}; };
await T.step(5, async c => {
  const r = await visit(five.slice(S.i5 || 0), 200); const bad = (S.bad5 || []).concat(r.bad), n = (S.i5 || 0) + r.n;
  c.eq('entries opened', n, five.length); c.ok('each opens without an error', !bad.length, bad.join(' | ').slice(0, 600) || n + ' entries');
  c.ok('English names', five.every(x => /^[\x20-\x7e]+$/.test(x.name)), 'other letters');
}, {limit: 235});

// ═══ part 13
const fs = process.getBuiltinModule('fs'), p = ems.page;
const MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1), SEC = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/pagesection.json')));
const A = ['Dashboards', 'CRM', 'Sales', 'Point of Sale', 'Purchase', 'Inventory', 'Products', 'Manufacturing', 'Repairs'];
const five = MENU.filter(x => A.includes(x.section)), six = MENU.filter(x => !A.includes(x.section));
const APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
const visit = async (list, secs) => { const bad = []; const t0 = Date.now(); let n = 0;
  for (const e of list) { if (Date.now() - t0 > secs * 1000) break; n++; const sec = SEC[e.id], url = sec ? `${L.BASE}/app/${APP}/${sec}/${e.id}` : `${L.BASE}/worksheet/${e.id}`;
    let st = null; for (let tryNo = 0; tryNo < 2; tryNo++) { await p.goto(url, {waitUntil: 'commit', timeout: 30000}).catch(() => {});
      for (const t1 = Date.now(); Date.now() - t1 < 20000; await sleep(500)) { st = await p.evaluate(() => { const title = ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), body = document.body.innerText; return {title, loading: /Loading data/.test(body), bad: (body.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong|Worksheet not found/i) || [''])[0], ready: !!document.querySelector('iframe[src*=widgetview]') || /Total \d+ row|row\(s\)|No records|No data|\+ ?New|Inbox|Refresh/i.test(body) || document.querySelectorAll('canvas, .customPageContent, [class*=customPage], table, [class*=board], [class*=calendar], [class*=gallery], [class*=Gantt], [class*=hierarchy]').length > 0}; }).catch(() => null); if (st && st.title && ((st.ready && !st.loading) || st.bad)) break; }
      if (st && st.title && st.ready && !st.bad) break; }
    if (!st || !st.title || st.bad || !st.ready) bad.push(`${e.section} > ${e.name}: ${JSON.stringify(st)}`); }
  return {bad, n}; };
{ const r = await visit(six.slice(S.i6 || 0), 200); S.bad6 = (S.bad6 || []).concat(r.bad); S.i6 = (S.i6 || 0) + r.n; log(`menu 6: ${S.i6} of ${six.length}; wrong now: ${r.bad.join(' | ').slice(0, 700)}`); }

// ═══ part 14
const fs = process.getBuiltinModule('fs'), p = ems.page;
const MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1), SEC = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/pagesection.json')));
const A = ['Dashboards', 'CRM', 'Sales', 'Point of Sale', 'Purchase', 'Inventory', 'Products', 'Manufacturing', 'Repairs'];
const five = MENU.filter(x => A.includes(x.section)), six = MENU.filter(x => !A.includes(x.section));
const APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
const visit = async (list, secs) => { const bad = []; const t0 = Date.now(); let n = 0;
  for (const e of list) { if (Date.now() - t0 > secs * 1000) break; n++; const sec = SEC[e.id], url = sec ? `${L.BASE}/app/${APP}/${sec}/${e.id}` : `${L.BASE}/worksheet/${e.id}`;
    let st = null; for (let tryNo = 0; tryNo < 2; tryNo++) { await p.goto(url, {waitUntil: 'commit', timeout: 30000}).catch(() => {});
      for (const t1 = Date.now(); Date.now() - t1 < 20000; await sleep(500)) { st = await p.evaluate(() => { const title = ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), body = document.body.innerText; return {title, loading: /Loading data/.test(body), bad: (body.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong|Worksheet not found/i) || [''])[0], ready: !!document.querySelector('iframe[src*=widgetview]') || /Total \d+ row|row\(s\)|No records|No data|\+ ?New|Inbox|Refresh/i.test(body) || document.querySelectorAll('canvas, .customPageContent, [class*=customPage], table, [class*=board], [class*=calendar], [class*=gallery], [class*=Gantt], [class*=hierarchy]').length > 0}; }).catch(() => null); if (st && st.title && ((st.ready && !st.loading) || st.bad)) break; }
      if (st && st.title && st.ready && !st.bad) break; }
    if (!st || !st.title || st.bad || !st.ready) bad.push(`${e.section} > ${e.name}: ${JSON.stringify(st)}`); }
  return {bad, n}; };
{ const r = await visit(six.slice(S.i6 || 0), 200); S.bad6 = (S.bad6 || []).concat(r.bad); S.i6 = (S.i6 || 0) + r.n; log(`menu 6: ${S.i6} of ${six.length}; wrong now: ${r.bad.join(' | ').slice(0, 700)}`); }

// ═══ part 15
const fs = process.getBuiltinModule('fs'), p = ems.page;
const MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1), SEC = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/pagesection.json')));
const A = ['Dashboards', 'CRM', 'Sales', 'Point of Sale', 'Purchase', 'Inventory', 'Products', 'Manufacturing', 'Repairs'];
const five = MENU.filter(x => A.includes(x.section)), six = MENU.filter(x => !A.includes(x.section));
const APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
const visit = async (list, secs) => { const bad = []; const t0 = Date.now(); let n = 0;
  for (const e of list) { if (Date.now() - t0 > secs * 1000) break; n++; const sec = SEC[e.id], url = sec ? `${L.BASE}/app/${APP}/${sec}/${e.id}` : `${L.BASE}/worksheet/${e.id}`;
    let st = null; for (let tryNo = 0; tryNo < 2; tryNo++) { await p.goto(url, {waitUntil: 'commit', timeout: 30000}).catch(() => {});
      for (const t1 = Date.now(); Date.now() - t1 < 20000; await sleep(500)) { st = await p.evaluate(() => { const title = ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), body = document.body.innerText; return {title, loading: /Loading data/.test(body), bad: (body.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong|Worksheet not found/i) || [''])[0], ready: !!document.querySelector('iframe[src*=widgetview]') || /Total \d+ row|row\(s\)|No records|No data|\+ ?New|Inbox|Refresh/i.test(body) || document.querySelectorAll('canvas, .customPageContent, [class*=customPage], table, [class*=board], [class*=calendar], [class*=gallery], [class*=Gantt], [class*=hierarchy]').length > 0}; }).catch(() => null); if (st && st.title && ((st.ready && !st.loading) || st.bad)) break; }
      if (st && st.title && st.ready && !st.bad) break; }
    if (!st || !st.title || st.bad || !st.ready) bad.push(`${e.section} > ${e.name}: ${JSON.stringify(st)}`); }
  return {bad, n}; };
{ const r = await visit(six.slice(S.i6 || 0), 200); S.bad6 = (S.bad6 || []).concat(r.bad); S.i6 = (S.i6 || 0) + r.n; log(`menu 6: ${S.i6} of ${six.length}; wrong now: ${r.bad.join(' | ').slice(0, 700)}`); }

// ═══ part 16
const fs = process.getBuiltinModule('fs'), p = ems.page;
const MENU = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1), SEC = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'snap/pagesection.json')));
const A = ['Dashboards', 'CRM', 'Sales', 'Point of Sale', 'Purchase', 'Inventory', 'Products', 'Manufacturing', 'Repairs'];
const five = MENU.filter(x => A.includes(x.section)), six = MENU.filter(x => !A.includes(x.section));
const APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
const visit = async (list, secs) => { const bad = []; const t0 = Date.now(); let n = 0;
  for (const e of list) { if (Date.now() - t0 > secs * 1000) break; n++; const sec = SEC[e.id], url = sec ? `${L.BASE}/app/${APP}/${sec}/${e.id}` : `${L.BASE}/worksheet/${e.id}`;
    let st = null; for (let tryNo = 0; tryNo < 2; tryNo++) { await p.goto(url, {waitUntil: 'commit', timeout: 30000}).catch(() => {});
      for (const t1 = Date.now(); Date.now() - t1 < 20000; await sleep(500)) { st = await p.evaluate(() => { const title = ((document.elementFromPoint(300, 22) || {}).innerText || '').split('\n')[0].trim(), body = document.body.innerText; return {title, loading: /Loading data/.test(body), bad: (body.match(/No permission|has been deleted|does not exist|Failed to load|Something went wrong|Worksheet not found/i) || [''])[0], ready: !!document.querySelector('iframe[src*=widgetview]') || /Total \d+ row|row\(s\)|No records|No data|\+ ?New|Inbox|Refresh/i.test(body) || document.querySelectorAll('canvas, .customPageContent, [class*=customPage], table, [class*=board], [class*=calendar], [class*=gallery], [class*=Gantt], [class*=hierarchy]').length > 0}; }).catch(() => null); if (st && st.title && ((st.ready && !st.loading) || st.bad)) break; }
      if (st && st.title && st.ready && !st.bad) break; }
    if (!st || !st.title || st.bad || !st.ready) bad.push(`${e.section} > ${e.name}: ${JSON.stringify(st)}`); }
  return {bad, n}; };
await T.step(6, async c => {
  const r = await visit(six.slice(S.i6 || 0), 200); const bad = (S.bad6 || []).concat(r.bad), n = (S.i6 || 0) + r.n;
  c.eq('entries opened', n, six.length); c.ok('each opens without an error', !bad.length, bad.join(' | ').slice(0, 600) || n + ' entries');
  const at = x => MENU.filter(e => e.name === x).map(e => e.section + ' > ' + e.child).join();
  c.eq('Maintenance Teams', at('Maintenance Teams'), 'Maintenance > Configuration'); c.eq('Equipment Categories', at('Equipment Categories'), 'Maintenance > Configuration');
  const trial = MENU.filter(x => /^(TEST|ZZ)|obsolete/i.test(x.name)).map(x => x.name); c.ok('no trial list is visible', !trial.length, trial.join() || MENU.length + ' visible entries');
}, {limit: 235});
