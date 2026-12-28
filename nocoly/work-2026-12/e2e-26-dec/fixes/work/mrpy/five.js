const MO = 'Manufacturing Orders', cab = 'TEST 26DEC MRP x4.1 Cabinet', dr = 'TEST 26DEC MRP x4.1 Drawer', out = [];
const v = (await api.find('Product Variants', dr, ['Display Name', 'Product'])).filter(r => (r['Display Name'] || r.Product || '').trim() === dr)[0];
const of = () => api.find(MO, '', ['Reference', 'Quantity To Produce', 'Source', 'Made For', 'State'], {where: {'Product': v._rowid}, pageSize: 50});
for (let i = 1; i <= 5; i++) {
  const had = new Set((await of()).map(r => r._rowid)); await ems.startNew(MO, MO); await ems.fill({'Product': cab, 'Quantity To Produce': i % 2 ? 1 : 2, 'Source': 'TEST MRPY proof ' + i}); const r = await ems.submit(); const id = r.rowId;
  for (let k = 0; k < 40; k++) { if ((await api.related(MO, id, 'Components', ['Product'])).length === 2) break; await sleep(1500); }
  await sleep(3000); await ems.open(MO, id); const p = await ems.press('Confirm'); const t0 = Date.now(); const no = (await api.get(MO, id, ['Reference'])).Reference; let n = null;
  while (Date.now() - t0 < 170000) { n = (await of()).find(x => !had.has(x._rowid)); if (n) break; await sleep(2500); }
  await sleep(6000); if (n) n = await api.get(MO, n._rowid, ['Reference', 'Quantity To Produce', 'Source', 'Made For', 'State']); const sub = (await api.related(MO, id, 'Sub-Assemblies', ['Reference'])).map(x => x.Reference);
  log(`try ${i}: ${no} confirmed ${p.ok} | drawers ${n ? n.Reference + ' x' + n['Quantity To Produce'] + ' | Source ' + n.Source + ' | Made For ' + n['Made For'] : 'NONE'} | Sub-Assemblies ${sub} | after ${Math.round((Date.now() - t0) / 1000)} s | ${n && n['Made For'] === no && sub.includes(n.Reference) ? 'RIGHT' : 'WRONG'}`);
  for (const x of [n && n._rowid, id]) if (x) { try { await ems.open(MO, x); await ems.press('Cancel'); await sleep(2500); } catch (e) { log('cancel: ' + String(e.message || e).slice(0, 120)); } }
}
return 'end';
