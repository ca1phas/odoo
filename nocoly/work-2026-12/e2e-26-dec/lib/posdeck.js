// The page Point of Sale of the Operation Deck (Dashboards › Operation Deck › Point of Sale): its menu, lists, forms, windows, and the till that opens on it (made for E2E-POS-12, step 7, and E2E-POS-15).
//   const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
//   await Deck.open();  await Deck.go('Orders', 'Sessions');  await Deck.go('Dashboard');  await Deck.search('POS/2026/…');  await Deck.rows();  [{Order: '…', Session: '…'}]
//   await Deck.openRow('POS/2026/…');  await Deck.form();  {title, fields, buttons, steps, ribbon}   await Deck.tab('Payments');  await Deck.lines();   await Deck.press('Refund');  await Deck.dialog();  await Deck.choose('my till');
//   Deck.till has the calls of lib/till.js and lib/tillmore.js, for the till on this page: Deck.till.tap('tea'), .pay([['cash', 60]]), .validate(), .next(), .park(), .resume(0) …   It has no session window: a session is opened and closed on the dashboard.
module.exports = (ems, api, L) => {
  const sleep = L.sleep, norm = L.norm, esc = L.esc, D = require('./till.js')(ems, api, L); require('./tillmore.js')(D, L);
  const Deck = {
    till: D,
    frame() { const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (!f) throw new Error('The Operation Deck is not on the screen'); return f; },
    // the page is loaded anew. It comes back where it stood last, so go to a menu next
    async open() {
      const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === 'Point of Sale'); await ems.page.goto(`${L.BASE}/worksheet/${m.id}/view/${v.viewId}`, { waitUntil: 'domcontentloaded', timeout: 45000 }); await sleep(800);
      await D.wait(async () => Deck.frame().evaluate(() => !!window.__deck && !!document.querySelector('button.dk-nav-b')), 60, 'the Operation Deck'); await Deck.quiet(); return Deck.frame();
    },
    // nothing is loading any more
    async quiet(secs = 30) { await sleep(600); await D.wait(async () => !(await Deck.frame().locator('.dk-spin:visible, [class*=dk-spin]:visible').count()), secs); await ems.idle(700, 12000); },
    async go(menu, item) {
      const f = Deck.frame(); if (await f.locator('.pos-over:visible').count()) await D.leave(); await f.locator('button.dk-nav-b', { hasText: new RegExp('^\\s*' + esc(menu) + '\\s*$') }).first().click(); await sleep(400);
      if (item) { await f.locator('.dk-navmenu button.dk-item', { hasText: new RegExp('^\\s*' + esc(item) + '\\s*$') }).first().click(); } await Deck.quiet();
    },
    async search(word) { const i = Deck.frame().locator('input[placeholder^="Search"]:visible').first(); await i.waitFor({ timeout: 20000 }); await i.click(); /* the pointer must leave the menu: the list of suggestions takes the one under it */ await i.fill(word); await sleep(700); const came = ems.page.waitForResponse(r => /GetFilterRows/.test(r.url()), { timeout: 8000 }).catch(() => null); await i.press('Enter'); await came; await sleep(700); await Deck.quiet(); return Deck.rows(); },
    // takes off the filters and groups that stand in the search box (Payments comes grouped by method, Deliveries with To Process)
    async clear() { const x = Deck.frame().locator('.dk-facet button:visible, [class*=facet] button:visible').filter({ has: Deck.frame().locator('svg') }); for (let i = 0; i < 8 && (await x.count()); i++) { await x.last().click(); await sleep(500); } await Deck.quiet(); },
    // the rows of the list on the page, once they have come and stand still; [] when the page says that there is nothing
    async rows(secs = 25) {
      const read = () => Deck.frame().evaluate(() => { const r = [...document.querySelectorAll('.dk-row')].filter(x => x.offsetWidth).map(x => Object.fromEntries([...x.querySelectorAll('td[data-l]')].map(d => [d.getAttribute('data-l'), d.innerText.replace(/\s+/g, ' ').trim()]))), e = [...document.querySelectorAll('.dk-empty')].some(x => x.offsetWidth && /\w/.test(x.innerText)); return { r, e }; });
      let last = '', since = Date.now(), o; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(250)) { o = await read().catch(() => ({ r: [], e: false })); const k = JSON.stringify(o); if (k !== last) { last = k; since = Date.now(); } if ((o.r.length || o.e) && Date.now() - since > 1200) break; } return o.r;
    },
    async openRow(text) { const r = Deck.frame().locator('.dk-row:visible', { hasText: text }).first(); await r.waitFor({ timeout: 20000 }); await r.locator('td.first').click(); await Deck.frame().locator('.dk-form').first().waitFor({ timeout: 30000 }); await Deck.quiet(); return Deck.form(); },
    // the form on the page: {title, fields: {label: text}, buttons: [names], steps, on (the step it stands at), says (coloured notes over it)}
    async form() {
      return Deck.frame().evaluate(() => { const t = e => (e ? e.innerText : '').replace(/\s+/g, ' ').trim(), seen = e => !!e.offsetWidth, o = { title: t(document.querySelector('.dk-here .dk-title, .dk-title')), fields: {}, buttons: [], steps: [], on: '', says: '' };
        document.querySelectorAll('.dk-form dl dt').forEach(d => { if (seen(d) && d.nextElementSibling && d.nextElementSibling.tagName === 'DD') o.fields[t(d)] = t(d.nextElementSibling); });
        document.querySelectorAll('.dk-acts button').forEach(b => { if (seen(b) && !b.disabled) o.buttons.push(t(b)); }); document.querySelectorAll('.dk-steps .dk-step').forEach(b => { o.steps.push(t(b)); if (/\bon\b/.test(b.className)) o.on = t(b); }); o.says = [...document.querySelectorAll('.dk-form [class*=banner], .dk-form [class*=ribbon], .dk-form .dk-note')].filter(seen).map(t).join(' · ');
        document.querySelectorAll('.dk-form .dk-totals').forEach(x => { o.totals = t(x); }); return o; });
    },
    async tab(name) { await Deck.frame().locator('.dk-form .dk-tabs button', { hasText: new RegExp('^\\s*' + esc(name) + '\\s*$') }).first().click(); await Deck.quiet(); },
    // the lines of the table on the open tab: [{column: text}]
    async lines() { return Deck.frame().evaluate(() => { const t = e => (e ? e.innerText : '').replace(/\s+/g, ' ').trim(), tb = [...document.querySelectorAll('.dk-form table')].find(x => x.offsetWidth); if (!tb) return []; const h = [...tb.querySelectorAll('thead th')].map(t); return [...tb.querySelectorAll('tbody tr')].map(r => Object.fromEntries([...r.children].map((d, i) => [d.getAttribute('data-l') || h[i] || String(i), t(d)]))).filter(r => Object.values(r).some(Boolean)); }); },
    async press(name) { const b = Deck.frame().locator('.dk-acts button:visible, .dk-dialog button:visible', { hasText: new RegExp('^\\s*' + esc(name) + '\\s*$') }).last(); await b.waitFor({ timeout: 12000 }).catch(() => { throw new Error(`The page has no button "${name}" now`); }); await b.click(); await sleep(700); },
    // the window in front, '' when there is none
    async dialog() { return norm(await Deck.frame().evaluate(() => { const w = [...document.querySelectorAll('.dk-dialog')].filter(x => x.offsetWidth).pop(); return w ? w.innerText.replace(/\s*\n\s*/g, ' · ') : ''; })); },
    // the window "Choose the terminal …": what it offers, and choosing one. It is passed over when the page knows the terminal already
    async choose(name) {
      const f = Deck.frame(); await D.wait(async () => (await f.locator('.pos-choose button').count()) || (await f.locator('.pos-over:visible').count()), 45, 'the till or the choice of a terminal');
      const offered = await f.locator('.pos-choose button').allInnerTexts(), title = offered.length ? await Deck.dialog() : ''; if (offered.length) await f.locator('.pos-choose button', { hasText: new RegExp('^\\s*' + esc(name) + '\\s*$') }).first().click(); await D.ready(); return { title, offered: offered.map(norm) };
    },
    // the page keeps the terminal used last in this browser and opens it without asking: forget it, as in a browser that is new here
    async forget() { await Deck.frame().evaluate(() => { try { localStorage.removeItem('pos-view-last-terminal'); } catch (e) { /* nothing kept */ } }); },
    async errors() { return Deck.frame().evaluate(() => (window.__deckErrors || []).join(' ; ').slice(0, 400)); },
  };
  const over = sel => Deck.frame().locator('.pos-over ' + sel), text = sel => Deck.frame().evaluate(s => { const e = document.querySelector('.pos-over ' + s); return (e ? e.innerText : '').replace(/\s*\n\s*/g, ' · ').replace(/[ \u00a0]+/g, ' ').trim(); }, sel).catch(() => '');
  Object.assign(D, {
    frame: Deck.frame,
    async say() { return norm(await Deck.frame().evaluate(() => { const e = document.querySelector('.pos-over'); return e && !e.hidden ? e.innerText.replace(/\s*\n\s*/g, ' · ') : ''; }).catch(() => '')); },
    btn(name, exact = true) { return over('button').filter({ hasText: exact ? new RegExp('^[^\\w(]*' + esc(name) + '\\s*$') : new RegExp(esc(name)) }); },
    async ready(secs = 60) { await D.wait(async () => { const t = await D.say(); return t.length > 40 && !/^Loading/.test(t); }, secs, 'the till on the page'); await sleep(700); return D.say(); },
    async head() { const h = await text('header'), m = h.match(/(POS\/\d+\/\d+) · (\d+) · RM (-?[\d,.]+)/); return { says: h, open: !!m, session: m ? m[1] : '', orders: m ? +m[2] : null, total: m ? D.num(m[3]) : null }; },
    async screen() { const t = await D.say(); return (await over('#pos-receipt').count()) || /New Order/.test(t) ? 'receipt' : /← Back to (order|Orders)/.test(t) ? 'payment' : (await over('input[placeholder^="Search products"]').count()) ? 'products' : 'other'; },
    async sums() { return Deck.frame().evaluate(() => { const o = {}, n = s => parseFloat(s.replace(/[^\d.-]/g, '')); let col = [...document.querySelectorAll('.pos-over button')].find(b => b.innerText.trim() === 'Clear'); while (col && !/border-r/.test(col.className)) col = col.parentElement; if (col) col.children[1].querySelectorAll('.flex.justify-between').forEach(d => { const [a, b] = d.children; if (b) o[a.innerText.trim()] = n(b.innerText); }); return o; }); },      // {Taxes, Total} or {Taxes, Refund}
    async tiles() { return Deck.frame().evaluate(() => [...document.querySelectorAll('.pos-over button.h-24, .pos-over button.h-32')].map(b => { const f = b.lastElementChild, s = f ? [...f.children].map(x => x.innerText.replace(/\s+/g, ' ').trim()) : []; return { name: b.title, price: s[0] || '', mark: s[1] || '' }; })); },
    async tap(name, times = 1) { const b = over(`button:is(.h-24, .h-32)[title="${name}"]`).first(); await b.waitFor({ state: 'visible', timeout: 8000 }).catch(() => { throw new Error(`The till shows no tile "${name}"`); }); for (let i = 0; i < times; i++) { await b.click(); await sleep(300); } return D.window(); },
    async parked() { return Number(norm(await over('header button').filter({ hasText: '🗂' }).first().innerText()).replace(/\D/g, '')); },
    async parkedList() { if (!/^Parked orders/.test(await D.window())) await over('header button').filter({ hasText: '🗂' }).first().click(); await sleep(500); return Deck.frame().evaluate(() => [...document.querySelectorAll('.pos-over .absolute.inset-0 .overflow-y-auto > div')].map(d => d.innerText.replace(/\s+/g, ' ').trim())); },
    async done(press, secs) {
      await D.press(press); await D.wait(async () => (await D.screen()) === 'receipt', secs, 'the receipt'); await sleep(400); const receipt = await text('#pos-receipt'), said = await text('.w-60'), all = await D.say(), bad = /was not completed/.test(all);
      return { ok: !!receipt && !bad, order: (receipt.match(/(?:Order|Ticket|REFUND|Refund) (POS\/\S+)/) || [])[1] || '', change: D.num((receipt.match(/CHANGE\D*([\d.,]+)/i) || [])[1] || 0), said: said.slice(0, 300), receipt, error: bad ? all.slice(0, 500) : '' };
    },
    validate: (secs = 90) => D.done('Validate', secs), validateRefund: (secs = 90) => D.done('Validate refund', secs),
    // the big button of the order; the bar at the top has a "↩ Refund" too, which looks for an earlier order
    async toRefund() { const b = D.btn('Refund').last(); if (await b.isDisabled()) throw new Error('The till\'s button "Refund" is greyed out'); await b.click(); await sleep(400); return (await D.screen()) === 'payment' ? D.due() : { refused: (await D.toast()) || (await D.window()) || 'the till stays on the order' }; },
    // ← Terminals: back to the dashboard of the page
    async leave() { await over('header button[title="Back to terminals"]').click(); await D.wait(async () => !(await Deck.frame().locator('.pos-over:visible').count()), 15, 'the page behind the till'); await Deck.quiet(); },
  });
  return Deck;
};
