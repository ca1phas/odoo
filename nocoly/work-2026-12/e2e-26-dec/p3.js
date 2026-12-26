const C = T.from('E2E-MASTER-01').names, V = T.from('E2E-MASTER-02').names, N = S.names, full = `[${S.code}] ${N.shirt} (L, Blue)`;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const born = async (ws, id, table) => { for (let i = 0; i < 60; i++) { const r = await api.related(ws, id, table, []).catch(() => []); if (r.length) return r[0]._rowid; await sleep(1500); } };
const onHand = async id => { await ems.open('Product Variants', id); await ems.tab('Inventory'); return Number(String(await ems.value('On Hand')).replace(/[^\d.-]/g, '') || 0); };
await T.step(7, async c => {
  if (!S.po) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': V.ven, 'Vendor Reference': N.ref}); await sleep(2500);
    const ws = (await ems.item('Order Lines')).c.dataSource; await ems.addRow('Order Lines', {}); await ems.openRow('Order Lines', 1); const o = await Till.offers('Product', N.shirt, {ws});
    c.ok('offers the six variants, not the plain one', o.length === 6 && o.every(x => /\((S|M|L), (Red|Blue)\)/.test(String(x))), JSON.stringify(o).slice(0, 300));
    await ems.fill({'Product': full, 'Quantity': 4}, {ws}); await sleep(1500); await ems.closeRow(); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  await c.until('Purchase Orders', T.need('po'), {'Total': 52}, 90); await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Quantity': 4, 'Unit Price': 13}], {secs: 30});
  if (/^RFQ/.test((await api.get('Purchase Orders', S.po, ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); await press(c, 'Confirm Order'); }
  S.receipt = S.receipt || await born('Purchase Orders', S.po, 'Receipts'); await c.until('Transfers', T.need('receipt'), {'Status': /Ready|Done/}, 90);
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status === 'Ready') { await ems.open('Transfers', S.receipt); await press(c, 'Validate'); }
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 90);
  if (!S.so) { await c.until('Product Variants', S.lb, {'On Hand': 4}, 90); c.eq('On Hand on (L, Blue)', await onHand(S.lb), 4);
    const o = []; for (const id of S.others) o.push(Number((await api.get('Product Variants', id, ['On Hand']))['On Hand'] || 0)); c.ok('0 on the five others', o.every(x => x === 0), o.join()); }
}, {limit: 240});
await T.step(8, async c => {
  if (!S.so) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': C.co, 'Customer Reference': N.ref}); await sleep(2500); await ems.addRow('Order Lines', {'Product': full, 'Quantity': 2}); const r = await ems.submit(); c.saved('quotation', r); S.so = r.rowId; }
  await c.until('Orders', T.need('so'), {'Total': 74}, 90); await c.lines('Orders', S.so, 'Order Lines', [{'Product': /\(L, Blue\)$/, 'Quantity': 2, 'Unit Price': 37}], {secs: 30});
  if ((await api.get('Orders', S.so, ['Status'])).Status === 'Quotation') { await ems.open('Orders', S.so); await press(c, 'Confirm'); }
  S.delivery = S.delivery || await born('Orders', S.so, 'Deliveries'); await c.until('Transfers', T.need('delivery'), {'Status': /Ready|Done/}, 90);
  if ((await api.get('Transfers', S.delivery, ['Status'])).Status === 'Ready') { await ems.open('Transfers', S.delivery); await press(c, 'Validate'); }
  await c.until('Product Variants', S.lb, {'On Hand': 2}, 90); await c.until('Products', S.shirt, {'Sold': 2}, 90);
  // Odoo shows Sold on each variant; the flow reads it there
  await ems.open('Product Variants', S.lb); const t = await page.locator('.recordInfoForm, .customFieldsContainer, body').first().innerText(); c.ok('the variant shows Sold 2', /(^|\n)\s*Sold\s*\n[^\n]*\b2(\.00)?\b/.test(t), 'no Sold on the variant');
}, {limit: 240});
