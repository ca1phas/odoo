// ═══ part 1
const A = T.from('E2E-MASTER-01'), M = A.names;
S.names = S.names || {retail: T.name('Harmoni Retail'), trading: T.name('Harmoni Trading'), farid: T.name('Farid'), goods: T.name('merge goods'), ref: T.name('retail enquiry')}; const N = S.names;
S.tin4 = S.tin4 || 'C' + T.code('tin4', 11, '0123456789');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const has = w => v => String(v).includes(w);
await T.step(1, async c => {
  const k = await api.get('Contacts', A.co, ['Tax ID', 'Company ID']); const tin = k['Tax ID'], co = k['Company ID']; const t2 = 'c' + tin.slice(1, 5) + '-' + tin.slice(5), c2 = co.slice(0, 6) + ' ' + co.slice(6); c.saw(`kept ${tin} / ${co}; typed ${t2} / ${c2}`);
  if (!S.retail) { const r = await ems.create('Contacts', {'Name': N.retail, 'Tax ID': t2, 'Company ID': c2, 'Website': 'www.harmoni.example', 'Tags': [M.seg]}, 'Contacts'); c.saved('retail', r); S.retail = r.rowId; }
  if (!S.farid) { await ems.open('Contacts', T.need('retail')); await ems.tab('Contacts'); const r = await ems.addRow('Contacts', {'Name': N.farid}); c.saved('farid', r); S.farid = r.rowId; }
  await c.until('Contacts', S.retail, {'Same Tax ID': has(M.co), 'Same Company ID': has(M.co)}, 90);
  await c.until('Contacts', A.co, {'Same Tax ID': has(N.retail), 'Same Company ID': has(N.retail)}, 90);
  for (const [id, other] of [[S.retail, M.co], [A.co, N.retail]]) { await ems.open('Contacts', id); const t = await page.locator('body').innerText(); c.ok('notice on screen naming ' + other, /another contact/i.test(t) && /Same Tax ID/.test(t) && /Same Company ID/.test(t) && t.includes(other), (t.match(/[^\n]*another contact[^\n]*/i) || ['no notice'])[0]); await ems.discard().catch(() => {}); }
}, {limit: 240});
await T.step(2, async c => {
  if (!S.goods) { const r = await ems.create('Products', {'Name': N.goods, 'Unit': 'Units', 'Sales Price': 100}, 'Products'); c.saved('goods', r); S.goods = r.rowId; }
  await c.lines('Products', T.need('goods'), 'Variants', [{'Product': N.goods}], {secs: 60});
  if (!S.so) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.retail, 'Customer Reference': N.ref}); await sleep(2000); await ems.addRow('Order Lines', {'Product': N.goods, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S.so = r.rowId; }
  if (!S.trading) { const r = await ems.create('Contacts', {'Name': N.trading, 'Tax ID': S.tin4, 'Email': 'trading@example.com'}, 'Contacts'); c.saved('trading', r); S.trading = r.rowId; await sleep(4000); }
  if (!S.inv) { await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': N.trading}); await sleep(2000); await ems.addRow('Lines', {'Product': N.goods, 'Quantity': 1, 'Unit Price': 100}); const r = await ems.submit(); c.saved('invoice', r); S.inv = r.rowId; }
  await c.until('Invoices', T.need('inv'), {'Total': 100}, 75);
  if ((await api.get('Invoices', S.inv, ['Status'])).Status === 'Draft') { await ems.open('Invoices', S.inv); await press(c, 'Confirm'); }
  await c.until('Invoices', S.inv, {'Status': 'Posted', 'Total': 100}, 90);
  await c.until('Contacts', S.trading, {'Total Invoiced': 100}, 90);
  await ems.open('Contacts', S.trading); let tab = true; try { await ems.tab('Invoices'); } catch (e) { tab = false; } c.ok('tab Invoices', tab, 'no tab'); await ems.discard().catch(() => {});
}, {limit: 240});

// ═══ part 2
const sh = async args => (await new Promise((ok, no) => process.getBuiltinModule('child_process').execFile('python3', args, {cwd: L.ROOT, maxBuffer: 3e7}, (e, o) => e ? no(e) : ok(o))));      // never blocks the browser's own loop
const A = T.from('E2E-MASTER-01'), M = A.names, N = S.names, p = ems.page, C9 = T.from('E2E-MASTER-09');
const cp = process.getBuiltinModule('child_process');
const nowApp = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (since, who) => { let o = []; for (let i = 0; i < 14; i++) { await sleep(5000); o = (await sh([path.join(L.ROOT, 'said.py'), '--wf', '6b2b1fbafde3866cd8b28399', '--since', since])).toString().split('\n').filter(x => x.includes('|') && (!who || x.includes(who))); if (o.length) break; } return o.join(' / ').replace(/\s+/g, ' ').slice(-500); };
const bulk = async (c, ids, dest, anyway) => { await ems.list('Contacts', 'Contacts'); // the list is long: search with the words that the names to tick have in common (ticks are lost by a new search), so all stand on the first page
  const nm = []; for (const id of ids) nm.push(String((await api.get('Contacts', id, ['Name'])).Name)); let word = nm[0]; for (const n of nm) while (!n.startsWith(word)) word = word.slice(0, -1); await ems.listRows(word.trim()); await sleep(1500);
  const tick = async () => { for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } await sleep(1000); return Number((await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1] || 0); };
  if (await tick() !== ids.length) await tick();   // rows ticked before stay ticked: a second pass ticks them again
  c.eq('rows ticked', (await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1], ids.length);
  await p.locator('.customButtonsCon:visible').last().getByText('Merge Contacts', {exact: true}).first().click(); const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({timeout: 8000}); await sleep(1500);
  const what = {'Destination Contact': dest, ...(anyway ? {'Merge Anyway': 'on'} : {})}; await ems.fill(what, {ws: 'Contacts'}).catch(async e => { c.saw('destination not offered at the first try'); await ems.closePop(); await sleep(8000); await ems.fill(what, {ws: 'Contacts'}); }); await sleep(800); const since = nowApp(); await w.locator('button').filter({hasText: /\S/}).filter({hasNotText: /^\s*(Cancel|Close)\s*$/}).last().click(); for (let t = 0; t < 40 && await w.isVisible().catch(() => false); t++) await sleep(250); return since; };
const one = async (c, id, dest, anyway, destId) => { c.saw('no single-record button (worksheets/45-buttons.md) and none for one ticked row: the contact and the destination are ticked together'); return bulk(c, [id, destId], dest, anyway); };
const active = async (c, label, ids) => { for (const id of ids) await c.rec('Contacts', id, {'Active': /^(1|on|true|yes)$/i}); };
await T.step(3, async c => {
  const ids = [A.co, T.need('retail'), T.need('trading'), C9.cahaya]; const since = await bulk(c, ids, M.co); const t = await said(since); c.ok('message: at most 3', /at most 3/i.test(t), t);
  await sleep(10000); await active(c, 'all four', ids);
}, {limit: 200});
await T.step(4, async c => {
  const since = await one(c, T.need('farid'), N.retail, false, S.retail); const t = await said(since, N.farid); c.ok('message: its own company', /belongs to/i.test(t) && /cannot be merged with the company it belongs to/i.test(t), t);
  await active(c, 'farid', [S.farid, S.retail]);
});
await T.step(5, async c => {
  const since = await one(c, T.need('trading'), M.co, false, A.co); const t = await said(since, N.trading); c.ok('message: other Tax ID, 1 posted document', /Tax ID/i.test(t) && /1 posted document/i.test(t) && /Merge Anyway/i.test(t) && t.includes(M.co), t);
  await active(c, 'trading', [S.trading]);
});

// ═══ part 3
const sh = async args => (await new Promise((ok, no) => process.getBuiltinModule('child_process').execFile('python3', args, {cwd: L.ROOT, maxBuffer: 3e7}, (e, o) => e ? no(e) : ok(o))));      // never blocks the browser's own loop
const A = T.from('E2E-MASTER-01'), M = A.names, N = S.names, p = ems.page, C9 = T.from('E2E-MASTER-09');
const cp = process.getBuiltinModule('child_process');
const nowApp = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = async (since, who) => { let o = []; for (let i = 0; i < 14; i++) { await sleep(5000); o = (await sh([path.join(L.ROOT, 'said.py'), '--wf', '6b2b1fbafde3866cd8b28399', '--since', since])).toString().split('\n').filter(x => x.includes('|') && (!who || x.includes(who))); if (o.length) break; } return o.join(' / ').replace(/\s+/g, ' ').slice(-500); };
const bulk = async (c, ids, dest, anyway) => { await ems.list('Contacts', 'Contacts'); // the list is long: search with the words that the names to tick have in common (ticks are lost by a new search), so all stand on the first page
  const nm = []; for (const id of ids) nm.push(String((await api.get('Contacts', id, ['Name'])).Name)); let word = nm[0]; for (const n of nm) while (!n.startsWith(word)) word = word.slice(0, -1); await ems.listRows(word.trim()); await sleep(1500);
  const tick = async () => { for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } await sleep(1000); return Number((await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1] || 0); };
  if (await tick() !== ids.length) await tick();   // rows ticked before stay ticked: a second pass ticks them again
  c.eq('rows ticked', (await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1], ids.length);
  await p.locator('.customButtonsCon:visible').last().getByText('Merge Contacts', {exact: true}).first().click(); const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({timeout: 8000}); await sleep(1500);
  const what = {'Destination Contact': dest, ...(anyway ? {'Merge Anyway': 'on'} : {})}; await ems.fill(what, {ws: 'Contacts'}).catch(async e => { c.saw('destination not offered at the first try'); await ems.closePop(); await sleep(8000); await ems.fill(what, {ws: 'Contacts'}); }); await sleep(800); const since = nowApp(); await w.locator('button').filter({hasText: /\S/}).filter({hasNotText: /^\s*(Cancel|Close)\s*$/}).last().click(); for (let t = 0; t < 40 && await w.isVisible().catch(() => false); t++) await sleep(250); return since; };
const one = async (c, id, dest, anyway, destId) => { c.saw('no single-record button (worksheets/45-buttons.md) and none for one ticked row: the contact and the destination are ticked together'); return bulk(c, [id, destId], dest, anyway); };
const active = async (c, label, ids) => { for (const id of ids) await c.rec('Contacts', id, {'Active': /^(1|on|true|yes)$/i}); };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const off = v => !v || /^(0|off|false)$/i.test(String(v));
await T.step(6, async c => {
  const before = await api.get('Contacts', A.co, ['Name', 'Street', 'Tax ID', 'Company ID', 'Email']); S.keep = S.keep || before;
  if (!off((await api.get('Contacts', T.need('retail'), ['Active'])).Active)) { const since = await bulk(c, [A.co, S.retail], M.co); c.saw(await said(since, N.retail)); }
  await c.until('Contacts', S.retail, {'Active': off, 'Merged Into': v => String(v).includes(M.co), 'Merged On': v => !!v, 'Merged By': /Boon Hong Chai/}, 90);
  await c.until('Contacts', T.need('farid'), {'Company': M.co}, 75);
  await c.until('Contacts', A.co, {'Tags': v => String(v).includes(M.seg + ' /') && String(v).replace(M.seg + ' /', '').includes(M.seg), 'Name': S.keep.Name, 'Street': S.keep.Street, 'Tax ID': S.keep['Tax ID'], 'Company ID': S.keep['Company ID'], 'Same Tax ID': '', 'Same Company ID': ''}, 75);
  const mc = JSON.stringify(await api.related('Contacts', A.co, 'Merged Contacts', ['Display Name'])); c.ok('listed under Merged Contacts', mc.includes(N.retail), mc.slice(0, 200));
  await c.until('Orders', T.need('so'), {'Customer': M.co}, 60);
  await ems.open('Contacts', A.co); const t = await page.locator('body').innerText(); c.ok('notice gone', !/another contact/i.test(t), (t.match(/[^\n]*another contact[^\n]*/i) || ['gone'])[0]); await ems.discard().catch(() => {});
}, {limit: 240});
await T.step(7, async c => {
  await ems.startNew('Orders', 'Quotations & Orders'); ems.pickWait = 6000; const o = await Till.offers('Customer', N.retail); ems.pickWait = 25000; c.ok('not offered as customer', !JSON.stringify(o).includes(N.retail), JSON.stringify(o).slice(0, 200)); await ems.cancelNew();
  await ems.open('Contacts', T.need('retail'), 'Archived'); const b = (await ems.buttons()).map(x => x.name); c.ok('no Merge Contacts on the archived contact', !b.includes('Merge Contacts'), b.join(', ')); await ems.discard().catch(() => {});
});
await T.step(8, async c => {
  if (S.total0 === undefined) S.total0 = num((await api.get('Contacts', A.co, ['Total Invoiced']))['Total Invoiced']); const keep = await api.get('Contacts', A.co, ['Email', 'Tax ID']);
  if (!off((await api.get('Contacts', T.need('trading'), ['Active'])).Active)) { const since = await bulk(c, [A.co, S.trading], M.co, true); c.saw(await said(since, N.trading)); }
  await c.until('Contacts', S.trading, {'Active': off, 'Merged Into': v => String(v).includes(M.co)}, 90);
  await c.until('Invoices', T.need('inv'), {'Customer / Vendor': M.co}, 90);
  const it = await api.related('Invoices', S.inv, 'Items', []); const who = []; for (const r of it) who.push((await api.get('Journal Items', r._rowid, ['Partner'])).Partner); c.ok('journal items name the kept contact', who.length >= 2 && who.every(w => w === M.co), who.join(' | '));
  await c.until('Contacts', A.co, {'Total Invoiced': S.total0 + 100, 'Email': keep.Email, 'Tax ID': keep['Tax ID']}, 90);
}, {limit: 240});
