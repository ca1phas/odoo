// ═══ part 1
// A replay sends nothing: the customer has no e-mail address then.
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs');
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
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), N = S.names;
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
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), N = S.names, {signer} = process.mainModule.require(path.join(L.ROOT, 'lib/signer.js'))(ems, api, L, T);      // the customer's browser: a fresh window that has never seen the app
await T.step(5, async c => {
  const w = await signer(T.need('order')), p = w.p;
  try {
    c.ok('no login asked', !/login|sign.?in/i.test(p.url()) && !(await p.locator('input[type=password]:visible').count()), p.url().replace(/[0-9a-f]{20,}/g, '…'));
    const t = await w.text(); for (const x of [S.number, N.customer, N.survey, '2.00', '500.00', '1,000.00', '80.00', '1,080.00']) c.has('page shows', t, x); c.ok('no cost, no margin', !/\bcost\b|margin/i.test(t), (t.match(/.{0,20}(\bcost\b|margin).{0,20}/i) || ['neither word'])[0]);
    c.eq('Add Signature', await p.getByText('Add Signature', {exact: true}).count(), 1);
    const seen = await w.press(4000); c.ok('refused without signature and name', seen.some(m => /please|required|correct|fill/i.test(m)), seen.join(' · ') || 'no message'); await p.screenshot({path: `${ems.dir}/${T.id}-refused.jpg`, type: 'jpeg', quality: 60});
    c.ok('nothing was submitted', !w.calls.some(x => /submit|pass/i.test(x.split(' ')[1])), w.calls.map(x => x.slice(0, 80)).join(' ; '));
  } finally { await w.close(); }
  await sleep(4000); const g = await api.get('Orders', S.order, ['Status', 'Signed By', 'Signed On']); c.eq('Status', g.Status, LIVE ? 'Quotation Sent' : 'Quotation'); c.eq('Signed By', g['Signed By'], ''); c.eq('Signed On', g['Signed On'], '');
}, {limit: 240});

// ═══ part 4
// The customer signs. The machine does it on the page of the link; if it cannot store the drawing, a person has to sign (the step says so and is blocked) and steady/mails.sh signed goes on from here
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), N = S.names, {signer} = process.mainModule.require(path.join(L.ROOT, 'lib/signer.js'))(ems, api, L, T), fs = process.getBuiltinModule('fs');
const ran = (wf, title, since) => process.getBuiltinModule('child_process').execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => l.includes(title));
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
await T.step(6, async c => {
  if (!(await api.get('Orders', T.need('order'), ['Signed By']))['Signed By']) {
    const w = await signer(S.order); try { const no = await w.sign(N.signer); await w.p.screenshot({path: `${ems.dir}/${T.id}-6-signed.jpg`, type: 'jpeg', quality: 60});
      if (no) { const e = new Error(`${no}. A PERSON HAS TO SIGN: open the link in the field Signing Link of order ${S.number} (it also stands in the e-mail of step 4), draw a signature, type a name, press Accept & Sign. Then: steady/mails.sh signed`); e.blocked = true; throw e; }
      S.byMachine = true; c.saw('the page says: ' + w.said); } finally { await w.close(); } }
  const g = await c.until('Orders', S.order, {'Status': 'Sales Order', 'Signed By': S.byMachine ? N.signer : /\S/, 'Signed On': S.byMachine ? x => String(x).slice(0, 10) === T.day(0) : /^\d{4}-/}, 120); S.signedOn = g['Signed On']; c.saw(S.byMachine ? 'signed by the machine' : 'signed by hand'); c.ok('signature stored', !!(await api.get('Orders', S.order, ['Signature'])).Signature);
  const day = String(S.signedOn).slice(0, 10) + ' 00:00', told = ran('6ab28144e606b26d2601895f', S.number, day); c.has('Travis is told', told.join(' '), `${S.number} was signed by ${g['Signed By']}`);
  const l = await poll(async () => ran('6ab0aac1789584ded3230fe1', S.number, day).filter(x => /Email order confirmation/.test(x)), v => v && (!LIVE || v.length), LIVE ? 90 : 5); c.eq('order confirmations that went out by themselves', (l || []).length, LIVE ? 1 : 0);
  if (LIVE && !S.logged6) { S.logged6 = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step: 6, at: String(S.signedOn).slice(11, 16), subject: `NOCOLY SDN. BHD. Order ${S.number} (${N.first})`, attachment: `Order - ${S.number}.pdf; ${N.leaflet}.pdf`, record: S.number}) + '\n'); }
}, {limit: 330});
await T.step(7, async c => {
  const w = await signer(T.need('order')); try { const t = await w.text(); c.saw('second visit: ' + t.slice(0, 160)); c.ok('no second signature', !(await w.offers()), t.slice(0, 120)); } finally { await w.close(); }
  await c.rec('Orders', S.order, {'Signed On': T.need('signedOn')}); await ems.open('Orders', S.order); c.ok('Share for Signature is gone', !(await ems.buttons()).some(b => b.name === 'Share for Signature' && b.enabled));
}, {limit: 200});

// ═══ part 5
const N = S.names, {signer} = process.mainModule.require(path.join(L.ROOT, 'lib/signer.js'))(ems, api, L, T);
const quote = async (c, key, ref, days, more) => { if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.customer, 'Customer Reference': ref, 'Expiration': T.day(days), 'Online Signature': 'on', ...more}); await ems.addRow('Order Lines', {'Product': N.survey, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S[key] = r.rowId; }
  await c.until('Orders', T.need(key), {'Status': 'Quotation', 'Total': 540, 'Expiration': T.day(days), 'Online Signature': /^(1|true|on|yes|✓)$/i}, 60); S[key + 'No'] = (await api.get('Orders', S[key], ['Number'])).Number; };
const share = async (c, key) => { if (!(await api.get('Orders', S[key], ['Signing Link']))['Signing Link']) { await ems.open('Orders', S[key]); c.saved('Share for Signature', await ems.press('Share for Signature')); } await c.until('Orders', S[key], {'Signing Link': /^https:\/\/\S+$/}, 90); };
await T.step(8, async c => {
  await quote(c, 'dep', N.deposit, 0, {'Prepayment Percentage': 50}); await c.until('Orders', S.dep, {'Prepayment Amount': 270}, 30); await share(c, 'dep');
  if (!(await api.get('Orders', S.dep, ['Signed By']))['Signed By']) { const w = await signer(S.dep); try { const t = await w.text(); c.has('the page opens on the last day of the offer', t, S.depNo); c.has('total on the page', t, '540.00'); c.ok('Accept & Sign is offered', await w.offers(), t.slice(0, 200)); c.eq('the signature is stored', await w.sign(N.signer), ''); c.saw('the page says: ' + (w.said || '')); } finally { await w.close(); } }
  await c.until('Orders', S.dep, {'Signed By': N.signer, 'Signed On': x => String(x).slice(0, 10) === T.day(0)}, 90); await sleep(12000); c.ok('signature stored', !!(await api.get('Orders', S.dep, ['Signature'])).Signature); await c.rec('Orders', S.dep, {'Status': 'Quotation'});
}, {limit: 300});
await T.step(9, async c => {
  if ((await api.get('Orders', T.need('dep'), ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.dep); const p = await ems.press('Confirm'); c.saved('Confirm', p); }
  await c.until('Orders', S.dep, {'Status': 'Sales Order', 'Total': 540}, 90); c.ok('signature still there', !!(await api.get('Orders', S.dep, ['Signature'])).Signature);
  await ems.reload(); await c.form({'Status': 'Sales Order'}); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('Share for Signature is gone after Confirm', !b.includes('Share for Signature'), b.join(', '));
}, {limit: 180});

// ═══ part 6
const N = S.names, {signer} = process.mainModule.require(path.join(L.ROOT, 'lib/signer.js'))(ems, api, L, T);
const quote = async (c, key, ref, days, more) => { if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.customer, 'Customer Reference': ref, 'Expiration': T.day(days), 'Online Signature': 'on', ...more}); await ems.addRow('Order Lines', {'Product': N.survey, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S[key] = r.rowId; await c.until('Orders', T.need(key), {'Status': 'Quotation', 'Total': 540, 'Expiration': T.day(days), 'Online Signature': /^(1|true|on|yes|✓)$/i}, 60); }
  S[key + 'No'] = (await api.get('Orders', T.need(key), ['Number'])).Number; };
const share = async (c, key) => { if (!(await api.get('Orders', S[key], ['Signing Link']))['Signing Link']) { await ems.open('Orders', S[key]); c.saved('Share for Signature', await ems.press('Share for Signature')); } await c.until('Orders', S[key], {'Signing Link': /^https:\/\/\S+$/}, 90); };
// what a customer sees who opens the link: the page, and whether it still takes a signature. The page of an offer that is over has no place to sign (since 26 Dec, 19:30); if it had one, the machine signs, to see what the app makes of it
const visit = async (c, id, tag) => { const w = await signer(id); try { const t = await w.text(), open = await w.offers(); await w.p.screenshot({path: `${ems.dir}/${T.id}-${tag}.jpg`, type: 'jpeg', quality: 60}); c.saw(`the page says: ${t.replace(/^Restored to .*?Cancel Save /, '').slice(0, 130)}; a place to sign: ${open ? 'yes' : 'no'}`);
  if (!open) { const m = (await w.press(4000)).join(' ') + ' ' + await w.text(); c.ok('Accept & Sign answers that the offer is over', /can no longer be accepted/.test(m), m.slice(0, 260)); } else { const no = await w.sign('Somebody Else'); c.saw(no || 'the page says after signing: ' + w.said); await sleep(20000); } return open; } finally { await w.close(); } };
await T.step(10, async c => {
  await quote(c, 'gone', N.withdrawn, 7, {}); await share(c, 'gone');
  if ((await api.get('Orders', S.gone, ['Status'])).Status !== 'Cancelled') { await ems.open('Orders', S.gone); c.saved('Cancel', await ems.press('Cancel')); } await c.until('Orders', S.gone, {'Status': 'Cancelled'}, 90);
  const open = await visit(c, S.gone, '10-cancelled'); c.ok('the page takes no signature any more', !open, open ? 'Add Signature is still there' : 'no place to sign'); await c.rec('Orders', S.gone, {'Status': 'Cancelled', 'Signed On': ''});
}, {limit: 240});
await T.step(11, async c => {
  await quote(c, 'short', N.shortened, 7, {}); await share(c, 'short');
  if ((await api.get('Orders', S.short, ['Expiration'])).Expiration !== T.day(-1)) c.saved('Expiration set to yesterday', await ems.edit('Orders', S.short, {'Expiration': T.day(-1)})); await c.until('Orders', S.short, {'Expiration': T.day(-1)}, 30);
  await sleep(6000); await ems.open('Orders', S.short); const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('Share for Signature is gone', !b.includes('Share for Signature'), b.join(', ')); c.saw('link still on the record: ' + !!(await api.get('Orders', S.short, ['Signing Link']))['Signing Link']);
  const open = await visit(c, S.short, '11-expired'); c.ok('the page takes no signature any more', !open, open ? 'Accept & Sign is still offered' : 'not offered'); await c.rec('Orders', S.short, {'Status': 'Quotation'});
}, {limit: 240});

// ═══ part 7
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), N = S.names;
const ran = (wf, title, since) => process.getBuiltinModule('child_process').execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--title', title, '--steps'], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => l.includes(title));
await T.step(12, async c => {
  T.need('signedOn');      // the two mails can be counted only when the offer of step 6 is signed
  if ((await api.get('Orders', T.need('short'), ['Status'])).Status !== 'Cancelled') { await ems.open('Orders', S.short); c.saved('Cancel', await ems.press('Cancel')); } await c.until('Orders', S.short, {'Status': 'Cancelled'}, 90); await sleep(8000);
  const day = String((await api.get('Contacts', T.need('customer'), ['Creation Time']))['Creation Time']).slice(0, 16), sent = [], signed = [], bad = []; for (const n of [S.number, S.depNo, S.goneNo, S.shortNo]) { for (const l of ran('6ab0aac1789584ded3230fe1', n, day)) { if (/Email (quotation|order confirmation)/.test(l)) sent.push(l.slice(0, 16) + ' ' + n + ' ' + l.match(/Email (quotation|order confirmation)/)[0]); if (!/\| done \|/.test(l)) bad.push(l.slice(0, 60)); } for (const l of ran('6ab28144e606b26d2601895f', n, day)) { signed.push(l.slice(0, 16) + ' ' + n); if (!/\| done \|/.test(l)) bad.push(l.slice(0, 60)); } }
  c.saw('mails: ' + (sent.join(' ; ') || 'none') + ' | runs of Signed: ' + (signed.join(' ; ') || 'none')); c.eq('mails', sent.length, LIVE ? 2 : 0); c.eq('runs of Signed: confirm the order', signed.length, 2); c.eq('failed or stopped runs', bad.length, 0);
}, {limit: 200});
