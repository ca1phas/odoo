const MO = 'Manufacturing Orders', TR = 'Transfers', dr = 'TEST 26DEC MRP x4.1 Drawer', bo = 'TEST 26DEC MRP x4.1 Drawer Board';
await ems.startNew(TR, 'Receipts'); await ems.fill({'Operation Type': 'Shah Alam: Receipts', 'Source Document': 'TEST MRPY boards'}); await ems.idle(500, 4000); await ems.addRow('Operations', {'Product': bo, 'Demand': 12}); const rc = (await ems.submit()).rowId;
await sleep(4000); await ems.open(TR, rc); await ems.press('Mark as To Do'); for (let k = 0; k < 60 && (await api.get(TR, rc, ['Status'])).Status !== 'Ready'; k++) await sleep(2000); await ems.open(TR, rc); await ems.press('Validate'); for (let k = 0; k < 90 && (await api.get(TR, rc, ['Status'])).Status !== 'Done'; k++) await sleep(2000); log('boards ' + (await api.get(TR, rc, ['Status'])).Status);
for (let i = 1; i <= 5; i++) {
  await ems.startNew(MO, MO); await ems.fill({'Product': dr, 'Quantity To Produce': i, 'Source': 'TEST MRPY rush ' + i}); const id = (await ems.submit()).rowId; for (let k = 0; k < 40 && !(await api.related(MO, id, 'Components', ['Product'])).length; k++) await sleep(1500);
  await sleep(4000); await ems.open(MO, id); await ems.press('Confirm'); const t0 = Date.now(); let p; for (;;) { p = await ems.press('Produce All').catch(e => ({missing: String(e.message || e)})); if (!p.missing || Date.now() - t0 > 40000) break; await sleep(800); await ems.open(MO, id); } const t1 = Date.now(); let o;
  for (;;) { o = await api.get(MO, id, ['Reference', 'State', 'Quantity Producing']); if (o.State === 'Done' || Date.now() - t1 > 150000) break; await sleep(2000); }
  log(`rush ${i}: ${o.Reference} Produce All ${Math.round((t1 - t0) / 1000)} s after Confirm (${p.ok}) | ${o.State} ${o['Quantity Producing']} after ${Math.round((Date.now() - t1) / 1000)} s`);
}
return 'end';
