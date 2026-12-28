// ═══ part 1
// a replay (LIVE = false) leaves out steps 3, 5 and 6: nothing is mailed
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), today = T.day(0);
S.names = S.names || {vendor: T.name('Reminder Timber'), board: T.name('oak board'), phone: T.name('Timber By Phone')}; const N = S.names;
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l));
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), dmy = d => String(d).slice(0, 10).split('-').reverse().join('/');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const WIN = '.hap-modal:visible, .mdModal:visible', answer = async () => { await ems.page.locator(WIN).last().locator('button').filter({hasNotText: /^\s*(Discard|Cancel|No|Close)?\s*$/}).last().click(); await ems.idle(1500, 15000); };      // ends a window that only asks a question
const printed = async (label, name) => {
  await sleep(1200); await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(3000); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${name}.docx`; await (await w).saveAs(f);
    return cp.execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
await T.step(1, async c => {
  if (!S.vendor) { const r = await ems.create('Contacts', {'Name': N.vendor, 'Country': 'Malaysia', ...(LIVE ? {'Email': T.mail} : {}), 'Buyer': 'Boon Hong Chai (Travis)'}, 'Vendors'); c.saved('vendor', r); S.vendor = r.rowId; }
  if (!S.board) { const r = await ems.create('Products', {'Name': N.board, 'Sales': 'off', 'Purchase': 'on', 'Cost': 40, 'Purchase Taxes': '10% G'}, 'Products'); c.saved('product', r); S.board = r.rowId; }
  await c.rec('Products', S.board, {'Product Type': 'Goods', 'Cost': 40, 'Purchase Taxes': '10% G'}); await c.rec('Contacts', S.vendor, {'Name': N.vendor, 'Buyer': /Boon Hong Chai/});
  c.eq('Email of the vendor', own((await api.get('Contacts', S.vendor, ['Email'])).Email), LIVE ? 'own address' : 'empty'); c.eq('contacts under the vendor', (await api.related('Contacts', S.vendor, 'Contacts', ['Name'])).length, 0);
  await c.lines('Products', S.board, 'Variants', [{'Product': N.board}], {secs: 60});
}, {limit: 200});
await T.step(2, async c => {
  if (!S.po) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.vendor, 'Vendor Reference': T.name('oak boards'), 'Expected Arrival': `${T.day(3)} 09:00`}); await ems.addRow('Order Lines', {'Product': N.board, 'Quantity': 10}); const v = (await ems.rows('Order Lines'))[0] || {}; if (Number(String(v['Unit Price'] || 0).replace(/[^\d.]/g, '')) !== 40) await ems.editRow('Order Lines', 1, {'Unit Price': 40}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  await c.until('Purchase Orders', S.po, {'Status': 'RFQ', 'Untaxed Amount': 400, 'Taxes': 40, 'Total': 440, 'Expected Arrival': new RegExp('^' + T.day(3))}, 60); S.poNo = (await api.get('Purchase Orders', S.po, ['Order Reference']))['Order Reference'];
  await ems.open('Purchase Orders', S.po, 'Requests for Quotation'); c.eq('Emailed to Vendor is shown', await ems.visible('Emailed to Vendor'), false);
}, {limit: 200});
if (!LIVE) T.skip(3, 'a repeat mails nothing'); else await T.step(3, async c => {
  const to = own((await api.get('Contacts', T.need('vendor'), ['Email'])).Email), kids = (await api.related('Contacts', S.vendor, 'Contacts', ['Name'])).length; c.eq('recipient (Email of the vendor)', to, 'own address'); if (to !== 'own address' || kids) throw new Error('The recipient is not the one allowed: nothing was sent');
  if (!S.sent3) {
    await ems.open('Purchase Orders', T.need('po'), 'Requests for Quotation'); c.eq('vendor on the request', await ems.value('Vendor'), N.vendor);
    const p = await ems.press('Send RFQ', {confirm: false}); c.has('the question', p.window || '', 'Email this request for quotation to the vendor, with the PDF attached?'); S.sent3 = nowS(); await answer();
  }
  const v = await c.until('Purchase Orders', S.po, {'Status': 'RFQ Sent', 'Emailed to Vendor': new RegExp('^' + today)}, 90); c.saw('Emailed to Vendor ' + v['Emailed to Vendor']);
  const told = await poll(async () => said('6b2a8ad7ffa867db9166ae7f', S.sent3, S.poNo), r => r && r.some(x => /\| done \|/.test(x)), 60); c.eq('runs', told.length, 1); c.eq('what Travis is told', told.map(x => x.split('|')[3].trim()).join(' / '), `Emailed to ${N.vendor}: ${S.poNo}.`); c.eq('mails', told.filter(x => /Email to the vendor/.test(x) && /\| done \|/.test(x)).length, 1);
  mailed(3, S.sent3, 'request for quotation', `NOCOLY SDN. BHD. Request for Quotation (Ref ${S.poNo})`, `Request for Quotation - ${S.poNo}.pdf`, S.poNo);
  await ems.open('Purchase Orders', S.po, 'Requests for Quotation'); const p = await printed('Request for Quotation', 'mail-32-rfq'); S.p1 = p.slice(0, 700); for (const [k, w] of [['title', `Request for Quotation ${S.poNo}`], ['vendor', N.vendor], ['product', N.board], ['expected day', dmy(T.day(3))]]) c.has(`document: ${k}`, p, w);
}, {limit: 200});

// ═══ part 2
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name), today = T.day(0), N = S.names;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
await T.step(4, async c => {
  if (!/^Purchase Order/.test((await api.get('Purchase Orders', T.need('po'), ['Status'])).Status)) { await ems.open('Purchase Orders', S.po, 'Requests for Quotation'); await ems.editRow('Order Lines', 1, {'Unit Price': 38}); c.saved('price changed', await ems.save()); await c.until('Purchase Orders', S.po, {'Untaxed Amount': 380, 'Taxes': 38, 'Total': 418}, 60); await ems.reload(); S.before4 = (await api.get('Purchase Orders', S.po, ['Emailed to Vendor']))['Emailed to Vendor'] || ''; const p = await ems.press('Confirm Order'); c.saved('Confirm Order', p); }
  await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order', 'Untaxed Amount': 380, 'Taxes': 38, 'Total': 418, 'Acknowledged': x => !/^(on|yes|1)$/i.test(String(x))}, 90);
  if (!S.receipt) S.receipt = ((await poll(() => api.related('Purchase Orders', S.po, 'Receipts', ['Reference']))) || [])[0]?._rowid; await c.until('Transfers', T.need('receipt'), {'Status': 'Ready'}, 90); await c.lines('Transfers', S.receipt, 'Operations', [{'Product': N.board, 'Demand': 10}], {secs: 60});
  await ems.list('Purchase Orders', 'Not Acknowledged'); c.has('it stands in Not Acknowledged', JSON.stringify(await ems.listRows(S.poNo) || ''), S.poNo); c.eq('Emailed to Vendor stays as it was', (await api.get('Purchase Orders', S.po, ['Emailed to Vendor']))['Emailed to Vendor'] || '', S.before4);
}, {limit: 200});

// ═══ part 3
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), today = T.day(0), N = S.names;
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l));
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), dmy = d => String(d).slice(0, 10).split('-').reverse().join('/');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const WIN = '.hap-modal:visible, .mdModal:visible', answer = async () => { await ems.page.locator(WIN).last().locator('button').filter({hasNotText: /^\s*(Discard|Cancel|No|Close)?\s*$/}).last().click(); await ems.idle(1500, 15000); };
const printed = async (label, name) => {
  await sleep(1200); await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(3000); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${name}.docx`; await (await w).saveAs(f);
    return cp.execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
const allowed = async c => { const to = own((await api.get('Contacts', T.need('vendor'), ['Email'])).Email), kids = (await api.related('Contacts', S.vendor, 'Contacts', ['Name'])).length; c.eq('recipient (Email of the vendor)', to, 'own address'); if (to !== 'own address' || kids) throw new Error('The recipient is not the one allowed: nothing was sent'); };
if (!LIVE) { T.skip(5, 'a repeat mails nothing'); T.skip(6, 'a repeat mails nothing'); } else {
await T.step(5, async c => {
  await allowed(c); if (!S.sent5) { S.was5 = (await api.get('Purchase Orders', T.need('po'), ['Emailed to Vendor']))['Emailed to Vendor']; await ems.open('Purchase Orders', S.po, 'Purchase Orders'); c.eq('vendor on the order', await ems.value('Vendor'), N.vendor); const p = await ems.press('Send PO', {confirm: false}); c.has('the question', p.window || '', 'Email this purchase order to the vendor, with the PDF attached?'); S.sent5 = nowS(); await answer(); }
  await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order', 'Emailed to Vendor': x => String(x || '') > S.was5}, 90);
  const told = await poll(async () => said('6b2a8b0fe4b29d3f7d891d94', S.sent5, S.poNo), r => r && r.some(x => /\| done \|/.test(x)), 60); c.eq('runs', told.length, 1); c.eq('what Travis is told', told.map(x => x.split('|')[3].trim()).join(' / '), `Emailed to ${N.vendor}: ${S.poNo}.`); c.eq('mails', told.filter(x => /Email to the vendor/.test(x) && /\| done \|/.test(x)).length, 1);
  mailed(5, S.sent5, 'purchase order', `NOCOLY SDN. BHD. Order (Ref ${S.poNo})`, `Purchase Order - ${S.poNo}.pdf`, S.poNo);
  await ems.open('Purchase Orders', S.po, 'Purchase Orders'); const p = await printed('Purchase Order', 'mail-32-order'); S.p2 = p.slice(0, 700); for (const [k, w] of [['title', `Purchase Order ${S.poNo}`], ['vendor', N.vendor], ['product', N.board], ['total', 'RM 418.00'], ['expected day', dmy(T.day(3))]]) c.has(`document: ${k}`, p, w);
}, {limit: 200});
await T.step(6, async c => {
  await allowed(c); if (!S.sent6) { await ems.open('Purchase Orders', T.need('po'), 'Purchase Orders'); c.eq('Reminder Sent before', (await api.get('Purchase Orders', S.po, ['Reminder Sent']))['Reminder Sent'] || '', ''); const p = await ems.press('Send Reminder', {confirm: false}); c.has('the question', p.window || '', 'Email the vendor a reminder of this order?'); S.sent6 = nowS(); await answer(); }
  await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order', 'Reminder Sent': new RegExp('^' + today)}, 90);
  const told = await poll(async () => said('6b2bae4ff628c04aa386a5fe', S.sent6, S.poNo), r => r && r.some(x => /\| done \|/.test(x)), 60); c.eq('runs', told.length, 1); c.saw('what Travis is told: ' + told.map(x => x.split('|')[3].trim()).join(' / ')); c.eq('mails', told.filter(x => /Email to the vendor/.test(x) && /\| done \|/.test(x)).length, 1);
  mailed(6, S.sent6, 'delivery reminder', `NOCOLY SDN. BHD. Order (Ref ${S.poNo})`, `Purchase Order - ${S.poNo}.pdf`, S.poNo);
}, {limit: 150}); }

// ═══ part 4
const cp = process.getBuiltinModule('child_process'), today = T.day(0), N = S.names, LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L);
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l));
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const WIN = '.hap-modal:visible, .mdModal:visible', answer = async () => { await ems.page.locator(WIN).last().locator('button').filter({hasNotText: /^\s*(Discard|Cancel|No|Close)?\s*$/}).last().click(); await ems.idle(1500, 15000); };
await T.step(7, async c => {
  await ems.open('Purchase Orders', T.need('po'), 'Purchase Orders'); if (!/^(on|yes|1)$/i.test(String((await api.get('Purchase Orders', S.po, ['Acknowledged'])).Acknowledged))) { c.has('Send Reminder is offered before', (await names()).join(', '), 'Send Reminder'); c.saved('Acknowledge', await ems.press('Acknowledge')); }
  await c.until('Purchase Orders', S.po, {'Acknowledged': /^(on|yes|1)$/i}, 60); await ems.reload(); c.not('Send Reminder after', (await names()).join(', '), 'Send Reminder');
  await ems.list('Purchase Orders', 'Not Acknowledged'); c.not('it has left Not Acknowledged', JSON.stringify(await ems.listRows(S.poNo) || ''), S.poNo);
}, {limit: 150});
await T.step(8, async c => {
  if (!S.since8) S.since8 = nowS(); if ((await api.get('Transfers', T.need('receipt'), ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.receipt); c.saved('Validate', await ems.press('Validate')); }
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 120); await c.until('Purchase Orders', S.po, {'Receipt Status': 'Fully Received', 'Billing Status': 'Waiting Bills'}, 120); await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Product': N.board, 'Quantity': 10, 'Received Qty': 10}], {secs: 60});
  let n = 0; for (const wf of ['6b2a8ad7ffa867db9166ae7f', '6b2a8b0fe4b29d3f7d891d94', '6b2bae4ff628c04aa386a5fe']) n += said(wf, S.since8, S.poNo).length; c.eq('mail runs since the receipt', n, 0);
}, {limit: 200});
await T.step(9, async c => {
  if (!S.phone) { const r = await ems.create('Contacts', {'Name': N.phone, 'Country': 'Malaysia'}, 'Vendors'); c.saved('vendor without an address', r); S.phone = r.rowId; } const e = (await api.get('Contacts', S.phone, ['Email'])).Email; c.eq('Email', e || '', ''); if (e) throw new Error('This vendor has an address: nothing was sent');
  if (!S.po2) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.phone, 'Vendor Reference': T.name('no address')}); await ems.addRow('Order Lines', {'Product': N.board, 'Quantity': 1}); const v = (await ems.rows('Order Lines'))[0] || {}; if (Number(String(v['Unit Price'] || 0).replace(/[^\d.]/g, '')) !== 40) await ems.editRow('Order Lines', 1, {'Unit Price': 40}); const r = await ems.submit(); c.saved('request', r); S.po2 = r.rowId; }
  await c.until('Purchase Orders', S.po2, {'Total': 44}, 60); S.po2No = (await api.get('Purchase Orders', S.po2, ['Order Reference']))['Order Reference'];
  if (/^RFQ/.test((await api.get('Purchase Orders', S.po2, ['Status'])).Status)) {
    const t1 = nowS(); await ems.open('Purchase Orders', S.po2, 'Requests for Quotation'); await ems.press('Send RFQ', {confirm: false}); await answer(); const told = await poll(async () => said('6b2a8ad7ffa867db9166ae7f', t1, S.po2No), r => r && r.some(x => /\| done \|/.test(x)), 60);
    c.eq('what Travis is told', told.map(x => x.split('|')[3].trim()).join(' / '), `${S.po2No} was not sent: the vendor has no email address. Add one to the vendor's contact, then send it again.`); c.eq('mails', told.filter(x => /Email to the vendor/.test(x)).length, 0); await sleep(3000); await c.rec('Purchase Orders', S.po2, {'Status': 'RFQ', 'Emailed to Vendor': ''});
    await ems.open('Purchase Orders', S.po2, 'Requests for Quotation'); c.saved('Cancel', await ems.press('Cancel'));
  }
  await c.until('Purchase Orders', S.po2, {'Status': /^Cancel/, 'Emailed to Vendor': ''}, 60);
}, {limit: 200});

// ═══ part 5
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), cp = process.getBuiltinModule('child_process');
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', '--title', title], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l));
await T.step(10, async c => {
  const since = String((await api.get('Contacts', T.need('vendor'), ['Creation Time']))['Creation Time']).slice(0, 16), runs = []; for (const wf of ['6b2a8ad7ffa867db9166ae7f', '6b2a8b0fe4b29d3f7d891d94', '6b2bae4ff628c04aa386a5fe']) for (const t of [S.poNo, S.po2No]) runs.push(...said(wf, since, t));
  const out = runs.filter(l => /Email to the vendor/.test(l)); c.saw('mails: ' + out.map(l => l.split('|').slice(0, 3).map(x => x.trim()).join(' ')).join(' ; ')); c.eq('mails', out.length, LIVE ? 3 : 0); c.eq('failed or stopped runs', runs.filter(l => /\| (failed|stopped) \|/.test(l)).length, 0); c.eq('runs', runs.length, LIVE ? 4 : 1);
}, {limit: 120});
