// ═══ part 1
S.names = {drawer: T.name('drawer'), cardBank: T.name('card bank'), cash: T.name('cash'), card: T.name('card'), onAccount: T.name('on account'), wrong: T.name('wrong method'), secondCash: T.name('second cash'), walkin: T.name('walk-in customer'), shop: T.name('shop'), till: T.name('till'), header: T.name('Welcome to our shop'), footer: T.name('Thank you and come again')};
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const none = x => x === '' || Number(String(x).replace(/[^\d.-]/g, '')) === 0;
await T.step(1, async c => {
  const N = S.names;
  if (!S.digits) {                                                                // the time now; when a code or a prefix is taken, the next number that is free
    const now = Number(new Date(Date.now() + 8 * 3600e3).toISOString().slice(11, 16).replace(':', ''));
    for (let i = 0; i < 40; i++) {
      const d = String((now + i) % 10000).padStart(4, '0');
      const used = [...await api.find('Chart of Accounts', '2102' + d, ['Code']), ...await api.find('Chart of Accounts', '2103' + d, ['Code'])].some(x => ['2102' + d, '2103' + d].includes(x.Code)) || [...await api.find('Journals', 'C' + d, ['Sequence Prefix']), ...await api.find('Journals', 'B' + d, ['Sequence Prefix'])].some(x => ['C' + d, 'B' + d].includes(x['Sequence Prefix']));
      if (!used) { S.digits = d; break; }
    }
  }
  if (!S.accDrawer) { const r = await Till.make('Chart of Accounts', {'Code': '2102' + T.need('digits'), 'Account Name': N.drawer, 'Type': 'Bank and Cash'}, 'Chart of Accounts'); c.saved('account of the drawer', r); S.accDrawer = r.rowId; }
  if (!S.accBank) { const r = await Till.make('Chart of Accounts', {'Code': '2103' + S.digits, 'Account Name': N.cardBank, 'Type': 'Bank and Cash'}, 'Chart of Accounts'); c.saved('account of the card bank', r); S.accBank = r.rowId; }
  for (const [k, code, name] of [['accDrawer', '2102', N.drawer], ['accBank', '2103', N.cardBank]]) {
    await c.rec('Chart of Accounts', T.need(k), {'Code': code + S.digits, 'Account Name': name, 'Type': 'Bank and Cash', 'Display Name': `${code}${S.digits} ${name}`});
    await ems.open('Chart of Accounts', S[k]); await c.form({'Display Name': `${code}${S.digits} ${name}`, 'Balance': none});
  }
}, {limit: 240});
await T.step(2, async c => {
  const N = S.names, rest = {'Suspense Account': 'Bank Suspense Account', 'Profit Account': '999001 Cash Difference Gain', 'Loss Account': '999002 Cash Difference Loss'};
  c.saw('the flow gives prefixes of 6 signs (PC and 4 digits); a prefix takes 1 to 5 signs, as in Odoo (account.journal, code, size 5): C and B with the 4 digits');
  const make = async (key, name, type, prefix, acc) => {
    if (S[key]) return; await Till.fresh('Journals', 'Journals'); await ems.fill({'Journal Name': name, 'Type': type, 'Sequence Prefix': prefix + S.digits});
    c.has(`${type} journal: Loss Account offers`, (await Till.offers('Loss Account', 'Cash Difference')).join(' | '), '999002 Cash Difference Loss');
    await ems.fill({'Default Account': `${acc}${S.digits} ${name}`, 'Suspense Account': '210400 Bank Suspense Account', 'Profit Account': rest['Profit Account'], 'Loss Account': rest['Loss Account']});
    const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId;
  };
  await make('jrnDrawer', N.drawer, 'Cash', 'C', '2102'); await make('jrnBank', N.cardBank, 'Bank', 'B', '2103');
  for (const [k, name, type, prefix, acc] of [['jrnDrawer', N.drawer, 'Cash', 'C', '2102'], ['jrnBank', N.cardBank, 'Bank', 'B', '2103']]) {
    await ems.open('Journals', T.need(k)); await c.form({'Journal Name': name, 'Type': type, 'Sequence Prefix': prefix + S.digits, 'Default Account': `${acc}${S.digits} ${name}`, 'Suspense Account': /Bank Suspense Account/, 'Profit Account': rest['Profit Account'], 'Loss Account': rest['Loss Account']});
  }
}, {limit: 300});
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
}, {limit: 360});

// ═══ part 2
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const N = S.names, CO = 'NOCOLY SDN. BHD.', none = x => x === '' || x === undefined || Number(String(x).replace(/[^\d.-]/g, '')) === 0;
const formOpen = async () => (await ems.page.locator('.workSheetNewRecord:visible').count()) > 0;
await T.step(4, async c => {
  await Till.fresh('POS Payment Methods', 'All'); await ems.fill({'Method Name': N.wrong, 'Payment Type': 'Cash', 'Company': CO});
  const of = await Till.offers('Journal', N.cardBank);
  if (of.includes(N.cardBank)) { await ems.fill({'Journal': N.cardBank}); const r = await ems.submit(); c.refused('cash method with a bank journal', r, /A cash method needs a cash journal, and a bank method needs a bank journal/); await ems.fill({'Journal': ''}); }
  else c.ok('the bank journal is not offered to a cash method', true, `search for ${N.cardBank}: ${of.join(' | ') || 'nothing'}`);
  await ems.fill({'Payment Type': 'Bank'}); c.has('the same search with Payment Type Bank', (await Till.offers('Journal', N.cardBank)).join(' | '), N.cardBank);
  const r2 = await ems.submit(); c.refused('bank method without a journal', r2, /Journal/); await ems.cancelNew();
  c.eq('records called wrong method', (await api.find('POS Payment Methods', N.wrong, ['Method Name'])).filter(x => x['Method Name'] === N.wrong).length, 0);
});
await T.step(5, async c => {
  await Till.fresh('POS Payment Methods', 'All'); await ems.fill({'Method Name': N.secondCash, 'Payment Type': 'Cash'});
  const mine = await Till.offers('Journal', N.drawer), all = await Till.offers('Journal', '');
  c.ok('the drawer that has a cash method is not offered again', !mine.includes(N.drawer), mine.join(' | ') || 'nothing'); c.saw(`journals the empty search offers: ${all.slice(0, 6).join(' | ') || 'none'}`);
  await ems.cancelNew(); c.eq('records called second cash', (await api.find('POS Payment Methods', N.secondCash, ['Method Name'])).filter(x => x['Method Name'] === N.secondCash).length, 0);
});
await T.step(6, async c => {
  if (!S.walkin) { const r = await Till.make('Contacts', {'Name': N.walkin, 'Country': 'Malaysia'}, 'Contacts'); c.saved('walk-in customer', r); S.walkin = r.rowId; }
  await c.rec('Contacts', T.need('walkin'), {'Name': N.walkin, 'Country': 'Malaysia'});
  await Till.fresh('POS Configs', 'All'); await ems.fill({'Point of Sale Name': N.shop}); const co = await Till.chosen('Company');
  const r = await ems.submit(), t = [...r.errors, ...r.messages].join(' · '); c.refused('a shop with only a name', r); for (const f of ['Operation Type', 'Closing Journal', 'Default Customer', ...(co ? [] : ['Company'])]) c.has('asked for', t, f);
});
// the form of steps 6 to 8; made anew when an earlier step lost it
const base = async () => { if (!(await formOpen())) { await Till.fresh('POS Configs', 'All'); await ems.fill({'Point of Sale Name': N.shop}); } ems.cur = L.wsMeta('POS Configs'); for (const [f, v] of Object.entries({'Company': CO, 'Operation Type': 'Shah Alam: Deliveries', 'Closing Journal': 'Point of Sale Closing', 'Default Customer': N.walkin})) if (!(await Till.chosen(f))) await ems.fill({[f]: v}); };
await T.step(7, async c => {
  await base(); for (const [f, v] of Object.entries({'Company': CO, 'Operation Type': /Shah Alam: Deliveries/, 'Closing Journal': 'Point of Sale Closing', 'Default Customer': N.walkin})) c.eq(f, await Till.chosen(f), v);
  await ems.fill({'Total Rounding': 'on', 'Global Discounts': 'on', 'Tips': 'on', 'Restrict Categories': 'on', 'Set Maximum Difference': 'on'});
  const r = await ems.submit(), t = [...r.errors, ...r.messages].join(' · '); c.refused('five ticks without what belongs to them', r); for (const f of ['Rounding Method', 'Discount Product', 'Tip Product', 'Available PoS Product Categories', 'Authorized Difference']) c.has('asked for', t, f);
});
await T.step(8, async c => {
  if (!S.shop) {
    await base(); await ems.fill({'Global Discounts': 'off', 'Tips': 'off', 'Restrict Categories': 'off', 'Total Rounding': 'on', 'Rounding Method': 'Nearest 0.05', 'Set Maximum Difference': 'on', 'Authorized Difference': 5, 'Sales Journal': 'Sales', 'Price Control': 'on', 'Receipt Header': T.name('Welcome to our shop'), 'Receipt Footer': T.name('Thank you and come again')});
    c.eq('Apply only on cash methods, untouched', await ems.value('Apply only on cash methods'), 'on'); c.eq('Payment Methods left empty', await Till.chosen('Payment Methods'), '');
    const r = await ems.submit(); c.saved('shop', r); S.shop = r.rowId;
  }
  await c.rec('POS Configs', T.need('shop'), {'Point of Sale Name': N.shop, 'Active': 'on', 'Company': CO, 'Total Rounding': 'on', 'Rounding Method': 'Nearest 0.05', 'Apply only on cash methods': 'on', 'Global Discounts': 'off', 'Tips': 'off', 'Restrict Categories': 'off', 'Authorized Difference': 5, 'Sales Journal': 'Sales', 'Price Control': 'on', 'Closing Journal': 'Point of Sale Closing', 'Default Customer': N.walkin, 'Current Session': ''});
  await ems.open('POS Configs', S.shop); await c.form({'Warehouse': 'Shah Alam Warehouse', 'Last Closing Cash Balance': none}); for (const f of ['Current Session', 'Payment Methods']) c.eq(f, await Till.chosen(f), '');
}, {limit: 240});

// ═══ part 3
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const N = S.names;
await T.step(9, async c => {
  await ems.open('POS Configs', T.need('shop')); const p = await ems.press('Open Session'); c.saw(`the press said: ${[p.window || '', ...(p.messages || []), ...(p.errors || [])].join(' · ').slice(0, 160)}`);
  await c.until('POS Configs', S.shop, {'Last Validation Error': /payment method/i}, 90); await sleep(12000);
  await c.rec('POS Configs', S.shop, {'Current Session': ''}); c.eq('sessions of the shop', (await api.related('POS Configs', S.shop, 'Sessions', ['Session ID'])).length, 0);
  await ems.reload(); await c.form({'Last Validation Error': /payment method/i}); c.eq('Current Session on the screen', await Till.chosen('Current Session'), '');
}, {limit: 240});
await T.step(10, async c => {
  // the cash methods other shops use now
  const all = (await api.find('POS Payment Methods', '', ['Method Name', 'Payment Type', 'Active', 'POS Configs'], {pageSize: 100})).filter(m => m['Payment Type'] === 'Cash' && m['POS Configs'] && m['POS Configs'] !== '0' && !m['POS Configs'].includes(N.shop));
  await ems.open('POS Configs', T.need('shop')); const uat = await Till.offers('Payment Methods', 'UAT Cash'), every = await Till.offers('Payment Methods', '');
  const wrong = all.map(m => m['Method Name']).filter(n => uat.includes(n) || every.includes(n)); c.saw(`cash methods of other shops: ${all.map(m => m['Method Name']).join(' | ').slice(0, 160)}; "UAT Cash" finds: ${uat.join(' | ') || 'nothing'}`);
  c.ok('no cash method of another shop is offered', !wrong.length && !uat.includes('UAT Cash'), wrong.join(' | ') || 'none of them');
  if ((await api.related('POS Configs', S.shop, 'Payment Methods', ['Method Name'])).length !== 3) { await Till.choose('Payment Methods', [N.cash, N.card, N.onAccount]); c.saved('shop with three methods', await ems.save()); }
  await c.lines('POS Configs', S.shop, 'Payment Methods', [{'Method Name': N.cash}, {'Method Name': N.card}, {'Method Name': N.onAccount}], {secs: 20});
}, {limit: 240});
await T.step(11, async c => {
  const [y, m] = T.day().split('-').map(Number), last = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10), before = (await api.get('POS Configs', T.need('shop'), ['Consolidate From', 'Consolidate To']));
  await ems.open('POS Configs', S.shop); const p = await ems.press('Consolidate Orders', {confirm: false}); await sleep(1500);
  await c.form({'Consolidate From': `${last.slice(0, 8)}01`, 'Consolidate To': last}); c.saw('window: ' + String(p.window).slice(0, 200));
  const w = ems.page.locator('.hap-modal:visible, .hap-drawer-content:visible').last(); await w.locator('button').filter({hasText: /^\s*Cancel\s*$/}).last().click(); await sleep(1500); c.eq('windows left open', await ems.page.locator('.fillRecordControls:visible').count(), 0);
  const after = await api.get('POS Configs', S.shop, ['Consolidate From', 'Consolidate To']); c.eq('dates kept on the shop are untouched', JSON.stringify([after['Consolidate From'], after['Consolidate To']]), JSON.stringify([before['Consolidate From'], before['Consolidate To']]));
  c.eq('consolidated invoices of the shop', (await api.related('POS Configs', S.shop, 'Consolidated Invoices')).length, 0);
});
await T.step(12, async c => {
  if (!S.till) {
    await Till.fresh('POS Terminals', 'All'); await ems.fill({'Terminal Name': N.till}); c.refused('a till without a shop', await ems.submit(), /POS Configuration/); await ems.cancelNew();
    await Till.fresh('POS Terminals', 'All'); await ems.fill({'POS Configuration': N.shop}); c.refused('a till without a name', await ems.submit(), /Terminal Name/);
    await ems.fill({'Terminal Name': N.till}); const r = await ems.submit(); c.saved('till', r); S.till = r.rowId;
  }
  await c.rec('POS Terminals', T.need('till'), {'Terminal Name': N.till, 'POS Configuration': N.shop});
  c.eq('tills of this name', (await api.find('POS Terminals', N.till, ['Terminal Name'])).filter(x => x['Terminal Name'] === N.till).length, 1);
}, {limit: 240});
await T.step(13, async c => {
  const t = await Till.open(T.need('till')), h = await Till.head(); c.eq('shop on the till', h.shop, N.shop); c.eq('top bar', h.says, 'No open session: open one');
  c.not('the screen', t, 'error'); c.not('the screen', t, 'You may not read'); c.not('the screen', t, 'Try again'); c.saw(t.slice(0, 200));
});
