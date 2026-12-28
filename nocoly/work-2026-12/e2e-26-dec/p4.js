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
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const deck = async view => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === view); await ems.page.goto(`${L.BASE}/worksheet/${m.id}/view/${v.viewId}`, {waitUntil: 'domcontentloaded'});
  let f; for (let i = 0; i < 90; i++) { f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count()) break; await sleep(1000); }
  await f.locator('button.dk-nav-b', {hasText: 'Configuration'}).click(); await sleep(600); await f.locator('.dk-navmenu button.dk-item', {hasText: 'Check an Import File'}).click(); await f.locator('.imp select').first().waitFor({timeout: 30000}); await sleep(1500); return f; };
const check = async (f, list, file) => { await f.locator('.imp select').first().selectOption(list); await sleep(700); await f.locator('.imp input[type=file]').setInputFiles(file);
  for (let i = 0; i < 90; i++) { await sleep(1000); if (/rows, compared by|No heading of/.test(await f.locator('.imp').innerText())) break; } return (await f.locator('.imp').innerText()).replace(/\s+/g, ' '); };
const groups = async f => { const o = {}; const b = f.locator('.imp-sum button'); for (let i = 0; i < await b.count(); i++) { const label = (await b.nth(i).innerText()).trim(); if (/^All/.test(label)) continue; await b.nth(i).click(); await sleep(500); o[label] = await f.locator('.imp tbody tr').evaluateAll(rs => rs.map(r => [...r.cells].map(c => c.innerText.trim()).join(' | '))); } return o; };
await T.step(6, async c => {
  const file = () => csv('products-2.csv', [['Name', 'Sales Price'], [N.bowl, '5.00'], [N.cup, '6.50'], ['', '7.00']]);
  const f = await deck('Inventory'), text = await check(f, 'Products', file()); c.has('summary', text, '3 rows, compared by Name with Products'); const g = await groups(f);
  c.eq('labels', Object.keys(g).join(), 'Already there 1,No Name 1,New 1'); c.eq('already there is the cup', (g['Already there 1'] || []).join(), /Import Cup/); c.eq('new is the bowl', (g['New 1'] || []).join(), /Import Bowl/);
  const before = (await api.find('Products', '', ['Name'], {where: {'Name': N.bowl}})).length;
  if (!before) { const r = await imp('Products', 'Products', file(), 'imp-b'); c.saw('after import: ' + r.said); }
  const bowl = await wait(N.bowl, 'Products'); c.eq('bowl', bowl.length, 1); await sleep(5000);
  c.eq('one cup', (await api.find('Products', '', ['Name', 'Sales Price'], {where: {'Name': N.cup}})).map(x => num(x['Sales Price'])).join(), '6');
  const nameless = (await api.find('Products', '', ['Name', 'Sales Price', 'Creation Time'], {pageSize: 100})).filter(x => !x.Name && num(x['Sales Price']) === 7); c.eq('no product without a name', nameless.length, 0);
}, {limit: 230});
