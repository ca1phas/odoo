// The till of EMS (POS Terminals › Register › the terminal), an own screen with code in a frame of the page, and a few set-up helpers for Point of Sale.
//   const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
//   await Till.open(tillId);                                  the till has loaded; answers with its text
//   await Till.openSession({cash: 200})                       or {coins: {'RM100': 1}, note: '…'}; answers with what the window and the till said
//   await Till.tap('mug name', 2); await Till.qty('mug name', 12); await Till.scan('9551226…');
//   await Till.lines(); await Till.sums();                    [{name, qty, price, amount, detail}] · {Untaxed: 33.4, '10% G': 3.34, Total: 36.74}
//   await Till.pay([['cash name', 50]]);                      Payment, the methods with their amounts (no amount: what the till asks for) → Till.due()
//   await Till.validate();                                    → {ok, order: 'POS/…', change, said, receipt}
//   await Till.next();                                        New Order
//   await Till.sale([['tea', 2], ['mug', 1]], [['cash', 50]]) all of it in one go, for a plain sale; ends on an empty order
//   await Till.box(); await Till.closeSession({cash: 276.35, counts: {'card name': 47.5}}); await Till.shut(shopId) closes what a failed test left open; await Till.free(shopId) at the start of a test: waits for a session somebody else works in
module.exports = (ems, api, L) => {
  const sleep = L.sleep, norm = L.norm, esc = L.esc, num = s => { const m = String(s ?? '').replace(/,/g, '').match(/-?\s*(?:RM\s*)?-?\s*\d+(?:\.\d+)?/); return m ? parseFloat(m[0].replace(/RM|\s/g, '')) : NaN; };
  if (Object.prototype.hasOwnProperty.call(ems, 'pickRelation')) delete ems.pickRelation;      // an earlier version of this file set its own picker for lists; lib/ems.js does it right now
  const Till = {
    id: '', num, ems, api,
    /* ───── set-up helpers (worksheets) ───── */
    // the empty form, with its fields drawn. When the list of this worksheet is on the screen already, New is pressed there: that saves the time of opening it
    async fresh(ws, view) {
      const m = L.wsMeta(ws), here = ems.page.url().includes(`/worksheet/${m.id}/view/`) && !(await ems.page.locator('.workSheetNewRecord:visible, .hap-modal:visible').count());
      for (let i = 0; ; i++) {
        try { if (here && !i) { ems.cur = m; await ems.startNew(); } else await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(500, 6000); return; } catch (e) { if (i >= 2) throw e; await sleep(2500); }
      }
    },
    // a second window of the same user with its own Till, to make many records in less time:  const two = await Till.side(); … await two.close();   (t.ems is its screen, t.api its reads)
    async side() { const e = await ems.twin(), t = module.exports(e, require('./api.js')(() => e, L), L); t.close = () => e.page.close().catch(() => {}); return t; },
    // do a list of things in several windows at once:  await Till.share(list, async (t, x) => { await t.make(…); }, 2)
    async share(list, fn, windows = 2) { const todo = [...list], all = [Till]; for (let i = 1; i < Math.min(windows, todo.length); i++) all.push(await Till.side()); try { await Promise.all(all.map(async t => { while (todo.length) await fn(t, todo.shift()); })); } finally { for (const t of all.slice(1)) await t.close(); } },
    // the same in windows of their own while the script goes on with something else:  const work = Till.behind(list, fn, 2); … const bad = await work;   '' = all done, else what went wrong
    behind(list, fn, windows = 2) { const todo = [...list], all = []; return (async () => { try { const n = Math.min(windows, todo.length); for (let i = 0; i < n; i++) all.push(await Till.side()); await Promise.all(all.map(async t => { while (todo.length) await fn(t, todo.shift()); })); return ''; } catch (e) { return String(e && e.message || e).split('\n')[0] || 'failed'; } finally { for (const t of all) await t.close(); } })(); },
    // new record in one go → {ok, rowId, …}
    async make(ws, values, view) { await Till.fresh(ws, view); const shown = await ems.fill(values); const r = await ems.submit(); return { ...r, shown }; },
    // what the drop-down of a relation offers for a word (chooses nothing)
    async offers(field, word = '', opts) {
      const { loc, c } = await ems.item(field, opts); if (!(await loc.count())) throw new Error(`"${c.controlName}" is not on this form now`);
      await loc.scrollIntoViewIfNeeded().catch(() => {}); await ems.closePop(); const sel = loc.locator('.hap-select').first(); await sel.click({ position: { x: 5, y: 5 } }); await sleep(300);
      await sel.locator('input').first().fill(word); await ems.idle(900, 8000); await sleep(900);
      const t = await ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean)).catch(() => []);
      await sel.locator('input').first().fill('').catch(() => {}); await ems.closePop(); return t;
    },
    // what is chosen in a relation, '' when nothing is (ems.value gives the help text of the field when it is empty)
    async chosen(field, opts) { const { loc } = await ems.item(field, opts); if (!(await loc.count())) return undefined; return [...new Set(await loc.locator('.recordCoverCard, .hap-select-copyable-single-label, .hap-select-selection-item, .hap-select-content-item').evaluateAll(es => es.filter(e => e.offsetWidth > 0).map(e => { const k = e.querySelector('.titleText, .recordCoverTitle, [class*=itle]'); return ((k || e).getAttribute('title') || (k || e).innerText || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean)))].join(' ; '); },
    // choose several records in a drop-down, one after the other → what is chosen then
    async choose(field, names, opts) { const { loc, c } = await ems.item(field, opts); if (!(await loc.count())) throw new Error(`"${c.controlName}" is not on this form now`); await loc.scrollIntoViewIfNeeded().catch(() => {}); await ems.closePop(); await ems.pickRelation(loc.locator('.customFormItemControl').first(), c, [].concat(names)); return Till.chosen(field, opts); },
    // may a person not change this field now? waits a moment, because a rule on a total speaks after the form is drawn (ems.state says readonly:false for a fixed text that has a value)
    async fixed(field, secs = 9) { for (const t0 = Date.now(); ; await sleep(500)) { const s = await ems.state(field); if (s.shown) { const { loc } = await ems.item(field); if (s.readonly || (await loc.locator('.customFormItemControl .controlDisabled').count())) return true; } if (Date.now() - t0 > secs * 1000) return s.shown ? false : 'not shown'; } },
    // a table of related records draws itself a moment after its tab is opened: wait for its "+", then add the row → as ems.addRow
    async addRow(table, values) { const { loc } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); await loc.locator('.icon-plus, .icon-add').first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => {}); await ems.idle(500, 5000); return ems.addRow(table, values); },
    // count a stock line and apply the count, as Inventory does it: Count, the number, Apply → '' or what was refused
    async count(stockId, qty) {
      await ems.open('Stock', stockId); let bad = [];
      for (let i = 0; i < 3; i++) {
        await ems.press('Count', { confirm: false }); await ems.page.locator('.fillRecordControls .customFormItem, .hap-modal .customFormItem').first().waitFor({ timeout: 15000 }); await ems.idle(700, 5000); await ems.fill({ 'Counted': qty }); await sleep(300); if (Number(await ems.value('Counted')) !== qty) await ems.fill({ 'Counted': qty });
        const w = ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last(); await w.locator('button, .Button').filter({ hasNotText: /^\s*(Cancel|Close)\s*$/ }).filter({ hasText: /\S/ }).last().click(); await sleep(1500); bad = await ems.formErrors().catch(() => []); if (!bad.length) break;
        await w.locator('button', { hasText: /^\s*Cancel\s*$/ }).last().click().catch(() => {}); await sleep(800);
      }
      if (bad.length) return 'Count: ' + bad.join(' · '); const got = await api.wait('Stock', stockId, 'Counted', v => v !== '' && Number(v) === qty, 40); if (!got.ok) return `Count: ${got.value} is stored, not ${qty}`;
      await ems.reload(); const a = await ems.press('Apply'); return (a.errors || []).length ? 'Apply: ' + a.errors.join(' · ') : '';
    },
    // the record whose title is exactly this
    async byName(ws, name, show = []) { const m = L.wsMeta(ws), t = (m.controls.find(c => c.attribute === 1) || {}).controlName; return (await api.find(ws, name, [...new Set([t, ...show])])).find(r => norm(r[t]) === norm(name)) || null; },

    // the card of a shop on Dashboards › Operation Deck › Point of Sale, as a person reads it (looks only)
    async card(shop, secs = 45) {
      const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === 'Point of Sale'); await ems.page.goto(`${L.BASE}/worksheet/${m.id}/view/${v.viewId}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
      const f = await Till.wait(async () => { const x = ems.page.frames().find(y => /widgetview/.test(y.url())); return x && await x.evaluate(() => !!window.__deck) ? x : null; }, secs, 'the page Point of Sale'); await f.evaluate(() => { window.__deck.openModule('pos'); }); await sleep(800); await f.evaluate(() => window.__deck.openMenu(window.__deck.modules.pos.home));
      const c = f.locator('.pos-card', { hasText: shop }).first(); await c.waitFor({ timeout: secs * 1000 }); await sleep(2500); return norm((await c.innerText()).replace(/\s*\n\s*/g, ' · '));
    },

    /* ───── the frame ───── */
    frame() { const f = ems.page.frames().find(x => /\/freefield/.test(x.url())); if (!f) throw new Error('The till is not on the screen'); return f; },
    async say() { return norm(await Till.frame().evaluate(() => document.body.innerText.replace(/\s*\n\s*/g, ' · ')).catch(() => '')); },
    async wait(test, secs, what) { const t0 = Date.now(); for (;;) { let r; try { r = await test(); } catch (e) { r = null; } if (r) return r; if (Date.now() - t0 > secs * 1000) { if (!what) return null; throw new Error(`The till: ${what} did not come within ${secs} s. It says: ${(await Till.say().catch(() => '')).slice(0, 300)}`); } await sleep(250); } },
    async ready(secs = 60) { await Till.wait(async () => { const t = await Till.say(); return t.length > 40 && !/^Loading products/.test(t); }, secs, 'the till screen'); return Till.say(); },
    // the terminal on the tab Register
    async open(terminalId = Till.id) { Till.id = terminalId; await ems.open('POS Terminals', terminalId, 'Register'); return Till.ready(); },
    async reload() { await Till.frame().locator('button[title="Reload"]').click(); await sleep(600); return Till.ready(); },
    btn(name, exact = true) { return Till.frame().locator('button').filter({ hasText: exact ? new RegExp('^[^\\w(]*' + esc(name) + '\\s*$') : new RegExp(esc(name)) }); },
    async press(name, { exact = true, nth = 0 } = {}) { const b = Till.btn(name, exact).nth(nth); await b.waitFor({ state: 'visible', timeout: 8000 }); if (await b.isDisabled()) throw new Error(`The till's button "${name}" is greyed out`); await b.click(); await sleep(300); },
    async can(name, exact = true) { const b = Till.btn(name, exact).last(); return (await b.count()) > 0 && !(await b.isDisabled()); },
    // the short message at the foot of the screen (3.5 s)
    async toast() { return norm(await Till.frame().evaluate(() => [...document.querySelectorAll('.absolute.bottom-4')].map(e => e.innerText).join(' | ')).catch(() => '')); },
    // the top bar: {shop, says, open, session, orders, total}
    async head() {
      const h = await Till.frame().evaluate(() => { const b = document.querySelector('header button[title="Session"]'), s = document.querySelector('header span.font-bold'); return { shop: s ? s.innerText : '', says: b ? b.innerText : '' }; });
      const says = norm(h.says), m = says.match(/^(\S+) · (\d+) · (.+)$/); return { shop: norm(h.shop), says, open: !!m, session: m ? m[1] : '', orders: m ? +m[2] : null, total: m ? num(m[3]) : null };
    },
    async screen() { return Till.frame().evaluate(() => { const t = document.body.innerText; return document.querySelector('#pos-receipt') || /New Order|Back to selling/.test(t) ? 'receipt' : /← Back to order/.test(t) ? 'payment' : document.querySelector('input[placeholder^="Search products"]') ? 'products' : 'other'; }); },

    /* ───── products ───── */
    async tabs() { return Till.frame().evaluate(() => [...document.querySelectorAll('button.rounded-full')].map(b => b.innerText.trim())); },
    async tab(name) { await Till.press(name); return Till.tiles(); },
    // the tiles shown now: [{name, price, mark}]; the price as written: "RM 25.00", "from RM 40.00"
    async tiles() { return Till.frame().evaluate(() => [...document.querySelectorAll('button.h-32')].map(b => { const f = b.querySelector('.mt-auto'), s = f ? [...f.children].map(x => x.innerText.replace(/\s+/g, ' ').trim()) : []; return { name: b.title, price: s[0] || '', mark: s[1] || '' }; })); },
    async tap(name, times = 1) { const b = Till.frame().locator(`button.h-32[title="${name}"]`).first(); await b.waitFor({ state: 'visible', timeout: 8000 }).catch(() => { throw new Error(`The till shows no tile "${name}"`); }); for (let i = 0; i < times; i++) { await b.click(); await sleep(300); } return Till.window(); },
    async search(word) { const i = Till.frame().locator('input[placeholder^="Search products"]'); await i.fill(word); await sleep(400); return i; },
    // a scanner: it types the code fast, with no field in focus, and ends with Enter. The focus stays where the last tap left it, as for a cashier: today the Enter then presses that button once more (E2E-POS-05, step 7);
    // {free: true} takes the focus off the button first, for a test that is about something else. Answers with the message of the till
    async scan(code, { free = false } = {}) {
      await Till.wait(async () => !(await Till.window()), 5); await Till.frame().evaluate(f => { const a = document.activeElement; if (a && (f || /INPUT|TEXTAREA/.test(a.tagName)) && a !== document.body) a.blur(); window.focus(); }, free);
      const old = await Till.toast(); if (old) await Till.wait(async () => !(await Till.toast()), 5); await ems.page.keyboard.type(String(code), { delay: 4 }); await ems.page.keyboard.press('Enter'); await Till.wait(async () => !!(await Till.toast()) || !!(await Till.window()), 3); await sleep(250); return Till.toast();
    },
    // the window over the till (lots, sizes, session …), '' when there is none
    async window() { return norm(await Till.frame().evaluate(() => { const w = document.querySelector('.absolute.inset-0'); return w ? w.innerText.replace(/\s*\n\s*/g, ' · ') : ''; }).catch(() => '')); },
    async closeWindow() { const x = Till.frame().locator('.absolute.inset-0 button', { hasText: /^✕$/ }).first(); if (await x.count()) { await x.click(); await sleep(300); } },
    // choose in the window for lots, serial numbers or sizes: the row or button with this text. Lots: Till.offered() lists them
    async pick(text) { await Till.wait(async () => !/Loading…/.test(await Till.window()), 15); const w = Till.frame().locator('.absolute.inset-0'); const o = w.locator('div.cursor-pointer, button').filter({ hasText: new RegExp('^\\s*' + esc(text) + '(\\s|$|On hand|RM|Expires|Expired)') }).first(); if (!(await o.count())) throw new Error(`The window does not offer "${text}": ${(await Till.window()).slice(0, 300)}`); await o.click(); await sleep(350); },
    async offered() { await Till.wait(async () => !/Loading…/.test(await Till.window()), 15); return Till.frame().evaluate(() => [...document.querySelectorAll('.absolute.inset-0 .cursor-pointer')].map(e => e.innerText.replace(/\s+/g, ' ').trim())); },

    /* ───── the order ───── */
    async lines() {
      return Till.frame().evaluate(() => {
        const clear = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Clear'); if (!clear) return []; let col = clear; while (col && !/border-r/.test(col.className)) col = col.parentElement; const box = col && col.firstElementChild; if (!box) return [];
        const t = e => (e ? e.innerText : '').replace(/\s+/g, ' ').trim();
        return [...box.children].filter(d => d.querySelector('.flex.justify-between')).map(d => { const [top, sub, note] = d.children, s = top.children, x = t(sub), m = x.match(/^(-?[\d.]+) ×\s*(-?[\d.]+)?/); return { name: t(s[0]), amount: s[1] ? parseFloat(t(s[1])) : null, qty: m ? +m[1] : null, price: m && m[2] ? +m[2] : null, detail: x, note: t(note), problem: t(sub.querySelector('.text-rose-600')), child: /pl-3/.test(s[0].className) }; });
      });
    },
    async sums() {
      return Till.frame().evaluate(() => {
        const o = {}, n = s => parseFloat(s.replace(/[^\d.-]/g, '')); const clear = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Clear'); if (!clear) return o; let col = clear; while (col && !/border-r/.test(col.className)) col = col.parentElement;
        col.children[1].querySelectorAll('.flex.justify-between.gap-2').forEach(d => { const [a, b] = d.children; if (b) o[a.innerText.trim()] = n(b.innerText); }); return o;
      });
    },
    async select(name, nth = 0) { const l = Till.frame().locator('div.cursor-pointer', { has: Till.frame().locator('span', { hasText: new RegExp('^\\s*' + esc(name)) }) }).nth(nth); await l.click(); await sleep(250); },
    // the keypad of the order or of the payment: '12.5', '<' takes one back
    async keys(s) { for (const ch of String(s)) { const b = Till.frame().locator('.grid.grid-cols-4 button').filter({ hasText: new RegExp('^' + esc(ch === '<' ? '⌫' : ch) + '$') }).first(); await b.click(); await sleep(110); } await sleep(250); },
    async qty(name, n) { await Till.select(name); await Till.press('Qty'); await Till.keys(n); return Till.lines(); },
    // take a line off: ⌫ until it is gone
    async remove(name) { await Till.select(name); await Till.press('Qty'); await Till.keys('<'); for (let i = 0; i < 3 && (await Till.lines()).some(l => l.name.startsWith(name)); i++) await Till.keys('<'); return Till.lines(); },
    async clear() { await Till.press('Clear'); return Till.lines(); },

    /* ───── payment ───── */
    async toPayment() { await Till.press('Payment'); await sleep(300); return (await Till.screen()) === 'payment' ? Till.due() : { refused: (await Till.toast()) || (await Till.window()) || 'the till stays on the order' }; },
    async back() { const b = Till.frame().locator('button', { hasText: '← Back to order' }); if (await b.count()) { await b.click(); await sleep(300); } },
    async method(name, amount) { await Till.press(name); if (amount !== undefined && amount !== null) await Till.keys(amount); return Till.due(); },
    // what the payment screen says: {state: 'Remaining' | 'Change' | 'Paid in full', amount, total, rounding, pays: [{name, amount}], problem, validate: may it be pressed}
    async due() {
      return Till.frame().evaluate(() => {
        const n = s => { const m = String(s || '').replace(/,/g, '').match(/-?[\d.]+/); return m ? parseFloat(m[0]) : null; }, big = document.querySelector('.text-4xl'), box = big && big.parentElement, t = box ? [...box.children].map(x => x.innerText.replace(/\s+/g, ' ').trim()) : [];
        const list = box && box.nextElementSibling, pays = list ? [...list.children].filter(d => d.querySelector('.font-mono')).map(d => ({ name: d.children[0].innerText.trim(), amount: n(d.querySelector('.font-mono').innerText) })) : [], p = list && list.nextElementSibling, v = [...document.querySelectorAll('button')].filter(b => /^(Validate|Validate refund)$/.test(b.innerText.trim())).pop();
        const r = (t[2] || '').match(/Rounding (-?[\d.]+)/), w = [...document.querySelectorAll('.text-amber-700')].map(e => e.innerText.trim()).join(' '); return { state: t[0] || '', amount: n(t[1]), total: n((t[2] || '').split('·')[0]), rounding: r ? parseFloat(r[1]) : 0, pays, problem: p && /text-rose-600/.test(p.className) ? p.innerText.trim() : '', validate: !!v && !v.disabled, says: w };
      });
    },
    async unpay(name) { const l = Till.frame().locator('div.cursor-pointer', { has: Till.frame().locator('span', { hasText: new RegExp('^\\s*' + esc(name) + '\\s*$') }) }).last(); await l.locator('button', { hasText: '✕' }).click(); await sleep(250); return Till.due(); },
    async pay(list) { const s = await Till.toPayment(); if (s.refused) throw new Error('The till does not go to payment: ' + s.refused); for (const [m, a] of list) await Till.method(m, a); return Till.due(); },
    // Validate, and wait for the receipt → {ok, order, change, said, receipt, error}
    async validate(secs = 90) {
      await Till.press('Validate'); await Till.wait(async () => (await Till.screen()) === 'receipt', secs, 'the receipt'); await sleep(400);
      return Till.frame().evaluate(() => { const t = e => (e ? e.innerText : '').replace(/\s*\n\s*/g, ' · ').replace(/[ \u00a0]+/g, ' ').trim(), r = document.querySelector('#pos-receipt'), side = document.querySelector('.w-60') || document.body, said = t(side), c = said.match(/Change RM ([\d.,]+)/), bad = /was not completed/.test(document.body.innerText); return { ok: !!r && !bad, order: ((t(r).match(/(?:Ticket|Refund) (\S+)/)) || [])[1] || '', change: c ? parseFloat(c[1].replace(/,/g, '')) : 0, said: said.slice(0, 300), receipt: t(r), error: bad ? t(document.body).slice(0, 500) : '' }; });
    },
    async next() { await Till.press('New Order'); await Till.wait(async () => (await Till.screen()) === 'products', 15, 'the empty order'); return Till.lines(); },
    async sale(goods, pays) { for (const [g, n] of goods) await Till.tap(g, n || 1); const sums = await Till.sums(), due = await Till.pay(pays); if (!due.validate) throw new Error('The till cannot validate: ' + JSON.stringify(due)); const r = await Till.validate(); await Till.next(); return { ...r, sums, due }; },
    // the record of a till order, a moment after it was paid
    async order(ref, secs = 30) { return Till.wait(async () => ((await api.find('POS Orders', ref, ['Order Reference'])).find(o => o['Order Reference'] === ref) || {})._rowid, secs, `the order ${ref} in the back office`); },

    /* ───── the session window ───── */
    async box() { await Till.closeWindow(); await Till.frame().locator('header button[title="Session"]').click(); await Till.wait(async () => { const w = await Till.window(); return /^Session/.test(w) && !/Loading…/.test(w); }, 30, 'the session window'); return Till.window(); },
    async settled(secs = 60) { return Till.wait(async () => { const b = await Till.frame().evaluate(() => [...document.querySelectorAll('.absolute.inset-0 .border-t .text-slate-500.mr-auto')].map(e => e.innerText).join('')); return !b; }, secs); },
    // from "No open session" to the window that asks for the cash; answers with its text
    async startSession() { const w = await Till.box(); if (/No session is open|is closed/.test(w)) { await Till.press('Open a session'); await Till.wait(async () => /Cash in the drawer/.test(await Till.window()) || /text-rose-600/.test(await Till.frame().evaluate(() => (document.querySelector('.absolute.inset-0') || {}).innerHTML || '')), 60, 'the window that asks for the cash'); } return Till.window(); },
    async counted() { return Till.frame().locator('input[aria-label="Cash in the drawer"]').inputValue(); },
    async coin(name, n) { const add = Till.btn('Count notes and coins'); if (await add.count()) { await add.click(); await sleep(250); } await Till.frame().locator(`input[aria-label="How many ${name}"]`).fill(String(n)); await sleep(200); },
    async note(text) { await Till.frame().locator('.absolute.inset-0 textarea').first().fill(text); await sleep(150); },
    // open the shop: {cash: 200} or {cash: 'as left'} or {coins: {name: n}}, note → {window, left, counted, said}
    async openSession({ cash, coins, note } = {}) {
      const window = await Till.startSession(), left = num((window.match(/The last closing left (.+?)\./) || window.match(/The last closing left (RM [\d.,]+\d)/) || [])[1]), l2 = window.match(/The last closing left RM (-?[\d,]+\.\d\d)/);
      if (coins) for (const [k, n] of Object.entries(coins)) await Till.coin(k, n); else { await Till.frame().locator('input[aria-label="Cash in the drawer"]').fill(String(cash === 'as left' || cash === undefined ? (l2 ? num(l2[1]) : left) : cash)); await sleep(150); }
      if (note) await Till.note(note); const counted = num(await Till.counted()); return { window, left: l2 ? num(l2[1]) : left, counted, ...(await Till.register()) };
    },
    async register() { await Till.press('Open the register'); let said = ''; await Till.wait(async () => { said = (await Till.toast()) || said; const w = await Till.window(); return !w || /not open yet|Your notices/.test(w); }, 60, 'the open register'); for (let i = 0; i < 8 && !said; i++) { said = await Till.toast(); await sleep(200); } return { said, error: await Till.window(), head: await Till.head() }; },
    // the numbers of the closing window: {'Opening': 200, 'Expected in the drawer': 276.35, …}, and {counted: [{name, expected, value}], cash}
    async figures() {
      return Till.frame().evaluate(() => {
        const w = document.querySelector('.absolute.inset-0'), o = { orders: null, pairs: {}, counts: [], cash: '' }, t = e => (e ? e.innerText : '').replace(/\s+/g, ' ').trim(); if (!w) return o; const m = t(w).match(/Cash · (\d+) orders/); o.orders = m ? +m[1] : null;
        w.querySelectorAll('.flex.justify-between').forEach(d => { const a = d.children[0], b = d.children[1]; if (!a || !b) return; const inp = d.querySelector('input'); if (inp) { const x = t(a).match(/^(.*?)\s*expected (-?[\d.,]+)$/); if (x) o.counts.push({ name: x[1], expected: parseFloat(x[2].replace(/,/g, '')), value: inp.value }); else if (/^Cash counted/.test(t(a))) o.cash = inp.value; } else if (/font-mono/.test(b.className)) o.pairs[t(a)] = parseFloat(t(b).replace(/,/g, '').replace('+', '')); }); return o;
      });
    },
    async countCash(v) { await Till.frame().locator('.absolute.inset-0 div.font-semibold', { hasText: /^\s*Cash counted/ }).locator('input').fill(String(v)); await sleep(200); },
    async countOf(method, v) { await Till.frame().locator('.absolute.inset-0 div.flex.justify-between', { has: Till.frame().locator('span', { hasText: new RegExp('^\\s*' + esc(method) + '\\s+expected') }) }).locator('input').first().fill(String(v)); await sleep(200); },
    // close the session: {cash: 200 or nothing for what is expected, counts: {'method': 47.5}, note, sure: true answers the question about a difference} → {window, figures, said, closed}
    async closeSession({ cash, counts = {}, note, sure = false } = {}) {
      const window = await Till.box(), before = await Till.figures(); if (cash !== undefined) await Till.countCash(cash); for (const [k, v] of Object.entries(counts)) await Till.countOf(k, v); if (note) await Till.note(note); const figures = await Till.figures(); await Till.press('Close the session'); await sleep(500);
      let w = await Till.window(), asked = ''; if (/Want to log the difference/.test(w)) { asked = (w.match(/The money counted.*?books\?/) || [''])[0]; if (!sure) return { window, before, figures, asked, closed: false, said: w }; await Till.press('Proceed anyway'); }
      await Till.wait(async () => { w = await Till.window(); return /Session \S+ is closed\./.test(w) || /The maximum difference|was not closed|cannot|refused|error/i.test(w.replace(window, '')) || !w; }, 90, 'the end of closing'); return { window, before, figures, asked, closed: /is closed\./.test(w), said: w };
    },
    // for the start of a test: the shop has no open session. One that somebody works in right now (another tester, a replay: changed or sold in during the last 4 minutes) is waited for, up to 8 minutes; one that nobody touches any more is closed → what was done, '' = the shop was free
    async free(shopId, minutes = 8) {
      let said = ''; for (const t0 = Date.now(); ; await sleep(10000)) {
        const name = (await api.get('POS Configs', shopId, ['Current Session']))['Current Session']; if (!name) return said; const s = (await api.find('Sessions', '', ['Session ID', 'Last Modified Time'], { where: { 'POS Configuration': shopId } })).find(x => x['Session ID'] === name);
        const o = s ? await api.find('POS Orders', '', ['Last Modified Time'], { where: { 'Session': s._rowid } }) : [], at = [s, ...o].filter(Boolean).map(x => Date.parse(String(x['Last Modified Time']).replace(' ', 'T') + '+08:00')).filter(Boolean), idle = Date.now() - Math.max(0, ...at);
        if (idle > 240000 || Date.now() - t0 > minutes * 60000) { said += `${name} was still open: `; return said + await Till.shut(shopId); } if (!said) said = `waited for the session ${name} of another test; `;
      }
    },
    // for the end of a test, also after a failed check: no session of this shop stays open. Works on the till of Till.id
    async shut(shopId, counts = {}) {
      const s = async () => (await api.get('POS Configs', shopId, ['Current Session']))['Current Session']; if (!(await s())) return 'no session open'; await Till.open(Till.id); if ((await Till.screen()) === 'receipt') await Till.next(); const w = await Till.box();
      if (/Cancel session/.test(w)) { await Till.press('Cancel session'); await Till.settled(60); } else { const f = await Till.figures(), c = Object.fromEntries(f.counts.map(x => [x.name, counts[x.name] ?? x.expected])); const r = await Till.closeSession({ counts: c, sure: true }); if (!r.closed) return 'NOT CLOSED: ' + r.said.slice(0, 200); } await Till.closeWindow(); return (await s()) ? 'STILL OPEN' : 'closed';
    },
  };
  return Till;
};
