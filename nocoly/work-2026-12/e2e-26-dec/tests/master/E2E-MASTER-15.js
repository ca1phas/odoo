// ═══ part 1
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
S.names = S.names || {ref: T.name('deck request'), team: T.name('deck team'), tap: T.name('leaking tap')};
const N = S.names;
await T.step(1, async c => {
  let f = await view('Purchase');
  if (!(await one('Purchase Orders', 'Vendor Reference', N.ref)).length) c.saved('request', await newOn(f, 'Purchase Orders', {'Vendor': B.ven, 'Vendor Reference': N.ref}, 'Order Lines', {'Product': B.glass, 'Quantity': 10}));
  const o = await one('Purchase Orders', 'Vendor Reference', N.ref); c.eq('one request', o.length, 1); S.po = o[0]._rowid;
  await c.until('Purchase Orders', S.po, {'Total': 90, 'Untaxed Amount': 90}, 60); S.poNo = (await api.get('Purchase Orders', S.po, ['Order Reference']))['Order Reference'];
  await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Unit Price': 9}], {secs: 30});
  for (const [title, label] of [['All New', 'all'], ['My New', 'my']]) { f = await view('Purchase'); await Deck.go('Orders', 'Requests for Quotation').catch(() => {}); const k = f.locator(`button.dk-kpi[title="${title}"]`); await k.waitFor({timeout: 30000}); await sleep(2000); const said = num((await k.innerText()).replace(/★.*/s, '').match(/\d[\d,]*/)?.[0]); await k.click(); await sleep(2500); const l = await listCount(f); c.eq(`counter New ${label} = the list`, l.n, said);
    await Deck.search(S.poNo); c.ok(`own request in the list of ${label}`, (await Deck.rows()).some(r => Object.values(r).includes(S.poNo)), 'not listed'); }
}, {limit: 235});

// ═══ part 2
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
await T.step(2, async c => {
  let f = await view('Purchase'); await Deck.go('Orders', 'Requests for Quotation');
  if (/^RFQ/.test((await api.get('Purchase Orders', T.need('po'), ['Status'])).Status)) { await Deck.search(S.poNo); await Deck.openRow(S.poNo); await Deck.press('Confirm Order'); await sleep(1500); const d = await Deck.dialog(); if (d) { c.saw('window: ' + d.slice(0, 100)); await f.locator('.dk-dialog button.primary, .dk-dialog button').filter({hasText: /Confirm|OK|Yes/}).last().click(); } }
  await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order'}, 90);
  await Deck.go('Orders', 'Purchase Orders'); const a = await Deck.search(S.poNo); c.ok('under Purchase Orders', a.some(r => Object.values(r).includes(S.poNo)), a.length + ' rows');
  f = await view('Purchase'); await Deck.go('Orders', 'Requests for Quotation'); await f.locator('button.dk-kpi[title="All New"]').click(); await sleep(2500); await Deck.search(S.poNo); const b = await Deck.rows(); c.ok('no longer behind New', !b.some(r => Object.values(r).includes(S.poNo)), b.length + ' rows');
  let rec = []; for (let i = 0; i < 30 && !rec.length; i++) { rec = await api.related('Purchase Orders', S.po, 'Receipts', []); if (!rec.length) await sleep(2000); } c.eq('one receipt', rec.length, 1); S.receipt = rec[0]._rowid;
  await c.lines('Transfers', S.receipt, 'Detailed Operations', [{'Product': B.glass, 'Quantity': 10}], {secs: 60});
}, {limit: 235});

// ═══ part 3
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

// ═══ part 4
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
