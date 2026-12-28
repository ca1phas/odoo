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
