// ═══ part 1
S.names = {customer: T.name('Kopi Corner'), machine: T.name('Espresso machine'), pump: T.name('Water pump'), gasket: T.name('Gasket'), valve: T.name('Valve'), labour: T.name('Repair labour'), tag: T.name('Coffee machines')};
const fresh = async (ws, view) => {
  for (let i = 0; ; i++) { try { await ems.startNew(ws, view); break; } catch (e) { if (i >= 2 || !/no New button|Timeout/i.test(String(e.message))) throw e; await ems.idle(1500, 8000); } }
  await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000);
};
// a product has one active variant with its price and cost; keeps the variant's id
const oneVariant = async (c, key, want) => {
  const rows = await c.lines('Products', S[key], 'Variants', [want], {exact: true, secs: 60});
  const r = (await api.related('Products', S[key], 'Variants', ['Display Name']))[0]; S[key + 'V'] = r && r._rowid;
  await c.rec('Product Variants', T.need(key + 'V'), {'Active': 'on', 'Display Name': S.names[key]});
};
await T.step(1, async c => {
  const N = S.names;
  if (!S.customer) {
    await fresh('Contacts', 'Contacts');
    await ems.fill({'Name': N.customer, 'Country': 'Malaysia', 'Customer Payment Terms': '30 Days'});
    c.eq('Company (none, it is a company itself)', await ems.value('Company'), '');
    const r = await ems.submit(); c.saved('contact', r); S.customer = r.rowId;
  }
  await c.rec('Contacts', T.need('customer'), {'Name': N.customer, 'Country': 'Malaysia', 'Customer Payment Terms': '30 Days', 'Email': '', 'Company': '', 'Active': 'on'});
  await fresh('Repair Orders', 'Repair Orders');
  const back = await ems.fill({'Customer': N.customer}); c.eq('Customer offered on a new repair order', back['Customer'], new RegExp(N.customer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  await ems.cancelNew();
}, {limit: 180});
await T.step(2, async c => {
  const N = S.names, make = async (key, price, cost) => {
    if (!S[key]) {
      await fresh('Products', 'Products');
      c.eq(`${key}: Product Type on the new form`, await ems.value('Product Type'), 'Goods');       // already chosen: a second click would take it off
      const back = await ems.fill({'Name': N[key], 'Sales Price': price, 'Unit': 'Units', 'Cost': cost, 'Sales Taxes': '10% G'});
      c.eq(`${key}: tax chosen`, back['Sales Taxes'], '10% G');
      const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId;
    }
    await c.rec('Products', T.need(key), {'Name': N[key], 'Product Type': 'Goods', 'Sales Price': price, 'Unit': 'Units', 'Cost': cost, 'Sales Taxes': '10% G', 'Track Inventory': 'on', 'Active': 'on'});
    await oneVariant(c, key, {'Sales Price': price, 'Cost': cost, 'Unit': 'Units'});
  };
  await make('machine', 2500, 1500); await make('pump', 120, 70); await make('gasket', 15, 5); await make('valve', 45, 20);
}, {limit: 420});
await T.step(3, async c => {
  const N = S.names;
  if (!S.labour) {
    await fresh('Products', 'Products');
    await ems.fill({'Name': N.labour, 'Product Type': 'Service', 'Sales Price': 80, 'Unit': 'Hours', 'Sales Taxes': '8% S', 'Create on Order': 'Nothing'});
    const r = await ems.submit(); c.saved('labour', r); S.labour = r.rowId;
  }
  await c.rec('Products', T.need('labour'), {'Name': N.labour, 'Product Type': 'Service', 'Sales Price': 80, 'Unit': 'Hours', 'Sales Taxes': '8% S', 'Create on Order': 'Nothing', 'Active': 'on'});
  await oneVariant(c, 'labour', {'Sales Price': 80, 'Unit': 'Hours'});
}, {limit: 180});
