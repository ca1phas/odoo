const fs = process.getBuiltinModule('fs'), out = 'tmp/extraz/out.txt'; const put = (...a) => fs.appendFileSync(L.ROOT + '/' + out, a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n');
const p = ems.page;
const ids = JSON.parse(fs.readFileSync(L.ROOT + '/tmp/extraz/t18.json', 'utf8'));
await ems.open('Vendor Pricelists', ids[1]); await sleep(1500);
await p.locator('.recordHeader .icon-more_horiz:visible, .recordHeader [class*=more]:visible, .recordInfoHeader [class*=more]:visible').last().click().catch(e => put('no menu', String(e).slice(0, 80))); await sleep(1200);
put('menu', (await p.locator('.hap-dropdown:visible, .ming.Menu:visible, .rc-trigger-popup:visible, .hap-popover:visible').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').slice(0, 300))); await p.keyboard.press('Escape'); await sleep(500);
const e = await ems.edit('Vendor Pricelists', ids[1], {'Product': S.names.loose}); put('product chosen', JSON.stringify({ok: e.ok, errors: e.errors, messages: e.messages}).slice(0, 300)); await sleep(3000); put('price now', await api.get('Vendor Pricelists', ids[1], ['Product', 'Unit Price', 'Vendor']));
await ems.closePop().catch(() => {}); await ems.list('Vendor Pricelists', 'All'); await sleep(2500);
await p.mouse.click(1574, 207); await sleep(5000); await p.screenshot({path: 'shots/extraz/notice.jpg', type: 'jpeg', quality: 55}); const t = (await p.locator('body').innerText()).replace(/\s+/g, ' '); const i = t.indexOf('has no product:'); put('inbox', i > 0 ? t.slice(Math.max(0, i - 160), i + 420) : 'not on this page');
