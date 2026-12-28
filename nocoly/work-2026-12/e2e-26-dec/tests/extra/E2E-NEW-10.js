// ═══ part 1
// Invoices and payments booked in the same second. Two journals of its own, so the company's own numbers stay untouched.
S.names = S.names || {fast: T.name('fast invoices'), bank: T.name('fast bank'), payer: T.name('Fast Payer')}; const N = S.names;
const INV = 'Invoices', PAY = 'Payments', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, r2 = v => Math.round(v * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const fresh = async (e, ws, view) => { for (let i = 0; ; i++) try { await e.startNew(ws, view); return; } catch (x) { if (i >= 2) throw x; await sleep(2500); } };      // a page that a slow machine did not draw in time is opened once more
// jobs shared by two windows, so that the set-up is quick; a job that a slow machine broke off is done once more
const shared = async jobs => { const two = await ems.twin(), q = jobs.map(j => ({j, n: 0})), bad = []; const work = async e => { while (q.length) { const x = q.shift(); try { await x.j(e); } catch (err) { await e.cancelNew().catch(() => {}); if (++x.n < 3) q.push(x); else bad.push(err); } } }; try { await Promise.all([work(ems), work(two)]); } finally { await two.page.close(); } if (bad.length) throw bad[0]; };
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
// a draft of 100.00 + 8% service tax in the journal of this flow
const draft = async (c, e, key) => { if (S[key]) return; await fresh(e, INV, 'Invoices'); await e.fill({'Customer / Vendor': N.payer, 'Invoice Date': T.day(0), 'Journal': N.fast}); await e.addRow('Lines', {'Label': 'Call-out fee', 'Quantity': 1, 'Unit Price': 100, 'Taxes': '8% S'}); const r = await e.submit(); c.saved(key, r); S[key] = r.rowId; };
const isDraft = (c, key) => c.until(INV, T.need(key), {'Type': 'Customer Invoice', 'Status': 'Draft', 'Number': /^(Draft)?$/, 'Journal': N.fast, 'Untaxed Amount': 100, 'Tax': 8, 'Total': 108}, 60);
const no = v => { const m = String(v).match(/^(.+)\/(\d{4})\/(\d+)$/); return m ? {pre: m[1], year: m[2], n: Number(m[3]), width: m[3].length} : {pre: String(v), year: '', n: 0, width: 0}; };
const KEYS = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'], numbers = async (ws, ids) => Promise.all(ids.map(async id => (await api.get(ws, id, ['Number'])).Number));
await T.step(1, async c => {
  S.since = S.since || new Date(Date.now() + 288e5 - 60000).toISOString().slice(0, 19).replace('T', ' ');
  const old = async (name, type) => { const x = (await api.find('Journals', '', ['Journal Name', 'Type', 'Default Account', 'Suspense Account', 'Profit Account', 'Loss Account'], {where: {'Journal Name': name}})).find(j => j['Journal Name'] === name); c.ok(`the journal ${name} is there to copy from`, x && x.Type === type && x['Default Account'], JSON.stringify(x)); const o = {}; for (const f of ['Default Account', 'Suspense Account', 'Profit Account', 'Loss Account']) if (x[f]) o[f] = x[f]; return o; };
  if (!S.sj) { S.salesAccounts = await old('Sales', 'Sales'); await fresh(ems, 'Journals', 'Journals'); await ems.fill({'Journal Name': N.fast, 'Type': 'Sales', 'Sequence Prefix': T.code('pfx_fast', 4)}); await ems.fill({'Default Account': S.salesAccounts['Default Account']}); const r = await ems.submit(); c.saved('sales journal', r); S.sj = r.rowId; }
  if (!S.bj) { S.bankAccounts = await old('Bank', 'Bank'); await fresh(ems, 'Journals', 'Journals'); await ems.fill({'Journal Name': N.bank, 'Type': 'Bank', 'Sequence Prefix': T.code('pfx_bank', 4)}); await ems.fill(S.bankAccounts); const r = await ems.submit(); c.saved('bank journal', r); S.bj = r.rowId; }
  await c.until('Journals', T.need('sj'), {'Journal Name': N.fast, 'Type': 'Sales', 'Sequence Prefix': T.code('pfx_fast', 4), 'Default Account': S.salesAccounts['Default Account'], 'Active': 'on'}, 60); await c.until('Journals', T.need('bj'), {'Journal Name': N.bank, 'Type': 'Bank', 'Sequence Prefix': T.code('pfx_bank', 4), ...S.bankAccounts, 'Active': 'on'}, 60);
  if (!S.payer) { await fresh(ems, 'Contacts', 'Contacts'); await ems.fill({'Name': N.payer, 'Country': 'Malaysia'}); const r = await ems.submit(); c.saved('customer', r); S.payer = r.rowId; }
  if (!S.i1) for (const j of ['sj', 'bj']) c.eq(`documents in ${j}`, (await api.find(INV, '', ['Number'], {where: {'Journal': S[j]}})).length, 0);
}, {limit: 600});
await T.step(2, async c => { await shared(KEYS.map(k => e => draft(c, e, k))); for (const k of KEYS) await isDraft(c, k); }, {limit: 1000});

// ═══ part 2
const N = S.names;
const INV = 'Invoices', PAY = 'Payments', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, r2 = v => Math.round(v * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const fresh = async (e, ws, view) => { for (let i = 0; ; i++) try { await e.startNew(ws, view); return; } catch (x) { if (i >= 2) throw x; await sleep(2500); } };      // a page that a slow machine did not draw in time is opened once more
// jobs shared by two windows, so that the set-up is quick; a job that a slow machine broke off is done once more
const shared = async jobs => { const two = await ems.twin(), q = jobs.map(j => ({j, n: 0})), bad = []; const work = async e => { while (q.length) { const x = q.shift(); try { await x.j(e); } catch (err) { await e.cancelNew().catch(() => {}); if (++x.n < 3) q.push(x); else bad.push(err); } } }; try { await Promise.all([work(ems), work(two)]); } finally { await two.page.close(); } if (bad.length) throw bad[0]; };
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
// a draft of 100.00 + 8% service tax in the journal of this flow
const draft = async (c, e, key) => { if (S[key]) return; await fresh(e, INV, 'Invoices'); await e.fill({'Customer / Vendor': N.payer, 'Invoice Date': T.day(0), 'Journal': N.fast}); await e.addRow('Lines', {'Label': 'Call-out fee', 'Quantity': 1, 'Unit Price': 100, 'Taxes': '8% S'}); const r = await e.submit(); c.saved(key, r); S[key] = r.rowId; };
const isDraft = (c, key) => c.until(INV, T.need(key), {'Type': 'Customer Invoice', 'Status': 'Draft', 'Number': /^(Draft)?$/, 'Journal': N.fast, 'Untaxed Amount': 100, 'Tax': 8, 'Total': 108}, 60);
const no = v => { const m = String(v).match(/^(.+)\/(\d{4})\/(\d+)$/); return m ? {pre: m[1], year: m[2], n: Number(m[3]), width: m[3].length} : {pre: String(v), year: '', n: 0, width: 0}; };
const KEYS = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'], numbers = async (ws, ids) => Promise.all(ids.map(async id => (await api.get(ws, id, ['Number'])).Number));
await T.step(3, async c => {
  const two = await ems.twin(), pre = T.code('pfx_fast', 4);
  try { for (const [a, b] of [['i1', 'i2'], ['i3', 'i4'], ['i5', 'i6']]) {
    if ((await status(INV, T.need(a))) === 'Draft' && (await status(INV, T.need(b))) === 'Draft') { await Promise.all([ems.open(INV, S[a], 'Invoices'), two.open(INV, S[b], 'Invoices')]); const x = await together(two, () => ems.press('Confirm'), () => two.press('Confirm')); c.saw(`${a} and ${b}: Confirm ${x.gap} ms apart: ${x.r.map(say).join(' / ')}`); }
    for (const k of [a, b]) await c.until(INV, S[k], {'Status': 'Posted', 'Number': /\/\d+$/, 'Amount Due': 108}, 120);
  } } finally { await two.page.close(); }
  const l = await numbers(INV, KEYS.map(k => S[k])); c.eq('the six numbers', [...l].sort().join(', '), [1, 2, 3, 4, 5, 6].map(n => `${pre}/${T.day(0).slice(0, 4)}/${String(n).padStart(5, '0')}`).join(', ')); S.six = KEYS[l.findIndex(x => no(x).n === 6)]; S.sixNo = l.find(x => no(x).n === 6);
  for (const k of KEYS) { const it = await poll(() => api.related(INV, S[k], 'Items', ['Account', 'Debit', 'Credit']), v => v.length === 3, 60); c.eq(`${k}: journal items`, (it || []).map(x => `${num(x.Debit)}/${num(x.Credit)}`).sort().join(', '), '0/100, 0/8, 108/0'); }
}, {limit: 1000});
await T.step(4, async c => {
  const two = await ems.twin(), how = `Manual Payment (${N.bank})`;
  try { for (const [a, b] of [['i1', 'i2'], ['i3', 'i4'], ['i5', 'i6']]) {
    if ((await api.related(INV, T.need(a), 'Payments', [])).length || (await api.related(INV, T.need(b), 'Payments', [])).length) continue;
    const win = async (e, id) => { await e.open(INV, id, 'Invoices'); await e.press('Pay', {confirm: false}); await poll(async () => num(await e.value('Payment Amount')), v => v > 0, 20); c.eq('amount proposed', await e.value('Payment Amount'), 108); if ((await e.value('Payment Method')) !== how) await e.fill({'Payment Method': how}); c.eq('paid with', await e.value('Payment Method'), how); };
    await Promise.all([win(ems, S[a]), win(two, S[b])]); const x = await together(two, () => ems.submit(), () => two.submit()); c.saw(`${a} and ${b}: Pay ${x.gap} ms apart: ${x.r.map(say).join(' / ')}`);
    for (const k of [a, b]) await c.until(INV, S[k], {'Payment Status': 'Paid', 'Amount Due': zero}, 120);
  } } finally { await two.page.close(); }
  const p = []; for (const k of KEYS) { const l = await api.related(INV, S[k], 'Payments', []); c.eq(`${k}: payments`, l.length, 1); if (l[0]) { S['p_' + k] = l[0]._rowid; const v = await c.until(PAY, l[0]._rowid, {'Status': 'Paid', 'Amount': 108, 'Journal': N.bank, 'Number': /\/\d+$/}, 60); p.push(v.Number); } }
  const g = p.map(no); c.eq('payment numbers follow one another', g.map(x => x.n).sort((x, y) => x - y).join(', '), '1, 2, 3, 4, 5, 6'); c.eq('one prefix, one year', [...new Set(g.map(x => `${x.pre}/${x.year}`))].join(', '), new RegExp(`^P?${T.code('pfx_bank', 4)}/${T.day(0).slice(0, 4)}$`)); c.saw('payment numbers: ' + p.join(', '));
}, {limit: 1000});

// ═══ part 3
const N = S.names;
const INV = 'Invoices', PAY = 'Payments', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, r2 = v => Math.round(v * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const fresh = async (e, ws, view) => { for (let i = 0; ; i++) try { await e.startNew(ws, view); return; } catch (x) { if (i >= 2) throw x; await sleep(2500); } };      // a page that a slow machine did not draw in time is opened once more
// jobs shared by two windows, so that the set-up is quick; a job that a slow machine broke off is done once more
const shared = async jobs => { const two = await ems.twin(), q = jobs.map(j => ({j, n: 0})), bad = []; const work = async e => { while (q.length) { const x = q.shift(); try { await x.j(e); } catch (err) { await e.cancelNew().catch(() => {}); if (++x.n < 3) q.push(x); else bad.push(err); } } }; try { await Promise.all([work(ems), work(two)]); } finally { await two.page.close(); } if (bad.length) throw bad[0]; };
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
// a draft of 100.00 + 8% service tax in the journal of this flow
const draft = async (c, e, key) => { if (S[key]) return; await fresh(e, INV, 'Invoices'); await e.fill({'Customer / Vendor': N.payer, 'Invoice Date': T.day(0), 'Journal': N.fast}); await e.addRow('Lines', {'Label': 'Call-out fee', 'Quantity': 1, 'Unit Price': 100, 'Taxes': '8% S'}); const r = await e.submit(); c.saved(key, r); S[key] = r.rowId; };
const isDraft = (c, key) => c.until(INV, T.need(key), {'Type': 'Customer Invoice', 'Status': 'Draft', 'Number': /^(Draft)?$/, 'Journal': N.fast, 'Untaxed Amount': 100, 'Tax': 8, 'Total': 108}, 60);
const no = v => { const m = String(v).match(/^(.+)\/(\d{4})\/(\d+)$/); return m ? {pre: m[1], year: m[2], n: Number(m[3]), width: m[3].length} : {pre: String(v), year: '', n: 0, width: 0}; };
const KEYS = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'], numbers = async (ws, ids) => Promise.all(ids.map(async id => (await api.get(ws, id, ['Number'])).Number));
await T.step(5, async c => {
  const six = S[T.need('six')], pay = T.need('p_' + S.six);
  if (!/Cancel/.test(await status(PAY, pay))) { await ems.open(PAY, pay); if ((await status(PAY, pay)) === 'Paid') { c.saved('payment: Reset to Draft', await ems.press('Reset to Draft')); await c.until(PAY, pay, {'Status': 'Draft'}, 90); } await ems.open(PAY, pay); c.saved('payment: Cancel', await ems.press('Cancel')); await c.until(PAY, pay, {'Status': /^Cancell?ed$/}, 90); }
  await c.until(INV, six, {'Payment Status': 'Not Paid', 'Amount Due': 108, 'Number': S.sixNo}, 90);
  await shared(['i7', 'i8'].map(k => e => draft(c, e, k))); for (const k of ['i7', 'i8']) await isDraft(c, k);
  const two = await ems.twin();
  try {
    await Promise.all([ems.open(INV, S.i7, 'Invoices'), two.open(INV, six, 'Invoices')]); const x = await together(two, () => ems.press('Confirm'), () => two.press('Reset to Draft')); c.saw(`Confirm of the seventh and Reset to Draft of number 6, ${x.gap} ms apart: ${x.r.map(say).join(' / ')}`);
    await c.until(INV, S.i7, {'Status': 'Posted', 'Number': /\/\d+$/}, 120); await c.until(INV, six, {'Status': 'Draft', 'Number': S.sixNo}, 90);
    await Promise.all([ems.open(INV, S.i8, 'Invoices'), two.open(INV, six, 'Invoices')]); const y = await together(two, () => ems.press('Confirm'), () => two.press('Confirm')); c.saw(`Confirm of the eighth and of number 6, ${y.gap} ms apart: ${y.r.map(say).join(' / ')}`);
    await c.until(INV, S.i8, {'Status': 'Posted', 'Number': /\/\d+$/}, 120); await c.until(INV, six, {'Status': 'Posted', 'Number': S.sixNo}, 120);
  } finally { await two.page.close(); }
  const l = await numbers(INV, [...KEYS, 'i7', 'i8'].map(k => S[k])); c.eq('number 6 keeps its number', l[KEYS.indexOf(S.six)], S.sixNo); c.eq('the seventh', no(l[6]).n, 7); c.eq('the eighth', no(l[7]).n, 8); c.eq('eight different numbers', new Set(l).size, 8);
}, {limit: 1000});

// ═══ part 4
const N = S.names;
const INV = 'Invoices', PAY = 'Payments', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0, r2 = v => Math.round(v * 100) / 100;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (v && good(v) || Date.now() - t0 > secs * 1000) return v; } };
const status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const fresh = async (e, ws, view) => { for (let i = 0; ; i++) try { await e.startNew(ws, view); return; } catch (x) { if (i >= 2) throw x; await sleep(2500); } };      // a page that a slow machine did not draw in time is opened once more
// jobs shared by two windows, so that the set-up is quick; a job that a slow machine broke off is done once more
const shared = async jobs => { const two = await ems.twin(), q = jobs.map(j => ({j, n: 0})), bad = []; const work = async e => { while (q.length) { const x = q.shift(); try { await x.j(e); } catch (err) { await e.cancelNew().catch(() => {}); if (++x.n < 3) q.push(x); else bad.push(err); } } }; try { await Promise.all([work(ems), work(two)]); } finally { await two.page.close(); } if (bad.length) throw bad[0]; };
// Two windows press at the same moment: the first writing request of each window waits until the other one has come too, then both leave. gap = milliseconds between them
const together = async (two, a, b) => { const rx = /\/(startProcess|UpdateWorksheetRow|AddWorksheetRow)(\?|$)/, P = [ems.page, two.page], t = []; let here = 0, go; const all = new Promise(r => { go = r; });
  const hs = P.map((p, i) => { let first = true; return async route => { if (first) { first = false; if (++here === 2) go(); await Promise.race([all, sleep(12000)]); t[i] = Date.now(); } await route.continue().catch(() => {}); }; }); await Promise.all(P.map((p, i) => p.route(rx, hs[i])));
  S.times = [...(S.times || []), Date.now()]; const run = j => j().catch(e => ({ok: false, error: String(e.message || e).slice(0, 200)})); try { const r = await Promise.all([run(a), run(b)]); return {r, gap: t[0] && t[1] ? Math.abs(t[0] - t[1]) : 'only one asked the server'}; } finally { await Promise.all(P.map((p, i) => p.unroute(rx, hs[i]).catch(() => {}))); } };
const say = r => r.error ? 'ERROR ' + r.error : [...(r.messages || []), ...(r.errors || [])].join(' ').slice(0, 110) || (r.ok ? 'ok' : 'no answer');
// a draft of 100.00 + 8% service tax in the journal of this flow
const draft = async (c, e, key) => { if (S[key]) return; await fresh(e, INV, 'Invoices'); await e.fill({'Customer / Vendor': N.payer, 'Invoice Date': T.day(0), 'Journal': N.fast}); await e.addRow('Lines', {'Label': 'Call-out fee', 'Quantity': 1, 'Unit Price': 100, 'Taxes': '8% S'}); const r = await e.submit(); c.saved(key, r); S[key] = r.rowId; };
const isDraft = (c, key) => c.until(INV, T.need(key), {'Type': 'Customer Invoice', 'Status': 'Draft', 'Number': /^(Draft)?$/, 'Journal': N.fast, 'Untaxed Amount': 100, 'Tax': 8, 'Total': 108}, 60);
const no = v => { const m = String(v).match(/^(.+)\/(\d{4})\/(\d+)$/); return m ? {pre: m[1], year: m[2], n: Number(m[3]), width: m[3].length} : {pre: String(v), year: '', n: 0, width: 0}; };
const KEYS = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'], numbers = async (ws, ids) => Promise.all(ids.map(async id => (await api.get(ws, id, ['Number'])).Number));
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const shut = async () => { await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(500); };
await T.step(6, async c => {
  const all = [...KEYS, 'i7', 'i8'];
  const sum = l => `${r2(l.reduce((s, x) => s + num(x.Debit), 0))} = ${r2(l.reduce((s, x) => s + num(x.Credit), 0))}`, // every document of the journal with its items (Journal Items itself cannot be searched by journal: there it is only shown)
    items = async j => (await Promise.all((await api.find(INV, '', ['Status'], {where: {'Journal': S[j]}, pageSize: 100})).map(async d => { const st = await status(INV, d._rowid); return (await api.related(INV, d._rowid, 'Items', ['Account', 'Debit', 'Credit'])).map(x => ({...x, Status: st})); }))).flat();
  {
    const a = (await items('sj')).filter(x => x.Status === 'Posted'), by = code => r2(a.filter(x => x.Account.startsWith(code)).reduce((s, x) => s + num(x.Debit) - num(x.Credit), 0)); c.eq('items of the sales journal', a.length, 24); c.eq('sales journal: debit = credit', sum(a), '864 = 864'); c.eq('customers owe', by('220100'), 864); c.eq('sold', by('510000'), -800); c.eq('tax', r2(-by('220100') - by('510000')), -64);
    const b = await items('bj'), left = b.filter(x => x.Status === 'Posted'); c.eq('bank journal, five payments left: debit = credit', sum(left), '540 = 540'); c.eq('items of the bank journal', left.length, 10); c.saw(`items of the payment taken back: ${b.filter(x => x.Status !== 'Posted').map(x => x.Status).join(', ') || 'none left'}`);
  }
  // failed or stopped runs of the two workflows that give numbers. A run carries only the title of its record ("Draft" for most), so mine are those with my prefix or of a moment in which this flow pressed
  const bad = [['Invoices > Confirm', '6aa9f89b4f2a99acac043704'], ['Payments: number it, and the invoice follows', '6ac47926a7d6780599905412']].flatMap(([w, id]) => process.getBuiltinModule('child_process').execFileSync('python3', [`${L.ROOT}/hist.py`, '--since', S.since, '--wf', id, '--status', 'all'], {encoding: 'utf8', timeout: 90000}).split('\n').filter(l => /^\d{4}-/.test(l) && /\| (failed|stopped) \|/.test(l)).map(l => ({w, l, t: Date.parse(l.slice(0, 19).replace(' ', 'T') + '+08:00')})));
  const mine = bad.filter(x => x.l.includes(T.code('pfx_fast', 4)) || x.l.includes(T.code('pfx_bank', 4)) || (S.times || []).some(t => x.t > t - 3000 && x.t < t + 9000)); c.eq('failed runs of my documents', mine.map(x => x.l.slice(0, 160)).join(' ; '), ''); if (bad.length > mine.length) c.saw(`${bad.length - mine.length} failed runs on documents of others`);
  for (const [j, n] of [['sj', N.fast], ['bj', N.bank]]) { if ((await api.get('Journals', T.need(j), ['Active'])).Active !== 'off') { await ems.open('Journals', S[j]); c.saved('Archive ' + j, await ems.press('Archive')); } await c.until('Journals', S[j], {'Active': 'off'}, 60); S.archived = 1; await ems.list('Journals', 'Journals'); const r = await ems.listRows(n); c.eq(`${j} in the list of journals`, (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(n)).length, 0); }
  await ems.open(INV, S[T.need('six')], 'Invoices'); await ems.press('Pay', {confirm: false}); await poll(async () => num(await ems.value('Payment Amount')), v => v > 0, 30); const other = await Till.offers('Payment Method', 'Manual Payment (Bank)'); await ems.closePop(); c.ok('other methods are offered', JSON.stringify(other).includes('Manual Payment (Bank)'), JSON.stringify(other).slice(0, 120)); const o = await Till.offers('Payment Method', N.bank); await ems.closePop(); await shut(); c.ok('the archived bank journal is not offered in the Pay window', !JSON.stringify(o).includes(N.bank), JSON.stringify(o).slice(0, 200));
}, {limit: 600});
