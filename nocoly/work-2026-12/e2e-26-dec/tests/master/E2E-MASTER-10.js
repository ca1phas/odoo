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
const A = T.from('E2E-MASTER-01'), M = A.names, N = S.names, p = ems.page, C9 = T.from('E2E-MASTER-09');
const cp = process.getBuiltinModule('child_process');
const nowApp = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const said = async since => { let o = ''; for (let i = 0; i < 12; i++) { await sleep(5000); o = cp.execFileSync('python3', [path.join(L.ROOT, 'said.py'), '--wf', '6b2b1fbafde3866cd8b28399', '--since', since], {cwd: L.ROOT}).toString(); if (/(done|passed|completed|fail|stop)/i.test(o) && o.trim().split('\n').length) break; } return o.replace(/\s+/g, ' ').slice(0, 500); };
const bulk = async (c, ids, dest, anyway) => { await ems.list('Contacts', 'Contacts'); await ems.listRows(M.co.match(/^TEST \S+ \S+/)[0]); await sleep(1500);
  for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(300); }
  c.eq('rows ticked', (await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1], ids.length);
  await p.locator('.customButtonsCon:visible').last().getByText('Merge Contacts', {exact: true}).first().click(); const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({timeout: 8000}); await sleep(1500);
  await ems.fill({'Destination Contact': dest, ...(anyway ? {'Merge Anyway': 'on'} : {})}, {ws: 'Contacts'}); await sleep(800); const since = nowApp(); await w.locator('button').filter({hasText: /\S/}).filter({hasNotText: /^\s*(Cancel|Close)\s*$/}).last().click(); for (let t = 0; t < 40 && await w.isVisible().catch(() => false); t++) await sleep(250); return since; };
const one = async (c, id, dest, anyway, destId) => { c.saw('no single-record button (worksheets/45-buttons.md) and none for one ticked row: the contact and the destination are ticked together'); return bulk(c, [id, destId], dest, anyway); };
const active = async (c, label, ids) => { for (const id of ids) await c.rec('Contacts', id, {'Active': /^(1|on|true|yes)$/i}); };
await T.step(3, async c => {
  const ids = [A.co, T.need('retail'), T.need('trading'), C9.cahaya]; const since = await bulk(c, ids, M.co); const t = await said(since); c.ok('message: at most 3', /at most 3/i.test(t), t);
  await sleep(10000); await active(c, 'all four', ids);
}, {limit: 200});
await T.step(4, async c => {
  const since = await one(c, T.need('farid'), N.retail, false, S.retail); const t = await said(since); c.ok('message: its own company', /belongs to/i.test(t) && /cannot be merged with the company it belongs to/i.test(t), t);
  await active(c, 'farid', [S.farid, S.retail]);
});
await T.step(5, async c => {
  const since = await one(c, T.need('trading'), M.co, false, A.co); const t = await said(since); c.ok('message: other Tax ID, 1 posted document', /Tax ID/i.test(t) && /1 posted document/i.test(t) && /Merge Anyway/i.test(t) && t.includes(M.co), t);
  await active(c, 'trading', [S.trading]);
});
