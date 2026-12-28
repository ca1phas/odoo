// More of the till: discounts, notes, customers, presets, price lists, tips, gift sets, parked orders, receipts again and refunds (made for E2E-POS-06 to 10).
//   const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
//   Till.disc('mug', 10) · Till.price('tea', '4.00') · Till.lineNote('mug', {quick: 'in red paper'}) · Till.saleDiscount('percent', 10) or ('fixed', 500) · Till.tip('3.00') on the payment screen
//   Till.customer('name') · Till.customer('') takes him off · Till.newCustomer({name, phone, street, city, zip, state, country}) · Till.preset('eat in') or ('No preset') · Till.times() · Till.time('08:20 PM') · Till.clock()
//   Till.priceList() the one in use · Till.priceList('members') · gift set: Till.combo() what the window offers, Till.comboTap('mug'), Till.comboMore('tea'), Till.comboDone(), Till.choices('gift set') opens it again
//   Till.park() · Till.parked() how many · Till.parkedList() · Till.resume(0) · Till.dropParked(0) · Till.orders('00509') · Till.reprint(name) · Till.refund(name) · Till.toRefund() · Till.validateRefund()
module.exports = (Till, L) => {
  const sleep = L.sleep, norm = L.norm, esc = L.esc, box = () => Till.frame().locator('.absolute.inset-0'), idle = () => Till.ems.idle(700, 12000);
  const head = text => Till.frame().locator('header button', { hasText: text }).first();
  Object.assign(Till, {
    /* ───── one line, the whole sale ───── */
    async disc(name, n) { await Till.select(name); await Till.press('% Disc'); await Till.keys(n); return Till.lines(); },
    async price(name, n) { await Till.select(name); await Till.press('Price'); const said = await Till.toast(); if (!/one price|Only a POS manager|keep the original/.test(said)) await Till.keys(n); return { said, lines: await Till.lines() }; },
    async lineNote(name, { quick, text } = {}) {
      await Till.select(name); await Till.press('Note'); const t = box().locator('textarea').first(); await t.waitFor({ timeout: 8000 }); if (text !== undefined) await t.fill(text);
      for (const q of [].concat(quick || [])) await box().locator('button', { hasText: new RegExp('^\\s*' + esc(q) + '\\s*$') }).click(); const v = await t.inputValue(); await box().locator('button', { hasText: /^\s*Save\s*$/ }).click(); await sleep(300); return v;
    },
    // Discount on the whole sale → what the window stood at
    async saleDiscount(kind, value) {
      await Till.frame().locator('button', { hasText: /^\W*Discount(\s|$)/ }).first().click(); const i = box().locator('input').first(); await i.waitFor({ timeout: 8000 }); const was = `${await i.inputValue()} ${norm(await box().locator('label').first().innerText())}`;
      await box().locator('button', { hasText: kind === 'fixed' ? /^\s*RM\s*$/ : /^\s*%\s*$/ }).click(); await i.fill(String(value)); await box().locator('button', { hasText: /^\s*Apply\s*$/ }).click(); await sleep(400); return was;
    },
    async tip(amount) { await Till.frame().locator('button', { hasText: /^\s*Tip(\s|$)/ }).first().click(); const i = box().locator('input[aria-label="Amount"]'); await i.waitFor({ timeout: 8000 }); await i.fill(String(amount)); await box().locator('button', { hasText: /^\s*Apply\s*$/ }).click(); await sleep(400); return Till.due(); },

    /* ───── customer, preset, price list ───── */
    async who() { return norm(await head('👤').innerText()).replace(/^👤\s*/, '').replace(/^Customer$/, ''); },
    async customers(word) { if (!/^Customer · /.test(await Till.window())) await head('👤').click(); const i = box().locator('input').first(); await i.waitFor({ timeout: 8000 }); await i.fill(word); await sleep(500); return Till.frame().evaluate(() => [...document.querySelectorAll('.absolute.inset-0 .cursor-pointer .font-medium')].map(e => e.innerText.trim())); },
    async customer(name) {
      if (!name) { await Till.customers(''); await box().locator('button', { hasText: /^\s*No customer\s*$/ }).click(); await sleep(400); return Till.who(); }
      const list = await Till.customers(name); if (!list.includes(name)) throw new Error(`The till knows no customer "${name}": ${list.slice(0, 5).join(' | ')}`);
      await box().locator('.cursor-pointer .font-medium', { hasText: new RegExp('^\\s*' + esc(name) + '\\s*$') }).first().click(); await sleep(500); await idle(); return Till.who();
    },
    // + New in the window of customers, or on from it. The labels of the window: Name, Phone, Email, Street, City, ZIP, then State and Country to choose → '' or what was refused
    async newCustomer(v) {
      if (!/^Customer · /.test(await Till.window())) await head('👤').click(); await box().locator('button', { hasText: /^\s*\+ New\s*$/ }).click(); await box().locator('input[aria-label="Name"]').waitFor({ timeout: 8000 }); await Till.wait(async () => !/Loading…/.test(await Till.window()), 30); await idle();
      for (const k of ['Name', 'Phone', 'Email', 'Street', 'City', 'ZIP']) if (v[k] !== undefined) await box().locator(`input[aria-label="${k}"]`).fill(String(v[k]));
      if (v.Country && norm(await box().locator('select[aria-label="Country"]').evaluate(s => s.selectedOptions[0].text)) !== v.Country) { await box().locator('select[aria-label="Country"]').selectOption({ label: v.Country }); await sleep(500); await idle(); }
      if (v.State) { await Till.wait(async () => (await box().locator('select[aria-label="State"] option').count()) > 1, 30, 'the list of states'); await box().locator('select[aria-label="State"]').selectOption({ label: v.State }); }
      await box().locator('button', { hasText: /^\s*Save\s*$/ }).click(); let bad = ''; await Till.wait(async () => { const w = await Till.window(); bad = await box().locator('.text-rose-600').allInnerTexts().then(x => norm(x.join(' ')), () => ''); return !w || bad; }, 60, 'the new customer'); await idle(); return bad;
    },
    async presets() { return Till.frame().evaluate(() => [...(document.querySelector('header select') || { options: [] }).options].map(o => o.text)); },
    async preset(name) {
      const s = Till.frame().locator('header select'); if (name === undefined) return norm(await s.evaluate(x => x.selectedOptions[0].text));
      const v = await s.evaluate((x, n) => { const o = [...x.options].find(y => y.text === n || y.text.startsWith(n + ' (+')); return o ? o.value : null; }, name); if (v === null) throw new Error(`The till has no preset "${name}": ${(await Till.presets()).join(' | ')}`); await s.selectOption(v); await sleep(500); return Till.window();
    },
    // the window with the times of a preset: {title, why, days: [{name, can, on}], times: [{at, full, can}]}
    async times() {
      await Till.wait(async () => /^Time for/.test(await Till.window()) && !/Loading…/.test(await Till.window()), 30, 'the window with the times');
      return Till.frame().evaluate(() => { const w = document.querySelector('.absolute.inset-0'), t = e => (e ? e.innerText : '').replace(/\s+/g, ' ').trim(), bar = w.querySelector('.border-b.flex-wrap'); return { title: t(w.querySelector('.font-semibold span')), why: t(w.querySelector('.bg-amber-50')), days: [...bar.querySelectorAll('button')].map(b => ({ name: t(b), can: !b.disabled, on: /text-white/.test(b.className) })), times: [...w.querySelectorAll('button.font-mono')].map(b => ({ at: t(b).replace(/ full$/, ''), full: / full$/.test(t(b)), can: !b.disabled })) }; });
    },
    // another day in this window, 0 is today → as times()
    async day(n) { await box().locator('.border-b.flex-wrap button').nth(n).click(); await sleep(250); return Till.times(); },
    async time(at) { await box().locator('button.font-mono', { hasText: new RegExp('^\\s*' + esc(at) + '\\s*$') }).first().click(); await sleep(300); return Till.clock(); },
    async clock() { const b = Till.frame().locator('header button[title="Preset Time"]'); return (await b.count()) ? norm(await b.innerText()).replace(/^🕑\s*/, '') : ''; },
    async priceList(name) {
      const b = Till.frame().locator('button', { hasText: '🏷' }).first(); if (name !== undefined) { await b.click(); const r = box().locator('.cursor-pointer', { hasText: new RegExp('^\\s*' + esc(name) + '\\s*$') }); await r.waitFor({ timeout: 8000 }); await r.click(); await sleep(400); } return norm(await b.innerText()).replace(/^🏷\s*/, '');
    },

    /* ───── gift sets ───── */
    // {title, slots: [{name, says, items: [{name, extra, n}]}], button, can}
    async combo() {
      await box().locator('.grid.grid-cols-2').first().waitFor({ timeout: 8000 });
      return Till.frame().evaluate(() => { const w = document.querySelector('.absolute.inset-0'), t = e => (e ? e.innerText : '').replace(/\s+/g, ' ').trim(), b = [...w.querySelectorAll('.border-t button')].pop(); return { title: t(w.querySelector('.font-semibold span')), slots: [...w.querySelector('.overflow-y-auto').children].map(s => ({ name: s.firstElementChild.firstChild.textContent.trim(), says: t(s.firstElementChild.querySelector('span')), items: [...s.querySelector('.grid').children].map(i => ({ name: t(i.querySelector('.font-medium')), extra: t(i.querySelector('.text-xs')), n: i.querySelector('b') ? +t(i.querySelector('b')) : /border-\[#714B67\]/.test(i.className) ? 1 : 0 })) })), button: t(b), can: !b.disabled }; });
    },
    async comboTap(name) { await box().locator('.grid.grid-cols-2 button', { has: Till.frame().locator('.font-medium', { hasText: new RegExp('^\\s*' + esc(name) + '\\s*$') }) }).first().click(); await sleep(250); return Till.combo(); },
    async comboMore(name) { const b = box().locator(`button[aria-label="One more of ${name}"]`); if (await b.isDisabled()) return 'greyed out'; await b.click(); await sleep(250); return Till.combo(); },
    async comboLess(name) { await box().locator(`button[aria-label="One less of ${name}"]`).click(); await sleep(250); return Till.combo(); },
    async comboDone() { const b = box().locator('.border-t button').last(); if (await b.isDisabled()) throw new Error('The set cannot be added: ' + norm(await b.innerText())); await b.click(); await sleep(400); return Till.lines(); },
    async choices(name) { await Till.select(name); await Till.press('Choices'); return Till.combo(); },

    /* ───── parked orders ───── */
    async park() { await Till.press('Park'); await sleep(200); return Till.toast(); },
    async parked() { return Number(norm(await Till.frame().locator('header button[title="Parked orders"]').innerText()).replace(/\D/g, '')); },
    async parkedList() { if (!/^Parked orders/.test(await Till.window())) await Till.frame().locator('header button[title="Parked orders"]').click(); await sleep(400); return Till.frame().evaluate(() => [...document.querySelectorAll('.absolute.inset-0 .overflow-y-auto > div.border-b')].map(d => ({ name: d.querySelector('.font-medium').innerText.trim(), total: parseFloat(d.querySelector('.font-mono').innerText.replace(/[^\d.-]/g, '')) }))); },
    async resume(n = 0) { await Till.parkedList(); await box().locator('button', { hasText: /^\s*Resume\s*$/ }).nth(n).click(); await sleep(500); await idle(); return Till.lines(); },
    async dropParked(n = 0) { await Till.parkedList(); await box().locator('.overflow-y-auto button', { hasText: /^\s*✕\s*$/ }).nth(n).click(); await sleep(400); await idle(); return Till.parkedList(); },

    /* ───── earlier orders ───── */
    // the window Orders after a search: [{name, refund, says, total, can: ['Receipt', 'Refund']}]
    async orders(word = '') {
      if (!/^Orders · /.test(await Till.window())) { await head('🧾').click(); await Till.wait(async () => /^Orders · /.test(await Till.window()) && !/Loading…/.test(await Till.window()), 40, 'the list of orders'); }
      if (word) { await box().locator('input').first().fill(word); await box().locator('button', { hasText: /^\s*Search\s*$/ }).click(); await sleep(400); await Till.wait(async () => !/Loading…/.test(await Till.window()), 40, 'the orders found'); }
      return Till.frame().evaluate(() => [...document.querySelectorAll('.absolute.inset-0 .overflow-y-auto > div.border-b')].map(d => { const n = d.querySelector('.font-medium').innerText.trim(); return { name: n.replace(/ \(refund\)$/, ''), refund: / \(refund\)$/.test(n), says: d.querySelector('.text-xs').innerText.trim(), total: parseFloat(d.querySelector('.font-mono').innerText.replace(/[^\d.-]/g, '')), can: [...d.querySelectorAll('button')].map(b => b.innerText.trim()) }; }));
    },
    row(name) { return box().locator('.overflow-y-auto > div.border-b', { has: Till.frame().locator('.font-medium', { hasText: new RegExp('^\\s*' + esc(name) + '( \\(refund\\))?\\s*$') }) }).first(); },
    async reprint(name) { if (!(await Till.orders(name)).some(o => o.name === name)) throw new Error(`The till does not find the order ${name}`); await Till.row(name).locator('button', { hasText: /^\s*Receipt\s*$/ }).click(); await Till.wait(async () => (await Till.screen()) === 'receipt', 40, 'the receipt'); await sleep(300); return Till.frame().evaluate(() => document.querySelector('#pos-receipt').innerText.replace(/\s*\n\s*/g, ' · ').replace(/[ \u00a0]+/g, ' ').trim()); },
    async backToSelling() { await Till.press('Back to selling'); await Till.wait(async () => (await Till.screen()) === 'products', 15, 'the products'); },
    // Orders › the order › Refund → {lines, bar: 'Refund of POS/…', said}; when it has no button Refund: {no: 'no button Refund'}
    async refund(name) {
      const o = (await Till.orders(name)).find(x => x.name === name); if (!o) throw new Error(`The till does not find the order ${name}`); if (!o.can.includes('Refund')) { await Till.closeWindow(); return { no: 'no button Refund', o }; }
      await Till.row(name).locator('button', { hasText: /^\s*Refund\s*$/ }).click(); await Till.wait(async () => /Refund of/.test(await Till.bar()) || (await box().locator('.text-rose-600').count()), 40, 'the refund on the screen'); const said = await Till.toast(); await idle(); return { lines: await Till.lines(), bar: await Till.bar(), said };
    },
    async bar() { return norm(await Till.frame().locator('header').innerText().catch(() => '')); },
    async toRefund() { await Till.press('Refund'); await sleep(300); return (await Till.screen()) === 'payment' ? Till.due() : { refused: (await Till.toast()) || (await Till.window()) || 'the till stays on the order' }; },
    async validateRefund(secs = 90) {
      await Till.press('Validate refund'); await Till.wait(async () => (await Till.screen()) === 'receipt', secs, 'the receipt of the refund'); await sleep(400);
      return Till.frame().evaluate(() => { const t = e => (e ? e.innerText : '').replace(/\s*\n\s*/g, ' · ').replace(/[ \u00a0]+/g, ' ').trim(), r = document.querySelector('#pos-receipt'), side = document.querySelector('.w-60') || document.body, bad = /was not completed/.test(document.body.innerText); return { ok: !!r && !bad, order: ((t(r).match(/(?:Ticket|Refund) (\S+)/)) || [])[1] || '', said: t(side).slice(0, 300), receipt: t(r), error: bad ? t(document.body).slice(0, 500) : '' }; });
    },
    // an empty order on the till of this session, whatever an earlier step left. A twin of what E2E-POS-04 and 05 do
    async empty(session) {
      try { if ((await Till.head()).session === session) { await Till.closeWindow(); const s = await Till.screen(); if (s === 'receipt') { if (await Till.can('New Order')) await Till.next(); else await Till.backToSelling(); } if (s === 'payment') await Till.back(); if (await Till.can('Clear')) await Till.clear(); if (await Till.preset() !== 'No preset') await Till.preset('No preset'); return; } } catch (e) { if (e.blocked) throw e; }
      await Till.open(Till.id); if (await Till.can('Clear')) await Till.clear();
    },
  });
  return Till;
};
