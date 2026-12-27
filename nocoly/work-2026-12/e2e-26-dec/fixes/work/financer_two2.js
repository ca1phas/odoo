const two = await ems.twin();
try {
  if (!S.dpOrder) { await ems.startNew(O, 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('click three')}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 3}); const r = await ems.submit(); S.dpOrder = r.rowId; await poll(() => api.get(O, S.dpOrder, ['Total']), v => num(v.Total) === 660); }
  if ((await status(O, S.dpOrder)) === 'Quotation') { await ems.open(O, S.dpOrder); await ems.press('Confirm'); await poll(() => status(O, S.dpOrder), v => v === 'Sales Order', 90); await sleep(8000); }
  await ems.open(O, S.dpOrder); log('buttons', (await ems.buttons()).map(b => b.name).join(', ')); await ems.press('Down Payment', {confirm: false});
  log('window', (await ems.page.locator('.hap-modal:visible, .mdModal:visible, .hap-drawer-content:visible').last().innerText()).replace(/\s+/g, ' ').slice(0, 500));
} finally { await two.page.close(); }
