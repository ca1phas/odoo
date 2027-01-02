// What a person does on a HAP screen. Fields are found by test id (their stable id), buttons by role, choices by title.
// Places marked "no name" are parts of HAP that carry no role, label, title or id; only there a class of HAP is used, and only in this file.
import { expect, Locator, Page, Request, Response } from '@playwright/test';
import { APP, Button, esc, field, Field, Screen, screen, tidy } from './data';
import { api, fits, Stored } from './admin';

export type Value = string | number | boolean | string[];
type Want = string | number | RegExp | ((v: string) => boolean);
const WRITE = /\/(AddWorksheetRow|UpdateWorksheetRow|UpdateWorksheetRows|DeleteWorksheetRows|startProcess|AddWSRowsBatch)(\?|$)/;
/** Would leave the app: an e-mail, a share link, a payment, the tax office. Tests may look at such a button, never press it on to the end. */
const LEAVES = /\b(send|e-?mail|share|stripe|pay online|myinvois|lhdn|e-?invoice|whatsapp|sms|print & send|book courier|create shipment|ship now)\b/i;

const REFUSES = /please (correct|fill|enter correct)|must|cannot|can't|required|not allowed|already|invalid/i;
export class Ems {
  cur!: Screen; rowId = '';
  private open_ = new Map<Request, number>(); private quietSince = Date.now(); writes: { call: string; ok: boolean; body: any }[] = [];
  constructor(public page: Page, private prefix: string) {
    const ours = (u: string) => /nocoly\.com\/(wwwapi|api|report|workflow)/.test(u), done = (r: Request) => { if (this.open_.delete(r)) this.quietSince = Date.now(); };
    page.on('request', r => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) this.open_.clear(); else if (ours(r.url())) { this.open_.set(r, Date.now()); this.quietSince = Date.now(); } });      // a new page drops what the old one still asked
    page.on('requestfinished', done); page.on('requestfailed', done);
    page.on('response', async r => { const m = r.url().match(WRITE); if (!m) return; const body = await r.json().catch(() => null); this.writes.push({ call: m[1], ok: Ems.accepted(r, body), body }); });
  }
  private static accepted(r: Response, j: any) { const d = j?.data; return r.ok() && j?.state !== 0 && d !== false && !(d && typeof d === 'object' && d.resultCode !== undefined && d.resultCode !== 1); }
  /** The page has nothing left to ask the server. */
  async settled(timeout = 15_000) { await expect.poll(() => ![...this.open_.values()].some(at => Date.now() - at < 12_000) && Date.now() - this.quietSince > 400, { message: 'the page is still loading', timeout, intervals: [100] }).toBe(true).catch(() => {}); }

  // ── moving around ──────────────────────────────────────────────────────────────────────────────
  async openList(name: string, view?: string) {
    const s = this.cur = screen(name); const v = view ? s.views.find(x => x.name === view) : s.views[0]; if (view && !v) throw new Error(`"${s.name}" has no view "${view}": ${s.views.map(x => x.name).join(', ')}`); if (s.page) return this.openPage(s);
    await this.page.goto(`/worksheet/${s.id}${v ? `/view/${v.id}` : ''}`, { waitUntil: 'domcontentloaded' });
    await expect(this.page.getByText('EMS', { exact: true }).first()).toBeVisible({ timeout: 45_000 }); await this.settled();
  }
  /** Opens a custom page (a dashboard) at the address that the menu links to; its group in the menu may be folded up. */
  private async openPage(s: Screen) {
    const links = this.page.getByRole('link', { includeHidden: true }), to = () => links.evaluateAll((a, id) => a.map(x => x.getAttribute('href') || '').find(h => h.split(/[/?]/).includes(id)) || '', s.id); let href = await to();
    if (!href) { await this.page.goto(`/app/${APP}`, { waitUntil: 'domcontentloaded' }); await expect.poll(async () => href = await to(), { message: `the menu of this role offers "${s.name}"`, timeout: 45_000 }).not.toBe(''); }
    await this.page.goto(href, { waitUntil: 'domcontentloaded' }); await expect(this.page, `"${s.name}" opens`).toHaveURL(new RegExp(s.id)); await expect(this.page.getByText('EMS', { exact: true }).first()).toBeVisible({ timeout: 45_000 }); await this.settled();
  }
  /** Opens a record as a person does: in the list of a view, found with the search, by a click on its line. What HAP offers depends on that view: some buttons show in some views only, and through a view that does
   *  not list the record it is read-only or closed. view: the view named, or else the one used before, or the first table of the worksheet that lists the record and lets this role work on it. */
  async open(name: string, rowId: string, view?: string) {
    const s = screen(name), named = s.views.find(x => x.name === view); if (view && !named) throw new Error(`"${s.name}" has no view "${view}": ${s.views.map(x => x.name).join(', ')}`);
    const at = await this.viewWith(s, rowId, named?.id), title = tidy(at.d?.titleName), tried = [at.viewId];
    for (const id of tried) {                                                  // never by the link of the record: a person does not have it
      const v = s.views.find(x => x.id === id)!, line = this.line(rowId, title, v.type), where = this.page.url().split(/[/?]/);
      const behind = this.cur === s && where.includes(v.id) && !where.includes('row') && await this.closeWindows() && await line.isVisible();      // the list is still there, under the window of the record
      this.cur = s; this.rowId = rowId; this.through.set(rowId, v.id); const shows = (ms: number) => line.waitFor({ timeout: ms }).then(() => true, () => false);
      if (!behind) { await this.openList(s.id, v.name); if (title) await this.search(title); if (!await shows(15_000)) { await this.search(''); if (!await shows(8_000)) { console.log(`${s.name}: "${title}" is not in sight in the view ${v.name}`); if (!named && tried.length === 1) tried.push(...(await Promise.all(s.views.filter(x => x.id !== id && [0, 1, 3].includes(x.type)).map(x => this.ask(s, rowId, x.id)))).filter(x => x.d?.isViewData).map(x => x.viewId)); continue; } console.log(`${s.name}: the search of the view ${v.name} does not know "${title}"; its line was found in the whole list`); } }      // a date or a person as the title
      await line.click(); await expect(this.windows().first().getByTestId(/^formItem-/).first(), `the record "${title}" opens from the view ${v.name}`).toBeVisible({ timeout: 45_000 }); return this.settled();
    }
    throw new Error(`${s.name}: the record "${title}" is not found in the list of any view: ${tried.map(id => s.views.find(x => x.id === id)?.name).join(', ')}`);
  }
  /** The line of a record in a table (a cell with plain text: others open something else, or change), or its card on a board. */
  private line(rowId: string, title: string, type: number) {
    return type ? this.page.getByText(title, { exact: true }).filter({ visible: true }).last() : this.page.locator([2, 33, 32, 53, 15, 16, 6, 8, 31, 37, 30].map(t => `.cell.control-${t}.row-id-${rowId}`).join(', ')).filter({ visible: true }).first();                          // no name
  }
  private windows() { return this.page.getByRole('dialog').filter({ visible: true }); }
  /** Closes the windows over the list. false: something is unsaved or stays open, and the list has to be opened anew. */
  private async closeWindows(): Promise<boolean> {
    for (let n = await this.windows().count(); n > 0; n--) {
      if (await this.page.locator('.editingBar:not([style*="overflow: hidden"])').count()) return false;                                                                   // no name
      const w = this.windows().nth(n - 1), x = w.locator('.closeBtn').filter({ visible: true }); await (await x.count() ? x : w.locator('.icon-close, .hap-modal-close').filter({ visible: true })).first().click({ timeout: 3_000 }).catch(() => {});       // no name
      if (!await expect(this.windows()).toHaveCount(n - 1, { timeout: 3_000 }).then(() => true, () => false)) return false;
    } return true;
  }
  private through = new Map<string, string>();
  /** What the server says about a record seen through a view. */
  private async ask(s: Screen, rowId: string, viewId: string) { return { viewId, d: await api(this.page.request, 'Worksheet/GetRowDetail', { worksheetId: s.id, rowId, getType: 1, appId: APP, viewId, checkView: true, getTemplate: false }) }; }
  private async viewWith(s: Screen, rowId: string, named?: string) {
    if (named) return this.ask(s, rowId, named); const lists = [0, 1, 3].flatMap(t => s.views.filter(x => x.type === t)).map(x => x.id);      // tables first: a board draws only the columns in sight; then boards and cards
    const ids = [...new Set([this.through.get(rowId), ...lists].filter((x): x is string => !!x))];
    const first = await this.ask(s, rowId, ids[0]); if (first.d?.allowEdit) return first; const all = [first, ...await Promise.all(ids.slice(1).map(v => this.ask(s, rowId, v)))];
    return all.find(x => x.d?.allowEdit) || all.find(x => x.d?.resultCode === 1) || first;
  }
  async reload() { await this.open(this.cur.name === screen(this.cur.id).name ? this.cur.id : this.cur.name, this.rowId); }
  /** The screens the menu offers now (names). */
  async menu(): Promise<string[]> {
    const hrefs = await this.page.getByRole('link', { includeHidden: true }).evaluateAll(a => a.map(x => x.getAttribute('href') || '')); const ids = new Set([...hrefs, new URL(this.page.url()).pathname].flatMap(h => h.split('/')));      // the open screen stands in the menu without a link
    return (await import('./data')).screens.filter(s => ids.has(s.id)).map(s => s.name);
  }
  async expectInMenu(...names: string[]) { await expect.poll(async () => { const m = await this.menu(); return names.filter(n => !m.includes(n)); }, { message: 'missing in the menu' }).toEqual([]); }
  async expectNotInMenu(...names: string[]) { await expect.poll(async () => (await this.menu()).length, { message: 'the menu is there' }).toBeGreaterThan(0); await this.settled(); const m = await this.menu(); expect(names.filter(n => m.includes(n)), 'should not stand in the menu').toEqual([]); }
  /** The role may not open this screen: its address leads back to another screen, and the server gives this role no records of it. */
  async expectNoAccess(name: string) {
    const s = screen(name); await this.page.goto(`/worksheet/${s.id}`, { waitUntil: 'domcontentloaded' });
    await expect(this.page, `${name} is closed to this role: its address leads elsewhere`).not.toHaveURL(new RegExp(s.id), { timeout: 45_000 });
    if (!s.page) expect((await new Stored(this.page.request, false).find(s.id, '')).length, `records of ${name} the server gives to this role`).toBe(0);
  }

  // ── lists ──────────────────────────────────────────────────────────────────────────────────────
  /** The + button of the list. A quick filter above the list can have the same name (Status: Purchase Order); that one can be switched on and off, so it has aria-pressed. */
  newButton() { return this.page.getByRole('button', { name: new RegExp(`${esc(this.cur.newLabel || 'Record')}$`) }).and(this.page.locator('button:not([aria-pressed]), [role=button]:not([aria-pressed])')).first(); }
  async expectCanAdd() { await expect(this.newButton(), `${this.cur.name}: the "${this.cur.newLabel}" button`).toBeVisible({ timeout: 30_000 }); }
  async expectCannotAdd() { await this.settled(); await expect(this.newButton(), `${this.cur.name}: no "${this.cur.newLabel}" button`).toBeHidden(); }
  /** Searches the open list with its own magnifier. */
  async search(word: string) {
    const box = this.page.locator('.sheetHeader .searchInputComp, .workSheetHeader .searchInputComp, .worksheetHeader .searchInputComp').first(); await expect(box).toBeVisible({ timeout: 30_000 });       // no name
    const input = box.getByRole('textbox').or(box.locator('input')).first(); if (!(await input.isVisible())) await box.locator('.icon-search').first().click();                                                   // no name
    await input.fill(word); await Promise.all([this.page.waitForResponse(r => /\/GetFilterRows(\?|$)/.test(r.url()), { timeout: 15_000 }).catch(() => null), input.press('Enter')]); await this.settled();
  }
  /** The places where this text stands in the list. An empty list repeats the word itself (No result on "…"): that one does not count. */
  private async listed(word: string) { return this.page.getByText(word).filter({ visible: true }).evaluateAll(es => es.filter(e => !/^\s*No result on/.test(e.textContent || '') && !/^\s*No result on/.test(e.parentElement?.textContent || '')).length); }
  async expectListed(word: string) { await this.search(word); await expect.poll(() => this.listed(word), { message: `"${word}" stands in the list` }).toBeGreaterThan(0); }
  async expectNotListed(word: string) { await this.search(word); await expect.poll(() => this.listed(word), { message: `"${word}" does not stand in the list` }).toBe(0); }

  // ── forms ──────────────────────────────────────────────────────────────────────────────────────
  /** The window on top, or the page. */
  private async top(): Promise<Locator> { const d = this.page.getByRole('dialog').filter({ visible: true }); const n = await d.count(); return n ? d.nth(n - 1) : this.page.locator('body'); }
  /** A field on the open form. of = the screen the field belongs to, when a window shows another screen's form. */
  field(name: string, of?: string): Locator { const s = of ? screen(of) : this.cur; return this.page.getByTestId(new RegExp(`^formItem-.*${field(s, name).id}$`)).filter({ visible: true }).last(); }
  async tab(name: string) {
    const top = await this.top(), re = new RegExp(`^\\s*${esc(name)}\\s*(\\(\\d+\\))?\\s*$`), bar = top.locator('.sectionTabItem').filter({ hasText: re }).filter({ visible: true });                     // no name
    await expect(bar.or(top.getByText(re).filter({ visible: true })).first(), `the tab "${name}" is there`).toBeVisible(); const all = await bar.count() ? bar : top.getByText(re).filter({ visible: true });
    await this.pressable(all, `the tab "${name}" can be pressed`, true); await this.settled(5_000);
  }
  /** HAP keeps second copies of some bars (Save, the tabs) behind the page. Presses the one that a person can see: nothing lies over it. */
  private async pressable(all: Locator, message: string, scroll = false) {
    const onTop = () => all.evaluateAll(els => els.reduce((found, e, i) => { const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return t && (e.contains(t) || t === e.parentElement) ? i : found; }, -1)); let turn = 0;
    await expect(async () => {                                                // scrolling makes a copy come or go, so what lies on top is asked anew after it, and before every try
      let n = await onTop(); const many = await all.count(); if (n < 0 && scroll && many) { await all.nth(turn++ % many).evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }), undefined, { timeout: 1_000 }); n = await onTop(); }
      expect(n, message).toBeGreaterThan(-1); await all.nth(n).click({ timeout: 3_000 });
    }, message).toPass({ timeout: 30_000, intervals: [100, 250, 500] });
  }
  /** Brings a field into sight, on another tab of the form when needed. */
  private async reach(name: string, of?: string): Promise<[Locator, Field]> {
    const s = of ? screen(of) : this.cur, f = field(s, name), loc = this.field(name, of);
    if (!(await loc.isVisible()) && f.tab) await this.tab(f.tab).catch(() => {});
    await expect(loc, `the field "${name}" is on the form`).toBeVisible(); await loc.scrollIntoViewIfNeeded(); return [loc, f];
  }
  async openNew(name: string, view?: string) {
    await this.openList(name, view); await this.newButton().click({ timeout: 45_000 }); await expect(this.page.getByRole('dialog').last().getByTestId(/^formItem-/).first()).toBeVisible({ timeout: 30_000 }); await this.settled();
    const form = this.page.getByRole('dialog').last(), rest = form.getByText('Restored to the last interrupted content'); if (await rest.isVisible() && ((await rest.boundingBox())?.y ?? -1) > 0) await form.getByText('Clear', { exact: true }).first().click();    // an unsent form of this account: start empty
  }
  async fill(values: Record<string, Value>, of?: string) { for (const [k, v] of Object.entries(values)) await this.set(k, v, of); }
  async set(name: string, value: Value, of?: string) {
    const [loc, f] = await this.reach(name, of); const text = String(value), page = this.page;
    const edit = async (box: Locator) => { await expect(async () => { if (!(await box.isVisible())) await loc.locator('.customFormControlBox').first().click({ timeout: 3_000 }); await expect(box).toBeVisible({ timeout: 3_000 }); }, `"${name}" can be typed in`).toPass({ timeout: 20_000 }); return box; };                            // no name: a saved record shows plain text until it is clicked
    const textbox = loc.getByRole('textbox').or(loc.getByRole('spinbutton')).or(loc.locator('input:not([type=hidden]), textarea')).first();
    switch (f.type) {
      case 36: { const b = loc.getByRole('switch').or(loc.getByRole('checkbox')).first(); if ((await b.isChecked()) !== (value === true || value === 'on')) await b.click(); return; }
      case 9: case 10: case 11: {
        const wants = Array.isArray(value) ? value : [text], combo = loc.getByRole('combobox');
        for (const w of wants) if (await combo.count()) { await combo.first().click({ force: true }); await this.offered(w).click(); } else await this.pick(loc, w);
        await this.folded(combo); return;
      }
      case 15: case 16: {
        const m = text.match(/^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d))?$/); if (!m) throw new Error(`A date is written 2027-01-31 or 2027-01-31 09:30, not "${text}"`); const h = +(m[4] || 0);
        const shown = `${m[3]}/${m[2]}/${m[1]}` + (f.type === 16 ? ` ${String(h % 12 || 12).padStart(2, '0')}:${m[5] || '00'}:00 ${h < 12 ? 'AM' : 'PM'}` : '');
        await edit(textbox); await textbox.click(); await textbox.fill(shown); const ok = page.getByRole('button', { name: 'OK', exact: true }).filter({ visible: true }); if (f.type === 16 && await ok.count()) await ok.last().click(); else await textbox.press('Enter'); await expect(textbox).toHaveValue(shown); return;
      }
      case 26: {
        await loc.locator('.controlAddButton, .addBtn, .icon-plus').first().click();                                                                                                                            // no name
        const box = page.locator('.selectUserBox').filter({ visible: true }).last(); await box.locator('input').first().fill(text); await box.getByText(text).or(box.getByText('Myself', { exact: true })).last().click();   // no name
        const ok = box.getByText(/^(OK|Confirm)$/); if (await ok.isVisible().catch(() => false)) await ok.click(); return;
      }
      case 29: return this.choose(loc, f, Array.isArray(value) ? value : [text]);
      case 41: { const e = loc.getByRole('textbox').last(); await edit(e); await e.fill(text); return; }
      case 28: await loc.locator('.StarScore-item').nth(Number(value) - 1).click(); return;                                                                                                                       // no name
      case 14: await loc.locator('input[type=file]').first().setInputFiles(value as any); await this.settled(); return;                                                                                         // no name
      case 6: case 8: {                                                       // HAP draws a number box anew when it gets the focus: first the click, then everything selected, then the number
        await edit(textbox); await expect(async () => { await textbox.click({ timeout: 4_000 }); await expect(textbox).toBeFocused({ timeout: 2_000 }); await textbox.press('ControlOrMeta+a'); await textbox.pressSequentially(text); await textbox.press('Tab'); expect(fits((await this.value(name, of)) ?? '', Number(text)), `"${name}" was typed as ${text}, the box says ${await this.value(name, of)}`).toBe(true); }).toPass({ timeout: 25_000 }); return;
      }
      default: {                                                              // on a saved record the box is drawn anew when it gets the focus, and the first text can land behind the old one: then once more
        const holds = async () => { const v = tidy(await this.value(name, of)); return v.replace(/\D/g, '') === text.replace(/\D/g, '') && (f.type !== 2 || v === tidy(text)); };
        await expect(async () => { await edit(textbox); await textbox.click({ timeout: 4_000 }); await expect(textbox).toBeFocused({ timeout: 2_000 }); await textbox.fill(text); await textbox.press('Tab'); await expect.poll(holds, { timeout: 2_500, message: `"${name}" holds "${text.slice(0, 80)}", it shows "${(await this.value(name, of) ?? '').slice(0, 160)}"` }).toBe(true); }).toPass({ timeout: 20_000 });
      }
    }
  }
  /** Chooses one of the round or square boxes of a choice field. A click on a box that is chosen already, for example as the default, would empty the field. */
  private async pick(loc: Locator, name: string) {
    const box = loc.getByRole('radio', { name, exact: true }).or(loc.getByRole('checkbox', { name, exact: true })).first(), word = loc.getByText(name, { exact: true }).first();
    await expect(box.or(word).first()).toBeVisible(); if (!(await box.count())) return word.click();
    await expect(async () => { if (!(await box.isChecked())) await word.click(); await expect(box).toBeChecked({ timeout: 2_000 }); }, `"${name}" is chosen`).toPass({ timeout: 15_000 });
  }
  /** A choice in the drop-down that is open now. */
  private offered(name: string) { const pop = this.page.locator('.hap-select-dropdown').filter({ visible: true }).last(); return pop.getByTitle(name, { exact: true }).or(pop.getByText(name, { exact: true })).filter({ visible: true }).first(); }      // no name: the drop-down itself
  /** Picks records in a relation field: a drop-down with a search, or a button that opens a window with a list. */
  private async choose(loc: Locator, f: Field, names: string[]) {
    const combo = loc.getByRole('combobox');
    for (const n of names) {
      if (tidy(await loc.innerText()).includes(n) && await loc.getByTitle(n, { exact: true }).count()) continue;                     // it stands there already, for example as the default
      if (await combo.count()) {
        if (await loc.locator('.RelateRecordDropdown-recordLabel').count()) await combo.first().focus(); else await combo.first().click({ force: true }); const hit = this.offered(n);      // no name: a click on a value that stands there opens that record
        await expect(async () => { await combo.first().fill(''); await combo.first().fill(n); await expect(hit).toBeVisible({ timeout: 6_000 }); }, `"${f.name}" offers "${n}"`).toPass({ timeout: 45_000 });   // the search knows a new record only after a while
        await hit.click(); await expect(loc, `"${f.name}" holds "${n}"`).toContainText(n);
      } else {
        await loc.getByRole('button').or(loc.locator('.relateRecordBtn')).first().click(); const pick = this.page.getByRole('menuitem', { name: /Select|Existing|Link/ }); if (await pick.first().isVisible().catch(() => false)) await pick.first().click();   // no name
        const win = this.page.getByRole('dialog').filter({ visible: true }).last(), hit = win.getByText(n, { exact: true }).last(), find = win.getByRole('textbox').or(win.locator('input')).first();
        await expect(async () => { await find.fill(n); await find.press('Enter'); await expect(hit).toBeVisible({ timeout: 6_000 }); }, `the window of "${f.name}" lists "${n}"`).toPass({ timeout: 45_000 }); await hit.click();
        const ok = win.getByRole('button', { name: /^(OK|Confirm)/ }); if (await ok.isVisible().catch(() => false)) await ok.click();
      }
    }
    await this.folded(combo); await this.settled(5_000);
  }
  /** A field that takes several choices leaves its list open, over the fields beside it: leave the field, and the list folds up. */
  private async folded(combo: Locator) {
    const pop = this.page.locator('.hap-select-dropdown').filter({ visible: true }); if (!(await pop.count()) || !(await combo.count())) return;      // no name: the drop-down itself
    await combo.first().blur(); await expect(pop, 'the list of choices is folded up').toHaveCount(0);
  }
  /** The picker of a relation does not offer this record. */
  async expectNotOffered(name: string, word: string, of?: string) {
    const [loc] = await this.reach(name, of), combo = loc.getByRole('combobox').first(); if (await loc.locator('.RelateRecordDropdown-recordLabel').count()) await combo.focus(); else await combo.click({ force: true }); await Promise.all([this.page.waitForResponse(r => /GetFilterRows|RelationRows/.test(r.url()), { timeout: 15_000 }).catch(() => null), combo.fill(word)]); await this.settled();
    await expect(this.offered(word), `"${name}" does not offer "${word}"`).toHaveCount(0); await combo.press('Tab');
  }
  /** Adds one line to a table on the form, in the line's own window. says: a message HAP shows at the field while the line is open; opened again, the line shows it no more. */
  async addRow(table: string, values: Record<string, Value>, says?: RegExp) {
    const [loc, f] = await this.reach(table), child = f.to!; const before = await this.rowsShown(table), over = await this.windows().count();
    await loc.getByRole('button', { name: f.type === 34 ? /Add a row$/ : /\S/ }).first().click(); await this.settled(5_000);
    if (f.type === 34) { await expect.poll(() => this.rowsShown(table)).toBe(before + 1); await this.openRow(table, before + 1); await this.fill(values, child); if (says) await expect.poll(async () => (await this.complaints()).join(' | '), { message: `the line says ${says} while it is typed` }).toMatch(says); await this.closeRow(); return ''; }
    const fresh = this.page.getByRole('menuitem', { name: /New|Create/ }); if (await fresh.first().isVisible().catch(() => false)) await fresh.first().click();
    await expect(this.windows().nth(over).getByTestId(/^formItem-/).first()).toBeVisible({ timeout: 30_000 }); await this.settled(); await this.fill(values, child); return this.submit();
  }
  private heads(table: string) { return this.field(table).locator('.control-rowHead:not(.row-head):not(.row-id-undefined)').filter({ has: this.page.locator('.open') }); }                                 // no name: the number in front of a line
  async rowsShown(table: string) { return this.heads(table).count(); }
  async openRow(table: string, n: number) { const h = this.heads(table).nth(n - 1), over = await this.windows().count(); await h.hover(); await h.locator('.open').click({ force: true }); await expect(this.windows().nth(over).getByTestId(/^formItem-/).first()).toBeVisible({ timeout: 30_000 }); await this.settled(5_000); }   // no name
  async closeRow() { const d = this.page.getByRole('dialog').filter({ visible: true }).last(); const n = await this.page.getByRole('dialog').filter({ visible: true }).count(); await d.locator('.icon-close, .hap-modal-close').filter({ visible: true }).first().click(); await expect(this.page.getByRole('dialog').filter({ visible: true })).toHaveCount(n - 1); }   // no name
  async editRow(table: string, n: number, values: Record<string, Value>) { const [, f] = await this.reach(table); await this.openRow(table, n); await this.fill(values, f.to!); if (f.type === 34) await this.closeRow(); else { await this.save(); await this.closeRow(); } }

  // ── saving ─────────────────────────────────────────────────────────────────────────────────────
  private okButton(win: Locator, label = '') { return label ? win.getByRole('button', { name: label, exact: true }).last() : win.getByRole('button').filter({ visible: true }).filter({ hasText: /\S/, hasNotText: /^\W*(Cancel|Close|Save as Draft|Save & New|Discard|No|Edit Now|Add a row|Batch Operation)\W*$/ }).last(); }
  /** Waits until the answer to the try before has left the screen: it fades for some seconds and must not be taken for the answer to this one. */
  private async faded() { await expect.poll(async () => (await this.complaints()).filter(c => REFUSES.test(c)), { message: 'the message of the try before is gone', timeout: 8_000, intervals: [200] }).toEqual([]).catch(() => {}); }
  /** Presses a button that saves, and waits for the server's answer. A refusal of the form is reported at once, in its own words. */
  private async sent(call: string, click: () => Promise<unknown>): Promise<any> {
    const n = this.writes.length, got = () => this.writes.slice(n).find(w => w.call === call); let said: string[] = []; await this.faded(); await click();
    await expect.poll(async () => !!got() || (said = await this.complaints()).some(c => REFUSES.test(c)), { message: `${call}: an answer of the server`, timeout: 45_000, intervals: [100, 250] }).toBe(true);
    const w = got(); if (!w) throw new Error(`The form refused to save: ${said.join(' | ')}`); 
    if (!w.ok) { await expect.poll(async () => (said = await this.complaints()).length, { timeout: 5_000 }).toBeGreaterThan(0).catch(() => {}); throw new Error(`The server refused to save: ${said.join(' | ') || '(no message on screen)'} ${JSON.stringify(w.body).slice(0, 300)}`); } return w.body;
  }
  /** Presses the last button of the new form and returns the id of the new record. */
  async submit(label = ''): Promise<string> {
    const j = await this.sent('AddWorksheetRow', () => this.okButton(this.page.getByRole('dialog').filter({ visible: true }).last(), label).click());
    const id = j.data?.data?.rowid || j.data?.rowid; expect(id, 'id of the new record').toBeTruthy(); await this.settled(); return id;
  }
  async create(name: string, values: Record<string, Value>, view?: string): Promise<string> { await this.openNew(name, view); await this.fill(values); return this.rowId = await this.submit(); }
  /** Saves what was typed on an open record. */
  async save() { await this.sent('UpdateWorksheetRow', this.clickSave); await this.settled(); }
  /** What HAP says is wrong now: under a field, in the window "Please correct form errors", in a short message, or in a question window. Labels of fields do not count. */
  async complaints(): Promise<string[]> {
    return [...new Set((await this.page.locator('.customFormErrorMessage, [class*=rrorMessage], .customFormItemError, .childTableCon .errorTip, .hap-message-notice, .hap-notification-notice, .mdAlertDialog, .alertDialog').or(this.page.getByRole('dialog').filter({ hasText: /Please correct form errors/ })).filter({ visible: true })                          // no name
      .evaluateAll(es => es.map((e: any) => { const f = e.closest('.customFormItem')?.querySelector('.controlLabelName')?.innerText; return (f ? f + ': ' : '') + e.innerText; }))).map(tidy).filter(Boolean))];
  }
  /** The form (or the server) refuses, says why, and nothing is stored. act = what should be refused; by default pressing the form's last button. Returns what it said. */
  async expectRefused(why: RegExp, act: () => Promise<unknown> = async () => this.okButton(this.page.getByRole('dialog').filter({ visible: true }).last()).click()): Promise<string> {
    await this.faded(); const n = this.writes.length, seen = new Set<string>(); await act();
    await expect.poll(async () => { (await this.complaints()).forEach(c => seen.add(c)); return [...seen].join(' | '); }, { message: `the app refuses and says ${why}`, intervals: [100, 200, 300] }).toMatch(why); await this.settled();
    expect(this.writes.slice(n).filter(w => w.ok).map(w => w.call), 'nothing was stored').toEqual([]); return [...seen].join(' | ');
  }
  /** Saving an open record, for expectRefused. */
  clickSave = async () => this.pressable(this.page.getByText('Save', { exact: true }).filter({ visible: true }), 'a Save that can be pressed');
  /** Closes the window "Please correct form errors", when it is there. */
  async closeErrors() { const b = this.page.getByRole('button', { name: /Edit Now/ }); if (await b.isVisible().catch(() => false)) await b.click(); }

  // ── what the screen shows ──────────────────────────────────────────────────────────────────────
  /** The text of a field, as a person reads it. undefined: the field is not on the form. */
  async value(name: string, of?: string): Promise<string | undefined> {
    const f = field(of ? screen(of) : this.cur, name), loc = this.field(name, of); if (!(await loc.isVisible()) && f.tab) await this.tab(f.tab).catch(() => {}); if (!(await loc.isVisible())) return undefined;
    return tidy(await loc.evaluate((el, [type, hint]) => {
      const t = (s: any) => String(s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(), box: any = el.querySelector('.customFormItemControl') || el, help = [...box.querySelectorAll('.descBox')].map((e: any) => t(e.innerText)).filter(Boolean), text = (e: any) => help.reduce((s, h) => t(s.replace(h, ' ')), t(e.innerText));
      const on = box.querySelector('[role=switch],[role=checkbox],input[type=checkbox]'); if (type === 36 && on) return on.getAttribute('aria-checked') === 'true' || on.checked ? 'on' : 'off';
      if ([9, 10, 11].includes(type as number)) {
        const all = [...box.querySelectorAll('.hap-radio-wrapper, .hap-checkbox-wrapper, .ming.Radio, .ming.Checkbox')] as any[]; if (all.length) return all.filter(e => /(^|[\s-])checked(\s|$)/.test(e.className)).map(e => t(e.getAttribute('title') || e.innerText)).join(', ');
        const bar = [...box.querySelectorAll('.scaleText')] as any[]; if (bar.length) { const big = [...box.querySelectorAll('.pointItem')].findIndex((e: any) => e.querySelector('[class*=active], .current')); if (big >= 0) return t(bar[big].innerText); return bar.filter(e => { const m = getComputedStyle(e).color.match(/[\d.]+/g)!.map(Number); return (m[0] + m[1] + m[2]) / 3 < 120; }).map(e => t(e.innerText)).pop() || ''; }
      }
      const cards = [...box.querySelectorAll('.recordCoverCard')] as any[]; if (cards.length) return cards.map(k => t((k.querySelector('[title]') || k).getAttribute('title') || k.innerText)).join(', ');
      const picked = [...box.querySelectorAll('.RelateRecordDropdown-recordLabel')] as any[]; if (type === 29 && picked.length) return picked.map(e => t(e.getAttribute('title') || e.innerText)).join(', ');      // beside it stands a hidden text with the id, for screen readers
      const inputs = [...box.querySelectorAll('input:not([type=hidden]):not([role=combobox]),textarea')].filter((i: any) => i.value) as any[]; if (inputs.length && type !== 34 && type !== 29) return inputs.map(i => t(i.value)).join(' ');
      const ph = box.querySelector('.hap-select-placeholder'), txt = text(box); return (ph && t(ph.innerText) === txt) || (hint && t(hint) === txt) ? '' : txt;
    }, [f.type, f.hint || ''] as const));
  }
  /** What the open form shows, retried until it is so: {Status: 'Sales Order', Total: 792, Customer: /Kedai/}. */
  async expectShown(want: Record<string, Want>, of?: string) { for (const [k, w] of Object.entries(want)) await expect.poll(async () => { const v = await this.value(k, of); return v !== undefined && fits(v, w) ? 'as expected' : `"${v}"`; }, { message: `${k} should show ${w}` }).toBe('as expected'); }
  /** Waits until the stored record is so, then opens it anew and reads the same on the screen. */
  async expectSaved(name: string, rowId: string, want: Record<string, Want>, timeout = 60_000) { await new Stored(this.page.request, false).until(name, rowId, want, timeout); await this.open(name, rowId); await this.expectShown(want); }
  async expectHidden(...names: string[]) { await this.settled(); for (const n of names) expect(await this.value(n), `"${n}" is not shown`).toBeUndefined(); }
  /** The field is shown, but this role cannot type in it. */
  async expectReadOnly(...names: string[]) { for (const n of names) { const [loc] = await this.reach(n); await expect(loc.locator('.customFormReadonly, .controlDisabled, .hap-select-disabled, [disabled], .customFormNull').first(), `"${n}" is read-only`).toBeVisible(); } }

  // ── custom buttons ─────────────────────────────────────────────────────────────────────────────
  private groups() { return this.page.locator('.recordHeader .customButtonsCon .hap-dropdown-trigger, .recordHeader .customButtonsCon .moreBtn').filter({ visible: true }); }   // no name: a group of buttons
  /** The custom buttons of the open record that can be pressed, those in a group too. */
  async buttons(): Promise<string[]> {
    await this.settled(); const top = this.page.locator('.recordHeader .recordCustomButton').filter({ visible: true }), names = (await top.evaluateAll(es => es.filter((e: any) => !e.disabled).map(e => e.getAttribute('title') || (e as any).innerText))).map(tidy), out: string[] = [];   // no name
    for (let i = 0; i < await this.groups().count(); i++) { const g = this.groups().nth(i), label = tidy(await g.innerText()); await g.click(); const items = this.page.getByRole('menuitem').filter({ visible: true }); await expect(items.first()).toBeVisible(); out.push(...(await items.evaluateAll(es => es.filter(e => e.getAttribute('aria-disabled') !== 'true').map(e => e.getAttribute('title') || (e as any).innerText))).map(tidy)); await g.click(); await expect(items).toHaveCount(0).catch(() => this.page.keyboard.press('Tab')); const k = names.indexOf(label); if (k >= 0) names.splice(k, 1); }
    return [...names, ...out];
  }
  /** The views that show this button on a record; undefined: all of them. */
  private places(name: string) { const b = this.cur.buttons.filter(x => x.name === name); return !b.length || b.some(x => !x.views) ? undefined : b.flatMap(x => x.views!); }
  private only(name: string) { const p = this.places(name)!; return p.length ? `it shows only in the views ${p.map(id => this.cur.views.find(v => v.id === id)?.name).join(', ')}, and none of them lists the record` : 'it stands only above the ticked lines of a list'; }
  /** The views that show this button and list this record for this role. */
  private async shownIn(name: string) { const p = this.places(name) || []; return (await Promise.all(this.cur.views.filter(v => p.includes(v.id)).map(v => this.ask(this.cur, this.rowId, v.id)))).filter(x => x.d?.resultCode === 1).map(x => this.cur.views.find(v => v.id === x.viewId)!.name); }
  /** Some buttons show in some views only: a person who needs one goes to such a view. false: there is none for this role and this record. */
  private async where(name: string): Promise<boolean> {
    const p = this.places(name); if (!p || p.includes(this.through.get(this.rowId)!)) return true; const [v] = await this.shownIn(name); if (!v) return false;
    console.log(`"${name}" shows in the view ${v}; the record is opened there`); await this.open(this.cur.id, this.rowId, v); return true;
  }
  /** Looks at the record through every view that shows one of these buttons, and comes back. */
  private async elsewhere(names: string[], look: (name: string, views: string[]) => Promise<void>) {
    const here = this.through.get(this.rowId), far = names.filter(n => { const p = this.places(n); return p && !p.includes(here!); }); if (!far.length) return;
    for (const n of far) await look(n, await this.shownIn(n)); const back = this.cur.views.find(v => v.id === here); if (back && this.through.get(this.rowId) !== here) await this.open(this.cur.id, this.rowId, back.name);
  }
  async expectButtons(...names: string[]) {
    const here = names.filter(n => { const p = this.places(n); return !p || p.includes(this.through.get(this.rowId)!); });
    await expect(async () => { const b = await this.buttons(); expect(here.filter(n => !b.includes(n)), `missing; there are: ${b.join(', ')}`).toEqual([]); }).toPass({ timeout: 45_000 });
    await this.elsewhere(names, async (n, views) => { expect(views.length, `"${n}": ${this.only(n)}`).toBeGreaterThan(0); await this.open(this.cur.id, this.rowId, views[0]); await expect.poll(() => this.buttons(), { message: `"${n}" in the view ${views[0]}`, timeout: 45_000 }).toContain(n); });
  }
  /** Not offered: neither here nor in another view that shows the button and lists the record. */
  async expectNoButtons(...names: string[]) {
    const lists = names.filter(n => this.places(n)?.length === 0); if (lists.length) throw new Error(`${lists.join(', ')}: stands only above the ticked lines of a list, so a record says nothing about it`);
    const none = async () => { const b = [...await this.buttons(), ...await this.buttons()]; expect(names.filter(n => b.includes(n)), 'should not be offered').toEqual([]); };      // read twice: a button that comes late must not count as missing
    await none(); await this.elsewhere(names, async (n, views) => { for (const v of views) { await this.open(this.cur.id, this.rowId, v); await none(); } });
  }
  /** Looks for a button at the top and in the groups, one group after another. The list of the group before must be gone first, or its items are taken for those of the next one. */
  private async find(name: string): Promise<Locator> {
    const items = this.page.getByRole('menuitem').filter({ visible: true }), it = items.filter({ hasText: new RegExp(`^\\W*${esc(name)}\\s*$`) }).first(), top = this.page.locator('.recordHeader').getByTitle(name, { exact: true }).filter({ visible: true }).first();
    for (let turn = 0; turn < 3; turn++) {
      await this.settled(); if (await top.isVisible()) return top;
      for (let i = 0; i < await this.groups().count(); i++) {
        const g = this.groups().nth(i); await g.click(); await expect(items.first()).toBeVisible(); if (await it.waitFor({ timeout: 1_000 }).then(() => true, () => false)) return it;
        await g.click(); await expect(items).toHaveCount(0, { timeout: 3_000 }).catch(() => this.page.keyboard.press('Tab'));
      }
    }
    throw new Error(`No button "${name}" on this record`);
  }
  /** The list of a group of buttons can be drawn anew just before the click: then it is opened once more. */
  private async hit(name: string) { const b = await this.find(name); try { await b.click({ timeout: 6_000 }); } catch { await this.closeMenu(); await (await this.find(name)).click(); } }
  /** Presses a custom button. fill = values for its window (of = the screen that window belongs to). stop: only open the window and leave it. */
  async press(name: string, o: { fill?: Record<string, Value>; of?: string; stop?: boolean; ok?: string } = {}) {
    if (LEAVES.test(name) && !o.stop) throw new Error(`"${name}" would leave the app (e-mail, link, payment, tax office): the test has to be Blocked`);
    const meta: Button | undefined = this.cur.buttons.find(b => b.name === name), n = this.writes.length; if (!await this.where(name)) throw new Error(`No button "${name}" on this record for this role: ${this.only(name)}`);
    const open = this.windows(), over = await open.count(), win = open.nth(over); await this.hit(name);
    if (meta && (meta.click !== 1 || meta.confirm) || o.fill || o.stop) { await expect(win, `the window of "${name}"`).toBeVisible({ timeout: 30_000 }); if (meta?.click === 3) await expect(win.getByTestId(/^formItem-/).first()).toBeVisible({ timeout: 30_000 }); await this.settled(); if (o.fill) await this.fill(o.fill, o.of); if (o.stop) return;
      const windows = await open.count(); await this.okButton(win, o.ok).click();
      if (meta?.click === 3 && meta.confirm) { await expect.poll(async () => await open.count() > windows || this.writes.length > n || (await this.complaints()).some(c => REFUSES.test(c)), { message: `"${name}" asks once more, after its form`, timeout: 30_000 }).toBe(true); if (await open.count() > windows) await this.okButton(open.last()).click(); }
    }
    await expect.poll(() => this.writes.length - n, { message: `"${name}" reached the server`, timeout: 45_000 }).toBeGreaterThan(0); expect(this.writes.slice(n).filter(w => !w.ok).map(w => `${w.call}: ${JSON.stringify(w.body).slice(0, 200)}`), `the server accepted "${name}"`).toEqual([]); await this.settled();
  }
  /** Opens the record's own menu (the three dots) and returns what it offers. */
  private async recordMenu(): Promise<Locator> {
    await this.settled(); await this.page.locator('.recordHeader .moreBtn').filter({ visible: true }).last().click();                                                                                          // no name
    const items = this.page.getByRole('menuitem').or(this.page.locator('.hap-dropdown .MenuItem, .ming.Menu .MenuItem')).filter({ visible: true }); await expect(items.first(), 'the menu of the record is open').toBeVisible(); return items;      // no name
  }
  /** Folds an open menu up with a click on the empty edge of the record's bar. The Escape key would close the window of the record as well. */
  async closeMenu() { const items = this.page.getByRole('menuitem').filter({ visible: true }); if (!await items.count()) return; await this.page.locator('.recordHeader').filter({ visible: true }).last().click({ position: { x: 3, y: 3 } }); await expect(items, 'the menu is folded up').toHaveCount(0); }      // no name
  async recordMenuItems(): Promise<string[]> { const i = await this.recordMenu(), names = (await i.allInnerTexts()).map(tidy).filter(Boolean); await this.closeMenu(); return names; }
  async expectCanDelete() { expect((await this.recordMenuItems()).filter(x => /^Delete/.test(x)), 'the menu of the record offers Delete').toHaveLength(1); }
  async expectCannotDelete() { const names = await this.recordMenuItems(); expect(names.length, 'the menu of the record offers something').toBeGreaterThan(0); expect(names.filter(x => /^Delete/.test(x)), `Delete is not offered (there is: ${names.join(', ')})`).toEqual([]); }
  /** Deletes the open record through its own menu. Only a record of this run: its title carries the run's mark. */
  async deleteOwn(title: string) {
    if (!title.includes(this.prefix)) throw new Error('Only records of this run may be deleted'); await expect(this.page.getByText(title).first()).toBeVisible();
    const offers = await this.recordMenu(), del = offers.filter({ hasText: /Delete/ }).last(); if (!(await del.count())) throw new Error(`The menu of the record does not offer Delete; it offers: ${(await offers.allInnerTexts()).map(tidy).filter(Boolean).join(', ')}`); await del.click(); const win = this.page.getByRole('dialog').filter({ visible: true }).last(), n = this.writes.length; await win.getByRole('button', { name: /^(Delete|OK|Confirm)$/ }).last().click();
    await expect.poll(() => this.writes.slice(n).filter(w => w.ok && w.call === 'DeleteWorksheetRows').length, { message: 'the server deleted the record' }).toBe(1);
  }
}
