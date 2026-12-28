// ═══ part 1
// a replay (LIVE = false) leaves out step 5: nothing is mailed
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS';
S.names = S.names || {zul: T.name('Driver Zul'), mei: T.name('Driver Mei'), motors: T.name('Mail Motors'), van: T.name('Mail Van'), m1: T.name('MAIL 1'), m2: T.name('MAIL 2'), m3: T.name('MAIL 3')}; const N = S.names;
await T.step(1, async c => {
  for (const [k, v] of [['zul', LIVE ? {'Work Email': T.mail} : {}], ['mei', {}]]) if (!S[k]) { const r = await ems.create('Employees', {'Employee Name': N[k], ...v}, 'Employees'); c.saved(k, r); S[k] = r.rowId; }
  if (!S.motors) { const r = await ems.create('Manufacturers', {'Name': N.motors}, 'All'); c.saved('manufacturer', r); S.motors = r.rowId; }
  if (!S.van) { const r = await ems.create('Models', {'Model name': N.van, 'Manufacturer': N.motors, 'Vehicle Type': 'Car'}, 'All'); c.saved('model', r); S.van = r.rowId; } S.vanName = (await c.until('Models', S.van, {'Display Name': new RegExp(N.van)}, 60))['Display Name'];
  for (const k of ['m1', 'm2', 'm3']) if (!S[k]) { const r = await ems.create('Vehicles', {'License Plate': N[k], 'Model': N.van}, 'All Vehicles'); c.saved(N[k], r); S[k] = r.rowId; }
  for (const k of ['zul', 'mei']) { await c.until('Employees', S[k], {'Work Contact': N[k]}, 90); const l = await api.find('Contacts', '', ['Name', 'Email'], {where: {'Name': N[k]}, pageSize: 10}); c.eq(`contacts named ${N[k]}`, l.length, 1); S[k + 'C'] = l[0]?._rowid; c.eq(`Email of the contact ${N[k]}`, own((await api.get('Contacts', T.need(k + 'C'), ['Email'])).Email), k === 'zul' && LIVE ? 'own address' : 'empty'); }
}, {limit: 420});

await T.step(2, async c => {
  for (const [k, d] of [['m1', 'zul'], ['m2', 'mei']]) { if (!String((await api.get('Vehicles', T.need(k), ['Driver'])).Driver || '')) c.saved(`driver of ${N[k]}`, await ems.edit('Vehicles', S[k], {'Driver': N[d]}, 'All Vehicles')); await c.until('Vehicles', S[k], {'Driver': N[d], 'Driver (Employee)': N[d]}, 90); }
  await c.rec('Vehicles', T.need('m3'), {'Driver': ''}); const runs = process.getBuiltinModule('child_process').execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', '6b2b5b6be4b29d3f7d3fd846', '--since', T.day(0) + ' 00:01', '--title', N.motors], {encoding: 'utf8', timeout: 60000}); c.eq('mails to drivers of these vehicles', runs.trim(), 'no run');
}, {limit: 150});

// ═══ part 2
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), ALL = '6b2b5b5dffa867db9103d49e', ONE = '6b2b5b6be4b29d3f7d3fd846', N = S.names, WORDS = 'Please bring the vehicle in on Monday.';
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x)), told = l => (l || []).map(x => x.split('|')[3].trim()).join(' / ');
// tick exactly these vehicles in All Vehicles and open Email the Drivers; stops when another number is ticked
const openWindow = async (c, ids) => { const p = ems.page; await ems.list('Vehicles', 'All Vehicles'); await ems.listRows(N.motors); await sleep(1500);
  for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); }
  let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await p.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } c.eq('rows ticked', n, ids.length); if (n !== ids.length) throw new Error('not the vehicles chosen: nothing was sent');
  await p.locator('.customButtonsCon:visible').last().getByText('Email the Drivers', {exact: true}).first().click(); await p.locator('.hap-modal:visible').last().waitFor({timeout: 15000}); await sleep(1500); return p.locator('.hap-modal:visible').last(); };
const shut = async () => { await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(600); };
await T.step(3, async c => {
  await openWindow(c, [T.need('m3')]); await ems.fill({'Email Subject': T.name('service week'), 'Email Text': WORDS}); const t = nowS(); await ems.submit(); const l = await poll(async () => said(ALL, t), done, 60);
  c.has('what Travis is told', told(l), 'Nothing was sent: no vehicle selected has a driver.'); c.eq('mails', said(ONE, t, N.motors).filter(x => /Email to the driver/.test(x)).length, 0);
}, {limit: 150});
await T.step(4, async c => {
  await sleep(6000); await openWindow(c, [T.need('m1'), T.need('m2')]); await ems.fill({'Email Subject': T.name('service week'), 'Email Text': WORDS}); const t = nowS(); await ems.submit(); const l = await poll(async () => said(ALL, t), done, 60);
  c.has('what Travis is told', told(l), LIVE ? `Nothing was sent. These drivers have no email address: ${N.mei}.` : 'Nothing was sent.'); await sleep(5000); c.eq('mails', said(ONE, t, N.motors).filter(x => /Email to the driver/.test(x)).length, 0);
}, {limit: 150});

// ═══ part 3
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), ALL = '6b2b5b5dffa867db9103d49e', ONE = '6b2b5b6be4b29d3f7d3fd846', N = S.names, WORDS = 'Please bring the vehicle in on Monday.';
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x)), told = l => (l || []).map(x => x.split('|')[3].trim()).join(' / ');
// tick exactly these vehicles in All Vehicles and open Email the Drivers; stops when another number is ticked
const openWindow = async (c, ids) => { const p = ems.page; await ems.list('Vehicles', 'All Vehicles'); await ems.listRows(N.motors); await sleep(1500);
  for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); }
  let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await p.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } c.eq('rows ticked', n, ids.length); if (n !== ids.length) throw new Error('not the vehicles chosen: nothing was sent');
  await p.locator('.customButtonsCon:visible').last().getByText('Email the Drivers', {exact: true}).first().click(); await p.locator('.hap-modal:visible').last().waitFor({timeout: 15000}); await sleep(1500); return p.locator('.hap-modal:visible').last(); };
const shut = async () => { await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(600); };
const mailed = (step, at, kind, subject, attachment, record) => { const k = 'log_' + step; if (LIVE && !S[k]) { S[k] = true; fs.appendFileSync(path.join(L.ROOT, 'mails.jsonl'), JSON.stringify({flow: T.id, step, at: at.slice(11, 16), kind, subject, attachment, record}) + '\n'); } };
const makePdf = (file, line) => { const s = `BT /F1 16 Tf 60 760 Td (${line}) Tj ET`, o = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>', `<< /Length ${s.length} >>\nstream\n${s}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  let t = '%PDF-1.4\n'; const at = []; o.forEach((x, i) => { at.push(t.length); t += `${i + 1} 0 obj\n${x}\nendobj\n`; }); const x0 = t.length; t += `xref\n0 6\n0000000000 65535 f \n${at.map(a => String(a).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${x0}\n%%EOF\n`; fs.writeFileSync(file, t); return file; };
const attach = async (field, file) => { const it = await ems.item(field); await it.loc.scrollIntoViewIfNeeded(); await it.loc.getByText('Add files').first().click(); const pop = ems.page.locator('.UploadFilesTriggerPanel:visible').last(); await pop.waitFor({timeout: 10000});
  const [fc] = await Promise.all([ems.page.waitForEvent('filechooser', {timeout: 15000}), pop.getByText(/^\s*Local\s*$/).last().click()]); await fc.setFiles(file); await pop.getByText(path.basename(file)).first().waitFor({timeout: 30000}); await ems.idle(1500, 20000); await pop.getByText(/^\s*Confirm\s*$/).last().click(); await sleep(1500); };
if (!LIVE) T.skip(5, 'a repeat mails nothing'); else await T.step(5, async c => {
  const to = own((await api.get('Contacts', T.need('zulC'), ['Email'])).Email); c.eq('Email of the driver', to, 'own address'); const v = await api.get('Vehicles', T.need('m1'), ['Driver']); c.eq('driver of MAIL 1', v.Driver, N.zul); if (to !== 'own address' || v.Driver !== N.zul) throw new Error('The recipient is not the one allowed: nothing was sent');
  const subject = T.name('service week'), map = T.name('workshop map') + '.pdf'; S.map = map;
  if (!S.sent5) {
    const file = makePdf(path.join(ems.dir, map), 'The workshop is behind the main gate'); const w = await openWindow(c, [S.m1, S.m3]); await ems.fill({'Email Subject': subject, 'Email Text': WORDS}); await attach('Email Attachments', file);
    const seen = (await w.innerText()).replace(/\s+/g, ' '); c.eq('subject in the window', await ems.value('Email Subject'), subject); c.eq('text in the window', await ems.value('Email Text'), WORDS); c.has('attachment in the window', seen, T.name('workshop map')); if (!seen.includes(T.name('workshop map'))) { await shut(); throw new Error('the attachment is not there: nothing was sent'); }
    S.sent5 = nowS(); await ems.submit();
  }
  const l = await poll(async () => said(ALL, S.sent5), done, 60); c.saw('what Travis is told: ' + told(l)); c.has('MAIL 3 is named', told(l), N.m3); c.eq('one email is on its way', told(l), /1 email|One email|an email/i);
  const one = await poll(async () => said(ONE, S.sent5, N.motors), done, 60); c.eq('mails', (one || []).filter(x => /Email to the driver/.test(x)).length, 1); mailed(5, S.sent5, 'message to a driver', subject, map, N.m1);
}, {limit: 420});
await T.step(6, async c => {
  await sleep(3000); const w = await openWindow(c, [T.need('m1')]); c.eq('subject', await ems.value('Email Subject') || '', ''); c.eq('text', await ems.value('Email Text') || '', ''); c.not('attachment of the last mail', (await w.innerText()).replace(/\s+/g, ' '), 'workshop map'); await shut();
  for (const k of ['m1', 'm2']) { if (String((await api.get('Vehicles', S[k], ['Driver'])).Driver || '')) c.saved(`driver taken off ${N[k]}`, await ems.edit('Vehicles', S[k], {'Driver': ''}, 'All Vehicles')); await c.until('Vehicles', S[k], {'Driver': ''}, 60); }
}, {limit: 200});

// ═══ part 4
const LIVE = process.mainModule.require(path.join(L.ROOT, 'steady/live.js'))(T, L), own = x => !x ? 'empty' : x === T.mail ? 'own address' : 'ANOTHER ADDRESS', fs = process.getBuiltinModule('fs'), cp = process.getBuiltinModule('child_process'), ALL = '6b2b5b5dffa867db9103d49e', ONE = '6b2b5b6be4b29d3f7d3fd846', N = S.names, WORDS = 'Please bring the vehicle in on Monday.';
const said = (wf, since, title) => cp.execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', since, '--steps', ...(title ? ['--title', title] : [])], {encoding: 'utf8', timeout: 60000}).split(T.mail).join('[own address]').split('\n').filter(l => /^\d{4}-/.test(l) && l.slice(0, 19) >= since);      // the history rounds the start to the minute
const nowS = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(3000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const done = v => v && v.length && v.every(x => /\| done \|/.test(x)), told = l => (l || []).map(x => x.split('|')[3].trim()).join(' / ');
// tick exactly these vehicles in All Vehicles and open Email the Drivers; stops when another number is ticked
const openWindow = async (c, ids) => { const p = ems.page; await ems.list('Vehicles', 'All Vehicles'); await ems.listRows(N.motors); await sleep(1500);
  for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.waitFor({timeout: 25000}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({force: true}); await sleep(400); }
  let n = 0; for (let k = 0; k < 10 && n !== ids.length; k++) { await sleep(500); n = Number((await p.locator('body').innerText()).match(/Selected\s*(\d+)\s*items/)?.[1] || 0); } c.eq('rows ticked', n, ids.length); if (n !== ids.length) throw new Error('not the vehicles chosen: nothing was sent');
  await p.locator('.customButtonsCon:visible').last().getByText('Email the Drivers', {exact: true}).first().click(); await p.locator('.hap-modal:visible').last().waitFor({timeout: 15000}); await sleep(1500); return p.locator('.hap-modal:visible').last(); };
const shut = async () => { await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(600); };
await T.step(7, async c => {
  const since = String((await api.get('Employees', T.need('zul'), ['Creation Time']))['Creation Time']).slice(0, 19), one = said(ONE, since, N.motors), all = said(ALL, since).filter(l => [N.m1, N.m2, N.m3, N.mei].some(n => l.includes(n)) || /no vehicle selected has a driver/.test(l));
  const out = one.filter(l => /Email to the driver/.test(l)); c.saw('mails: ' + out.map(l => l.slice(0, 19)).join(' ; ') + ' | presses: ' + all.map(l => l.slice(11, 19) + ' ' + l.split('|')[3].trim()).join(' ; ')); c.eq('mails', out.length, LIVE ? 1 : 0); c.eq('presses', all.length, LIVE ? 3 : 2); c.eq('failed or stopped runs', [...one, ...all].filter(l => /\| (failed|stopped) \|/.test(l)).length, 0);
  for (const [k, d] of [['m1', 'zul'], ['m2', 'mei']]) { const h = await poll(() => api.find('Driver History', '', ['Driver', 'Start Date', 'End Date'], {where: {'Vehicle': S[k]}, pageSize: 10}), v => v && v.length && v.every(x => x['End Date']), 60); c.eq(`Driver History of ${N[k]}`, (h || []).map(x => `${x.Driver} ${x['Start Date']} to ${x['End Date'] || 'open'}`).join(' ; '), `${N[d]} ${T.day(0)} to ${T.day(0)}`); }
}, {limit: 150});
