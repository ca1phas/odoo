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
await T.step(5, async c => {
  const mos = async () => api.find('Manufacturing Orders', G.box, ['Reference', 'State', 'Product', 'Creation Time'], {pageSize: 20}).then(r => r.filter(x => String(x.Product).endsWith(G.box)));
  let f = await view('Manufacturing'); await Deck.go('Overview'); await sleep(2000);
  if (!S.mo) { const had = (await mos()).map(x => x._rowid); await f.locator('button[title="Actions"]').first().click(); await sleep(800); c.saved('order', await newOn(f, 'Manufacturing Orders', {'Product': G.box, 'Quantity To Produce': 1}, null, null, /New Manufacturing Order/)); let m = []; for (let i = 0; i < 20 && !m.length; i++) { m = (await mos()).filter(x => !had.includes(x._rowid)); if (!m.length) await sleep(2000); } c.eq('one new order', m.length, 1); S.mo = m[0]._rowid; }
  await c.lines('Manufacturing Orders', T.need('mo'), 'Components', [{'Product': /jar/, 'To Consume': 1}, {'Product': /candle/, 'To Consume': 2}], {secs: 60});
  const o = await api.get('Manufacturing Orders', S.mo, ['Reference', 'State']); S.moNo = o.Reference; c.eq('State', o.State, 'Draft');
  f = await view('Manufacturing'); await Deck.go('Overview'); const tile = f.locator('.dk-motiles button').filter({hasText: 'Draft'}).first(); await tile.waitFor({timeout: 30000}); await sleep(2500); const said = num((await tile.innerText()).match(/\d[\d,]*/)?.[0]); await tile.click(); await sleep(2500); const l = await listCount(f); c.eq('tile Draft = its list', l.n, said);
  await Deck.search(S.moNo); c.ok('the order is in it', (await Deck.rows()).some(r => Object.values(r).includes(S.moNo)), S.moNo);
  await Deck.openRow(S.moNo); await Deck.press('Cancel'); await sleep(1500); const d = await Deck.dialog(); if (d) { c.saw('window: ' + d.slice(0, 120)); await f.locator('.dk-dialog button:visible').filter({hasNotText: /^\s*(Discard|Close|Back|No)\s*$/}).filter({hasText: /Cancel Order|Confirm|OK|Yes|Cancel/}).first().click(); }
  await c.until('Manufacturing Orders', S.mo, {'State': 'Cancelled'}, 90);
  f = await view('Manufacturing'); await Deck.go('Overview'); await f.locator('.dk-motiles button').filter({hasText: 'Draft'}).first().click(); await sleep(2500); await Deck.search(S.moNo); const r = await Deck.rows(); c.ok('no longer behind Draft', !r.some(x => Object.values(x).includes(S.moNo)), r.length + ' rows');
}, {limit: 235});
