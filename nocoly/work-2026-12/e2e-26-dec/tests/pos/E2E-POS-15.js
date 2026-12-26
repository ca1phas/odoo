// ═══ part 1
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L); const Deck = rq(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L), D = Deck.till;
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, two = v => Number(v).toFixed(2), num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), r2 = v => Math.round(v * 100) / 100; Till.id = B.till;
const onHand = async k => num((await api.get('Product Variants', P['v_' + k], ['On Hand']))['On Hand']);
// the card of the shop on the dashboard of the page: its words, and one of its buttons
const card = () => Deck.frame().locator('.pos-card', {has: Deck.frame().locator(`button.title[title="${N.shop}"]`)}).first(), cardSays = async () => { await card().waitFor({timeout: 45000}); return L.norm((await card().innerText()).replace(/\s*\n\s*/g, ' · ')); };
if (!S.sessionId) { const x = await Till.shut(B.shop); if (x !== 'no session open') log('a session of this shop was still open:', x); }
await T.step(1, async c => {
  if (!S.sessionId) {
    S.left = num((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance']); S.oh = Object.fromEntries(await Promise.all(['tea', 'L', 'mug', 'coffee'].map(async k => [k, await onHand(k)]))); c.saw(`left ${S.left}, on hand ${JSON.stringify(S.oh)}`);
    await Deck.open(); await Deck.forget(); await Deck.go('Dashboard'); const t = await cardSays(); c.has('the card', t, 'Closed'); c.has('the card: balance', t.replace(/,/g, ''), `RM ${two(S.left)}`); await ems.shot('card');
    const main = card().locator('.pos-go button.dk-btn.primary', {hasText: /Open Register/}).first(); await main.click(); await sleep(900); const menu = Deck.frame().locator('.dk-menu:visible .dk-item'); if (await menu.count()) { c.saw(`the card asks for the terminal at once: ${(await menu.allInnerTexts()).join(' | ')}`); await menu.filter({hasText: new RegExp('^\\s*' + L.esc(N.till) + '\\s*$')}).first().click(); }
    await D.wait(async () => /The last closing left/.test(await Deck.dialog()), 60, 'the window Opening Control'); const w = await Deck.dialog(); c.has('the window', w, `Opening Control: ${N.shop}`); c.has('expected cash', w.replace(/,/g, ''), `The last closing left RM ${two(S.left)}`); await ems.shot('opening');
    const i = Deck.frame().locator('.dk-dialog input.pos-sum').first(); await i.fill(two(S.left)); await Deck.press('Open Register'); const ch = await Deck.choose(N.till); if (ch.title) c.saw(ch.title); await D.wait(async () => (await D.head()).open, 60, 'the open session on the till of the page'); S.session = (await D.head()).session; S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid;
  }
  await c.until('Sessions', T.need('sessionId'), {'Status': 'In Progress', 'Opening Cash Counted': S.left, 'Opening Difference': 0}, 60); const h = await D.head(); c.has('top of the till', h.says, N.till); c.eq('its session', `${h.session} ${h.orders}`, `${S.session} 0`); await ems.shot('decktill');
}, {limit: 300});
