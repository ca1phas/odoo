const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}; Till.id = B.till;
const cart = async () => (await Till.lines()).map(l => `${l.child ? '+ ' : ''}${l.qty} ${l.name.replace(/^TEST 26DEC POS /, '')}${l.detail && /LOT/i.test(l.detail) ? ' {' + l.detail.replace(/TEST 26DEC POS /g, '') + '}' : ''} ${l.amount}${l.problem ? ' !' + l.problem : ''}`).join(' | ');
log('open', (await Till.open(B.till)).slice(0, 90)); log('presets', (await Till.presets()).map(x => x.replace('TEST 26DEC POS ', '')).join(' | '));
if ((await Till.lines()).length) await Till.clear();
// B1
await Till.tap(N.tea); await Till.scan(P.mugCode); log('B1 tap tea, scan mug:', await cart()); await Till.clear();
await Till.tap(N.tea); await Till.press('Qty'); await Till.keys('3'); await Till.scan(P.mugCode); log('B1 tea 3, scan mug:', await cart()); await Till.clear();
await Till.tap(N.tea); const u = await Till.scan('9990000000017'); log('B1 unknown code:', u, '|', await cart()); await Till.clear();
// B4 and B5
await Till.tap(N.giftSet); const w = await Till.combo(); log('B4 choices:', w.slots.map(s => s.name.replace(/^TEST 26DEC POS /, '')).join(' | '), '· button:', w.button.replace(/TEST 26DEC POS /, '')); await Till.comboTap(N.wrapping); await Till.comboTap(N.mug); await Till.comboTap(N.tea); await Till.comboDone();
await Till.qty(N.giftSet, 2); await Till.press('Price'); const said = await Till.toast(); await Till.keys('30'); log('B5 after Price 30:', said.slice(0, 40), '|', await cart(), '| total', (await Till.sums()).Total); await Till.qty(N.giftSet, 3); log('B5 Qty 3:', await cart()); await Till.clear();
await Till.tap(N.tshirt); const t = await Till.window(); log('B4 sizes:', t.replace(/TEST 26DEC POS /g, '').slice(0, 120)); await Till.closeWindow();
// B6
await Till.tap(N.honey); await Till.pick(N.lotA); await Till.press('+/-'); log('B6 +/-:', await cart()); await Till.press('+/-'); log('B6 +/- again:', await cart()); await ems.shot('posx1'); await Till.clear();
