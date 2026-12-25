// finance test helpers: load with  const F = process.mainModule.require('/tmp/claude-0/s/904649822862/scratchpad/fin/fin.js')(ems, api, log, L, sleep)
const fs = require('fs'); const ST = '/tmp/claude-0/s/904649822862/scratchpad/fin/state.json';
module.exports = (ems, api, log, L, sleep) => {
  const F = {}; const T0 = Date.now(); F.t = () => ((Date.now() - T0) / 1000).toFixed(0) + 's';
  F.S = fs.existsSync(ST) ? JSON.parse(fs.readFileSync(ST, 'utf8')) : {};
  F.keep = (k, v) => { const s = fs.existsSync(ST) ? JSON.parse(fs.readFileSync(ST, 'utf8')) : {}; s[k] = v; fs.writeFileSync(ST, JSON.stringify(s, null, 1)); F.S = s; return v; };
  F.num = v => parseFloat(String(v === undefined || v === null ? '' : v).replace(/,/g, '')) || 0;
  // close a refused form: first the message "Please correct form errors", then the form
  F.cancel = async () => { const p = ems.page; for (let k = 0; k < 4; k++) { const e = p.locator('.hap-modal:visible button, .Button:visible').filter({ hasText: /^(Edit Now|立即编辑|立即修改)$/ }).last(); if (await e.count()) { await e.click().catch(() => {}); await sleep(500); continue; } if (!(await p.locator('.workSheetNewRecord:visible').count())) break; await ems.cancelNew(); } };
  // in the open picker window choose the row whose first cell reads exactly w, then Confirm
  F.pick = async (w) => {
    const p = ems.page; const dlg = p.locator('.selectRecordsDialog:visible').last(); await dlg.waitFor({ state: 'visible', timeout: 8000 });
    await dlg.locator('.recordListKeyword input, input[type=text]').first().fill(String(w)); await p.keyboard.press('Enter'); await ems.idle(900, 7000); await sleep(500);
    const cells = dlg.locator('[class*="control-val-"]'); const n = await cells.count(); let k = -1; for (let i = 0; i < n && k < 0; i++) if ((await cells.nth(i).innerText()).replace(/\s+/g, ' ').trim() === w) k = i;
    if (k < 0) { const seen = (await dlg.innerText()).replace(/\s+/g, ' ').slice(0, 300); await dlg.locator('.hap-modal-close').click().catch(() => {}); throw new Error('picker does not list "' + w + '": ' + seen); }
    await cells.nth(k).click(); await sleep(500); const ok = dlg.locator('button').filter({ hasText: /^\s*(OK|Confirm)/ }).last(); if (await ok.isVisible().catch(() => false)) await ok.click(); await sleep(900);
  };
  // a relation shown as a tab with a table ("New X" and an arrow): relate an existing record there
  F.relate = async (tab, newLabel, w) => {
    const p = ems.page; await ems.tab(tab); await sleep(800); const b = p.locator('button:visible', { hasText: newLabel }).last(); await b.locator('xpath=following-sibling::*[1]').click(); await sleep(700);
    await p.locator('.hap-dropdown-menu-item:visible', { hasText: 'Relate existing Record' }).last().click(); await sleep(1500); await F.pick(w);
  };
  // open a list and wait until it is really there; stays when it is open already
  F.list = async (ws, view, force) => {
    const m = L.wsMeta(ws); const v = view ? m.views.find(x => x.name === view) : m.views[0]; const p = ems.page;
    if (force || !p.url().includes(m.id) || !p.url().includes(v.viewId) || p.url().includes('/row/')) await ems.list(ws, v.name);
    ems.cur = m; const b = p.locator('.addRecord, .addRecordBtn, .addNewRecord, [class*=addRecord], .sheetViewTable').first();
    for (let k = 0; k < 40 && !(await b.count()); k++) await sleep(500);
    return b.count();
  };
  F.start = async (ws, view, force) => { await F.list(ws, view, force); await F.cancel(); const b = ems.page.locator('.addRecord, .addRecordBtn, .addNewRecord, [class*=addRecord]').first(); for (let k = 0; k < 40 && !(await b.count() && await b.isVisible()); k++) await sleep(400); await ems.startNew(); for (let k = 0; k < 30 && !(await ems.page.locator('.workSheetNewRecord .customFormItem:visible').count()); k++) await sleep(300); await sleep(300); };
  F.create = async (ws, values, view) => { await F.start(ws, view); await ems.fill(values); const x = await ems.submit(); if (!x.ok) { x.shot = await ems.shot('refused-' + Date.now()); await F.cancel(); } return { ok: x.ok, rowId: x.rowId, messages: x.messages, errors: x.errors, shot: x.shot }; };
  // the journal items of a document, posted ones first; short text
  F.items = async (id, all) => {
    const r = await api.related('Invoices', id, 'Items', ['Account', 'Label', 'Debit', 'Credit', 'Due Date', 'Status', 'Display Type', 'Matching #', 'Residual Amount', 'In Currency', 'Currency', 'Tax Grids', 'Date', 'Partner', 'Originator Tax']);
    for (const x of r) if (!all || x.Status !== 'Cancelled') if (/^(2201|4401|2104|2106|4599)/.test(x.Account)) { const g = await api.get('Journal Items', x._rowid, ['Matching #', 'Residual Amount', 'Residual in Currency']); x['Matching #'] = g['Matching #']; x['Residual Amount'] = g['Residual Amount']; x.resc = g['Residual in Currency']; }
    return r.filter(x => all || x.Status !== 'Cancelled');
  };
  F.showItems = async (id, all) => { const r = await F.items(id, all); let d = 0, c = 0; for (const x of r) { d += F.num(x.Debit); c += F.num(x.Credit); log([x.Account, x.Label, 'Dr ' + (x.Debit || 0), 'Cr ' + (x.Credit || 0), x['Due Date'], x.Status, x['Display Type'], '#' + (x['Matching #'] || ''), 'left ' + x['Residual Amount'], x.Currency ? x['In Currency'] + ' ' + x.Currency : '', x['Tax Grids']].join(' | ')); } log(`sum debit ${d.toFixed(2)} credit ${c.toFixed(2)}`); return r; };
  F.doc = async (id, more = []) => api.get('Invoices', id, ['Number', 'Status', 'Type', 'Customer / Vendor', 'Invoice Date', 'Accounting Date', 'Due Date', 'Payment Terms', 'Fiscal Position', 'Untaxed Amount', 'Tax', 'Rounding', 'Total', 'Amount Paid', 'Amount Due', 'Payment Status', ...more]);
  F.safe = async () => { const c = await api.get('Companies', '727f632f-ad89-4ea5-b666-13726536d6df', ['Send on Confirm', 'MyInvois mode']); if (c['Send on Confirm'] !== 'off') throw new Error('STOP: Send on Confirm is ' + c['Send on Confirm']); return true; };
  // make a document through the screen: head = header fields, lines = [{…}] rows of the Lines table
  F.make = async (head, lines = [], view = 'Invoices', table = 'Lines') => {
    await F.start('Invoices', view); const shown = await ems.fill(head); const rows = [];
    for (const l of lines) rows.push(await ems.addRow(table, l));
    const r = await ems.submit(); return { ...r, shown, rows };
  };
  F.confirm = async (id, view, secs = 60) => { await F.safe(); await ems.open('Invoices', id, view); const p = await ems.press('Confirm'); const w = await api.wait('Invoices', id, 'Status', 'Posted', secs); await sleep(2500); return { messages: p.messages, errors: p.errors, posted: w.ok, after: w.after, ...(await api.get('Invoices', id, ['Number', 'Status', 'Why it was not confirmed'])) }; };
  // the window of a button that is already open: fill it, press its OK, tell what happened
  F.win = async (fill, { ok = true, wait = 1500 } = {}) => {
    const p = ems.page; const w = p.locator('.hap-modal:visible').last(); if (!(await w.count())) return { none: true }; const out = {};
    if (fill) out.shown = await ems.fill(fill); out.text = (await w.innerText()).replace(/\s+/g, ' ').slice(0, 700); if (!ok) return out;
    await w.locator('button').filter({ hasText: /^\s*(OK|Confirm)\s*$/ }).last().click(); out.messages = await ems.watch(wait); out.errors = await ems.formErrors().catch(() => []); out.open = await w.isVisible().catch(() => false); return out;
  };
  F.close = async () => { const p = ems.page; for (let k = 0; k < 3; k++) { const c = p.locator('.hap-modal:visible .hap-modal-close').last(); if (!(await c.count())) break; await c.click().catch(() => {}); await sleep(500); } };
  // Pay on a document: opens the window, tells what is proposed, fills, presses OK
  F.pay = async (id, fill, view) => { await ems.open('Invoices', id, view); const a = await ems.press('Pay', { confirm: false, wait: 3000 }); await sleep(1500); const prop = await ems.values(['Payment Method', 'Payment Amount', 'Currency', 'Payment Date', 'Payment Memo']); const r = await F.win(fill || null); return { proposed: prop, ...r }; };
  F.pays = async (id) => api.related('Invoices', id, 'Payments', ['Number', 'Status', 'Amount', 'Date', 'Payment Method', 'Currency', 'Payment Type', 'Memo', 'Journal Entry']);
  // print preview of the open record with the template named t: text of the pages, and a picture
  F.print = async (t, shot) => {
    const p = ems.page, ctx = p.context(); await p.locator('.icon-print:visible').first().click(); await sleep(1800);
    const pop = ctx.waitForEvent('page', { timeout: 20000 }).catch(() => null); await p.locator('.hap-dropdown:visible, .hap-popover:visible, .ming.Menu:visible').last().getByText(t, { exact: true }).last().click(); const np = await pop; if (!np) return 'no preview came';
    let txt = ''; for (let k = 0; k < 24; k++) { await np.waitForTimeout(1500); for (const f of np.frames()) if (/weboffice|docpreview/.test(f.url())) { const x = await f.evaluate(() => document.body ? document.body.innerText : '').catch(() => ''); if (x.length > txt.length) txt = x; } if (/Page\s*\d/.test(txt) && k > 6) break; }
    await np.waitForTimeout(2500); await np.screenshot({ path: ems.dir + '/' + shot + '.jpg', type: 'jpeg', quality: 65 }).catch(() => {}); await np.close().catch(() => {}); await p.bringToFront(); return txt.replace(/\s+/g, ' ').replace(/ Arial Body.*$/, '').slice(0, 2500);
  };
  // the picker is sometimes slow: fill again when it 'does not offer' a name
  if (!ems._fill0) ems._fill0 = ems.fill.bind(ems); { ems.fill = async (...v) => { for (let k = 0; ; k++) try { return await ems._fill0(...v); } catch (e) { if (k > 1 || !/does not offer/.test(e.message)) throw e; await ems.closePop?.(); await sleep(2000); } }; }
  // vendor bill with one free line
  F.bill = async (k, head, lines, type = 'Vendor Bill') => {
    await F.start('Invoices', 'Bills'); await ems.fill({ 'Type': type }); await sleep(1500);
    const h = { 'Journal': 'TEST UAT FIN Purchases', 'Invoice Date': '2026-12-24', ...head }; for (const x of Object.keys(h)) if (h[x] === null) delete h[x]; await ems.fill(h); await sleep(1500);
    for (const l of lines) await ems.addRow('Lines', l); const r = await ems.submit(); if (r.ok) F.keep(k, r.rowId); else { r.shot = await ems.shot('bill-refused'); r.form = (await ems.formErrors().catch(() => [])); await F.cancel(); } return { ok: r.ok, id: r.rowId, errors: r.errors, messages: r.messages, shot: r.shot };
  };
  // press Credit Note on document id, fill the window, give back the newest documents that reverse it: [{id, Number, Status, Total}]
  F.reversals = async (id) => { const l = await api.find('Invoices', '', ['Number', 'Type', 'Status', 'Total', 'Reversal of', 'Customer Reference', 'Payment Status', 'Amount Due'], { where: { 'Reversal of': id } }); return (l.rows || l); };
  F.credit = async (id, fill, view = 'Invoices') => { await ems.open('Invoices', id, view); const n0 = (await F.reversals(id).catch(() => [])).length; await ems.press('Credit Note', { confirm: false, wait: 1500 }); await sleep(800); const r = await F.win(fill); let l = []; for (let k = 0; k < 14 && l.length <= n0; k++) { await sleep(2500); l = await F.reversals(id).catch(() => []); } return { ...r, l }; };
  // Advice 10 x 100.00 8% S for Kedai Aman (or head/line overrides), saved and confirmed; keeps the id under key k
  F.quick = async (k, terms, head = {}, line = {}, view = 'Invoices') => {
    const h = { 'Customer / Vendor': 'TEST UAT FIN Kedai Aman', 'Journal': 'TEST UAT FIN Sales', 'Invoice Date': '2026-12-24', 'Payment Terms': terms, ...head }; if (!h['Payment Terms']) delete h['Payment Terms'];
    const r = await F.make(h, [{ 'Product': 'TEST UAT FIN Advice', 'Quantity': 10, 'Unit Price': 100, 'Taxes': ['8% S'], ...line }], view); if (!r.ok) { const sh = await ems.shot('quick-refused'); await F.cancel(); return { refused: r.errors, m: r.messages, sh }; }
    F.keep(k, r.rowId); await sleep(8000); const d = await F.doc(r.rowId); const c = await F.confirm(r.rowId, view); return { id: r.rowId, total: d.Total, tax: d.Tax, due: d['Due Date'], terms: d['Payment Terms'], number: c.Number, posted: c.posted, why: c['Why it was not confirmed'] };
  };
  // journal items of the entry of payment number n: short text
  F.entry = async (n) => { const e = await api.find('Invoices', n, ['Number', 'Type'], { where: { 'Number': n } }); const l = (e.rows || e); if (!l.length) return 'no entry ' + n; const it = await api.related('Invoices', l[0]._rowid, 'Items', ['Account', 'Label', 'Debit', 'Credit', 'Status']); return it.map(x => `${x.Account} ${x.Label} Dr ${x.Debit || 0} Cr ${x.Credit || 0}`).join('\n'); };
  F.settle = async (id, ms = 6000) => { await sleep(ms); return F.doc(id); };
  F.wait = async (fn, secs = 45, every = 2000) => { const t0 = Date.now(); let v; while (Date.now() - t0 < secs * 1000) { v = await fn().catch(e => ({ err: e.message })); if (v && v.ok) return v; await sleep(every); } return v; };
  // the newest workflow messages of this account (shared by all testers): 'HH:MM  text', filtered by a word
  F.notes = async (word, n = 6) => {
    const p = ems.page; if (!(await p.getByText('Workflow Message', { exact: true }).count())) { for (const q of [0, 1, 2]) { await p.locator('.SessionList-item').nth(q).click(); await sleep(2500); if (await p.getByText('Workflow Message', { exact: true }).count()) { F._nq = q; break; } } }
    const t = await p.evaluate(() => document.body.innerText); const k = t.lastIndexOf('Workflow Message'); const body = t.slice(k).replace(/^[\s\S]*?Starred\n/, '');
    const out = []; let cur = []; for (const l of body.split('\n')) { cur.push(l.trim()); if (/^(Today |Yesterday )?\d\d:\d\d/.test(l.trim())) { out.push(l.trim() + '  ' + cur.slice(0, -1).filter(Boolean).join(' ')); cur = []; } }
    await p.locator('.SessionList-item').nth(F._nq || 0).click().catch(() => {}); await sleep(300);
    return out.filter(x => !word || x.toLowerCase().includes(word.toLowerCase())).slice(0, n);
  };
  // tick rows of a list by their number (searched with word), then press the button named btn above the list; stops with its window open
  F.tick = async (view, word, nums, btn) => {
    const p = ems.page; await ems.list('Invoices', view); await ems.listRows(word); await sleep(800);
    for (const n of nums) { const c = p.locator('.cell:visible, [class*=cell]:visible').filter({ hasText: new RegExp('^\\s*' + n.replace(/\//g, '\\/') + '\\s*$') }).first(); const b = await c.boundingBox(); if (!b) throw new Error('row not shown: ' + n); await p.mouse.move(291, b.y + b.height / 2); await sleep(400); await p.mouse.click(291, b.y + b.height / 2); await sleep(400); }
    await sleep(800); const bar = await p.evaluate(() => { const m = document.body.innerText.match(/[^\n]*(\d+\s*(row|record)[^\n]*selected|selected[^\n]*)/i); return m ? m[0] : ''; });
    if (btn) { const x = p.locator('button:visible, .hap-btn:visible, [class*=customButton]:visible, .recordOperateItem:visible').filter({ hasText: new RegExp('^\\s*' + btn + '\\s*$') }).first(); if (await x.count()) await x.click(); else { await p.getByText('More', { exact: true }).first().click(); await sleep(800); const y = p.getByText(btn, { exact: true }).last(); if (!(await y.isVisible().catch(() => false))) return { bar, noButton: await ems.shot('tick-nobutton') }; await y.click(); } await sleep(2500); }
    return { bar };
  };
  // a payment typed by hand (Receive from a customer is preselected; pressing it again clears it)
  F.payment = async (key, v, send) => {
    await F.start('Payments', null, true); if (send) await ems.fill({ 'Partner Type': 'Vendor', 'Payment Type': 'Send' }); await sleep(500);
    await ems.fill({ 'Journal': 'TEST UAT FIN Bank', 'Date': '2026-12-24', ...v }); await sleep(800); await ems.fill({ 'Payment Method': 'Manual Payment (TEST UAT FIN Bank)' });
    const q = await ems.submit(); if (q.ok) F.keep(key, q.rowId); else { await ems.shot('payment-refused'); await F.cancel(); } return { ok: q.ok, id: q.rowId, errors: q.errors };
  };
  return F;
};
// a journal entry typed by hand: items = [{Account, Debit|Credit, Label}]; keeps the id under key
{ const base = module.exports; module.exports = (ems, api, log, L, sleep) => { const F = base(ems, api, log, L, sleep);
  F.je = async (key, ref, date, items, { save = true } = {}) => {
    await F.start('Invoices', 'Journal Entries'); await ems.fill({ 'Type': 'Journal Entry' }); await sleep(1500);
    await ems.fill({ 'Journal': 'TEST UAT FIN Entries', 'Accounting Date': date, 'Customer Reference': ref }); await sleep(500);
    for (const i of items) await ems.addRow('Items', i); if (!save) return {};
    const r = await ems.submit(); if (r.ok) F.keep(key, r.rowId); else { r.shot = await ems.shot('entry-refused'); await F.cancel(); } return { ok: r.ok, id: r.rowId, errors: r.errors, messages: r.messages };
  };
  return F; }; }
// a new record from a relation tab ("+ Transaction" on the open statement)
{ const base = module.exports; module.exports = (ems, api, log, L, sleep) => { const F = base(ems, api, log, L, sleep);
  F.newIn = async (label, ws, v) => { const p = ems.page; const keep = ems.cur; await p.locator('button:visible').filter({ hasText: new RegExp('^\\s*' + label + '\\s*$') }).last().click(); await p.waitForSelector('.workSheetNewRecord', { timeout: 10000 }); await sleep(1200); ems.cur = L.wsMeta(ws); try { await ems.fill(v); const r = await ems.submit(); if (!r.ok) { r.shot = await ems.shot('newin-refused'); await F.cancel(); } return r; } finally { ems.cur = keep; } };
  F.lines = async (list) => { await ems.open('Bank Statements', F.S.stmt); await sleep(1000); for (const [k, v] of list) { if (F.S[k]) continue; const r = await F.newIn('Transaction', 'Bank Transactions', { 'Date': '2026-12-24', ...v }); log(k, r.ok, JSON.stringify(r.errors), F.t()); if (!r.ok) break; F.keep(k, r.rowId); await sleep(800); } };
  return F; }; }
// bank transactions: F.bt(key) one line with state and lines; F.val(key) opens and presses Validate, waits
{ const base = module.exports; module.exports = (ems, api, log, L, sleep) => { const F = base(ems, api, log, L, sleep);
  F.bt = async (k) => { const id = F.S[k] || k; const g = await api.get('Bank Transactions', id, ['Amount', 'Is Reconciled', 'Residual Amount', 'Message', 'Proposal']); const l = await api.related('Bank Transactions', id, 'Bank Reconciliation Lines', ['Label', 'Kind', 'Status', 'Document', 'Payment', 'Account', 'Amount', 'Message']); return `${k} ${g.Amount} rec ${g['Is Reconciled']} left ${g['Residual Amount']} msg "${g.Message}" prop "${g.Proposal}" :: ` + l.map(x => [x.Kind, x.Status, x.Document || x.Payment || x.Label, (x.Account || '').slice(0, 30), x.Amount, x.Message].filter(Boolean).join(' ')).join(' ; '); };
  F.val = async (k, btn = 'Validate', secs = 60) => { const id = F.S[k] || k; await ems.open('Bank Transactions', id); const p = await ems.press(btn); const w = await api.wait('Bank Transactions', id, 'Is Reconciled', 'on', secs); await sleep(3000); return `${w.after} ${JSON.stringify(p.messages)} ` + await F.bt(k); };
  F.st = async (k) => { const d = await F.doc(F.S[k], ['Last Payment Date']).catch(() => F.doc(F.S[k])); return `${d.Number} ${d['Payment Status']} due ${d['Amount Due']} ${d['Last Payment Date'] || ''}`; };
  return F; }; }
// submit a form and read the message box "Please correct form errors", then go back to the form
{ const base = module.exports; module.exports = (ems, api, log, L, sleep) => { const F = base(ems, api, log, L, sleep);
  F.trySubmit = async () => { const p = ems.page; const r = await ems.submit(); if (r.ok) return { ok: true, id: r.rowId, messages: r.messages }; const w = p.locator('.hap-modal:visible').filter({ hasText: 'Edit Now' }).last(); const t = (await w.innerText().catch(() => '')).replace(/\s+/g, ' ').trim(); const e = p.locator('.hap-modal:visible button, .Button:visible').filter({ hasText: /^Edit Now$/ }).last(); if (await e.count()) await e.click(); await sleep(600); return { ok: false, text: t, errors: await ems.formErrors(), messages: r.messages }; };
  return F; }; }
// F.file(label, path): add a file to an attachment field of the open form; F.loadFile(id): press Load File and wait for a new result
{ const base = module.exports; module.exports = (ems, api, log, L, sleep) => { const F = base(ems, api, log, L, sleep);
  F.file = async (label, path) => { const p = ems.page; const inp = p.locator('input[type=file]').last(); if (!(await inp.count())) { await p.locator('.customFormItem:visible').filter({ hasText: label }).last().getByText('Add files').click(); await sleep(1200); } await inp.setInputFiles(path); await sleep(3000); const ok = p.locator('button:visible').filter({ hasText: /^\s*Confirm\s*$/ }).last(); await ok.click(); await sleep(2500); };
  F.STF = ['Load Result', 'Starting Balance', 'Ending Balance', 'Computed Balance', 'Is Complete', 'Is Valid', 'Problem', 'Previous Statement', 'Transactions count'];
  F.loadFile = async (id, secs = 60) => { await ems.open('Bank Statements', id); const b4 = await api.get('Bank Statements', id, ['Load Result', 'Last Modified Time']); const p = await ems.press('Load File'); const w = await F.wait(async () => { const x = await api.get('Bank Statements', id, [...F.STF, 'Last Modified Time']); return { ok: x['Last Modified Time'] !== b4['Last Modified Time'] && !!x['Load Result'], ...x }; }, secs); await sleep(6000); return { text: (p.text || p.window || '').slice(0, 300), messages: p.messages, errors: p.errors, waited: w.ok, ...(await api.get('Bank Statements', id, F.STF)) }; };
  F.tx = async (stmt) => (await api.related('Bank Statements', stmt, 'Statement lines', ['Label', 'Date', 'Amount', 'Is Reconciled', 'Residual Amount', 'Proposal', 'Partner', 'Journal Entry', 'Selection note', 'Message', 'Has Matches']));
  return F; }; }
// F.swap(id, path): replace the Bank File of a statement
{ const base = module.exports; module.exports = (ems, api, log, L, sleep) => { const F = base(ems, api, log, L, sleep);
  F.swap = async (id, path) => { const p = ems.page; await ems.open('Bank Statements', id); await sleep(1500); const box = p.locator('.customFormItem:visible').filter({ hasText: 'Bank File' }).last(); const n = box.locator('.icon-trash').last();
    if (await n.count()) { await p.mouse.move(180, 730); await sleep(900); const b = await n.boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(900); await box.getByText('Delete', { exact: true }).last().click(); await sleep(1500); }
    await box.getByText('Add files').click(); await sleep(1200); await p.locator('.UploadFilesTriggerWrap:visible input[type=file]').last().setInputFiles(path); await sleep(3500); await p.locator('button:visible').filter({ hasText: /^\s*Confirm\s*$/ }).last().click(); await sleep(2500); const s = await ems.save().catch(e => e.message.slice(0, 100)); await sleep(1500); return { save: s, now: (await box.innerText()).replace(/\s+/g, ' ') }; };
  return F; }; }
// F.clear(): a window that came back with old content is emptied
{ const base = module.exports; module.exports = (ems, api, log, L, sleep) => { const F = base(ems, api, log, L, sleep);
  F.clear = async () => { const b = ems.page.locator(".hap-modal:visible").last().getByText("Clear", { exact: true }); if (await b.count()) { await b.first().click(); await sleep(1500); return true; } return false; };
  return F; }; }
// F.cell(table,row,field,value): a table that is filled in place (text, option, relation, person Travis)
{ const base = module.exports; module.exports = (ems, api, log, L, sleep) => { const F = base(ems, api, log, L, sleep);
  F.cell = async (table, row, field, val) => { const p = ems.page; const { loc, c } = await ems.item(table); const f = L.fieldOf(L.wsMeta(c.dataSource), field); const cl = loc.locator(`.control-val-${f.controlId}.row-${row}`).first(); await cl.scrollIntoViewIfNeeded(); await cl.click(); await sleep(400);
    if ([2, 6, 8].includes(f.type)) { let i = p.locator(".cellControlEdittingStatus textarea, .cellControlEdittingStatus input, .hap-popover:visible textarea"); if (!(await i.count())) { await cl.dblclick(); await sleep(400); } if (!(await i.count())) i = cl.locator("textarea, input"); await i.last().fill(String(val)); await p.keyboard.press("Tab"); await sleep(400); return (await cl.innerText()).trim(); }
    const pop = p.locator(".hap-select-dropdown:visible, .hap-trigger-popup:visible, .hap-popover:visible, [class*=Dropdown]:visible, .selectUserBox:visible"); if (!(await pop.count())) { await cl.dblclick(); await sleep(900); }
    if (f.type === 26) { await p.locator(".selectUserBox:visible").last().getByText("Myself", { exact: true }).first().click(); } else { const o = pop.last().getByText(val, { exact: true }).last(); await o.waitFor({ state: "visible", timeout: 8000 }); await o.click(); } await sleep(700); return (await cl.innerText()).trim(); };
  return F; }; }
// F.ana(id): the analytic lines of a document
{ const base = module.exports; module.exports = (ems, api, log, L, sleep) => { const F = base(ems, api, log, L, sleep);
  F.ana = async (id) => (await api.find("Analytic Lines", "", ["Description", "Date", "Analytic Account", "Amount", "Quantity", "Category", "Ref.", "Financial Account", "Partner"], { where: { "Invoice": id } })).map(x => [x.Date, x["Analytic Account"], x.Amount, x.Category, x["Ref."], x["Financial Account"], x.Quantity, x.Partner, x.Description].join(" | "));
  return F; }; }
