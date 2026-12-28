// ═══ part 1
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
// an empty form with its fields drawn (ems.startNew alone goes on when the window stands) · the same, filled and submitted
const fresh = async (ws, view) => { for (let i = 0; ; i++) try { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return; } catch (e) { if (i >= 2) throw e; await sleep(2500); } };
const create = async (ws, values, view) => { await fresh(ws, view); await ems.fill(values); return ems.submit(); };
// accounts: key, Type, Internal Group, Payment Reconciliation
const ACC = [['sales', 'Income', 'Income'], ['office costs', 'Expenses', 'Expense'], ['bad debts', 'Expenses', 'Expense'], ['bank', 'Bank and Cash', 'Asset'], ['cash box', 'Bank and Cash', 'Asset'], ['bank suspense', 'Current Assets', 'Asset', 'on'], ['cheques sent', 'Current Assets', 'Asset', 'on'], ['prepaid costs', 'Prepayments', 'Asset'], ['accruals', 'Current Liabilities', 'Liability', 'on']];
const zero = x => Number(String(x || 0).replace(/[^\d.-]/g, '') || 0) === 0;
await T.step(1, async c => {
  for (const [k, type, group, rec] of ACC) {
    const key = k.replace(/ /g, '_'), code = '9' + T.code('acc_' + key, 5, '0123456789'), name = T.name(k);
    if (!S['acc_' + key]) {
      const v = {'Code': code, 'Account Name': name, 'Type': type}; if (rec) v['Payment Reconciliation'] = 'on';
      const r = await create('Chart of Accounts', v, 'Chart of Accounts'); c.saved(k, r); S['acc_' + key] = r.rowId;
      S.names = {...(S.names || {}), [key]: `${code} ${name}`};                      // as a picker shows the account: code and name
    }
  }
  for (const [k, type, group, rec] of ACC) { const key = k.replace(/ /g, '_'); await c.until('Chart of Accounts', T.need('acc_' + key), {'Display Name': S.names[key], 'Type': type, 'Internal Group': group, 'Payment Reconciliation': rec || 'off', 'Active': 'on', 'Debit': zero, 'Credit': zero, 'Balance': zero}, 90); }
  await ems.open('Chart of Accounts', S.acc_bank); await c.form({'Display Name': S.names.bank, 'Internal Group': 'Asset', 'Debit': 0, 'Credit': 0, 'Balance': 0});
}, {limit: 600});
await T.step(2, async c => {
  const tryIt = async (label, v, rx) => { await fresh('Chart of Accounts', 'Chart of Accounts'); await ems.fill(v); const r = await ems.submit(); c.refused(label, r, rx); if (r.rowId) S['wrong_' + label.replace(/\W+/g, '_')] = r.rowId; else await ems.cancelNew(); };
  await tryIt('the code of sales once more', {'Code': S.names.sales.split(' ')[0], 'Account Name': T.name('twice'), 'Type': 'Income'}, /already|exist|duplicat|repeat|unique/i);
  await tryIt('the code 5119/00', {'Code': '5119/00', 'Account Name': T.name('slash'), 'Type': 'Income'}, /can only contain alphanumeric characters, dots and dashes/i);
  await tryIt('receivable, not reconcilable', {'Code': '9' + T.code('acc_wrong', 5, '0123456789'), 'Account Name': T.name('receivable'), 'Type': 'Receivable', 'Payment Reconciliation': 'off'}, /You cannot have a receivable\/payable account that is not reconcilable/i);
  await sleep(4000); for (const n of ['twice', 'slash', 'receivable']) c.eq(`"${n}" stored`, (await api.find('Chart of Accounts', '', ['Code'], {where: {'Account Name': T.name(n)}})).length, 0);
}, {limit: 200});
await T.step(3, async c => {
  const nr = '5' + T.code('bank_company', 11, '0123456789');
  await fresh('Bank Accounts', 'Bank Accounts'); await ems.fill({'Account Holder': 'NOCOLY SDN. BHD.', 'Account Number': nr, 'Bank': 'Maybank'}); c.eq('Trust Bank Account on the form', await ems.value('Trust Bank Account'), 'off');
  const r = await ems.submit(); c.saved('bank account', r); S.bankCompany = r.rowId; S.names = {...S.names, companyAccount: nr};
  await c.until('Bank Accounts', S.bankCompany, {'Account Number': nr, 'Holder Name': 'NOCOLY SDN. BHD.', 'Active': 'on', 'Trust Bank Account': 'off'}, 90);
  await ems.open('Bank Accounts', S.bankCompany); await c.form({'Holder Name': 'NOCOLY SDN. BHD.', 'Active': 'on', 'Trust Bank Account': 'off'});
}, {limit: 150});

// ═══ part 2
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
// an empty form with its fields drawn (ems.startNew alone goes on when the window stands) · the same, filled and submitted
const fresh = async (ws, view) => { for (let i = 0; ; i++) try { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return; } catch (e) { if (i >= 2) throw e; await sleep(2500); } };
const create = async (ws, values, view) => { await fresh(ws, view); await ems.fill(values); return ems.submit(); };
await T.step(4, async c => {
  const J = [
    ['sales_journal', 'sales journal', 'Sales', {'Default Account': S.names.sales, 'Dedicated Credit Note Sequence': 'on', 'Dedicated Debit Note Sequence': 'on'}],
    ['purchase_journal', 'purchase journal', 'Purchase', {'Default Account': S.names.office_costs, 'Dedicated Credit Note Sequence': 'on', 'Dedicated Debit Note Sequence': 'on'}],
    ['bank_journal', 'bank journal', 'Bank', {'Default Account': S.names.bank, 'Suspense Account': S.names.bank_suspense}],
    ['cash_journal', 'cash journal', 'Cash', {'Default Account': S.names.cash_box, 'Suspense Account': S.names.bank_suspense, 'Dedicated Payment Sequence': 'off'}],
    ['entries_journal', 'entries journal', 'Miscellaneous', {}]];
  T.need('acc_accruals'); T.need('bankCompany');
  for (const [key, name, type, more] of J) {
    if (S[key]) continue;
    await fresh('Journals', 'Journals'); await ems.fill({'Journal Name': T.name(name), 'Type': type, 'Sequence Prefix': T.code('pfx_' + key)});
    if (/bank|cash/.test(key)) c.eq(`${name}: Dedicated Payment Sequence from the start`, await ems.value('Dedicated Payment Sequence'), 'on');
    await ems.fill(more);
    if (key === 'bank_journal') {                                                     // the company's own account must be offered; the form leaves Company empty
      const w = ems.pickWait; ems.pickWait = 6000; const e = await ems.fill({'Bank Account': S.names.companyAccount}).then(() => '', x => String(x.message || x)); ems.pickWait = w;
      c.ok('Bank Account is offered on the new form', !e, e || 'offered'); if (e) { await ems.fill({'Company': 'NOCOLY SDN. BHD.'}); await ems.fill({'Bank Account': S.names.companyAccount}); c.saw('it is offered after the Company is chosen by hand'); }
    }
    const r = await ems.submit(); c.saved(name, r); S[key] = r.rowId; S.names = {...S.names, [key]: T.name(name)};
  }
  for (const [key, name, type] of J) await c.until('Journals', T.need(key), {'Journal Name': S.names[key], 'Type': type, 'Sequence Prefix': T.code('pfx_' + key), 'Company': 'NOCOLY SDN. BHD.', 'Active': 'on'}, 90);
  await c.rec('Journals', S.bank_journal, {'Default Account': S.names.bank, 'Suspense Account': S.names.bank_suspense, 'Bank Account': /\d/, 'Dedicated Payment Sequence': 'on'}); await c.rec('Journals', S.cash_journal, {'Dedicated Payment Sequence': 'off'});
  for (const key of ['bank_journal', 'cash_journal']) {
    await c.lines('Journals', S[key], 'Payment Methods', [{'Name': 'Manual Payment', 'Payment Type': 'Inbound'}, {'Name': 'Manual Payment', 'Payment Type': 'Outbound'}], {secs: 90});
    await ems.open('Journals', S[key]); await ems.tab('Incoming / Outgoing Payments'); const rows = await ems.rows('Payment Methods'); c.eq(`${key}: payment methods on the screen`, rows.length, 2);
  }
}, {limit: 420});
await T.step(5, async c => {
  const tryIt = async (label, v, rx) => { await fresh('Journals', 'Journals'); await ems.fill(v); const r = await ems.submit(); c.refused(label, r, rx); if (r.rowId) S['wrong_' + label.replace(/\W+/g, '_')] = r.rowId; else await ems.cancelNew(); };
  await tryIt('sales without a Default Account', {'Journal Name': T.name('wrong one'), 'Type': 'Sales', 'Sequence Prefix': T.code('pfx_w1')}, /Default Account/i);
  await tryIt('bank without a Suspense Account', {'Journal Name': T.name('wrong two'), 'Type': 'Bank', 'Sequence Prefix': T.code('pfx_w2'), 'Default Account': S.names.bank}, /Suspense Account/i);
  await tryIt('the prefix of the sales journal', {'Journal Name': T.name('wrong three'), 'Type': 'Miscellaneous', 'Sequence Prefix': T.code('pfx_sales_journal')}, /Sequence Prefix.*(duplicat|already|exist|not allowed)/i);
  await sleep(4000); for (const n of ['wrong one', 'wrong two', 'wrong three']) c.eq(`"${n}" stored`, (await api.find('Journals', '', ['Type'], {where: {'Journal Name': T.name(n)}})).length, 0);
}, {limit: 200});

// ═══ part 3
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
const ROOT = ems.resFile.replace(/\/(results|rounds)\/.*$/, '');
const said = async (wf, since, title, secs = 60) => { for (const t0 = Date.now(); ;) { const o = process.getBuiltinModule('child_process').execFileSync(ROOT + '/said.py', ['--wf', wf, '--since', since, '--title', title, '--steps'], {maxBuffer: 2e7}).toString().trim(); if (!/^no run/.test(o) && !/\| running \|/.test(o) || Date.now() - t0 > secs * 1000) return o; await sleep(3000); } };
const clock = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
// the picker shows "Manual Payment" twice, without a direction: take one, read the Payment Type beside it, take the other when it is the wrong one
const method = async (text, way) => {
  const o = {ws: 'Payment Method Lines'}; let k = 0, n = 1;
  for (; k < n; k++) {
    const {loc} = await ems.item('Payment Method', o), sel = loc.locator('.hap-select').first(); await sel.click(); await sleep(300); await sel.locator('input').first().fill(text); await ems.idle(700, 6000);
    const opts = ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option').filter({hasText: text}); await opts.first().waitFor({timeout: 10000}); n = await opts.count(); await opts.nth(k).click(); await ems.closePop(); await ems.idle(600, 5000); await sleep(600);
    if (await ems.value('Payment Type', o) === way) return {offers: n, took: k + 1};
  }
  throw new Error(`no ${text} for ${way} among ${n}`);
};
await T.step(6, async c => {
  await ems.open('Journals', T.need('bank_journal')); await ems.tab('Incoming / Outgoing Payments');
  if ((await api.related('Journals', S.bank_journal, 'Payment Methods', ['Name'])).length < 3) {
    const {loc} = await ems.item('Payment Methods'); await loc.locator('.addRowByLine').first().click(); await sleep(500); await ems.openRow('Payment Methods', 'last');
    const m = await method('Manual Payment', 'Outbound'); if (m.offers > 1) c.saw(`the picker offers ${m.offers} times "Manual Payment"; the direction is seen only after picking`);
    await ems.fill({'Name': 'Cheque', 'Outstanding Account': S.names.cheques_sent}, {ws: 'Payment Method Lines'}); await ems.closeRow();
    const r = await ems.save(); c.saved('journal', r);
  }
  await c.lines('Journals', S.bank_journal, 'Payment Methods', [{'Name': 'Manual Payment', 'Payment Type': 'Inbound'}, {'Name': 'Manual Payment', 'Payment Type': 'Outbound'}, {'Name': 'Cheque', 'Payment Type': 'Outbound', 'Outstanding Account': S.names.cheques_sent}], {secs: 90});
  await ems.reload(); await ems.tab('Incoming / Outgoing Payments'); c.eq('payment methods on the screen', (await ems.rows('Payment Methods')).length, 3);
}, {limit: 200});
await T.step(7, async c => {
  await ems.open('Journals', T.need('sales_journal')); const s = await ems.state('Type'); c.eq('Type of a saved journal is closed', s.readonly, true); await c.form({'Type': /^Sales/});
  const t = clock(); await ems.open('Chart of Accounts', T.need('acc_bank')); await ems.press('Archive');
  const txt = await said('6aaa942487707da9d612e86a', t, S.names.bank, 90); c.has('the message', txt, 'is still in use, so it was not archived'); c.has('names the account', txt, S.names.bank); c.has('counts the journal', txt, 'Journals: 1 '); c.ok('counts its payment methods', /Payment methods of a journal: [1-9]/.test(txt), txt.slice(-420));
  await sleep(3000); await c.rec('Chart of Accounts', S.acc_bank, {'Active': 'on'});
}, {limit: 200});

// ═══ part 4
ems.pickWait = 60000; ems.page.setDefaultTimeout(20000);      // the machine is shared by many browsers: a list or a button can come late, it is the same list all the same
// a time limit of the browser (page not drawn, click lost) and no wrong value before it: the step was not tried, so it is done once more on a new page, and the result says so
if (!T.patient) { T.patient = true; const step = T.step.bind(T); T.step = (no, fn, o = {}) => step(no, async c => { try { return await fn(c); } catch (e) { const m = String(e && e.message || e).split('\n')[0]; if (e.blocked || c.list.some(k => !k.pass) || !/Timeout \d+ms exceeded|did not open|did not draw|drew no fields|opened no window|crashed|has been closed/.test(m)) throw e; c.list.length = 0; c.saw(`time limit of the browser (${m.slice(0, 90)}): done once more`); log(`${no}: ${m.slice(0, 90)}, done once more`); await ems.newPage(); ems.hops = 0; ems.page.setDefaultTimeout(20000); return fn(c); } }, {...o, limit: 2 * (o.limit || 150)}); }
// an empty form with its fields drawn (ems.startNew alone goes on when the window stands) · the same, filled and submitted
const fresh = async (ws, view) => { for (let i = 0; ; i++) try { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 6000); return; } catch (e) { if (i >= 2) throw e; await sleep(2500); } };
const create = async (ws, values, view) => { await fresh(ws, view); await ems.fill(values); return ems.submit(); };
await T.step(8, async c => {
  const pay = `Manual Payment (${T.need('names').bank_journal})`; T.need('bank_journal');
  if (!S.kedai) { const r = await create('Contacts', {'Name': T.name('Kedai Aman'), 'Country': 'Malaysia', 'Customer Payment Terms': '30 Days', 'Customer Payment Method': pay}, 'Contacts'); c.saved('customer', r); S.kedai = r.rowId; S.names = {...S.names, kedai: T.name('Kedai Aman')}; }
  if (!S.kertas) { const r = await create('Contacts', {'Name': T.name('Kertas Supplies'), 'Country': 'Malaysia', 'Vendor Payment Terms': '30 Days', 'Vendor Payment Method': pay}, 'Contacts'); c.saved('vendor', r); S.kertas = r.rowId; S.names = {...S.names, kertas: T.name('Kertas Supplies')}; }
  await c.until('Contacts', T.need('kedai'), {'Name': S.names.kedai, 'Country': 'Malaysia', 'Customer Payment Terms': '30 Days', 'Customer Payment Method': pay, 'Account Receivable': /^220100 /, 'Account Payable': /^440100 /, 'Email': '', 'Tax ID': ''}, 90);
  await c.until('Contacts', T.need('kertas'), {'Name': S.names.kertas, 'Vendor Payment Terms': '30 Days', 'Vendor Payment Method': pay, 'Account Receivable': /^220100 /, 'Account Payable': /^440100 /}, 90);
  // the method for a customer is one for money in, the one for a vendor is one for money out
  const l = await api.related('Journals', S.bank_journal, 'Payment Methods', ['Name', 'Payment Type']); const w = async (id, f) => { const g = await api.call('Worksheet/GetRowDetail', {worksheetId: '6aa8a3b34a22ad87b728c4fe', rowId: id, getType: 1, getTemplate: false}); const v = JSON.parse(JSON.parse(g.rowData)[f] || '[]')[0] || {}; return (l.find(x => x._rowid === v.sid) || {})['Payment Type']; };
  c.eq('direction of the customer\'s method', await w(S.kedai, '6ac47ebd896787ba36306ba5'), 'Inbound'); c.eq('direction of the vendor\'s method', await w(S.kertas, '6ac47ebd896787ba36306ba7'), 'Outbound');
  for (const id of [S.kedai, S.kertas]) { await ems.open('Contacts', id); await ems.tab('Invoicing'); await c.form({'Account Receivable': /^220100/, 'Account Payable': /^440100/}); }
}, {limit: 240});
await T.step(9, async c => {
  const nr = '6' + T.code('bank_kertas', 11, '0123456789'), v = {'Account Holder': T.need('names').kertas, 'Account Number': nr, 'Bank': 'Maybank'}; T.need('kertas');
  if (!S.bankKertas) { await fresh('Bank Accounts', 'Bank Accounts'); await ems.fill(v); c.eq('Trust Bank Account on the form', await ems.value('Trust Bank Account'), 'off'); const r = await ems.submit(); c.saved('first', r); S.bankKertas = r.rowId; S.names = {...S.names, kertasAccount: nr}; }
  await c.until('Bank Accounts', T.need('bankKertas'), {'Account Number': nr, 'Account Holder': S.names.kertas, 'Active': 'on', 'Trust Bank Account': 'off'}, 90);
  const r = await create('Bank Accounts', v, 'Bank Accounts'); c.refused('the same number once more', r, /This holder already has an account with this number/i); if (r.rowId) S.wrongAccount = r.rowId; else await ems.cancelNew();
  await sleep(3000); c.eq('accounts with this number', (await api.find('Bank Accounts', '', ['Bank'], {where: {'Account Number': nr}})).length, 1);
}, {limit: 200});
await T.step(10, async c => {
  const N = T.need('names'), acc = {'Income Account': N.sales, 'Expense Account': N.office_costs};
  if (!S.advice) { const r = await create('Products', {'Name': T.name('advice hour'), 'Product Type': 'Service', 'Sales Price': 100, 'Sales Taxes': '8% S', ...acc}, 'Products'); c.saved('advice hour', r); S.advice = r.rowId; S.names = {...S.names, advice: T.name('advice hour')}; }
  // the unit Dozens is archived on purpose (worksheets/02-units-and-packagings.md, 16 archived units), so the clerk makes the packaging of twelve
  if (!S.dozen) { c.saw('the flow expected the packaging Dozens; it is archived by design (worksheets/02-units-and-packagings.md), so an own unit of 12 is made'); const r = await create('Units & Packagings', {'Unit Name': T.name('Dozen'), 'Contains': 12, 'Reference Unit': 'Units'}, 'Units & Packagings'); c.saved('unit of twelve', r); S.dozen = r.rowId; S.names = {...S.names, dozen: T.name('Dozen')}; }
  // a part that is bought too: the form starts with Purchase off
  if (!S.part) { const r = await create('Products', {'Name': T.name('machine part'), 'Purchase': 'on', 'Track Inventory': 'off', 'Sales Price': 418.35, 'Sales Taxes': '10% G', 'Purchase Taxes': '10% G', 'Packagings': S.names.dozen, ...acc}, 'Products'); c.saved('machine part', r); S.part = r.rowId; S.names = {...S.names, part: T.name('machine part')}; }
  await c.until('Products', T.need('advice'), {'Name': S.names.advice, 'Product Type': 'Service', 'Sales Price': 100, 'Sales Taxes': '8% S', 'Income Account': N.sales, 'Expense Account': N.office_costs, 'Unit': 'Units'}, 90);
  await c.until('Products', T.need('part'), {'Name': S.names.part, 'Product Type': 'Goods', 'Track Inventory': 'off', 'Sales Price': 418.35, 'Sales Taxes': '10% G', 'Purchase Taxes': '10% G', 'Packagings': S.names.dozen, 'Income Account': N.sales, 'Expense Account': N.office_costs, 'Unit': 'Units'}, 90);
  for (const k of ['advice', 'part']) { let v = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !v.length; await sleep(1500)) v = await api.related('Products', S[k], 'Variants', undefined); c.eq(`variants of ${k}`, v.length, 1); S[k + 'Variant'] = (v[0] || {})._rowid; }
}, {limit: 300});
