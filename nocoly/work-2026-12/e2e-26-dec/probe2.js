const id = 'ecf9f4ca-0ce7-41a1-9ff2-7dcca9cd570e';
const read = async label => { const l = await api.related('Orders', id, 'Order Lines', ['Product','Quantity','Unit Price','Discount','Subtotal']); log(label + ' ' + JSON.stringify(l.map(r=>[String(r.Product).slice(19), r.Quantity, r['Unit Price'], r.Discount, r.Subtotal]))); };
const at = async rx => (await ems.rows('Order Lines')).findIndex(x=>rx.test(x.Product))+1;
await ems.open('Orders', id); await sleep(3000); await ems.editRow('Order Lines', await at(/Desk set/), {'Quantity': 3, 'Discount': 10}); await ems.save(); await sleep(40000); await read('3 sets 10%');
await ems.open('Orders', id); await sleep(3000); await ems.deleteRow('Order Lines', await at(/chair/)); await ems.save(); await sleep(30000); await read('30 s after delete'); await sleep(60000); await read('90 s after delete');
log(JSON.stringify(await api.get('Orders', id, ['Total'])));
