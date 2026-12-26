S.p = S.p || {};
if (!S.p.co) { const r = await ems.create('Contacts', {'Name': T.name('Proof Trading'), 'Street': '1 Jalan Satu', 'City': 'Klang', 'Country': 'Malaysia', 'State': 'Selangor (MY)'}, 'Contacts'); S.p.co = r.rowId; S.p = {...S.p}; }
if (!S.p.d) { await ems.open('Contacts', S.p.co); await ems.tab('Contacts'); const r = await ems.addRow('Contacts', {'Address Type': 'Delivery', 'Street': 'Lot 9 Jalan Pelabuhan', 'City': 'Port Klang'}); S.p = {...S.p, d: r.rowId}; }
await sleep(20000); log('address', JSON.stringify(await api.get('Contacts', S.p.d, ['Display Name','Country','State'])));
const quote = async () => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': T.name('Proof Trading')}); await sleep(2000); await ems.addRow('Order Lines', {'Product': S.names.jar, 'Quantity': 1}); const r = await ems.submit(); await sleep(30000); log('quote', JSON.stringify(await api.get('Orders', r.rowId, ['Number','Fiscal Position','Untaxed Amount','Tax','Total']))); };
await quote();
await ems.edit('Contacts', S.p.d, {'Country': 'Malaysia'}); await sleep(8000); await quote();
