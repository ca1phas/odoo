const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}; Till.id = B.till; const cut = t => String(t || '').replace(/TEST 26DEC POSX? /g, '');
const cart = async () => cut((await Till.lines()).map(l => `${l.qty} ${l.name}${l.detail ? ' {' + l.detail + '}' : ''}${l.problem ? ' !' + l.problem : ''}`).join(' | '));
log('names', cut(Object.entries(P.names).map(([k, v]) => k + '=' + v).join(', ')).slice(0, 700));
await Till.open(B.till); if ((await Till.lines()).length) await Till.clear();
// B3: a customer of my own without an address
const me = 'TEST 26DEC POSX no address yet'; await Till.preset(N.delivery); await Till.tap(N.coffee); const none = await Till.toPayment(); log('no customer:', cut(none.refused).slice(0, 110)); await Till.closeWindow();
if (!(await Till.customers(me)).includes(me)) { await Till.closeWindow(); log('made:', await Till.newCustomer({Name: me})); } else { await Till.closeWindow(); await Till.customer(me); }
const a = await Till.toPayment(); await sleep(2500); log('without address:', cut(a.refused || 'WENT ON').slice(0, 90)); log('window:', cut(await Till.window()).slice(0, 330)); await ems.shot('posx2');
const box = Till.frame().locator('.absolute.inset-0'); await box.locator('input[aria-label="Street"]').fill('1 Jalan Ujian'); await box.locator('button', {hasText: /^\s*Save\s*$/}).click(); await Till.wait(async () => !(await Till.window()), 30, 'the window closes'); log('said:', cut(await Till.toast()));
const b = await Till.toPayment(); log('with address:', b.refused ? 'REFUSED ' + cut(b.refused) : 'payment, total ' + b.total);
// on the payment screen: another customer without address
await Till.customer(N.regular); await sleep(1500); let d = await Till.due(); log('payment, regular:', cut(d.problem), '· validate', d.validate); await Till.customer(''); d = await Till.due(); log('payment, nobody:', cut(d.problem));
await Till.customer(me); await sleep(2000); d = await Till.due(); log('payment, with address:', d.problem || 'no problem');
// a scan on the payment screen presses nothing
await Till.method(N.cash); await Till.press('+10'); const p1 = (await Till.due()).pays.map(x => x.amount).join(','); await Till.frame().evaluate(() => 0); for (const ch of P.mugCode) await ems.page.keyboard.press(ch); await ems.page.keyboard.press('Enter'); await sleep(500); log('+10 then a scan:', p1, '->', (await Till.due()).pays.map(x => x.amount).join(','));
await Till.back(); await Till.clear(); await Till.preset('No preset'); log('end:', await cart(), '|', await Till.who());
