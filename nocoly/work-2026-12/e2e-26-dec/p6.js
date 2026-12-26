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
const WF = '6b2be94ee4b29d3f7dbe712b', AV = 'Attribute Values';
await T.step(8, async c => {
  if (!(await one(N.matt, AV, 'Value')).length) { S.t8 = stamp(); await imp(AV, AV, csv('values-only.csv', [['Value'], [N.matt], [N.shiny]]), 'imp-v1'); }
  if (!(await one(N.glossy, AV, 'Value')).length) await imp(AV, AV, csv('values-attr.csv', [['Value', 'Attribute'], [N.glossy, N.finish]]), 'imp-v2', false, byName('Attribute', 'Attribute'));
  const ids = {}; for (const k of ['matt', 'shiny', 'glossy']) { const r = await wait(N[k], AV, 'Value'); c.eq('one value ' + k, r.length, 1); ids[k] = r[0]._rowid; }
  for (const k of ['matt', 'shiny']) await c.until(AV, ids[k], {'Active': 'off'}, 120);
  await sleep(20000); await c.rec(AV, ids.glossy, {'Active': 'on', 'Attribute': N.finish});
  const l = await api.related('Attributes', T.need('rAttributes'), 'Attribute Values', ['Value']); c.eq('listed on the attribute', l.map(x => x.Value).join(), N.glossy);
}, {limit: 235});
