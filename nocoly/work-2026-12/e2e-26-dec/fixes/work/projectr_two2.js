const M = {A: '90a1ba38-efcd-47d0-8c45-1154cd93db9e', B: '8518e18c-eeb7-4beb-be0c-20bbe6113288', C: 'e17310e3-0e56-4224-a342-204316ae10af'}, two = await ems.twin();
try {
  const show = async l => { for (const k of l) { const v = await api.get(INV, M[k], ['Status', 'Number', 'Total', 'Amount Due']), it = await api.related(INV, M[k], 'Items', ['Debit', 'Credit']); log(k, v.Status, v.Number, 'due', v['Amount Due'], '|', it.length, 'items', it.reduce((s, x) => s + num(x.Debit), 0), '=', it.reduce((s, x) => s + num(x.Credit), 0)); } };
  if (await status(INV, M.A) === 'Draft') await pair(two, INV, M.A, M.B, 'Invoices', 'Confirm'); await poll(async () => await status(INV, M.A) === 'Posted' && await status(INV, M.B) === 'Posted', v => v, 60);
  if (await status(INV, M.C) === 'Draft') await pair(two, INV, M.C, M.C, 'Invoices', 'Confirm'); await poll(async () => await status(INV, M.C) === 'Posted', v => v, 60); await sleep(14000); await show(['A', 'B', 'C']);
} finally { await two.page.close(); }
