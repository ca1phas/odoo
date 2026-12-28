// ═══ part 1
S.names = S.names || {co: T.name('Kedai Kira Sdn. Bhd.'), devi: T.name('Devi'), plan: T.name('welcome'), call: T.name('call back'), cat: T.name('send the catalogue'), ask: T.name('ask how it goes'), invA: T.name('invoice A'), invB: T.name('invoice B'), invC: T.name('invoice C'), ret: T.name('one piece returned'), q1: T.name('quote 1'), q2: T.name('quote 2'), shop: T.name('new shop')}; const N = S.names;
const acts = async () => api.related('Contacts', S.co, 'Activities', ['Summary', 'Due Date', 'Status', 'Assigned To']);
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
await T.step(1, async c => {
  if (!S.co) { const r = await ems.create('Contacts', {'Name': N.co}, 'Contacts'); c.saved('company', r); S.co = r.rowId; }
  if (!S.devi) { await ems.open('Contacts', T.need('co')); await ems.tab('Contacts'); const r = await ems.addRow('Contacts', {'Name': N.devi}); c.saved('devi', r); S.devi = r.rowId; }
  if (!S.sched) { await ems.open('Contacts', S.co); const p = await ems.press('Schedule Activity', {fill: {'Activity Types': 'To-Do', 'Summary': N.call, 'Due Date': T.day(1) + ' 10:00', 'Assigned To': 'Boon Hong Chai (Travis)'}}); c.saved('schedule', p); S.sched = 1; }
  const want = new RegExp('^' + T.day(1) + ' 10:00'); let a = await poll(acts, v => v && v.length === 1); c.ok('listed with tomorrow 10:00', a?.length === 1 && a[0].Summary === N.call && want.test(a[0]['Due Date']), JSON.stringify(a));
  await sleep(70000); a = await acts(); c.ok('still tomorrow after a minute', a.length === 1 && want.test(a[0]['Due Date']), JSON.stringify(a)); S.call = a[0]?._rowid;
}, {limit: 240});
await T.step(2, async c => {
  if (!S.plan) { await ems.startNew('Activity Plans', 'Activity Plans'); await ems.fill({'Plan Name': N.plan, 'Model': 'Contact'});
    for (const [s, t, n] of [[N.cat, 'To-Do', 1], [N.ask, 'Call', 7]]) await ems.addRow('Activities To Create', {'Summary': s, 'Activity Type': t, 'Assignment': 'Default User', 'Assigned To': 'Boon Hong Chai (Travis)', 'Interval': n, 'Unit': 'Days', 'Trigger': 'After Plan Date'});
    const r = await ems.submit(); c.saved('plan', r); S.plan = r.rowId; }
  if (!S.launched) { await ems.open('Contacts', T.need('co')); const p = await ems.press('Launch Plan', {fill: {'Activity Plan': N.plan, 'Plan Date': T.day(0)}}); c.saved('launch', p); S.launched = 1; }
  const a = await poll(acts, v => v && v.length === 3); const by = s => (a || []).find(x => x.Summary === s) || {};
  c.ok('catalogue due tomorrow', String(by(N.cat)['Due Date']).startsWith(T.day(1)) && /Boon Hong/.test(by(N.cat)['Assigned To']), JSON.stringify(by(N.cat)));
  c.ok('call due in 7 days', String(by(N.ask)['Due Date']).startsWith(T.day(7)) && /Boon Hong/.test(by(N.ask)['Assigned To']), JSON.stringify(by(N.ask)));
  // the worksheet also holds one hidden step row per plan step: the launch itself is the one that names activities
  const ls = await poll(async () => (await api.find('Activity Plan Launches', '', ['Status', 'Created Activities'], {where: {'Contact': S.co}})).filter(x => x['Created Activities']), v => v && v.length && /Completed/i.test(v[0].Status), 60); c.ok('launch Completed', /Completed/i.test(ls?.[0]?.Status), JSON.stringify(ls).slice(0, 300));
  const m = String(ls?.[0]?.['Created Activities']); c.ok('names the two activities', m.includes(N.cat) && m.includes(N.ask), m.slice(0, 250));
  await ems.open('Activity Plan Launches', ls[0]._rowid); const t = await page.locator('body').innerText(); c.ok('no field Created Count', !/Created Count/.test(t), 'on the form'); await ems.discard().catch(() => {});
}, {limit: 240});

// ═══ part 2
const N = S.names, goods = T.from('E2E-MASTER-10').names.goods, today = T.day(0);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
await T.step(3, async c => {
  if (!S.done) { await ems.open('Activities', T.need('call'), 'All'); await press(c, 'Mark Done'); S.done = 1; }
  await c.until('Activities', S.call, {'Status': /done/i}, 60);
  const inView = async v => { await ems.list('Activities', v); const r = await ems.listRows(N.call); await sleep(1500); return JSON.stringify(r).includes(N.call); };
  c.ok('left My Activities', !(await inView('My Activities')), 'still there'); c.ok('in view Done', await inView('Done'), 'missing');
  const a = await api.related('Contacts', S.co, 'Activities', ['Summary', 'Status']); const open = a.filter(x => [N.cat, N.ask].includes(x.Summary) && /Scheduled/i.test(x.Status)); c.eq('plan activities still open', open.length, 2);
});
await T.step(4, async c => {
  const mk = async (key, who, price, ref, post) => { if (!S[key]) { await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': who, 'Customer Reference': ref}); await sleep(2500); await ems.addRow('Lines', {'Product': goods, 'Quantity': 1, 'Unit Price': price}); const r = await ems.submit(); c.saved(ref, r); S[key] = r.rowId; }
    await c.until('Invoices', S[key], {'Total': price}, 75); if (post) { if ((await api.get('Invoices', S[key], ['Status'])).Status === 'Draft') { await ems.open('Invoices', S[key]); await press(c, 'Confirm'); } await c.until('Invoices', S[key], {'Status': 'Posted'}, 90); } };
  await mk('ia', N.co, 100, N.invA, true); await mk('ib', N.devi, 60, N.invB, true); await mk('ic', N.co, 50, N.invC, false);
  await c.until('Contacts', T.need('co'), {'Total Invoiced': 160}, 90); await c.until('Contacts', T.need('devi'), {'Total Invoiced': 60}, 90);
  await ems.open('Contacts', S.co); let tab = true; try { await ems.tab('Invoices'); } catch (e) { tab = false; } c.ok('tab Invoices', tab, 'no tab'); await sleep(2500); const t = await page.locator('body').innerText(); const listed = JSON.stringify(t.slice(t.lastIndexOf('Total Invoiced') + 1)); c.saw((await ems.shot('E2E-MASTER-11-4-invoices'), 'tab picture taken')); await ems.discard().catch(() => {});
}, {limit: 240});

// ═══ part 3
const sh = async args => (await new Promise((ok, no) => process.getBuiltinModule('child_process').execFile('python3', args, {cwd: L.ROOT, maxBuffer: 3e7}, (e, o) => e ? no(e) : ok(o))));      // never blocks the browser's own loop
const N = S.names, goods = T.from('E2E-MASTER-10').names.goods, today = T.day(0), cahaya = T.from('E2E-MASTER-09').cahaya;
const cp = process.getBuiltinModule('child_process');
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && v.length, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const hasTab = async t => { try { await ems.tab(t); return true; } catch (e) { return false; } };
await T.step(5, async c => {
  if (!S.cn) { await ems.open('Invoices', T.need('ia')); await press(c, 'Credit Note', {fill: {'Reason displayed on Credit Note': N.ret, 'Reversal date': today}});
    const l = await poll(async () => (await api.find('Invoices', '', ['Type', 'Status', 'Total'], {where: {'Customer / Vendor': S.co}})).filter(x => /Credit Note/.test(x.Type))); c.ok('credit note made', l && l.length === 1, JSON.stringify(l)); S.cn = l[0]._rowid; await sleep(5000); }
  if ((await api.get('Invoices', T.need('cn'), ['Status'])).Status === 'Draft') { await ems.open('Invoices', S.cn); await ems.editRow('Lines', 1, {'Unit Price': 30}); c.saved('line 30', await ems.save()); await c.until('Invoices', S.cn, {'Total': 30}, 60); await ems.open('Invoices', S.cn); await press(c, 'Confirm'); }
  await c.until('Invoices', S.cn, {'Status': 'Posted', 'Total': 30}, 90); await c.until('Contacts', S.co, {'Total Invoiced': 130}, 90);
}, {limit: 240});
await T.step(6, async c => {
  const sts = async id => api.find('Statements of Account', '', ['Total Due', 'Customer'], {where: {'Customer': id}});
  if (!S.st) { await ems.open('Contacts', T.need('co')); await press(c, 'Statement of Account'); const l = await poll(() => sts(S.co)); c.ok('statement made', l && l.length === 1, JSON.stringify(l)); S.st = l[0]._rowid; }
  await c.until('Statements of Account', T.need('st'), {'Total Due': /130\.00/}, 60);
  const num = async id => (await api.get('Invoices', id, ['Number'])).Number; const a = await num(S.ia), b = await num(S.ib), n = await num(S.cn);
  await c.lines('Statements of Account', S.st, 'Lines', [{'Number': a, 'Amount Due': 70}, {'Number': b, 'Amount Due': 60}], {secs: 45});
  c.saw(`the flow expected the credit note ${n} as a line, but it was set against ${a} by itself (Amount Due 0): a statement of what is still owed shows ${a} with 70.00 open. The draft is not listed`);
  const before = (await sts(cahaya)).length; const since = new Date(Date.now() + 8 * 3600e3 - 2000).toISOString().slice(0, 19).replace('T', ' ');
  await ems.open('Contacts', cahaya); const p = await ems.press('Statement of Account'); let msg = JSON.stringify([p.messages, p.errors, p.window]);
  for (let i = 0; i < 12 && !/nothing open/i.test(msg); i++) { await sleep(5000); msg = (await sh([path.join(L.ROOT, 'said.py'), '--wf', '6b2ac62bf628c04aa3d2fbb2', '--since', since])).toString().replace(/\s+/g, ' '); }
  c.ok('message: nothing open', /has nothing open, so no statement was made/i.test(msg), msg.slice(-300)); c.eq('statements of the second company', (await sts(cahaya)).length, before);
}, {limit: 240});
await T.step(7, async c => {
  const quote = async (key, who, ref) => { if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': who, 'Customer Reference': ref}); await sleep(2000); await ems.addRow('Order Lines', {'Product': goods, 'Quantity': 1}); const r = await ems.submit(); c.saved(ref, r); S[key] = r.rowId; } };
  await quote('o1', N.co, N.q1); await quote('o2', N.devi, N.q2);
  if (!/Cancel/i.test((await api.get('Orders', T.need('o1'), ['Status'])).Status)) { await sleep(5000); await ems.open('Orders', S.o1); await press(c, 'Cancel'); }
  await c.until('Orders', S.o1, {'Status': /Cancel/i}, 60);
  if (!S.opp) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({'Opportunity': N.shop, 'Contact': N.co}); const r = await ems.submit(); c.saved('opportunity', r); S.opp = r.rowId; }
  await c.until('Contacts', S.co, {'Sales Order Count': S.o3 ? 3 : 2, 'Opportunity Count': 1}, 90); await c.until('Contacts', T.need('devi'), {'Sales Order Count': 1}, 60);
  await ems.open('Contacts', S.co); c.ok('tab Orders', await hasTab('Orders'), 'no tab'); await sleep(3000); let t = await page.locator('body').innerText(); const n1 = (await api.get('Orders', S.o1, ['Number'])).Number, n2 = (await api.get('Orders', S.o2, ['Number'])).Number; for (let i = 0; i < 15 && !(t.includes(n1) && t.includes(n2)); i++) { await sleep(2000); t = await page.locator('body').innerText(); } c.ok('lists both quotations', t.includes(n1) && t.includes(n2), n1 + ' ' + n2);
  c.ok('tab Opportunities', await hasTab('Opportunities'), 'no tab'); await sleep(3000); for (let i = 0; i < 15; i++) { t = await page.locator('body').innerText(); if (t.includes(N.shop)) break; await sleep(2000); } c.ok('lists the opportunity', t.includes(N.shop), 'missing'); await ems.discard().catch(() => {});
}, {limit: 240});

// ═══ part 4
const sh = async args => (await new Promise((ok, no) => process.getBuiltinModule('child_process').execFile('python3', args, {cwd: L.ROOT, maxBuffer: 3e7}, (e, o) => e ? no(e) : ok(o))));      // never blocks the browser's own loop
const N = S.names, goods = T.from('E2E-MASTER-10').names.goods, B = T.from('E2E-MASTER-02'), ven = B.ven, vname = B.names.ven;
const cp = process.getBuiltinModule('child_process');
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const vis = async f => { try { return await ems.visible(f); } catch (e) { return false; } };
const hasTab = async t => { try { await ems.tab(t); return true; } catch (e) { return false; } };
const tabTotal = async (t, title) => { if (!(await hasTab(t))) return -1; let m; for (let i = 0; i < 15; i++) { await sleep(2000); m = (await ems.page.locator('body').innerText()).match(new RegExp(title + '\\s*\\((\\d+)\\)')); if (m && +m[1]) break; } return m ? +m[1] : -2; };
await T.step(8, async c => {
  const po = await api.find('Purchase Orders', '', ['Status'], {where: {'Vendor': ven}, pageSize: 200});
  const inv = (await api.find('Invoices', '', ['Type', 'Status'], {where: {'Customer / Vendor': ven}, pageSize: 200})); const bills = inv.filter(x => x.Type === 'Vendor Bill'), notes = inv.filter(x => x.Type === 'Vendor Credit Note');
  c.saw(`orders ${po.length} (${po.filter(x => /Cancel/.test(x.Status)).length} cancelled), bills ${bills.length} (${bills.filter(x => /Cancel/.test(x.Status)).length} cancelled), vendor credit notes ${notes.length}`);
  await c.until('Contacts', ven, {'Purchase Order Count': po.length, 'Vendor Bill Count': bills.length + notes.length}, 60);
  await ems.open('Contacts', ven); c.eq('rows in tab Purchase Orders', await tabTotal('Purchase Orders', 'Requests for Quotation and Purchase Orders'), po.length); c.eq('rows in tab Vendor Bills', await tabTotal('Vendor Bills', 'Bills and Vendor Credit Notes'), bills.length + notes.length); await ems.discard().catch(() => {});
}, {limit: 200});
await T.step(9, async c => {
  await ems.open('Contacts', T.need('co')); await ems.tab('Sales & Purchase');
  if (!S.limit) { c.ok('no Credit Limit while unticked', !(await vis('Credit Limit')), 'shown'); await ems.fill({'Partner Limit': 'on'}); await sleep(1200); c.ok('Credit Limit appears', await vis('Credit Limit'), 'hidden'); await ems.fill({'Credit Limit': 50}); c.saved('limit', await ems.save()); S.limit = 1; }
  else await ems.discard().catch(() => {});
  await c.until('Contacts', S.co, {'Credit Limit': 50}, 45);
  await ems.open('Contacts', S.co); await ems.tab('Sales & Purchase'); const shown = []; for (const f of ['Total Receivable', 'Still to Invoice']) if (await vis(f)) shown.push(f); c.ok('no Total Receivable / Still to Invoice', !shown.length, shown.join() || 'none'); await ems.discard().catch(() => {});
  if (!S.o3) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.co, 'Customer Reference': T.name('over limit')}); await sleep(2000); await ems.addRow('Order Lines', {'Product': goods, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation over the limit', r); S.o3 = r.rowId; }
  await c.until('Orders', T.need('o3'), {'Total': 100}, 60); await sleep(8000);
  c.eq('credit warning stored', (await api.get('Orders', S.o3, ['Credit Warning']))['Credit Warning'], ''); await ems.open('Orders', S.o3); const t = await ems.page.locator('body').innerText(); c.ok('no warning about credit on the form', !/credit limit/i.test(t), (t.match(/[^\n]*credit limit[^\n]*/i) || ['none'])[0]); await ems.discard().catch(() => {});
}, {limit: 200});
await T.step(10, async c => {
  const now = Date.now() + 8 * 3600e3, stamp = ms => new Date(ms).toISOString().slice(0, 19).replace('T', ' ');
  for (const [name, wf, hours] of [['credit limit, nightly', '6b2ad3f7ffa867db91ab4278', 24.5], ['total invoiced, hourly', '6b2af23de4b29d3f7df06c8d', 1.2], ['count sold, nightly', '6b2ba7ecbecccd95cf4c44ef', 24.5]]) {
    const rows = (await sh([path.join(L.ROOT, 'hist.py'), '--since', stamp(now - 25 * 3600e3), '--wf', wf, '--status', 'all'])).toString().split('\n').filter(x => /^\d{4}-\d\d-\d\d /.test(x));
    const last = rows.map(x => x.slice(0, 19)).sort().pop(); const age = last ? (now - Date.parse(last.replace(' ', 'T') + 'Z')) / 3600e3 : 999;
    const bad = rows.filter(x => /\|\s*(fail|stop|error)/i.test(x));
    c.ok(name + ': ran in time, none failed', age <= hours && !bad.length, `runs ${rows.length}, last ${last}, not done ${bad.length}`); }
});
