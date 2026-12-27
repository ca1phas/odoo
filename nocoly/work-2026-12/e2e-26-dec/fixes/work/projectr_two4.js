// Payments > Confirm: two payments at the same moment, then one pressed twice
const J = 'TEST 26DEC FIN r3 bank journal', make = {};
const pick = async (field, value) => { await ems.fill({[field]: value}).catch(async e => { await sleep(1500); await ems.fill({[field]: value}); }); };
for (const k of ['P1', 'P2', 'P3']) {
  await ems.startNew(PAY, 'Customer Payments'); await ems.fill({'Partner Type': 'Customer'}); if (!(await ems.value('Payment Type'))) await pick('Payment Type', 'Receive');
  await ems.fill({'Journal': J, 'Customer/Vendor': who, 'Amount': 30, 'Date': '2026-12-27', 'Memo': `${mark} ${k}`}); await ems.idle(600, 4000); if (!(await ems.value('Payment Method')).includes(J)) await ems.fill({'Payment Method': `Manual Payment (${J})`});
  const r = await ems.submit(); make[k] = r.rowId; log(k, r.rowId, said(r)); }
await sleep(7000); const two = await ems.twin();
try {
  await pair(two, PAY, make.P1, make.P2, undefined, 'Confirm'); await poll(async () => await status(PAY, make.P1) !== 'Draft' && await status(PAY, make.P2) !== 'Draft', v => v, 60);
  await pair(two, PAY, make.P3, make.P3, undefined, 'Confirm', 1200); await poll(async () => await status(PAY, make.P3) !== 'Draft', v => v, 60); await sleep(14000);
  for (const k in make) { const v = await api.get(PAY, make[k], ['Status', 'Number', 'Amount', 'Journal Entry']), e = await api.related(PAY, make[k], 'Journal Entry', ['Status', 'Number']); log(k, v.Status, v.Number, v.Amount, '| entries', e.length, e.map(x => x.Number + ' ' + x.Status).join(', ')); }
} finally { await two.page.close(); }
