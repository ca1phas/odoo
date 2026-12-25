const SHOP='e5a59e04-0402-4881-8998-d2624299ad5f', KIOSK='a5c3e7fb-3cd6-4567-9b41-763f130352be';
const TILL='d380f426-68dc-454b-9124-2b800494c71f', KTILL='4cc63a57-d388-46fe-a109-f32fc3854492';
const J = x => JSON.stringify(x);
async function newForm(ws, view) { for (let i=0;;i++) { try { return await ems.startNew(ws, view); } catch(e) { if (i>=2 || !/no New button|Timeout/.test(e.message)) throw e; await sleep(2500); } } }
async function mk(ws, values, view) { await newForm(ws, view); const back = await ems.fill(values); const r = await ems.submit(); return { ...r, shown: back }; }
// ---- the till on the Register tab (custom field in a frame) ----
const T = {
  f() { return page.frames().find(f => /\/freefield/.test(f.url())); },
  async text() { const f = T.f(); return f ? (await f.evaluate(() => document.body.innerText)).replace(/\s*\n\s*/g, ' · ').trim() : '(no till frame)'; },
  async ready(ms = 40000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const t = await T.text().catch(() => ''); if (t && !/^\(no till|Loading products/.test(t) && t.length > 40) return t; await sleep(500); } return 'NOT READY: ' + (await T.text()); },
  async open(row) { await ems.open('POS System', row); return T.ready(); },
  btn(name, exact = true) { return T.f().locator('button').filter({ hasText: exact ? new RegExp('^\\s*' + L.esc(name) + '\\s*$') : new RegExp(L.esc(name)) }); },
  async click(name, exact = true, n = 0) { const b = T.btn(name, exact).nth(n); await b.waitFor({ state: 'visible', timeout: 6000 }); await b.click(); await sleep(350); },
  async toast() { return T.f().evaluate(() => [...document.querySelectorAll('.bg-slate-900')].map(e => e.innerText).join(' | ')).catch(() => ''); },
  async win() { return T.f().evaluate(() => { const w = document.querySelector('.absolute.inset-0'); return w ? w.innerText.replace(/\s*\n\s*/g, ' · ') : ''; }); },
};
async function rlog(ws, id, n = 10) { const m = L.wsMeta(ws); const d = await api.call('Worksheet/GetWorksheetOperationLogs', { worksheetId: m.id, rowId: id, pageIndex: 1, pageSize: n, objectType: 2 }); return (d.logs || []).map(l => { const c = l.operatContent || {}; const cut = v => String(v || '').replace(/\{[^{}]*?"name": ?"([^"]*)"[^{}]*\}/g, '$1').slice(0, 70); return `${c.createTime} ${String((l.opeartorInfo || {}).fullname).replace(/<[^>]+>/g, '')}: ` + (c.logData || []).map(x => x.name + ' ' + cut(x.oldText || x.oldValue) + ' -> ' + cut(x.newText || x.newValue)).join('; '); }); }
// the record whose field is exactly this (the word search of the app is loose)
async function exact(ws, field, name, show = []) { const r = await api.find(ws, name, [field, ...show]); const x = r.find(y => y[field] === name); if (!x) throw new Error(`no ${ws} "${name}"; got ` + r.map(y => y[field]).slice(0, 5).join(', ')); return x; }
async function offered(field, word) { const { loc } = await ems.item(field); await loc.scrollIntoViewIfNeeded(); const sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(300); await sel.locator('input').first().fill(word); await sleep(2500); const t = (await ems.menuPop().innerText()).replace(/\s+/g, ' '); await ems.closePop(); return t; }
async function product(name, type, price, tax, cost, cat, more = {}) { const v = { 'Name': name, 'Product Type': type, 'Sales Price': price }; if (tax) v['Sales Taxes'] = tax; if (cost !== null && cost !== undefined) v['Cost'] = cost; if (cat) { v['Available in POS'] = 'on'; v['Point of Sale Category'] = cat; } Object.assign(v, more); return mk('Products', v, 'Products'); }
// radio choices: click the label itself (the shared helper clicks the wide box around it, which does nothing)
if (ems._radioFix !== 2) { ems._radioFix = 2; ems.pickOption = async function (box, c, val) { const want = Array.isArray(val) ? val : [val]; if (!(await box.locator('.hap-select').count()) && await box.locator('label.hap-radio-wrapper, label.hap-checkbox-wrapper').count()) { for (const w of want) { const o = box.locator('label.hap-radio-wrapper, label.hap-checkbox-wrapper').filter({ hasText: new RegExp('^\\s*' + L.esc(w) + '\\s*$') }).first(); if (!(await o.count())) throw new Error(`"${c.controlName}" shows no choice "${w}"`); if (!(await o.locator('input').first().isChecked())) { await o.click(); await sleep(250); } } return; } return Object.getPrototypeOf(this).pickOption.call(this, box, c, val); }; }
async function stockIn(product, qty, lot) { const v = { 'Product': product, 'Location': 'WH/Stock' }; if (lot) v['Lot/Serial Number'] = lot; const r = await mk('Stock', v, 'Stock'); if (!r.ok) return [product, 'not saved', r.messages, r.errors]; await ems.open('Stock', r.rowId); const c = await ems.press('Count', { fill: { 'Counted': qty } }); await sleep(900); await ems.reload(); const a = await ems.press('Apply', {}); return [product, lot || '', r.rowId.slice(0, 8), (c.errors || []).concat(a.messages || []).join('/')]; }
async function countApply(id, qty) { await ems.open('Stock', id); const c = await ems.press('Count', { fill: { 'Counted': qty } }); await sleep(700); await ems.reload(); const a = await ems.press('Apply', {}); return J([id.slice(0, 8), qty, c.errors, a.messages]); }
async function stockLine(product, lot) { const v = { 'Product': product, 'Location': 'WH/Stock' }; if (lot) v['Lot/Serial Number'] = lot; const r = await mk('Stock', v, 'Stock'); return r.ok ? r.rowId : J([product, lot, r.messages, r.errors]); }
async function editNow() { const b = page.locator('.hap-modal:visible button, .Button:visible, button:visible').filter({ hasText: /^(Edit Now|去修改|立即修改)$/ }).last(); if (await b.count()) { await b.click(); await sleep(500); return true; } return false; }
async function tryForm(v) { await ems.fill(v); await sleep(300); const r = await ems.submit(); await editNow(); return { ok: r.ok, e: [...new Set(r.errors.concat(r.messages))].join(' / ') }; }
// relation drop-downs: open at the corner (the middle can hit a chosen chip and open that record, the right end clears all), wait for the list
if (ems._relFix !== 4) { ems._relFix = 4; ems.pickRelation = async function (box, c, val) {
  const P = Object.getPrototypeOf(this).pickRelation, sel = box.locator('.hap-select').first();
  if (val === '' || val === null || !(await sel.count())) return P.call(this, box, c, val);
  for (const w of (Array.isArray(val) ? val : [val])) { let seen = '';
    for (let i = 0; i < 4; i++) { const bb = await sel.boundingBox(); await sel.click({ position: { x: 4, y: 4 } }); await sleep(250);
      await sel.locator('input').first().fill(String(w)); await this.idle(600, 6000); await sleep(250 + i * 700);
      const opts = this.menuPop().locator('.RelateRecordListItem, .hap-select-item-option');
      const texts = await opts.evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim())).catch(() => []);
      const k = texts.findIndex(t => t === L.norm(w)); seen = texts.slice(0, 12).join(' | ');
      if (k >= 0) { await opts.nth(k).click(); await sleep(350); await this.closePop(); seen = null; break; }
      await this.closePop(); }
    if (seen !== null) throw new Error(`"${c.controlName}" does not offer "${w}". It offers: ${seen || 'nothing'}`); }
  await this.idle(500, 4000); }; }
// till shortcuts: tap('Mug', 2) taps a tile of mine; keys('12') the keypad; order() the cart text; pay([['Cash','50'],...]) pays and reports; validate()
const S79 = '962b02a5-199e-4265-8ebc-a59813f515b3';
async function tap(n, k = 1) { for (let i = 0; i < k; i++) await T.click('TEST UAT POS ' + n, false); }
async function keys(s) { for (const ch of String(s)) await T.click(ch === '<' ? '⌫' : ch); }
async function order() { const t = await T.text(); const a = Math.max(t.indexOf(' ⟳ '), 0), b = t.indexOf('· 1 · 2 · 3 ·'); return t.slice(a + 3, b > 0 ? b : a + 700); }
async function payTxt() { const t = await T.text(); const i = t.indexOf('Remaining') >= 0 ? t.indexOf('Remaining') : t.indexOf('PAYMENT METHODS'); return t.slice(Math.max(0, i), i + 260) + ' || ' + t.slice(-160); }
async function pay(list) { await T.click('Payment'); await sleep(500); const out = []; for (const [m, amt] of list) { await T.click('TEST UAT POS ' + m, false); await sleep(300); if (amt !== undefined) await keys(amt); await sleep(300); out.push(m + ': ' + await payTxt()); } return out.join('\n'); }
async function validate(ms = 20000) { await T.click('Validate'); const t0 = Date.now(); let t = ''; while (Date.now() - t0 < ms) { await sleep(700); t = await T.text(); if (/New order|Next order|Receipt|Print/i.test(t + await T.win())) break; } return { win: (await T.win()).slice(0, 1300), toast: await T.toast(), end: t.slice(-300) }; }
async function sale(ref, more = []) { const x = (await api.find('POS Orders', ref, ['Order Reference'])).find(y => y['Order Reference'] === ref); return x ? { id: x._rowid, o: await api.get('POS Orders', x._rowid, ['Status', 'Untaxed Amount', 'Taxes', 'Total', 'Rounding', 'Amount Paid', 'Change Given', 'Balance Due', 'Margin', 'Margin %', 'Company', 'Cashier', 'Session', 'Inventory Status', ...more].filter(f => (L.wsMeta('POS Orders').controls || L.wsMeta('POS Orders').fields).some(c => c.controlName === f))) } : 'no order ' + ref; }
async function onHand(...names) { const r = await api.find('Stock', 'TEST UAT POS', ['Product', 'Lot/Serial Number', 'Location', 'On Hand', 'Reserved'].filter(f => (L.wsMeta('Stock').controls || L.wsMeta('Stock').fields).some(c => c.controlName === f))); return r.filter(x => !names.length || names.some(n => String(x.Product).includes(n))).map(x => { const y = { ...x }; delete y._rowid; delete y._created; return Object.values(y).join('|'); }); }
async function lastOrder(more = []) { const l = (await api.related('Sessions', (globalThis.SES || S79), 'POS Orders', ['Order Reference'])).map(x => x['Order Reference']).sort(); return sale(l[l.length - 1], more); }
async function scan(code) { await T.f().locator('body').evaluate(b => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.focus(); }); for (const ch of code) await T.f().evaluate(k => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })), ch); await T.f().evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))); await sleep(400); return T.toast(); }
// refunds: refund('00355') opens Orders and presses Refund; payout([['Cash','20']]) opens the pay-out screen and keys; outOk() is Validate refund on; doneRefund() presses it and returns the receipt text
async function refund(n) { if (!/^Orders/.test(await T.win())) { await T.click('🧾 Orders', false); await sleep(2000); } const f = T.f(); await f.locator('.absolute.inset-0 input').first().fill(n); await f.locator('.absolute.inset-0 button').filter({ hasText: /^Search$/ }).click(); await sleep(2500); const w = await T.win(); const b = f.locator('.absolute.inset-0 button').filter({ hasText: /^\s*Refund\s*$/ }); if (await b.count() !== 1) return 'NO single refund: ' + w.slice(0, 250); await b.click(); await sleep(2500); return (await T.win()).slice(0, 300) || 'cart'; }
async function outTxt() { const t = await T.text(); return t.slice(Math.max(0, t.indexOf('PAY OUT')), t.indexOf('PAY OUT') + 330); }
async function payout(list) { await T.f().locator('button').filter({ hasText: /^\s*Refund\s*$/ }).last().click(); await sleep(600); for (const [m, a] of list) { await T.click('TEST UAT POS ' + m, false); await sleep(300); if (a !== undefined) await keys(a); } await sleep(400); return outTxt(); }
async function outOk() { return T.btn('Validate refund').isEnabled(); }
async function doneRefund() { await T.click('Validate refund'); const t0 = Date.now(); let t = ''; while (Date.now() - t0 < 25000) { await sleep(700); t = await T.text(); if (/New Order/.test(t)) break; } return t.slice(t.indexOf('Ticket'), t.indexOf('Ticket') + 420); }
async function nextOrder() { if (await T.btn('New Order').count()) { await T.click('New Order'); await sleep(900); } }
// the Point of Sale tab (custom view, frame /widgetview): V.go('Orders') opens a page of its left menu; V.text(), V.click(button text), V.top() text of the top window
const V = {
  f() { return page.frames().find(f => /\/widgetview/.test(f.url()) && f.parentFrame()); },
  async text() { const f = V.f(); return f ? (await f.evaluate(() => document.body.innerText)).replace(/\s*\n\s*/g, ' · ').trim() : '(no view frame)'; },
  async home() { await ems.list('POS System', 'Point of Sale').catch(() => {}); for (let i = 0; i < 40; i++) { await sleep(500); if (V.f() && /Choose a terminal|CONFIGURATION/i.test(await V.text().catch(() => ''))) break; } await sleep(1500); },
  async go(p) { await V.f().getByText(p, { exact: true }).first().click(); await sleep(2500); return V.main(); },
  async main() { const t = await V.text(); const i = t.indexOf('Printers'); return t.slice(i + 10); },
  async click(name, exact = true, n = 0) { const b = V.f().locator('button').filter({ hasText: exact ? new RegExp('^\\s*' + L.esc(name) + '\\s*$') : new RegExp(L.esc(name)) }).nth(n); await b.waitFor({ state: 'visible', timeout: 6000 }); await b.click(); await sleep(500); },
};
// items('UPCA/2026/00003') the journal items of an entry as "account | partner | label | debit | credit"
async function items(no, n = 40) { const F = (L.wsMeta('Journal Items').controls || L.wsMeta('Journal Items').fields).map(c => c.controlName); const show = ['Account', 'Partner', 'Label', 'Debit', 'Credit', 'Journal Entry', 'Number'].filter(f => F.includes(f)); const r = await api.find('Journal Items', no, show); return r.slice(0, n).map(x => show.map(f => x[f]).join(' | ')); }
// Point of Sale tab: vcard('TEST UAT POS Shop','Open session') presses the button inside the smallest box that holds only that shop
async function vcard(name, btn) { const f = V.f(); const h = await f.evaluateHandle(([n, b]) => { const bs = [...document.querySelectorAll('button')].filter(x => x.innerText.trim() === b && x.offsetParent); const names = ['TEST UAT POS Shop', 'TEST UAT POS Kiosk', 'TEST UAT POS Till', 'UAT Corner Shop', 'UAT Kiosk', 'Shah Alam Shop']; for (const x of bs) { let e = x; for (let i = 0; i < 8 && e; i++, e = e.parentElement) { const others = [...e.querySelectorAll('button')].filter(y => y.innerText.trim() === b).length; if (others > 1) break; if (e.innerText.split('\n').some(l => l.trim() === n)) return x; } } return null; }, [name, btn]); const el = h.asElement(); if (!el) throw new Error('no ' + btn + ' for ' + name); await el.click(); await sleep(1500); }
async function vmain() { for (let i = 0; i < 25; i++) { const t = await V.main(); if (!/Loading/.test(t)) return t; await sleep(700); } return V.main(); }
async function vwin() { return V.f().evaluate(() => { const w = [...document.querySelectorAll('.fixed.inset-0, .absolute.inset-0')].filter(e => e.offsetParent !== null || e.getClientRects().length).pop(); return w ? w.innerText.replace(/\s*\n\s*/g, ' · ') : ''; }); }
// register of the Point of Sale tab: vtap('Mug') taps my tile by exact name end; vkeys('60'); vcart() the cart text; vbtns() the visible buttons of the frame (first 40, tiles left out)
async function vtap(n) { const b = V.f().locator('button').filter({ hasText: new RegExp('TEST UAT POS ' + L.esc(n) + '\\s*[\\d.,]*\\s*RM') }).first(); await b.click({ timeout: 6000 }); await sleep(400); }
async function vkeys(s) { for (const ch of String(s)) await V.f().locator('button').filter({ hasText: new RegExp('^\\s*' + L.esc(ch === '<' ? '⌫' : ch) + '\\s*$') }).first().click(); }
async function vcart() { const t = await V.main(); const a = t.indexOf('⟳'), b = t.indexOf('· 1 · 2 · 3 ·'); return t.slice(a + 2, b > a ? b : a + 700); }
async function vbtns() { return V.f().evaluate(() => [...document.querySelectorAll('button')].filter(e => e.offsetParent && !/RM/.test(e.innerText)).slice(17).map(e => e.innerText.replace(/\s+/g, ' ').trim() + (e.disabled ? '(grey)' : '')).slice(0, 40)); }
async function vreg() { await V.go('Register'); const t0 = Date.now(); let t = await vmain(); if (/Choose a terminal/.test(t)) { await vcard('TEST UAT POS Till', 'Open register'); while (Date.now() - t0 < 75000) { t = await V.main(); if (!/Loading/.test(t)) break; await sleep(1000); } } return Math.round((Date.now() - t0) / 1000) + 's ' + (await vcart()); }
async function vb(re, n = 0) { await V.f().locator('button').filter({ hasText: re }).nth(n).click({ timeout: 6000 }); await sleep(700); }
async function vvalid() { await V.click('Validate'); let t = ''; for (let i = 0; i < 35; i++) { await sleep(1000); t = await V.main(); if (/New Order|Print receipt/i.test(t)) break; } return (t.slice(t.indexOf('⟳') + 1) + ' || ' + await vwin()).slice(0, 900); }
// watch(ms): the short messages the Point of Sale tab shows (toasts), collected
async function watch(ms) { const t0 = Date.now(), seen = []; while (Date.now() - t0 < ms) { const x = await V.f().evaluate(() => [...document.querySelectorAll('.fixed')].filter(e => !/inset-0/.test(e.className) && e.innerText).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 220))).catch(() => []); x.forEach(y => seen.includes(y) || seen.push(y)); await sleep(300); } return seen; }
// Sales Details page: sf() its frame, stext() its text
function sf() { return page.frames().filter(f => f !== page.mainFrame() && /freefield/.test(f.url())).pop(); }
async function stext(ms = 25000) { const t0 = Date.now(); let a = '', n = 0; while (Date.now() - t0 < ms) { const t = (await sf().evaluate(() => document.body.innerText)).replace(/\s*\n\s*/g, ' · '); if (t === a && !/Loading/.test(t)) { if (++n > 3) return t; } else { a = t; n = 0; } await sleep(700); } return a; }
async function rep() { const f = page.frames().filter(x => x.url() === 'about:srcdoc').pop(); return f ? (await f.evaluate(() => document.body.innerText)).replace(/\s*\n\s*/g, ' · ') : ''; }
async function repAfter(act, ms = 40000) { const a = await rep(); await act(); const t0 = Date.now(); let t = a; while (Date.now() - t0 < ms) { await sleep(1000); t = await rep().catch(() => a); if (t && t.replace(/As of [^·]*/, '') !== a.replace(/As of [^·]*/, '')) break; } await sleep(1500); return rep(); }
function sum(t) { const g = (a, n) => { const i = t.indexOf(a); return i < 0 ? a + ' -' : t.slice(i, i + n); }; return [t.slice(t.indexOf('Sales Details'), t.indexOf('Sales Details') + 110), (t.match(/Total\t[^·]*/g) || []).join(' # '), g('Payments ·', 200), g('Sales by cashier', 160), g('Session Control', 260), g('Discount on the whole', 45)].join('\n'); }
const preset = async n => { const s = T.f().locator('select').filter({ hasText: 'Returns' }).first(); await s.selectOption(n ? { label: n } : { index: 0 }); await sleep(600); };
async function done(ms = 40000) { const t0 = Date.now(); let t = ''; while (Date.now() - t0 < ms) { await sleep(700); t = await T.text(); if (/New Order/.test(t)) break; } const i = t.indexOf('Ticket'); return t.slice(Math.max(0, i), i + 380); }
async function sell(list, m = 'Cash') { for (const [n, k] of list) await tap(n, k); await T.click('Payment'); await sleep(900); await T.click('TEST UAT POS ' + m, false); await sleep(400); await T.click('Validate'); const r = await done(); await nextOrder(); return r; }
globalThis.UV='6b2de56f60452c88e55a1c74';
const pm=L.wsMeta('POS Payments'); if(!pm.views.some(v=>v.name==='Unpaid Orders')) pm.views.push({viewId:UV,name:'Unpaid Orders',viewType:0});
// text of the open drop-down menu
globalThis.menuText=async()=>page.evaluate(()=>[...document.querySelectorAll('.hap-dropdown,.hap-menu,.hap-trigger-popup,.ming.Menu,[class*=dropdown]')].filter(e=>e.offsetParent&&!/trigger/.test(e.className)).map(e=>e.innerText.replace(/\s*\n\s*/g,' / ')).filter(Boolean).pop()||'(no menu)');
globalThis.recMenu=async()=>{ await page.locator('.moreBtn').last().click(); await sleep(900); const t=await menuText(); await page.mouse.click(700,5); await sleep(400); return t; };
globalThis.rowMenu=async(scope,nameRe)=>{ const r=scope.locator('.icon-more_horiz, .icon-task-point-more, .icon-moreop').filter({visible:true}); const n=await r.count(); return n; };
