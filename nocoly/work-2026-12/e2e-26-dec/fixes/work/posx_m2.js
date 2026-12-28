// the live till after the change: it opens, finds orders by more than five words, and prints the mixed sale and older receipts again
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const o = (await api.find('POS Orders', 'POS/2026/12/00629', ['Order Reference', 'Session']))[0]; log('order', JSON.stringify(o).slice(0, 160));
const term = (await api.find('POS Terminals', '', ['Terminal Name', 'POS Configuration'])).filter(t => /TEST 26DEC POS/.test(t['Terminal Name'] + t['POS Configuration'])); log('terminals', term.map(t => `${t['Terminal Name']} @ ${t['POS Configuration']}`).join(' ; ').slice(0, 400));
const mine = term.find(t => t['POS Configuration'] === 'TEST 26DEC POS shop' || /POS shop$/.test(t['POS Configuration'])) || term[0]; await Till.open(mine._rowid); log('screen', await Till.screen(), '|', JSON.stringify(await Till.head()).slice(0, 200));
