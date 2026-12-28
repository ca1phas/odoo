// one invoice, D: a press noted by nobody a moment before (as if another person had pressed), then my press: it must be dropped. Then a double press 2 s apart: posted once
const D = '5021b833-f519-4730-97d3-2016925212ad', cp = process.mainModule.require('child_process');
const two = await ems.twin();
try {
  log('D before', await status(INV, D)); await ems.open(INV, D, 'Invoices');
  log(cp.execFileSync('python3', ['fixes/work/projectr_note.py', 'confirm', D, '3500'], {cwd: '/tmp/claude-0/s/540252497051/scratchpad/uft', encoding: 'utf8'}).slice(0, 120));
  const t0 = Date.now(), p = await ems.press('Confirm'); log('my press', said(p), Date.now(), 'took', Date.now() - t0); await sleep(16000); const v = await api.get(INV, D, ['Status', 'Number']); log('after my press beside the other one:', v.Status, v.Number || '(no number)');
  await pair(two, INV, D, D, 'Invoices', 'Confirm', 2000); await poll(async () => await status(INV, D) === 'Posted', v => v, 60); await sleep(9000); const w = await api.get(INV, D, ['Status', 'Number']), it = await api.related(INV, D, 'Items', ['Debit', 'Credit']); log('after the double press:', w.Status, w.Number, it.length, 'items');
} finally { await two.page.close(); }
