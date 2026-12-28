const fs = process.getBuiltinModule('fs'), out = 'tmp/extraz/out.txt'; const put = (...a) => fs.appendFileSync(L.ROOT + '/' + out, a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n');
const p = ems.page;
let n = 0; const h = async r => { const u = r.url(); if (/\.(js|css|png|svg|jpg|woff2?)(\?|$)/.test(u) || !/nocoly/.test(u) || n > 14) return; n++; let b = ''; try { b = await r.text(); } catch (e) {} put(u.split('nocoly.com/').pop().slice(0, 90), '>', (r.request().postData() || '').slice(0, 1200), '<', b.length, b.slice(0, 160)); }; p.on('response', h);
await p.getByText('Import', {exact: true}).last().click(); await sleep(6000); p.off('response', h);
await p.screenshot({path: 'shots/extraz/ol-in.jpg', type: 'jpeg', quality: 60}); put('rows', await ems.rows('Order Lines').then(r => r.map(x => [x.Product, x.Quantity, x.Description, x.Unit])));
const pr = await p.evaluate(() => 1); 
