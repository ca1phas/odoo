// ═══ part 1
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const g = async (k, f) => api.get('Leads', T.need(k), f);
// the table Forecast by month of the page Pipeline Analysis: {'2026-12': weighted amount}
const table = async shot => { let d; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name === 'Forecast by month') d = j.data; } }; ems.page.on('response', h);
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398e292b4a9e0865a703/6b2bab9612653931378f72cc', true); for (let i = 0; i < 90 && !d; i++) { await sleep(700); if (i > 6) { await ems.page.mouse.move(900, 600); await ems.page.mouse.wheel(0, 700); } } await sleep(1000); ems.page.off('response', h); if (!d) throw new Error('the page gave no Forecast by month'); if (shot) await ems.shot(shot);
  const x = Object.values(d.data.x[0])[0], y = d.yaxisList.find(v => v.controlName === 'Prorated Revenue'), row = d.data.data.find(r => r.t_id === y.controlId && !r.summary_col), o = {}; x.forEach((k, i) => { if (k) o[k.slice(-6, -2) + '-' + k.slice(-2)] = num(row.data[i]); }); return o; };
// the same amounts counted from the records
const fromRecords = async () => { const o = {}; for (const r of await api.find('Leads', '', ['Prorated Revenue', 'Expected Closing', 'Active'], { pageSize: 1000 })) { const m = String(r['Expected Closing'] || '').slice(0, 7); if (m && /1|on/.test(r.Active)) o[m] = Math.round(((o[m] || 0) + num(r['Prorated Revenue'])) * 100) / 100; } return o; };
const word = () => T.name('forecast');
// the board Forecast after a search: [{col, cards: [{title, text}]}] in the order of the screen
const forecast = async (find = word()) => { const p = ems.page; await ems.list('Leads', 'Forecast'); await sleep(1000); if (find) { if (!(await p.locator('.inputCon input:visible').count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); } await p.locator('.inputCon input:visible').first().fill(find); await p.keyboard.press('Enter'); } await ems.idle(900, 9000); await sleep(1500);
  const cols = p.locator('.boardDataRecordListWrap'), out = []; for (let k = 0; k < await cols.count(); k++) { const w = cols.nth(k); await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(600); const t = (await w.locator('.boardTitleWrap').first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim().replace(/ \d+$/, ''); out.push({ col: t, cards: await w.locator('.boardDataRecordItemWrap').evaluateAll(es => es.map(e => ({ title: (e.querySelector('.titleText') || e).getAttribute('title') || '', text: e.innerText.replace(/\s+/g, ' ').trim() }))) }); } return out; };
const where = (b, title) => b.filter(x => x.cards.some(q => q.title === title)).map(x => x.col).join(',');
const stands = async (c, k, col, label, secs = 45) => { let w = ''; for (const t0 = Date.now(); ; await sleep(3000)) { w = where(await forecast(), S.names[k]); if (w === col || Date.now() - t0 > secs * 1000) break; } c.eq(label || `${k} on the board`, w, col); };
// drag the card of a deal into a column, on the board as it is searched
const drag = async (title, toCol, find = word()) => { await ems.page.setViewportSize({ width: 2600, height: 1100 }); try { await forecast(find); const p = ems.page, cols = p.locator('.boardDataRecordListWrap'); const col = n => cols.filter({ has: p.locator('.boardTitleWrap', { hasText: new RegExp('^\\s*' + n + '(\\s*\\d+)?\\s*$') }) }).first();
  const card = p.locator('.boardDataRecordItemWrap').filter({ has: p.locator(`.titleText[title="${title}"]`) }).first(); await card.scrollIntoViewIfNeeded(); await col(toCol).scrollIntoViewIfNeeded(); await sleep(700); const a = await card.boundingBox(), b = await col(toCol).boundingBox(); if (!a || !b) throw new Error('card or column not on the screen'); const x = b.x + b.width / 2, y = b.y + 120;
  await p.mouse.move(a.x + 40, a.y + 15); await p.mouse.down(); for (let i = 1; i <= 20; i++) { await p.mouse.move(a.x + 40 + (x - a.x - 40) * i / 20, a.y + 15 + (y - a.y - 15) * i / 20); await sleep(60); } await sleep(700); await p.mouse.up(); await ems.idle(900, 9000); await sleep(1500); } finally { await ems.page.setViewportSize({ width: 1600, height: 1100 }); } };
S.names = S.names || { cust: T.name('Forecast Customer'), dec: T.name('forecast december'), jan: T.name('forecast january'), feb: T.name('forecast february'), nodate: T.name('forecast no date'), nov: T.name('forecast november'), added: T.name('forecast added'), typed: T.name('forecast typed') }; const N = S.names;
const P = { dec: [2000, '2026-12-31', 'Proposition', 1400], jan: [4000, '2027-01-15', 'Qualified', 1600], feb: [8000, '2027-02-10', '', 800], nodate: [1000, '', '', 100], nov: [500, '2026-11-20', '', 50] };
await T.step(1, async c => {
  if (!S.f0) { S.f0 = await table('CRM-10-before'); c.saw('before: ' + ['2026-12', '2027-01', '2027-02'].map(m => m + ' ' + (S.f0[m] || 0)).join(', ')); }
  if (!S.cust) { const r = await ems.create('Contacts', { 'Name': N.cust }, 'Contacts'); c.saved('customer', r); S.cust = r.rowId; }
  for (const [k, [rev, date, button]] of Object.entries(P)) {
    if (!S[k]) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N[k], 'Contact': N.cust, 'Expected Revenue': rev, ...(date ? { 'Expected Closing': date } : {}), ...(button ? {} : { 'Probability': 10 }) }); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; }
    if (button && !new RegExp(button + '$').test((await g(k, ['Stage'])).Stage)) { await ems.open('Leads', S[k]); await press(c, button); }
  }
  for (const [k, [rev, date, , pro]] of Object.entries(P)) await c.until('Leads', T.need(k), { 'Expected Revenue': rev, 'Expected Closing': date, 'Prorated Revenue': pro }, 60);
}, { limit: 290 });
await T.step(2, async c => {
  let b; for (const t0 = Date.now(); ; await sleep(3000)) { b = await forecast(); if (where(b, N.feb) === 'February 2027' || Date.now() - t0 > 45000) break; } await ems.shot('CRM-10-2-forecast');
  const cols = b.map(x => x.col); c.eq('first column', cols[0], 'Not specified'); const months = cols.slice(1).map(x => Date.parse('1 ' + x)); c.ok('months with their year in time order', months.every((m, i) => !isNaN(m) && (!i || m > months[i - 1])) && cols.slice(1).every(x => /^[A-Z][a-z]+ 20\d\d$/.test(x)), cols.join(' | '));
  for (const [k, col] of [['dec', 'December 2026'], ['jan', 'January 2027'], ['feb', 'February 2027'], ['nodate', 'Not specified'], ['nov', '']]) c.eq(k + ' column', where(b, N[k]), col);
}, { limit: 150 });
await T.step(3, async c => {
  const all = (await forecast()).flatMap(x => x.cards); const dmy = d => d.split('-').reverse().join('/');
  for (const k of ['dec', 'jan', 'feb', 'nodate']) { const [rev, date, , pro] = P[k], t = (all.find(q => q.title === N[k]) || {}).text || ''; const fmt = n => n.toLocaleString('en-US', { minimumFractionDigits: 2 });
    const want = [fmt(pro), fmt(rev), ...(date ? [dmy(date)] : []), 'Boon Hong Chai']; const at = want.map(w => t.indexOf(w)); c.ok(`${k}: prorated, expected, date, salesperson in this order`, at.every((v, i) => v >= 0 && (!i || v > at[i - 1])), t.replace(N[k], '')); }
}, { limit: 120 });
await T.step(4, async c => {
  const t = await table('CRM-10-after'), r = await fromRecords();
  for (const [m, add] of [['2026-12', 1400], ['2027-01', 1600], ['2027-02', 800]]) { const d = Math.round(((t[m] || 0) - (S.f0[m] || 0)) * 100) / 100, same = Math.abs((t[m] || 0) - (r[m] || 0)) < 0.01;
    c.ok(`${m} up by ${add}`, Math.abs(d - add) < 0.01 || (same && d >= add), `up ${d} (${S.f0[m] || 0} to ${t[m]}; records ${r[m]})`); if (Math.abs(d - add) >= 0.01) c.saw(`${m}: others changed deals of this month too; table ${same ? 'equals' : 'differs from'} the records`); }
}, { limit: 150 });

// ═══ part 2
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const g = async (k, f) => api.get('Leads', T.need(k), f);
// the table Forecast by month of the page Pipeline Analysis: {'2026-12': weighted amount}
const table = async shot => { let d; const h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name === 'Forecast by month') d = j.data; } }; ems.page.on('response', h);
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398e292b4a9e0865a703/6b2bab9612653931378f72cc', true); for (let i = 0; i < 90 && !d; i++) { await sleep(700); if (i > 6) { await ems.page.mouse.move(900, 600); await ems.page.mouse.wheel(0, 700); } } await sleep(1000); ems.page.off('response', h); if (!d) throw new Error('the page gave no Forecast by month'); if (shot) await ems.shot(shot);
  const x = Object.values(d.data.x[0])[0], y = d.yaxisList.find(v => v.controlName === 'Prorated Revenue'), row = d.data.data.find(r => r.t_id === y.controlId && !r.summary_col), o = {}; x.forEach((k, i) => { if (k) o[k.slice(-6, -2) + '-' + k.slice(-2)] = num(row.data[i]); }); return o; };
// the same amounts counted from the records
const fromRecords = async () => { const o = {}; for (const r of await api.find('Leads', '', ['Prorated Revenue', 'Expected Closing', 'Active'], { pageSize: 1000 })) { const m = String(r['Expected Closing'] || '').slice(0, 7); if (m && /1|on/.test(r.Active)) o[m] = Math.round(((o[m] || 0) + num(r['Prorated Revenue'])) * 100) / 100; } return o; };
const word = () => T.name('forecast');
// the board Forecast after a search: [{col, cards: [{title, text}]}] in the order of the screen
const forecast = async (find = word()) => { const p = ems.page; await ems.list('Leads', 'Forecast'); await sleep(1000); if (find) { if (!(await p.locator('.inputCon input:visible').count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); } await p.locator('.inputCon input:visible').first().fill(find); await p.keyboard.press('Enter'); } await ems.idle(900, 9000); await sleep(1500);
  const cols = p.locator('.boardDataRecordListWrap'), out = []; for (let k = 0; k < await cols.count(); k++) { const w = cols.nth(k); await w.scrollIntoViewIfNeeded().catch(() => {}); await sleep(600); const t = (await w.locator('.boardTitleWrap').first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim().replace(/ \d+$/, ''); out.push({ col: t, cards: await w.locator('.boardDataRecordItemWrap').evaluateAll(es => es.map(e => ({ title: (e.querySelector('.titleText') || e).getAttribute('title') || '', text: e.innerText.replace(/\s+/g, ' ').trim() }))) }); } return out; };
const where = (b, title) => b.filter(x => x.cards.some(q => q.title === title)).map(x => x.col).join(',');
const stands = async (c, k, col, label, secs = 45) => { let w = ''; for (const t0 = Date.now(); ; await sleep(3000)) { w = where(await forecast(), S.names[k]); if (w === col || Date.now() - t0 > secs * 1000) break; } c.eq(label || `${k} on the board`, w, col); };
// drag the card of a deal into a column, on the board as it is searched
const drag = async (title, fromCol, toCol, find = word()) => { await ems.page.setViewportSize({ width: 2600, height: 1100 }); try { await forecast(find); const p = ems.page, cols = p.locator('.boardDataRecordListWrap'); const col = n => cols.filter({ has: p.locator('.boardTitleWrap', { hasText: new RegExp('^\\s*' + n + '(\\s*\\d+)?\\s*$') }) }).first();
  await col(fromCol).scrollIntoViewIfNeeded(); await sleep(900); const card = p.locator('.boardDataRecordItemWrap').filter({ has: p.locator(`.titleText[title="${title}"]`) }).first(); await card.scrollIntoViewIfNeeded(); await col(toCol).scrollIntoViewIfNeeded(); await sleep(700); const a = await card.boundingBox(), b = await col(toCol).boundingBox(); if (!a || !b) throw new Error('card or column not on the screen'); const x = b.x + b.width / 2, y = b.y + 120;
  await p.mouse.move(a.x + 40, a.y + 15); await p.mouse.down(); for (let i = 1; i <= 20; i++) { await p.mouse.move(a.x + 40 + (x - a.x - 40) * i / 20, a.y + 15 + (y - a.y - 15) * i / 20); await sleep(60); } await sleep(700); await p.mouse.up(); await ems.idle(900, 9000); await sleep(1500); } finally { await ems.page.setViewportSize({ width: 1600, height: 1100 }); } };
S.names = S.names || { cust: T.name('Forecast Customer'), dec: T.name('forecast december'), jan: T.name('forecast january'), feb: T.name('forecast february'), nodate: T.name('forecast no date'), nov: T.name('forecast november'), added: T.name('forecast added'), typed: T.name('forecast typed') }; const N = S.names;
const P = { dec: [2000, '2026-12-31', 'Proposition', 1400], jan: [4000, '2027-01-15', 'Qualified', 1600], feb: [8000, '2027-02-10', '', 800], nodate: [1000, '', '', 100], nov: [500, '2026-11-20', '', 50] };
await T.step(5, async c => {
  if ((await g('jan', ['Expected Closing']))['Expected Closing'] === '2027-01-15') await drag(N.jan, 'January 2027', 'February 2027');
  await c.until('Leads', S.jan, { 'Expected Closing': '2027-02-28' }, 60); await stands(c, 'jan', 'February 2027');
}, { limit: 200 });
await T.step(6, async c => {
  if ((await g('feb', ['Expected Closing']))['Expected Closing'] !== '2027-03-05') { await ems.open('Leads', S.feb); await ems.fill({ 'Expected Closing': '2027-03-05' }); c.saved('date', await ems.save()); }
  await stands(c, 'feb', 'March 2027');
}, { limit: 180 });
await T.step(7, async c => {
  if (!(await g('nodate', ['Expected Closing']))['Expected Closing']) await drag(N.nodate, 'Not specified', 'December 2026');
  await c.until('Leads', S.nodate, { 'Expected Closing': '2026-12-31' }, 60);
  // back: without a search, because the column Not specified of this flow's own deals is gone now
  await drag(N.nodate, 'December 2026', 'Not specified', ''); await c.until('Leads', S.nodate, { 'Expected Closing': '' }, 60); await stands(c, 'nodate', 'Not specified');
}, { limit: 240 });
await T.step(8, async c => {
  const plus = async (k, rev, date) => { if (S[k]) return; await forecast(); const p = ems.page, col = p.locator('.boardDataRecordListWrap').filter({ has: p.locator('.boardTitleWrap', { hasText: /March 2027/ }) }).first(); await col.scrollIntoViewIfNeeded(); await col.locator('.icon-plus:visible, .icon-add:visible').last().click(); await p.locator('.workSheetNewRecord .customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(600, 7000); ems.cur = L.wsMeta('Leads');
    await ems.fill({ 'Opportunity': N[k], 'Expected Revenue': rev, ...(date ? { 'Expected Closing': date } : {}) }); const r = await ems.submit(); c.saved(k, r); S[k] = r.rowId; };
  await plus('added', 600, ''); await c.until('Leads', T.need('added'), { 'Expected Closing': '2027-03-31' }, 60); await stands(c, 'added', 'March 2027');
  await plus('typed', 700, '2027-04-15'); await sleep(20000); await c.rec('Leads', T.need('typed'), { 'Expected Closing': '2027-04-15' }); await stands(c, 'typed', 'April 2027');
}, { limit: 290 });
await T.step(9, async c => {
  if ((await g('dec', ['Expected Closing']))['Expected Closing']) { await ems.open('Leads', S.dec); await ems.fill({ 'Expected Closing': '' }); c.saved('date emptied', await ems.save()); }
  await stands(c, 'dec', 'Not specified');
}, { limit: 180 });
await T.step(10, async c => {
  if ((await g('jan', ['Status'])).Status !== 'Won') { await ems.open('Leads', S.jan); await press(c, 'Won'); }
  await c.until('Leads', S.jan, { 'Status': 'Won', 'Probability': 100, 'Prorated Revenue': 4000 }, 60);
  if ((await g('feb', ['Status'])).Status !== 'Lost') { await ems.open('Leads', S.feb); await press(c, 'Lost'); }
  await c.until('Leads', S.feb, { 'Status': 'Lost' }, 60);
  await stands(c, 'jan', 'February 2027', 'won deal stays'); await stands(c, 'feb', '', 'lost deal gone');
}, { limit: 240 });
await T.step(11, async c => {
  const orders = async () => api.related('Leads', T.need('dec'), 'Orders', ['Number']);
  const b = await forecast(); const p = ems.page, btns = await p.locator('.boardDataRecordItemWrap button, .boardDataRecordItemWrap .customButtonsCon .buttonText, .boardDataRecordItemWrap [class*=Button]').allInnerTexts(); c.ok('no card button called Quotation', !btns.some(x => x.trim() === 'Quotation'), [...new Set(btns.map(x => x.trim()).filter(Boolean))].join(', '));
  if (!(await orders()).length) { const card = p.locator('.boardDataRecordItemWrap').filter({ has: p.locator(`.titleText[title="${N.dec}"]`) }).first(); await card.scrollIntoViewIfNeeded(); await card.getByText('New Quotation', { exact: true }).click(); await sleep(1500);
    const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); if (await w.count()) { c.saw('window: ' + (await w.innerText()).replace(/\s+/g, ' ').slice(0, 150)); await w.locator('button, .Button').filter({ hasNotText: /^\s*(Cancel|Close|No)\s*$/ }).filter({ hasText: /\S/ }).last().click(); } }
  let o = []; for (let t = 0; t < 40 && !o.length; t++) { await sleep(2000); o = await orders(); } await sleep(10000); o = await orders(); c.eq('quotations', o.length, 1); S.order = o[0] && o[0]._rowid;
  await c.until('Orders', T.need('order'), { 'Customer': N.cust, 'Opportunity': N.dec, 'Status': 'Quotation' }, 60); await c.until('Leads', S.dec, { 'Quotations': 1 }, 60);
}, { limit: 240 });
await T.step(12, async c => {
  for (const k of ['dec', 'nodate', 'nov', 'added', 'typed']) { if ((await g(k, ['Status'])).Status !== 'Lost') { await ems.open('Leads', S[k]); await press(c, 'Lost'); } await c.until('Leads', S[k], { 'Status': 'Lost', 'Lost Reason': '' }, 60); }
  const b = await forecast(); const left = b.flatMap(x => x.cards.map(q => q.title)); c.eq('cards of this flow left', left.join(' | '), N.jan);
}, { limit: 290 });
