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
  // the view All is hidden from users (fixes/changes.jsonl, E2E-MASTER-B4: only administrators see it): the start page is the Home Menu above
  const m = L.wsMeta('Operation Deck'), all = ((await api.call('Worksheet/GetWorksheetInfo', {worksheetId: m.id, getViews: true})).views || []).find(x => x.name === 'All');
  c.eq('the view All is hidden from users', all && all.advancedSetting && all.advancedSetting.showhide, 'hide');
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
  const has = async (menu, item) => { await Deck.go(menu, item); const r = await Deck.search(S.number); return r.some(x => Object.values(x).includes(S.number)); };
  c.ok('in Orders > Orders', await has('Orders', 'Orders'), 'not listed'); c.ok('in Orders to Invoice', await has('To Invoice', 'Orders to Invoice'), 'not listed');
  await Deck.go('Orders', 'Orders'); await Deck.search(S.number); const fm = await Deck.openRow(S.number); c.eq('status bar', fm.on, 'Sales Order'); c.has('total on the page', fm.totals, 'RM 129.60');
  await ems.open('Orders', S.order); await c.form({'Status': 'Sales Order', 'Total': 129.6});
}, {limit: 235, again: true});
// ═══ part 6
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
const k = T.from('E2E-MASTER-01');
const confirmed = async () => { let sum = 0, n = 0; for (const x of (await api.find('Orders', '', ['Status'], {where: {'Customer': k.co}, pageSize: 200})).filter(y => y.Status === 'Sales Order')) { sum += num((await api.get('Orders', x._rowid, ['Untaxed Amount']))['Untaxed Amount']); n++; } return {sum, n}; };
await T.step(6, async c => {
  let f = await view('Sales'); await Deck.go('Reporting', 'Sales'); const i = f.locator('input[placeholder^="Search"]:visible').first(); await i.click(); await i.fill(kedai); await sleep(1500);
  await f.getByText('Search everything for:', {exact: false}).first().click(); await sleep(2500); await f.locator('button[title="Pivot"], button[aria-label="Pivot"]').first().click(); await sleep(4000);
  const want = await confirmed(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const m = t.match(/Untaxed Total(?: Untaxed Total)? Total ((?:RM [\d,.]+ ?)+)/);
  c.ok('report total = sum of the confirmed orders', m && Math.abs(num(m[1].trim().split(/(?=RM)/).pop()) - want.sum) < 0.005, `${m && m[1]} against ${want.sum} of ${want.n} confirmed orders`);
  const q = (await api.find('Orders', '', ['Status'], {where: {'Customer': k.co}, pageSize: 200})).filter(y => y.Status !== 'Sales Order').length; c.saw(`the customer also has ${q} orders that are not confirmed; the filter on the report is Sales Orders`);
}, {limit: 200});
await T.step(7, async c => {
  if ((await api.get('Leads', T.need('lead'), ['Status'])).Status !== 'Won') { let f = await view('CRM'); await column(f, 'Qualified'); const card = f.locator(`.dk-card[data-row="${S.lead}"]`); await card.scrollIntoViewIfNeeded(); await card.click(); await sleep(3000); await Deck.quiet(); await Deck.press('Won'); await sleep(1500); const d = await Deck.dialog(); if (d) { c.saw('window: ' + d.slice(0, 100)); await f.locator('.dk-dialog button', {hasText: /^\s*(Won|Mark Won|Confirm|OK)\s*$/}).last().click(); } }
  await c.until('Leads', S.lead, {'Status': 'Won', 'Stage': /^Won/}, 90);
  let f = await view('CRM'); const col = await column(f, 'Won'); c.ok('in the column of won deals', col.cards.some(x => x.includes(N.enq)), col.cards.length + ' cards');
}, {limit: 235});

// ═══ part 7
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
const k = T.from('E2E-MASTER-01');
await T.step(8, async c => {
  const co = (await api.find('Contacts', '', ['Name'], {where: {'Name': k.names.co}}))[0]._rowid;
  let f = await view('Contacts'); await Deck.go('Contacts'); await f.locator('input[placeholder^="Search"]:visible').first().waitFor({timeout: 90000});   // the page opens what was open last
  await Deck.search(k.names.co); await f.locator('.dk-card:not(.ghost), .dk-row').filter({hasText: k.names.co}).first().click(); await f.locator('.dk-form').first().waitFor({timeout: 30000}); await Deck.quiet(); await sleep(2000);
  const statb = w => f.locator('[class*=stat]:visible').filter({hasText: w}).last(); const stat = async w => { const el = f.getByText(w, {exact: true}).first(); return (await el.evaluate(e => e.parentElement.innerText)).replace(/\s+/g, ' ').replace(w, '').trim(); };
  const app = await api.get('Contacts', co, ['Opportunity Count', 'Sales Order Count', 'Total Invoiced']); const onPage = {opp: await stat('Opportunities'), sales: await stat('Sales'), inv: await stat('Invoiced')};
  c.eq('Opportunities', onPage.opp, num(app['Opportunity Count'])); c.eq('Sales', onPage.sales, num(app['Sales Order Count'])); c.eq('Invoiced', onPage.inv, num(app['Total Invoiced']));
  await f.getByText('Sales', {exact: true}).and(f.locator(':not(.dk-nav *)')).last().click(); await sleep(2000); await Deck.quiet(); const rows = await Deck.rows(); c.eq('the list the button Sales opens has as many orders', rows.length, num(app['Sales Order Count']));
  c.saw('orders in the list: ' + rows.map(r => (r.Number || '') + ' ' + (r.Status || '')).join(', '));
  await ems.open('Contacts', co); await c.form({'Total Invoiced': num(app['Total Invoiced'])});
}, {limit: 235});

// ═══ part 8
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
  const read = async () => ({cards: (await f.locator('.pos-card').allInnerTexts()).map(x => x.trim()), shops: (await api.find('POS Configs', '', ['Point of Sale Name', 'Active'], {pageSize: 500})).filter(x => x.Active !== 'off').map(x => x['Point of Sale Name']), open: (await api.find('Sessions', '', ['Status', 'POS Configuration', 'Opened By'], {pageSize: 2000})).filter(x => x.Status !== 'Closed & Posted'), withTerminal: (await api.find('POS Terminals', '', ['Point of Sale', 'Active'], {pageSize: 1000})).filter(x => x.Active !== 'off').map(x => x['Point of Sale'])});
  const a = await read(), names = a.cards.map(t => t.split('\n')[0].trim());
  c.eq('one card for every active shop', names.slice().sort().join(' | '), a.shops.slice().sort().join(' | '));
  const wrong = []; for (const t of a.cards) { const n = t.split('\n')[0].trim(), x = a.open.find(o => o['POS Configuration'] === n);
    // a shop without a terminal cannot sell yet: its card offers New Terminal (work-2026-12/point-of-sale-plug-in/CHANGES.md)
    if (!a.withTerminal.includes(n)) { if (!/New Terminal/.test(t) || (x && !t.includes(x['Opened By']))) wrong.push(n + ' (no terminal): ' + t.replace(/\s+/g, ' ').slice(0, 100)); } else if (x ? !(/Continue Selling|\bClose\b/.test(t.replace('Closed', '')) && t.includes(x['Opened By'])) : !/Open Register/.test(t)) wrong.push(n + ': ' + t.replace(/\s+/g, ' ').slice(0, 100)); }
  c.ok('open shops offer Continue Selling or Close and name who opened, the others Open Register', !wrong.length, wrong.join(' ; ') || `${a.open.length} open of ${a.cards.length}`);
  const shop = 'TEST 26DEC POS shop', ses = (await api.find('Sessions', '', ['Session ID', 'POS Configuration'], {pageSize: 2000})).filter(x => x['POS Configuration'] === shop).map(x => x['Session ID']);
  const card = f.locator('.pos-card').filter({hasText: shop}).first(); await card.locator('button[title*="ore"], button[title*="enu"], [class*=dots], button:has(svg):not(:has-text("Open Register"))').first().click(); await sleep(800); await f.locator('button:visible, [role=menuitem]:visible, a:visible').filter({hasText: /^\s*Orders\s*$/}).last().click(); await sleep(5000);
  const rows = await Deck.rows(), pager = async () => Number((((await f.locator('.dk').first().innerText()).replace(/\s+/g, ' ').match(/\d+-\d+ \/ (\d+)/)) || [])[1]);
  const total = await pager() || rows.length, stored = (await api.find('POS Orders', '', ['Session'], {pageSize: 2000})).filter(x => ses.includes(x.Session)).length;
  c.ok('only that shop\'s orders', rows.length && rows.every(r => r['Point of Sale'] === shop), rows.filter(r => r['Point of Sale'] !== shop).length + ' of another shop'); c.eq('as many orders as the shop has', total, stored);
  await Deck.go('Orders', 'Sessions'); await sleep(3000); const n = await pager() || (await Deck.rows()).length; c.eq('number of sessions as in the app', n, (await api.find('Sessions', '', ['Status'], {pageSize: 2000})).length);
}, {limit: 235});
