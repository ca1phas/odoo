S.names = {dealerPrices: T.name('Dealer prices'), vipPrices: T.name('VIP prices'), loopA: T.name('Loop A'), loopB: T.name('Loop B')};
const B = T.from('E2E-SALES-01'), N = B.names, P = S.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, none = x => figure(x) === 0;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const R = {ws: 'Price Rules'}, shows = async list => { const o = {}; for (const f of list) o[f] = await ems.visible(f, R); return o; };
await T.step(1, async c => {
  if (!S.dealerPrices) {
    await fresh('Pricelists', 'Pricelists'); await ems.fill({'Pricelist Name': P.dealerPrices}); c.saw('Currency MYR: the form says "Leave it empty for ringgit", so it stays empty');
    // Fixed Price is chosen already in a new rule (choosing it again would empty the round button)
    await ems.addRow('Rules', {'Apply': 'Discount', 'Discount': 5, 'Category': N.furniture});
    await ems.addRow('Rules', {'Product': N.chair, 'Min. Quantity': 10, 'Fixed Price': 100});
    await ems.addRow('Rules', {'Product': N.desk, 'Fixed Price': 450, 'Start Date': T.day(-1) + ' 00:00', 'End Date': T.day(10) + ' 23:59'});
    await ems.openRow('Rules', 1); const a = await shows(['Discount', 'Other Pricelist', 'Fixed Price', 'Surcharge', 'Based on', 'Round off to', 'Extra Fee']), p = await ems.state('Product', R); await ems.closeRow();
    c.ok('a discount shows Discount and not Fixed Price, Surcharge or Based on', a.Discount && !a['Fixed Price'] && !a.Surcharge && !a['Based on'], JSON.stringify(a)); c.ok('Category closes Product', !p.shown || p.readonly, JSON.stringify(p).slice(0, 140));
    await ems.openRow('Rules', 2); const b = await shows(['Fixed Price', 'Discount', 'Other Pricelist', 'Surcharge', 'Based on', 'Round off to', 'Extra Fee', 'Min. Margin']); await ems.closeRow();
    c.ok('a fixed price shows Fixed Price only', b['Fixed Price'] && Object.entries(b).every(([k, v]) => k === 'Fixed Price' || !v), JSON.stringify(b));
    const r = await ems.submit(); c.saved('price list', r); S.dealerPrices = r.rowId;
  }
  await c.until('Pricelists', T.need('dealerPrices'), {'Pricelist Name': P.dealerPrices, 'Status': 'OK', 'Currency': ''}, 30);
  await c.lines('Pricelists', S.dealerPrices, 'Rules', [
    {'Applied On': new RegExp(N.furniture), 'Apply': 'Discount', 'Discount': 5, 'Fixed Price': none},
    {'Applied On': new RegExp(N.chair), 'Apply': 'Fixed Price', 'Fixed Price': 100, 'Min. Quantity': 10},
    {'Applied On': new RegExp(N.desk), 'Apply': 'Fixed Price', 'Fixed Price': 450, 'Start Date': T.day(-1), 'End Date': T.day(10)}], {secs: 30});
}, {limit: 200});
await T.step(3, async c => {
  if (!S.vipPrices) {
    await fresh('Pricelists', 'Pricelists'); await ems.fill({'Pricelist Name': P.vipPrices});
    await ems.addRow('Rules', {'Apply': 'Discount', 'Discount': 10, 'Other Pricelist': P.dealerPrices});
    await ems.addRow('Rules', {'Product': N.chair, 'Apply': 'Surcharge', 'Surcharge': 30, 'Based on': 'Cost', 'Round off to': 5, 'Extra Fee': 1.5});
    const r = await ems.submit(); c.saved('price list', r); S.vipPrices = r.rowId;
  }
  await c.until('Pricelists', T.need('vipPrices'), {'Pricelist Name': P.vipPrices, 'Status': 'OK', 'Currency': ''}, 30);
  await c.lines('Pricelists', S.vipPrices, 'Rules', [{'Applied On': /all/i, 'Apply': 'Discount', 'Discount': 10, 'Other Pricelist': P.dealerPrices}, {'Applied On': new RegExp(N.chair), 'Apply': 'Surcharge', 'Surcharge': 30, 'Based on': 'Cost', 'Round off to': 5, 'Extra Fee': 1.5}], {secs: 30});
}, {limit: 200});
