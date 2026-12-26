// ═══ part 1
S.names = {drawer: T.name('drawer'), cardBank: T.name('card bank'), cash: T.name('cash'), card: T.name('card'), onAccount: T.name('on account'), wrong: T.name('wrong method'), secondCash: T.name('second cash'), walkin: T.name('walk-in customer'), shop: T.name('shop'), till: T.name('till')};
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const none = x => x === '' || Number(String(x).replace(/[^\d.-]/g, '')) === 0;
await T.step(1, async c => {
  const N = S.names;
  if (!S.digits) {                                                                // the time now; when a code is taken, one digit more
    const now = new Date(Date.now() + 8 * 3600e3).toISOString().slice(11, 16).replace(':', ''); let d = now;
    for (let i = 0; i < 10; i++) { const used = [...await api.find('Chart of Accounts', '2102' + d, ['Code']), ...await api.find('Chart of Accounts', '2103' + d, ['Code']), ...await api.find('Journals', 'PC' + d, ['Sequence Prefix'])].some(x => ['2102' + d, '2103' + d].includes(x.Code) || x['Sequence Prefix'] === 'PC' + d); if (!used) break; d = now + i; }
    S.digits = d;
  }
  if (!S.accDrawer) { const r = await Till.make('Chart of Accounts', {'Code': '2102' + S.digits, 'Account Name': N.drawer, 'Type': 'Bank and Cash'}, 'Chart of Accounts'); c.saved('account of the drawer', r); S.accDrawer = r.rowId; }
  if (!S.accBank) { const r = await Till.make('Chart of Accounts', {'Code': '2103' + S.digits, 'Account Name': N.cardBank, 'Type': 'Bank and Cash'}, 'Chart of Accounts'); c.saved('account of the card bank', r); S.accBank = r.rowId; }
  for (const [k, code, name] of [['accDrawer', '2102', N.drawer], ['accBank', '2103', N.cardBank]]) {
    await c.rec('Chart of Accounts', T.need(k), {'Code': code + S.digits, 'Account Name': name, 'Type': 'Bank and Cash', 'Display Name': `${code}${S.digits} ${name}`});
    await ems.open('Chart of Accounts', S[k]); await c.form({'Display Name': `${code}${S.digits} ${name}`, 'Balance': none});
  }
});
await T.step(2, async c => {
  const N = S.names, rest = {'Suspense Account': 'Bank Suspense Account', 'Profit Account': '999001 Cash Difference Gain', 'Loss Account': '999002 Cash Difference Loss'};
  const make = async (key, name, type, prefix, acc) => {
    if (S[key]) return; await Till.fresh('Journals', 'Journals'); await ems.fill({'Journal Name': name, 'Type': type, 'Sequence Prefix': prefix + S.digits});
    c.has(`${type} journal: Loss Account offers`, (await Till.offers('Loss Account', 'Cash Difference')).join(' | '), '999002 Cash Difference Loss');
    await ems.fill({'Default Account': `${acc}${S.digits} ${name}`, 'Suspense Account': '210400 Bank Suspense Account', 'Profit Account': rest['Profit Account'], 'Loss Account': rest['Loss Account']});
    const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId;
  };
  await make('jrnDrawer', N.drawer, 'Cash', 'PC', '2102'); await make('jrnBank', N.cardBank, 'Bank', 'PB', '2103');
  for (const [k, name, type, prefix, acc] of [['jrnDrawer', N.drawer, 'Cash', 'PC', '2102'], ['jrnBank', N.cardBank, 'Bank', 'PB', '2103']]) {
    await ems.open('Journals', T.need(k)); await c.form({'Journal Name': name, 'Type': type, 'Sequence Prefix': prefix + S.digits, 'Default Account': `${acc}${S.digits} ${name}`, 'Suspense Account': /Bank Suspense Account/, 'Profit Account': rest['Profit Account'], 'Loss Account': rest['Loss Account']});
  }
}, {limit: 240});
await T.step(3, async c => {
  const N = S.names;
  const make = async (key, v) => { if (S[key]) return; await Till.fresh('POS Payment Methods', 'All'); await ems.fill(v); if (v['Payment Type'] === 'Customer Account') { const j = await ems.state('Journal'); c.eq('Journal is asked for on account', !!j.required, false); } const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
  await make('cash', {'Method Name': N.cash, 'Payment Type': 'Cash', 'Company': 'NOCOLY SDN. BHD.', 'Journal': N.drawer});
  await make('card', {'Method Name': N.card, 'Payment Type': 'Bank', 'Company': 'NOCOLY SDN. BHD.', 'Journal': N.cardBank});
  await make('onAccount', {'Method Name': N.onAccount, 'Payment Type': 'Customer Account', 'Company': 'NOCOLY SDN. BHD.'});
  const f = 'Is Cash Method (1=Yes, 0=No)';
  await c.until('POS Payment Methods', T.need('cash'), {'Method Name': N.cash, 'Payment Type': 'Cash', 'Journal': N.drawer, 'Company': 'NOCOLY SDN. BHD.', 'Active': 'on', [f]: 1}, 90);
  await c.until('POS Payment Methods', T.need('card'), {'Method Name': N.card, 'Payment Type': 'Bank', 'Journal': N.cardBank, 'Active': 'on', [f]: 0}, 90);
  await c.until('POS Payment Methods', T.need('onAccount'), {'Method Name': N.onAccount, 'Payment Type': 'Customer Account', 'Journal': '', 'Active': 'on', [f]: 0}, 90);
}, {limit: 300});
