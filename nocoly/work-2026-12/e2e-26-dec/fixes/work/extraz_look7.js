const fs = process.getBuiltinModule('fs'), out = 'tmp/extraz/out.txt'; const put = (...a) => fs.appendFileSync(L.ROOT + '/' + out, a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n');
const p = ems.page;
const who = 'TEST 26DEC NEW extraz buyer'; const cb = await ems.create('Contacts', {'Name': who, 'Country': 'Malaysia'}, 'Contacts'); put('buyer', cb.rowId, cb.ok); await sleep(3000);
await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': who}); await ems.tab('Order Lines').catch(() => {}); await sleep(2000);
const add = p.locator('.recordInfoForm, .hap-modal, .mdModal, body').last().getByRole('button', {name: /Add a row/}).first(); await add.waitFor({timeout: 20000}); await add.scrollIntoViewIfNeeded(); await p.mouse.move(800, 700); await p.mouse.wheel(0, 500); await sleep(1500); const b = await add.boundingBox(); await p.mouse.click(b.x + b.width + 61, b.y + b.height / 2); await sleep(1000); await p.getByText('Add records', {exact: true}).last().click(); await sleep(1500);
await p.locator('input[type=file]').last().setInputFiles('tmp/extraz/ol.xlsx'); await sleep(7000); await p.getByText('Import', {exact: true}).last().click(); await sleep(6000);
put('rows', (await ems.rows('Order Lines')).map(x => [x.Product, x.Quantity, x['Display Type']]));
const r = await ems.submit(); put('submit', JSON.stringify({ok: r.ok, rowId: r.rowId, errors: r.errors, messages: r.messages}).slice(0, 700)); await sleep(1500); await p.screenshot({path: 'shots/extraz/ol-submit.jpg', type: 'jpeg', quality: 60});
if (r.rowId) { await sleep(8000); put('lines', (await api.related('Orders', r.rowId, 'Order Lines', ['Product', 'Quantity', 'Display Type'])).map(x => [x.Product, x.Quantity, x['Display Type']])); }
