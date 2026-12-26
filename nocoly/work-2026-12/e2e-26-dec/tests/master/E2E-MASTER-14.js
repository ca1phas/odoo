// ═══ part 1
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
const lite = async p => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === p); await ems.page.goto(`${L.BASE}/worksheet/${m.id}/view/${v.viewId}`, {waitUntil: 'commit', timeout: 20000}).catch(() => {}); let x = null;
  for (const t0 = Date.now(); Date.now() - t0 < 40000; await sleep(400)) { const g = ems.page.frames().find(z => /widgetview/.test(z.url())); x = g ? await Promise.race([g.evaluate(() => ({brand: (document.querySelector('.dk-brand') || {}).innerText || '', menus: document.querySelectorAll('button.dk-nav-b:not(.apps)').length, err: [...document.querySelectorAll('.dk-alert.danger, .dk-problem')].filter(e => e.offsetWidth).map(e => e.innerText).join(' ; '), js: (window.__deckErrors || []).join(' ; '), body: (document.querySelector('.dk-body, .dk-dash, .dk-main') ? 1 : 0)})), sleep(3000).then(() => null)]).catch(() => null) : null; if (x && x.brand === p && x.menus) { await sleep(1200); break; } } return x; };
const look = async list => { const bad = []; for (const p of list) { let x = await lite(p).catch(() => null); if (!x || x.brand !== p || !x.menus) x = await lite(p).catch(() => null); if (!x || x.brand !== p || !x.menus || x.err || x.js) bad.push(p + ': ' + JSON.stringify(x).slice(0, 120)); } return bad; };
S.bad = await look(PAGES.slice(0, 5)); log('views 1-5 wrong: ' + (S.bad.join(' | ') || 'none'));

// ═══ part 2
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
const lite = async p => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === p); await ems.page.goto(`${L.BASE}/worksheet/${m.id}/view/${v.viewId}`, {waitUntil: 'commit', timeout: 20000}).catch(() => {}); let x = null;
  for (const t0 = Date.now(); Date.now() - t0 < 40000; await sleep(400)) { const g = ems.page.frames().find(z => /widgetview/.test(z.url())); x = g ? await Promise.race([g.evaluate(() => ({brand: (document.querySelector('.dk-brand') || {}).innerText || '', menus: document.querySelectorAll('button.dk-nav-b:not(.apps)').length, err: [...document.querySelectorAll('.dk-alert.danger, .dk-problem')].filter(e => e.offsetWidth).map(e => e.innerText).join(' ; '), js: (window.__deckErrors || []).join(' ; '), body: (document.querySelector('.dk-body, .dk-dash, .dk-main') ? 1 : 0)})), sleep(3000).then(() => null)]).catch(() => null) : null; if (x && x.brand === p && x.menus) { await sleep(1200); break; } } return x; };
const look = async list => { const bad = []; for (const p of list) { let x = await lite(p).catch(() => null); if (!x || x.brand !== p || !x.menus) x = await lite(p).catch(() => null); if (!x || x.brand !== p || !x.menus || x.err || x.js) bad.push(p + ': ' + JSON.stringify(x).slice(0, 120)); } return bad; };
S.bad = (S.bad || ['views 1-5 were not looked at']).concat(await look(PAGES.slice(5, 11))); log('views to 11 wrong: ' + (S.bad.join(' | ') || 'none'));

// ═══ part 3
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

// ═══ part 4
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
const inLeads = async () => api.find('Leads', '', ['Opportunity', 'Stage', 'Salesperson', 'Expected Revenue', 'Status'], {where: {'Opportunity': N.enq}});
await T.step(2, async c => {
  let f = await view('CRM');
  if (!(await inLeads()).length) { await f.locator('button', {hasText: /^\s*New\s*$/}).first().click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta('Leads'); await ems.fill({'Opportunity': N.enq, 'Contact': kedai, 'Expected Revenue': 5000}, {ws: 'Leads'}); await sleep(1500); c.saved('opportunity', await ems.submit()); await sleep(4000); }
  const l = await inLeads(); c.eq('one opportunity', l.length, 1); S.lead = l[0]._rowid;
  await c.until('Leads', S.lead, {'Stage': /^New/, 'Salesperson': ME, 'Expected Revenue': 5000}, 60);
  f = await view('CRM'); const col = await column(f, 'New'); c.ok('card in the column New', col.cards.some(x => x.includes(N.enq) && x.includes('RM 5,000.00')), (col.cards.find(x => x.includes(N.enq)) || 'no card').slice(0, 120));
  const sum = cardSum(col), shown = shownSum(col.bar); c.ok('amount above the column is the sum of its cards', Math.abs(sum - shown) <= (/k/.test(col.bar) ? 60 : /M/.test(col.bar) ? 60000 : 0.01), `${col.bar} against ${sum.toFixed(2)} of ${col.cards.length} cards`);
}, {limit: 235});
await T.step(3, async c => {
  let f = await view('CRM');
  if (!/^Qualified/.test((await api.get('Leads', T.need('lead'), ['Stage'])).Stage)) { await column(f, 'New'); const card = f.locator(`.dk-card[data-row="${S.lead}"]`); await card.scrollIntoViewIfNeeded(); const a = await card.boundingBox(); const q = await f.locator('.dk-col', {has: f.locator('h3', {hasText: /^Qualified$/})}).boundingBox();
    await ems.page.mouse.move(a.x + 40, a.y + 15); await ems.page.mouse.down(); await ems.page.mouse.move(a.x + 60, a.y + 25, {steps: 4}); await ems.page.mouse.move(q.x + q.width / 2, Math.max(q.y + 90, 260), {steps: 12}); await sleep(300); await ems.page.mouse.up(); await sleep(5000); }
  await c.until('Leads', S.lead, {'Stage': /^Qualified/}, 60);
  f = await view('CRM'); const col = await column(f, 'Qualified'); c.ok('still in Qualified after the reload', col.cards.some(x => x.includes(N.enq)), col.cards.length + ' cards');
  await ems.open('Leads', S.lead); await c.form({'Stage': /Qualified/});
}, {limit: 235});

// ═══ part 5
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
const INST = T.from('E2E-MASTER-08').names.inst;
const ordersOf = () => api.find('Orders', '', ['Number', 'Customer', 'Status', 'Opportunity', 'Total'], {where: {'Opportunity': T.need('lead')}});
const btn = (f, n) => f.locator('button', {hasText: new RegExp('^\\s*' + n + '\\s*$')}).first();
await T.step(4, async c => {
  if (!(await ordersOf()).length) { let f = await view('CRM'); const card = f.locator(`.dk-card[data-row="${T.need('lead')}"]`); await column(f, 'Qualified'); await card.scrollIntoViewIfNeeded(); await card.click(); await sleep(3000); await Deck.quiet(); await Deck.press('New Quotation'); await Deck.press('Make Quotation'); }
  let o = []; for (let i = 0; i < 30 && !o.length; i++) { await sleep(2000); o = await ordersOf(); } c.eq('one quotation on the opportunity', o.length, 1); S.order = o[0]._rowid;
  await c.until('Orders', S.order, {'Status': 'Quotation', 'Customer': kedai, 'Opportunity': N.enq}, 60); S.number = (await api.get('Orders', S.order, ['Number'])).Number;
  let f = await view('Sales'); await Deck.go('Orders', 'Quotations'); c.has('filter of the list', (await f.locator('[class*=facet]:visible').allInnerTexts()).join(' '), 'My Quotations');
  const r = await Deck.search(S.number); c.ok('the quotation is in the list', r.some(x => x.Number === S.number && x.Customer === kedai), JSON.stringify(r[0] || r).slice(0, 150));
}, {limit: 235});
await T.step(5, async c => {
  let f = await view('Sales'); await Deck.go('Orders', 'Quotations'); await Deck.search(S.number); await Deck.openRow(S.number);
  if (!(await api.related('Orders', S.order, 'Order Lines', ['Product'])).length) { await btn(f, 'Edit').click(); await ems.page.locator('.hap-modal:visible .customFormItem, .mdModal:visible .customFormItem').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta('Orders'); await ems.addRow('Order Lines', {'Product': INST, 'Quantity': 1}); c.saved('line', await ems.save()); await ems.page.locator('.hap-modal:visible .hap-modal-close, .hap-modal:visible .icon-close').last().click().catch(() => {}); await sleep(1500); }
  await c.until('Orders', S.order, {'Untaxed Amount': 120, 'Tax': 9.6, 'Total': 129.6}, 60);
  if ((await api.get('Orders', S.order, ['Status'])).Status === 'Quotation') { f = await view('Sales'); await Deck.go('Orders', 'Quotations'); await Deck.search(S.number); await Deck.openRow(S.number); await Deck.press('Confirm'); await sleep(2000); const d = await Deck.dialog(); if (d) { c.saw('window: ' + d.slice(0, 120)); await f.locator('.dk-dialog button', {hasText: /^\s*(Confirm|OK|Yes)\s*$/}).last().click(); } }
  await c.until('Orders', S.order, {'Status': 'Sales Order'}, 90);
  const has = async (menu, item) => { const g = await view('Sales'); await Deck.go(menu, item); const r = await Deck.search(S.number); return r.some(x => Object.values(x).includes(S.number)); };
  c.ok('in Orders > Orders', await has('Orders', 'Orders'), 'not listed'); c.ok('in Orders to Invoice', await has('To Invoice', 'Orders to Invoice'), 'not listed');
  f = await view('Sales'); await Deck.go('Orders', 'Orders'); await Deck.search(S.number); const fm = await Deck.openRow(S.number); c.eq('status bar', fm.on, 'Sales Order'); c.has('total on the page', fm.totals, 'RM 129.60');
  await ems.open('Orders', S.order); await c.form({'Status': 'Sales Order', 'Total': 129.6});
}, {limit: 235, again: true});
