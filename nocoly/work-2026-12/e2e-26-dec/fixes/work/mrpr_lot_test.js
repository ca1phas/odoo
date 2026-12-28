await (async () => {
const P = 'TEST mrpr cocoa', A = 'MRPR-26-001', B = 'MRPR-26-002', who = 'TEST 26DEC SVC r2 Kopi Corner', log = (...x) => console.log('LOT', ...x);
const until = async (id, re, secs = 90) => { let v; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000; await sleep(2500)) { v = (await api.get('Transfers', id, ['Status'])).Status; if (re.test(v)) return v; } return v; };
const one = async (ws, name, make) => { const l = (await api.find(ws, name, ['_rowid'])).filter(Boolean); if (l.length) return l[0]._rowid; const r = await make(); log(ws, name, r.ok, r.rowId, (r.errors || '') + ''); return r.rowId; };
await one('Products', P, () => ems.create('Products', {'Name': P, 'Cost': 10, 'Tracking': 'By Lots'}, 'Products')); await sleep(12000);
for (const l of [A, B]) await one('Lots & Serial Numbers', l, () => ems.create('Lots & Serial Numbers', {'Lot/Serial Number': l, 'Product': P}, 'Lots & Serial Numbers'));
const rec = async lot => { const doc = 'TEST mrpr receipt ' + lot; const l = await api.find('Transfers', doc, ['_rowid', 'Status', 'Source Document']); let id = (l.filter(x => x['Source Document'] === doc)[0] || {})._rowid;
  if (!id) { await ems.startNew('Transfers', 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Contact': who, 'Source Document': doc}); const a = await ems.addRow('Operations', {'Product': P, 'Demand': 5}); const r = await ems.submit(); log('receipt', lot, r.ok, r.rowId, (r.errors || '') + ''); id = r.rowId; }
  if ((await api.get('Transfers', id, ['Status'])).Status === 'Done') return id; await sleep(3000);
  if ((await api.get('Transfers', id, ['Status'])).Status === 'Draft') { await ems.open('Transfers', id); await ems.press('Mark as To Do'); await until(id, /Ready|Done/); }
  await sleep(4000); await ems.open('Transfers', id); const e = await ems.editRow('Detailed Operations', 1, {'Lot/Serial Number': lot, 'Quantity': 5}); log('lot typed', lot, e && e.ok, ((e || {}).errors || '') + ''); await ems.open('Transfers', id); await ems.press('Validate'); log('receipt', lot, 'is', await until(id, /Done/)); return id; };
const r1 = await rec(A), r2 = await rec(B);
await ems.open('Transfers', r2); await ems.press('Create Return'); await sleep(9000); const rs = await api.related('Transfers', r2, 'Returns', ['Status', 'Reference']); const ret = rs.filter(x => !/Cancel|Done/.test(x.Status))[0] || rs[0]; log('returns', JSON.stringify(rs).slice(0, 200));
await ems.open('Transfers', ret._rowid); await ems.press('Mark as To Do'); await until(ret._rowid, /Ready/, 45); await sleep(4000);
log('the return of', B, 'is', (await api.get('Transfers', ret._rowid, ['Status'])).Status, 'and holds', JSON.stringify((await api.related('Transfers', ret._rowid, 'Detailed Operations', ['Lot/Serial Number', 'Quantity'])).map(x => [x['Lot/Serial Number'], x.Quantity])));

})();
