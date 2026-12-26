const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
S.names = S.names || {enq: T.name('deck enquiry')}; const N = S.names, kedai = T.from('E2E-MASTER-01').names.co, ME = 'Boon Hong Chai (Travis)';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const PAGES = ['CRM','Sales','Point of Sale','Purchase','Inventory','Manufacturing','Repairs','Maintenance','Fleet','Invoicing','Expenses','Employees','Time Off','Recruitment','Project','Contacts'];
const columns = f => f.evaluate(() => [...document.querySelectorAll('.dk-col')].map(c => ({name: (c.querySelector('h3') || {}).innerText || '', bar: ((c.querySelector('.dk-bar') || {}).innerText || '').replace(/\s+/g, ' '), cards: [...c.querySelectorAll('.dk-card:not(.ghost)')].map(a => a.innerText.replace(/\s+/g, ' ')), more: !!c.querySelector('button.dk-btn.block')})));
const column = async (f, name) => { for (let i = 0; i < 10; i++) { const b = f.locator('.dk-col', {has: f.locator('h3', {hasText: new RegExp('^' + name + '$')})}).locator('button.dk-btn.block'); if (!(await b.count())) break; await b.first().click(); await sleep(600); } return (await columns(f)).find(c => c.name === name); };
const shownSum = t => { const m = t.match(/RM\s*([\d,.]+)\s*([kM]?)/); return m ? Number(m[1].replace(/,/g, '')) * (m[2] === 'k' ? 1000 : m[2] === 'M' ? 1e6 : 1) : NaN; };
const cardSum = col => col.cards.reduce((a, t) => a + num((t.match(/RM\s*[\d,]+\.\d\d/) || ['0'])[0]), 0);
await T.step(9, async c => {
  let f = await view('Point of Sale'); await Deck.go('Dashboard'); await sleep(3000);
  const read = async () => ({cards: (await f.locator('.pos-card').allInnerTexts()).map(x => x.trim()), shops: (await api.find('POS Configs', '', ['Point of Sale Name', 'Active'], {pageSize: 500})).filter(x => x.Active !== 'off').map(x => x['Point of Sale Name']), open: (await api.find('Sessions', '', ['Status', 'POS Configuration', 'Opened By'], {pageSize: 2000})).filter(x => x.Status !== 'Closed & Posted')});
  const a = await read(), names = a.cards.map(t => t.split('\n')[0].trim());
  c.eq('one card for every active shop', names.slice().sort().join(' | '), a.shops.slice().sort().join(' | '));
  const wrong = []; for (const t of a.cards) { const n = t.split('\n')[0].trim(), x = a.open.find(o => o['POS Configuration'] === n); if (x ? !(/Continue Selling|\bClose\b/.test(t.replace('Closed', '')) && t.includes(x['Opened By'])) : !/Open Register/.test(t)) wrong.push(n + ': ' + t.replace(/\s+/g, ' ').slice(0, 100)); }
  c.ok('open shops offer Continue Selling or Close and name who opened, the others Open Register', !wrong.length, wrong.join(' ; ') || `${a.open.length} open of ${a.cards.length}`);
  const shop = 'TEST 26DEC POS shop', ses = (await api.find('Sessions', '', ['Session ID', 'POS Configuration'], {pageSize: 2000})).filter(x => x['POS Configuration'] === shop).map(x => x['Session ID']);
  const card = f.locator('.pos-card').filter({hasText: shop}).first(); await card.locator('button[title*="ore"], button[title*="enu"], [class*=dots], button:has(svg):not(:has-text("Open Register"))').first().click(); await sleep(800); await f.locator('button:visible, [role=menuitem]:visible, a:visible').filter({hasText: /^\s*Orders\s*$/}).last().click(); await sleep(5000);
  const rows = await Deck.rows(), pager = async () => Number((((await f.locator('.dk').first().innerText()).replace(/\s+/g, ' ').match(/\d+-\d+ \/ (\d+)/)) || [])[1]);
  const total = await pager() || rows.length, stored = (await api.find('POS Orders', '', ['Session'], {pageSize: 2000})).filter(x => ses.includes(x.Session)).length;
  c.ok('only that shop\'s orders', rows.length && rows.every(r => r['Point of Sale'] === shop), rows.filter(r => r['Point of Sale'] !== shop).length + ' of another shop'); c.eq('as many orders as the shop has', total, stored);
  await Deck.go('Orders', 'Sessions'); await sleep(3000); const n = await pager() || (await Deck.rows()).length; c.eq('number of sessions as in the app', n, (await api.find('Sessions', '', ['Status'], {pageSize: 2000})).length);
}, {limit: 235});
