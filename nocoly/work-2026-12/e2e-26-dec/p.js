const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const B = T.from('E2E-MASTER-02').names, G = T.from('E2E-MASTER-08').names, H = T.from('E2E-MASTER-01').names.co;
const btn = (f, re) => f.locator('button:visible', {hasText: re}).first();
const newOn = async (f, ws, fields, table, line, label = /^\s*New\s*$/) => { await btn(f, label).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta(ws); await ems.fill(fields, {ws}); if (table) await ems.addRow(table, line); await sleep(1500); const r = await ems.submit(); await sleep(3000); return r; };
const listCount = async f => { await Deck.quiet(); const rows = await Deck.rows(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const m = t.match(/\d+-\d+ \/ (\d+)/); return {n: m ? Number(m[1]) : rows.length, rows}; };
const one = async (ws, col, value, show = []) => api.find(ws, '', [col, ...show], {where: {[col]: value}});
S.names = S.names || {svc: T.name('deck service'), park: T.name('deck parking'), job: T.name('glass blower'), app: T.name('deck applicant'), prj: T.name('deck project'), task: T.name('deck task')};
const N = S.names; const P = T.from('E2E-MASTER-08').names.parking;
const saleCard = f => f.locator('.dk-bcard').filter({has: f.locator('button', {hasText: /^\s*New Invoice\s*$/})}).first();
const kpi = async (f, label) => { const b = saleCard(f).locator('button').filter({hasText: label}).first(); await b.waitFor({timeout: 30000}); for (let i = 0; i < 40 && !/\d/.test(await b.innerText()); i++) await sleep(700); return {b, text: (await b.innerText()).replace(/\s+/g, ' ')}; };
const dash = async () => { const f = await view('Invoicing'); await Deck.go('Dashboard'); await saleCard(f).waitFor({timeout: 30000}); await sleep(3000); return f; };
const invoices = () => api.find('Invoices', '', ['Customer / Vendor', 'Status', 'Amount Due'], {where: {'Customer / Vendor': T.need('co')}, pageSize: 100});
const modal = () => ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}).then(() => sleep(5000));
const pcard = async () => { const f = await view('Project'); await Deck.go('Projects').catch(() => {}); await f.locator('button[title="Overview"]').first().click({timeout: 30000}); await f.locator('article.dk-bcard').first().waitFor({timeout: 45000}); await Deck.search(N.prj); const k = f.locator('article.dk-bcard').filter({hasText: N.prj}).first(); await k.waitFor({timeout: 30000}); await sleep(3000); return {f, k, text: (await k.innerText()).replace(/\s+/g, ' ')}; };
if (!(await one('Projects', 'Name', N.prj)).length) { const f = await view('Project'); await Deck.go('Projects').catch(() => {}); await sleep(2500); const r = await newOn(f, 'Projects', {'Name': N.prj}, null, null); if (!r.ok && r.errors && r.errors.length) throw new Error('project not saved ' + JSON.stringify(r).slice(0, 200)); await sleep(8000); }
S.prjId = (await one('Projects', 'Name', N.prj))[0]._rowid;
if (!(await one('Tasks', 'Title', N.task)).length) { const x = await pcard(); await x.k.locator('.dk-bmain button', {hasText: /Tasks/}).first().click(); await sleep(4000); await btn(x.f, /^\s*New\s*$/).click(); await modal(); ems.cur = L.wsMeta('Tasks'); await ems.fill({'Title': N.task}, {ws: 'Tasks'});
  const who = ems.page.locator('.hap-modal:visible .customFormItem, .mdModal:visible .customFormItem').filter({hasText: /^\s*Assignees/}).first(); if (/Boon Hong/.test(await who.innerText())) { S.prefilled = 1; await who.getByText('Boon Hong Chai (Travis)').hover(); await sleep(600); await who.locator('.tagDel, .icon-close, .icon-cancel, [class*=remove], [class*=del]').filter({visible: true}).first().click(); await sleep(800); if (/Boon Hong/.test(await who.innerText())) throw new Error('the assignee stays in the form'); }
  await sleep(1000); const r = await ems.submit(); log('task submitted ' + JSON.stringify(r).slice(0, 150)); await sleep(3000); }
log('prefilled assignee: ' + S.prefilled);
