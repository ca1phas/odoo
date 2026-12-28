S.names = S.names || {nowhere: T.name('Nowhere'), nostate: T.name('Nostate'), area: T.name('export area'), eu: T.name('second EU'), old: T.name('old label')}; S.code = S.code || T.code('group code', 6, 'ABCDEFGHJK');
const N = S.names, M1 = T.from('E2E-MASTER-01').names; const count = async ws => (await api.find(ws, '', [], {pageSize: 3000})).length;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
await T.step(1, async c => {
  const l = await api.find('Companies', '', ['Company Name', 'Partner'], {pageSize: 20}); c.eq('one company', l.length, 1); c.eq('name', l[0]['Company Name'], 'NOCOLY SDN. BHD.');
  const p = await api.find('Contacts', '', ['Name'], {where: {'Name': l[0].Partner}}); c.eq('partner contact', p.length, 1);
  const F = ['Street', 'Street 2', 'City', 'ZIP', 'State', 'Country', 'Phone', 'Email', 'Website', 'Tax ID', 'ID Type', 'ID Number', 'Ind. Classification'];
  const a = await api.get('Companies', l[0]._rowid, F), b = await api.get('Contacts', p[0]._rowid, F); const diff = F.filter(k => (a[k] || '') !== (b[k] || '')); c.ok('every detail equals its contact', !diff.length, diff.map(k => `${k}: company "${a[k]}" contact "${b[k]}"`).join('; ') || F.length + ' fields equal');
  await ems.open('Companies', l[0]._rowid, 'Companies'); await sleep(3000); const t = (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ');
  for (const [label, re] of [['Receivable 220100', /Receivable Account ?\*? ?220100/], ['Payable 440100', /Payable Account ?\*? ?440100/], ['Income 510000', /Income Account ?510000/], ['Expense 610200', /Expense Account ?\*? ?610200/], ['Stock Valuation 260400', /Stock Valuation Account ?\*? ?260400/], ['exchange gain', /Gain Exchange Rate Account ?\*? ?\d{6}/], ['exchange loss', /Loss Exchange Rate Account ?\*? ?\d{6}/]]) c.ok(label, re.test(t), 'not on the form');
}, {limit: 200});
await T.step(2, async c => {
  await ems.startNew('Companies', 'Companies'); const before = await ems.visible('Default Credit Limit').catch(() => false); await ems.fill({'Sales Credit Limit': 'on'}); await sleep(1500);
  c.ok('Default Credit Limit appears with the tick', !before && await ems.visible('Default Credit Limit'), `before ${before}`);
  const errs = async () => { await sleep(2000); const t = await ems.page.locator('.hap-modal:visible, .workSheetNewRecord:visible, .mdModal:visible').last().innerText(); return /Invalid fiscal year last day/i.test(t); };
  await ems.fill({'Fiscalyear Last Month': 'June'}); await ems.fill({'Fiscalyear Last Day': 31}); await ems.page.keyboard.press('Tab'); c.ok("31 June shows 'Invalid fiscal year last day'", await errs(), 'no message');
  await ems.fill({'Fiscalyear Last Month': 'February'}); await ems.fill({'Fiscalyear Last Day': 29}); await ems.page.keyboard.press('Tab'); c.ok('29 February shows no such message', !(await errs()), 'message shown');
  await ems.cancelNew(); c.eq('still one company', await count('Companies'), 1);
}, {limit: 200});
await T.step(7, async c => {
  const k0 = await count('Countries'), s0 = await count('States');
  for (const [label, code, words] of [['code MYS', 'MYS', /two letters|2|code/i], ['code MY', 'MY', /code|unique|already|exist/i]]) { await ems.startNew('Countries', 'Countries'); await ems.fill({'Country Name': N.nowhere, 'Country Code': code}); const r = await ems.submit(); c.refused(label, r, words); c.saw(label + ': ' + JSON.stringify([r.errors, r.messages]).slice(0, 150)); await ems.cancelNew(); }
  await ems.startNew('States', 'States'); await ems.fill({'State Name': N.nostate, 'State Code': 'MY-10', 'Country': 'Malaysia'}); const r = await ems.submit(); c.refused('state code MY-10', r, /code|unique|already|exist|duplicate/i); c.saw('state: ' + JSON.stringify([r.errors, r.messages]).slice(0, 150)); await ems.cancelNew();
  await sleep(3000); c.eq('number of countries', await count('Countries'), k0); c.eq('number of states', await count('States'), s0);
}, {limit: 220});
