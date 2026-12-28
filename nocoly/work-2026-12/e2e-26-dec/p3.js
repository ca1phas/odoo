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
