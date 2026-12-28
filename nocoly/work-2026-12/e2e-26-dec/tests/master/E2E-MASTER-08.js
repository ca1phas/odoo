// ═══ part 1
S.names = S.names || {inst: T.name('installation'), sample: T.name('sample'), parking: T.name('parking'), freight: T.name('freight'), gift: T.name('gift set'), pick: T.name('pick one'), box: T.name('gift box'), ref: T.name('installation job')}; const N = S.names, C = T.from('E2E-MASTER-01').names;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const vis = async f => { try { return await ems.visible(f); } catch (e) { return false; } };
const hasTab = async t => { try { await ems.tab(t); return true; } catch (e) { return false; } };
await T.step(1, async c => {
  if (!S.inst) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.inst, 'Product Type': 'Service', 'Sales': 'on', 'Unit': 'Hours', 'Sales Price': 120, 'Sales Taxes': '8% S'});
    c.ok('no tab Inventory', !(await hasTab('Inventory')), 'tab'); await hasTab('General Information');
    for (const f of ['Track Service', 'Create on Order']) c.ok(f + ' on the form', await vis(f), 'hidden');
    for (const [v, p, t] of [['Task', true, false], ['Project', false, true], ['Nothing', false, false]]) { await ems.fill({'Create on Order': v}); await sleep(1200); const a = await vis('Project'), b = await vis('Project Template'); c.ok(v + ': Project ' + p + ', Template ' + t, a === p && b === t, `Project=${a} Template=${b}`); }
    const r = await ems.submit(); c.saved('service', r); S.inst = r.rowId; }
  await c.until('Products', T.need('inst'), {'Track Inventory': v => !v || /^(0|off|false)$/i.test(String(v))}, 45);
  const l = await c.lines('Products', S.inst, 'Variants', [{'Product': N.inst}], {secs: 60});
});
await T.step(2, async c => {
  const d = T.from('E2E-MASTER-01').dlv;
  if (d && !(await api.get('Contacts', d, ['Country'])).Country) { c.saved('country on the delivery address (B1)', await ems.edit('Contacts', d, {'Country': 'Malaysia'})); await sleep(5000); }
  if (!S.so) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': C.co, 'Customer Reference': N.ref}); await sleep(2000); await ems.addRow('Order Lines', {'Product': N.inst, 'Quantity': 2}); const r = await ems.submit(); c.saved('quotation', r); S.so = r.rowId; }
  await c.until('Orders', T.need('so'), {'Untaxed Amount': 240, 'Tax': 19.2, 'Total': 259.2}, 75);
  if ((await api.get('Orders', S.so, ['Status'])).Status === 'Quotation') { await ems.open('Orders', S.so); await press(c, 'Confirm'); }
  await c.until('Orders', S.so, {'Status': 'Sales Order', 'Delivery Status': /^Not Delivered$/, 'Invoice Status': /^To Invoice$/}, 90);
  c.saw('the flow expected Delivery Status Nothing to Deliver, but OWNER-DECISIONS.md says services count: Not Delivered until the service is marked done');
  c.eq('deliveries', (await api.related('Orders', S.so, 'Deliveries', [])).length, 0);
  if (!S.inv) { await ems.open('Orders', S.so); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.inv = (await poll(async () => await api.related('Orders', S.so, 'Invoices', [])))[0]._rowid; }
  await c.until('Invoices', S.inv, {'Status': /Draft|Posted/, 'Total': 259.2}, 90);
  if ((await api.get('Invoices', S.inv, ['Status'])).Status === 'Draft') { await ems.open('Invoices', S.inv); await press(c, 'Confirm'); }
  await c.until('Invoices', S.inv, {'Status': 'Posted', 'Total': 259.2}, 90);
  await c.until('Orders', S.so, {'Invoice Status': /Fully Invoiced/i}, 90);
}, {limit: 240});

// ═══ part 2
const N = S.names;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const vis = async f => { try { return await ems.visible(f); } catch (e) { return false; } };
const hasTab = async t => { try { await ems.tab(t); return true; } catch (e) { return false; } };
const days = ['Expiration Date', 'Best Before Date', 'Removal Date', 'Alert Date'];
const all = async list => { const o = []; for (const f of list) o.push(await vis(f)); return o; };
const yes = v => /^(1|on|true|yes)$/i.test(String(v)), off = v => !v || /^(0|off|false)$/i.test(String(v));
await T.step(3, async c => {
  if (!S.sample) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.sample, 'Unit': 'Units'}); await ems.tab('Inventory'); await ems.fill({'Tracking': 'By Lots'}); await sleep(1000); await ems.fill({'Use Expiration Date': 'on'}); await sleep(1500);
    const v = await all(days); c.ok('four day fields appear', v.every(x => x), v.join()); const r = await ems.submit(); c.saved('sample', r); S.sample = r.rowId; }
  await c.until('Products', T.need('sample'), {'Tracking': 'By Lots', 'Use Expiration Date': yes}, 45);
  await ems.open('Products', S.sample); await ems.tab('Inventory'); await ems.fill({'Track Inventory': 'off'}); await sleep(1500);
  const names = ['Use Expiration Date', ...days, 'On Hand', 'Forecasted']; const v = await all(names); c.ok('expiry, On Hand and Forecasted leave the form', v.every(x => !x), names.filter((n, i) => v[i]).join() || 'none shown');
  c.saved('untracked', await ems.save());
  await c.until('Products', S.sample, {'Tracking': 'No Tracking', 'Track Inventory': off}, 90);
});
await T.step(4, async c => {
  const listed = async () => { await page.reload({waitUntil: 'domcontentloaded', timeout: 60000}); await sleep(3000); await ems.list('Products', 'Expense Categories'); const r = await ems.listRows(N.parking); await sleep(1500); return JSON.stringify(r).includes(N.parking); };
  const tick = async (f) => { await ems.tab(f === 'Purchase' || f === 'Expenses' || f === 'Sales' ? 'General Information' : 'x').catch(() => {}); };
  if (!S.parking) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.parking, 'Product Type': 'Service', 'Unit': 'Units', 'Cost': 0, 'Sales': 'off', 'Purchase': 'off', 'Expenses': 'on'}); await sleep(1500);
    c.ok('no tab Sales', !(await hasTab('Sales')), 'tab'); await hasTab('General Information'); c.ok('no Invoicing Policy', !(await vis('Invoicing Policy')), 'shown');
    const r = await ems.submit(); c.saved('expense product', r); S.parking = r.rowId; }
  await c.until('Products', T.need('parking'), {'Purchase': yes, 'Expenses': yes}, 90);
  await ems.open('Products', S.parking); const names = ['Re-Invoice Costs', 'Sales Price Limit', 'Expense Limits']; c.ok('Re-Invoice Costs on the form', await vis('Re-Invoice Costs'), 'hidden');
  const body = await page.locator('body').innerText(); c.ok('Expense Limits on the form', /Expense Limit/i.test(body), 'not found'); await ems.discard().catch(() => {});
  c.ok('listed under Expense Categories', await listed(), 'not listed');
  await ems.open('Products', S.parking); await ems.fill({'Purchase': 'off'}); c.saved('purchase unticked', await ems.save());
  await c.until('Products', S.parking, {'Expenses': off, 'Purchase': off}, 90); c.ok('left the list', !(await listed()), 'still listed');
  await ems.open('Products', S.parking); await ems.fill({'Expenses': 'on'}); c.saved('expenses ticked', await ems.save());
  await c.until('Products', S.parking, {'Purchase': yes, 'Expenses': yes}, 90); c.ok('in the list again', await listed(), 'not listed');
}, {limit: 240});
await T.step(5, async c => {
  const f3 = ['Is a Landed Cost', 'Default Split Method', 'Apply Landed Cost On'];
  if (!S.freight) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.freight, 'Product Type': 'Service', 'Purchase': 'on'}); await ems.tab('Accounting'); await ems.fill({'Is a Landed Cost': 'on'}); await sleep(1500);
    const v = await all(f3.slice(1)); c.ok('split method and apply-on appear', v.every(x => x), v.join()); c.eq('split method', await ems.value('Default Split Method'), 'Equal'); const r = await ems.submit(); c.saved('freight', r); S.freight = r.rowId; }
  await c.until('Products', T.need('freight'), {'Is a Landed Cost': yes, 'Default Split Method': 'Equal'}, 45);
  await ems.open('Products', T.from('E2E-MASTER-04').candle); await ems.tab('Accounting'); const v = await all(f3); c.ok('none of the three on goods', v.every(x => !x), f3.filter((n, i) => v[i]).join() || 'none'); await ems.discard().catch(() => {});
});

// ═══ part 3
const N = S.names, A = T.from('E2E-MASTER-03'), B = T.from('E2E-MASTER-04'), jar = `[${A.code}] ${A.names.jar}`, candle = `[${B.code}] ${B.names.candle}`;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const vis = async f => { try { return await ems.visible(f); } catch (e) { return false; } };
const hasTab = async t => { try { await ems.tab(t); return true; } catch (e) { return false; } };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
await T.step(6, async c => {
  if (!S.gift) {
    await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.gift, 'Product Type': 'Combo', 'Sales Price': 26}); await sleep(1000);
    const r0 = await ems.submit(); c.refused('combo without choices', r0, /Combo Choices/i); await ems.cancelNew();
    if (!S.pick) { await ems.startNew('Product Combos', 'All'); await ems.fill({'Combo Choice Name': N.pick}); await ems.addRow('Combo Items', {'Product Variant': jar}); await ems.addRow('Combo Items', {'Product Variant': candle});
      ems.pickWait = 6000; let said = ''; try { await ems.addRow('Combo Items', {'Product Variant': N.parking}); said = 'it was chosen'; } catch (e) { said = e.message.slice(0, 250); }
      c.ok('parking is not offered', /does not offer/.test(said), said); ems.pickWait = 25000; await ems.page.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(1000);
      await ems.page.locator('button:visible, .Button:visible').filter({hasText: /^\s*Discard\s*$/}).last().click({timeout: 4000}).catch(() => {}); await sleep(1000);
      const r = await ems.submit(); c.saved('combo choice', r); S.pick = r.rowId; }
    await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.gift, 'Product Type': 'Combo', 'Sales Price': 26, 'Combo Choices': N.pick}); await sleep(1000);
    const shown = []; for (const f of ['Purchase', 'Sales Taxes', 'Purchase Taxes', 'Invoicing Policy']) if (await vis(f)) shown.push(f); if (await hasTab('Attributes & Variants')) shown.push('tab Attributes & Variants'); c.ok('not on the form of a combo', !shown.length, shown.join() || 'none');
    const r = await ems.submit(); c.saved('gift set', r); S.gift = r.rowId; }
  await c.until('Products', T.need('gift'), {'Product Type': 'Combo', 'Combo Choices': new RegExp(N.pick)}, 45);
}, {limit: 240});
await T.step(7, async c => {
  const btn = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name).includes('Compute Cost from Bill');
  if (!S.box) { const r = await ems.create('Products', {'Name': N.box, 'Sales': 'on', 'Unit': 'Units', 'Sales Price': 40, 'Cost': 0}, 'Products'); c.saved('gift box', r); S.box = r.rowId; }
  const l = await c.lines('Products', T.need('box'), 'Variants', [{'Product': N.box}], {secs: 60}); S.boxV = l[0]._rowid;
  if (!S.bom) { await ems.open('Products', S.box); c.ok('button not there before the bill', !(await btn()), 'there'); await ems.discard().catch(() => {});
    await ems.startNew('Bills of Materials', 'Bills of Materials'); await ems.fill({'Product': N.box, 'Quantity': 1}); await ems.addRow('Components', {'Component': jar, 'Quantity': 1}); await ems.addRow('Components', {'Component': candle, 'Quantity': 2}); const r = await ems.submit(); c.saved('bill of materials', r); S.bom = r.rowId; }
  const jv = await api.get('Products', T.from('E2E-MASTER-03').jar, ['Cost']); const cv = await api.get('Products', T.from('E2E-MASTER-04').candle, ['Cost']); const want = Math.round((num(jv.Cost) + 2 * num(cv.Cost)) * 100) / 100; c.saw(`jar ${jv.Cost}, candle ${cv.Cost}, want ${want}`);
  await sleep(6000); await ems.open('Products', S.box); c.ok('button there now', await poll(async () => { if (await btn()) return true; await ems.reload(); return false; }, v => v, 45), 'missing');
  const p0 = await ems.press('Compute Cost from Bill', {confirm: false}); c.ok('it asks first', /cost of the product is replaced/i.test(await page.locator('body').innerText()), JSON.stringify(p0).slice(0, 250)); await page.locator('button:visible, .Button:visible').filter({hasText: /^\s*Compute\s*$/}).last().click(); await sleep(1500);
  await c.until('Products', S.box, {'Cost': want}, 90); await c.until('Product Variants', S.boxV, {'Cost': want}, 60);
}, {limit: 240});
