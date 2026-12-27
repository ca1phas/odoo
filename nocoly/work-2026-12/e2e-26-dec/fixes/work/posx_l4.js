// the deck's till with my build, in this browser only
const rq = process.mainModule.require, Deck = rq(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L), D = Deck.till; const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === 'Point of Sale'), key = 'customViewDebugUrl_' + v.viewId;
await Deck.open(); await ems.page.evaluate(([k, u]) => localStorage.setItem(k, u), [key, 'http://127.0.0.1:3917/bundle.js']);
await Deck.open(); const u = await Deck.frame().evaluate(() => performance.getEntriesByType('resource').map(r => r.name).filter(x => /mdpub|3917/.test(x))); log('bundle', u.join(' ')); log('key', await ems.page.evaluate(k => localStorage.getItem(k), key));
await Deck.go('Dashboard'); await sleep(1500); log('says', L.norm(await Deck.frame().evaluate(() => document.body.innerText)).slice(0, 300));
