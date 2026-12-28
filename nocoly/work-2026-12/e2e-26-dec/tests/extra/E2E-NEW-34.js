// ═══ part 1
S.names = S.names || {advice: T.name('export advice'), cafe: T.name('Merlion Cafe'), less: T.name('one hour less'), twice: T.name('billed twice')}; const N = S.names, today = T.day(0), zero = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
S.began = S.began || new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
await T.step(1, async c => {
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3803234ba14d93baa895/6ad9c65c896daf6969eec759'); const row = ems.page.locator('body'); let t = ''; for (let i = 0; i < 40; i++) { t = (await row.innerText()).replace(/\s+/g, ' '); if (/NOCOLY SDN\. BHD\. NOCOLY SDN\. BHD\. (Pre-Production|Production)/.test(t)) break; await sleep(1000); }
  c.eq('the page MyInvois Setup says', (t.match(/NOCOLY SDN\. BHD\. NOCOLY SDN\. BHD\. (Pre-Production|Production)/) || [])[1] || 'nothing', 'Pre-Production');
  const r = await api.find('Companies', '', ['Company Name', 'MyInvois mode', 'Send on Confirm', 'MyInvois Connection'], {pageSize: 5}); c.eq('companies', r.length, 1); c.eq('MyInvois mode', r[0]['MyInvois mode'], 'Pre-Production'); c.eq('Send on Confirm', r[0]['Send on Confirm'], 'off'); c.saw('MyInvois Connection: ' + String(r[0]['MyInvois Connection']).slice(0, 160)); S.trial = r[0]['MyInvois mode'] === 'Pre-Production';
});
if (!S.trial) throw new Error('The company does not stand on Pre-Production: the flow stops here');
await T.step(2, async c => {
  if (!S.advice) { const r = await ems.create('Products', {'Name': N.advice, 'Product Type': 'Service', 'Sales': 'on', 'Unit': 'Units', 'Sales Price': 500, 'Sales Taxes': '0% NA'}, 'Products'); c.saved('product', r); S.advice = r.rowId; }
  await c.lines('Products', T.need('advice'), 'Variants', [{'Product': N.advice}], {secs: 60}); await c.rec('Products', S.advice, {'Malaysian classification code': ''});
  if (!S.cafe) { const r = await ems.create('Contacts', {'Name': N.cafe, 'Country': 'Singapore'}, 'Contacts'); c.saved('customer', r); S.cafe = r.rowId; } await c.rec('Contacts', T.need('cafe'), {'Country': 'Singapore', 'Email': '', 'Malaysian TIN': ''});
  if (!S.inv) { await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Customer / Vendor': N.cafe, 'Invoice Date': today}); await ems.addRow('Lines', {'Product': N.advice, 'Quantity': 1}); const r = await ems.submit(); c.saved('invoice', r); S.inv = r.rowId; }
  await c.until('Invoices', T.need('inv'), {'Type': 'Customer Invoice', 'Total': 500}, 60);
  if ((await api.get('Invoices', S.inv, ['Status'])).Status === 'Draft') { await sleep(3000); await ems.open('Invoices', S.inv); await press(c, 'Confirm'); }
  const g = await c.until('Invoices', S.inv, {'Status': 'Posted', 'Untaxed Amount': 500, 'Tax': zero, 'Total': 500, 'Number': /^INV/, 'MyInvois State': ''}, 90); S.no = g.Number;
}, {limit: 300});
await T.step(3, async c => {
  await ems.open('Invoices', T.need('inv')); const p = await press(c, 'Send To MyInvois'); c.saw('window: ' + String(p.window || '').slice(0, 160));
  const g = await c.until('Invoices', S.inv, {'MyInvois Messages': /Error when processing E-Invoice/}, 90), m = String(g['MyInvois Messages']); c.saw(m.replace(/\s+/g, ' ')); for (const [what, rx] of Object.entries({phone: /phone/i, identification: /identification/i, state: /state/i, city: /city/i, street: /street|address/i, TIN: /TIN/, 'classification code': /classification/i})) c.ok('names what is missing: ' + what, rx.test(m), rx.test(m) ? 'yes' : m);
  await c.rec('Invoices', S.inv, {'MyInvois State': '', 'Status': 'Posted'}); c.eq('documents of this invoice', (await api.related('Invoices', S.inv, 'MyInvois Documents', [])).length, 0);
}, {limit: 200});

// ═══ part 2
const N = S.names, today = T.day(0); const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
await T.step(4, async c => {
  const st = async f => (await api.get('Invoices', T.need('inv'), [f]))[f];
  if (!S.sent4) {
    if (await st('Status') === 'Posted') { await ems.open('Invoices', S.inv); await press(c, 'Reset to Draft'); } await c.until('Invoices', S.inv, {'Status': 'Draft'}, 60);
    if (!(await api.get('Contacts', S.cafe, ['Malaysian TIN']))['Malaysian TIN']) c.saved('customer', await ems.edit('Contacts', S.cafe, {'Street': '1 Orchard Road', 'City': 'Singapore', 'ZIP': '238801', 'State': 'Central Singapore', 'Phone': '+6560000001', 'ID Type': 'Business Registration Number', 'ID Number': '201999999999', 'Malaysian TIN': 'C00000000990'}));
    await c.rec('Contacts', S.cafe, {'Street': '1 Orchard Road', 'City': 'Singapore', 'ZIP': '238801', 'State': /Central Singapore/, 'Phone': /6560000001$/, 'ID Number': '201999999999', 'Malaysian TIN': 'C00000000990', 'Country': 'Singapore'});
    if (!/022/.test((await api.get('Products', S.advice, ['Malaysian classification code']))['Malaysian classification code'] || '')) c.saved('product', await ems.edit('Products', S.advice, {'Malaysian classification code': '(022) Others'}));
    // the customer's fiscal position Foreign Trade takes 0% NA off the line, as in Odoo 20 (the tax belongs to MY Domestic): the clerk chooses it again, as the refusal of the app says
    await ems.open('Invoices', S.inv); const l0 = (await api.related('Invoices', S.inv, 'Lines', ['Taxes']))[0]; c.saw('Taxes on the line before: ' + (l0.Taxes || 'none')); await ems.editRow('Lines', 1, {'Malaysian classification code': '(022) Others', ...(l0.Taxes ? {} : {'Taxes': '0% NA'})}); c.saved('line', await ems.save()); await sleep(9000);
    await c.lines('Invoices', S.inv, 'Lines', [{'Product': N.advice, 'Taxes': '0% NA', 'Malaysian classification code': /022/}], {secs: 20});
    if (c.list.some(k => !k.pass)) throw new Error('The data for the e-invoice are not complete: nothing was sent');
    await ems.open('Invoices', S.inv); await press(c, 'Confirm'); await c.until('Invoices', S.inv, {'Status': 'Posted', 'Number': S.no, 'Total': 500}, 90); await trial(c);
    await ems.open('Invoices', S.inv); S.sent4 = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '); await press(c, 'Send To MyInvois');
  }
  for (const t0 = Date.now(); Date.now() - t0 < 110000 && !/Invalid|Valid$|Cancelled|Rejected/.test(await st('MyInvois State') || ''); ) await sleep(3000);
  if (await st('MyInvois State') === 'Validation In Progress') { await ems.open('Invoices', S.inv); await press(c, 'Update MyInvois Status'); c.saw('Update MyInvois Status was needed'); }
  const g = await c.until('Invoices', S.inv, {'MyInvois State': 'Invalid', 'Status': 'Cancelled', 'Number': S.no}, 60); c.saw('LHDN says: ' + String((await api.get('Invoices', S.inv, ['MyInvois Messages']))['MyInvois Messages']).replace(/\s+/g, ' '));
}, {limit: 280});

// ═══ part 3
const N = S.names, today = T.day(0), num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')); const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }; const stamp = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
// wait for LHDN's answer; asks for it with the button when it is still being checked after two minutes
const answer = async (c, id, secs = 120) => { const st = async () => (await api.get('Invoices', id, ['MyInvois State']))['MyInvois State'] || ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && !/Invalid|^Valid$|Cancelled|Rejected/.test(await st()); ) await sleep(3000); if (await st() === 'Validation In Progress') { await ems.open('Invoices', id); await press(c, 'Update MyInvois Status'); c.saw('Update MyInvois Status was needed'); await sleep(8000); } return st(); };
await T.step(5, async c => {
  if (!S.sent5) {
    const st = async () => (await api.get('Invoices', T.need('inv'), ['Status'])).Status;
    if ((await api.get('Contacts', S.cafe, ['Malaysian TIN']))['Malaysian TIN'] !== 'EI00000000020') c.saved('customer', await ems.edit('Contacts', S.cafe, {'Malaysian TIN': 'EI00000000020', 'ID Number': 'NA'})); await c.rec('Contacts', S.cafe, {'Malaysian TIN': 'EI00000000020', 'ID Number': 'NA'});
    if (await st() === 'Cancelled') { await ems.open('Invoices', S.inv); await press(c, 'Reset to Draft'); await c.until('Invoices', S.inv, {'Status': 'Draft'}, 60); } await c.lines('Invoices', S.inv, 'Lines', [{'Product': N.advice, 'Taxes': '0% NA'}], {secs: 10});
    if (await st() === 'Draft') { await ems.open('Invoices', S.inv); await press(c, 'Confirm'); } await c.until('Invoices', S.inv, {'Status': 'Posted', 'Number': S.no, 'MyInvois State': ''}, 90); await trial(c);
    await ems.open('Invoices', S.inv); S.sent5 = stamp(); await press(c, 'Send To MyInvois');
  }
  c.eq('MyInvois State', await answer(c, S.inv), 'Valid'); const g = await c.rec('Invoices', S.inv, {'Status': 'Posted', 'Number': S.no, 'Total': 500}); const m = String((await api.get('Invoices', S.inv, ['MyInvois Messages']))['MyInvois Messages'] || ''); c.ok('no error left in MyInvois Messages', !/error|failed|invalid/i.test(m), m || 'empty');
  const d = (await api.related('Invoices', S.inv, 'MyInvois Documents', ['Name', 'Type', 'MyInvois State', 'MyInvois ID', 'Validation Time', 'Total'])).filter(x => x['MyInvois State'] === 'Valid'); c.eq('valid documents', d.length, 1); const v = await api.get('MyInvois Documents', d[0]._rowid, ['Name', 'Type', 'MyInvois ID', 'Validation Time', 'Total', 'Buyer']); S.doc = d[0]._rowid; S.uuid = v['MyInvois ID'];
  c.eq('its Name', v.Name, new RegExp('^' + S.no)); c.eq('its Type', v.Type, 'Customer Invoice'); c.eq('its Total', num(v.Total), 500); c.ok('it has a MyInvois ID', /^[A-Z0-9]{20,}$/.test(v['MyInvois ID'] || ''), v['MyInvois ID']); c.ok('Validation Time is now', Math.abs(Date.parse(String(v['Validation Time']).replace(' ', 'T') + '+08:00') - Date.now()) < 15 * 60e3, v['Validation Time']);
}, {limit: 280});
await T.step(6, async c => {
  await ems.open('Invoices', T.need('inv')); await press(c, 'Update MyInvois Status'); await sleep(9000); await ems.reload(); await c.rec('Invoices', S.inv, {'MyInvois State': 'Valid', 'Status': 'Posted'});
  const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); for (const n of ['Reset to Draft', 'Send To MyInvois']) c.ok(n + ' is gone', !b.includes(n), b.includes(n) ? 'offered' : 'not offered'); c.ok('Request Cancel is offered', b.includes('Request Cancel'), b.join(', '));
  await c.lines('Invoices', S.inv, 'MyInvois Documents', [{'MyInvois State': 'Valid', 'Name': S.no}], {secs: 20}); c.saw('the flow expected two documents, but Odoo (l10n_my_edi/models/account_move.py:174) sends a document that is Invalid once more instead of making a new one, and so does the app: one document, now Valid');
}, {limit: 150});

// ═══ part 4
const cp = process.getBuiltinModule('child_process'), fs = process.getBuiltinModule('fs');
// the text behind a QR code picture
const qr = async file => { const b64 = fs.readFileSync(file).toString('base64'), g = await ems.browser.newContext(), p = await g.newPage(); try { await p.setContent('<canvas id=c></canvas>'); await p.addScriptTag({path: '/home/user/odoo/addons/web/static/lib/zxing-library/zxing-library.js'});
  return await p.evaluate(async src => { const i = new Image(); i.src = src; await i.decode(); const c = document.getElementById('c'); c.width = i.width * 3 + 80; c.height = i.height * 3 + 80; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false; x.drawImage(i, 40, 40, i.width * 3, i.height * 3); const Z = window.ZXing; try { return new Z.QRCodeReader().decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c)))).getText(); } catch (e) { return 'not readable: ' + e; } }, 'data:image/png;base64,' + b64); } finally { await g.close(); } };
await T.step(7, async c => {
  await ems.open('Invoices', T.need('inv')); await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: /^\s*Invoice\s*$/}).first().click(); const n = await tab, f = `${ems.dir}/${T.id}-7.docx`, dir = `${ems.dir}/${T.id}-7`;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(3000); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); await (await w).saveAs(f); } finally { await n.close().catch(() => {}); }
  const x = cp.execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); cp.execFileSync('unzip', ['-o', '-q', f, '-d', dir]);
  for (const t of ['Invoice ' + S.no, S.names.advice, 'Untaxed Amount RM 500.00', 'Not Applicable RM 0.00', 'Total RM 500.00', 'Scan this QR Code']) c.has('print', x, t);
  const pics = cp.execFileSync('find', [dir, '-name', '*.png']).toString().trim().split('\n').filter(Boolean); c.eq('pictures on the print', pics.length, 1); const link = pics[0] ? await qr(pics[0]) : ''; c.has('the QR code leads to LHDN', link, 'myinvois.hasil.gov.my/' + T.need('uuid')); c.has('it is the trial system', link, 'https://preprod.');
}, {limit: 150});

// ═══ part 5
const N = S.names, today = T.day(0), num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')); const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }; const stamp = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const born = async (ws, id, table, had = []) => { for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(1500)) { const r = (await api.related(ws, id, table, []).catch(() => [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; } };
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
// wait for LHDN's answer; asks for it with the button when it is still being checked after two minutes
const answer = async (c, id, secs = 120) => { const st = async () => (await api.get('Invoices', id, ['MyInvois State']))['MyInvois State'] || ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && !/Invalid|^Valid$|Cancelled|Rejected/.test(await st()); ) await sleep(3000); if (await st() === 'Validation In Progress') { await ems.open('Invoices', id); await press(c, 'Update MyInvois Status'); c.saw('Update MyInvois Status was needed'); await sleep(8000); } return st(); };
// the tax of a line can be taken off by the customer's fiscal position: say so and choose it again, as the clerk must
const taxed = async (c, id, tax) => { await sleep(9000); const l = (await api.related('Invoices', id, 'Lines', ['Taxes']))[0]; c.saw('Taxes on the line after a while: ' + (l.Taxes || 'none')); if (l.Taxes !== tax) { await ems.open('Invoices', id); await ems.editRow('Lines', 1, {'Taxes': tax}); c.saved('tax chosen again', await ems.save()); await sleep(9000); } await c.lines('Invoices', id, 'Lines', [{'Taxes': tax}], {secs: 15}); };
await T.step(8, async c => {
  if (!S.cn) { await ems.open('Invoices', T.need('inv')); await press(c, 'Credit Note', {fill: {'Reason displayed on Credit Note': N.less, 'Reversal date': today, 'Make a new draft to correct': 'off'}}); S.cn = await born('Invoices', S.inv, 'Credit Notes'); }
  if (!S.sent8) {
    await c.until('Invoices', T.need('cn'), {'Type': 'Customer Credit Note', 'Status': 'Draft', 'Total': x => [500, 100].includes(num(x))}, 60); await sleep(5000);
    await ems.open('Invoices', S.cn); await ems.editRow('Lines', 1, {'Quantity': 1, 'Unit Price': 100}); c.saved('line 1 x 100', await ems.save()); await taxed(c, S.cn, '0% NA'); await c.until('Invoices', S.cn, {'Total': 100, 'Tax': x => num(x) === 0}, 60);
    await ems.open('Invoices', S.cn); await press(c, 'Confirm'); const g = await c.until('Invoices', S.cn, {'Status': 'Posted', 'Number': /^R?INV|^RINV/}, 90); S.cnNo = g.Number; await trial(c); await ems.open('Invoices', S.cn); S.sent8 = stamp(); await press(c, 'Send To MyInvois');
  }
  c.eq('MyInvois State', await answer(c, S.cn), 'Valid'); const d = (await api.related('Invoices', S.cn, 'MyInvois Documents', ['MyInvois State']))[0]; c.ok('it has a document', !!d); const v = await api.get('MyInvois Documents', d._rowid, ['Name', 'Type', 'Total', 'MyInvois State', 'MyInvois File']); S.cnDoc = d._rowid;
  c.eq('its Name', v.Name, new RegExp('^' + S.cnNo)); c.eq('its Type', v.Type, 'Customer Credit Note'); c.eq('its Total', num(v.Total), 100); const f = String(v['MyInvois File'] || ''); c.ok('MyInvois File names the invoice', f.includes(S.no), f.includes(S.no) ? 'number found' : f.slice(0, 120)); c.ok('MyInvois File holds the MyInvois ID of the invoice', f.includes(T.need('uuid')), f.includes(S.uuid) ? 'ID found' : 'not found');
  const i = f.indexOf('BillingReference'); c.saw('file: ' + f.slice(i, i + 190).replace(/\s+/g, ' ')); await c.until('Invoices', S.inv, {'Amount Due': 400}, 60);
}, {limit: 330});

// ═══ part 6
const N = S.names, today = T.day(0), num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')); const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }; const stamp = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const born = async (ws, id, table, had = []) => { for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(1500)) { const r = (await api.related(ws, id, table, []).catch(() => [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; } };
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
// wait for LHDN's answer; asks for it with the button when it is still being checked after two minutes
const answer = async (c, id, secs = 120) => { const st = async () => (await api.get('Invoices', id, ['MyInvois State']))['MyInvois State'] || ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && !/Invalid|^Valid$|Cancelled|Rejected/.test(await st()); ) await sleep(3000); if (await st() === 'Validation In Progress') { await ems.open('Invoices', id); await press(c, 'Update MyInvois Status'); c.saw('Update MyInvois Status was needed'); await sleep(8000); } return st(); };
// Foreign Trade takes 0% NA off a new line 15 to 20 seconds after it was saved (as the tenant's Odoo, TEST-RUN-2026-12.md: saas-19.4 map_tax): wait for that, choose it again, see that it stays
const taxed = async (c, id, tax, secs = 45) => { const now = async () => ((await api.related('Invoices', id, 'Lines', ['Taxes']))[0] || {}).Taxes || ''; const t0 = Date.now(); while (Date.now() - t0 < secs * 1000 && await now()) await sleep(2000); const l = await now(); c.saw(l ? `Taxes on the line after ${secs} s: ${l}` : `the tax was taken off the line after ${Math.round((Date.now() - t0) / 1000)} s`); if (l !== tax) { await ems.open('Invoices', id); await ems.editRow('Lines', 1, {'Taxes': tax}); c.saved('tax chosen again', await ems.save()); await sleep(25000); } await c.lines('Invoices', id, 'Lines', [{'Taxes': tax}], {secs: 5}); };
await T.step(9, async c => {
  const st = async () => (await api.get('Invoices', S.inv2, ['Status'])).Status, docs = async () => api.related('Invoices', S.inv2, 'MyInvois Documents', ['MyInvois State']);
  if (!S.inv2) { await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Customer / Vendor': N.cafe, 'Invoice Date': today}); await ems.addRow('Lines', {'Product': N.advice, 'Quantity': 1}); const r = await ems.submit(); c.saved('second invoice', r); S.inv2 = r.rowId; }
  if (!(await docs()).length) {
    await c.until('Invoices', T.need('inv2'), {'Type': 'Customer Invoice', 'Total': 500}, 60); if (await st() === 'Posted') { await ems.open('Invoices', S.inv2); await press(c, 'Reset to Draft'); await c.until('Invoices', S.inv2, {'Status': 'Draft'}, 60); } await taxed(c, S.inv2, '0% NA'); await ems.open('Invoices', S.inv2); await press(c, 'Confirm');
    const g = await c.until('Invoices', S.inv2, {'Status': 'Posted', 'Number': /^INV/, 'Total': 500}, 90); S.no2 = g.Number; await trial(c); await ems.open('Invoices', S.inv2); S.sent9 = stamp(); await press(c, 'Send To MyInvois');
  }
  if (!S.cancel9) {
    c.eq('MyInvois State before', await answer(c, S.inv2), 'Valid'); await ems.open('Invoices', S.inv2); const r0 = await ems.press('Request Cancel'); c.refused('no reason', r0, /MyInvois Cancel Reason|fill in|required/i); await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(600);
    await c.rec('Invoices', S.inv2, {'MyInvois State': 'Valid', 'Status': 'Posted'}); await ems.open('Invoices', S.inv2); S.cancel9 = stamp(); await press(c, 'Request Cancel', {fill: {'MyInvois Cancel Reason': N.twice}});
  }
  await c.until('Invoices', S.inv2, {'MyInvois State': 'Cancelled', 'Status': 'Cancelled'}, 120); await c.lines('Invoices', S.inv2, 'MyInvois Documents', [{'MyInvois State': 'Cancelled', 'Name': S.no2}], {secs: 30}); c.saw('MyInvois Messages: ' + String((await api.get('Invoices', S.inv2, ['MyInvois Messages']))['MyInvois Messages'] || 'empty').replace(/\s+/g, ' ').slice(0, 200));
}, {limit: 330});

// ═══ part 7
const today = T.day(0), num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
await T.step(10, async c => {
  if (num((await api.get('Invoices', T.need('inv'), ['Amount Due']))['Amount Due']) > 0) { await ems.open('Invoices', S.inv); await ems.press('Pay', {confirm: false}); c.eq('amount offered', await ems.value('Payment Amount'), 400); await ems.fill({'Payment Method': 'Manual Payment (Bank)', 'Payment Date': today}); c.saved('Pay', await ems.submit()); }
  await c.until('Invoices', S.inv, {'Payment Status': 'Paid', 'Amount Due': 0, 'MyInvois State': 'Valid', 'Status': 'Posted'}, 120);
}, {limit: 200});

// ═══ part 8
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const ran = (wf, title, since) => process.getBuiltinModule('child_process').execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--title', title], {encoding: 'utf8', timeout: 60000}).split('\n').filter(l => / \| /.test(l) && l.includes(title));
await T.step(11, async c => {
  const all = []; for (const n of [S.no, S.cnNo, S.no2]) for (const d of await api.find('MyInvois Documents', n, ['Name', 'Type', 'Total', 'MyInvois State', 'MyInvois ID', 'Validation Time'], {pageSize: 10})) if (d.Name === n) all.push(d);
  const want = [[S.no, 'Customer Invoice', 500, 'Valid'], [S.cnNo, 'Customer Credit Note', 100, 'Valid'], [S.no2, 'Customer Invoice', 500, 'Cancelled']]; c.eq('documents', all.length, 3); for (const [n, ty, to, st] of want) { const d = all.find(x => x.Name === n) || {}; c.eq(n, `${d.Type} ${num(d.Total)} ${d['MyInvois State']}`, `${ty} ${to} ${st}`); c.ok(n + ' has a MyInvois ID', /^[A-Z0-9]{20,}$/.test(d['MyInvois ID'] || ''), `${d['MyInvois ID']} ${String(d['Validation Time']).slice(11, 16)}`); }
  const since = S.began, press = [], sent = []; for (const n of [S.no, S.cnNo, S.no2]) { press.push(...ran('6adad07bc097d7e1213817dc', n, since)); sent.push(...ran('6aec59f81dea6a7784fce3a9', n, since)); } const bad = [...press, ...sent].filter(l => !/\| done \|/.test(l)); c.ok('presses of Send To MyInvois answered', press.length >= 5, press.length); c.eq('sendings to LHDN', sent.length, 4); c.eq('failed or stopped runs', bad.length, 0); c.saw('sent at ' + sent.map(l => l.slice(11, 16)).join(', '));
}, {limit: 150});
