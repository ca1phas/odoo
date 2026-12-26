// ═══ part 1
// A replay sends nothing: the customer has no e-mail address then.
const LIVE = !T.round && T.run === 1, own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs');
S.names = S.names || {survey: T.name('garden survey'), customer: T.name('Signing Garden'), leaflet: T.name('survey leaflet'), first: T.name('signed quotation'), deposit: T.name('deposit first'), withdrawn: T.name('withdrawn offer'), shortened: T.name('shortened offer'), signer: 'Nurul Huda'}; const N = S.names;
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const makePdf = (file, line) => { const s = `BT /F1 16 Tf 60 760 Td (${line}) Tj ET`, o = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>', `<< /Length ${s.length} >>\nstream\n${s}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  let t = '%PDF-1.4\n'; const at = []; o.forEach((x, i) => { at.push(t.length); t += `${i + 1} 0 obj\n${x}\nendobj\n`; }); const x0 = t.length; t += `xref\n0 6\n0000000000 65535 f \n${at.map(a => String(a).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${x0}\n%%EOF\n`; fs.writeFileSync(file, t); return file; };
// choose a file on this computer for an attachment field of the open form: Add files, Local, the file, Confirm
const attach = async (field, file) => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Add files').first().click(); const pop = ems.page.locator('.UploadFilesTriggerPanel:visible').last(); await pop.waitFor({timeout: 10000});
  const [fc] = await Promise.all([ems.page.waitForEvent('filechooser', {timeout: 15000}), pop.getByText(/^\s*Local\s*$/).last().click()]); await fc.setFiles(file); await pop.getByText(path.basename(file)).first().waitFor({timeout: 30000}); await ems.idle(1500, 20000); await pop.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1000); };
await T.step(1, async c => {
  const file = makePdf(path.join(ems.dir, N.leaflet + '.pdf'), 'What a garden survey covers');
  if (!S.survey) { await ems.cancelNew(); await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.survey, 'Product Type': 'Service', 'Sales': 'on', 'Unit': 'Units', 'Sales Price': 500, 'Sales Taxes': '8% S', 'Invoicing Policy': 'Ordered quantities'}); await attach('Documents', file); await ems.fill({'Send Documents With': 'Quotations and Orders'}); const r = await ems.submit(); c.saved('product', r); S.survey = r.rowId; }
  const p = await api.get('Products', T.need('survey'), ['Documents', 'Send Documents With', 'Sales Price']); c.has('Documents', JSON.stringify(p.Documents || ''), N.leaflet); c.eq('Send Documents With', p['Send Documents With'], 'Quotations and Orders');
  if (!S.customer) { const r = await ems.create('Contacts', {'Name': N.customer, 'Country': 'Malaysia', 'State': 'Selangor', ...(LIVE ? {'Email': T.mail} : {})}, 'Contacts'); c.saved('customer', r); S.customer = r.rowId; }
  c.eq('Email of the customer', own((await api.get('Contacts', T.need('customer'), ['Email'])).Email), LIVE ? 'own address' : 'empty');
  c.eq('contacts under the company', (await api.related('Contacts', S.customer, 'Contacts', [])).length, 0);
  await c.lines('Products', S.survey, 'Variants', [{'Product': N.survey}], {secs: 60});
}, {limit: 240});
await T.step(2, async c => {
  if (!S.order) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.customer, 'Customer Reference': N.first, 'Expiration': T.day(7), 'Online Signature': 'on', 'Prepayment Percentage': 0, 'Salesperson': 'Boon Hong Chai (Travis)'});
    await ems.addRow('Order Lines', {'Product': N.survey, 'Quantity': 2}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
  await c.until('Orders', T.need('order'), {'Status': 'Quotation', 'Untaxed Amount': 1000, 'Tax': 80, 'Total': 1080, 'Expiration': T.day(7), 'Customer Reference': N.first, 'Salesperson': /Travis/}, 60);
  S.number = (await api.get('Orders', S.order, ['Number'])).Number; c.saw('number ' + S.number);
}, {limit: 200});
await T.step(3, async c => {
  await ems.open('Orders', T.need('order')); const p = await ems.press('Share for Signature'); c.saved('Share for Signature', p); c.saw('window: ' + String(p.window || '').slice(0, 200));
  const g = await c.until('Orders', S.order, {'Signing Link': /^https:\/\/\S+$/, 'Status': 'Quotation'}, 90);
  await ems.reload(); await c.form({'Status': 'Quotation'}); c.ok('the link stands on the form', /^https?:\/\/|nocoly/.test(String(await ems.value('Signing Link'))), 'read'); S.host = String(g['Signing Link'] || '').replace(/^(https:\/\/[^/]+\/[^/]+).*/, '$1'); c.saw('address begins with ' + S.host);
});

// ═══ part 2
const LIVE = !T.round && T.run === 1, own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), N = S.names;
const ran = (wf, title, since) => process.getBuiltinModule('child_process').execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').trim();
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
await T.step(4, async c => {
  const to = own((await api.get('Contacts', T.need('customer'), ['Email'])).Email); c.eq('recipient (Email of the customer)', to, LIVE ? 'own address' : 'empty');
  if (to !== (LIVE ? 'own address' : 'empty')) throw new Error('The recipient is not the one allowed: Send was not pressed');
  const link = (await api.get('Orders', T.need('order'), ['Signing Link']))['Signing Link'];
  if (!S.sentAt) {
    await ems.open('Orders', S.order); await ems.press('Send', {confirm: false}); await sleep(1200);
    const cc = await ems.value('Copy To'), msg = String(await ems.value('Message') || '');
    c.eq('Copy To', cc ? 'NOT EMPTY' : 'empty', 'empty'); c.has('message: number', msg, S.number); c.has('message: amount', msg, 'RM 1,080.00'); c.ok('message: the signing link of this order', msg.includes(link));
    if (cc || !msg.includes(S.number)) { await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); throw new Error('Copy To is not empty or the message is about another order: OK was not pressed'); }
    S.sentAt = now(); const r = await ems.submit(); c.saved('Send', r);
  }
  await c.until('Orders', S.order, {'Status': LIVE ? 'Quotation Sent' : 'Quotation'}, 90);
  const out = ran('6ab0aac1789584ded3230fe1', S.number, S.sentAt); const runs = out.split('\n').filter(l => l.includes(S.number)); c.eq('runs of Send Quotation', runs.length, 1); if (LIVE) c.has('the run mailed the quotation', runs[0] || '', 'Email quotation'); c.has('the run is done', runs[0] || '', '| done |');
  if (LIVE && !S.logged4) { S.logged4 = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step: 4, at: S.sentAt.slice(11), subject: `NOCOLY SDN. BHD. Quotation ${S.number} (${N.first})`, attachment: `Quotation - ${S.number}.pdf; ${N.leaflet}.pdf`, record: S.number}) + '\n'); }
}, {limit: 160});

// ═══ part 3
const LIVE = !T.round && T.run === 1, N = S.names, mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
// the customer's browser: a fresh window that has never seen the app
const signer = async id => { const link = (await api.get('Orders', id, ['Signing Link']))['Signing Link']; const g = await ems.browser.newContext({viewport: {width: 1200, height: 1500}, locale: 'en-US', timezoneId: 'Asia/Kuala_Lumpur'}); const p = await g.newPage(); p.setDefaultTimeout(15000); p.calls = [];
  p.on('response', async r => { if (/(submit|pass|SubmitWorkItem|getWorkItem|qiniu|upload|AddWorksheetRow|instance)/i.test(r.url()) && r.request().method() === 'POST') { let b = ''; try { b = (await r.text()).slice(0, 260); } catch (e) {} p.calls.push(`${r.status()} ${r.url().replace(/^https:\/\//, '').replace(/[0-9a-f]{20,}/g, '…').slice(0, 90)} ${b}`); } });
  await p.goto(link, {waitUntil: 'domcontentloaded', timeout: 60000}); await p.locator('.customFormItem, .Font17, .Font20').first().waitFor({timeout: 40000}).catch(() => {}); await sleep(5000); return {p, close: () => g.close().catch(() => {})}; };
await T.step(5, async c => {
  const w = await signer(T.need('order')), p = w.p;
  try {
    c.ok('no login asked', !/login|sign.?in/i.test(p.url()) && !(await p.locator('input[type=password]:visible').count()), p.url().replace(/[0-9a-f]{20,}/g, '…'));
    const t = mask(await p.locator('body').innerText()); for (const x of [S.number, N.customer, N.survey, '2.00', '500.00', '1,000.00', '80.00', '1,080.00']) c.has('page shows', t, x); c.ok('no cost, no margin', !/\bcost\b|margin/i.test(t), (t.match(/.{0,20}(\bcost\b|margin).{0,20}/i) || ['neither word'])[0]);
    const edit = await p.locator('.customFormItem').evaluateAll(es => es.filter(e => [...e.querySelectorAll('input, textarea, [contenteditable=true], .customFormControlBox:not(.controlDisabled)')].some(i => i.offsetWidth && !i.disabled && !i.readOnly && !i.closest('.controlDisabled'))).map(e => (e.querySelector('.customFormItemLabel') || e).innerText.replace(/[\s*]+/g, ' ').trim().slice(0, 30)));
    c.saw('fields that take something: ' + edit.join(', ')); const adds = await p.getByText('Add Signature', {exact: true}).count(); c.eq('Add Signature', adds, 1);
    await p.getByText('Accept & Sign', {exact: true}).last().click(); const seen = new Set(); for (let i = 0; i < 20; i++) { for (const m of await p.locator('.hap-message-notice:visible, .ant-message-notice:visible, .alertDialog:visible, .hap-modal:visible, .customFormErrorMessage:visible, .customFormItemError:visible, [class*=rrorMessage]:visible').allInnerTexts().catch(() => [])) if (m.trim()) seen.add(m.replace(/\s+/g, ' ').trim().slice(0, 120)); await sleep(200); }
    c.ok('refused without signature and name', [...seen].some(m => /please|required|correct|fill/i.test(m)), [...seen].join(' · ') || 'no message'); await p.screenshot({path: ems.dir + '/E2E-NEW-31-refused.jpg', type: 'jpeg', quality: 60});
    c.ok('nothing was submitted', !p.calls.some(x => /submit|pass/i.test(x.split(' ')[1])), p.calls.map(x => x.slice(0, 80)).join(' ; '));
  } finally { await w.close(); }
  await sleep(4000); const g = await api.get('Orders', S.order, ['Status', 'Signed By', 'Signed On']); c.eq('Status', g.Status, LIVE ? 'Quotation Sent' : 'Quotation'); c.eq('Signed By', g['Signed By'], ''); c.eq('Signed On', g['Signed On'], '');
});

// ═══ part 4
const LIVE = !T.round && T.run === 1, N = S.names, mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
// the customer's browser: a fresh window that has never seen the app
const signer = async id => { const link = (await api.get('Orders', id, ['Signing Link']))['Signing Link']; const g = await ems.browser.newContext({viewport: {width: 1200, height: 1500}, locale: 'en-US', timezoneId: 'Asia/Kuala_Lumpur'}); const p = await g.newPage(); p.setDefaultTimeout(15000); p.up = '';
  p.on('requestfinished', async r => { if (/\/putb64\//.test(r.url())) { const a = await r.response(); let b = ''; try { b = (await a.text()).slice(0, 80).trim(); } catch (e) {} p.up = `${a.status()} ${b}`; } });
  await p.goto(link, {waitUntil: 'domcontentloaded', timeout: 60000}); await p.locator('.customFormItem').first().waitFor({timeout: 25000}).catch(() => {}); await sleep(5000);
  return {p, text: async () => mask(await p.locator('body').innerText()), offers: async () => (await p.getByText('Add Signature', {exact: true}).filter({visible: true}).count()) > 0, close: () => g.close().catch(() => {})}; };
// draw a signature with the mouse and confirm it; '' = stored, else what the upload answered
const draw = async p => { await p.getByText('Add Signature', {exact: true}).click(); const cv = p.locator('canvas:visible').last(); await cv.waitFor({timeout: 10000}); await sleep(500); const b = await cv.boundingBox(), y = b.y + b.height / 2; await p.mouse.move(b.x + 40, y); await p.mouse.down();
  for (const [dx, dy] of [[70, -30], [90, 25], [120, -25], [150, 20], [190, -10], [230, 5]]) await p.mouse.move(b.x + dx, y + dy, {steps: 6}); await p.mouse.up(); await sleep(400); await p.getByText(/^\s*Confirm\s*$/).last().click(); for (let i = 0; i < 60 && !p.up; i++) await sleep(250); await sleep(1500); return /^200/.test(p.up) ? '' : (p.up || 'no answer'); };
const accept = async (p, name) => { const it = p.locator('.customFormItem').filter({hasText: 'Signed By'}).first(); await it.locator('.customFormControlBox, input, textarea').first().click(); await p.keyboard.type(name); await p.keyboard.press('Tab'); await sleep(500); await p.getByText('Accept & Sign', {exact: true}).last().click(); await sleep(6000); return mask(await p.locator('body').innerText()).slice(0, 300); };
const WHY = up => `The signature drawn on the page cannot be stored with this test connection: POST www.nocoly.com/file/mingdao/upload/putb64/… answered "${up}" (BUILDING.md: the connection replaces the header that the upload needs). `;
{ const w = await signer(T.need('order')); let up = ''; try { up = await draw(w.p); await w.p.screenshot({path: `${ems.dir}/${T.id}-6-upload.jpg`, type: 'jpeg', quality: 60});
  if (up) { S.noSign = up; const shown = await w.p.locator('.hap-message-notice:visible, .alertDialog:visible, .hap-modal:visible').allInnerTexts(); T.skip(6, WHY(up) + `The page says ${shown.length ? '"' + shown.join(' ').slice(0, 80) + '"' : 'nothing'}, the drawing window stays open. Accept & Sign was not pressed: no signature, no confirmation, no second mail.`); T.skip(7, 'needs the first signature of step 6'); }
  else {
    await T.step(6, async c => { S.signAt = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' '); c.saw('page after signing: ' + await accept(w.p, N.signer)); const g = await c.until('Orders', S.order, {'Status': 'Sales Order', 'Signed By': N.signer, 'Signed On': x => String(x).slice(0, 10) === T.day(0)}, 120); S.signedOn = g['Signed On']; c.ok('signature stored', !!(await api.get('Orders', S.order, ['Signature'])).Signature); });
    await T.step(7, async c => { const v = await signer(S.order); try { const t = await v.text(); c.saw('second visit: ' + t.slice(0, 160)); c.ok('no second signature', !(await v.offers()), t.slice(0, 120)); } finally { await v.close(); }
      await c.rec('Orders', S.order, {'Signed By': N.signer, 'Signed On': T.need('signedOn')}); await ems.open('Orders', S.order); c.ok('Share for Signature is gone', !(await ems.buttons()).some(b => b.name === 'Share for Signature' && b.enabled)); });
  } } finally { await w.close(); } }
const g = await api.get('Orders', S.order, ['Status', 'Signed By']); log(g);

// ═══ part 5
const LIVE = !T.round && T.run === 1, N = S.names, mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
// the customer's browser: a fresh window that has never seen the app
const signer = async id => { const link = (await api.get('Orders', id, ['Signing Link']))['Signing Link']; const g = await ems.browser.newContext({viewport: {width: 1200, height: 1500}, locale: 'en-US', timezoneId: 'Asia/Kuala_Lumpur'}); const p = await g.newPage(); p.setDefaultTimeout(15000); p.up = '';
  p.on('requestfinished', async r => { if (/\/putb64\//.test(r.url())) { const a = await r.response(); let b = ''; try { b = (await a.text()).slice(0, 80).trim(); } catch (e) {} p.up = `${a.status()} ${b}`; } });
  await p.goto(link, {waitUntil: 'domcontentloaded', timeout: 60000}); await p.locator('.customFormItem').first().waitFor({timeout: 25000}).catch(() => {}); await sleep(5000);
  return {p, text: async () => mask(await p.locator('body').innerText()), offers: async () => (await p.getByText('Add Signature', {exact: true}).filter({visible: true}).count()) > 0, close: () => g.close().catch(() => {})}; };
// draw a signature with the mouse and confirm it; '' = stored, else what the upload answered
const draw = async p => { await p.getByText('Add Signature', {exact: true}).click(); const cv = p.locator('canvas:visible').last(); await cv.waitFor({timeout: 10000}); await sleep(500); const b = await cv.boundingBox(), y = b.y + b.height / 2; await p.mouse.move(b.x + 40, y); await p.mouse.down();
  for (const [dx, dy] of [[70, -30], [90, 25], [120, -25], [150, 20], [190, -10], [230, 5]]) await p.mouse.move(b.x + dx, y + dy, {steps: 6}); await p.mouse.up(); await sleep(400); await p.getByText(/^\s*Confirm\s*$/).last().click(); for (let i = 0; i < 60 && !p.up; i++) await sleep(250); await sleep(1500); return /^200/.test(p.up) ? '' : (p.up || 'no answer'); };
const accept = async (p, name) => { const it = p.locator('.customFormItem').filter({hasText: 'Signed By'}).first(); await it.locator('.customFormControlBox, input, textarea').first().click(); await p.keyboard.type(name); await p.keyboard.press('Tab'); await sleep(500); await p.getByText('Accept & Sign', {exact: true}).last().click(); await sleep(6000); return mask(await p.locator('body').innerText()).slice(0, 300); };
const WHY = up => `The signature drawn on the page cannot be stored with this test connection: POST www.nocoly.com/file/mingdao/upload/putb64/… answered "${up}" (BUILDING.md: the connection replaces the header that the upload needs). `;
const quote = async (c, key, ref, days, more) => { if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.customer, 'Customer Reference': ref, 'Expiration': T.day(days), 'Online Signature': 'on', ...more}); await ems.addRow('Order Lines', {'Product': N.survey, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S[key] = r.rowId; }
  await c.until('Orders', T.need(key), {'Status': 'Quotation', 'Total': 540, 'Expiration': T.day(days), 'Online Signature': /^(1|true|on|yes|✓)$/i}, 60); S[key + 'No'] = (await api.get('Orders', S[key], ['Number'])).Number; };
const share = async (c, key) => { if (!(await api.get('Orders', S[key], ['Signing Link']))['Signing Link']) { await ems.open('Orders', S[key]); c.saved('Share for Signature', await ems.press('Share for Signature')); } await c.until('Orders', S[key], {'Signing Link': /^https:\/\/\S+$/}, 90); };
await T.step(8, async c => {
  await quote(c, 'dep', N.deposit, 0, {'Prepayment Percentage': 50}); await c.until('Orders', S.dep, {'Prepayment Amount': 270}, 30); await share(c, 'dep');
  const w = await signer(S.dep); try { const t = await w.text(); c.has('the page opens on the last day of the offer', t, S.depNo); c.has('total on the page', t, '540.00'); c.ok('Accept & Sign is offered', await w.offers(), t.slice(0, 200));
    const up = S.noSign && !T.round ? S.noSign : await draw(w.p); if (up) { S.noSign = up; c.saw('NOT TESTED: the signing itself. ' + WHY(up)); }
    else { c.saw('page after signing: ' + await accept(w.p, N.signer)); await c.until('Orders', S.dep, {'Signed By': N.signer, 'Signed On': x => String(x).slice(0, 10) === T.day(0)}, 90); await sleep(8000); } } finally { await w.close(); }
  await c.rec('Orders', S.dep, {'Status': 'Quotation'});
}, {limit: 240});
await T.step(9, async c => {
  if ((await api.get('Orders', T.need('dep'), ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.dep); const p = await ems.press('Confirm'); c.saved('Confirm', p); }
  await c.until('Orders', S.dep, {'Status': 'Sales Order', 'Total': 540}, 90); if (!S.noSign) c.ok('signature still there', !!(await api.get('Orders', S.dep, ['Signature'])).Signature); else c.saw('NOT TESTED: that the signature stays, because none could be stored');
  await ems.reload(); await c.form({'Status': 'Sales Order'}); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('Share for Signature is gone after Confirm', !b.includes('Share for Signature'), b.join(', '));
}, {limit: 180});

// ═══ part 6
const LIVE = !T.round && T.run === 1, N = S.names, mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
// the customer's browser: a fresh window that has never seen the app
const signer = async id => { const link = (await api.get('Orders', id, ['Signing Link']))['Signing Link']; const g = await ems.browser.newContext({viewport: {width: 1200, height: 1500}, locale: 'en-US', timezoneId: 'Asia/Kuala_Lumpur'}); const p = await g.newPage(); p.setDefaultTimeout(15000); p.up = '';
  p.on('requestfinished', async r => { if (/\/putb64\//.test(r.url())) { const a = await r.response(); let b = ''; try { b = (await a.text()).slice(0, 80).trim(); } catch (e) {} p.up = `${a.status()} ${b}`; } });
  await p.goto(link, {waitUntil: 'domcontentloaded', timeout: 60000}); await p.locator('.customFormItem').first().waitFor({timeout: 25000}).catch(() => {}); await sleep(5000);
  return {p, text: async () => mask(await p.locator('body').innerText()), offers: async () => (await p.getByText('Add Signature', {exact: true}).filter({visible: true}).count()) > 0, close: () => g.close().catch(() => {})}; };
// draw a signature with the mouse and confirm it; '' = stored, else what the upload answered
const draw = async p => { await p.getByText('Add Signature', {exact: true}).click(); const cv = p.locator('canvas:visible').last(); await cv.waitFor({timeout: 10000}); await sleep(500); const b = await cv.boundingBox(), y = b.y + b.height / 2; await p.mouse.move(b.x + 40, y); await p.mouse.down();
  for (const [dx, dy] of [[70, -30], [90, 25], [120, -25], [150, 20], [190, -10], [230, 5]]) await p.mouse.move(b.x + dx, y + dy, {steps: 6}); await p.mouse.up(); await sleep(400); await p.getByText(/^\s*Confirm\s*$/).last().click(); for (let i = 0; i < 60 && !p.up; i++) await sleep(250); await sleep(1500); return /^200/.test(p.up) ? '' : (p.up || 'no answer'); };
const accept = async (p, name) => { const it = p.locator('.customFormItem').filter({hasText: 'Signed By'}).first(); await it.locator('.customFormControlBox, input, textarea').first().click(); await p.keyboard.type(name); await p.keyboard.press('Tab'); await sleep(500); await p.getByText('Accept & Sign', {exact: true}).last().click(); await sleep(6000); return mask(await p.locator('body').innerText()).slice(0, 300); };
const WHY = up => `The signature drawn on the page cannot be stored with this test connection: POST www.nocoly.com/file/mingdao/upload/putb64/… answered "${up}" (BUILDING.md: the connection replaces the header that the upload needs). `;
const quote = async (c, key, ref, days, more) => { if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.customer, 'Customer Reference': ref, 'Expiration': T.day(days), 'Online Signature': 'on', ...more}); await ems.addRow('Order Lines', {'Product': N.survey, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S[key] = r.rowId; }
  await c.until('Orders', T.need(key), {'Status': 'Quotation', 'Total': 540, 'Expiration': T.day(days), 'Online Signature': /^(1|true|on|yes|✓)$/i}, 60); S[key + 'No'] = (await api.get('Orders', S[key], ['Number'])).Number; };
const share = async (c, key) => { if (!(await api.get('Orders', S[key], ['Signing Link']))['Signing Link']) { await ems.open('Orders', S[key]); c.saved('Share for Signature', await ems.press('Share for Signature')); } await c.until('Orders', S[key], {'Signing Link': /^https:\/\/\S+$/}, 90); };

// what a customer sees who opens the link: the page, and whether it still takes a signature
const visit = async (c, id, no, tag) => { const w = await signer(id); try { const t = await w.text(), open = await w.offers(); await w.p.screenshot({path: `${ems.dir}/${T.id}-${tag}.jpg`, type: 'jpeg', quality: 60}); c.saw(`the page says: ${t.replace(/^Restored to .*?Cancel Save /, '').slice(0, 130)}; Accept & Sign ${open ? 'is offered' : 'is not offered'}`);
  if (!open) { await w.p.getByText('Accept & Sign', {exact: true}).last().click({timeout: 8000}).catch(() => {}); await sleep(2500); const m = await w.text(); c.ok('Accept & Sign answers that the offer is over', /can no longer be accepted/.test(m), m.slice(-260)); }      // since 26 Dec, 19:30: the page of an offer that is over has no place to sign
  if (open) { const up = S.noSign && !T.round ? S.noSign : await draw(w.p); if (up) { S.noSign = up; c.saw('NOT TESTED: the signing itself. ' + WHY(up).slice(0, 170)); } else { c.saw('page after signing: ' + (await accept(w.p, 'Somebody Else')).slice(0, 120)); await sleep(20000); } } return open; } finally { await w.close(); } };
await T.step(10, async c => {
  await quote(c, 'gone', N.withdrawn, 7, {}); await share(c, 'gone');
  if ((await api.get('Orders', S.gone, ['Status'])).Status !== 'Cancelled') { await ems.open('Orders', S.gone); c.saved('Cancel', await ems.press('Cancel')); } await c.until('Orders', S.gone, {'Status': 'Cancelled'}, 90);
  S.goneOpen = await visit(c, S.gone, S.goneNo, '10-cancelled'); c.ok('the page takes no signature any more', !S.goneOpen, S.goneOpen ? 'Add Signature is still there' : 'no place to sign'); await c.rec('Orders', S.gone, {'Status': 'Cancelled', 'Signed On': ''});
}, {limit: 240});
await T.step(11, async c => {
  await quote(c, 'short', N.shortened, 7, {}); await share(c, 'short');
  if ((await api.get('Orders', S.short, ['Expiration'])).Expiration !== T.day(-1)) c.saved('Expiration set to yesterday', await ems.edit('Orders', S.short, {'Expiration': T.day(-1)})); await c.until('Orders', S.short, {'Expiration': T.day(-1)}, 30);
  await sleep(6000); await ems.reload(); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('Share for Signature is gone', !b.includes('Share for Signature'), b.join(', ')); c.saw('link still on the record: ' + !!(await api.get('Orders', S.short, ['Signing Link']))['Signing Link']);
  const open = await visit(c, S.short, S.shortNo, '11-expired'); c.ok('the page takes no signature any more', !open, open ? 'Accept & Sign is still offered' : 'not offered'); await c.rec('Orders', S.short, {'Status': 'Quotation'});
}, {limit: 240});

// ═══ part 7
const LIVE = !T.round && T.run === 1, N = S.names, mask = t => String(t).replace(/\s+/g, ' ').split(T.mail).join('[own address]');
// the customer's browser: a fresh window that has never seen the app
const signer = async id => { const link = (await api.get('Orders', id, ['Signing Link']))['Signing Link']; const g = await ems.browser.newContext({viewport: {width: 1200, height: 1500}, locale: 'en-US', timezoneId: 'Asia/Kuala_Lumpur'}); const p = await g.newPage(); p.setDefaultTimeout(15000); p.up = '';
  p.on('requestfinished', async r => { if (/\/putb64\//.test(r.url())) { const a = await r.response(); let b = ''; try { b = (await a.text()).slice(0, 80).trim(); } catch (e) {} p.up = `${a.status()} ${b}`; } });
  await p.goto(link, {waitUntil: 'domcontentloaded', timeout: 60000}); await p.locator('.customFormItem').first().waitFor({timeout: 25000}).catch(() => {}); await sleep(5000);
  return {p, text: async () => mask(await p.locator('body').innerText()), offers: async () => (await p.getByText('Add Signature', {exact: true}).filter({visible: true}).count()) > 0, close: () => g.close().catch(() => {})}; };
// draw a signature with the mouse and confirm it; '' = stored, else what the upload answered
const draw = async p => { await p.getByText('Add Signature', {exact: true}).click(); const cv = p.locator('canvas:visible').last(); await cv.waitFor({timeout: 10000}); await sleep(500); const b = await cv.boundingBox(), y = b.y + b.height / 2; await p.mouse.move(b.x + 40, y); await p.mouse.down();
  for (const [dx, dy] of [[70, -30], [90, 25], [120, -25], [150, 20], [190, -10], [230, 5]]) await p.mouse.move(b.x + dx, y + dy, {steps: 6}); await p.mouse.up(); await sleep(400); await p.getByText(/^\s*Confirm\s*$/).last().click(); for (let i = 0; i < 60 && !p.up; i++) await sleep(250); await sleep(1500); return /^200/.test(p.up) ? '' : (p.up || 'no answer'); };
const accept = async (p, name) => { const it = p.locator('.customFormItem').filter({hasText: 'Signed By'}).first(); await it.locator('.customFormControlBox, input, textarea').first().click(); await p.keyboard.type(name); await p.keyboard.press('Tab'); await sleep(500); await p.getByText('Accept & Sign', {exact: true}).last().click(); await sleep(6000); return mask(await p.locator('body').innerText()).slice(0, 300); };
const WHY = up => `The signature drawn on the page cannot be stored with this test connection: POST www.nocoly.com/file/mingdao/upload/putb64/… answered "${up}" (BUILDING.md: the connection replaces the header that the upload needs). `;
const ran = (wf, title, since) => process.getBuiltinModule('child_process').execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => l.includes(title));
await T.step(12, async c => {
  if ((await api.get('Orders', T.need('short'), ['Status'])).Status !== 'Cancelled') { await ems.open('Orders', S.short); c.saved('Cancel', await ems.press('Cancel')); } await c.until('Orders', S.short, {'Status': 'Cancelled'}, 90); await sleep(8000);
  const day = T.day(0) + ' 00:00', sent = [], signed = [], bad = []; for (const n of [S.number, S.depNo, S.goneNo, S.shortNo]) { for (const l of ran('6ab0aac1789584ded3230fe1', n, day)) { if (/Email (quotation|order confirmation)/.test(l)) sent.push(l.slice(0, 16) + ' ' + n + ' ' + l.match(/Email (quotation|order confirmation)/)[0]); if (!/\| done \|/.test(l)) bad.push(l.slice(0, 60)); } for (const l of ran('6ab28144e606b26d2601895f', n, day)) { signed.push(l.slice(0, 16) + ' ' + n); if (!/\| done \|/.test(l)) bad.push(l.slice(0, 60)); } }
  c.saw('mails: ' + (sent.join(' ; ') || 'none') + ' | runs of Signed: ' + (signed.join(' ; ') || 'none')); c.eq('mails', sent.length, LIVE ? (S.noSign ? 1 : 2) : 0); c.eq('failed or stopped runs', bad.length, 0); if (S.noSign) c.saw('One mail instead of two, because the signature of step 6 could not be stored');
}, {limit: 200});
