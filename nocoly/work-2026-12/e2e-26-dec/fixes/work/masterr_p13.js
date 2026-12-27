const newLine = async (btn, child, values) => { const b = ems.page.locator('button').filter({hasText: new RegExp('^\\s*' + btn + '\\s*$')}).first(); await b.waitFor({timeout: 20000}); await b.scrollIntoViewIfNeeded(); await b.click(); await ems.page.waitForSelector('.workSheetNewRecord', {timeout: 12000}); await ems.idle(700, 6000); await ems.fill(values, {ws: child}); const r = await ems.submit(); await ems.idle(500, 4000); return r; };
const out = {}, id = 'b89397e7-c755-4e8a-a2b5-6c3dd3422c8d', BT = 'Bank Transactions', RL = 'Reconciliation Lines', BL = 'Bank Reconciliation Lines';
const poll = async (read, good, secs = 60) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(e => String(e)); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const f = async () => { const x = await api.get(BT, id, ['Is Reconciled', 'Residual Amount', 'Message']); return [x['Is Reconciled'], x['Residual Amount'], x.Message]; };
await ems.open(BT, id, 'To Reconcile'); if (!(await api.related(BT, id, BL, ['Kind'])).length) { const r = await newLine('Line', RL, {'Kind': 'Write-off', 'Account': '999002', 'Label': 'Cash count', 'Amount': -0.1}); out.line = r.errors; } await sleep(6000); await ems.reload();
const t0 = new Date(Date.now() + 8 * 3600e3 - 2000).toISOString().slice(0, 19).replace('T', ' '); const p = await ems.press('Validate'); out.press = [p.messages, p.errors];
out.after = await poll(f, v => /without a minus/.test(String(v[2])), 60); out.entry = (await api.related(BT, id, 'Journal Entry', ['Number', 'Status']))[0];
await ems.reload(); const l = (await api.related(BT, id, BL, ['Amount', 'Status']))[0]; out.lineNow = [l.Amount, l.Status]; await ems.shot('financer-minus');
out.said = process.getBuiltinModule('child_process').execFileSync('python3', [L.ROOT + '/said.py', '--wf', '6b20d6d9663670b2ce527c24', '--since', t0], {cwd: L.ROOT}).toString().replace(/\s+/g, ' ').slice(0, 700);
// put right: the same line without the minus
await ems.open(RL, l._rowid).catch(async () => {}); const e = await ems.edit(RL, l._rowid, {'Amount': 0.1}).catch(x => String(x).slice(0, 200)); out.edit = e && e.errors || e; await sleep(5000);
await ems.open(BT, id, 'To Reconcile'); const q = await ems.press('Validate'); out.press2 = [q.messages, q.errors]; out.then = await poll(f, v => v[0] === 'on', 90);
return out;
