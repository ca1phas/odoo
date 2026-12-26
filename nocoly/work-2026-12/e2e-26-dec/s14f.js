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
