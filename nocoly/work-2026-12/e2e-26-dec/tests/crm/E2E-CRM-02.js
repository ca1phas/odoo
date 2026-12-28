// ═══ part 1
const me = 'Boon Hong Chai (Travis)';
const typed = async f => { const { loc } = await ems.item(f); return loc.locator('input:not([role=combobox]), textarea').first().inputValue().catch(() => ''); };
const cancelWindow = async () => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.locator('button, .Button').filter({ hasText: /^\s*Cancel\s*$/ }).last().click(); await sleep(900); };
const contacts = name => api.find('Contacts', '', ['Name', 'Company', 'Email', 'Job Position'], { where: { 'Name': name } });
const digits = v => String(v || '').replace(/\D/g, '');
const names = () => (S.names = S.names || { company: T.name('Kopi Kita Sdn. Bhd.'), person: T.name('Aisyah Rahman'), daniel: T.name('Daniel Raj'), mei: T.name('Mei Ling'), counter: T.name('counter for Kopi Kita'), stools: T.name('stools for Kopi Kita'), sign: T.name('sign board'), lamp: T.name('one lamp'), bad: T.name('bad data') });
// Open the window of a button and wait until its fields are drawn (OK pressed on a window without fields yet turns for ever).
const openForm = async name => { const q = await ems.press(name, { confirm: false }); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.locator('.customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(500, 6000); return { q, w }; };
// Press a button that has a window, fill it, confirm it and wait until it has saved and closed.
const pressForm = async (name, fill) => { const { q, w } = await openForm(name); const shown = fill ? await ems.fill(fill) : undefined; const seen = new Set(q.messages || []), up = () => w.isVisible().catch(() => false); let errors = []; const t1 = Date.now();
  await w.locator('button, .Button').filter({ hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/ }).filter({ hasText: /\S/ }).last().click();
  while (Date.now() - t1 < 40000) { for (const m of await ems.msgs().catch(() => [])) seen.add(m); if (!(await up())) break; errors = await ems.formErrors().catch(() => []); if (errors.length && Date.now() - t1 > 1500) break; await sleep(200); }
  const secs = Math.round((Date.now() - t1) / 100) / 10, win = await ems.errorWindow().catch(() => ''); if (win) errors.push(win); const open = await up(); if (open && !errors.length) errors.push(`the window did not close in ${secs} s`); await ems.idle(600, 5000);
  return { ok: !open && !errors.length, secs, errors, messages: [...seen], window: q.window, shown }; };
await T.step(1, async c => {
  const code = T.code('c', 6, '0123456789'), N = names(); S.mail = `aisyah@kopikita${code}.example.com`;
  if (!S.counter) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N.counter, 'Company Name': N.company, 'Contact Name': N.person, 'Email': S.mail, 'Phone': `+60125${code}`, 'Expected Revenue': 3000 }); await ems.tab('Notes').catch(() => {}); await ems.fill({ 'Notes': 'Wants a counter and shelves by March' }); const r = await ems.submit(); c.saved('opportunity', r); S.counter = r.rowId; }
  await c.rec('Leads', T.need('counter'), { 'Opportunity': N.counter, 'Contact': '', 'Company Name': N.company, 'Contact Name': N.person, 'Email': S.mail, 'Expected Revenue': 3000, 'Notes': /Wants a counter and shelves by March/ });
  c.eq('Phone', digits((await api.get('Leads', S.counter, ['Phone']))['Phone']), `60125${code}`);
  await ems.open('Leads', S.counter); const b = (await ems.buttons()).map(x => x.name); c.ok('New Quotation… offered', b.includes('New Quotation…'), b.join(', ')); c.ok('New Quotation not offered', !b.includes('New Quotation'), b.join(', '));
  await sleep(20000); await c.rec('Leads', S.counter, { 'Contact With This Email': '' });
}, { limit: 180 });
await T.step(2, async c => {
  const code = S.code_c, want = { 'Job Position': 'Owner', 'Website': `https://kopikita${code}.example.com`, 'Street': '8 Jalan Telawi', 'Street 2': 'Bangsar', 'City': 'Kuala Lumpur', 'ZIP': '59100', 'Country': 'Malaysia', 'State': /^Kuala Lumpur/ };
  await ems.open('Leads', T.need('counter')); await ems.tab('Extra Info');
  if (!(await api.get('Leads', S.counter, ['Street']))['Street']) { await ems.fill({ ...want, 'State': 'Kuala Lumpur' }); const r = await ems.save(); c.saved('extra info', r); }
  await ems.reload(); await ems.tab('Extra Info'); await c.form(want); await c.rec('Leads', S.counter, want);
}, { limit: 180 });
await T.step(3, async c => {
  const N = S.names, code = S.code_c; await ems.open('Leads', T.need('counter')); await openForm('New Quotation…');
  c.eq('window: Contact', await ems.value('Contact'), ''); c.eq('window: Company Name', await typed('Company Name'), N.company); c.eq('window: Contact Name', await typed('Contact Name'), N.person); c.eq('window: Email', await typed('Email'), S.mail); c.eq('window: Phone', digits(await typed('Phone')).replace(/^0/, '60'), `60125${code}`);
  await cancelWindow(); await sleep(15000);
  c.eq('quotations after Cancel', (await api.related('Leads', S.counter, 'Orders', ['Number'])).length, 0); c.eq('contacts with the company name after Cancel', (await contacts(N.company)).length, 0); c.eq('contacts with the person name after Cancel', (await contacts(N.person)).length, 0);
}, { limit: 150 });
await T.step(4, async c => {
  const N = S.names;
  if (!(await contacts(N.person)).length) { await ems.open('Leads', T.need('counter')); const p = await pressForm('New Quotation…'); c.saved(`window (closed after ${p.secs} s)`, p); }
  let o = []; for (let t = 0; t < 45 && !o.length; t++) { o = await api.related('Leads', S.counter, 'Orders', ['Number']); if (!o.length) await sleep(2000); }
  const co = await contacts(N.company), pe = await contacts(N.person); c.eq('companies made', co.length, 1); c.eq('persons made', pe.length, 1); S.company = co[0] && co[0]._rowid; S.person = pe[0] && pe[0]._rowid;
  if (pe[0]) c.eq('company of the person', pe[0].Company, N.company);
  await c.until('Leads', S.counter, { 'Contact': new RegExp(N.person), 'Quotations': 1 }, 60);
  c.eq('quotations made', o.length, 1); S.order1 = o[0] && o[0]._rowid; await c.until('Orders', T.need('order1'), { 'Customer': new RegExp(N.person), 'Opportunity': N.counter, 'Status': 'Quotation', 'Salesperson': me }, 60);
}, { limit: 200 });
await T.step(5, async c => {
  const code = S.code_c, a = { 'Website': `https://kopikita${code}.example.com`, 'Street': '8 Jalan Telawi', 'Street 2': 'Bangsar', 'ZIP': '59100', 'City': 'Kuala Lumpur', 'State': /^Kuala Lumpur/, 'Country': 'Malaysia' };
  await c.until('Contacts', T.need('person'), { 'Email': S.mail, 'Job Position': 'Owner', ...a }, 30); c.eq('Phone of the person', digits((await api.get('Contacts', S.person, ['Phone']))['Phone']), `60125${code}`);
  const co = await api.get('Contacts', T.need('company'), Object.keys(a)); for (const [f, w] of Object.entries(a)) c.eq(`company: ${f}`, co[f], w);
  await ems.open('Contacts', S.person); await c.form({ 'Job Position': 'Owner', 'Street': '8 Jalan Telawi', 'City': 'Kuala Lumpur', 'Country': 'Malaysia', 'State': /Kuala Lumpur/, 'ZIP': '59100', 'Company': new RegExp(S.names.company.replace(/[.]/g, '\\.')) });
}, { limit: 120 });

// ═══ part 2
const me = 'Boon Hong Chai (Travis)';
const typed = async f => { const { loc } = await ems.item(f); return loc.locator('input:not([role=combobox]), textarea').first().inputValue().catch(() => ''); };
const cancelWindow = async () => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.locator('button, .Button').filter({ hasText: /^\s*Cancel\s*$/ }).last().click(); await sleep(900); };
const contacts = name => api.find('Contacts', '', ['Name', 'Company', 'Email', 'Job Position'], { where: { 'Name': name } });
const digits = v => String(v || '').replace(/\D/g, '');
const names = () => (S.names = S.names || { company: T.name('Kopi Kita Sdn. Bhd.'), person: T.name('Aisyah Rahman'), daniel: T.name('Daniel Raj'), mei: T.name('Mei Ling'), counter: T.name('counter for Kopi Kita'), stools: T.name('stools for Kopi Kita'), sign: T.name('sign board'), lamp: T.name('one lamp'), bad: T.name('bad data') });
// Open the window of a button and wait until its fields are drawn (OK pressed on a window without fields yet turns for ever).
const openForm = async name => { const q = await ems.press(name, { confirm: false }); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.locator('.customFormItem').first().waitFor({ timeout: 25000 }); await ems.idle(500, 6000); return { q, w }; };
// Press a button that has a window, fill it, confirm it and wait until it has saved and closed.
const pressForm = async (name, fill) => { const { q, w } = await openForm(name); const shown = fill ? await ems.fill(fill) : undefined; const seen = new Set(q.messages || []), up = () => w.isVisible().catch(() => false); let errors = []; const t1 = Date.now();
  await w.locator('button, .Button').filter({ hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/ }).filter({ hasText: /\S/ }).last().click();
  while (Date.now() - t1 < 40000) { for (const m of await ems.msgs().catch(() => [])) seen.add(m); if (!(await up())) break; errors = await ems.formErrors().catch(() => []); if (errors.length && Date.now() - t1 > 1500) break; await sleep(200); }
  const secs = Math.round((Date.now() - t1) / 100) / 10, win = await ems.errorWindow().catch(() => ''); if (win) errors.push(win); const open = await up(); if (open && !errors.length) errors.push(`the window did not close in ${secs} s`); await ems.idle(600, 5000);
  return { ok: !open && !errors.length, secs, errors, messages: [...seen], window: q.window, shown }; };
// the runs of a workflow for a record, and the words a run sent
const histOf = (wf, since, rec) => process.mainModule.require('child_process').execFileSync(L.ROOT + '/hist.py', ['--since', since, '--wf', wf, '--status', 'all', '--grep', rec], { encoding: 'utf8', timeout: 100000 }).split('\n').filter(l => / › /.test(l));
const wordsOf = line => { const id = (line.match(/run ([0-9a-f]{24})/) || [])[1]; return id ? process.mainModule.require('child_process').execFileSync('python3', ['-c', "import sys\nfrom hap_cli.core.session import Session\nfrom hap_cli.core import instance as I\nr=I.get_history_detail(Session.load('nocoly'),sys.argv[1])\nprint(' ; '.join(str(i.get('opinion')) for w in r.get('works') or [] for i in w.get('workItems') or [] if i.get('opinion')))", id], { encoding: 'utf8', timeout: 60000 }).trim() : ''; };
const appTime = (ms = 0) => new Date(Date.now() + 288e5 + ms).toISOString().slice(0, 16).replace('T', ' ');
const orders = id => api.related('Leads', id, 'Orders', ['Number', 'Customer', 'Status']);
const waitOrders = async (id, n, secs = 90) => { let o = []; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000;) { o = await orders(id); if (o.length >= n) break; await sleep(2000); } return o; };
await T.step(6, async c => {
  const N = S.names, code = S.code_c; S.mail2 = `daniel@kopikita${code}.example.com`;
  if (!S.stools) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N.stools, 'Company Name': N.company, 'Contact Name': N.daniel, 'Email': S.mail2, 'Expected Revenue': 800 }); const r = await ems.submit(); c.saved('opportunity', r); S.stools = r.rowId; }
  if (!(await orders(T.need('stools'))).length) { await ems.open('Leads', S.stools); const p = await pressForm('New Quotation…'); c.saved(`window (closed after ${p.secs} s)`, p); }
  const o = await waitOrders(S.stools, 1); c.eq('quotations made', o.length, 1); const co = await contacts(N.company), pe = await contacts(N.daniel);
  c.eq('companies with this name', co.length, 1); c.eq('persons made', pe.length, 1); c.eq('company of Daniel', (pe[0] || {}).Company, N.company);
  await c.until('Leads', S.stools, { 'Contact': new RegExp(N.daniel), 'Quotations': 1 }, 60); c.has('customer of the quotation', (o[0] || {}).Customer, N.daniel);
}, { limit: 200 });
await T.step(7, async c => {
  const N = S.names;
  if (!S.sign) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N.sign, 'Email': S.mail }); const r = await ems.submit(); c.saved('opportunity', r); S.sign = r.rowId; }
  await c.until('Leads', T.need('sign'), { 'Contact With This Email': new RegExp(N.person) }, 90);
  await ems.open('Leads', S.sign); c.eq('shown on the form', await ems.value('Contact With This Email'), new RegExp(N.person));
}, { limit: 150 });
await T.step(9, async c => {      // before step 8: that one makes a second contact with the same e-mail
  const N = S.names, id = T.need('sign'), same = async () => (await api.find('Contacts', '', ['Name'], { where: { 'Email': S.mail } })).length, n0 = await same(); c.eq('contacts with this e-mail before', n0, 1);
  if (!(await orders(id)).length) { await ems.open('Leads', id); await openForm('New Quotation…'); c.eq('Contact proposed', await ems.value('Contact'), new RegExp(N.person)); await cancelWindow(); await sleep(1500); const p = await pressForm('New Quotation…'); c.saved(`window (closed after ${p.secs} s)`, p); }
  const o = await waitOrders(id, 1); await sleep(5000); c.eq('quotations made', (await orders(id)).length, 1); c.has('customer of the quotation', (o[0] || {}).Customer, N.person); await c.until('Leads', id, { 'Contact': new RegExp(N.person), 'Quotations': 1, 'Email': S.mail }, 60); c.eq('contacts with this e-mail after', await same(), n0);
}, { limit: 200 });
await T.step(8, async c => {
  c.saw('the flow expected that nothing is made, but the workflow is built as in Odoo (create a new customer): a new contact is made and whoever pressed is told that another one has the same email (its step Another contact has this email). Done on a second opportunity, after step 9');
  const N = S.names, title = N.sign + ' two', since = appTime(-60e3); if (!S.signB) { const r = await ems.create('Leads', { 'Opportunity': title, 'Email': S.mail }, 'My Pipeline'); c.saved('opportunity', r); S.signB = r.rowId; }
  await api.wait('Leads', T.need('signB'), 'Contact With This Email', v => !!v, 60); await ems.open('Leads', S.signB); await openForm('New Quotation…'); c.eq('Contact proposed', await ems.value('Contact'), new RegExp(N.person)); await cancelWindow(); await sleep(1500);
  const p = await pressForm('New Quotation…', { 'Contact': '' }); c.saved(`window (closed after ${p.secs} s)`, p); let r = []; for (let t = 0; t < 12 && !r.length; t++) { await sleep(5000); r = histOf('6b2ac0e6ffa867db91903b4f', since, title); }
  c.ok('the button ran', / done /.test(r[0] || ''), r[0] || 'no run'); await sleep(4000); c.has('whoever pressed is told', wordsOf(r[0] || ''), 'has the same email'); await c.until('Leads', S.signB, { 'Email': S.mail }, 5); c.saw(`contacts with this e-mail now: ${(await api.find('Contacts', '', ['Name'], { where: { 'Email': S.mail } })).map(x => x.Name).join(' | ')}; quotations: ${(await orders(S.signB)).map(x => x.Number + ' ' + x.Customer).join(' | ')}`);
}, { limit: 230 });
await T.step(10, async c => {
  const N = S.names;
  if (!S.lamp) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N.lamp, 'Contact Name': N.mei }); const r = await ems.submit(); c.saved('opportunity', r); S.lamp = r.rowId; }
  if (!(await orders(T.need('lamp'))).length) { await ems.open('Leads', S.lamp); const p = await pressForm('New Quotation…'); c.saved(`window (closed after ${p.secs} s)`, p); }
  const o = await waitOrders(S.lamp, 1); await sleep(5000); c.eq('quotations made', (await orders(S.lamp)).length, 1); const m = await contacts(N.mei); c.eq('persons made', m.length, 1); c.eq('company of the person', (m[0] || { Company: '?' }).Company, '');
  await c.until('Leads', S.lamp, { 'Contact': N.mei, 'Quotations': 1 }, 60); c.eq('customer of the quotation', (o[0] || {}).Customer, N.mei);
}, { limit: 180 });
await T.step(11, async c => {
  const N = S.names; await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N.bad, 'Email': 'aisyah-at-example', 'Phone': '12' }); const r = await ems.submit(); c.refused('bad e-mail and phone', r); const e = await ems.formErrors(), t = [...r.errors, ...r.messages, ...e].join(' · ');
  c.has('Email marked', t, 'Email'); c.has('Phone marked', t, 'Phone'); await ems.shot('E2E-CRM-02-11-errors'); await ems.cancelNew(); c.eq('opportunities [bad data]', (await api.find('Leads', '', ['Opportunity'], { where: { 'Opportunity': N.bad } })).length, 0);
}, { limit: 100 });
await T.step(12, async c => {
  const N = S.names, p = ems.page, ids = ['counter', 'stools', 'sign', 'lamp'].map(k => T.need(k)).concat(S.signB ? [S.signB] : []), titles = [N.counter, N.stools, N.sign, N.lamp];
  const search = async (view, word) => { await ems.list('Leads', view); await sleep(800); if (!(await p.locator('.inputCon input:visible').count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); } await p.locator('.inputCon input:visible').first().fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(500); };
  await search('All Opportunities', T.name('').trim());
  for (const id of ids) { const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.scrollIntoViewIfNeeded().catch(() => {}); await h.hover(); await h.locator('.checkbox label, .checkbox input').first().click({ force: true }); await sleep(200); }
  c.eq('rows ticked', (await p.locator('body').innerText()).match(/Selected (\d+) items/)?.[1], ids.length);
  await p.locator('.customButtonsCon:visible').last().getByText('Lost', { exact: true }).first().click(); const w = p.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({ timeout: 8000 }); await sleep(700); await w.locator('button').filter({ hasText: /^\s*OK\s*$/ }).last().click();
  for (let t = 0; t < 100 && await w.isVisible().catch(() => false); t++) await sleep(250); c.eq('window closed', await w.isVisible().catch(() => false), false);
  for (const id of ids) await c.until('Leads', id, { 'Status': 'Lost', 'Active': 'off', 'Lost Reason': '' }, 60);
  const board = async v => { await search(v, T.name('').trim()); return p.evaluate(() => [...document.querySelectorAll('.boardDataRecordItemWrap .titleText')].map(e => e.getAttribute('title'))); };
  for (const v of ['Pipeline', 'My Pipeline']) { const left = (await board(v)).filter(t => titles.includes(t)); c.eq(`left on ${v}`, left.length, 0); }
  await search('Lost', T.name('').trim()); const l = (await ems.listRows()).map(r => r.Opportunity); c.ok('all four in the view Lost', titles.every(t => l.includes(t)), l.slice(0, 8).join(' | '));
  for (const k of ['counter', 'stools', 'lamp']) c.eq(`quotation of ${k}`, (await orders(S[k])).map(o => o.Status).join(','), 'Quotation');
}, { limit: 200 });
