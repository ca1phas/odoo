// ═══ part 1
const BASE = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398e292b4a9e0865a703/', PIPE = BASE + '6ab3ab4e2606f8c886a7e811', ANA = BASE + '6b2bab9612653931378f72cc';
S.names = S.names || { page: T.name('Page Trading'), neu: T.name('page deal new'), offer: T.name('page deal offer'), won: T.name('page deal won'), call: T.name('page call') }; const N = S.names;
const DEALS = [['neu', 1000, 'New'], ['offer', 2000, 'Proposition'], ['won', 3000, 'Won']];
const month = T.day(0).slice(0, 7).replace('-', '/');
const catching = async fn => { const p = ems.page, got = {}; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; p.on('response', h); try { await fn(got); } finally { p.off('response', h); } return got; };
const until = async (got, names) => { for (let i = 0; i < 60 && !names.every(n => got[n]); i++) await sleep(600); const miss = names.filter(n => !got[n]); if (miss.length) throw new Error('the page gave no ' + miss.join(', ')); };
const TILES = ['Open Opportunities', 'New', 'New Opportunities', 'Proposition', 'Won'];
const pipeTab = async name => { await ems.page.mouse.click(name === 'Reporting' ? 404 : 309, 77); };
const tiles = async () => { const got = await catching(async g => { await ems.go(PIPE, true); await sleep(9000); for (let i = 0; i < 4 && !TILES.every(n => g[n]); i++) { await pipeTab('Reporting'); await sleep(2500); await pipeTab('Pipeline'); await sleep(7000); } await until(g, TILES); }); return Object.fromEntries(TILES.map(n => [n, (got[n].map[0].value || []).reduce((s, x) => s + Number(x.v || 0), 0)])); };
const CHARTS = ['Opportunities by Stage', 'Expected Revenue by Stage'];
const charts = async () => { const got = await catching(async g => { await ems.go(PIPE, true); await sleep(9000); for (let i = 0; i < 4 && !CHARTS.every(n => g[n]); i++) { await pipeTab('Pipeline'); await sleep(2500); await pipeTab('Reporting'); await sleep(6000); } await until(g, CHARTS); });
  return CHARTS.map(n => { const d = got[n], vm = Object.values(d.valueMap || {})[0] || {}; return Object.fromEntries((d.map[0].value || []).map(x => [vm[x.x] || x.x, Number(x.v)])); }); };
const TABS = ['Pipeline by stage', 'Pipeline by salesperson', 'Activities done'];
// Pipeline Analysis: {table: {line: [count, revenue]} of this month}
const analysis = async shot => { const p = ems.page; const got = await catching(async g => { await ems.go(ANA, true); await sleep(3000); for (let i = 0; i < 7; i++) { await p.mouse.move(900, 600); await p.mouse.wheel(0, 900); await sleep(800); } await until(g, TABS); if (shot) await ems.shot(shot); });
  const out = {}; for (const n of TABS) { const d = got[n], f = Object.keys((d.data.x || [])[0] || {})[0], ids = f ? d.data.x[0][f] : [], vm = (d.valueMap || {})[f] || {}; out[n] = {}; const rev = d.yaxisList.find(y => /revenue/i.test(y.controlName) && !/prorat/i.test(y.controlName));
    for (const [t, at] of [['record_count', 0], [rev && rev.controlId, 1]]) { if (!t) continue; const row = d.data.data.find(r => r.t_id === t && !r.summary_col && r.y[0] === month); ids.forEach((id, i) => { if (row && row.data[i]) { let l = vm[id] || id; if (typeof l !== 'string') l = l.fullname || l.name || JSON.stringify(l); if (/fullname/.test(l)) l = JSON.parse(l).fullname; (out[n][l] = out[n][l] || [0, 0])[at] = row.data[i]; } }); } } return out; };
const line = (t, table, re) => Object.entries(t[table]).filter(([k]) => re.test(k)).reduce((s, [, v]) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
const total = (t, table) => Object.values(t[table]).reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const boardOf = async word => { const p = ems.page; await ems.go(PIPE, true); await sleep(9000); for (let i = 0; i < 4 && !(await p.locator('.boardDataRecordListWrap:visible').count()); i++) { await pipeTab('Reporting'); await sleep(2500); await pipeTab('Pipeline'); await sleep(8000); } await p.locator('.boardDataRecordListWrap').first().waitFor({ timeout: 30000 });
  await p.mouse.click(1371, 337); await sleep(800); await p.keyboard.type(word); await p.keyboard.press('Enter'); await sleep(5000);
  const cols = p.locator('.boardDataRecordListWrap'), out = {}; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700); const t = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'; out[t] = (await w.locator('.boardDataRecordItemWrap .titleText').allInnerTexts()).map(x => x.trim()); } return out; };
await T.step(1, async c => {
  if (!S.base) S.base = { tiles: await tiles(), charts: await charts(), ana: await analysis() };
  for (const [k, rev, stage] of DEALS) { if (!S[k]) { const r = await ems.create('Leads', { 'Opportunity': N[k], 'Company Name': N.page, 'Expected Revenue': rev }, 'My Pipeline'); c.saved(k, r); S[k] = r.rowId; await c.until('Leads', S[k], { 'Stage': 'New' }, 60); }
    if (stage !== 'New' && (await api.get('Leads', S[k], ['Stage']))['Stage'] !== stage) { await ems.open('Leads', S[k]); await press(c, stage); }
    await c.until('Leads', S[k], { 'Stage': stage, 'Salesperson': /Boon Hong Chai/, 'Expected Revenue': rev }, 60); }
}, { limit: 420 });
await T.step(2, async c => {
  const t = await tiles(); const d = Object.fromEntries(TILES.map(n => [n, t[n] - S.base.tiles[n]])); S.after2 = t; log('tiles before', JSON.stringify(S.base.tiles), 'now', JSON.stringify(t));
  for (const [n, w] of [['Open Opportunities', 2], ['New', 1], ['Proposition', 1], ['Won', 1], ['New Opportunities', 1]]) c.eq(`tile ${n} change`, d[n], w);
}, { limit: 150 });
await T.step(3, async c => {
  const b = await boardOf(T.name('page deal')); for (const [k, , stage] of DEALS) { const col = Object.keys(b).find(x => x.startsWith(stage)); c.ok(`${N[k]} in column ${stage}`, col && b[col].includes(N[k]), JSON.stringify(b).slice(0, 300)); } await ems.shot('CRM-12-3-board');
}, { limit: 150 });
await T.step(4, async c => {
  const a = await charts(); S.after4 = a; for (const [, rev, stage] of DEALS) { c.eq(`count ${stage} change`, (a[0][stage] || 0) - (S.base.charts[0][stage] || 0), 1); c.eq(`revenue ${stage} change`, (a[1][stage] || 0) - (S.base.charts[1][stage] || 0), rev); }
  await ems.shot('CRM-12-4-charts');
}, { limit: 150 });
await T.step(5, async c => {
  const a = await analysis('CRM-12-5-analysis'), b = S.base.ana;
  for (const [, rev, stage] of DEALS) { const x = line(a, 'Pipeline by stage', new RegExp('^' + stage + '$')), y = line(b, 'Pipeline by stage', new RegExp('^' + stage + '$')); c.eq(`by stage ${stage} change`, `${x[0] - y[0]} / ${x[1] - y[1]}`, `1 / ${rev}`); }
  const x = line(a, 'Pipeline by salesperson', /Boon Hong/), y = line(b, 'Pipeline by salesperson', /Boon Hong/); c.eq('salesperson change', `${x[0] - y[0]} / ${x[1] - y[1]}`, '3 / 6000');
  c.eq('totals of the two tables', total(a, 'Pipeline by stage').join(' / '), total(a, 'Pipeline by salesperson').join(' / '));
}, { limit: 150 });

// ═══ part 2
const BASE = '/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398e292b4a9e0865a703/', PIPE = BASE + '6ab3ab4e2606f8c886a7e811', ANA = BASE + '6b2bab9612653931378f72cc';
S.names = S.names || { page: T.name('Page Trading'), neu: T.name('page deal new'), offer: T.name('page deal offer'), won: T.name('page deal won'), call: T.name('page call') }; const N = S.names;
const DEALS = [['neu', 1000, 'New'], ['offer', 2000, 'Proposition'], ['won', 3000, 'Won']];
const month = T.day(0).slice(0, 7).replace('-', '/');
const catching = async fn => { const p = ems.page, got = {}; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; p.on('response', h); try { await fn(got); } finally { p.off('response', h); } return got; };
const until = async (got, names) => { for (let i = 0; i < 60 && !names.every(n => got[n]); i++) await sleep(600); const miss = names.filter(n => !got[n]); if (miss.length) throw new Error('the page gave no ' + miss.join(', ')); };
const TILES = ['Open Opportunities', 'New', 'New Opportunities', 'Proposition', 'Won'];
const pipeTab = async name => { await ems.page.mouse.click(name === 'Reporting' ? 404 : 309, 77); };
const tiles = async () => { const got = await catching(async g => { await ems.go(PIPE, true); await sleep(9000); for (let i = 0; i < 4 && !TILES.every(n => g[n]); i++) { await pipeTab('Reporting'); await sleep(2500); await pipeTab('Pipeline'); await sleep(7000); } await until(g, TILES); }); return Object.fromEntries(TILES.map(n => [n, (got[n].map[0].value || []).reduce((s, x) => s + Number(x.v || 0), 0)])); };
const CHARTS = ['Opportunities by Stage', 'Expected Revenue by Stage'];
const charts = async () => { const got = await catching(async g => { await ems.go(PIPE, true); await sleep(9000); for (let i = 0; i < 4 && !CHARTS.every(n => g[n]); i++) { await pipeTab('Pipeline'); await sleep(2500); await pipeTab('Reporting'); await sleep(6000); } await until(g, CHARTS); });
  return CHARTS.map(n => { const d = got[n], vm = Object.values(d.valueMap || {})[0] || {}; return Object.fromEntries((d.map[0].value || []).map(x => [vm[x.x] || x.x, Number(x.v)])); }); };
const TABS = ['Pipeline by stage', 'Pipeline by salesperson', 'Activities done'];
// Pipeline Analysis: {table: {line: [count, revenue]} of this month}
const analysis = async shot => { const p = ems.page; const got = await catching(async g => { await ems.go(ANA, true); await sleep(3000); for (let i = 0; i < 7; i++) { await p.mouse.move(900, 600); await p.mouse.wheel(0, 900); await sleep(800); } await until(g, TABS); if (shot) await ems.shot(shot); });
  const out = {}; for (const n of TABS) { const d = got[n], f = Object.keys((d.data.x || [])[0] || {})[0], ids = f ? d.data.x[0][f] : [], vm = (d.valueMap || {})[f] || {}; out[n] = {}; const rev = d.yaxisList.find(y => /revenue/i.test(y.controlName) && !/prorat/i.test(y.controlName));
    for (const [t, at] of [['record_count', 0], [rev && rev.controlId, 1]]) { if (!t) continue; const row = d.data.data.find(r => r.t_id === t && !r.summary_col && r.y[0] === month); ids.forEach((id, i) => { if (row && row.data[i]) { let l = vm[id] || id; if (typeof l !== 'string') l = l.fullname || l.name || JSON.stringify(l); if (/fullname/.test(l)) l = JSON.parse(l).fullname; (out[n][l] = out[n][l] || [0, 0])[at] = row.data[i]; } }); } } return out; };
const line = (t, table, re) => Object.entries(t[table]).filter(([k]) => re.test(k)).reduce((s, [, v]) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
const total = (t, table) => Object.values(t[table]).reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const boardOf = async word => { const p = ems.page; await ems.go(PIPE, true); await sleep(9000); for (let i = 0; i < 4 && !(await p.locator('.boardDataRecordListWrap:visible').count()); i++) { await pipeTab('Reporting'); await sleep(2500); await pipeTab('Pipeline'); await sleep(8000); } await p.locator('.boardDataRecordListWrap').first().waitFor({ timeout: 30000 });
  await p.mouse.click(1371, 337); await sleep(800); await p.keyboard.type(word); await p.keyboard.press('Enter'); await sleep(5000);
  const cols = p.locator('.boardDataRecordListWrap'), out = {}; for (let i = 0; i < await cols.count(); i++) { const w = cols.nth(i); await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(700); const t = (await w.locator('.boardTitle').count()) ? (await w.locator('.boardTitle').first().innerText()).trim() : 'Not specified'; out[t] = (await w.locator('.boardDataRecordItemWrap .titleText').allInnerTexts()).map(x => x.trim()); } return out; };
const viewName = url => { const m = url.match(/\/([0-9a-f]{24})\/([0-9a-f]{24})(?:[?#]|$)/); if (!m) return url.slice(-60); const fs = process.getBuiltinModule('fs'); let found; const walk = o => { if (found || !o || typeof o !== 'object') return; if (o.viewId === m[2] && o.name) { found = o.name; return; } Object.values(o).forEach(walk); }; const f = path.join(L.ROOT, 'snap/ws/' + m[1] + '.json'); if (fs.existsSync(f)) walk(JSON.parse(fs.readFileSync(f))); const ws = ['Activities', 'Contacts', 'Leads', 'Orders'].find(w => { const x = L.wsMeta(w); return (x.id || x.worksheetId) === m[1]; }); return `${ws || m[1]} / ${found || m[2]}`; };
await T.step(6, async c => {
  const p = ems.page;
  if (!S.act) { await ems.open('Leads', T.need('neu')); await ems.press('Schedule Activity', { confirm: false }); await p.locator('.workSheetNewRecord .customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(600, 7000); ems.cur = L.wsMeta('Activities'); await ems.fill({ 'Activity Types': 'Call' }); await ems.idle(700, 6000); await ems.fill({ 'Summary': N.call, 'Due Date': T.day(1) }); const r = await ems.submit(); c.saved('call', r); S.act = r.rowId; }
  if (S.calls0 === undefined) S.calls0 = line(await analysis(), 'Activities done', /^Call$/)[0];
  if ((await api.get('Activities', T.need('act'), ['Status']))['Status'] !== 'Done') { await ems.open('Activities', S.act); await press(c, 'Mark Done'); }
  await c.until('Activities', S.act, { 'Status': 'Done' }, 60);
  let now; for (let i = 0; i < 3; i++) { now = line(await analysis('CRM-12-6-analysis'), 'Activities done', /^Call$/)[0]; if (now > S.calls0) break; await sleep(8000); }
  c.eq('Calls done this month, change', now - S.calls0, 1);
}, { limit: 290 });
await T.step(7, async c => {
  const p = ems.page, go = async tab => { await ems.go(PIPE, true); await sleep(8000); await pipeTab(tab); await sleep(2500); };
  for (const [tab, name, want] of [['Pipeline', 'My Activities', /^Activities \/ My Activities/], ['Pipeline', 'My Quotations', /^Orders \/ .*Quotation/], ['Pipeline', 'Customers', /^Contacts \/ Customers/], ['Reporting', 'Forecast', /^Leads \/ Forecast/], ['Reporting', 'Opportunities', /^Leads \/ (All )?(Opportunities|Pipeline|My Pipeline)/]]) {
    await go(tab); const n0 = p.context().pages().length; const t = p.getByText(name, { exact: true }).locator('visible=true').last(); await t.click(); await sleep(6000); const extra = p.context().pages().slice(n0); c.eq(`${name} opens`, viewName(extra.length ? extra[0].url() : p.url()), want); for (const q of extra) await q.close(); }
  await go('Pipeline'); await p.locator('button, div, span, a').filter({ hasText: /^\s*New Opportunity\s*$/ }).locator('visible=true').last().click(); await p.locator('.customFormItem:visible').first().waitFor({ timeout: 25000 }); await sleep(2500); ems.cur = L.wsMeta('Leads');
  c.eq('new form: Salesperson', await ems.value('Salesperson'), /Boon Hong Chai/); c.eq('new form: Stage', await ems.value('Stage'), /New$/); await ems.shot('CRM-12-7-newopp'); await ems.cancelNew();
}, { limit: 290 });
await T.step(8, async c => {
  if ((await api.get('Leads', T.need('neu'), ['Status']))['Status'] !== 'Lost') { await ems.open('Leads', S.neu); await press(c, 'Lost'); } await c.until('Leads', S.neu, { 'Status': 'Lost' }, 60);
  const t = await tiles(); for (const n of ['Open Opportunities', 'New', 'New Opportunities']) c.eq(`tile ${n} against step 2`, t[n] - S.after2[n], -1);
  const a = await charts(); c.eq('chart count New, change', (a[0]['New'] || 0) - (S.after4[0]['New'] || 0), -1); c.eq('chart revenue New, change', (a[1]['New'] || 0) - (S.after4[1]['New'] || 0), -1000); await ems.shot('CRM-12-8-charts');
}, { limit: 240 });
await T.step(9, async c => {
  const p = ems.page, cut = () => p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.left > 250 && r.top < 1000 && r.width > 20 && !e.children.length && e.textContent.trim() && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow === 'ellipsis' && !e.closest('.boardDataRecordListWrap'); }).map(e => e.textContent.trim()));
  const t = await tiles(); await sleep(1000); c.eq('tile titles cut off', (await cut()).join(' | '), ''); c.ok('all tiles filled', TILES.every(n => t[n] !== undefined), JSON.stringify(t)); await ems.shot('CRM-12-9-pipeline');
  const a = await charts(); c.ok('both charts filled', a.every(x => Object.keys(x).length), ''); c.eq('chart titles cut off', (await cut()).join(' | '), '');
  const n = await analysis(); c.ok('tables filled', TABS.every(k => Object.keys(n[k]).length), Object.keys(n).join()); c.eq('analysis titles cut off', (await cut()).join(' | '), ''); await ems.shot('CRM-12-9-analysis');
}, { limit: 290 });
await T.step(10, async c => {
  if ((await api.get('Leads', T.need('offer'), ['Status']))['Status'] !== 'Lost') { await ems.open('Leads', S.offer); await press(c, 'Lost'); } await c.until('Leads', S.offer, { 'Status': 'Lost' }, 60);
  const b = await boardOf(T.name('page deal')); c.ok('offer gone from the board', !Object.values(b).flat().includes(N.offer), '');
  const t = await tiles(); c.eq('Open Opportunities against the figure before step 1', t['Open Opportunities'], S.base.tiles['Open Opportunities']);
}, { limit: 240 });
