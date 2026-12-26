const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
let f = await view('Sales'); await Deck.go('Reporting', 'Sales'); await sleep(2000); log(await f.evaluate(() => JSON.stringify({btn: [...document.querySelectorAll('button')].filter(e => e.offsetWidth && !e.closest('.dk-nav')).map(e => e.innerText.trim() || e.title).slice(0, 20), t: document.body.innerText.replace(/\s+/g, ' ').slice(0, 500)}))); await ems.shot('rep');
