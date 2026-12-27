// after a lowering (and its notice) a rise orders the difference: 3 -> 2 -> 4 must order 2 more
const SO = 'Orders', MO = 'Manufacturing Orders', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), out = {};
const poll = async (read, good, secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(e => String(e)); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const B = T.from('E2E-MRP-05'), N = B.names, buyer = (await api.get(SO, T.from('E2E-MRP-06').order, ['Customer'])).Customer;
await ems.startNew(SO, 'Quotations & Orders'); await ems.fill({'Customer': buyer, 'Customer Reference': 'TEST 26DEC MASTERR less, then more'}); await ems.addRow('Order Lines', {'Product': N.cabinet, 'Quantity': 3}); const r = await ems.submit(); const id = r.rowId; out.id = id; out.err = r.errors;
await poll(async () => (await api.get(SO, id, ['Status'])).Status, x => x === 'Quotation', 40); await ems.open(SO, id); await ems.press('Confirm');
const no = await poll(async () => (await api.get(SO, id, ['Number'])).Number, x => /^S\d/.test(x), 60); out.no = no;
const mos = async () => (await api.find(MO, '', ['Reference', 'State', 'Quantity To Produce', 'Source'], {where: {'Product': B.cabinetV}})).filter(x => String(x.Source).includes(no)).map(x => [x.Reference, num(x['Quantity To Produce']), x.State]);
out.first = await poll(mos, x => Array.isArray(x) && x.length === 1, 90);
const retype = async q => { for (let i = 0; i < 3; i++) try { await ems.open(SO, id); await ems.editRow('Order Lines', 1, {'Quantity': q}); await ems.save(); return; } catch (e) { out['again' + q] = String(e).slice(0, 80); } };
const d = (await poll(() => api.related(SO, id, 'Deliveries', []), x => Array.isArray(x) && x.length, 60))[0]._rowid;
const op = async () => (await api.related('Transfers', d, 'Operations', ['Demand', 'Quantity Ordered for It (Service)'])).map(x => [num(x.Demand), num(x['Quantity Ordered for It (Service)'])]);
out.op1 = await poll(op, x => Array.isArray(x) && x[0] && x[0][1] === 3, 60);
await retype(2); out.op2 = await poll(op, x => Array.isArray(x) && x[0] && x[0][0] === 2 && x[0][1] === 2, 70);
await retype(4); out.op3 = await poll(op, x => Array.isArray(x) && x[0] && x[0][0] === 4 && x[0][1] === 4, 90);
out.then = await poll(mos, x => Array.isArray(x) && x.length === 2, 60);
return out;
