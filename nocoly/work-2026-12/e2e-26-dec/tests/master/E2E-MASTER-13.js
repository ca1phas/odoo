// ═══ part 1
S.names = S.names || {co: T.name('Import Sdn. Bhd.'), tr: T.name('Import Trading'), haf: T.name('Hafiz'), cup: T.name('Import Cup'), plate: T.name('Import Plate'), bowl: T.name('Import Bowl'), label: T.name('import label'), mark: T.name('import mark'), piece: T.name('import piece'), finish: T.name('import finish'), matt: T.name('matt'), shiny: T.name('shiny'), glossy: T.name('glossy')};
S.cupCode = S.cupCode || T.code('cup code', 10, '0123456789'); S.plateCode = S.plateCode || T.code('plate code', 10, '0123456789'); const N = S.names, kedai = T.from('E2E-MASTER-01').names.co;
const fs = process.getBuiltinModule('fs');
const csv = (name, rows) => { const f = ems.dir + '/' + name; fs.writeFileSync(f, rows.map(r => r.map(x => /[,"]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x).join(',')).join('\n') + '\n'); return f; };
const deck = async view => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === view); await ems.page.goto(`${L.BASE}/worksheet/${m.id}/view/${v.viewId}`, {waitUntil: 'domcontentloaded'});
  let f; for (let i = 0; i < 90; i++) { f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count()) break; await sleep(1000); }
  await f.locator('button.dk-nav-b', {hasText: 'Configuration'}).click(); await sleep(600); await f.locator('.dk-navmenu button.dk-item', {hasText: 'Check an Import File'}).click(); await f.locator('.imp select').first().waitFor({timeout: 30000}); await sleep(1500); return f; };
const check = async (f, list, file) => { await f.locator('.imp select').first().selectOption(list); await sleep(700); await f.locator('.imp input[type=file]').setInputFiles(file);
  for (let i = 0; i < 90; i++) { await sleep(1000); if (/rows, compared by|No heading of/.test(await f.locator('.imp').innerText())) break; } return (await f.locator('.imp').innerText()).replace(/\s+/g, ' '); };
const groups = async f => { const o = {}; const b = f.locator('.imp-sum button'); for (let i = 0; i < await b.count(); i++) { const label = (await b.nth(i).innerText()).trim(); if (/^All/.test(label)) continue; await b.nth(i).click(); await sleep(500); o[label] = await f.locator('.imp tbody tr').evaluateAll(rs => rs.map(r => [...r.cells].map(c => c.innerText.trim()).join(' | '))); } return o; };
await T.step(1, async c => {
  const file = csv('contacts-check.csv', [['Name', 'Phone'], [N.co, '0322876544'], [N.tr, '60322876545'], [N.tr, '60322876545'], [kedai, ''], [kedai.toLowerCase(), ''], ['', '0333334444']]);
  const f = await deck('Contacts'), text = await check(f, 'Contacts', file);
  c.has('summary', text, '6 rows, compared by Name with Contacts'); const g = await groups(f); log(JSON.stringify(g));
  c.eq('Already there', (g['Already there 1'] || []).join(), new RegExp('^5 \\|'));
  c.eq('Twice', (g['Twice in the file 1'] || []).join(), /^4 \|.*The same as row 3\./);
  c.eq('No Name', (g['No Name 1'] || []).join(), /^7 \|/); c.eq('Nearly the same', (g['Nearly the same 1'] || []).join(), /^6 \|/); c.eq('New', (g['New 2'] || []).map(x => x.split(' ')[0]).join(), '2,3');
  await f.locator('.imp-sum button', {hasText: 'Already there'}).click(); await sleep(400); await f.locator('.imp tbody button.dk-link').first().click(); await sleep(5000);
  c.has('the link opens the customer', (await f.locator('body').innerText()), kedai); await ems.shot('13-1');
  c.eq('nothing saved', (await api.find('Contacts', 'Import Sdn', ['Name'])).filter(r => r.Name === N.co).length + (await api.find('Contacts', 'Import Trading', ['Name'])).filter(r => r.Name === N.tr).length, 0);
}, {limit: 200});
await T.step(2, async c => {
  const f = await deck('Contacts'), text = await check(f, 'Contacts', csv('colour.csv', [['Colour', 'Remark'], ['red', 'x']]));
  c.eq('says no heading', text, /No heading of colour\.csv is a field of Contacts\. The first row must hold names such as \S+/); c.not('checks nothing', text, 'compared by'); c.eq('no table', await f.locator('.imp tbody tr').count(), 0);
}, {limit: 150});

// ═══ part 2
const fs = process.getBuiltinModule('fs'), N = S.names, p = ems.page;
const csv = (name, rows) => { const f = ems.dir + '/' + name; fs.writeFileSync(f, rows.map(r => r.map(x => /[,"]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x).join(',')).join('\n') + '\n'); return f; };
const imp = async (ws, view, file, tag) => {
  await ems.list(ws, view); await p.reload({waitUntil: 'domcontentloaded', timeout: 45000}); await p.locator('.moreOperate.hap-dropdown-trigger').filter({visible: true}).first().waitFor({timeout: 45000}); await sleep(2500);
  await p.locator('.moreOperate.hap-dropdown-trigger').filter({visible: true}).first().click(); await sleep(700); await p.getByText('Import', {exact: true}).last().hover(); await sleep(700); await p.getByText('Import Excel').last().click(); await sleep(1200);
  await p.locator('input[type=file]').last().setInputFiles(file); await p.getByText('Completed').last().waitFor({timeout: 30000}); await p.getByText('Next Step').last().click(); await p.getByText('Choose Header').waitFor({timeout: 30000}); await sleep(800); await p.getByText('Next Step').last().click(); await p.getByText('Identify duplicates').waitFor({timeout: 30000}); await sleep(1500);
  const dlg = p.locator('.mui-dialog:visible, .mui-dialog-container:visible, .hap-modal:visible, .ming.Dialog:visible, .mdModal:visible').filter({hasText: 'Identify duplicates'}).last();
  await ems.shot(tag); const map = (await dlg.innerText()).replace(/\s+/g, ' ');
  await p.getByText('Start Import').last().click(); await p.getByText('Import Confirm').last().waitFor({timeout: 15000}); await p.getByRole('button', {name: 'OK', exact: true}).or(p.getByText('OK', {exact: true})).last().click(); await sleep(8000); await ems.shot(tag + '-done'); const said = (await p.locator('body').innerText()).replace(/\s+/g, ' ').match(/[^.]{0,60}(import(ed| complete| success| finish)|skipped)[^.]{0,80}/i); return {map, said: said ? said[0] : ''}; };
const one = async (name, ws = 'Contacts', key = 'Name') => api.find(ws, '', [key], {where: {[key]: name}});
const wait = async (name, ws, key, secs = 90) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(2500)) { r = await one(name, ws, key); if (r.length) break; } return r; };
await T.step(3, async c => {
  if (!(await one(N.co)).length) { const r = await imp('Contacts', 'Contacts', csv('contacts-clean.csv', [['Name', 'Phone'], [N.co, '0322876544'], [N.tr, '60322876545']]), 'imp-c'); c.saw('after import: ' + r.said); }
  for (const [name, phone, key] of [[N.co, '+60322876544', 'co2'], [N.tr, '+60322876545', 'tr2']]) {
    const r = await wait(name); c.eq('one record ' + key, r.length, 1); S[key] = r[0]._rowid;
    await c.until('Contacts', S[key], {'Active': 'on', 'Address Type': 'Contact', 'Account Receivable': /^220100/, 'Account Payable': /^440100/, 'Phone': phone}, 60);
  }
}, {limit: 240});

// ═══ part 3
const fs = process.getBuiltinModule('fs'), N = S.names, p = ems.page;
const csv = (name, rows) => { const f = ems.dir + '/' + name; fs.writeFileSync(f, rows.map(r => r.map(x => /[,"]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x).join(',')).join('\n') + '\n'); return f; };
const imp = async (ws, view, file, tag, dry, match) => {
  await ems.list(ws, view); await p.reload({waitUntil: 'domcontentloaded', timeout: 45000}); await sleep(5000);
  for (let i = 0; ; i++) { try { await p.locator('.moreOperate.hap-dropdown-trigger').filter({visible: true}).first().click({timeout: 8000}); await p.getByText('Import', {exact: true}).last().waitFor({timeout: 5000}); break; } catch (e) { if (i > 4) throw e; await sleep(2000); } }
  await sleep(500); await p.getByText('Import', {exact: true}).last().hover(); await sleep(700); await p.getByText('Import Excel').last().click(); await sleep(1200);
  await p.locator('input[type=file]').last().setInputFiles(file); await p.getByText('Completed').last().waitFor({timeout: 30000}); await p.getByText('Next Step').last().click(); await p.getByText('Choose Header').waitFor({timeout: 30000}); await sleep(800); await p.getByText('Next Step').last().click(); await p.getByText('Identify duplicates').waitFor({timeout: 30000}); await sleep(1500);
  const dlg = p.locator('.mui-dialog:visible, .mui-dialog-container:visible, .hap-modal:visible, .ming.Dialog:visible, .mdModal:visible').filter({hasText: 'Identify duplicates'}).last();
  await ems.shot(tag); const map = (await dlg.innerText()).replace(/\s+/g, ' ');
  if (match) await match(dlg); if (dry) return {map}; await p.getByText('Start Import').last().click(); await p.getByText('Import Confirm').last().waitFor({timeout: 15000}); await p.getByRole('button', {name: 'OK', exact: true}).or(p.getByText('OK', {exact: true})).last().click(); await sleep(8000); await ems.shot(tag + '-done'); const said = (await p.locator('body').innerText()).replace(/\s+/g, ' ').match(/[^.]{0,60}(import(ed| complete| success| finish)|skipped)[^.]{0,80}/i); return {map, said: said ? said[0] : ''}; };
const one = async (name, ws = 'Contacts', key = 'Name') => api.find(ws, '', [key], {where: {[key]: name}});
const wait = async (name, ws, key, secs = 90) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(2500)) { r = await one(name, ws, key); if (r.length) break; } return r; };
// a relation column of the file is matched by the other record's Name (the window proposes another field)
const byName = field => async () => { const row = p.locator('.relateBox').filter({hasText: new RegExp('^' + field + '\\s*Map')}).first(); await row.scrollIntoViewIfNeeded(); await sleep(500); await row.locator('[class*=Dropdown], [class*=select]').last().click(); await sleep(900);
  const b = await row.boundingBox(); await p.mouse.move(b.x + b.width - 60, b.y + 160); await p.mouse.wheel(0, -4000); await sleep(600); await p.locator('.hap-select-item-option:visible, .rc-virtual-list-holder-inner:visible > *, .hap-dropdown-menu-item:visible, li:visible').filter({hasText: /^\s*Name\s*$/}).last().click(); await sleep(500); S.map = (await row.innerText()).replace(/\s+/g, ' '); };
await T.step(5, async c => {
  if (!(await one(N.cup, 'Products')).length) { const r = await imp('Products', 'Products', csv('products.csv', [['Name', 'Sales Price', 'Internal Reference'], [N.cup, '6.00', S.cupCode], [N.plate, '8.00', S.plateCode]]), 'imp-p'); c.saw('after import: ' + r.said); }
  for (const [name, price, code, key] of [[N.cup, 6, S.cupCode, 'cup'], [N.plate, 8, S.plateCode, 'plate']]) {
    const r = await wait(name, 'Products'); c.eq('one product ' + key, r.length, 1); S[key] = r[0]._rowid;
    await c.until('Products', S[key], {'Product Type': 'Goods', 'Unit': 'Units', 'Active': 'on', 'Sales': 'on', 'Track Inventory': 'on', 'Invoicing Policy': 'Ordered quantities', 'Sales Price': price, 'Internal Reference': code}, 60);
    await c.lines('Products', S[key], 'Variants', [{'Internal Reference': code}], {secs: 60});
    const v = await api.related('Products', S[key], 'Variants', ['Product', 'Internal Reference', 'Sales Price']); c.eq('variant price ' + key, v.length === 1 ? v[0]['Sales Price'] : 'variants: ' + v.length, price);
  }
}, {limit: 240});
