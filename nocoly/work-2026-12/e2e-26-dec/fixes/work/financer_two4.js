const two = await ems.twin(), F = ['Status', 'Amount Due', 'Payment Amount', 'Payment Date', 'Payment Method', 'Payment Memo', 'Label'];
try {
  if (!S.dpInv) S.dpInv = (await ids(O, S.dpOrder, 'Invoices'))[0];
  if ((await status(INV, S.dpInv)) === 'Draft') { await ems.open(INV, S.dpInv, 'Invoices'); await ems.press('Confirm'); await poll(() => status(INV, S.dpInv), v => v === 'Posted', 90); await sleep(12000); }
  log('before', JSON.stringify(await api.get(INV, S.dpInv, F)));
  let k = 0; await pair(two, INV, S.dpInv, 'Invoices', 'Pay', async e => { await poll(() => e.value('Payment Amount'), q => num(q) > 0, 20); k++; await e.fill({'Payment Amount': 50 + 10 * (k - 1), 'Payment Memo': 'window ' + k}); }, 2500);
  await sleep(15000); log('payments', JSON.stringify((await api.related(INV, S.dpInv, 'Payments', ['Amount', 'Memo'])).map(x => [x.Amount, x.Memo])));
  log('after', JSON.stringify(await api.get(INV, S.dpInv, F)));
  await ems.open(INV, S.dpInv, 'Invoices'); await ems.press('Pay', {confirm: false}); await sleep(4000); const v = {}; for (const f of ['Payment Amount', 'Payment Date', 'Payment Method', 'Payment Memo']) v[f] = await ems.value(f).catch(e => 'ERR ' + String(e.message).slice(0, 40)); log('proposed next', JSON.stringify(v));
} finally { await two.page.close(); }
