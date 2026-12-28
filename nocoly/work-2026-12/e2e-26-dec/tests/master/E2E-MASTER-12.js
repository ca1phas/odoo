// ═══ part 1
const sh = async args => (await new Promise((ok, no) => process.getBuiltinModule('child_process').execFile('python3', args, {cwd: L.ROOT, maxBuffer: 3e7}, (e, o) => e ? no(e) : ok(o))));      // never blocks the browser's own loop
const fs = process.getBuiltinModule('fs'); let A3 = T.from('E2E-MASTER-03');
// a jar that an abandoned combo form holds cannot be archived any more (finding of step 1): then the jar of the first run of flow 03 is taken
if ((await api.find('Combo Items', A3.names.jar, ['Product Variant', 'Combo Choice Slot'])).some(x => !x['Combo Choice Slot'] && String(x['Product Variant']).endsWith(A3.names.jar))) A3 = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'state/E2E-MASTER-03.json'))).runs['1'];
const jarName = A3.names.jar, P = T.from('E2E-MASTER-08'), pick = P.pick;
S.names = S.names || {till: T.name('till')};
const cp = process.getBuiltinModule('child_process');
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const off = v => !v || /^(0|off|false)$/i.test(String(v)), on = v => /^(1|on|true|yes)$/i.test(String(v));
const since = () => new Date(Date.now() + 8 * 3600e3 - 2000).toISOString().slice(0, 19).replace('T', ' ');
const items = async () => api.related('Product Combos', pick, 'Combo Items', ['Product Variant']);
const isJar = x => String(x['Product Variant']).endsWith(jarName);
// every run of flow 08 puts the jar of flow 03 into a combo choice of its own: the message counts them all, and the jar leaves them all before Archive
const holds = async () => (await api.find('Combo Items', jarName, ['Product Variant', 'Combo Choice Slot'], {pageSize: 100})).filter(isJar);
await T.step(1, async c => {
  if (!(await items()).some(isJar)) { await ems.open('Product Combos', pick); await ems.addRow('Combo Items', {'Product Variant': `[${A3.code}] ${jarName}`}); await ems.save().catch(() => {}); await ems.discard().catch(() => {}); await sleep(5000); }
  const n = (await holds()).length; c.ok('the jar stands in a combo choice', n >= 1, n);
  S.onHand = S.onHand || (await api.get('Products', A3.jar, ['On Hand']))['On Hand'];
  await ems.open('Products', A3.jar); const t0 = since(); const p = await ems.press('Archive'); let msg = JSON.stringify([p.messages, p.errors, p.window]);
  for (let i = 0; i < 12 && !/cannot archive/i.test(msg); i++) { await sleep(5000); msg = (await sh([path.join(L.ROOT, 'said.py'), '--wf', '6aa8eb452fe3e8d6b31a6da2', '--since', t0])).toString().replace(/\s+/g, ' '); }
  c.ok('message: part of a combo', /You cannot archive[^]*it is part of a combo, set as a special product in a Point of Sale, or sold at the till while a till session is open/i.test(msg) && new RegExp('Combo choices: ' + n + '\\b', 'i').test(msg) && /Shops[^:]*: 0/i.test(msg), msg.slice(-500));
  await sleep(5000); await c.rec('Products', A3.jar, {'Active': on});
}, {limit: 200});
await T.step(2, async c => {
  const combos = [pick]; for (const name of new Set((await holds()).map(x => String(x['Combo Choice Slot'])).filter(Boolean))) for (const x of await api.find('Product Combos', name, ['Combo Choice Name'])) if (x['Combo Choice Name'] === name && x._rowid !== pick) combos.push(x._rowid);
  for (const id of combos) if ((await api.related('Product Combos', id, 'Combo Items', ['Product Variant'])).some(isJar)) { await ems.open('Product Combos', id); const n = (await ems.rows('Combo Items')).findIndex(isJar) + 1; await ems.deleteRow('Combo Items', n); await ems.save().catch(() => {}); await ems.discard().catch(() => {}); await sleep(8000); }
  c.ok('not in pick one', !(await items()).some(isJar), JSON.stringify(await items()).slice(0, 200));
  c.eq('combo choices that still hold the jar', (await holds()).filter(x => x['Combo Choice Slot']).length, 0);
  if (on((await api.get('Products', A3.jar, ['Active'])).Active)) { await ems.open('Products', A3.jar); const p = await ems.press('Archive', {confirm: false}); c.ok('it asks first', !!p.window, JSON.stringify(p).slice(0, 250)); await ems.page.locator('.Dialog:visible button, .hap-modal:visible button, .mdModal:visible button, button:visible').filter({hasText: /^\s*(Archive|OK|Confirm)\s*$/}).last().click(); await sleep(3000); }
  await c.until('Products', A3.jar, {'Active': off}, 75); await c.until('Product Variants', A3.jarV, {'Active': off}, 75);
  const inView = async (ws, v) => { await ems.list(ws, v); const r = await ems.listRows(jarName); await sleep(1500); return JSON.stringify(r).includes(jarName); };
  c.ok('product in view Archived', await inView('Products', 'Archived'), 'missing'); c.ok('variant in view Archived', await inView('Product Variants', 'Archived'), 'missing');
  for (const [ws, view, table] of [['Orders', 'Quotations & Orders', 'Order Lines'], ['Purchase Orders', 'Requests for Quotation', 'Order Lines']]) {
    await ems.startNew(ws, view); const lws = (await ems.item(table)).c.dataSource; await ems.addRow(table, {}); await ems.openRow(table, 1); ems.pickWait = 6000; const o = await Till.offers('Product', jarName, {ws: lws}); ems.pickWait = 25000;
    c.ok(ws + ': jar not offered', !o.some(x => String(x).replace(/^\[[^\]]*\]\s*/, '') === jarName), JSON.stringify(o).slice(0, 200)); await ems.closeRow().catch(() => {}); await ems.cancelNew(); }
  await c.lines('Orders', A3.so, 'Order Lines', [{'Product': new RegExp(jarName + '$')}], {secs: 20}); 
  const invs = await api.related('Orders', A3.so, 'Invoices', []); if (invs.length) await c.lines('Invoices', invs[0]._rowid, 'Lines', [{'Product': new RegExp(jarName + '$')}], {secs: 20}); else c.saw('this order has no invoice');
 
  await ems.open('Orders', A3.so); let t = ''; for (let i = 0; i < 10 && !t.includes(jarName); i++) { await sleep(2000); t = await page.locator('body').innerText(); } c.ok('the order still shows it on screen', t.includes(jarName), 'not shown'); await ems.discard().catch(() => {});
}, {limit: 330});
await T.step(3, async c => {
  c.saved('price and weight on the archived product', await ems.edit('Products', A3.jar, {'Sales Price': 29, 'Weight': 0.5}, 'Archived'));
  await ems.open('Products', A3.jar, 'Archived'); await press(c, 'Unarchive');
  await c.until('Products', A3.jar, {'Active': on}, 75); await c.until('Product Variants', A3.jarV, {'Active': on, 'Sales Price': 29}, 90);
  await ems.open('Product Variants', A3.jarV); await c.form({'Sales Price': 29, 'Weight': 0.5}); await ems.discard().catch(() => {});
  const vs = await api.related('Products', A3.jar, 'Variants', []); c.ok('the same single variant', vs.length === 1 && vs[0]._rowid === A3.jarV, JSON.stringify(vs.map(x => x._rowid)));
  await c.until('Products', A3.jar, {'On Hand': Number(String(S.onHand).replace(/,/g, ''))}, 45);
}, {limit: 240});

// ═══ part 2
const sh = async args => (await new Promise((ok, no) => process.getBuiltinModule('child_process').execFile('python3', args, {cwd: L.ROOT, maxBuffer: 3e7}, (e, o) => e ? no(e) : ok(o))));      // never blocks the browser's own loop
const A3 = JSON.parse(process.getBuiltinModule('fs').readFileSync(path.join(L.ROOT, 'state/E2E-MASTER-03.json'))).runs; const cur = T.from('E2E-MASTER-03'), largeName = cur.names.large;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const off = v => !v || /^(0|off|false)$/i.test(String(v)), on = v => /^(1|on|true|yes)$/i.test(String(v));
const sessions = async () => api.related('POS Configs', S.shop, 'Sessions', ['Status']);
S.names = {...S.names, walkin: (S.names && S.names.walkin) || T.name('walk-in')};
await T.step(4, async c => {
  if (!S.large) { const l = await api.find('Products', largeName, ['Name']); S.large = l.find(x => x.Name === largeName)._rowid; }
  const v = await api.related('Products', S.large, 'Variants', []); c.eq('one variant', v.length, 1); S.largeV = v[0]._rowid;
  if (!S.shop) { const m = (await api.find('POS Payment Methods', '', ['Method Name', 'Payment Type', 'Active'], {pageSize: 100})).filter(x => x['Payment Type'] === 'Bank' && !/TEST/.test(x['Method Name']));
    if (!S.walkin) { const w = await ems.create('Contacts', {'Name': S.names.walkin, 'Country': 'Malaysia'}, 'Contacts'); c.saved('walk-in customer', w); S.walkin = w.rowId; }
    await ems.startNew('POS Configs', 'All'); await ems.fill({'Point of Sale Name': S.names.till}); await sleep(3000);
    const co = String(await ems.value('Company')); c.ok('the form fills Company', !!co, co); c.saw('Operation Type, Closing Journal and Default Customer are not filled by the form: chosen by hand'); await ems.fill({'Operation Type': 'Shah Alam: Deliveries', 'Closing Journal': 'Point of Sale Closing', 'Default Customer': S.names.walkin});
    const name = (m[0] || {})['Method Name'] || 'Card'; c.saw('method: ' + name); await ems.fill({'Payment Methods': [name]}); const r = await ems.submit(); c.saved('till', r); S.shop = r.rowId; }
  if (!on((await api.get('Products', S.large, ['Available in POS']))['Available in POS'])) { await ems.open('Products', S.large); await ems.tab('Sales'); await ems.fill({'Available in POS': 'on'}); c.saved('available in POS', await ems.save().catch(e => ({ok: true, errors: [], e: e.message}))); }
  await c.until('Products', S.large, {'Available in POS': on}, 45);
  if (!(await sessions()).length) { await ems.open('POS Configs', T.need('shop')); await press(c, 'Open Session'); await sleep(5000); }
  await c.lines('POS Configs', S.shop, 'Sessions', [{'Status': 'Opening Control'}], {secs: 90});
  await ems.list('Sessions', 'Active Sessions'); const r = await ems.listRows(S.names.till); await sleep(1500); c.ok('in Active Sessions', JSON.stringify(r).includes(S.names.till), JSON.stringify(r).slice(0, 200));
}, {limit: 240});
await T.step(5, async c => {
  const since = () => new Date(Date.now() + 8 * 3600e3 - 2000).toISOString().slice(0, 19).replace('T', ' ');
  const cp = process.getBuiltinModule('child_process');
  const want = m => /cannot archive/i.test(m) && /Combo choices: 0/i.test(m) && /Open till sessions: [1-9]/i.test(m) && /close all till sessions/i.test(m);
  for (const [ws, id] of [['Products', S.large], ['Product Variants', S.largeV]]) {
    await ems.open(ws, id); const t0 = since(); const p = await ems.press('Archive'); let m = JSON.stringify([p.messages, p.errors, p.window]);
    for (let i = 0; i < 10 && !want(m); i++) { await sleep(5000);
      m = (await sh([path.join(L.ROOT, 'said.py'), '--wf', ws === 'Products' ? '6aa8eb452fe3e8d6b31a6da2' : '6aa90fc08475f61d4ccd0f8b', '--since', t0])).toString().replace(/\s+/g, ' '); }
    c.ok(ws + ': reason given', want(m), m.slice(-500));
    await sleep(8000); await c.rec(ws, id, {'Active': on}); }
  await c.rec('Products', S.large, {'Active': on});
}, {limit: 240});

// ═══ part 3
const fs = process.getBuiltinModule('fs'); const cur = T.from('E2E-MASTER-03'); let A3 = cur;
if ((await api.find('Combo Items', A3.names.jar, ['Product Variant', 'Combo Choice Slot'])).some(x => !x['Combo Choice Slot'] && String(x['Product Variant']).endsWith(A3.names.jar))) A3 = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'state/E2E-MASTER-03.json'))).runs['1'];
const K = T.from('E2E-MASTER-01'), coName = K.names.co;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const off = v => !v || /^(0|off|false)$/i.test(String(v)), on = v => /^(1|on|true|yes)$/i.test(String(v));
const sessions = async () => api.related('POS Configs', S.shop, 'Sessions', ['Status']);
await T.step(6, async c => {
  const ss = await sessions(); if (ss.length && !/Cancel|Closed/i.test(ss[0].Status)) { S.session = ss[0]._rowid; await ems.open('Sessions', S.session, 'Active Sessions'); await press(c, 'Cancel Session'); await sleep(5000); }
  let l; for (let i = 0; i < 20; i++) { l = await sessions().catch(() => []); if (!l.length) break; await sleep(3000); } c.ok('session gone, no session left', !l.length, JSON.stringify(l));
  await ems.open('Products', T.need('large')); await ems.tab('Sales'); if (on((await api.get('Products', S.large, ['Available in POS']))['Available in POS'])) { await ems.fill({'Available in POS': 'off'}); c.saved('not available in POS', await ems.save()); }
  await c.until('Products', S.large, {'Available in POS': off}, 45);
  await ems.open('Products', S.large); await press(c, 'Archive'); await c.until('Products', S.large, {'Active': off}, 75); await c.until('Product Variants', S.largeV, {'Active': off}, 75);
  await ems.open('Products', S.large, 'Archived'); await press(c, 'Unarchive'); await c.until('Products', S.large, {'Active': on}, 75); await c.until('Product Variants', S.largeV, {'Active': on}, 75);
  c.saved('till unticked Active', await ems.edit('POS Configs', T.need('shop'), {'Active': 'off'})); await c.until('POS Configs', S.shop, {'Active': off}, 45); c.eq('sessions of the till', (await sessions()).length, 0);
}, {limit: 300});
await T.step(7, async c => {
  const co = K.co; if (S.before === undefined) S.before = await api.get('Contacts', co, ['Sales Order Count', 'Total Invoiced']);
  const kids = await api.related('Contacts', co, 'Contacts', []); S.kids = S.kids || kids.map(x => x._rowid);
  if (on((await api.get('Contacts', co, ['Active'])).Active)) { await ems.open('Contacts', co); const p = await ems.press('Archive', {confirm: false}); c.ok('it asks first', !!p.window, JSON.stringify(p).slice(0, 200)); await ems.page.locator('button:visible').filter({hasText: /^\s*(Archive|OK|Confirm)\s*$/}).last().click(); await sleep(3000); }
  await c.until('Contacts', co, {'Active': off}, 75);
  await ems.list('Contacts', 'Archived'); let r = await ems.listRows(coName); await sleep(1500); c.ok('under Archived', JSON.stringify(r).includes(coName), JSON.stringify(r).slice(0, 150));
  await ems.startNew('Orders', 'Quotations & Orders'); ems.pickWait = 6000; const o = await Till.offers('Customer', coName); ems.pickWait = 25000; c.ok('not offered as customer', !o.includes(coName), JSON.stringify(o).slice(0, 200)); await ems.cancelNew();
  const ord = await api.get('Orders', A3.so, ['Customer', 'Number']); c.ok('the order jars still shows its customer', !!ord.Customer, JSON.stringify(ord)); c.saw('customer of the order: ' + ord.Customer);
  const inv = await api.related('Orders', A3.so, 'Invoices', []); if (inv.length) { const i = await api.get('Invoices', inv[0]._rowid, ['Customer / Vendor']); c.ok('its invoice still shows the customer', !!i['Customer / Vendor'], JSON.stringify(i)); }
  const left = []; for (const id of S.kids) left.push((await api.get('Contacts', id, ['Active'])).Active); c.ok('people and addresses stay active', left.length > 0 && left.every(on), left.join());
}, {limit: 240});
await T.step(8, async c => {
  const co = K.co; if (off((await api.get('Contacts', co, ['Active'])).Active)) { await ems.open('Contacts', co, 'Archived'); await press(c, 'Unarchive'); }
  await c.until('Contacts', co, {'Active': on, 'Sales Order Count': Number(S.before['Sales Order Count'] || 0)}, 75); await c.rec('Contacts', co, {'Total Invoiced': S.before['Total Invoiced']});
  const kids = (await api.related('Contacts', co, 'Contacts', [])).map(x => x._rowid); c.eq('people and addresses', kids.length, S.kids.length);
  await ems.list('Contacts', 'Contacts'); const r = await ems.listRows(coName); await sleep(1500); c.ok('back in Contacts', JSON.stringify(r).includes(coName), JSON.stringify(r).slice(0, 150));
}, {limit: 240});

// ═══ part 4
const p = ems.page, K = T.from('E2E-MASTER-01');
const POP = '.hap-dropdown:visible, .ming.Menu:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible';
const menu = async () => { await sleep(900); const t = (await p.locator(POP).allInnerTexts()).join(' ').replace(/\s+/g, ' ').trim(); await p.mouse.click(5, 600); await sleep(500); return t; };
await T.step(9, async c => {
  const lists = [['Contacts', 'Contacts', K.co], ['Products', 'List', S.large], ['Product Variants', 'Product Variants', S.largeV], ['Units & Packagings', 'Units & Packagings', T.from('E2E-MASTER-04').box], ['Product Categories', 'Categories', T.from('E2E-MASTER-07').home], ['Attributes', 'Attributes', T.from('E2E-MASTER-05').size]];
  for (const [ws, view, id] of lists) {
    await ems.list(ws, view); await sleep(2500);
    let bar = '', more = '';
    const h = p.locator('.control-rowHead.row-0'); await h.first().waitFor({timeout: 20000}).catch(() => {}); await sleep(1500); const n = await h.count();
    if (n) { const row = h.first(); for (let k = 0; k < 2 && !bar; k++) { await row.hover(); await sleep(800); const bx = await row.boundingBox(); await p.mouse.click(bx.x + 51, bx.y + bx.height / 2); await sleep(2000);
        bar = ((await p.locator('body').innerText()).match(/Selected\s*\d+[\s\S]{0,160}/)?.[0] || '').replace(/\s+/g, ' '); }
      await p.mouse.click(1517, 50); more = await menu();   // the ··· at the right end of the bar
      await ems.shot('E2E-MASTER-12-9-' + ws.split(' ')[0] + '-row'); }
    c.ok(ws + ': no Delete above a ticked row', !!bar && !/\bDelete\b/i.test(bar + ' ' + more), `bar: ${bar.slice(0, 120)} | more: ${more.slice(0, 120)}`);
    await ems.open(ws, id); await sleep(1500); await p.mouse.click(1476, 96); const rec = await menu();   // the ··· of the record window
    const names = (await ems.buttons()).map(b => b.name).join(', ');
    c.ok(ws + ': no Delete in the record menu', !!rec && !/\bDelete\b/i.test(rec + ' ' + names), `menu: ${rec.slice(0, 150)} | buttons: ${names}`);
    if (ws === 'Product Categories') c.ok('a category has no Archive either', !/Archive/i.test(names + rec + bar + more), names);
    await ems.discard().catch(() => {});
  }
}, {limit: 300});
