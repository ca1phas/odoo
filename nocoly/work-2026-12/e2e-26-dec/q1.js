const P = T.from('E2E-MASTER-05'), N = P.names, V = T.from('E2E-MASTER-02').names; S.shirt = P.shirt; S.size = P.size; S.colour = P.colour; S.ref = S.ref || T.name('range change');
const vars = async () => { const v = await api.find('Product Variants', '', ['Variant Values', 'Active'], {where: {'Product': S.shirt}}); const out = []; for (const x of v.filter(x => x['Variant Values'])) out.push({n: x['Variant Values'], id: x._rowid, on: /1|true|on|yes/i.test(x.Active), price: Number((await api.get('Product Variants', x._rowid, ['Sales Price']))['Sales Price'])}); return out; };
const waitFor = async good => { let s; for (const t0 = Date.now(); ; await sleep(3000)) { s = await vars(); if (good(s) || Date.now() - t0 > 100000) return s; } };
const on = s => s.filter(x => x.on), show = s => on(s).map(x => `${x.n}=${x.price}`).sort().join('; ') + ` | archived ${s.length - on(s).length}`, price = (s, n) => (s.find(x => x.n === n) || {}).price;
const line = async attr => (await api.related('Products', S.shirt, 'Attributes', ['Attribute'])).find(x => x.Attribute === attr)._rowid;
const value = async (attrId, v) => (await api.related('Attributes', attrId, 'Attribute Values', ['Value'])).find(x => x.Value === v)._rowid;
const message = async () => { await ems.open('Products', S.shirt); await ems.tab('Attributes & Variants'); await sleep(2000); const t = await page.locator('body').innerText(); const m = t.match(/Stock is left on[^\n]*(\n[^\n]*){0,2}/); return m ? m[0].replace(/\n/g, ' ') : ''; };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const born = async (ws, id, table) => { for (let i = 0; i < 60; i++) { const r = await api.related(ws, id, table, []).catch(() => []); if (r.length) return r[0]._rowid; await sleep(1500); } };
// a value is put into or taken out of Values by a click on it in the open list
const valueClick = async v => { const box = (await ems.item('Values')).loc; await box.locator('.hap-select').first().click(); await sleep(1200); await page.locator('.RelateRecordListItem, .hap-select-item-option').filter({visible: true, hasText: new RegExp('^\\s*' + v + '\\s*$')}).first().click(); await sleep(600); await page.mouse.click(700, 190); await sleep(600); };
await T.step(1, async c => {
  if (!S.first6) S.first6 = (await vars()).filter(x => x.on).map(x => `${x.id}:${x.price}`).sort();
  if (!S.xl) { await ems.open('Attributes', S.size); await ems.tab('Attribute Values'); const r = await ems.addRow('Attribute Values', {'Value': 'XL', 'Default Extra Price': 8}); c.saved('XL', r); S.xl = r.rowId; }
  if (!S.added) { c.saved('XL on the line', await ems.edit('Product Attribute Lines', await line(N.size), {'Values': ['S', 'M', 'L', 'XL']})); S.added = true; }
  const s = await waitFor(s => on(s).length === 8 && price(s, 'XL, Blue') === 40);
  c.ok('eight active, XL 38 and 40', on(s).length === 8 && price(s, 'XL, Red') === 38 && price(s, 'XL, Blue') === 40, show(s));
  c.ok('first six unchanged', S.first6.every(k => on(s).some(x => `${x.id}:${x.price}` === k)), show(s));
}, {limit: 240});
await T.step(2, async c => {
  const L = await value(S.size, 'L'); S.L = L;
  if (!S.six) { c.saved('L extra 6', await ems.edit('Attribute Values', L, {'Default Extra Price': 6})); await sleep(20000); const s = await vars(); c.ok('L keeps 35 and 37 before the button', price(s, 'L, Red') === 35 && price(s, 'L, Blue') === 37, show(s));
    await ems.open('Attribute Values', L); const p = await ems.press('Update extra prices'); c.saved('Update extra prices', p); c.ok('the button warns that every product with this value changes', /(every|all)[^"]{0,60}product|product[^"]{0,60}(this value|change)/i.test(JSON.stringify(p.window || p)), JSON.stringify(p.window || p).slice(0, 220)); S.six = true; }
  const s = await waitFor(s => price(s, 'L, Red') === 36 && price(s, 'L, Blue') === 38); c.ok('36 and 38 after the button', price(s, 'L, Red') === 36 && price(s, 'L, Blue') === 38, show(s));
}, {limit: 200});
await T.step(3, async c => {
  const s0 = await vars(); S.sred = s0.find(x => x.n === 'S, Red').id; S.sblue = s0.find(x => x.n === 'S, Blue').id;
  if (!S.po) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': V.ven, 'Vendor Reference': S.ref}); await sleep(2500); await ems.addRow('Order Lines', {'Product': N.shirt + ' (S, Red)', 'Quantity': 5, 'Unit Price': 12}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  await c.until('Purchase Orders', T.need('po'), {'Total': 60}, 90);
  if (/^RFQ/.test((await api.get('Purchase Orders', S.po, ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); await press(c, 'Confirm Order'); }
  S.receipt = S.receipt || await born('Purchase Orders', S.po, 'Receipts'); await c.until('Transfers', T.need('receipt'), {'Status': /Ready|Done/}, 90);
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status === 'Ready') { await ems.open('Transfers', S.receipt); await press(c, 'Validate'); }
  await c.until('Product Variants', S.sred, {'On Hand': 5}, 90);
  await ems.open('Product Attribute Lines', await line(N.size)); await valueClick('S'); c.saved('S taken out', await ems.save());
  const s = await waitFor(s => on(s).length === 6); c.ok('the two S variants archived, six left', on(s).length === 6 && !on(s).some(x => /^S,/.test(x.n)), show(s)); await sleep(8000);
  const m = await message(); c.ok('message on the product', /Stock is left on a variant that is now archived.*t-shirt \(S, Red\) \(5(\.0+)?\).*inventory adjustment/i.test(m), m || 'no message');
}, {limit: 240});
