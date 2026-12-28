// ═══ part 1
S.names = {customer: T.name('Kopi Corner'), machine: T.name('Espresso machine'), pump: T.name('Water pump'), gasket: T.name('Gasket'), valve: T.name('Valve'), labour: T.name('Repair labour'), tag: T.name('Coffee machines')};
const fresh = async (ws, view) => {
  for (let i = 0; ; i++) { try { await ems.startNew(ws, view); break; } catch (e) { if (i >= 2 || !/no New button|Timeout/i.test(String(e.message))) throw e; await ems.idle(1500, 8000); } }
  await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000);
};
const chosen = async f => (await (await ems.item(f)).loc.locator('.hap-radio-wrapper-checked').allInnerTexts()).map(x => x.trim()).join(', ');   // what a row of round buttons says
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
      c.eq(`${key}: Product Type on the new form`, await chosen('Product Type'), 'Goods');           // already chosen: a second click would take it off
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

// ═══ part 2
const fresh = async (ws, view) => {
  for (let i = 0; ; i++) { try { await ems.startNew(ws, view); break; } catch (e) { if (i >= 2 || !/no New button|Timeout/i.test(String(e.message))) throw e; await ems.idle(1500, 8000); } }
  await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000);
};
await T.step(4, async c => {
  const N = S.names, first = async (key, qty) => {
    if (!S[key + 'Q']) {
      await fresh('Stock', 'Stock');
      const back = await ems.fill({'Product': N[key], 'Location': 'WH/Stock', 'Counted': qty}); c.eq(`${key}: location chosen`, back['Location'], 'WH/Stock');
      const r = await ems.submit(); c.saved(`stock line ${key}`, r); S[key + 'Q'] = r.rowId;
    }
    if (Number((await api.get('Stock', T.need(key + 'Q'), ['On Hand']))['On Hand'] || 0) !== qty) {
      await ems.open('Stock', S[key + 'Q']); const p = await ems.press('Apply');
      c.ok(`${key}: Apply gives no error`, !(p.errors || []).length, `${p.errors || ''} ${p.messages || ''}`);
    }
    await c.until('Stock', S[key + 'Q'], {'Product': N[key], 'Location': 'WH/Stock', 'On Hand': qty, 'Reserved': 0, 'Free To Use': qty}, 90);
  };
  await first('machine', 20); await first('pump', 40); await first('gasket', 100); await first('valve', 40);
  for (const [key, qty] of [['machine', 20], ['pump', 40], ['gasket', 100], ['valve', 40]]) await c.until('Products', S[key], {'On Hand': qty}, 90);
}, {limit: 420});
await T.step(5, async c => {
  const N = S.names;
  if (!S.tag) { await fresh('Repair Tags', 'All'); await ems.fill({'Tag Name': N.tag}); const r = await ems.submit(); c.saved('tag', r); S.tag = r.rowId; }
  await fresh('Repair Tags', 'All'); await ems.fill({'Tag Name': N.tag}); const r = await ems.submit();
  c.refused('a second tag with the same name', r, /exist|already|once|same|duplicate|unique/i); await ems.cancelNew();
  c.eq('tags with this name', (await api.find('Repair Tags', N.tag, ['Tag Name'], {where: {'Tag Name': N.tag}})).length, 1);
}, {limit: 180});

// ═══ part 3
const fresh = async (ws, view) => {
  for (let i = 0; ; i++) { try { await ems.startNew(ws, view); break; } catch (e) { if (i >= 2 || !/no New button|Timeout/i.test(String(e.message))) throw e; await ems.idle(1500, 8000); } }
  await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000);
};
const formOpen = async () => (await ems.page.locator('.workSheetNewRecord:visible').count()) > 0;
const newRepair = async () => { if (await formOpen()) return; await fresh('Repair Orders', 'Repair Orders'); await ems.fill({'Product to Repair': S.names.machine}); };
// what a choice list offers for a word: types it again until the list holds only names with that word, or says that nothing matches
const offers = async (field, word, opts = {}) => {
  await ems.closePop(); const {loc} = await ems.item(field, opts); await loc.scrollIntoViewIfNeeded().catch(() => {});
  const sel = loc.locator('.hap-select').first(), size = await sel.boundingBox(), inp = sel.locator('input').first(), low = word.toLowerCase(); let texts = [], all = '';
  await sel.click({position: {x: size.width - 60, y: size.height / 2}}); await sleep(900);                       // not on the chosen name: that opens its record
  for (let turn = 0; turn < 5; turn++) {
    if (turn) { await inp.fill(''); await sleep(900); } await inp.fill(word);
    for (const t0 = Date.now(); Date.now() - t0 < 4500;) {
      await sleep(600); const pop = ems.menuPop(); all = (await pop.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
      texts = await pop.locator('.RelateRecordListItem').evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim())).catch(() => []);
      if (/No matching results/i.test(all) || (texts.length && texts.every(t => t.toLowerCase().includes(low)) && (word || Date.now() - t0 > 2000))) { await ems.closePop(); return texts; }
    }
  }
  await ems.closePop(); return ['?? the list never answered to the word: ' + all.slice(0, 160)];
};
await T.step(6, async c => {
  if (await formOpen()) await ems.cancelNew();
  await fresh('Repair Orders', 'Repair Orders');
  const v = await ems.values(['Status', 'Product Quantity', 'Scheduled Date', 'Responsible', 'Priority', 'Operation Type', 'Location']);
  c.eq('Status', v['Status'], 'New'); c.eq('Product Quantity', v['Product Quantity'], 1); c.eq('Responsible', v['Responsible'], /Boon Hong Chai/); c.eq('Priority', v['Priority'], 'Normal');
  c.eq('Operation Type', v['Operation Type'], 'Shah Alam: Repairs'); c.eq('Location', v['Location'], 'WH/Stock');
  const m = /(\d+)\/(\d+)\/(\d+) (\d+):(\d+):(\d+) (AM|PM)/.exec(v['Scheduled Date'] || ''), at = m && Date.UTC(+m[3], +m[2] - 1, +m[1], (+m[4] % 12) + (m[7] === 'PM' ? 12 : 0), +m[5], +m[6]) - 8 * 3600e3;
  c.ok('Scheduled Date is now', !!m && Math.abs(Date.now() - at) < 10 * 60e3, v['Scheduled Date']);
  await ems.fill({'Product to Repair': S.names.machine}); c.eq('Unit after the machine is chosen', await ems.value('Unit'), 'Units');
}, {limit: 150});
await T.step(7, async c => {
  const N = S.names; if (await formOpen()) await ems.cancelNew(); await newRepair();
  const types = (await api.find('Operation Types', '', ['Operation Type', 'Type of Operation'], {where: {'Type of Operation': 'Repair'}})).map(x => x['Operation Type']);
  const seen = await offers('Operation Type', ''); c.ok('Operation Type offers the repair types only', seen.length > 0 && seen.every(x => types.includes(x)), `${seen.join(' | ')} (repair types: ${types.join(' | ')})`);
  c.eq('Operation Type, looking for a receipt type', (await offers('Operation Type', 'Shah Alam: Receipts')).length, 0);
  const y = await offers('Product to Repair', N.valve), p = await offers('Product to Repair', N.labour); c.ok('Product to Repair offers the valve', y.includes(N.valve), y); c.ok('Product to Repair does not offer the labour', !p.length, p);
  for (const [table, ws, yes, no] of [['Parts', 'Repair Parts', N.valve, N.labour], ['Services', 'Repair Services', N.labour, N.valve]]) {
    const {loc} = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); await loc.locator('.addRowByLine').first().click(); await sleep(600); await ems.openRow(table, 'last');
    const col = table === 'Parts' ? 'Product' : 'Service', a = await offers(col, yes, {ws}), b = await offers(col, no, {ws});
    c.ok(`${table} offers ${yes.split(' ').slice(-2).join(' ')}`, a.includes(yes), a); c.ok(`${table} does not offer ${no.split(' ').slice(-2).join(' ')}`, !b.length, b);
    await ems.closeRow(); await ems.deleteRow(table, 1);
  }
}, {limit: 200});
// what a choice box holds (ems.value gives the field's hint when the box is empty)
const picked = async f => ((await (await ems.item(f)).loc.locator('.hap-select').first().innerText()) || '').replace(/\s+/g, ' ').trim();
await T.step(8, async c => {
  const count = async () => (await api.find('Repair Orders', '', ['Repair Reference'], {where: {'Product to Repair': T.need('machineV')}})).length, before = await count();
  if (await formOpen()) await ems.cancelNew(); await newRepair();
  c.eq('Location before', await picked('Location'), 'WH/Stock');
  await ems.fill({'Operation Type': ''}); await ems.idle(1200, 6000); await sleep(1500);                     // emptying the type empties the location too, a moment later
  if (await picked('Location')) await ems.fill({'Location': ''});
  c.eq('Operation Type is empty now', await picked('Operation Type'), ''); c.eq('Location is empty now', await picked('Location'), '');
  const r = await ems.submit(); const said = [...(r.errors || []), ...(r.messages || [])].join(' · ');
  c.refused('without operation type and location', r, /Operation Type/i); c.has('Location is asked for too', said, 'Location');
  await ems.cancelNew(); c.eq('the form is closed', await formOpen(), false);
  c.eq('repair orders of this machine, before and after', await count(), before);
}, {limit: 150});
