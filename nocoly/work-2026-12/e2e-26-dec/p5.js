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
const byName = (field, label = 'Name') => async () => { const row = p.locator('.relateBox').filter({hasText: new RegExp('^' + field + '\\s*Map')}).first(); await row.scrollIntoViewIfNeeded(); await sleep(500); await row.locator('[class*=Dropdown], [class*=select]').last().click(); await sleep(900);
  const b = await row.boundingBox(); await p.mouse.move(b.x + b.width - 60, b.y + 160); await p.mouse.wheel(0, -4000); await sleep(600); await p.locator('.hap-select-item-option:visible, .rc-virtual-list-holder-inner:visible > *, .hap-dropdown-menu-item:visible, li:visible').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).last().click(); await sleep(500); S.map = (await row.innerText()).replace(/\s+/g, ' '); };
const stamp = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const LISTS = [['Contact Tags', 'Contact Tags', 'Name', N.label, {'Color': 'No color', 'Active': 'on'}], ['Product Tags', 'Product Tags', 'Name', N.mark, {'Color': 'No color', 'Sequence': 10, 'Active': 'on'}],
  ['Units & Packagings', 'Units & Packagings', 'Unit Name', N.piece, {'Contains': 1, 'Active': 'on'}], ['Attributes', 'Attributes', 'Attribute', N.finish, {'Display Type': /\w/, 'Variant Creation': 'Instantly', 'Active': 'on'}]];
await T.step(7, async c => {
  for (const [ws, view, col, name] of LISTS) if (!(await one(name, ws, col)).length) await imp(ws, view, csv(`${ws.split(' ')[0]}-${col.split(' ')[0]}.csv`, [[col], [name]]), 'imp-' + ws.split(' ')[0]);
  for (const [ws, view, col, name, want] of LISTS) { const r = await wait(name, ws, col); c.eq('one in ' + ws, r.length, 1); S['r' + ws] = r[0]._rowid; const v = await c.until(ws, r[0]._rowid, want, 60); c.saw(ws + ' ' + JSON.stringify(v).slice(0, 110)); }
}, {limit: 235});
