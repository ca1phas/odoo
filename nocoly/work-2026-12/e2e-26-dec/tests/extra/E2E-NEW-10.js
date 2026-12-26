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
  const old = async (name, type) => { const x = (await api.find('Journals', name, ['Journal Name', 'Type', 'Default Account', 'Suspense Account', 'Profit Account', 'Loss Account'])).find(j => j['Journal Name'] === name); c.ok(`the journal ${name} is there to copy from`, x && x.Type === type && x['Default Account'], JSON.stringify(x)); const o = {}; for (const f of ['Default Account', 'Suspense Account', 'Profit Account', 'Loss Account']) if (x[f]) o[f] = x[f]; return o; };
  if (!S.sj) { S.salesAccounts = await old('Sales', 'Sales'); await fresh(ems, 'Journals', 'Journals'); await ems.fill({'Journal Name': N.fast, 'Type': 'Sales', 'Sequence Prefix': T.code('pfx_fast', 4)}); await ems.fill({'Default Account': S.salesAccounts['Default Account']}); const r = await ems.submit(); c.saved('sales journal', r); S.sj = r.rowId; }
  if (!S.bj) { S.bankAccounts = await old('Bank', 'Bank'); await fresh(ems, 'Journals', 'Journals'); await ems.fill({'Journal Name': N.bank, 'Type': 'Bank', 'Sequence Prefix': T.code('pfx_bank', 4)}); await ems.fill(S.bankAccounts); const r = await ems.submit(); c.saved('bank journal', r); S.bj = r.rowId; }
  await c.until('Journals', T.need('sj'), {'Journal Name': N.fast, 'Type': 'Sales', 'Sequence Prefix': T.code('pfx_fast', 4), 'Default Account': S.salesAccounts['Default Account'], 'Active': 'on'}, 60); await c.until('Journals', T.need('bj'), {'Journal Name': N.bank, 'Type': 'Bank', 'Sequence Prefix': T.code('pfx_bank', 4), ...S.bankAccounts, 'Active': 'on'}, 60);
  if (!S.payer) { await fresh(ems, 'Contacts', 'Contacts'); await ems.fill({'Name': N.payer, 'Country': 'Malaysia'}); const r = await ems.submit(); c.saved('customer', r); S.payer = r.rowId; }
  if (!S.i1) for (const j of ['sj', 'bj']) c.eq(`documents in ${j}`, (await api.find(INV, '', ['Number'], {where: {'Journal': S[j]}})).length, 0);
}, {limit: 600});
await T.step(2, async c => { await shared(KEYS.map(k => e => draft(c, e, k))); for (const k of KEYS) await isDraft(c, k); }, {limit: 1000});
