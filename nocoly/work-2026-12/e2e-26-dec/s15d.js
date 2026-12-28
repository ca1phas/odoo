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
