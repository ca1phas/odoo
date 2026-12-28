// ═══ part 1
// a replay (LIVE = false) leaves the customer without an address: then the app says each time that nothing was sent, and the figures stay the same
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', today = T.day(0);
S.names = S.names || {payer: T.name('Late Payer'), advice: T.name('advice hour'), paper: T.name('Paper Customer')}; const N = S.names;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
await T.step(1, async c => {
  if (!S.advice) { const r = await ems.create('Products', {'Name': N.advice, 'Product Type': 'Service', 'Sales': 'on', 'Unit': 'Units', 'Sales Price': 1000, 'Sales Taxes': '8% S', 'Invoicing Policy': 'Ordered quantities'}, 'Products'); c.saved('product', r); S.advice = r.rowId; }
  if (!S.payer) { const r = await ems.create('Contacts', {'Name': N.payer, 'Country': 'Malaysia', ...(LIVE ? {'Email': T.mail} : {}), 'Customer Payment Terms': '30 Days'}, 'Contacts'); c.saved('customer', r); S.payer = r.rowId; }
  await c.rec('Products', S.advice, {'Sales Price': 1000, 'Sales Taxes': '8% S', 'Product Type': 'Service'}); await c.rec('Contacts', S.payer, {'Name': N.payer, 'Customer Payment Terms': '30 Days'});
  c.eq('Email of the customer', own((await api.get('Contacts', S.payer, ['Email'])).Email), LIVE ? 'own address' : 'empty');
  c.eq('contacts under the customer', (await api.related('Contacts', S.payer, 'Contacts', ['Name'])).length, 0);
  await c.lines('Products', S.advice, 'Variants', [{'Product': N.advice}], {secs: 60});
}, {limit: 200});
await T.step(2, async c => {
  if (!S.a) { await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Customer / Vendor': N.payer, 'Invoice Date': today}); await ems.addRow('Lines', {'Product': N.advice, 'Quantity': 1}); const r = await ems.submit(); c.saved('invoice A', r); S.a = r.rowId; }
  await c.until('Invoices', S.a, {'Type': 'Customer Invoice', 'Untaxed Amount': 1000, 'Tax': 80, 'Total': 1080}, 60);
  if ((await api.get('Invoices', S.a, ['Status'])).Status !== 'Posted') { await ems.open('Invoices', S.a, 'Invoices'); await press(c, 'Confirm'); }
  const v = await c.until('Invoices', S.a, {'Status': 'Posted', 'Number': /^INV/, 'Due Date': T.day(30), 'Payment Status': 'Not Paid', 'Amount Due': 1080}, 90); S.aNo = v.Number || (await api.get('Invoices', S.a, ['Number'])).Number;
  await c.rec('Invoices', S.a, {'Sent': x => !/^(yes|on|1|true)/i.test(String(x))});
}, {limit: 240});

// ═══ part 2
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), N = S.names, cp = process.getBuiltinModule('child_process');
const ran = (wf, title, since) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => l.includes(title));
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11), kind, subject, attachment, record}) + '\n'); } };
// Print › <label> on the open record → the text of the Word file behind it (the PDF of the mail is made from the same template)
const printed = async (label, name) => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(3000); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${name}.docx`; await (await w).saveAs(f);
    return cp.execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
const dmy = d => d.split('-').reverse().join('/');
await T.step(3, async c => {
  const to = own((await api.get('Contacts', T.need('payer'), ['Email'])).Email), kids = (await api.related('Contacts', S.payer, 'Contacts', ['Name'])).length;
  c.eq('recipient (Email of the customer)', to, LIVE ? 'own address' : 'empty'); c.eq('other contacts under the customer', kids, 0);
  if (to !== (LIVE ? 'own address' : 'empty') || kids) throw new Error('The recipient is not the one allowed: Send was not pressed');
  if (!S.sentA) {
    await ems.open('Invoices', T.need('a'), 'Invoices'); c.eq('customer on the invoice', await ems.value('Customer / Vendor'), N.payer);
    const p = await ems.press('Send', {confirm: false}), w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); c.has('the question', p.window || '', 'Email this document to the customer, with the PDF attached?');
    S.sentA = now(); await w.locator('button').filter({hasText: /^\s*Send\s*$/}).last().dblclick({delay: 30}); await ems.idle(1500, 15000);
  }
  await c.until('Invoices', S.a, {'Sent': LIVE ? /^(on|yes|1)$/i : x => !/^(on|yes|1)$/i.test(String(x))}, 90);
  await sleep(20000);      // time for a second mail, if the double click made one
  const press = ran('6ab5c2d894093ab76b051810', S.aNo, S.sentA), sub = ran('6aed2c1e9ba1780c7247436d', S.aNo, S.sentA), out = sub.filter(l => /Email invoice/.test(l) && / \| done \|/.test(l));
  c.saw(`presses that reached the app: ${press.length}, stopped as a second click: ${press.filter(l => /the first one does it/.test(l)).length}`); c.eq('mails of the invoice', out.length, LIVE ? 1 : 0); c.eq('failed or stopped runs', [...press, ...sub].filter(l => / \| (failed|stopped) \|/.test(l)).length, 0);
  if (LIVE) mailed(3, S.sentA, 'invoice', `NOCOLY SDN. BHD. Invoice (Ref ${S.aNo})`, `${S.aNo.replace(/\//g, '_')}.pdf`, S.aNo);
}, {limit: 200});

// ═══ part 3
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), N = S.names, cp = process.getBuiltinModule('child_process'), today = T.day(0);
const ran = (wf, title, since) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => l.includes(title));
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' '), YES = /^(on|yes|1)$/i;
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11), kind, subject, attachment, record}) + '\n'); } };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const answer = async label => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.locator('button').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).last().click(); await ems.idle(1500, 15000); };      // ends a window that only asks a question
const allowed = async c => { const to = own((await api.get('Contacts', T.need('payer'), ['Email'])).Email); c.eq('recipient (Email of the customer)', to, LIVE ? 'own address' : 'empty'); if (to !== (LIVE ? 'own address' : 'empty')) throw new Error('The recipient is not the one allowed: nothing was sent'); };
await T.step(4, async c => {
  if ((await api.get('Invoices', T.need('a'), ['Payment Status']))['Payment Status'] === 'Not Paid') { await ems.open('Invoices', S.a, 'Invoices'); await press(c, 'Pay', {fill: {'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': 500, 'Payment Date': today}}); }
  await c.until('Invoices', S.a, {'Payment Status': 'Partially Paid', 'Amount Due': 580}, 120);
  if (!S.pay) S.pay = ((await poll(() => api.related('Invoices', S.a, 'Payments', ['Number'])))[0] || {})._rowid;
  const v = await c.until('Payments', T.need('pay'), {'Amount': 500, 'Status': 'Paid', 'Payment Type': 'Receive', 'Customer/Vendor': N.payer, 'Receipt Sent': x => !YES.test(String(x))}, 60); S.payNo = v.Number || (await api.get('Payments', S.pay, ['Number'])).Number;
  await allowed(c);
  if (!S.sentR) {
    await ems.open('Payments', S.pay); c.eq('customer on the payment', await ems.value('Customer/Vendor'), N.payer);
    const p = await ems.press('Send Receipt', {confirm: false}); c.has('the question', p.window || '', 'Email the receipt of this payment to the customer or vendor, with the PDF attached?');
    S.sentR = now(); await answer('Send');
  }
  await c.until('Payments', S.pay, {'Receipt Sent': LIVE ? YES : x => !YES.test(String(x))}, 90);
  const r = await poll(async () => ran('6b2abf4abecccd95cfb2c1fa', S.payNo, S.sentR), l => l && l.some(x => /\| done \|/.test(x)), 60); c.eq('runs of Send Receipt', r.length, 1); c.eq('mails of the receipt', r.filter(l => /Email the receipt/.test(l) && /\| done \|/.test(l)).length, LIVE ? 1 : 0);
  if (LIVE) mailed(4, S.sentR, 'payment receipt', `NOCOLY SDN. BHD. Payment Receipt (Ref ${S.payNo})`, `Payment Receipt - ${S.payNo}.pdf`, S.payNo);
}, {limit: 420});
await T.step(5, async c => {
  for (const [k, back, price, total] of [['b', -65, 300, 324], ['c', -50, 100, 108]]) {
    if (!S[k]) { await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Customer / Vendor': N.payer, 'Invoice Date': T.day(back)}); await ems.addRow('Lines', {'Product': N.advice, 'Quantity': 1, 'Unit Price': price}); const r = await ems.submit(); c.saved(`invoice ${k}`, r); S[k] = r.rowId; }
    await c.until('Invoices', S[k], {'Total': total}, 60);
    if ((await api.get('Invoices', S[k], ['Status'])).Status !== 'Posted') { await ems.open('Invoices', S[k], 'Invoices'); await press(c, 'Confirm'); }
    const v = await c.until('Invoices', S[k], {'Status': 'Posted', 'Number': /^INV/, 'Due Date': T.day(back + 30), 'Amount Due': total}, 90); S[k + 'No'] = v.Number || (await api.get('Invoices', S[k], ['Number'])).Number; await sleep(6000);
  }
  await ems.list('Invoices', 'Overdue'); const rows = await ems.listRows(N.payer), all = JSON.stringify(rows || ''); c.has('B is in Overdue', all, S.bNo); c.has('C is in Overdue', all, S.cNo); c.not('A is not in Overdue', all, S.aNo);
}, {limit: 420});

// ═══ part 4
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), N = S.names, cp = process.getBuiltinModule('child_process'), REM = '6b2ac722fde3866cd8720cc1', SUB = '6b2ac606becccd95cfb9e29b';
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l));
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' '), YES = /^(on|yes|1)$/i;
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11), kind, subject, attachment, record}) + '\n'); } };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const allowed = async c => { const to = own((await api.get('Contacts', T.need('payer'), ['Email'])).Email), kids = (await api.related('Contacts', S.payer, 'Contacts', ['Name'])).length; c.eq('recipient (Email of the customer)', to, LIVE ? 'own address' : 'empty'); if (kids || to !== (LIVE ? 'own address' : 'empty')) throw new Error('The recipient is not the one allowed: nothing was sent'); };
const WIN = '.hap-modal:visible, .mdModal:visible';
const tick = async ids => { const p = ems.page; for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); } let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await p.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } return n; };
// a button above ticked rows, in the bar itself or in one of its menus: opens its window and gives the text, answers nothing
const above = async name => { const p = ems.page, bar = p.locator('.customButtonsCon:visible').last(); await bar.waitFor({timeout: 15000}); let b = bar.getByText(name, {exact: true}).first();
  if (!(await b.count())) for (const g of ['More Actions', 'Undo or Stop', 'More']) { const m = bar.getByText(g, {exact: true}).first(); if (!(await m.count())) continue; await m.click(); await sleep(900); const i = p.locator('.hap-dropdown:visible').getByText(name, {exact: true}).first(); if (await i.count()) { b = i; break; } await p.keyboard.press('Escape'); await sleep(400); }
  await b.click(); await p.locator(WIN).last().waitFor({timeout: 15000}); await sleep(700); return (await p.locator(WIN).last().innerText()).replace(/\s+/g, ' ').trim(); };
const statements = async () => (await api.find('Statements of Account', '', ['Name', 'Type', 'Sent'], {where: {'Customer': S.payer}, pageSize: 50}));
const remind = async c => { await ems.list('Invoices', 'Overdue'); await ems.listRows(N.payer); c.eq('rows ticked (only B and C)', await tick([T.need('b'), T.need('c')]), 2); const w = await above('Send Reminder'); c.saw('the question: ' + w.slice(0, 260)); return w; };
await T.step(6, async c => {
  await allowed(c);
  if (!S.sentM) {
    S.stBefore = (await statements()).length; const w = await remind(c); c.eq('it names what each customer gets', w, /each customer/i);
    S.sentM = now(); await ems.page.locator(WIN).last().locator('button').filter({hasNotText: /^\s*(Discard|Cancel|No|Close)?\s*$/}).last().click(); await ems.idle(1500, 15000);
  }
  const l = await poll(statements, v => v && v.length > S.stBefore, 120); c.eq('new statements', (l || []).length - S.stBefore, 1); S.reminder = (l || [])[0]?._rowid;
  const v = await c.until('Statements of Account', T.need('reminder'), {'Type': 'Payment Reminder', 'Reminder Level': /First Reminder/, 'Total Due': 1012, 'Overdue': 432, 'Date': T.day(0), 'Sent': LIVE ? YES : x => !YES.test(String(x))}, 120); S.reminderName = v.Name || (await api.get('Statements of Account', S.reminder, ['Name'])).Name;
  const told = await poll(async () => said(REM, S.sentM), r => r && r.some(x => /\| done \|/.test(x)), 60); c.eq('what Travis is told', told.map(x => x.split('|')[3].trim()).join(' / '), LIVE ? /^1 customer was sent a payment reminder\.$/ : /no email address/);
  const sub = said(SUB, S.sentM, N.payer); c.eq('mails of the reminder', sub.filter(x => /Email the statement/.test(x) && /\| done \|/.test(x)).length, LIVE ? 1 : 0);
  for (const k of ['b', 'c']) c.eq(`Last Reminder on ${k.toUpperCase()}`, (await api.get('Invoices', S[k], ['Last Reminder']))['Last Reminder'], LIVE ? T.day(0) : '');
  if (LIVE) mailed(6, S.sentM, 'payment reminder', 'NOCOLY SDN. BHD. Payment Reminder', `Payment Reminder - ${S.reminderName}.pdf`, S.reminderName);
}, {limit: 200});
await T.step(7, async c => {
  await sleep(45000); const before = (await statements()).length; await remind(c); S.sentM2 = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
  await ems.page.locator(WIN).last().locator('button').filter({hasNotText: /^\s*(Discard|Cancel|No|Close)?\s*$/}).last().click(); await ems.idle(1500, 15000);
  const told = await poll(async () => said(REM, S.sentM2), r => r && r.some(x => /\| done \|/.test(x)), 90); c.eq('what Travis is told', told.map(x => x.split('|')[3].trim()).join(' / '), LIVE ? /No reminder was made: nothing chosen is overdue, it is disputed, or the customer had a reminder today\./ : /reminder|email/);
  c.eq('statements of the customer', (await statements()).length, LIVE ? before : x => x >= before); c.eq('mails of a second reminder', said(SUB, S.sentM2, N.payer).filter(x => /Email the statement/.test(x)).length, 0);
}, {limit: 200, again: false});

// ═══ part 5
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), N = S.names, cp = process.getBuiltinModule('child_process'), today = T.day(0), SUB = '6b2ac606becccd95cfb9e29b', ONE = '6aed2c1e9ba1780c7247436d', REC = '6b2abf4abecccd95cfb2c1fa';
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l));
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), YES = /^(on|yes|1)$/i, no = x => !YES.test(String(x));
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const WIN = '.hap-modal:visible, .mdModal:visible', answer = async () => { await ems.page.locator(WIN).last().locator('button').filter({hasNotText: /^\s*(Discard|Cancel|No|Close)?\s*$/}).last().click(); await ems.idle(1500, 15000); };      // ends a window that only asks a question
const allowed = async c => { const to = own((await api.get('Contacts', T.need('payer'), ['Email'])).Email), kids = (await api.related('Contacts', S.payer, 'Contacts', ['Name'])).length; c.eq('recipient (Email of the customer)', to, LIVE ? 'own address' : 'empty'); if (kids || to !== (LIVE ? 'own address' : 'empty')) throw new Error('The recipient is not the one allowed: nothing was sent'); };
const statements = async () => (await api.find('Statements of Account', '', ['Name', 'Type', 'Sent'], {where: {'Customer': S.payer}, pageSize: 50}));
await T.step(8, async c => {
  if (!S.statement) { const had = (await statements()).map(r => r._rowid); await ems.open('Contacts', S.payer); await press(c, 'Statement of Account'); const l = await poll(async () => (await statements()).filter(r => !had.includes(r._rowid)), undefined, 90); S.statement = (l || [])[0]?._rowid; }
  const v = await c.until('Statements of Account', T.need('statement'), {'Type': 'Statement of Account', 'Total Due': 1012, 'Overdue': 432, 'Not Due': 580, '1 to 30 Days': 108, '31 to 60 Days': 324, '61 to 90 Days': x => !Number(String(x || 0).replace(/[^\d.-]/g, '')), 'Date': today}, 90); S.statementName = v.Name || (await api.get('Statements of Account', S.statement, ['Name'])).Name;
  const lines = await poll(() => api.related('Statements of Account', S.statement, 'Lines', ['Number', 'Amount Due', 'Days Overdue', 'Due Date']), v => v && v.length >= 3, 60), text = JSON.stringify(lines || []); c.eq('open documents', (lines || []).length, 3); for (const n of [S.aNo, S.bNo, S.cNo]) c.has('names the document', text, n); for (const [n, due, late] of [[S.aNo, 580, 0], [S.bNo, 324, 35], [S.cNo, 108, 20]]) { const l = (lines || []).find(x => JSON.stringify(x).includes(n)) || {}; c.eq(`Amount Due of ${n}`, l['Amount Due'], due); c.eq(`Days Overdue of ${n}`, l['Days Overdue'] || 0, late); }
  await allowed(c); await ems.open('Statements of Account', S.statement); c.eq('Send To', await ems.value('Send To'), N.payer);
  if (!S.sentS) { const p = await ems.press('Send Statement', {confirm: false}); c.saw('the question: ' + (p.window || 'none').slice(0, 200)); S.sentS = nowS(); await answer(); }
  await c.until('Statements of Account', S.statement, {'Sent': LIVE ? YES : no}, 90);
  const told = await poll(async () => said('6b2ac604ffa867db91992f03', S.sentS), r => r && r.some(x => /\| done \|/.test(x)), 60); c.eq('what Travis is told', told.map(x => x.split('|')[3].trim()).join(' / '), LIVE ? /was sent/i : /not sent/i);
  c.eq('mails of the statement', said(SUB, S.sentS, N.payer).filter(x => /Email the statement/.test(x) && /\| done \|/.test(x)).length, LIVE ? 1 : 0);
  if (LIVE) mailed(8, S.sentS, 'statement of account', 'NOCOLY SDN. BHD. Statement of Account', `Statement of Account - ${S.statementName}.pdf`, S.statementName);
}, {limit: 420});

// ═══ part 6
const N = S.names, cp = process.getBuiltinModule('child_process'), today = T.day(0), ONE = '6aed2c1e9ba1780c7247436d', SEND = '6ab5c2d894093ab76b051810', REC = '6b2abf4abecccd95cfb2c1fa';
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l));
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), YES = /^(on|yes|1)$/i, no = x => !YES.test(String(x));
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const WIN = '.hap-modal:visible, .mdModal:visible', answer = async () => { await ems.page.locator(WIN).last().locator('button').filter({hasNotText: /^\s*(Discard|Cancel|No|Close)?\s*$/}).last().click(); await ems.idle(1500, 15000); };      // ends a window that only asks a question
await T.step(9, async c => {
  if (!S.paper) { const r = await ems.create('Contacts', {'Name': N.paper, 'Country': 'Malaysia'}, 'Contacts'); c.saved('customer without an address', r); S.paper = r.rowId; }
  const e = (await api.get('Contacts', S.paper, ['Email'])).Email; c.eq('Email', e || '', ''); if (e) throw new Error('This customer has an address: nothing was sent');
  if (!S.d) { await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Customer / Vendor': N.paper, 'Invoice Date': today}); await ems.addRow('Lines', {'Product': N.advice, 'Quantity': 1, 'Unit Price': 100}); const r = await ems.submit(); c.saved('invoice D', r); S.d = r.rowId; }
  if ((await api.get('Invoices', S.d, ['Status'])).Status !== 'Posted') { await c.until('Invoices', S.d, {'Total': 108}, 60); await ems.open('Invoices', S.d, 'Invoices'); await press(c, 'Confirm'); }
  const v = await c.until('Invoices', S.d, {'Status': 'Posted', 'Number': /^INV/, 'Total': 108}, 90); S.dNo = v.Number || (await api.get('Invoices', S.d, ['Number'])).Number;
  const t1 = nowS(); await ems.open('Invoices', S.d, 'Invoices'); await ems.press('Send', {confirm: false}); await answer(); const told = await poll(async () => said(SEND, t1, S.dNo), r => r && r.some(x => /\| done \|/.test(x)), 60);
  c.has('what Travis is told about the invoice', told.map(x => x.split('|')[3].trim()).join(' / '), `${S.dNo} was not sent: the customer has no email address. Add one to the customer's contact, then send it again.`); c.eq('mails of invoice D', said(ONE, t1, S.dNo).filter(x => /Email invoice/.test(x)).length, 0); await c.rec('Invoices', S.d, {'Sent': no});
  if ((await api.get('Invoices', S.d, ['Payment Status']))['Payment Status'] === 'Not Paid') { await ems.open('Invoices', S.d, 'Invoices'); await press(c, 'Pay', {fill: {'Payment Method': 'Manual Payment (Bank)', 'Payment Date': today}}); }
  await c.until('Invoices', S.d, {'Payment Status': 'Paid', 'Amount Due': 0}, 120); if (!S.payD) S.payD = ((await poll(() => api.related('Invoices', S.d, 'Payments', ['Number']))) || [])[0]?._rowid; S.payDNo = (await c.until('Payments', T.need('payD'), {'Amount': 108, 'Number': /\d/}, 60)).Number;
  const t2 = nowS(); await ems.open('Payments', S.payD); await ems.press('Send Receipt', {confirm: false}); await answer(); const told2 = await poll(async () => said(REC, t2, S.payDNo), r => r && r.some(x => /\| done \|/.test(x)), 60);
  c.eq('what Travis is told about the receipt', told2.map(x => x.split('|')[3].trim()).join(' / '), /was not sent: the customer or vendor has no email address/); c.eq('mails of the receipt', told2.filter(x => /Email the receipt/.test(x)).length, 0); await c.rec('Payments', S.payD, {'Receipt Sent': no});
}, {limit: 420});

// ═══ part 7
const N = S.names, cp = process.getBuiltinModule('child_process'), today = T.day(0), SUBS = {'Send one invoice': ['6aed2c1e9ba1780c7247436d', /Email invoice/], 'Invoicing - Send Receipt': ['6b2abf4abecccd95cfb2c1fa', /Email the receipt/], 'Invoicing Sub - Email a statement of account': ['6b2ac606becccd95cfb9e29b', /Email the statement/]};
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l));
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
await T.step(10, async c => {
  if (!S.since10) S.since10 = nowS();
  for (const [k, amount] of [['a', 580], ['b', 324], ['c', 108]]) {
    if ((await api.get('Invoices', T.need(k), ['Payment Status']))['Payment Status'] !== 'Paid') {
      await ems.open('Invoices', S[k], 'Invoices'); if (k !== 'a') c.has(`Send Reminder is offered on ${k.toUpperCase()} before`, (await names()).join(', '), 'Send Reminder');
      await ems.press('Pay', {confirm: false}); c.eq(`amount offered for ${k.toUpperCase()}`, await ems.value('Payment Amount'), amount); c.saved(`payment of ${k.toUpperCase()}`, await ems.submit());
    }
    await c.until('Invoices', S[k], {'Payment Status': 'Paid', 'Amount Due': 0}, 120); await sleep(6000);
    if (k !== 'a') { await ems.reload(); c.not(`Send Reminder on ${k.toUpperCase()} when paid`, (await names()).join(', '), 'Send Reminder'); }
  }
  await ems.list('Invoices', 'Overdue'); const rows = await ems.listRows(N.payer); c.eq('rows left in Overdue', Array.isArray(rows) ? rows.length : JSON.stringify(rows), 0);
  let n = 0; for (const [wf, step] of Object.values(SUBS)) n += said(wf, S.since10).filter(x => step.test(x) && (x.includes(N.payer) || [S.aNo, S.bNo, S.cNo].some(q => x.includes(q)))).length; c.eq('mails that went out by themselves', n, 0);
}, {limit: 420});

// ═══ part 8
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), N = S.names, cp = process.getBuiltinModule('child_process');
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l));
const dmy = d => String(d).slice(0, 10).split('-').reverse().join('/');
const printed = async (label, name) => {
  await sleep(1200); await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(3000); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${name}.docx`; await (await w).saveAs(f);
    return cp.execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
await T.step(11, async c => {
  const since = String((await api.get('Contacts', T.need('payer'), ['Creation Time']))['Creation Time']).slice(0, 16), runs = [], out = [];
  for (const [wf, step, titles] of [['6aed2c1e9ba1780c7247436d', /Email invoice/, [S.aNo, S.bNo, S.cNo, S.dNo]], ['6b2abf4abecccd95cfb2c1fa', /Email the receipt/, [S.payNo, S.payDNo]], ['6b2ac606becccd95cfb9e29b', /Email the statement/, [N.payer]], ['6ab5c2d894093ab76b051810', /^$/, [S.aNo, S.dNo]], ['6b2ac722fde3866cd8720cc1', /^$/, [S.bNo, S.cNo]], ['6b2ac604ffa867db91992f03', /^$/, [N.payer]]])
    for (const t of titles) for (const l of said(wf, since, t)) { runs.push(l); if (step.test(l)) out.push(l.split('|').slice(0, 3).map(x => x.trim()).join(' ')); }
  c.saw('mails: ' + out.join(' ; ')); c.eq('mails', out.length, LIVE ? 4 : 0); c.eq('failed or stopped runs', runs.filter(l => /\| (failed|stopped) \|/.test(l)).length, 0);
  // the documents behind the attached PDFs
  await ems.open('Invoices', S.a, 'Invoices'); let p = await printed('Invoice', 'mail-33-invoice'); S.p1 = p.slice(0, 700); for (const [k, w] of [['title', `Invoice ${S.aNo}`], ['customer', N.payer], ['total', 'RM 1,080.00'], ['date', dmy(T.day(0))], ['due date', dmy(T.day(30))]]) c.has(`invoice: ${k}`, p, w);
  await ems.open('Payments', S.pay); p = await printed('Payment Receipt', 'mail-33-receipt'); S.p2 = p.slice(0, 700); for (const [k, w] of [['title', `Payment Receipt ${S.payNo}`], ['customer', N.payer], ['amount', 'RM 500.00'], ['date', dmy(T.day(0))], ['invoice', S.aNo]]) c.has(`receipt: ${k}`, p, w);
  await ems.open('Statements of Account', S.reminder); p = await printed('Statement of Account', 'mail-33-reminder'); S.p3 = p.slice(0, 900); for (const [k, w] of [['title', 'Payment Reminder'], ['customer', N.payer], ['total due', 'RM 1,012.00'], ['overdue', 'RM 432.00'], ['B', S.bNo], ['C', S.cNo], ['A', S.aNo]]) c.has(`reminder: ${k}`, p, w);
  await ems.open('Statements of Account', S.statement); p = await printed('Statement of Account', 'mail-33-statement'); S.p4 = p.slice(0, 900); for (const [k, w] of [['title', 'Statement of Account'], ['customer', N.payer], ['total due', 'RM 1,012.00'], ['overdue', 'RM 432.00'], ['B', S.bNo], ['due date of B', dmy(T.day(-35))]]) c.has(`statement: ${k}`, p, w);
}, {limit: 420});
