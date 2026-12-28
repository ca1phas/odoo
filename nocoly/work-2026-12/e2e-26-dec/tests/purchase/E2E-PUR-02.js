// ═══ part 1
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const plus = (d, n) => new Date(Date.parse(String(d).slice(0, 10) + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
await T.step(1, async c => {
  const B = T.from('E2E-PUR-01'), N = B.names;
  if (!S.order) {
    const v = await api.get('Contacts', B.alpha, ['Purchase Order Count', 'Vendor Bill Count']); S.orders0 = Number(v['Purchase Order Count'] || 0); S.bills0 = Number(v['Vendor Bill Count'] || 0);
    c.saw(`before: ${S.orders0} orders and ${S.bills0} bills of Alpha`);
    await fresh('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.alpha, 'Vendor Reference': T.name('Q-02')});
    await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 10});
    const r = await ems.submit(); c.saved('request', r); S.order = r.rowId;
  }
  const id = T.need('order');
  await c.until('Purchase Orders', id, {'Status': 'RFQ', 'Untaxed Amount': 1000, 'Taxes': 100, 'Total': 1100}, 90);
  await c.lines('Purchase Orders', id, 'Order Lines', [{'Product': N.chair, 'Quantity': 10, 'Unit': 'Units', 'Unit Price': 100, 'Taxes': '10% G'}], {secs: 60});
  const g = await api.get('Purchase Orders', id, ['Order Deadline', 'Order Reference']); S.number = g['Order Reference']; await c.until('Purchase Orders', id, {'Expected Arrival': plus(g['Order Deadline'], 7)}, 90);
  await ems.open('Purchase Orders', id);
  c.eq('Receipt Status shown on a request', await ems.visible('Receipt Status'), false);
  const heads = await ems.page.locator('.columnHead').allInnerTexts(); c.not('no Received Qty column', heads.join(' | '), 'Received Qty'); c.not('no Billed Qty column', heads.join(' | '), 'Billed Qty');
  const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('Create Bill is not offered', !b.includes('Create Bill'), b.join(', '));
}, {limit: 240});
await T.step(2, async c => {
  const id = T.need('order'); await ems.open('Purchase Orders', id);
  const wait = ems.page.waitForEvent('download', {timeout: 45000}).catch(() => null);
  const p = await ems.press('Print RFQ'); c.ok('no error', !(p.errors || []).length, (p.errors || []).join(' '));
  await c.until('Purchase Orders', id, {'Status': 'RFQ Sent', 'Emailed to Vendor': ''}, 90);
  const d = await wait; if (d) { S.file = d.suggestedFilename(); await d.saveAs(ems.dir + '/PUR-02-rfq.pdf'); c.eq('file', S.file, new RegExp(`Request for Quotation - ${S.number}.*pdf`)); } else c.saw('no file came to the test browser: see the run history');
  await ems.reload(); await c.form({'Status': 'RFQ Sent'}); c.eq('Emailed to Vendor shown', await ems.visible('Emailed to Vendor'), false);
  const b = (await ems.buttons()).filter(x => x.enabled).map(x => x.name); c.ok('Confirm Order is still offered', b.includes('Confirm Order'), b.join(', '));
}, {limit: 200});

// ═══ part 2
const run = (cmd, args) => process.getBuiltinModule('child_process').execFileSync(cmd, args, {maxBuffer: 2e7}).toString();
const flat = s => s.replace(/\s+/g, ' ').trim();
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
// Print › <label> on the open record: the file behind the print page, as text
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900);
  const news = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click();
  const n = await news; try {
    await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(2500);
    const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const d = await w; const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await d.saveAs(f);
    return {name: d.suggestedFilename(), text: flat(run('unzip', ['-p', f, 'word/document.xml']).replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&'))};
  } finally { await n.close().catch(() => {}); }
};
await T.step(3, async c => {
  const N = T.from('E2E-PUR-01').names, id = T.need('order');
  // the PDF that the button Print RFQ made and downloads
  const g = await api.get('Purchase Orders', id, ['Printed Request (Service)']); const a = JSON.parse(g['Printed Request (Service)'] || '[]')[0] || {}; c.has('name of the PDF', `${a.originalFilename}${a.ext}`, `Request for Quotation - ${S.number}`);
  await ems.open('Purchase Orders', id); const f = `${ems.dir}/${T.id}-rfq.pdf`, w = ems.page.waitForEvent('download', {timeout: 45000});
  await ems.page.evaluate(h => { const x = document.createElement('a'); x.href = h; x.download = 'rfq.pdf'; x.target = '_blank'; document.body.appendChild(x); x.click(); x.remove(); }, a.downloadUrl || a.viewUrl); await (await w).saveAs(f);
  const p = {name: 'PDF', text: flat(run('pdftotext', ['-layout', f, '-']))}, q = await printed('Request for Quotation');
  for (const x of [p, q]) {
    c.has(`${x.name}: title`, x.text, `Request for Quotation ${S.number}`); c.has('vendor', x.text, N.alpha); c.has('our address', x.text, 'Jalan Austin Heights');
    c.ok('the vendor\'s code and name, then the description', /\[ALP-CH01\] Ergo chair/.test(x.text) && /With five-year warranty/.test(x.text), x.text.slice(-260)); c.ok('10 Units', /10\.00 Units/.test(x.text), x.text.slice(-120));
    c.not('our own product name', x.text, 'office chair'); c.ok('no prices', !/100\.00|Unit Price|Total|RM/.test(x.text), 'no price in the text');
  }
}, {limit: 200});
await T.step(4, async c => {
  const N = T.from('E2E-PUR-01').names, id = T.need('order'); await ems.open('Purchase Orders', id);
  const p = await ems.press('Confirm Order'); c.ok('no error', !(p.errors || []).length, (p.errors || []).join(' '));
  await c.until('Purchase Orders', id, {'Status': 'Purchase Order', 'Confirmation Date': T.day(0), 'Receipt Status': 'Not Received', 'Billing Status': 'Nothing to Bill'}, 90);
  let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !r.length; await sleep(1500)) r = await api.related('Purchase Orders', id, 'Receipts', ['Reference']); c.eq('receipts', r.length, 1); S.receipt = r[0]._rowid;
  const o = await api.get('Purchase Orders', id, ['Expected Arrival']);
  await c.until('Transfers', S.receipt, {'Reference': /^WH\/IN\/\d+/, 'Status': 'Ready', 'Source Location': /Vendors/, 'Destination Location': /WH\/Stock/, 'Source Document': S.number, 'Scheduled Date': x => String(x).slice(0, 16) === String(o['Expected Arrival']).slice(0, 16)}, 90);
  await c.lines('Transfers', S.receipt, 'Operations', [{'Product': N.chair, 'Demand': 10}], {secs: 30});
  await ems.reload(); const b = await names(); c.ok('Create Bill is not offered', !b.includes('Create Bill'), b.join(', ')); await c.form({'Status': 'Purchase Order', 'Receipt Status': 'Not Received', 'Billing Status': 'Nothing to Bill'});
}, {limit: 300});
await T.step(5, async c => {
  await ems.open('Purchase Orders', T.need('order')); const p = await printed('Purchase Order'), [y, m, d] = T.day(0).split('-');
  c.has('title', p.text, `Purchase Order ${S.number}`); c.has('Order Date', p.text, `${d}/${m}/${y}`); c.ok('10 chairs at 100.00', /10\.00 Units.{0,40}100\.00/.test(p.text), p.text.slice(-420)); c.ok('tax 100.00', /Tax.{0,30}100\.00|10% ?G.{0,30}100\.00/i.test(p.text), p.text.slice(-300)); c.has('total', p.text, 'RM 1,100.00'); c.ok('Payment Terms: 30 Days', /Payment Terms:? ?30 Days/i.test(p.text), p.text.slice(-200));
}, {limit: 200});
await T.step(6, async c => {
  const B = T.from('E2E-PUR-01'), id = T.need('order'); const h = Number((await api.get('Products', B.chair, ['On Hand']))['On Hand'] || 0); c.saw(`On Hand before: ${h}`);
  await ems.open('Transfers', T.need('receipt')); const p = await ems.press('Validate'); c.ok('no error', !(p.errors || []).length, [...(p.errors || []), ...(p.messages || [])].join(' '));
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 120); await c.until('Products', B.chair, {'On Hand': h + 10}, 90);
  await c.until('Purchase Orders', id, {'Receipt Status': 'Fully Received', 'Arrival': T.day(0), 'Billing Status': 'Waiting Bills'}, 120);
  const l = await api.related('Purchase Orders', id, 'Order Lines', ['Product']); await c.until('Purchase Order Lines', l[0]._rowid, {'Received Qty': 10, 'To Bill': 10, 'Billed Qty': 0}, 60);
}, {limit: 400});
await T.step(7, async c => {
  const id = T.need('order'); await c.until('Purchase Orders', id, {'Acknowledged': 'on'}, 60); await ems.open('Purchase Orders', id); await c.form({'Acknowledged': 'on'});
  const b = await names(); c.ok('Acknowledge and Send Reminder are not offered', !b.includes('Acknowledge') && !b.includes('Send Reminder'), b.join(', '));
  // search a list by the magnifier of the list itself, and give back how many rows carry the number
  const seen = async view => {
    await ems.list('Purchase Orders', view); const box = ems.page.locator('.sheetHeader .searchInputComp').first(), ic = box.locator('.icon-search').first(); await ic.waitFor({timeout: 40000}); await ic.click(); await sleep(400);
    await box.locator('input').first().fill(S.number); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000);
    let r = []; for (const t0 = Date.now(); Date.now() - t0 < 15000; await sleep(1000)) { r = await ems.listRows(); if (Array.isArray(r) && r.length < 5) break; } c.saw(`${view}: ${Array.isArray(r) ? r.length + ' rows' : 'no table'}`);
    return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(S.number)).length;
  };
  c.eq('found in the view Purchase Orders', await seen('Purchase Orders'), 1); c.eq('found in the view Not Acknowledged', await seen('Not Acknowledged'), 0);
}, {limit: 200});

// ═══ part 3
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const errs = p => [...(p.errors || []), ...(p.messages || [])].join(' ');
// the button of the window that is open now
const go = async () => { const w = ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last(); await w.locator('button, .Button').filter({hasNotText: /^\s*(Cancel|Close|Save as Draft|Save & New|Discard|No)\s*$/}).filter({hasText: /\S/}).last().click(); await w.waitFor({state: 'hidden', timeout: 15000}).catch(() => {}); await ems.idle(700, 6000); };
// search a list by its own magnifier: how many rows carry the number
const inList = async (ws, view, word) => {
  await ems.list(ws, view); const box = ems.page.locator('.sheetHeader .searchInputComp').first(), ic = box.locator('.icon-search').first(); await ic.waitFor({timeout: 40000}); await ic.click(); await sleep(400);
  await box.locator('input').first().fill(word); await ems.page.keyboard.press('Enter'); await sleep(1500); await ems.idle(900, 9000);
  let r = []; for (const t0 = Date.now(); Date.now() - t0 < 15000; await sleep(1000)) { r = await ems.listRows(); if (Array.isArray(r) && r.length < 5) break; }
  return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length;
};
await T.step(8, async c => {
  const N = T.from('E2E-PUR-01').names, id = T.need('order'); await ems.open('Purchase Orders', id);
  if (!S.bill) { const p = await ems.press('Create Bill'); c.ok('no error', !(p.errors || []).length, errs(p)); }
  let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !r.length; await sleep(1500)) r = await api.related('Purchase Orders', id, 'Bills', ['Type']); c.eq('bills', r.length, 1); S.bill = r[0]._rowid;
  await c.until('Invoices', S.bill, {'Type': 'Vendor Bill', 'Status': 'Draft', 'Customer / Vendor': N.alpha, 'Untaxed Amount': 1000, 'Tax': 100, 'Total': 1100, 'Payment Terms': '30 Days', 'Source Document': S.number, 'Invoice Date': '', 'Number': /^(Draft)?$/}, 90);
  await c.lines('Invoices', S.bill, 'Lines', [{'Product': N.chair, 'Quantity': 10, 'Unit Price': 100, 'Taxes': '10% G'}], {secs: 30});
  await c.until('Purchase Orders', id, {'Billing Status': 'Fully Billed', 'Bill Count': 1}, 90);
  const l = await api.related('Purchase Orders', id, 'Order Lines', ['Product']); await c.until('Purchase Order Lines', l[0]._rowid, {'Billed Qty': 10, 'To Bill': 0}, 60);
  await ems.reload(); const b = await names(); c.ok('Create Bill is gone', !b.includes('Create Bill'), b.join(', '));
  c.eq('Payment Terms closed', (await ems.state('Payment Terms')).readonly, true); c.eq('Fiscal Position closed', (await ems.state('Fiscal Position')).readonly, true);
  await ems.open('Invoices', S.bill, 'Bills'); await c.form({'Purchase Warning': /Ask for a delivery slot$/});
}, {limit: 330});
await T.step(9, async c => {
  await ems.open('Invoices', T.need('bill'), 'Bills'); const t = Date.now(), p = await ems.press('Confirm'); c.saw('window or message: ' + [p.window || '', errs(p)].join(' ').slice(0, 200));
  await sleep(20000); await c.rec('Invoices', S.bill, {'Status': 'Draft', 'Number': /^(Draft)?$/, 'Invoice Date': '', 'Payment Status': x => x !== 'Paid'}); c.eq('no journal items', (await api.related('Invoices', S.bill, 'Items', ['Debit'])).length, 0); c.saw('the message of the workflow cannot be seen in this browser; the step "Check the document and its date" gives it'); S.refusedAt = new Date(t + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
}, {limit: 150});
await T.step(10, async c => {
  const id = T.need('bill'); let r = await ems.edit('Invoices', id, {'Invoice Date': T.day(0), 'Customer Reference': T.name('INV-02')}, 'Bills'); c.saved('date and reference', r); await ems.reload();
  const p = await ems.press('Confirm'); c.ok('no error', !(p.errors || []).length, errs(p));
  const g = await c.until('Invoices', id, {'Status': 'Posted', 'Number': /\S/, 'Invoice Date': T.day(0), 'Due Date': T.day(30), 'Total': 1100, 'Amount Due': 1100, 'Payment Status': 'Not Paid'}, 120); S.billNo = g.Number;
  const j = (await api.get('Invoices', id, ['Journal'])).Journal; c.saw(`journal ${j}, number ${S.billNo}`);
  let it = []; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { it = await api.related('Invoices', id, 'Items', ['Account', 'Debit', 'Credit']); if (it.length >= 3) break; }
  const sum = k => it.reduce((a, x) => a + Number(x[k] || 0), 0), txt = it.map(x => `${x.Account} ${x.Debit}/${x.Credit}`).join(' ; '); c.saw(txt);
  c.eq('sum of debit', sum('Debit'), 1100); c.eq('sum of credit', sum('Credit'), 1100);
  c.ok('credit 1,100.00 on 440100', it.some(x => /440100/.test(x.Account) && Number(x.Credit) === 1100), txt); c.ok('debit 1,000.00 and the tax 100.00', it.some(x => Number(x.Debit) === 1000) && it.some(x => Number(x.Debit) === 100), txt);
  if (/^Purchases\b/i.test(j)) c.ok('cost account 610200', it.filter(x => Number(x.Debit) > 0).every(x => /610200/.test(x.Account)), txt);
  await ems.reload(); await ems.tab('Journal Items'); let rows = []; for (const t0 = Date.now(); Date.now() - t0 < 20000 && rows.length < 3; await sleep(1000)) rows = await ems.rows('Items'); c.eq('journal items on the screen', rows.length, it.length);
}, {limit: 330});
await T.step(11, async c => {
  const id = T.need('bill'); await ems.open('Invoices', id, 'Bills'); const p = await ems.press('Pay', {fill: {'Payment Method': 'Manual Payment (Bank)', 'Payment Amount': 500, 'Payment Date': T.day(0)}}); c.ok('no error', !(p.errors || []).length, errs(p));
  await c.until('Invoices', id, {'Payment Status': 'Partially Paid', 'Amount Due': 600, 'Amount Paid': 500}, 120);
  const pay = await api.related('Invoices', id, 'Payments', ['Number']); c.eq('payments', pay.length, 1); S.pay1 = pay[0]._rowid;
  await c.until('Payments', S.pay1, {'Payment Type': 'Send', 'Amount': 500, 'Date': T.day(0), 'Partner Type': 'Vendor', 'Customer/Vendor': T.from('E2E-PUR-01').names.alpha}, 60);
  let e = []; for (const t0 = Date.now(); Date.now() - t0 < 60000 && !e.length; await sleep(1500)) e = await api.related('Payments', S.pay1, 'Journal Entry', ['Number']); c.eq('entry of the payment', e.length, 1);
  await c.lines('Invoices', e[0]._rowid, 'Items', [{'Account': /440100/, 'Debit': 500, 'Credit': x => Number(x || 0) === 0}, {'Account': /210100/, 'Debit': x => Number(x || 0) === 0, 'Credit': 500}], {secs: 60});
  c.eq('found in the view To Pay', await inList('Invoices', 'To Pay', S.billNo), 1);
}, {limit: 330});
await T.step(12, async c => {
  const id = T.need('bill'); await ems.open('Invoices', id, 'Bills'); await ems.press('Pay', {confirm: false}); c.eq('Payment Amount offered', await ems.value('Payment Amount'), 600);
  if (!(await ems.value('Payment Method'))) await ems.fill({'Payment Method': 'Manual Payment (Bank)'}); c.saw('method: ' + await ems.value('Payment Method')); await go();
  await c.until('Invoices', id, {'Payment Status': 'Paid', 'Amount Due': 0}, 120); await ems.reload(); await c.form({'Payment Status': 'Paid', 'Amount Due': 0});
  c.eq('found in the view To Pay', await inList('Invoices', 'To Pay', S.billNo), 0);
}, {limit: 300});
await T.step(13, async c => {
  const B = T.from('E2E-PUR-01'), id = T.need('order'); await c.rec('Purchase Orders', id, {'Status': 'Purchase Order', 'Receipt Status': 'Fully Received', 'Billing Status': 'Fully Billed'}); await ems.open('Purchase Orders', id);
  const b = await names(); c.ok('neither Confirm Order nor Create Bill', !b.includes('Confirm Order') && !b.includes('Create Bill'), b.join(', '));
  // other flows may buy from Alpha at the same time: the counters must say what the lists hold, at least one more than before
  const orders = (await api.find('Purchase Orders', '', ['Status'], {where: {'Vendor': B.alpha}, pageSize: 200})).length, bills = (await api.find('Invoices', '', ['Type'], {where: {'Customer / Vendor': B.alpha}, pageSize: 200})).filter(x => /Vendor/.test(x.Type)).length;
  const v = await c.until('Contacts', B.alpha, {'Purchase Order Count': orders, 'Vendor Bill Count': bills}, 45); c.ok('one more order than before', Number(v['Purchase Order Count']) >= S.orders0 + 1, `${S.orders0} → ${v['Purchase Order Count']}`); c.ok('one more bill than before', Number(v['Vendor Bill Count']) >= S.bills0 + 1, `${S.bills0} → ${v['Vendor Bill Count']}`);
  await ems.open('Contacts', B.alpha); const onTab = async (tab, field, word) => { await ems.tab(tab); let x = ''; for (const t0 = Date.now(); Date.now() - t0 < 25000 && !x.includes(word); await sleep(1000)) x = await (await ems.item(field)).loc.innerText().catch(() => ''); return x.replace(/\s+/g, ' '); };
  c.has('the order on the tab Purchase Orders', await onTab('Purchase Orders', 'Requests for Quotation and Purchase Orders', S.number), S.number); c.has('the bill on the tab Vendor Bills', await onTab('Vendor Bills', 'Bills and Vendor Credit Notes', S.billNo), S.billNo);
}, {limit: 200});
