// Shared browser helper for the EMS user-flow tests. One Chromium per module agent, kept open between calls.
// Every action is done on the real screen; the api.* functions only READ.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9';
const BASE = 'https://www.nocoly.com';
const ROOT = path.join(__dirname, '..');
const SNAP = path.join(ROOT, 'snap');
const menu = JSON.parse(fs.readFileSync(path.join(SNAP, 'menu.json')));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => String(s ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
function esc(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

const cache = {};
function wsMeta(name) {
  if (cache[name]) return cache[name];
  const hits = menu.filter(m => m.type === 0 && (m.name === name || m.id === name || m.alias === name));
  if (!hits.length) throw new Error(`No worksheet called "${name}". Near: ` + menu.filter(m => m.type === 0 && m.name.toLowerCase().includes(String(name).toLowerCase().slice(0, 5))).map(m => m.name).join(', '));
  if (hits.length > 1) throw new Error(`Several worksheets are called "${name}": ` + hits.map(h => `${h.section} (${h.id})`).join(', ') + '. Use the id.');
  const d = JSON.parse(fs.readFileSync(path.join(SNAP, 'ws', hits[0].id + '.json')));
  const m = { ...hits[0], controls: d.info.template.controls, views: d.info.views, rules: d.info.rules || [], btns: d.btns || [], switches: d.info.switches || [] };
  cache[name] = cache[m.id] = m;
  return m;
}
// a field by its name, alias or id; "Name#2" picks the second field with that name
function fieldOf(meta, key) {
  let k = String(key), nth = 1;
  const mm = k.match(/^(.*)#(\d+)$/); if (mm) { k = mm[1]; nth = +mm[2]; }
  const cs = meta.controls;
  let hits = cs.filter(c => c.controlId === k);
  if (!hits.length) hits = cs.filter(c => c.controlName === k);
  if (!hits.length) hits = cs.filter(c => c.alias && c.alias === k);
  if (!hits.length) hits = cs.filter(c => norm(c.controlName).toLowerCase() === norm(k).toLowerCase());
  if (!hits.length) throw new Error(`"${meta.name}" has no field "${key}". Near: ` + cs.filter(c => c.controlName.toLowerCase().includes(k.toLowerCase().slice(0, 4))).map(c => c.controlName).slice(0, 12).join(', '));
  const real = hits.filter(c => ![22, 52, 10010].includes(c.type)); if (real.length) hits = real;   // a tab or divider may carry the same name
  const vis = hits.filter(c => (c.fieldPermission || '111')[0] !== '0');     // a visible one first
  const pool = nth === 1 && vis.length ? vis : hits;
  if (!pool[nth - 1]) throw new Error(`"${meta.name}" has only ${hits.length} field(s) called "${k}"`);
  return pool[nth - 1];
}

class Ems {
  static async launch(tag) {
    const e = new Ems();
    e.tag = tag;
    e.browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
    e.ctx = await e.browser.newContext({ viewport: { width: 1600, height: 1100 }, locale: 'en-US', timezoneId: 'Asia/Kuala_Lumpur', acceptDownloads: true });
    await e.ctx.addCookies([{ name: 'i18n_langtag', value: 'en', domain: '.nocoly.com', path: '/' }]);
    // no route() here: any routing switches the browser's cache off, and every page then loads the whole app again (found 25 Dec, 01:30)
    e.net = [];                       // the page's own writes and button calls, newest last
    e.dir = path.join(ROOT, 'shots', tag); fs.mkdirSync(e.dir, { recursive: true });
    fs.mkdirSync(path.join(ROOT, 'results'), { recursive: true });
    e.resFile = path.join(ROOT, 'results', tag + '.jsonl');
    await e.newPage();
    return e;
  }
  // a second window of the same user, to do two things at the same moment:  const two = await ems.twin(); await Promise.all([ems.press('Confirm'), two.press('Confirm')]); … await two.page.close();
  async twin() {
    const e = new Ems(); e.tag = this.tag; e.browser = this.browser; e.ctx = this.ctx; e.net = []; e.dir = this.dir; e.resFile = this.resFile; e.onWrite = this.onWrite; await e.newPage(); return e;
  }
  async newPage() {
    if (this.page) await this.page.close().catch(() => {});
    this.page = await this.ctx.newPage();
    this.page.setDefaultTimeout(10000);
    this.page.on('dialog', d => { this.lastDialog = d.message(); d.accept().catch(() => {}); });
    this.page.on('response', async r => {
      const u = r.url(); const m = u.match(/\/(AddWorksheetRow|UpdateWorksheetRow|DeleteWorksheetRows|UpdateWorksheetRows|startProcess|AddWSRowsBatch|EditSwitch)(\?|$)/);
      if (!m) return;
      let j = null; try { j = await r.json(); } catch (e) {}
      const rec = { at: new Date().toISOString().slice(11, 19), call: m[1], status: r.status(), req: (r.request().postData() || '').slice(0, 1500), res: j ? JSON.stringify(j).slice(0, 1500) : '' };
      rec.json = j; this.net.push(rec); if (this.net.length > 60) this.net.shift();
      if (this.onWrite) { try { this.onWrite(rec, r.request().postData() || ''); } catch (e) {} }
    });
    this.page.on('pageerror', e => { this.lastPageError = String(e).slice(0, 300); });
    return this.page;
  }

  /* ───────────── moving around ───────────── */
  // Go to an address the way a click does: inside the app, without loading the whole app again (a quarter of the time and of the processor work).
  // Loaded fresh: the first time, every 25th time, when a window or an unsaved change is open, or when asked. Returns 'inside' or 'fresh'.
  async go(path, fresh = false) {
    this.hops = (this.hops || 0) + 1; const p = this.page;
    if (!fresh && p.url().startsWith(BASE) && this.hops % 25) {
      const how = await p.evaluate(async u => {
        const h = window.reactRouterHistory; if (!h || typeof h.push !== 'function') return '';
        const seen = e => e && e.offsetParent !== null; if ([...document.querySelectorAll('.workSheetNewRecord, .hap-modal, .mdModal, .hap-drawer-content, .selectUserBox, .editingBar')].some(e => e.classList.contains('editingBar') ? parseFloat(getComputedStyle(e).top) > -20 && e.offsetHeight > 0 : seen(e))) return '';
        const w = ms => new Promise(r => setTimeout(r, ms));
        if (/\/row\//.test(location.pathname) || location.pathname === u) { h.push('/app/lib'); await w(120); }      // leave the page first, so that it is built and read anew
        h.push(u); return 'inside';
      }, path).catch(() => '');
      if (how) return how;
    }
    await p.goto(BASE + path, { waitUntil: 'domcontentloaded', timeout: 60000 }); return 'fresh';
  }
  async list(ws, view) {
    const m = wsMeta(ws); this.cur = m;
    let v = m.views[0];
    if (view) { v = m.views.find(x => x.name === view || x.viewId === view); if (!v) throw new Error(`"${m.name}" has no view "${view}". Views: ` + m.views.map(x => x.name).join(', ')); }
    await this.go(`/app/${APP}/${m.id}/${v.viewId}`.replace(`/app/${APP}/${m.id}/`, `/worksheet/${m.id}/view/`));
    await this.idle(700, 20000);
    return `${m.name} › ${v.name}`;
  }
  // wait until the page stops talking to the server, never longer than max
  async idle(quiet = 700, max = 9000) {
    let last = Date.now(), n = 0; const t0 = Date.now();
    const on = r => { if (/nocoly\.com/.test(r.url())) { n++; last = Date.now(); } }, off = r => { if (/nocoly\.com/.test(r.url())) { n = Math.max(0, n - 1); last = Date.now(); } };
    this.page.on('request', on); this.page.on('requestfinished', off); this.page.on('requestfailed', off);
    while (Date.now() - t0 < max) { if (n <= 0 && Date.now() - last > quiet) break; await sleep(80); }
    this.page.off('request', on); this.page.off('requestfinished', off); this.page.off('requestfailed', off);
  }
  // open one record on its own page
  async open(ws, rowId, view) {
    const m = wsMeta(ws); this.cur = m; this.rowId = rowId;
    const v = view ? (m.views.find(x => x.name === view || x.viewId === view) || {}).viewId : m.views[0].viewId;
    if (!v) throw new Error(`"${m.name}" has no view "${view}"`);
    this.at = `/app/${APP}/${m.id}/${v}/row/${rowId}`; const how = await this.go(this.at);
    if (!(await this.page.waitForSelector('.customFormItem, .recordInfoCon', { timeout: 25000 }).catch(() => null))) { if (how === 'fresh') throw new Error('the record did not open'); await this.go(this.at, true); await this.page.waitForSelector('.customFormItem, .recordInfoCon', { timeout: 45000 }); }
    await this.idle();
    // a draft edit left by an earlier visit comes back by itself: throw it away
    await this.dropRestored();
    return await this.title();
  }
  // read the open page anew.  reload(true): load the whole app fresh
  async reload(full = false) {
    const path = this.page.url().replace(BASE, ''), how = full ? '' : await this.go(path);
    if (full || !(await this.page.waitForSelector('.customFormItem', { timeout: 25000 }).catch(() => null))) { await this.page.goto(BASE + path, { waitUntil: 'domcontentloaded', timeout: 60000 }); await this.page.waitForSelector('.customFormItem', { timeout: 45000 }); }
    await this.idle(); await this.dropRestored(); return this.title();
  }
  // is there an unsaved change on the page?
  async editing() { const bar = this.page.locator('.editingBar').last(); return (await bar.count()) > 0 && this.inside(bar); }
  async dropRestored() {
    const bar = this.page.locator('.editingBar', { hasText: /Restored to|已恢[复復]/ }).first();
    if (await bar.count() && await this.onScreen(bar)) { await bar.getByText(/^(Cancel|取消)$/).click().catch(() => {}); await sleep(500); }
  }
  async onScreen(loc) { return (await loc.count()) > 0 && this.inside(loc); }
  // true when an edit bar has really slid into its window (it waits 50 px above it)
  async inside(bar) { return bar.evaluate(e => { const t = parseFloat(getComputedStyle(e).top); return e.offsetHeight > 0 && t > -20; }).catch(() => false); }
  async title() { return norm(await this.page.locator('.recordTitle').first().innerText().catch(() => '')); }

  /* ───────────── the form ───────────── */
  // the topmost open form: a dialog when there is one, else the record page
  async scope() {
    const dlg = this.page.locator('.workSheetNewRecord:visible, .childTableRowDetailDialog:visible, .fillRecordControls:visible, .hap-modal:visible:has(.customFormItem), .mdModal:visible:has(.customFormItem), .hap-drawer:visible:has(.customFormItem)');
    const n = await dlg.count();
    return n ? dlg.nth(n - 1) : this.page.locator('body');
  }
  async item(field, opts = {}) {
    const m = opts.ws ? wsMeta(opts.ws) : this.cur; const c = fieldOf(m, field);
    const sc = opts.scope || await this.scope();
    let loc = sc.locator(`[id="formItem-${m.id}-${c.controlId}"]`).first();
    if (!(await loc.count())) loc = sc.locator(`[id$="-${c.controlId}"].customFormItem`).first();
    if (!(await loc.count())) {                                                  // it may sit on another tab of the form
      const tab = this.tabOf(m, c); if (tab) { await this.tab(tab, sc).catch(() => {}); }
      loc = sc.locator(`[id$="-${c.controlId}"].customFormItem`).first();
    }
    return { loc, c, m, sc };
  }
  tabOf(m, c) { const id = c.sectionId; const s = id && m.controls.find(x => x.controlId === id); return s ? s.controlName : null; }
  async tab(name, sc) {
    sc = sc || await this.scope();
    const t = sc.locator('.sectionTabItem, .tabName, [class*=tabItem]').filter({ hasText: new RegExp('^\\s*' + esc(name) + '\\s*(\\(\\d+\\)|（\\d+）)?\\s*$') }).first();
    if (!(await t.count())) throw new Error(`No tab "${name}" here`);
    await t.scrollIntoViewIfNeeded().catch(() => {}); await t.click(); await this.idle(400, 4000); return name;
  }
  async visible(field, opts) { const { loc } = await this.item(field, opts); return (await loc.count()) > 0 && await loc.isVisible(); }
  // what the screen shows for a field (text), as a person reads it
  async value(field, opts) {
    const { loc, c } = await this.item(field, opts);
    if (!(await loc.count())) return undefined;                                  // not on the form (hidden)
    return loc.evaluate((el, type) => {
      const t = s => (s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
      const box = el.querySelector('.customFormItemControl') || el;
      if (type === 36) { const s = box.querySelector('[role=switch],[role=checkbox],input[type=checkbox],.ming.Checkbox,.Checkbox'); if (s) return (s.getAttribute('aria-checked') === 'true' || s.checked || /checked/.test(s.className)) ? 'on' : 'off'; }
      if (type === 28) return String(box.querySelectorAll('.icon-star.active,.StarScore-item.active,.StarScore-item [class*=active]').length);
      if (type === 29 && !box.querySelector('.recordCoverCard')) { const l = [...box.querySelectorAll('.hap-select-copyable-single-label,.hap-select-selection-item,.hap-select-content-item [title],.hap-select-content-item')].map(e => t(e.getAttribute('title') || e.innerText)).filter(Boolean); if (l.length) return [...new Set(l)].join(' ; '); }
      const inp = [...box.querySelectorAll('input:not([type=hidden]):not([role=combobox]),textarea')].filter(i => i.value);
      const ro = box.querySelector('.customFormReadonly');
      if (inp.length && !box.querySelector('.mdsubList') && !box.querySelector('.recordCoverCard')) return inp.map(i => t(i.value)).join(' ');
      if (ro) return t(ro.innerText);
      const cards = [...box.querySelectorAll('.recordCoverCard')];
      if (cards.length) return cards.map(k => t((k.querySelector('.titleText, .recordCoverTitle, [class*=itle]') || k).innerText)).join(' ; ');
      const ph = box.querySelector('.hap-select-placeholder'); const txt = t(box.innerText);
      return ph && t(ph.innerText) === txt ? '' : txt;
    }, c.type);
  }
  async values(fields, opts) { const o = {}; for (const f of fields) o[f] = await this.value(f, opts); return o; }
  // every field a person sees on the open form: name → text
  async readForm() {
    const sc = await this.scope(); const m = this.cur; const out = {};
    const ids = await sc.locator('.customFormItem').evaluateAll(es => es.filter(e => e.offsetWidth > 0).map(e => e.id));
    for (const id of ids) { const cid = id.split('-').pop(); const c = m.controls.find(x => x.controlId === cid); if (!c || [22, 52, 10010].includes(c.type)) continue; let n = c.controlName; while (n in out) n += '′'; out[n] = String(await this.value(cid)).slice(0, 160); }
    return out;
  }
  // may a person type in it? also says whether it is required now
  async state(field, opts) {
    const { loc, c } = await this.item(field, opts);
    if (!(await loc.count()) || !(await loc.isVisible())) return { shown: false };
    return loc.evaluate((el) => {
      const box = el.querySelector('.customFormItemControl') || el;
      const dis = !!box.querySelector('.customFormReadonly,.controlDisabled,.hap-select-disabled,.hap-picker-disabled,[disabled],.disabled,.customFormNull') && !box.querySelector('textarea:not([disabled]):not([readonly])');
      return { shown: true, required: !!el.querySelector('.requiredBtn'), readonly: dis, text: (box.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 200), error: (el.querySelector('.customFormErrorMessage,[class*=rrorMessage]') || {}).innerText || '' };
    }, c.type);
  }

  /* ───────────── typing ───────────── */
  async set(field, val, opts = {}) {
    const { loc, c } = await this.item(field, opts);
    if (!(await loc.count())) throw new Error(`"${c.controlName}" is not on this form now (hidden or on a closed tab)`);
    await loc.scrollIntoViewIfNeeded().catch(() => {});
    const box = loc.locator('.customFormItemControl').first();
    await this.closePop();
    await this.setIn(box, c, val);
    return this.value(field, opts).catch(() => undefined);
  }
  async setIn(box, c, val) {
    const p = this.page;
    switch (c.type) {
      case 2: case 1: case 32: case 5: case 7: {
        const ta = box.locator('textarea, input:not([type=hidden])').first();
        await ta.waitFor({ state: 'attached', timeout: 4000 });
        try { await ta.focus(); await ta.fill(String(val), { timeout: 2500 }); } catch (e) { await box.locator('.customFormControlBox, textarea, input').first().click({ force: true }); await ta.fill(String(val), { force: true }); }
        await ta.blur().catch(() => {}); await sleep(200); return;
      }
      case 3: case 4: { const i = box.locator('input[type=tel], input').first(); await i.click(); await i.fill(String(val)); await i.blur(); await sleep(150); return; }
      case 6: case 8: {
        const show = box.locator('.customFormControlBox, .hap-input-number, input').first(); await show.click();
        const i = box.locator('input').first(); await i.waitFor({ state: 'visible', timeout: 4000 });
        await i.fill(String(val)); await i.blur(); await sleep(200); return;
      }
      case 36: { const want = val === true || val === 1 || val === 'on' || val === '1'; const s = box.locator('[role=switch],[role=checkbox],input[type=checkbox],.ming.Checkbox,.Checkbox').first(); const on = await s.evaluate(e => e.getAttribute('aria-checked') === 'true' || e.checked === true || /checked/.test(e.className)); if (on !== want) { await s.click(); await sleep(250); } return; }
      case 9: case 10: case 11: return this.pickOption(box, c, val);
      case 15: case 16: return this.setDate(box, c, val);
      case 46: { const i = box.locator('input').first(); await i.click(); await i.fill(String(val)); await p.keyboard.press('Enter'); await sleep(250); return; }
      case 26: return this.pickMember(box, c, val);
      case 28: { const s = box.locator('.StarScore-item').nth(+val - 1); await s.click(); await sleep(200); return; }
      case 29: return this.pickRelation(box, c, val);
      case 41: { const ed = box.locator('[contenteditable=true]').first(); if (!(await ed.count())) await box.click(); await box.locator('[contenteditable=true]').first().click(); await p.keyboard.press('Control+A'); await p.keyboard.type(String(val)); await sleep(150); return; }
      case 14: { const inp = box.locator('input[type=file]').first(); if (await inp.count()) await inp.setInputFiles(val); else { const [fc] = await Promise.all([p.waitForEvent('filechooser'), box.locator('.triggerTraget, .UploadFilesTrigger, [class*=pload]').first().click()]); await fc.setFiles(val); } await this.idle(1200, 15000); return; }
      default: throw new Error(`No typing helper for field type ${c.type} ("${c.controlName}"); use the page directly`);
    }
  }
  // close an open drop-down without Escape: Escape would close the whole form window
  async closePop() {
    if (!(await this.page.locator('.hap-select-dropdown:visible, .hap-picker-dropdown:visible').count())) return;
const w = this.page.locator('.hap-modal:visible, .hap-drawer-content:visible, .mdModal:visible').last();   // a neutral corner of the open window
    if (await w.count()) await w.click({ position: { x: 14, y: 6 }, force: true }).catch(() => {});
    else { const h = this.page.locator('.recordTitle:visible').last(); if (await h.count()) await h.click({ position: { x: 3, y: 3 }, force: true }).catch(() => {}); else await this.page.mouse.click(700, 12); }
    await sleep(250);
  }
  menuPop() { return this.page.locator('.hap-select-dropdown:visible:not(.hap-select-dropdown-hidden)').last(); }
  async pickOption(box, c, val) {
    const p = this.page, want = Array.isArray(val) ? val : [val];
    const sel = box.locator('.hap-select').first();
    if (await sel.count()) {
      if (val === '' || val === null) { await sel.hover(); await sel.locator('.hap-select-clear').click(); await sleep(250); return; }
      await sel.click(); await sleep(250);
      for (const w of want) {
        const pop = this.menuPop(); const rx = new RegExp('^\\s*' + esc(w) + '\\s*$');
        if (!(await pop.locator('.hap-select-item-option').filter({ hasText: rx }).count())) { await p.keyboard.type(w); await sleep(350); }
        const o2 = pop.locator('.hap-select-item-option').filter({ hasText: rx }).first();
        if (!(await o2.count())) { const all = await pop.locator('.hap-select-item-option').allInnerTexts(); await this.closePop(); throw new Error(`"${c.controlName}" does not offer "${w}". It offers: ${all.map(norm).join(' | ')}`); }
        await o2.click(); await sleep(250);
      }
      await this.closePop();
      return;
    }
    for (const w of want) {                                                    // radio buttons, tags or a step bar
      const o = box.locator('label, .ming.Radio, .hap-radio-wrapper, .Radio, .hap-checkbox-wrapper, .Checkbox, .pointItem, .optionItem, [class*=ption]').filter({ hasText: new RegExp('^\\s*' + esc(w) + '\\s*$') }).first();
      if (!(await o.count())) throw new Error(`"${c.controlName}" shows no choice "${w}": ${norm(await box.innerText())}`);
      await o.click(); await sleep(250);
    }
  }
  async setDate(box, c, val) {                                                  // 'YYYY-MM-DD' or 'YYYY-MM-DD HH:mm'; the app shows DD/MM/YYYY hh:mm:ss AM/PM since 25 Dec 2026
    const p = this.page; if (!(await box.locator('input').count())) { await box.click(); await sleep(200); }
    const inp = box.locator('input').first(); await inp.click(); await sleep(250);
    if (val === '' || val === null) { await this.closePop(); await box.hover(); await box.locator('.hap-picker-clear').click(); await sleep(200); return; }
    const m = /^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d)(?::(\d\d))?)?$/.exec(String(val)); let t = String(val);
    if (m) { t = `${m[3]}/${m[2]}/${m[1]}`; if (c.type === 16) { const h = Number(m[4] || 0); t += ` ${String(h % 12 || 12).padStart(2, '0')}:${m[5] || '00'}:${m[6] || '00'} ${h < 12 ? 'AM' : 'PM'}`; } }
    await inp.fill(t); await sleep(300);
    const pop = p.locator('.hap-picker-dropdown:visible').last(), ok = pop.locator('.hap-picker-ok button');
    if (await ok.count() && await ok.isEnabled().catch(() => false)) await ok.click(); else await p.keyboard.press('Enter');
    await sleep(300); await this.closePop();
    const got = await box.locator('input').first().inputValue().catch(() => ''); if (got && got !== t) throw new Error(`The date ${t} was typed, but the box says ${got}`);
  }
  async pickMember(box, c, val) {
    for (const w of (Array.isArray(val) ? val : [val])) {
      if (norm(await box.innerText()).toLowerCase().includes(norm(w).toLowerCase())) continue;          // already there (the picker leaves out who is chosen)
      await box.locator('.controlAddButton, .addBtn, .icon-plus').first().click(); await sleep(700);
      const b = this.page.locator('.selectUserBox:visible').last(); await b.locator('input').first().fill(String(w)); await this.idle(700, 6000);
      let hit = b.getByText(w, { exact: false }).last(); if (/^(Boon Hong Chai|Myself|Travis|HK1)/i.test(norm(w)) && !(await hit.count())) hit = b.getByText(/^\s*Myself\s*$/).last();     // the picker calls the user "Myself"
      if (!(await hit.count())) { const seen = norm(await b.innerText()); await this.page.mouse.click(700, 12); throw new Error(`"${c.controlName}": nobody found for "${w}": ${seen.slice(0, 200)}`); }
      await hit.click(); await sleep(500);
      if (await b.isVisible().catch(() => false)) { const ok = b.getByText(/^(OK|Confirm|确定|確定)$/).last(); if (await ok.count()) await ok.click(); else await this.page.mouse.click(700, 12); await sleep(300); }
    }
  }
  async pickRelation(box, c, val) {
    const p = this.page, want = Array.isArray(val) ? val : [val];
    const sel = box.locator('.hap-select').first();
    if (await sel.count()) {
      if (val === '' || val === null) { await sel.hover(); await sel.locator('.hap-select-clear').click(); await sleep(400); return; }
      for (const w of want) {
        await sel.click(); await sleep(200);
        const inp = sel.locator('input').first(), pop = this.menuPop(), opts = pop.locator('.RelateRecordListItem, .hap-select-item-option'), t0 = Date.now(); let k = -1, texts = [];
        for (let turn = 0; ; turn++) {
          if (turn) { await inp.fill(''); await sleep(700); }
          await inp.fill(String(w)); await this.idle(600, 6000); await sleep(200);
          texts = (await opts.evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim())));
          k = texts.findIndex(t => t === norm(w)); if (k < 0) k = texts.findIndex(t => t.startsWith(norm(w) + ' ')); if (k < 0 && texts.length === 1 && texts[0].includes(norm(w))) k = 0;
          if (k >= 0 || Date.now() - t0 > (this.pickWait ?? 25000)) break;
        }
        if (k >= 0 && Date.now() - t0 > 4500) (this.slow = this.slow || []).push({ what: 'picker', field: c.controlName, want: String(w), secs: Math.round((Date.now() - t0) / 1000) });
        if (k < 0) { const seen = texts.slice(0, 12).join(' | ') || norm(await pop.innerText().catch(() => '')) || 'nothing'; await this.closePop(); throw new Error(`"${c.controlName}" does not offer "${w}". It offers: ${seen}`); }
        await opts.nth(k).click(); await sleep(350);
      }
      await this.closePop();
      await this.idle(500, 4000); return;
    }
    // card or list display: the button opens a picker window with a table of records
    if (val === '' || val === null) { const x = box.locator('.recordCoverCard .icon-close, .recordCoverCard .deleteRecord, .recordCoverCard [class*=lose]').first(); await box.locator('.recordCoverCard').first().hover(); await x.click(); await sleep(400); return; }
    const btn = box.locator('.relateRecordBtn button, .relateRecordMainBtn, button, .relateRecordBtn').first(); await btn.click(); await sleep(900);
    const direct = p.locator('.hap-dropdown:visible li[role=menuitem], .ming.Menu:visible .MenuItem').filter({ hasText: /Select|Existing|Relate|Link|选择|關聯|关联/ }).first(); if (await direct.count()) { await direct.click(); await sleep(700); }
    const dlg = p.locator('.selectRecordsDialog:visible').last(); await dlg.waitFor({ state: 'visible', timeout: 7000 });
    for (const w of want) {
      if (!(await dlg.isVisible().catch(() => false))) { await btn.click(); await dlg.waitFor({ state: 'visible', timeout: 7000 }); }
      await dlg.locator('.recordListKeyword input, input[type=text]').first().fill(String(w)); await p.keyboard.press('Enter'); await this.idle(800, 7000);
      const cells = dlg.locator('[class*="control-val-"]').filter({ hasText: new RegExp('^\\s*' + esc(w) + '\\s*$') }); const any = dlg.locator('[class*="control-val-"]').filter({ hasText: w });
      const hit = (await cells.count()) ? cells.first() : any.first();
      if (!(await hit.count())) { const seen = norm(await dlg.innerText()).slice(0, 300); await dlg.locator('.hap-modal-close').click().catch(() => {}); throw new Error(`The picker of "${c.controlName}" does not list "${w}". It shows: ${seen}`); }
      await hit.click(); await sleep(700);
    }
    if (await dlg.isVisible().catch(() => false)) { const okb = dlg.locator('button').filter({ hasText: /^\s*(OK|Confirm|确定|確定)/ }).last(); if (await okb.count()) await okb.click(); await sleep(400); }
    await this.idle(500, 5000);
  }
  /* ───────────── tables on a form ───────────── */
  // add a line to a table (a sub-table, or a table of related records) and fill its own window.
  // In a sub-table the line is only typed: call ems.save() / ems.submit() afterwards. A related record is saved at once.
  async addRow(table, values = {}) {
    const { loc, c } = await this.item(table); if (!(await loc.count())) throw new Error(`The table "${table}" is not on this form now`);
    await loc.scrollIntoViewIfNeeded().catch(() => {}); const child = wsMeta(c.dataSource);
    if (c.type === 34) {
      const add = loc.locator('.addRowByLine').first(); if (!(await add.count()) || !(await add.isVisible())) throw new Error(`"${c.controlName}" has no "Add a row" now (read-only)`);
      await add.click(); await sleep(500); await this.openRow(table, 'last');
      const back = await this.fill(values, { ws: child.id }); const all = await this.values(Object.keys(values), { ws: child.id }); await this.closeRow(); return { ...back, ...all };
    }
    const add = loc.locator('button, .Button, span').filter({ hasText: /^\s*(New|Add|新建|添加|Create)?\s*.*$/ }).filter({ has: this.page.locator('.icon-plus, .icon-add') }).first();
    if (!(await add.count()) || !(await add.isVisible())) throw new Error(`"${c.controlName}" offers no new row now`);
    await add.click(); await sleep(600);
    const nw = this.page.locator('.hap-dropdown:visible li[role=menuitem], .ming.Menu:visible .MenuItem').filter({ hasText: /New|Create|新建/ }).first(); if (await nw.count()) { await nw.click(); await sleep(400); }
    await this.page.waitForSelector('.workSheetNewRecord', { timeout: 8000 }); await this.idle(600, 6000);
    const keep = this.cur; this.cur = child; try { const back = await this.fill(values); const r = await this.submit(); return { ...r, shown: back }; } finally { this.cur = keep; }
  }
  async rowHeads(table) { const { loc } = await this.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); return loc.locator('.control-rowHead[class*="row-id-"]:not(.row-head):not(.row-id-undefined)'); }
  async openRow(table, n = 1) {                                                // n = 1, 2, … or 'last'
    const hs = (await this.rowHeads(table)).filter({ has: this.page.locator('.open') }); const k = await hs.count(); if (!k) throw new Error(`"${table}" shows no line to open`);
    const h = n === 'last' ? hs.nth(k - 1) : hs.nth(n - 1); await h.hover(); await h.locator('.open').click({ force: true });
    await this.page.waitForSelector('.childTableRowDetailDialog, .recordInfoModal, .hap-modal .recordInfoCon', { timeout: 8000 }); await this.idle(500, 5000);
  }
  async closeRow() { const d = this.page.locator('.childTableRowDetailDialog:visible, .recordInfoModal:visible').last(); await d.locator('.hap-modal-close, .icon-close').first().click(); await sleep(450); await this.idle(300, 2500); }
  // change a line already in a sub-table (then ems.save())
  async editRow(table, n, values) { const { c } = await this.item(table); await this.openRow(table, n); const r = await this.fill(values, { ws: c.dataSource }); await this.closeRow(); return r; }
  async deleteRow(table, n) { await this.openRow(table, n); const d = this.page.locator('.childTableRowDetailDialog:visible').last(); await d.locator('.icon-trash, .icon-delete, .icon-delete1, .icon-hr_delete, .icon-task-new-delete, .icon-delete2').first().click(); await sleep(600); const ok = this.page.locator('.hap-modal:visible button, .hap-popover:visible button').filter({ hasText: /^(Delete|OK|Confirm|删除|刪除|确定|確定)$/ }).last(); if (await ok.count()) await ok.click(); await sleep(500); }
  // the lines a person sees: [{ColumnName: text}], as drawn (columns off to the right are read after scrolling: use api.related for all)
  async rows(table) {
    const { loc } = await this.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); await sleep(300);
    return loc.evaluate(el => {
      const t = e => (e.innerText || '').replace(/\s+/g, ' ').trim(); const cols = {}; el.querySelectorAll('.columnHead').forEach(h => { const id = (h.className.match(/control-head-([0-9a-z]+)/) || [])[1]; if (id) cols[id] = (h.querySelector('.text') || h).getAttribute('title') || t(h); });
      const out = {}; el.querySelectorAll('[class*="control-val-"]').forEach(cell => { const id = (cell.className.match(/control-val-([0-9a-z]+)/) || [])[1]; const r = (cell.className.match(/\brow-(\d+)\b/) || [])[1]; const empty = /row-id-(undefined|empty)/.test(cell.className); if (!id || !cols[id] || r === undefined || empty) return; (out[r] = out[r] || {})[cols[id]] = t(cell); });
      return Object.values(out).filter(o => Object.values(o).some(Boolean));
    });
  }
  /* ───────────── lists ───────────── */
  // the rows a list (table view) shows now; type a word to search first
  async listRows(word) {
    if (word !== undefined) {
      const box = this.page.locator('.workSheetHeader input:visible, .sheetHeader input:visible, .worksheetHeader input:visible').first();
      if (!(await box.count())) { await this.page.locator('.icon-search:visible').nth(1).click().catch(() => {}); await sleep(400); }
      const i = this.page.locator('.workSheetHeader input:visible, .sheetHeader input:visible, .worksheetHeader input:visible, .searchInputComp input:visible, [class*=earchInput] input:visible').first(); await i.fill(word); await this.page.keyboard.press('Enter'); await this.idle(900, 8000);
    }
    return this.page.evaluate(() => { const el = document.querySelector('.sheetViewTable'); if (!el) return { notATable: (document.querySelector('#worksheetRightContentBox, .viewContainer, .worksheetSheet') || document.body).innerText.replace(/\s+/g, ' ').slice(0, 1500) };
      const t = e => (e.innerText || '').replace(/\s+/g, ' ').trim(); const cols = {}; el.querySelectorAll('.columnHead').forEach(h => { const id = (h.className.match(/control-head-([0-9a-z]+)/) || [])[1]; if (id) cols[id] = (h.querySelector('.text') || h).getAttribute('title') || t(h); });
      const out = {}; el.querySelectorAll('[class*="control-val-"]').forEach(cell => { const id = (cell.className.match(/control-val-([0-9a-z]+)/) || [])[1]; const r = (cell.className.match(/\brow-(\d+)\b/) || [])[1]; if (!id || !cols[id] || r === undefined) return; (out[r] = out[r] || {})[cols[id]] = t(cell); }); return Object.values(out).filter(o => Object.values(o).some(Boolean)); });
  }
  async viewTabs() { return this.page.locator('.workSheetViewItem, .viewListItem, [class*=viewItem]').allInnerTexts().then(a => [...new Set(a.map(norm).filter(Boolean))]).catch(() => []); }

  /* ───────────── new record, save, buttons ───────────── */
  // press the worksheet's own "+ …" button and wait for the empty form
  async startNew(ws, view) {
    if (ws) await this.list(ws, view);
    const b = this.page.locator('.addRecord, .addRecordBtn, .addNewRecord, [class*=addRecord]').first(), head = this.page.locator('.workSheetHeader, .worksheetHeader, .sheetHeader').first();
    for (let t0 = Date.now(), stood = 0; Date.now() - t0 < 45000; await sleep(150)) { if (await b.isVisible().catch(() => false)) break; if (await head.isVisible().catch(() => false)) { stood = stood || Date.now(); if (Date.now() - stood > 12000) break; } }
    if (await b.count() && await b.isVisible()) await b.click();
    else {
      const lab = norm((this.cur.entityLabel || ''));
      const alt = this.page.locator('.workSheetHeader, .worksheetHeader, .sheetHeader').first().locator('span,div,button').filter({ has: this.page.locator('.icon-plus') }).last();
      if (!(await alt.count())) throw new Error(`"${this.cur.name}" shows no New button in this view${lab}`);
      await alt.click();
    }
    await this.page.waitForSelector('.workSheetNewRecord', { timeout: 12000 }); await this.idle(600, 7000);
    // an unsent form of an earlier visit is offered again: start empty
const rest = this.page.locator('.workSheetNewRecord .editingBar').filter({ hasText: /Clear|清空/ }).last();
    if (await rest.count() && await this.inside(rest)) { await rest.getByText(/^(Clear|清空)$/).click(); await sleep(500); }
    return true;
  }
  async msgs() {                                                               // short messages now on the screen
    return this.page.evaluate(() => [...document.querySelectorAll('.hap-message-notice, .hap-notification-notice, .ant-message-notice, .noty_message, .mdAlertDialog, .alertDialog')].filter(e => e.offsetWidth > 0).map(e => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean));
  }
  async formErrors() {
    return (await this.scope()).evaluate(r => [...r.querySelectorAll('.customFormErrorMessage, [class*=rrorMessage], .customFormItemError')].filter(e => e.offsetWidth > 0).map(e => { const it = e.closest('.customFormItem'); const l = it && it.querySelector('.controlLabelName'); return ((l ? l.innerText + ': ' : '') + e.innerText).replace(/\s+/g, ' ').trim(); }));
  }
  // the window "Please correct form errors": returns its text and closes it
  async errorWindow() {
    const d = this.page.locator('.hap-modal:visible, .mdModal:visible').filter({ hasText: /Please correct form errors|修改表单错误|修正表单|表單錯誤/ }).last(); if (!(await d.count())) return '';
    const t = norm(await d.innerText()).replace(/^Please correct form errors\s*/, '').replace(/\s*Edit Now\s*$/, ''); const b = d.locator('button').filter({ hasText: /Edit Now|修改/ }).last();
    await (await b.count() ? b : d.locator('.hap-modal-close').last()).click({ timeout: 3000 }).catch(() => {}); await sleep(350); return t || 'form errors';
  }
  async watch(ms) {                                                            // collect messages for a while (they vanish after 2-3 s)
    const seen = new Set(); const t0 = Date.now(); while (Date.now() - t0 < ms) { for (const m of await this.msgs().catch(() => [])) seen.add(m); await sleep(200); } return [...seen];
  }
  // press Submit on the new form.  → { ok, rowId, messages, errors }
  async submit() {
    const n0 = this.net.length ? this.net[this.net.length - 1] : null;
    const dlg = this.page.locator('.workSheetNewRecord:visible').last();
    await dlg.locator('button, .Button').filter({ hasText: /^\s*(Submit|Save|提交|Confirm|OK|确定|確定)\s*$/ }).last().click();
    const seen = new Set(); let rec = null; const t0 = Date.now();
    while (Date.now() - t0 < 12000) {
      for (const m of await this.msgs().catch(() => [])) seen.add(m);
      const idx = n0 ? this.net.indexOf(n0) + 1 : 0; rec = this.net.slice(idx).find(x => x.call === 'AddWorksheetRow');
      if (rec) break; if (Date.now() - t0 > 700 && await this.page.getByText('Please correct form errors').first().isVisible().catch(() => false)) break; if (Date.now() - t0 > 2500 && (await this.formErrors()).length) break; await sleep(150);
    }
    const win = rec ? '' : await this.errorWindow(); const errors = await this.formErrors().catch(() => []); if (win) errors.push(win); const d = rec && rec.json && rec.json.data;
    for (const m of await this.watch(900)) seen.add(m);
    const rowId = d && d.data && d.data.rowid; if (rowId) { this.rowId = rowId; await this.idle(500, 4000); }
    return { ok: !!rowId, rowId, messages: [...seen], errors, code: d && d.resultCode, bad: d && d.badData };
  }
  // open the new form, fill it, submit.  → same as submit()
  async create(ws, values, view) { await this.startNew(ws, view); const back = await this.fill(values); const r = await this.submit(); return { ...r, shown: back }; }
  async cancelNew() { await this.page.locator('.workSheetNewRecord .hap-modal-close').last().click().catch(() => {}); await sleep(500); const q = this.page.locator('.hap-modal:visible button, .Button:visible').filter({ hasText: /^(Don't save|Discard|Not save|不保存|放弃|放棄|Leave)$/i }).last(); if (await q.count()) { await q.click(); await sleep(400); } }
  // save changes typed on a record page.  → { ok, messages, errors }
  async save() {
    const n0 = this.net.length ? this.net[this.net.length - 1] : null; const seen = new Set();
    const bar = this.page.locator('.editingBar').filter({ hasText: /Modifying|正在修改|修改表单|修改表單/ }).last();
    if (!(await this.onScreen(bar))) return { ok: false, messages: ['Nothing to save: the edit bar is not open'], errors: await this.formErrors() };
    await bar.getByText(/^(Save|保存|儲存)$/).click(); let rec = null; const t0 = Date.now();
    while (Date.now() - t0 < 12000) { for (const m of await this.msgs().catch(() => [])) seen.add(m); const idx = n0 ? this.net.indexOf(n0) + 1 : 0; rec = this.net.slice(idx).find(x => x.call === 'UpdateWorksheetRow'); if (rec) break; if (Date.now() - t0 > 700 && await this.page.getByText('Please correct form errors').first().isVisible().catch(() => false)) break; if (Date.now() - t0 > 2500 && (await this.formErrors()).length) break; await sleep(150); }
    const win = rec ? '' : await this.errorWindow(); for (const m of await this.watch(900)) seen.add(m); await this.idle(500, 4000);
    const d = rec && rec.json && rec.json.data; return { ok: !!(d && (d.resultCode === 1 || d.data)), code: d && d.resultCode, messages: [...seen], errors: [...await this.formErrors().catch(() => []), ...(win ? [win] : [])] };
  }
  async edit(ws, rowId, values, view) { if (ws) await this.open(ws, rowId, view); const back = await this.fill(values); const r = await this.save(); return { ...r, shown: back }; }
  async discard() { await this.errorWindow(); const bar = this.page.locator('.editingBar').filter({ hasText: /Modifying|正在修改|修改/ }).last(); if (await this.onScreen(bar)) { await bar.getByText(/^(Cancel|取消)$/).click(); await sleep(400); return true; } return false; }
  // custom buttons a person sees on the open record, those under "…" too
  async buttons() {
    const top = await this.page.locator('.recordHeader .recordCustomButton').evaluateAll(es => es.filter(e => e.offsetWidth > 0).map(e => ({ name: e.getAttribute('title') || e.innerText.trim(), enabled: !e.disabled && !/disabled/.test(e.className) })));
    const rest = []; const trg = this.page.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn');
    for (let i = 0; i < await trg.count(); i++) {
      const g = trg.nth(i); if (!(await g.isVisible())) continue; const under = norm(await g.innerText().catch(() => '')) || 'More';
      await g.click(); await sleep(450);
      rest.push(...(await this.page.locator('.hap-dropdown:visible li[role=menuitem]').evaluateAll(es => es.map(e => ({ name: e.getAttribute('title') || e.innerText.trim(), enabled: e.getAttribute('aria-disabled') !== 'true' })))).map(x => ({ ...x, under })));
      await this.page.mouse.click(700, 12); await sleep(250);
    }
    const groups = new Set(rest.map(r => r.under));
    return [...top.filter(t => !groups.has(t.name)), ...rest.filter(r => r.name)];
  }
  // press a custom button; fill = values for its window; confirm=false stops at the window.
  async press(name, { fill, confirm = true, wait = 1500 } = {}) {
    const rx = new RegExp('^\\s*' + esc(name) + '\\s*$'); const seen = new Set(); const mark = this.net.length ? this.net[this.net.length - 1] : null;
    let b = this.page.locator('.recordHeader .recordCustomButton').filter({ hasText: rx }).first();
    if (!(await b.count()) || !(await b.isVisible())) {
      let hit = null; const trg = this.page.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn');
      for (let i = 0; i < await trg.count() && !hit; i++) {
        const g = trg.nth(i); if (!(await g.isVisible())) continue; await g.click(); await sleep(450);
        const li = this.page.locator('.hap-dropdown:visible li[role=menuitem]').filter({ hasText: rx }).first();
        if (await li.count()) hit = li; else { await this.page.mouse.click(700, 12); await sleep(250); }
      }
      if (!hit) throw new Error(`No button "${name}" on this record. Buttons: ` + (await this.buttons()).map(x => x.name).join(', '));
      if (await hit.getAttribute('aria-disabled') === 'true') throw new Error(`Button "${name}" is greyed out`);
      b = hit;
    }
    if (await b.isDisabled().catch(() => false)) throw new Error(`Button "${name}" is greyed out`);
    await b.click();
    const out = { pressed: name };
    // a window (confirm or form) may need a few seconds to come; a button without one calls the server at once
    for (const t0 = Date.now(); Date.now() - t0 < 6000;) {
      if (await this.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').count()) { await sleep(500); break; }
      const i = mark ? this.net.indexOf(mark) + 1 : 0; if (this.net.slice(i).some(x => /startProcess|UpdateWorksheetRow|AddWorksheetRow/.test(x.call))) break;
      for (const m of await this.msgs().catch(() => [])) seen.add(m); await sleep(150);
    }
    for (let round = 0; round < 3; round++) {
      const w = this.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last();
      if (!(await w.count())) break;
      out.window = norm(await w.innerText()).slice(0, 900);
      if (fill && (await w.locator('.customFormItem').count())) { out.shown = await this.fill(fill); fill = null; }
      if (!confirm) { out.stopped = 'window left open'; return out; }
      const ok = w.locator('button, .Button').filter({ hasNotText: /^\s*(Cancel|取消|Close|关闭|關閉|Save as Draft|Save & New|Discard|No)\s*$/ }).filter({ hasText: /\S/ }).last();
      out.okText = norm(await ok.innerText().catch(() => '')); await ok.click();
      for (const m of await this.watch(1300)) seen.add(m);
      const still = await w.isVisible().catch(() => false); const errs = await this.formErrors().catch(() => []);
      if (still && errs.length) { out.errors = errs; out.messages = [...seen]; return out; }
      if (!still) { if (round === 0 && await this.page.locator('.hap-modal:visible').count()) continue; break; }
      if (round > 0) break;
    }
    for (const m of await this.watch(wait)) seen.add(m); await this.idle(600, 5000);
    const idx = mark ? this.net.indexOf(mark) + 1 : 0; out.calls = this.net.slice(idx).map(x => `${x.at} ${x.call} ${x.status}` + (x.json && x.json.data && x.json.data.resultCode && x.json.data.resultCode !== 1 ? ' code ' + x.json.data.resultCode : ''));
    out.messages = [...seen]; return out;
  }
  async shot(name) { const f = path.join(this.dir, name.replace(/[^\w.-]+/g, '-') + '.jpg'); await this.page.screenshot({ path: f, type: 'jpeg', quality: 60 }); return f; }
  // write one checked step of a flow to the result file, with a screenshot
  async step(flow, no, action, expected, seen, result, note) {
    if (!['pass', 'fail', 'blocked', 'skip'].includes(result)) throw new Error('result is pass, fail, blocked or skip');
    const shot = await this.shot(`${flow}-${no}`).catch(() => ''); const at = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
    fs.appendFileSync(this.resFile, JSON.stringify({ at, flow, no: String(no), action, expected, seen, result, note: note || '', shot: path.basename(shot) }) + '\n'); return `${flow}.${no} ${result}`;
  }
  async fill(values, opts) { const back = {}; for (const [k, v] of Object.entries(values)) back[k] = await this.set(k, v, opts); return back; }
}

module.exports = { Ems, wsMeta, fieldOf, menu, APP, BASE, sleep, norm, esc, ROOT, SNAP };
