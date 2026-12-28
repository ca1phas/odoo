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
}, {limit: 420});

// ═══ part 2
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : String(x).trim() === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), N = S.names, YES = /^(on|yes|1)$/i;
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

// ═══ part 3
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : String(x).trim() === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), N = S.names, YES = /^(on|yes|1)$/i;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L), mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x)), told = l => (l || []).map(x => x.split('|')[3].trim()).join(' / ');
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
if (!LIVE) T.skip(4, 'a repeat mails nothing'); else await T.step(4, async c => {      // fails as long as the window opens empty (finding of this flow): the button takes the address of the customer only
  const t = nowS(); await ems.open('POS Orders', T.need('id1')); const p = await ems.press('Send Receipt', {confirm: false}); await sleep(1500); c.saw('window: ' + mask(p.window || '').slice(0, 160)); c.eq('address in the window', own(await ems.value('Email')), 'own address');
  const w = ems.page.locator('.hap-modal:visible, .hap-drawer-content:visible').last(); await w.locator('button').filter({hasText: /^\s*Cancel\s*$/}).last().click(); await sleep(1500); c.eq('windows left open', await ems.page.locator('.fillRecordControls:visible').count(), 0); await sleep(12000);
  c.eq('mails since then', said('6b2b5f4ae4b29d3f7d432251', t, S.o1).length, 0);
}, {limit: 90});
await T.step(5, async c => {
  await Till.open(T.need('till')); const h = await Till.head(); c.ok('the session is open', h.open, JSON.stringify(h).slice(0, 160));
  for (const [k, qty, who, u, tax, total] of [['2', 3, '', 30, 3, 33], ['3', 5, N.tourist, 50, 5, 55], ['4', 1, '', 10, 1, 11]]) {
    if (!S['o' + k]) { if (who) c.eq('customer on the till', await Till.customer(who), who); const r = await Till.sale([[N.candy, qty]], [[N.cash]]); c.ok(`order ${k} is paid`, r.ok, mask(JSON.stringify(r)).slice(0, 200)); c.eq(`total of order ${k} on the till`, r.sums.Total, total); S['o' + k] = r.order; }
    S['id' + k] = S['id' + k] || await Till.order(S['o' + k]); await c.until('POS Orders', S['id' + k], {'Status': 'Paid', 'Untaxed Amount': u, 'Taxes': tax, 'Total': total, 'Customer': who}, 60);
    const v = await api.get('POS Orders', S['id' + k], ['Ticket Code', 'Invoice Status', 'Invoice']); S['code' + k] = v['Ticket Code']; c.ok(`order ${k} has a Ticket Code`, !!v['Ticket Code'], v['Ticket Code']); c.eq(`Invoice Status of order ${k}`, v['Invoice Status'], 'To Invoice'); c.eq(`Invoice of order ${k}`, v.Invoice || '', '');
  }
}, {limit: 220});

// ═══ part 4
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : String(x).trim() === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), N = S.names, YES = /^(on|yes|1)$/i;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L), mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x)), told = l => (l || []).map(x => x.split('|')[3].trim()).join(' / ');
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
// waits for LHDN's answer on an invoice; asks for it with the button when it does not come by itself
const answer = async (c, id, secs = 110) => { const st = async () => (await api.get('Invoices', id, ['MyInvois State']))['MyInvois State'] || ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && !/Invalid|^Valid$|Cancelled|Rejected/.test(await st()); ) await sleep(3000); if (await st() === 'Validation In Progress') { await ems.open('Invoices', id); await press(c, 'Update MyInvois Status'); c.saw('Update MyInvois Status was needed'); await sleep(8000); } return st(); };
const link = async (ws, id, field) => ((await api.related(ws, id, field, [])) || [])[0]?._rowid;
if (!LIVE) T.skip(6, 'a repeat sends nothing to the trial system'); else await T.step(6, async c => {
  await trial(c); if (!S.press6) { await ems.open('POS Orders', T.need('id3')); S.press6 = nowS(); await press(c, 'Invoice'); }
  if (!S.inv3) S.inv3 = await poll(() => link('POS Orders', S.id3, 'Invoice'), v => !!v, 90);
  const v = await c.until('Invoices', T.need('inv3'), {'Type': 'Customer Invoice', 'Status': 'Posted', 'Number': /^INV/, 'Customer / Vendor': N.tourist, 'Untaxed Amount': 50, 'Tax': 5, 'Total': 55, 'Payment Status': 'Paid', 'Amount Due': 0}, 90); S.inv3No = v.Number || (await api.get('Invoices', S.inv3, ['Number'])).Number;
  const l = await poll(async () => said('6b14c4a237de72479df3dff9', S.press6, S.o3), done, 60); c.saw('what Travis is told: ' + told(l));
  c.eq('MyInvois State of the invoice', await answer(c, S.inv3), 'Valid'); const m = String((await api.get('Invoices', S.inv3, ['MyInvois Messages']))['MyInvois Messages'] || ''); if (m) c.saw('MyInvois Messages: ' + m.replace(/\s+/g, ' ').slice(0, 260));
  const d = await api.related('Invoices', S.inv3, 'MyInvois Documents', ['Name', 'MyInvois State', 'MyInvois ID', 'Total']); c.eq('documents of the invoice', d.length, 1); S.doc3 = (d[0] || {})._rowid; await c.rec('MyInvois Documents', T.need('doc3'), {'MyInvois State': 'Valid', 'MyInvois ID': /^[A-Z0-9]{20,}$/, 'Total': 55});
  await c.until('POS Orders', S.id3, {'MyInvois State': 'Valid', 'Invoice': S.inv3No}, 60); c.saw('Invoice Status of the order: ' + (await api.get('POS Orders', S.id3, ['Invoice Status']))['Invoice Status']);
}, {limit: 420});

// ═══ part 5
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : String(x).trim() === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), N = S.names, YES = /^(on|yes|1)$/i;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L), mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x)), told = l => (l || []).map(x => x.split('|')[3].trim()).join(' / ');
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
// waits for LHDN's answer on an invoice; asks for it with the button when it does not come by itself
const answer = async (c, id, secs = 110) => { const st = async () => (await api.get('Invoices', id, ['MyInvois State']))['MyInvois State'] || ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && !/Invalid|^Valid$|Cancelled|Rejected/.test(await st()); ) await sleep(3000); if (await st() === 'Validation In Progress') { await ems.open('Invoices', id); await press(c, 'Update MyInvois Status'); c.saw('Update MyInvois Status was needed'); await sleep(8000); } return st(); };
const link = async (ws, id, field) => ((await api.related(ws, id, field, [])) || [])[0]?._rowid;
if (!LIVE) T.skip(7, 'a repeat sends nothing to the trial system and mails nothing'); else await T.step(7, async c => {
  await trial(c);
  if (!S.req4) {
    await ems.startNew('E-Invoice Requests', 'All requests'); await ems.fill({'Receipt Number': T.need('o4'), 'Receipt Code': T.need('code4'), 'Name': N.code, 'ID Type': 'Business Registration Number', 'ID Number': 'NA', 'Malaysian TIN': 'EI00000000020', 'Email': T.mail, 'Phone': '+6560000003', 'Street': '3 Orchard Road', 'City': 'Singapore', 'ZIP': '238801', 'Country': 'Singapore', 'State': 'Central Singapore'});
    const to = own(await ems.value('Email')); c.eq('address on the request', to, 'own address'); if (to !== 'own address') { await ems.cancelNew(); throw new Error('Not the address allowed: not saved'); } S.press7 = nowS(); const r = await ems.submit(); c.saved('request', r); S.req4 = r.rowId;
  }
  const v = await poll(async () => { const x = await api.get('E-Invoice Requests', S.req4, ['Status', 'Answer', 'Customer', 'Invoice', 'POS Order', 'What the shop has to know']); return x; }, x => x && /Sent|Refused|To look at/.test(x.Status || ''), 180); c.eq('Status of the request', v.Status, 'Sent'); c.eq('Customer', v.Customer, N.code); c.eq('POS Order', v['POS Order'], S.o4); c.saw('Answer: ' + mask(v.Answer || '').slice(0, 220) + (v['What the shop has to know'] ? ' | for the shop: ' + mask(v['What the shop has to know']).slice(0, 200) : ''));
  S.inv4 = S.inv4 || await link('POS Orders', S.id4, 'Invoice'); const g = await c.until('Invoices', T.need('inv4'), {'Status': 'Posted', 'Number': /^INV/, 'Customer / Vendor': N.code, 'Untaxed Amount': 10, 'Tax': 1, 'Total': 11, 'Payment Status': 'Paid', 'MyInvois State': 'Valid'}, 60); S.inv4No = g.Number || (await api.get('Invoices', S.inv4, ['Number'])).Number;
  S.code4C = await link('Invoices', S.inv4, 'Customer / Vendor'); c.eq('Email of the new contact', own((await api.get('Contacts', T.need('code4C'), ['Email'])).Email), 'own address');
  const l = await poll(async () => said('6aed2c1e9ba1780c7247436d', S.press7, S.inv4No), done, 90); c.eq('mails of the invoice', (l || []).filter(x => /Email invoice/.test(x)).length, 1); await c.until('Invoices', S.inv4, {'Sent': YES}, 30); mailed(7, (l || [''])[0].slice(0, 19) || S.press7, 'invoice asked for with the receipt code', `NOCOLY SDN. BHD. Invoice (Ref ${S.inv4No})`, `${S.inv4No.replace(/\//g, '_')}.pdf`, S.inv4No);
  S.doc4 = await link('Invoices', S.inv4, 'MyInvois Documents'); await c.rec('MyInvois Documents', T.need('doc4'), {'MyInvois State': 'Valid', 'MyInvois ID': /^[A-Z0-9]{20,}$/, 'Total': 11}); await c.until('POS Orders', S.id4, {'MyInvois State': 'Valid', 'Invoice': S.inv4No}, 60);
}, {limit: 420});

// ═══ part 6
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : String(x).trim() === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), N = S.names, YES = /^(on|yes|1)$/i;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L), mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x)), told = l => (l || []).map(x => x.split('|')[3].trim()).join(' / ');
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
await T.step(8, async c => {
  await Till.open(T.need('till')); const h = await Till.head(); S.session = S.session || h.session; S.sessionId = S.sessionId || ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': S.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid;
  if ((await api.get('Sessions', T.need('sessionId'), ['Status'])).Status !== 'Closed & Posted') { const r = await Till.closeSession({cash: 221}); c.eq('asked about a difference', r.asked || '', ''); c.has('the till says', r.said || '', `Session ${S.session} is closed.`); await Till.closeWindow(); }
  await c.until('Sessions', S.sessionId, {'Status': 'Closed & Posted', 'Closing Cash Counted': 221, 'Expected Cash in Drawer': 221, 'Closing Difference': 0, 'Orders Count': 4, 'Total Sales': 121}, 120);
  const l = await poll(() => api.related('Sessions', S.sessionId, 'Journal Entries', ['Number', 'Type', 'Status', 'Untaxed Amount', 'Tax', 'Total', 'Journal']), v => v && v.length, 90); await sleep(15000); const e = await api.related('Sessions', S.sessionId, 'Journal Entries', ['Number', 'Type', 'Status', 'Untaxed Amount', 'Tax', 'Total', 'Journal']);
  c.saw('entries: ' + e.map(x => [x.Number, x.Type, x.Status, x.Total, x.Journal].join(' ')).join(' ; ')); const sale = e.filter(x => x.Journal === 'Point of Sale Closing'); c.eq('entries in Point of Sale Closing', sale.length, 1); S.closing = (sale[0] || {})._rowid;
  const items = await poll(() => api.related('Invoices', T.need('closing'), 'Items', ['Account', 'Debit', 'Credit', 'Label']), v => v && v.length, 60); const n = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), sum = (rx, f) => Math.round(items.filter(i => rx.test(i.Account)).reduce((a, i) => a + n(i[f]), 0) * 100) / 100;
  c.saw('items: ' + items.map(i => `${String(i.Account).slice(0, 24)} ${n(i.Debit)}/${n(i.Credit)}`).join(' ; ')); c.eq('sales of orders 1 and 2 (510000)', sum(/^51/, 'Credit') - sum(/^51/, 'Debit'), 50); c.eq('tax of orders 1 and 2 (470200)', sum(/^4702/, 'Credit') - sum(/^4702/, 'Debit'), 5);
}, {limit: 420});

// ═══ part 7
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : String(x).trim() === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), N = S.names, YES = /^(on|yes|1)$/i;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L), mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x)), told = l => (l || []).map(x => x.split('|')[3].trim()).join(' / ');
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
// waits for LHDN's answer on an invoice; asks for it with the button when it does not come by itself
const answer = async (c, id, secs = 110) => { const st = async () => (await api.get('Invoices', id, ['MyInvois State']))['MyInvois State'] || ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && !/Invalid|^Valid$|Cancelled|Rejected/.test(await st()); ) await sleep(3000); if (await st() === 'Validation In Progress') { await ems.open('Invoices', id); await press(c, 'Update MyInvois Status'); c.saw('Update MyInvois Status was needed'); await sleep(8000); } return st(); };
const link = async (ws, id, field) => ((await api.related(ws, id, field, [])) || [])[0]?._rowid;
const CON = '6b1803d5406cffbe8a360e42', docs = () => api.related('POS Configs', S.shop, 'Consolidated Invoices', ['Name', 'Total', 'MyInvois State']);
if (!LIVE) for (const n of [9, 10, 11]) T.skip(n, 'a repeat sends nothing to the trial system'); else {
await T.step(9, async c => {
  await trial(c); if (!S.press9) { c.eq('consolidated documents before', (await docs()).length, 0); await ems.open('POS Configs', T.need('shop')); await ems.press('Consolidate Orders', {confirm: false}); await sleep(1500); await c.form({'Consolidate From': S.month[0], 'Consolidate To': S.month[1]}); S.press9 = nowS(); c.saved('Consolidate Orders', await ems.submit()); }
  const d = await poll(docs, v => v && v.length, 120); c.eq('consolidated documents', (d || []).length, 1); S.cinv = (d || [])[0]?._rowid; const l = await poll(async () => said(CON, S.press9, N.shop), done, 60); c.saw('what Travis is told: ' + told(l));
  const v = await c.until('MyInvois Documents', T.need('cinv'), {'Name': /^CINV\//, 'Is Consolidated Invoice': YES, 'Linked Order Count': 2, 'Total': 55, 'Point of Sale': N.shop}, 90); S.cinvNo = v.Name || (await api.get('MyInvois Documents', S.cinv, ['Name'])).Name; c.has('the answer names it', told(l), S.cinvNo); c.has('the answer says how to go on', told(l), 'Submit To MyInvois');
  const o = await api.related('MyInvois Documents', S.cinv, 'POS Orders', ['Order Reference']); c.eq('orders in it', o.map(x => x['Order Reference']).sort().join(), [S.o1, S.o2].sort().join());
  const y = Number(S.month[0].slice(0, 4)), m = Number(S.month[0].slice(5, 7)), iso = d => d.toISOString().slice(0, 10); await c.until('POS Configs', S.shop, {'Consolidate From': iso(new Date(Date.UTC(y, m, 1))), 'Consolidate To': iso(new Date(Date.UTC(y, m + 1, 0)))}, 60);
}, {limit: 420});
await T.step(10, async c => {
  await trial(c); const st = async () => (await api.get('MyInvois Documents', T.need('cinv'), ['MyInvois State']))['MyInvois State'] || ''; if (!S.press10) { await ems.open('MyInvois Documents', S.cinv); S.press10 = nowS(); await press(c, 'Submit To MyInvois'); }
  for (const t0 = Date.now(); Date.now() - t0 < 70000 && !/Invalid|^Valid$|Cancelled/.test(await st()); ) await sleep(3000); if (!/Invalid|^Valid$/.test(await st())) { await ems.open('MyInvois Documents', S.cinv); await press(c, 'Update Submission Status'); c.saw('Update Submission Status was needed'); }
  await c.until('MyInvois Documents', S.cinv, {'MyInvois State': 'Valid', 'MyInvois ID': /^[A-Z0-9]{20,}$/}, 60); const m = String((await api.get('MyInvois Documents', S.cinv, ['MyInvois Messages']))['MyInvois Messages'] || ''); if (m) c.saw('messages: ' + m.replace(/\s+/g, ' ').slice(0, 260));
  for (const k of ['1', '2']) await c.until('POS Orders', S['id' + k], {'MyInvois State': 'Valid'}, 60);
}, {limit: 420});
await T.step(11, async c => {
  await ems.open('POS Configs', S.shop); await ems.press('Consolidate Orders', {confirm: false}); await sleep(1000); await ems.fill({'Consolidate From': S.month[0], 'Consolidate To': S.month[1]}); const t = nowS(); await ems.submit(); const l = await poll(async () => said(CON, t, N.shop), done, 90); c.eq('what Travis is told', told(l), /nothing to consolidate|no order/i); c.saw('in full: ' + told(l)); c.eq('consolidated documents', (await docs()).length, 1);
}, {limit: 150}); }

// ═══ part 8
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : String(x).trim() === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), N = S.names, YES = /^(on|yes|1)$/i;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L), mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x)), told = l => (l || []).map(x => x.split('|')[3].trim()).join(' / ');
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
// waits for LHDN's answer on an invoice; asks for it with the button when it does not come by itself
const answer = async (c, id, secs = 110) => { const st = async () => (await api.get('Invoices', id, ['MyInvois State']))['MyInvois State'] || ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && !/Invalid|^Valid$|Cancelled|Rejected/.test(await st()); ) await sleep(3000); if (await st() === 'Validation In Progress') { await ems.open('Invoices', id); await press(c, 'Update MyInvois Status'); c.saw('Update MyInvois Status was needed'); await sleep(8000); } return st(); };
const link = async (ws, id, field) => ((await api.related(ws, id, field, [])) || [])[0]?._rowid;
if (!LIVE) T.skip(12, 'a repeat sends nothing to the trial system and mails nothing'); else await T.step(12, async c => {
  await trial(c); S.names = {...S.names, late: T.name('Late Buyer')};
  if (!S.req2) {
    await ems.startNew('E-Invoice Requests', 'All requests'); await ems.fill({'Receipt Number': T.need('o2'), 'Receipt Code': T.need('code2'), 'Name': S.names.late, 'ID Type': 'Business Registration Number', 'ID Number': 'NA', 'Malaysian TIN': 'EI00000000020', 'Email': T.mail, 'Phone': '+6560000004', 'Street': '4 Orchard Road', 'City': 'Singapore', 'ZIP': '238801', 'Country': 'Singapore', 'State': 'Central Singapore'});
    const to = own(await ems.value('Email')); c.eq('address on the request', to, 'own address'); if (to !== 'own address') { await ems.cancelNew(); throw new Error('Not the address allowed: not saved'); } S.press12 = nowS(); const r = await ems.submit(); c.saved('request', r); S.req2 = r.rowId;
  }
  await c.until('E-Invoice Requests', S.req2, {'Status': 'Refused', 'Answer': /already part of a consolidated e-invoice/, 'Invoice': ''}, 120); const l = await poll(async () => said('6b2b5abae4b29d3f7d3f3c38', S.press12).filter(x => x.includes(S.o2) || x.includes(S.names.late)), done, 60); c.eq('mails why not', (l || []).filter(x => /Email why not/.test(x)).length, 1); c.saw('run: ' + (l || []).map(x => x.split('|').slice(0, 3).join('|')).join(' ; ')); mailed(12, S.press12, 'why no e-invoice', `NOCOLY SDN. BHD.: your e-invoice for receipt ${S.o2}`, '', S.o2);
  c.eq('contacts made for the late buyer', (await api.find('Contacts', '', ['Name'], {where: {'Name': S.names.late}, pageSize: 5})).length, 0); c.eq('customer of order 2', (await api.get('POS Orders', S.id2, ['Customer'])).Customer || '', '');
  if (!S.press12b) { await ems.open('POS Orders', T.need('id2')); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.saw('buttons on order 2: ' + b.join(', ')); if (b.includes('Invoice')) { S.press12b = nowS(); const p = await ems.press('Invoice'); c.saw('the press said: ' + [...(p.messages || []), ...(p.errors || [])].join(' ').slice(0, 200)); } else S.press12b = 'not offered'; }
  if (S.press12b !== 'not offered') { const r = await poll(async () => said('6b14c4a237de72479df3dff9', S.press12b, S.o2), done, 60); c.saw('what Travis is told: ' + told(r)); } await sleep(15000);
  const o = await api.get('POS Orders', S.id2, ['Invoice', 'Invoice Status', 'MyInvois State']); c.eq('invoice of order 2', o.Invoice || '', ''); c.eq('MyInvois State of order 2', o['MyInvois State'], 'Valid'); S.inv2 = o.Invoice || '';
}, {limit: 420});

// ═══ part 9
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : String(x).trim() === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), N = S.names, YES = /^(on|yes|1)$/i;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L), mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
process.mainModule.require(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x)), told = l => (l || []).map(x => x.split('|')[3].trim()).join(' / ');
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
// waits for LHDN's answer on an invoice; asks for it with the button when it does not come by itself
const answer = async (c, id, secs = 110) => { const st = async () => (await api.get('Invoices', id, ['MyInvois State']))['MyInvois State'] || ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && !/Invalid|^Valid$|Cancelled|Rejected/.test(await st()); ) await sleep(3000); if (await st() === 'Validation In Progress') { await ems.open('Invoices', id); await press(c, 'Update MyInvois Status'); c.saw('Update MyInvois Status was needed'); await sleep(8000); } return st(); };
const link = async (ws, id, field) => ((await api.related(ws, id, field, [])) || [])[0]?._rowid;
if (!LIVE) T.skip(13, 'a repeat has no consolidated document'); else await T.step(13, async c => {
  await trial(c); if (!S.press13) { await ems.open('MyInvois Documents', T.need('cinv')); const p = await ems.press('Cancel Submission', {confirm: false}); await sleep(1200); c.saw('window: ' + mask(p.window || '').slice(0, 200)); const f = (await ems.page.locator('.hap-modal:visible .customFormItem, .hap-drawer-content:visible .customFormItem').allInnerTexts()).map(x => x.replace(/[*\n]/g, ' ').trim().split('  ')[0].trim()); c.saw('fields: ' + f.join(' | ')); S.reasonField = f.find(x => /reason/i.test(x)); await ems.fill({[T.need('reasonField')]: T.name('wrong day')}); S.press13 = nowS(); c.saved('Cancel Submission', await ems.submit()); }
  await c.until('MyInvois Documents', S.cinv, {'MyInvois State': 'Cancelled'}, 120); for (const k of ['1', '2']) await c.until('POS Orders', S['id' + k], {'MyInvois State': x => !/^Valid$/.test(String(x || ''))}, 90); c.saw('MyInvois State of orders 1 and 2: ' + (await Promise.all(['1', '2'].map(async k => (await api.get('POS Orders', S['id' + k], ['MyInvois State']))['MyInvois State'] || 'empty'))).join(', '));
  for (const k of ['inv3', 'inv4']) await c.rec('Invoices', S[k], {'MyInvois State': 'Valid', 'Status': 'Posted'}); for (const k of ['3', '4']) await c.rec('POS Orders', S['id' + k], {'MyInvois State': 'Valid'});
}, {limit: 420});
await T.step(14, async c => {
  const since = String((await api.get('POS Configs', T.need('shop'), ['Creation Time']))['Creation Time']).slice(0, 19), runs = [], out = [];
  for (const [wf, step, titles] of [['6b2b5f4ae4b29d3f7d432251', /Email the receipt/, [S.o1]], ['6b2b5abae4b29d3f7d3f3c38', /Email why not|Email that it takes longer/, [S.o2, S.o4]], ['6b2b5bb9fde3866cd8efca16', /Email that it takes longer/, [S.inv3No, S.inv4No]], ['6aed2c1e9ba1780c7247436d', /Email invoice/, [S.inv3No, S.inv4No]], ['6b14c4a237de72479df3dff9', /^$/, [S.o2, S.o3]], ['6b1803d5406cffbe8a360e42', /^$/, [N.shop]], ['6aec59f18f86b286568795b3', /^$/, [S.cinvNo]], ['6aec5ae21dea6a7784fcf005', /^$/, [S.cinvNo]]])
    for (const t of titles.filter(Boolean)) for (const l of said(wf, since, t)) { runs.push(l); if (step.test(l)) out.push(l.split('|').slice(0, 3).map(x => x.trim()).join(' ')); }
  c.saw('mails: ' + out.join(' ; ')); c.eq('mails', out.length, LIVE ? 3 : 0); c.eq('failed or stopped runs', runs.filter(l => /\| (failed|stopped) \|/.test(l)).length, 0);
  if (LIVE) { await c.rec('MyInvois Documents', S.doc3, {'MyInvois State': 'Valid', 'Total': 55}); await c.rec('MyInvois Documents', S.doc4, {'MyInvois State': 'Valid', 'Total': 11}); await c.rec('MyInvois Documents', S.cinv, {'MyInvois State': 'Cancelled', 'Total': 55}); }
}, {limit: 120});
