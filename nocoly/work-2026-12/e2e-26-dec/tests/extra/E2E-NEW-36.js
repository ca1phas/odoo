// ═══ part 1
// a replay (LIVE = false) sells the same four orders, sends nothing and leaves out steps 4, 6, 7 and 9 to 13
S.names = S.names || {journal: T.name('mail till cash'), cash: T.name('mail cash'), walkin: T.name('Mail Walk-in'), candy: T.name('till candy'), shop: T.name('mail shop'), till: T.name('mail till'), tourist: T.name('Till Tourist'), code: T.name('Code Customer')}; const N = S.names, CO = 'NOCOLY SDN. BHD.';
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
await T.step(1, async c => {
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3803234ba14d93baa895/6ad9c65c896daf6969eec759'); const row = ems.page.locator('body'); let t = ''; for (let i = 0; i < 40; i++) { t = (await row.innerText()).replace(/\s+/g, ' '); if (/NOCOLY SDN\. BHD\. NOCOLY SDN\. BHD\. (Pre-Production|Production)/.test(t)) break; await sleep(1000); }
  c.eq('the page MyInvois Setup says', (t.match(/NOCOLY SDN\. BHD\. NOCOLY SDN\. BHD\. (Pre-Production|Production)/) || [])[1] || 'nothing', 'Pre-Production');
  const r = await api.find('Companies', '', ['Company Name', 'MyInvois mode'], {pageSize: 5}); c.eq('companies', r.length, 1); c.eq('MyInvois mode', r[0]['MyInvois mode'], 'Pre-Production'); S.trial = r[0]['MyInvois mode'] === 'Pre-Production';
}, {limit: 90});
if (!S.trial) throw new Error('The company does not stand on Pre-Production: the flow stops here');
await T.step(2, async c => {
  const make = async (key, ws, v, view) => { if (S[key]) return; const r = await Till.make(ws, v, view); c.saved(key, r); S[key] = r.rowId; };
  await make('journal', 'Journals', {'Journal Name': N.journal, 'Type': 'Cash', 'Sequence Prefix': 'M' + T.code('pfx', 4), 'Default Account': '210201 Cash', 'Suspense Account': '210400 Bank Suspense Account', 'Profit Account': '999001 Cash Difference Gain', 'Loss Account': '999002 Cash Difference Loss'}, 'Journals');
  await make('cash', 'POS Payment Methods', {'Method Name': N.cash, 'Payment Type': 'Cash', 'Company': CO, 'Journal': N.journal}, 'All');
  await make('walkin', 'Contacts', {'Name': N.walkin, 'Country': 'Malaysia'}, 'Contacts');
  await make('candy', 'Products', {'Name': N.candy, 'Track Inventory': 'off', 'Sales Price': 10, 'Sales Taxes': '10% G', 'Available in POS': 'on', 'Malaysian classification code': '(022) Others'}, 'Products');
  await make('tourist', 'Contacts', {'Name': N.tourist, 'Phone': '+6560000001', 'Street': '1 Orchard Road', 'City': 'Singapore', 'ZIP': '238801', 'Country': 'Singapore', 'State': 'Central Singapore', 'ID Type': 'Business Registration Number', 'ID Number': 'NA', 'Malaysian TIN': 'EI00000000020'}, 'Contacts');
  if (!S.shop) { await Till.fresh('POS Configs', 'All'); await ems.fill({'Point of Sale Name': N.shop, 'Company': CO, 'Sales Journal': 'Sales', 'Closing Journal': 'Point of Sale Closing', 'Operation Type': 'Shah Alam: Deliveries', 'Default Customer': N.walkin}); await Till.choose('Payment Methods', [N.cash]); const r = await ems.submit(); c.saved('shop', r); S.shop = r.rowId; }
  await make('till', 'POS Terminals', {'Terminal Name': N.till, 'POS Configuration': N.shop}, 'All');
  const last = new Date(Date.UTC(Number(T.day().slice(0, 4)), Number(T.day().slice(5, 7)), 0)).toISOString().slice(0, 10); S.month = [T.day().slice(0, 8) + '01', last];
  await c.until('POS Configs', S.shop, {'Consolidate From': S.month[0], 'Consolidate To': S.month[1], 'Sales Journal': 'Sales', 'Closing Journal': 'Point of Sale Closing', 'Default Customer': N.walkin}, 60); await c.lines('POS Configs', S.shop, 'Payment Methods', [{'Method Name': N.cash}], {secs: 20});
  await c.rec('Products', S.candy, {'Product Type': 'Goods', 'Track Inventory': 'off', 'Sales Price': 10, 'Sales Taxes': '10% G', 'Available in POS': 'on'}); await c.rec('Contacts', S.walkin, {'Email': ''}); await c.rec('Contacts', S.tourist, {'Email': '', 'Malaysian TIN': 'EI00000000020', 'ID Number': 'NA', 'Fiscal Position': ''});
}, {limit: 235});

// ═══ part 2
const LIVE = !T.round && T.run === 1, own = x => !x ? 'empty' : String(x).trim() === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), N = S.names, YES = /^(on|yes|1)$/i;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L), mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x)), told = l => (l || []).map(x => x.split('|')[3].trim()).join(' / ');
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
await T.step(3, async c => {
  await Till.open(T.need('till')); let h = await Till.head(); if (!h.open) { const o = await Till.openSession({cash: 100}); c.saw('session: ' + mask(o.said || '')); h = await Till.head(); } c.ok('the session is open', h.open, JSON.stringify(h).slice(0, 200));
  if (!S.o1) { await Till.tap(N.candy, 2); const s = await Till.sums(); c.eq('Untaxed on the till', s.Untaxed, 20); c.eq('Tax on the till', s['10% G'], 2); c.eq('Total on the till', s.Total, 22); await Till.pay([[N.cash]]); const r = await Till.validate(); c.ok('order 1 is paid', r.ok, mask(JSON.stringify(r)).slice(0, 200)); S.o1 = r.order; }
  if (LIVE && !S.sent3) {
    const box = Till.frame().locator('input[placeholder="Email address"]'); await box.fill(T.mail); await sleep(400); const to = own(await box.inputValue()); c.eq('address typed on the receipt', to, 'own address'); if (to !== 'own address') throw new Error('Not the address allowed: nothing was sent');
    S.sent3 = nowS(); await Till.frame().locator('button', {hasText: /Send/}).last().click(); const t = await Till.wait(async () => { const x = await Till.say(); return /was (not )?emailed to/.test(x) && x; }, 90, 'the answer about the receipt'); c.has('what the till says', mask(t), 'The receipt was emailed to [own address].');
  }
  S.id1 = S.id1 || await Till.order(T.need('o1')); await c.until('POS Orders', S.id1, {'Status': 'Paid', 'Untaxed Amount': 20, 'Taxes': 2, 'Total': 22, 'Receipt Sent': LIVE ? YES : x => !YES.test(String(x))}, 60); c.eq('Email on the order', own((await api.get('POS Orders', S.id1, ['Email'])).Email), LIVE ? 'own address' : 'empty');
  if (LIVE) { const l = await poll(async () => said('6b2b5f4ae4b29d3f7d432251', S.sent3, S.o1), done, 60); c.eq('mails of the receipt', (l || []).filter(x => /Email the receipt/.test(x)).length, 1); mailed(3, S.sent3, 'till receipt', `Receipt ${S.o1}`, `Receipt ${S.o1}.pdf`, S.o1); }
  if ((await Till.screen()) === 'receipt') await Till.next();
}, {limit: 200});
