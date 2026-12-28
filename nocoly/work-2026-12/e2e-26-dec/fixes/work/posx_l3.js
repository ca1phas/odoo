const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
await Deck.open(); const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === 'Point of Sale');
const u = await Deck.frame().evaluate(() => performance.getEntriesByType('resource').map(r => r.name).filter(x => /\.js(\?|$)/.test(x)));
log('view', v.viewId, 'frame', Deck.frame().url().slice(0, 160)); log('scripts', u.join('\n').slice(0, 900)); log('debug key', await ems.page.evaluate(k => localStorage.getItem(k), 'customViewDebugUrl_' + v.viewId));
