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

// ═══ part 5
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
const N = S.names;
await T.step(6, async c => {
  const all = () => api.find('Repair Orders', '', ['Repair Reference', 'Status', 'Customer', 'Product to Repair', 'Creation Time'], {pageSize: 1000});
  let f = await view('Repairs'); await Deck.go('Orders').catch(() => {}); await sleep(1500);
  if (!S.repair || (await api.get('Repair Orders', S.repair, ['Status'])).Status !== 'New') { const had = (await all()).map(x => x._rowid); c.saved('repair', await newOn(f, 'Repair Orders', {'Product to Repair': B.glass, 'Customer': H}, null, null)); let m = []; for (let i = 0; i < 20 && !m.length; i++) { m = (await all()).filter(x => !had.includes(x._rowid) && String(x['Product to Repair']).endsWith(B.glass)); if (!m.length) await sleep(2000); } c.eq('one new repair', m.length, 1); S.repair = m[0]._rowid; }
  await c.until('Repair Orders', T.need('repair'), {'Status': 'New', 'Customer': H}, 60); S.repNo = (await api.get('Repair Orders', S.repair, ['Repair Reference']))['Repair Reference'];
  f = await view('Repairs'); await Deck.go('Orders').catch(() => {}); await Deck.clear(); const l = await listCount(f); c.eq('page and app: number of repair orders', l.n, (await all()).length);
  await Deck.search(S.repNo); const r = await Deck.rows(); c.ok('on the page with Status New', r.some(x => Object.values(x).includes(S.repNo) && Object.values(x).includes('New')), JSON.stringify(r[0]).slice(0, 200));
  await Deck.openRow(S.repNo); await Deck.press('Cancel Repair'); await sleep(1500); const d = await Deck.dialog(); if (d) { c.saw('window: ' + d.slice(0, 120)); await f.locator('.dk-dialog button:visible').filter({hasText: /Cancel Repair|Confirm|OK|Yes/}).first().click(); }
  await c.until('Repair Orders', S.repair, {'Status': 'Cancelled'}, 90); const t0 = Date.now(); let on = ''; while (Date.now() - t0 < 45000) { on = (await Deck.form()).on; if (on === 'Cancelled') break; await sleep(1500); } c.eq('status on the page, without a reload', on, 'Cancelled'); c.saw(`the page showed it ${Math.round((Date.now() - t0) / 1000)} s after the stored status`);
}, {limit: 235});
await T.step(7, async c => {
  let f = await view('Maintenance');
  if (!(await one('Maintenance Teams', 'Team Name', N.team)).length) { await Deck.go('Configuration', 'Maintenance Teams'); c.saved('team', await newOn(f, 'Maintenance Teams', {'Team Name': N.team}, null, null)); }
  S.team = (await one('Maintenance Teams', 'Team Name', N.team))[0]._rowid;
  if (!(await one('Maintenance Requests', 'Subjects', N.tap)).length) { await Deck.go('Maintenance', 'Maintenance Requests'); c.saved('request', await newOn(f, 'Maintenance Requests', {'Subjects': N.tap, 'Team': N.team, 'Priority': 'High'}, null, null)); }
  S.req = (await one('Maintenance Requests', 'Subjects', N.tap))[0]._rowid;
  await c.until('Maintenance Teams', S.team, {'To Do': 1, 'High Priority': 1, 'Unscheduled': 1}, 90);
  f = await view('Maintenance'); await Deck.go('Dashboard'); const card = f.locator('.dk-bcard').filter({hasText: N.team}).first(); await card.waitFor({timeout: 30000}); await sleep(2500);
  const t = (await card.innerText()).replace(/\s+/g, ' '); c.eq('card', t, /1 To Do/); c.ok('Top Priorities 1 and Unscheduled 1', /\b1 Top Priorities/.test(t) && /\b1 Unscheduled/.test(t), t); c.ok('nothing Scheduled or Blocked', /\b0 Scheduled/.test(t) && /\b0 Blocked/.test(t), t);
  await card.locator('.dk-bmain button', {hasText: /To Do/}).first().click(); await f.locator('.dk-card:not(.ghost)').first().waitFor({timeout: 30000}); await sleep(2000); const cards = await f.locator('.dk-card:not(.ghost)').allInnerTexts(); c.eq('one request behind To Do', cards.length, 1); c.ok('it is this one', cards.some(x => x.includes(N.tap)), cards.join(' | ').slice(0, 150));
}, {limit: 235});

// ═══ part 6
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
const N = S.names;
await T.step(7, async c => {
  let f = await view('Maintenance');
  if (!(await one('Maintenance Teams', 'Team Name', N.team)).length) { await Deck.go('Configuration', 'Maintenance Teams'); c.saved('team', await newOn(f, 'Maintenance Teams', {'Team Name': N.team}, null, null)); }
  S.team = (await one('Maintenance Teams', 'Team Name', N.team))[0]._rowid;
  if (!(await one('Maintenance Requests', 'Subjects', N.tap)).length) { await Deck.go('Maintenance', 'Maintenance Requests'); c.saved('request', await newOn(f, 'Maintenance Requests', {'Subjects': N.tap, 'Team': N.team, 'Priority': 'High'}, null, null)); }
  S.req = (await one('Maintenance Requests', 'Subjects', N.tap))[0]._rowid;
  await c.until('Maintenance Teams', S.team, {'To Do': 1, 'High Priority': 1, 'Unscheduled': 1}, 90);
  f = await view('Maintenance'); await Deck.go('Dashboard'); const card = f.locator('.dk-bcard').filter({hasText: N.team}).first(); await card.waitFor({timeout: 30000}); await sleep(2500);
  const t = (await card.innerText()).replace(/\s+/g, ' '); c.eq('card', t, /1 To Do/); c.ok('Top Priorities 1 and Unscheduled 1', /\b1 Top Priorities/.test(t) && /\b1 Unscheduled/.test(t), t); c.ok('nothing Scheduled or Blocked', /\b0 Scheduled/.test(t) && /\b0 Blocked/.test(t), t);
  await card.locator('.dk-bmain button', {hasText: /To Do/}).first().click(); await f.locator('.dk-kanban:not(.bones) .dk-card:not(.ghost)').filter({hasText: /\w/}).first().waitFor({timeout: 30000}); await Deck.quiet(); await sleep(2500); const cards = (await f.locator('.dk-kanban:not(.bones) .dk-card:not(.ghost)').allInnerTexts()).filter(x => x.trim()); c.eq('one request behind To Do', cards.length, 1); c.ok('it is this one', cards.some(x => x.includes(N.tap)), cards.join(' | ').slice(0, 150));
}, {limit: 235});

// ═══ part 7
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
const N = S.names;
await T.step(8, async c => {
  let f = await view('Maintenance'); await Deck.go('Maintenance', 'Maintenance Requests'); await Deck.clear();
  if ((await api.get('Maintenance Requests', T.need('req'), ['State'])).State !== 'Cancelled') { await Deck.search(N.tap); const card = f.locator('.dk-card:not(.ghost), .dk-row').filter({hasText: N.tap}).first(); await card.click(); await f.locator('.dk-form').first().waitFor({timeout: 30000}); await Deck.quiet(); await Deck.press('Cancel'); await sleep(1500); const d = await Deck.dialog(); if (d) { c.saw('window: ' + d.slice(0, 120)); await f.locator('.dk-dialog button:visible').filter({hasNotText: /^\s*(Discard|Close|Back|No)\s*$/}).filter({hasText: /Confirm|OK|Yes|Cancel/}).first().click(); } }
  await c.until('Maintenance Requests', S.req, {'State': 'Cancelled'}, 60); await c.until('Maintenance Teams', T.need('team'), {'To Do': 0}, 90);
  f = await view('Maintenance'); await Deck.go('Dashboard'); const card = f.locator('.dk-bcard').filter({hasText: N.team}).first(); await card.waitFor({timeout: 30000}); await sleep(2500); const t = (await card.innerText()).replace(/\s+/g, ' '); c.ok('no request To Do on the card', !/[1-9]\d* To Do/.test(t) && /0 Scheduled/.test(t) && /0 Unscheduled/.test(t), t);
  if ((await api.get('Maintenance Teams', S.team, ['Active'])).Active !== 'off') { await Deck.go('Configuration', 'Maintenance Teams'); await Deck.search(N.team); await Deck.openRow(N.team); if (!(await Deck.form()).buttons.includes('Archive')) { await f.locator('.dk-acts button:visible', {hasText: /^\s*More\s*$/}).click(); await sleep(700); await f.locator('button:visible, [role=menuitem]:visible').filter({hasText: /^\s*Archive\s*$/}).last().click(); } else await Deck.press('Archive'); await sleep(1500); const d = await Deck.dialog(); if (d) { c.saw('window: ' + d.slice(0, 120)); await f.locator('.dk-dialog button:visible').filter({hasText: /Archive|Confirm|OK|Yes/}).first().click(); } }
  await c.until('Maintenance Teams', S.team, {'Active': 'off'}, 60);
  f = await view('Maintenance'); await Deck.go('Dashboard'); await f.locator('.dk-bcard').first().waitFor({timeout: 30000}); await sleep(3000); c.eq('team cards left with this name', await f.locator('.dk-bcard').filter({hasText: N.team}).count(), 0);
}, {limit: 235});

// ═══ part 8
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
S.plate = S.plate || T.code('plate', 8, '0123456789');
await T.step(9, async c => {
  const active = async () => (await api.find('Vehicles', '', ['License Plate', 'Active'], {pageSize: 1000})).filter(x => x.Active !== 'off').length;
  const F = async () => { const g = await view('Fleet'); await Deck.go('Fleet', 'Fleet').catch(() => {}); await g.locator('.dk-card:not(.ghost), .dk-row').first().waitFor({timeout: 30000}); await Deck.clear(); return g; };
  let f = await F();
  if (!S.car) { const model = (await api.find('Models', '', ['Model Name'], {pageSize: 5}).catch(() => []))[0]; const m = (await api.find('Vehicles', '', ['Model'], {pageSize: 20})).map(x => x.Model).filter(Boolean).pop(); c.saw('model ' + m); c.saved('vehicle', await newOn(f, 'Vehicles', {'Model': m, 'License Plate': S.plate}, null, null)); }
  const l = await api.find('Vehicles', '', ['License Plate', 'State', 'Name'], {where: {'License Plate': S.plate}}); c.eq('one vehicle', l.length, 1); S.car = l[0]._rowid;
  const onBoard = async () => { f = await F(); await Deck.search(S.plate); await sleep(2000); return f.evaluate(plate => [...document.querySelectorAll('.dk-col')].filter(col => col.innerText.includes(plate)).map(col => (col.querySelector('h3') || col).innerText.split('\n')[0]), S.plate); };
  const state = (await api.get('Vehicles', S.car, ['State'])).State; if ((await api.get('Vehicles', S.car, ['State'])) && !S.off) {
    f = await F(); const said = (await listCount(f)).n, n = num(((await f.locator('.dk').first().innerText()).match(/([\d,]+)\s+records/) || [])[1]); c.eq('vehicles on the page = active vehicles in the app', n || said, await active());
    const col = await onBoard(); c.ok('stands in the column of its State', col.length === 1 && (col[0] === (state || 'None') || (!state && /None|Undefined/.test(col[0]))), `column ${col.join()} / State "${state}"`);
    await ems.list('Vehicles', 'Vehicles'); await ems.listRows(S.plate); await sleep(2500); c.has('in Fleet > Vehicles', await ems.page.locator('body').innerText(), S.plate);
    f = await F(); await Deck.search(S.plate); await f.locator('.dk-card:not(.ghost), .dk-row').filter({hasText: S.plate}).first().click(); await f.locator('.dk-form').first().waitFor({timeout: 30000}); await Deck.quiet(); await f.locator('button', {hasText: /^\s*Edit\s*$/}).first().click(); await ems.page.locator('.hap-modal:visible .customFormItem, .mdModal:visible .customFormItem').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta('Vehicles'); await ems.fill({'Active': 'off'}, {ws: 'Vehicles'}); c.saved('unticked', await ems.save()); S.off = 1; }
  await c.until('Vehicles', S.car, {'Active': 'off'}, 60);
  c.eq('left the board', (await onBoard()).join(), '');
}, {limit: 235});
