// typed price, zero and tax on new lines of an RFQ, a customer invoice and a vendor bill
const TAG = 'MARK', C = 'TEST 27DEC SALESR Kunci ' + TAG, P = 'TEST 27DEC SALESR bracket ' + TAG, V = 'TEST 27DEC SALESR Besi Supplies ' + TAG;
const id = async (ws, n, f) => (await api.find(ws, n, [f])).find(r => r[f] === n)?._rowid;
let ven = await id('Contacts', V, 'Name'); if (!ven) ven = (await ems.create('Contacts', {'Name': V, 'Country': 'Malaysia'}, 'Vendors')).rowId;
const prod = await id('Products', P, 'Name'); if (!(await api.get('Products', prod, ['Purchase'])).Purchase || (await api.get('Products', prod, ['Purchase'])).Purchase === '0') { await ems.open('Products', prod); await ems.fill({'Purchase': 'on', 'Purchase Taxes': '10% G'}); await ems.save(); }
if (!(await api.find('Vendor Pricelists', '', ['Vendor'], {where: {'Vendor': ven}})).length) { const r = await ems.create('Vendor Pricelists', {'Vendor': V, 'Product': P, 'Quantity': 1, 'Unit Price': 50}, 'All'); log('vendor price ' + r.ok + ' ' + JSON.stringify(r.errors || []).slice(0, 100)); }
const line3 = async (table, zero) => { for (let i = 0; i < 4; i++) await ems.addRow(table, {'Product': P, 'Quantity': 1}); await sleep(4000); await ems.editRow(table, 1, {'Unit Price': 44}); await ems.editRow(table, 2, {'Unit Price': 0}); await ems.editRow(table, 4, {'Taxes': ''}); await ems.editRow(table, 4, {'Taxes': '8% S'}); await sleep(1500); };
const out = {};
await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': V}); await line3('Order Lines'); let r = await ems.submit(); out.rfq = r.rowId; log('rfq ' + r.rowId + ' ' + r.ok);
await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Customer / Vendor': C}); await ems.idle(500, 5000); await line3('Lines'); r = await ems.submit(); out.inv = r.rowId; log('invoice ' + r.rowId + ' ' + r.ok + JSON.stringify(r.errors || []).slice(0, 200));
await ems.startNew('Invoices', 'Bills'); await ems.fill({'Customer / Vendor': V}); await ems.idle(500, 5000); await line3('Lines'); r = await ems.submit(); out.bill = r.rowId; log('bill ' + r.rowId + ' ' + r.ok + JSON.stringify(r.errors || []).slice(0, 200));
