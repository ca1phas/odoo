S.names = S.names || {enq: T.name('deck enquiry')}; const N = S.names, kedai = T.from('E2E-MASTER-01').names.co, ME = 'Boon Hong Chai (Travis)';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const PAGES = ['CRM','Sales','Point of Sale','Purchase','Inventory','Manufacturing','Repairs','Maintenance','Fleet','Invoicing','Expenses','Employees','Time Off','Recruitment','Project','Contacts'];
const columns = f => f.evaluate(() => [...document.querySelectorAll('.dk-col')].map(c => ({name: (c.querySelector('h3') || {}).innerText || '', bar: ((c.querySelector('.dk-bar') || {}).innerText || '').replace(/\s+/g, ' '), cards: [...c.querySelectorAll('.dk-card:not(.ghost)')].map(a => a.innerText.replace(/\s+/g, ' ')), more: !!c.querySelector('button.dk-btn.block')})));
const column = async (f, name) => { for (let i = 0; i < 10; i++) { const b = f.locator('.dk-col', {has: f.locator('h3', {hasText: new RegExp('^' + name + '$')})}).locator('button.dk-btn.block'); if (!(await b.count())) break; await b.first().click(); await sleep(600); } return (await columns(f)).find(c => c.name === name); };
const shownSum = t => { const m = t.match(/RM\s*([\d,.]+)\s*([kM]?)/); return m ? Number(m[1].replace(/,/g, '')) * (m[2] === 'k' ? 1000 : m[2] === 'M' ? 1e6 : 1) : NaN; };
const cardSum = col => col.cards.reduce((a, t) => a + num((t.match(/RM\s*[\d,]+\.\d\d/) || ['0'])[0]), 0);
const lite = async p => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === p); await ems.page.goto(`${L.BASE}/worksheet/${m.id}/view/${v.viewId}`, {waitUntil: 'commit', timeout: 20000}).catch(() => {}); let x = null;
  for (const t0 = Date.now(); Date.now() - t0 < 40000; await sleep(400)) { const g = ems.page.frames().find(z => /widgetview/.test(z.url())); x = g ? await Promise.race([g.evaluate(() => ({brand: (document.querySelector('.dk-brand') || {}).innerText || '', menus: document.querySelectorAll('button.dk-nav-b:not(.apps)').length, err: [...document.querySelectorAll('.dk-alert.danger, .dk-problem')].filter(e => e.offsetWidth).map(e => e.innerText).join(' ; '), js: (window.__deckErrors || []).join(' ; '), body: (document.querySelector('.dk-body, .dk-dash, .dk-main') ? 1 : 0)})), sleep(3000).then(() => null)]).catch(() => null) : null; if (x && x.brand === p && x.menus) { await sleep(1200); break; } } return x; };
const look = async list => { const bad = []; for (const p of list) { let x = await lite(p).catch(() => null); if (!x || x.brand !== p || !x.menus) x = await lite(p).catch(() => null); if (!x || x.brand !== p || !x.menus || x.err || x.js) bad.push(p + ': ' + JSON.stringify(x).slice(0, 120)); } return bad; };
await T.step(1, async c => {
  const bad = (S.bad || ['views 1-11 were not looked at']).concat(await look(PAGES.slice(11)));
  c.ok('every view shows its page with a menu and no error', !bad.length, bad.join(' | ') || '16 pages');
  const f = await view('CRM'); await f.locator('button.dk-nav-b.apps').click(); await sleep(1200); c.eq('tiles behind the Home Menu button', (await f.locator('button.dk-tile').allInnerTexts()).map(x => x.trim()).join(), PAGES.join());
  await f.locator('button.dk-tile', {hasText: /^Purchase$/}).click(); await sleep(2500); c.eq('a tile opens its page', await f.locator('.dk-brand').innerText(), 'Purchase');
  await ems.list('Operation Deck', 'All'); await sleep(3000); const tiles = (await ems.page.frames().find(x => /widgetview/.test(x.url()))?.locator('button.dk-tile').count().catch(() => 0)) || 0;
  c.saw('the view All shows: ' + (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ').match(/Total \d+ row[^.]{0,80}/)?.[0]);
  c.eq('tiles on the view All', tiles, 16);
}, {limit: 235});
