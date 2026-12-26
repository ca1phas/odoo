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
await T.step(3, async c => {
  const t = await api.get('Transfers', T.need('receipt'), ['Reference', 'Operation Type', 'Status']); S.ref = t.Reference; const [house] = t['Operation Type'].split(':');
  let f = await view('Inventory'); await Deck.go('Overview'); await sleep(2000);
  if (t.Status !== 'Done') {
    const card = f.locator('article.dk-bcard').filter({has: f.locator('button.title', {hasText: /^Receipts$/})}).filter({has: f.locator('.dk-bsub', {hasText: house})}).first(); await card.waitFor({timeout: 30000});
    const main = card.locator('.dk-bmain button.primary'); for (let i = 0; i < 40 && !/\d/.test(await main.innerText()); i++) await sleep(700); const said = num((await main.innerText()).match(/\d[\d,]*/)?.[0]); c.saw('button: ' + await main.innerText());
    await main.click(); await sleep(3000); const l = await listCount(f); c.eq('number on the button = the list', l.n, said);
    await Deck.search(S.ref); const r = await Deck.rows(); c.ok('own receipt in the list', r.some(x => Object.values(x).includes(S.ref)), r.length + ' rows');
    await Deck.openRow(S.ref); await Deck.press('Validate'); await sleep(2000); const d = await Deck.dialog(); if (d) c.saw('window: ' + d.slice(0, 120)); }
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 90);
  f = await view('Inventory'); await Deck.go('Overview'); const card = f.locator('article.dk-bcard').filter({has: f.locator('button.title', {hasText: /^Receipts$/})}).filter({has: f.locator('.dk-bsub', {hasText: house})}).first(); await card.locator('.dk-bmain button.primary').click(); await sleep(3000); await Deck.search(S.ref); const r = await Deck.rows(); c.ok('has left the list', !r.some(x => Object.values(x).includes(S.ref)), r.length + ' rows');
}, {limit: 235});
await T.step(4, async c => {
  const p = await api.find('Products', '', ['Name', 'On Hand'], {where: {'Name': B.glass}}); let f = await view('Inventory'); await Deck.go('Reporting', 'Stock'); await Deck.search(B.glass); await sleep(1500);
  const r = await Deck.rows(); c.saw('row: ' + JSON.stringify(r[0]).slice(0, 200)); const row = r.find(x => Object.values(x).some(v => v.endsWith(B.glass))) || {}; c.eq('On Hand on the page', row['On Hand'], 10); await c.rec('Products', p[0]._rowid, {'On Hand': 10});
}, {limit: 235});
