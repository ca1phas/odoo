const today = T.day(0), two = await ems.twin();
try {
  const n0 = (await ids(INV, S.invoice, 'Credit Notes')).length;
  await pair(two, INV, S.invoice, 'Invoices', 'Credit Note', e => e.fill({'Reason displayed on Credit Note': 'Pressed in two windows', 'Reversal date': today, 'Make a new draft to correct': 'off'}));
  await poll(() => ids(INV, S.invoice, 'Credit Notes'), l => l.length > n0); await sleep(12000);
  const l = await api.related(INV, S.invoice, 'Credit Notes', ['Number', 'Status', 'Total']); log('credit notes', n0, '->', l.length, JSON.stringify(l.map(x => [x.Number, x.Status, x.Total])));
  const d0 = (await ids(INV, S.invoiceC, 'Debit Notes')).length;
  await pair(two, INV, S.invoiceC, 'Invoices', 'Debit Note', e => e.fill({'Reason': 'Pressed in two windows', 'Debit Note Date': today, 'Copy Lines': 'on'}));
  await poll(() => ids(INV, S.invoiceC, 'Debit Notes'), l => l.length > d0); await sleep(12000);
  const m = await api.related(INV, S.invoiceC, 'Debit Notes', ['Number', 'Status', 'Total']); log('debit notes', d0, '->', m.length, JSON.stringify(m.map(x => [x.Number, x.Status, x.Total])));
} finally { await two.page.close(); }
