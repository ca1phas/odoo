// Point 1: Invoices > Confirm and Payments > Confirm, pressed in two windows. Part 1 makes the records.
const day = '2026-12-27', mark = 'TEST 27DEC PRJR';
const who = await ems.create('Contacts', {'Name': `${mark} Two Windows Sdn Bhd`, 'Country': 'Malaysia'}, 'Contacts'); log('contact', who.rowId, (who.errors || []).join(' '));
const make = {};
for (const k of ['A', 'B', 'C', 'D']) {
  await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': `${mark} Two Windows Sdn Bhd`, 'Invoice Date': day, 'Customer Reference': `${mark} ref ${k}`}); await ems.tab('Invoice Lines');
  await ems.addRow('Lines', {'Label': `Two windows ${k}`, 'Quantity': 1, 'Unit Price': 100, 'Taxes': '0% NA'}); const r = await ems.submit(); make[k] = r.rowId; log(k, r.rowId, [...(r.errors || []), ...(r.messages || [])].join(' ').slice(0, 160));
}
log(JSON.stringify(make)); await sleep(9000); for (const k in make) { const v = await api.get('Invoices', make[k], ['Status', 'Total', 'Customer Reference', 'Journal']); log(k, v.Status, v.Total, v['Customer Reference'], v.Journal); }
