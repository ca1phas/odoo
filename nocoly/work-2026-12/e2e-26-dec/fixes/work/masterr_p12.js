const out = {}; out.pay = (await api.find('Payments', 'TEST 26DEC FIN r2 Cash deposit', ['Number', 'Payment Type', 'Amount', 'Journal', 'Status', 'Memo', 'Date'])).map(x => [x.Number, x['Payment Type'], x.Amount, x.Journal, x.Status, x.Memo, x.Date]);
// E2E-FIN-B5 by hand: a write-off typed with the minus of its transaction
const S0 = T.from('E2E-FIN-10'), B = T.from('E2E-FIN-01'), N = B.names, BT = 'Bank Transactions'; const cp = process.getBuiltinModule('child_process'); const since = new Date(Date.now() + 8 * 3600e3 - 2000).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(e => String(e)); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
await ems.startNew(BT, 'All'); await ems.fill({'Label': 'TEST 26DEC MASTERR count with a minus', 'Date': T.day(0), 'Amount': -0.1, 'Journal': N.cash_journal}); const r = await ems.submit(); const id = r.rowId; out.id = id; out.made = r.errors;
await poll(() => api.related(BT, id, 'Journal Entry', ['Status']), v => v && v[0] && v[0].Status === 'Posted'); await sleep(4000);
await ems.open(BT, id, 'To Reconcile'); const l = await ems.addRow('Reconciliation Lines', {'Kind': 'Write-off', 'Account': '999002', 'Label': 'Cash count', 'Amount': -0.1}).catch(e => String(e).slice(0, 200)); out.line = l && l.errors || l; await sleep(6000); await ems.reload();
const p = await ems.press('Validate'); out.press = [p.messages, p.errors]; await sleep(9000); const f = async () => { const x = await api.get(BT, id, ['Is Reconciled', 'Residual Amount', 'Message']); return [x['Is Reconciled'], x['Residual Amount'], x.Message]; };
out.after = await poll(f, v => v[2], 60); await ems.reload(); await ems.shot('financer-minus');
return out;
