// only this browser gets the new build of the deck: the page asks for the published file, the built one is given to it
const BUILD = '/tmp/claude-0/s/540252497051/scratchpad/projectr/deck/dist/bundle.js', p = ems.page; let given = 0;
await p.context().route('**/file/mdpub/p/6b2dfcac234ba14d93baa0b3/*.js', r => { given++; return r.fulfill({path: BUILD, contentType: 'application/javascript; charset=utf-8'}); });
const Deck = process.mainModule.require(L.ROOT + '/lib/posdeck.js')(ems, api, L), mark = 'TEST 27DEC PRJR';
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { await p.goto('about:blank'); await p.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {}); for (let i = 0; i < 40; i++) { await sleep(600); const f = p.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' did not come'); };
const gear = async f => { await f.locator('button[title="Actions"]').first().click(); await sleep(800); return (await f.locator('[class*=menu]:visible').allInnerTexts()).join(' ').replace(/\s+/g, ' '); };
