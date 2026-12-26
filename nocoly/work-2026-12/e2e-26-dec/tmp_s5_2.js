const B = T.from('E2E-SALES-01'), N = B.names, P = S.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
// what the red mark on a cell of a table asks for: go to the right until the mark is seen, then point at it
const marked = async (table, rx) => {
  const { loc } = await ems.item(table), row = loc.locator('[class*="control-val-"].row-0').first(), mark = loc.locator('.cellControlErrorStatus').first(); await row.waitFor({timeout: 8000}); await row.hover();
  const right = async () => { const t = await loc.boundingBox(); return t.x + t.width; }, seen = async () => { const b = await mark.boundingBox().catch(() => null); return !!b && b.x + 60 < await right(); };
  for (let i = 0; i < 20 && !(await mark.count() && await seen()); i++) { await ems.page.mouse.wheel(200, 0); await sleep(400); }
  if (!(await mark.count())) return 'no mark'; let s = [], all = [];
  for (let i = 0; i < 8 && !s.length; i++) { const b = await mark.boundingBox(); if (b) await ems.page.mouse.move(b.x + 30 + i, b.y + b.height / 2); await sleep(400); s = (await ems.page.getByText(rx).allInnerTexts()).map(x => x.trim()).filter(x => x && x.length < 120); if (!s.length) all = await ems.page.locator('[class*=ooltip]:visible, [class*=rrorTip]:visible').allInnerTexts(); }
  return s.join(' ') || 'other words: ' + all.join(' ');
};
await T.step(2, async c => {
  const id = T.need('dealerPrices');
  const wrong = async (label, v, rx) => {
    await ems.open('Pricelists', id); await ems.addRow('Rules', v); const r = await ems.save();
    try { c.refused(label, r, /fill in the record correctly/); c.eq(`${label}: the mark says`, await marked('Rules', rx), rx); } finally { await ems.discard(); }
  };
  await wrong('Fixed Price without a price', {'Min. Quantity': 5}, /Please fill in Fixed Price/);
  await wrong('Surcharge without Based on', {'Apply': 'Surcharge', 'Surcharge': 10, 'Based on': ''}, /Please fill in Based on/);
  await wrong('Discount 120', {'Apply': 'Discount', 'Discount': 120}, /\b100\b/);
  await wrong('End Date before Start Date', {'Fixed Price': 10, 'Start Date': T.day(5) + ' 00:00', 'End Date': T.day(1) + ' 00:00'}, /The end date should be after the start date\./);
  await wrong('Min. Margin above Max. Margin', {'Apply': 'Surcharge', 'Surcharge': 10, 'Based on': 'Cost', 'Min. Margin': 20, 'Max. Margin': 10}, /The minimum margin should be lower than the maximum margin\./);
  await wrong('Round off to -5', {'Apply': 'Discount', 'Discount': 5, 'Round off to': -5}, /The rounding method must be strictly positive\./);
  c.eq('rules of the list', (await api.related('Pricelists', id, 'Rules', ['Apply'])).length, 3);
}, {limit: 300});
