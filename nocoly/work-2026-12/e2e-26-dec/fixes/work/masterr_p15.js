const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); const out = {}; const n = 'TEST 26DEC FIN r2 Lambat Bayar';
out.c = (await api.find('Contacts', n, ['Name', 'Active', 'Company', 'Customer Payment Terms'])).map(x => [x.Name, x.Active, x['Customer Payment Terms'], x._created]);
await ems.startNew('Invoices', 'Invoices'); await sleep(2500); await ems.fill({'Type': 'Customer Invoice'}).catch(() => {}); await sleep(2000); out.offers = await Till.offers('Customer / Vendor', n); await ems.cancelNew(); return out;
