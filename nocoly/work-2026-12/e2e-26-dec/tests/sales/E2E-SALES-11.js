// ═══ part 1
const B = T.from('E2E-SALES-01'), N = B.names, ref = T.name('change'); const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, zero = x => num(x) === 0;
const born = async (ws, id, table) => { let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !r.length; await sleep(1500)) r = await api.related(ws, id, table, []); return r[0]?._rowid; };
const lineNo = async p => { let i = -1; for (const t0 = Date.now(); Date.now() - t0 < 30000 && i < 0; await sleep(1000)) i = (await ems.rows('Order Lines')).findIndex(r => r.Product === p); return i + 1; };
const setQty = async (c, p, q) => { await ems.open('Orders', S.order); c.saved(`${p} to ${q}`, await ems.editRow('Order Lines', await lineNo(p), {'Quantity': q})); };
await T.step(1, async c => {
  S.held0 = S.held0 ?? num((await api.get('Stock', B.deskStock, ['Reserved'])).Reserved);
  if (!S.order) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': ref}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 4}); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
  await c.until('Orders', S.order, {'Total': 2200}, 60);
  if ((await api.get('Orders', S.order, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.order); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Orders', S.order, {'Status': 'Sales Order'}, 90); S.del = S.del || await born('Orders', S.order, 'Deliveries'); await c.until('Transfers', S.del, {'Status': 'Ready'}, 90);
  await setQty(c, N.desk, 6);
  await c.lines('Transfers', S.del, 'Operations', [{'Product': N.desk, 'Demand': 6, 'Quantity': 6}], {secs: 90});
  c.eq('deliveries of the order', (await api.related('Orders', S.order, 'Deliveries', [])).length, 1);
}, {limit: 300});
await T.step(2, async c => {
  await setQty(c, N.desk, 3); await c.lines('Transfers', S.del, 'Operations', [{'Product': N.desk, 'Demand': 3, 'Quantity': 3}], {secs: 90});
  await ems.open('Orders', S.order); if (!(await api.related('Orders', S.order, 'Order Lines', ['Product'])).some(r => String(r.Product).includes(N.chair))) c.saved('chair line', await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 2}));
  await c.lines('Transfers', S.del, 'Operations', [{'Product': N.desk, 'Demand': 3, 'Quantity': 3}, {'Product': N.chair, 'Demand': 2, 'Quantity': 2}], {secs: 90});
  await c.until('Orders', S.order, {'Untaxed Amount': 1740, 'Tax': 174, 'Total': 1914}, 60);
  c.eq('deliveries of the order', (await api.related('Orders', S.order, 'Deliveries', [])).length, 1);
}, {limit: 300});
await T.step(3, async c => {
  await ems.open('Orders', S.order); const n = await lineNo(N.chair);
  const {loc} = await ems.item('Order Lines'), h = (await ems.rowHeads('Order Lines')).nth(n - 1); await h.hover(); let menu = [];
  if (await h.locator('.moreOperate').count()) { await h.locator('.moreOperate').click(); await sleep(900); menu = (await page.locator('.hap-dropdown:visible li[role=menuitem], .hap-dropdown:visible .MenuItem, .ming.Menu:visible .MenuItem').allInnerTexts()).map(x => x.trim()).filter(Boolean); await page.mouse.click(700, 12); }
  c.ok('the line offers no Delete or Unlink', !menu.some(x => /^(Delete|Unlink|Remove)/i.test(x)), menu.join(', ') || 'no menu');
  for (const f of ['Customer', 'Pricelist', 'Warehouse']) { const s = await ems.state(f); c.ok(`${f} closed`, s.readonly, JSON.stringify(s)); }
  await ems.openRow('Order Lines', await lineNo(N.desk)); const st = {}; for (const f of ['Product', 'Unit', 'Quantity', 'Unit Price']) st[f] = await ems.state(f, {ws: 'Order Lines'});
  c.ok('Product closed', st.Product.readonly, JSON.stringify(st.Product)); c.ok('Unit closed', st.Unit.readonly, JSON.stringify(st.Unit)); c.ok('Quantity open', !st.Quantity.readonly, JSON.stringify(st.Quantity)); c.ok('Unit Price open', !st['Unit Price'].readonly, JSON.stringify(st['Unit Price']));
  await ems.shot('11-line'); await ems.open('Orders', S.order);
});
