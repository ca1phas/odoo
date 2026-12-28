const B = {partner: 'TEST 26DEC FIN Cukai Tepat', journal: 'TEST 26DEC FIN r3 sales journal'};
if (!K.inv) { await ems.startNew(INV, 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': B.partner, 'Journal': B.journal, 'Customer Reference': 'TEST 26DEC F17 lines taken off'}); await ems.tab('Invoice Lines');
  for (let i = 1; i <= 7; i++) await ems.addRow('Lines', {'Label': 'L' + i, 'Quantity': 1, 'Unit Price': i * 10, 'Taxes': '10% G'}); const r = await ems.submit(); K.inv = r.rowId; log(at(), 'made', r.rowId, (r.errors || []).join(' ')); }
await settle(K.inv, 'seven lines', 7, 60);
await ems.open(INV, K.inv, 'Invoices'); await ems.tab('Invoice Lines'); await del(['L7', 'L6']); let r = await ems.save(); log(at(), 'two lines off in one save', (r.errors || []).join(' ')); await settle(K.inv, 'five lines', 5, 40);
await ems.tab('Invoice Lines'); await del(['L5']); r = await ems.save(); log(at(), 'one off', (r.errors || []).join(' ')); await del(['L4']); r = await ems.save(); log(at(), 'and one more at once', (r.errors || []).join(' ')); await settle(K.inv, 'three lines', 3, 45);
await sleep(8000); log(at(), 'later', JSON.stringify(await look(K.inv)));
