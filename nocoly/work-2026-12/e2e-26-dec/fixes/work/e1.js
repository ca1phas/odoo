const PO = 'Purchase Orders', RFQ = 'Requests for Quotation';
if (!M.pap) { const r = await ems.create('Products', {'Name': NM('paper'), 'Product Type': 'Service', 'Purchase': 'on', 'Cost': 100, 'Unit': 'Units', 'Purchase Taxes': '8% S', 'Control Policy': 'On ordered quantities'}, 'Products'); if (!r.rowId) { log('product', JSON.stringify(r).slice(0, 300)); return; } M.pap = r.rowId; keep(); await poll(() => api.related('Products', M.pap, 'Variants', []), x => x.length, 60); }
const two = await ems.twin();
try {
  const q = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'].filter(k => !M[k]); const make = async e => { while (q.length) { const k = q.shift(); await e.startNew(PO, RFQ); await e.fill({'Vendor': NM('Klang Trading')}); await e.addRow('Order Lines', {'Product': NM('paper'), 'Quantity': 1}); const r = await e.submit(); if (r.rowId) { M[k] = r.rowId; keep(); } else log(k, JSON.stringify(r).slice(0, 200)); } };
  await Promise.all([make(ems), make(two)]); log('requests', ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'].filter(k => M[k]).length); await sleep(8000);
  const st = async k => (await api.get(PO, M[k], ['Status', 'Number', 'Total'])), show = async () => (await Promise.all(['r1', 'r2', 'r3', 'r4', 'r5', 'r6'].map(async k => { const g = await st(k).catch(() => ({})); return `${k} ${g.Number} ${g.Status} ${num(g.Total)}`; }))).join(' | ');
  if (!M.merged) { const go = async (e, a, b) => { await e.list(PO, RFQ); await e.listRows(NM('Klang')); const n = await tick([M[a], M[b]], e); return [e, n]; };
    const [[, n1], [, n2]] = [await go(ems, 'r1', 'r2'), await go(two, 'r3', 'r4')]; const t = Date.now(); const w = await Promise.all([above('Merge', ems), above('Merge', two)]); log('ticked', n1, n2, '| two selections at once', w.map(x => x.window.slice(0, 60)).join(' / ')); await sleep(9000);
    const [, n3] = await go(ems, 'r5', 'r6'); const x = await twice(ems, async () => { const r = await above('Merge'); await sleep(2500); return r; }); log('ticked', n3, '| one selection twice:', (x.got || []).join(' / ')); await sleep(9000); M.merged = 1; keep(); }
  log(await show());
} finally { await two.page.close(); }
