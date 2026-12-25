// Relief 3 stopped after HR-18 (25 December 2026, about 02:30). Every flow of hr has a verdict.
// State: Ben is Team Leader and manager of Workshop; HR-10 left him with Time in Lieu 13.5 h and no Annual Leave days. Chong has 9 of 14 Annual Leave days, Devi 1 of 16 free. Gita has no department, approver Travis.
// Run snippets with  ./work_hr/r [seconds] <<'JS' ... JS : it sends patch.js and ids.js (record ids, helpers give/ask/claim/pr/rmenu/rdel) in front. After a fresh browser call ems.list(...) first.
// HR-11: TEST UAT HR Chong exists (Workshop, job Field Technician, both approvers; no schedule or days yet). TEST UAT HR Devi exists already WITH department and approvers: for HR-11 step 9 make another employee without them.
// Ben has no valid Annual Leave allocation any more (HR-09 step 9): give him days again with give('Ben','Annual Leave',14,'2026-12-01','2027-12-31') where a flow needs them.
// my own session only: radio groups by their label, and a second try when a picker answers late
const proto = Object.getPrototypeOf(ems);
if (!globalThis.__orig) globalThis.__orig = { po: proto.pickOption, pr: proto.pickRelation, val: proto.value };
ems.pickOption = async function (box, c, val) {
  const radios = box.locator('label.hap-radio-wrapper');
  if (await radios.count() && !(await box.locator('.hap-select').count())) {
    const all = await radios.evaluateAll(es => es.map(e => (e.getAttribute('title') || e.innerText).trim())); const k = all.indexOf(String(val));
    if (k < 0) throw new Error(`"${c.controlName}" shows no choice "${val}": ${all.join(' | ')}`);
    if (!(await radios.nth(k).locator('input').isChecked())) { await radios.nth(k).click(); await page.waitForTimeout(300); }
    if (!(await radios.nth(k).locator('input').isChecked())) throw new Error(`"${c.controlName}": "${val}" did not stay chosen`);
    return;
  }
  return __orig.po.call(this, box, c, val);
};
ems.pickRelation = async function (box, c, val) {
  // a filled single relation is a link in the middle: empty it first
  if (val && c.enumDefault === 1) { const s = box.locator('.hap-select').first(); if (await s.count() && (await s.locator('.hap-select-content-has-value').count()) ) { await s.hover(); const x = s.locator('.hap-select-clear'); if (await x.count()) { await x.click(); await page.waitForTimeout(500); await this.closePop().catch(() => {}); } } }
  try { return await __orig.pr.call(this, box, c, val); }
  catch (e) { if (!/does not offer|does not list/.test(e.message)) throw e; await page.waitForTimeout(1500); return __orig.pr.call(this, box, c, val); }
};
ems.value = async function (field, opts) {
  const { loc, c } = await this.item(field, opts); if (await loc.count()) { const r = loc.locator('label.hap-radio-wrapper'); if (await r.count()) { const on = await r.evaluateAll(es => es.filter(e => e.querySelector('input').checked).map(e => (e.getAttribute('title') || e.innerText).trim())); return on.join(', '); } }
  return __orig.val.call(this, field, opts);
};
// short helpers
globalThis.T = 'TEST UAT HR ';
globalThis.nap = ms => page.waitForTimeout(ms);
globalThis.mk = async (ws, v, view) => { let r; try { r = await ems.create(ws, v, view); } catch (e) { r = { ok: false, err: String(e.message).slice(0, 300) }; } if (!r.ok) { await ems.shot('mk-' + ws); await ems.cancelNew(); } return { ok: r.ok, id: r.rowId, err: r.err || (r.errors || []).join('; '), msg: (r.messages || []).join('; ') }; };
globalThis.ed = async (ws, id, v, view) => { let r; try { r = await ems.edit(ws, id, v, view); } catch (e) { r = { ok: false, err: String(e.message).slice(0, 300) }; } if (!r.ok) { await ems.shot('ed-' + ws); } return { ok: r.ok, err: r.err || (r.errors || []).join('; '), msg: (r.messages || []).join('; ') }; };
log('patched');
if (!__orig.sn) __orig.sn = proto.startNew;
if (!__orig.li) __orig.li = proto.list;
ems.list = async function (ws, view) { const r = await __orig.li.call(this, ws, view); await page.waitForSelector('.sheetViewTable, .boardListWrapper, .workSheetHeader, [class*=addRecord], .calendarCon, .gunterViewContentWrapper', { timeout: 25000 }).catch(() => {}); return r; };
ems.startNew = async function (ws, view) { if (ws) { await this.list(ws, view); await page.waitForSelector('.addRecord, .addRecordBtn, .addNewRecord, [class*=addRecord]', { timeout: 25000 }).catch(() => {}); } return __orig.sn.call(this); };
log('patched 2');
// the picker calls the signed-in user "Myself"
ems.pickMember = async function (box, c, val) {
  if (/Boon Hong|Travis/i.test((await box.innerText()))) return;
  await box.locator('.controlAddButton, .addBtn, .icon-plus').first().click(); await page.waitForTimeout(800);
  const b = page.locator('.selectUserBox:visible').last(); await b.waitFor({ state: 'visible', timeout: 6000 });
  await b.getByText(/^Myself$/).first().click(); await page.waitForTimeout(500);
  if (await b.isVisible().catch(() => false)) { const ok = b.getByText(/^(OK|Confirm)$/).last(); if (await ok.count()) await ok.click(); else await page.mouse.click(700, 12); await page.waitForTimeout(300); }
};
globalThis.ME = 'Boon Hong Chai (Travis)';
log('patched 3');
if (!__orig.si) __orig.si = proto.setIn;
ems.setIn = async function (box, c, val) {
  if (c.type !== 14) return __orig.si.call(this, box, c, val);
  await box.getByText('Add files').first().click(); await page.waitForTimeout(500);
  const [fc] = await Promise.all([page.waitForEvent('filechooser', { timeout: 8000 }), page.getByText(/^Local$/).last().click()]);
  await fc.setFiles(val); const cf = page.locator('button:visible').filter({ hasText: /^\s*Confirm\s*$/ }).last(); await cf.waitFor({ state: 'visible', timeout: 12000 }).catch(() => {}); await this.idle(1200, 12000); if (await cf.count()) await cf.click(); await page.waitForTimeout(900);
};
globalThis.CV = '/tmp/claude-0/s/904649822862/scratchpad/uat/work_hr/files/TEST-UAT-HR-CV.pdf'; globalThis.RECEIPT = CV.replace('CV.pdf', 'receipt.pdf'); globalThis.CERT = CV.replace('CV.pdf', 'certificate.pdf');
log('patched 4');
// the newest in-app notices of the signed-in user that carry a word
globalThis.notice = async (word, n = 4) => {
  await page.locator('.hap-modal-close:visible').last().click({ timeout: 800 }).catch(() => {});
  await page.mouse.click(1574, 249); await page.waitForTimeout(2500);
  const t = await page.locator('body').innerText(); const l = t.split('\n').map(x => x.trim()).filter(x => /^【/.test(x) && (!word || x.includes(word)));
  await page.mouse.click(1574, 249); await page.waitForTimeout(400); return l.slice(0, n);
};
log('patched 5');
// press a button that opens the new form of another worksheet, fill it and send it
globalThis.pressNew = async (btn, ws, values, { check } = {}) => {
  await ems.press(btn, { confirm: false }); await page.waitForTimeout(1200); const o = { ws }; const back = {};
  for (const [k, v] of Object.entries(values)) back[k] = await ems.set(k, v, o);
  if (check) back._read = await ems.values(check, o);
  const n0 = ems.net.length; const dlg = page.locator('.workSheetNewRecord:visible, .hap-modal:visible').last();
  await dlg.locator('button, .Button').filter({ hasText: /^\s*(Submit|OK|Confirm|Save)\s*$/ }).last().click(); const m = await ems.watch(3500); const errors = await ems.formErrors().catch(() => []);
  const rec = ems.net.slice(-6).filter(x => x.call === 'AddWorksheetRow').pop(); const d = rec && rec.json && rec.json.data; const id = d && d.data && d.data.rowid;
  return { back, msg: m, errors, id };
};
log('patched 6');
// the form's own defaults (Employee) come late: wait for them, else a click lands on the link of the default employee
ems.startNew = async function (ws, view) { if (ws) { await this.list(ws, view); await page.waitForSelector('.addRecord, .addRecordBtn, .addNewRecord, [class*=addRecord]', { timeout: 25000 }).catch(() => {}); } const r = await __orig.sn.call(this); await page.waitForTimeout(2000); return r; };
log('patched 7');
// several records in one dropdown: click left of its right edge (the edge itself is the "clear" cross, the middle holds links to the chosen ones)
globalThis.pickMany = async (field, names, ws) => {
  const { loc } = await ems.item(field, ws ? { ws } : undefined); await loc.scrollIntoViewIfNeeded().catch(() => {}); const sel = loc.locator('.hap-select').first();
  for (const w of names) {
    const b = await sel.boundingBox(); await page.mouse.click(b.x + b.width - 45, b.y + b.height / 2); await page.waitForTimeout(500);
    await sel.locator('input').first().fill(w); await page.waitForTimeout(2200);
    const o = ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option'); const t = (await o.allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim());
    const k = t.findIndex(x => x === w || x.startsWith(w + ' ')); if (k < 0) { log('no ' + w, t.slice(0, 5).join('|')); await ems.closePop(); continue; }
    await o.nth(k).click(); await page.waitForTimeout(700); await ems.closePop(); await page.waitForTimeout(500);
  }
  return (await loc.innerText()).replace(/\s+/g, ' ').slice(0, 200);
};
globalThis.newMR=async(o,emps,deps)=>{await ems.startNew('Multiple Requests'); for(const [k,v] of Object.entries(o)) await ems.set(k,v).catch(e=>log(k,e.message.slice(0,300))); if(emps) log('emp',await pickMany('Employees',emps)); if(deps) log('dep',await pickMany('Departments',deps));};
log('patched 8');
