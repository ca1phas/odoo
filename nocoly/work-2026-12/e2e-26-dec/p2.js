const fs = process.getBuiltinModule('fs'), N = S.names, p = ems.page;
const csv = (name, rows) => { const f = ems.dir + '/' + name; fs.writeFileSync(f, rows.map(r => r.map(x => /[,"]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x).join(',')).join('\n') + '\n'); return f; };
const imp = async (ws, view, file, tag) => {
  await ems.list(ws, view); await sleep(1500);
  await p.locator('.moreOperate.hap-dropdown-trigger').filter({visible: true}).first().click(); await sleep(700); await p.getByText('Import', {exact: true}).last().hover(); await sleep(700); await p.getByText('Import Excel').last().click(); await sleep(1200);
  await p.locator('input[type=file]').last().setInputFiles(file); await p.getByText('Completed').last().waitFor({timeout: 30000}); await p.getByText('Next Step').last().click(); await p.getByText('Choose Header').waitFor({timeout: 30000}); await sleep(800); await p.getByText('Next Step').last().click(); await p.getByText('Identify duplicates').waitFor({timeout: 30000}); await sleep(1500);
  const dlg = p.locator('.mui-dialog:visible, .mui-dialog-container:visible, .hap-modal:visible, .ming.Dialog:visible, .mdModal:visible').filter({hasText: 'Identify duplicates'}).last();
  await ems.shot(tag); const map = (await dlg.innerText()).replace(/\s+/g, ' ');
  await p.getByText('Start Import').last().click(); let said = ''; for (let i = 0; i < 90; i++) { await sleep(1000); said = (await p.locator('.ant-notification:visible, .hap-notification:visible, .notification:visible, [class*=otification]:visible, [class*=essage-notice]:visible').allInnerTexts().catch(() => [])).join(' / ').replace(/\s+/g, ' '); if (/import/i.test(said) && /(success|complete|finish|row|skip|added|fail)/i.test(said) && !/importing|in progress/i.test(said)) break; if (i > 25 && !said) break; }
  await ems.shot(tag + '-done'); return {map, said: said.slice(0, 300)}; };
const one = async name => (await api.find('Contacts', name, ['Name', 'Phone', 'Address Type', 'Account Receivable', 'Account Payable', 'Active', 'Display Name', 'Company'], {where: {}})).filter(r => r.Name === name);
await T.step(3, async c => {
  if (!(await one(N.co)).length) { const r = await imp('Contacts', 'Contacts', csv('contacts-clean.csv', [['Name', 'Phone'], [N.co, '0322876544'], [N.tr, '60322876545']]), 'imp-c'); log(r.said); }
  for (const [name, phone, key] of [[N.co, '+60322876544', 'co'], [N.tr, '+60322876545', 'tr']]) {
    let r; for (let i = 0; i < 45; i++) { r = (await one(name))[0]; if (r && /^\+60/.test(r.Phone) && r['Account Payable']) break; await sleep(2000); }
    c.ok('one record ' + name, (await one(name)).length === 1, (await one(name)).length); S[key] = r._rowid || r.rowid;
    await c.until('Contacts', S[key], {'Active': /^(1|on|true|yes)$/i, 'Address Type': 'Contact', 'Account Receivable': /^220100/, 'Account Payable': /^440100/, 'Phone': x => String(x).replace(/\s/g, '') === phone}, 60);
  }
}, {limit: 240});
