// ═══ part 1
S.names = S.names || {size: T.name('size'), colour: T.name('colour'), fabric: T.name('fabric'), shirt: T.name('t-shirt'), ref: T.name('shirts')}; const N = S.names;
S.code = S.code || T.code('shirtcode', 8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); S.bar = S.bar || T.code('shirtbar', 13, '0123456789');
await T.step(1, async c => {
  for (const [key, name, type, vals] of [['size', N.size, 'Radio', [{'Value': 'S'}, {'Value': 'M'}, {'Value': 'L', 'Default Extra Price': 5}]], ['colour', N.colour, 'Color', [{'Value': 'Red', 'Color': '#ff0000'}, {'Value': 'Blue', 'Color': '#0000ff'}]]]) {
    if (!S[key]) { const r = await ems.create('Attributes', {'Attribute': name, 'Display Type': type}, 'Attributes'); c.saved(name, r); S[key] = r.rowId; }
    const have = (await api.related('Attributes', S[key], 'Attribute Values', ['Value'])).map(x => x.Value);
    for (const v of vals) if (!have.includes(v.Value)) { await ems.open('Attributes', S[key]); await ems.tab('Attribute Values'); c.saved('value ' + v.Value, await ems.addRow('Attribute Values', v)); }
    await ems.open('Attributes', S[key]); await ems.tab('Attribute Values'); let r = []; for (let i = 0; i < 15 && r.length < vals.length; i++) { await sleep(1000); r = await ems.rows('Attribute Values'); }
    c.eq(name + ' values in order', r.map(x => x.Value).join(), vals.map(v => v.Value).join()); }
  for (const [key, val, want] of [['size', 'S', false], ['colour', 'Red', true]]) { const v = (await api.related('Attributes', S[key], 'Attribute Values', ['Value'])).find(x => x.Value === val); S[key + val] = v._rowid; await ems.open('Attribute Values', v._rowid);
    for (const f of ['Color', 'Image']) c.eq(f + ' on a value of ' + key, await ems.visible(f), want); }
});
await T.step(2, async c => {
  if (!S.shirt) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.shirt, 'Sales': 'on', 'Purchase': 'on', 'Unit': 'Units', 'Sales Price': 30, 'Cost': 12}); await sleep(2000); for (const f of ['Sales Taxes', 'Purchase Taxes']) if (await (await ems.item(f)).loc.locator('.hap-select-clear').count()) await ems.fill({[f]: ''});
    await ems.tab('Attributes & Variants'); await ems.addRow('Attributes', {'Attribute': N.size, 'Values': ['S', 'M', 'L']}); await ems.addRow('Attributes', {'Attribute': N.colour, 'Values': ['Red', 'Blue']}); const r = await ems.submit(); c.saved('t-shirt', r); S.shirt = r.rowId; }
  let v = []; for (let i = 0; i < 80; i++) { v = await api.find('Product Variants', '', ['Variant Values', 'Active'], {where: {'Product': S.shirt}}); if (v.filter(x => /1|true|on|yes/i.test(x.Active) && x['Variant Values']).length === 6 && v.some(x => !x['Variant Values'] && !/1|true|on|yes/i.test(x.Active))) break; await sleep(1500); }
  S.v = {}; for (const x of v) if (x['Variant Values']) S.v[x['Variant Values']] = x._rowid; S.v = {...S.v};
  const act = v.filter(x => /1|true|on|yes/i.test(x.Active)); c.eq('active variants', act.length, 6); c.saw(act.map(x => x['Variant Values']).join(' / '));
  c.ok('plain variant archived', v.some(x => !x['Variant Values'] && !/1|true|on|yes/i.test(x.Active)), JSON.stringify(v.map(x => [x['Variant Values'], x.Active])).slice(0, 250));
  await ems.open('Products', S.shirt); c.ok('Cost gone from the product form', !(await ems.visible('Cost')), 'shown');
});
await T.step(3, async c => {
  const v = await api.find('Product Variants', '', ['Variant Values', 'Active'], {where: {'Product': T.need('shirt')}}); const got = [];
  for (const x of v.filter(x => x['Variant Values'])) { const r = await api.get('Product Variants', x._rowid, ['Sales Price', 'Cost']); got.push([x['Variant Values'], Number(r['Sales Price']), Number(r.Cost)]); }
  c.ok('price 30, L 35, cost 0', got.length === 6 && got.every(([n, p, k]) => p === (/\bL\b/.test(n) ? 35 : 30) && k === 0), JSON.stringify(got));
  await ems.list('Product Variants', 'Product Variants'); const r = await ems.listRows(N.shirt); c.ok('six rows in the list', r.length === 6, JSON.stringify(r).slice(0, 300));
});

// ═══ part 2
const N = S.names, TAV = 'Template Attribute Values';
const state = async () => { const v = await api.find('Product Variants', '', ['Variant Values', 'Active'], {where: {'Product': S.shirt}}); const out = []; for (const x of v.filter(x => x['Variant Values'])) out.push({n: x['Variant Values'], id: x._rowid, on: /1|true|on|yes/i.test(x.Active), price: Number((await api.get('Product Variants', x._rowid, ['Sales Price']))['Sales Price'])}); return out.sort((a, b) => a.n.localeCompare(b.n)); };
const waitFor = async good => { let s; for (const t0 = Date.now(); ; await sleep(3000)) { s = await state(); if (good(s) || Date.now() - t0 > 90000) return s; } };
const tav = async (attr, val) => { const l = (await api.related('Products', S.shirt, 'Attributes', ['Attribute'])).find(x => x.Attribute === attr); return (await api.related('Product Attribute Lines', l._rowid, 'Product Attribute Values', ['Value'])).find(x => x.Value === val)._rowid; };
const show = s => s.map(x => `${x.n}=${x.price}${x.on ? '' : ' archived'}`).join('; ');
await T.step(4, async c => {
  S.blue = await tav(N.colour, 'Blue'); c.saw('the value is reached on screen as t-shirt > line colour > Product Attribute Values > Blue; the script opens that record by its id');
  c.saved('extra price 2', await ems.edit(TAV, S.blue, {'Extra Price': 2}));
  const want = x => (/\bL\b/.test(x.n) ? 35 : 30) + (/Blue/.test(x.n) ? 2 : 0); const s = await waitFor(s => s.every(x => x.price === want(x)));
  c.ok('blue 32 and 37, red unchanged', s.length === 6 && s.every(x => x.price === want(x)), show(s));
  const d = (await api.related('Attributes', S.colour, 'Attribute Values', ['Value', 'Default Extra Price'])).find(x => x.Value === 'Blue'); c.eq('default extra price of Blue', Number(d['Default Extra Price'] || 0), 0);
});
await T.step(5, async c => {
  S.red = await tav(N.colour, 'Red'); c.saved('exclude L', await ems.edit(TAV, S.red, {'Exclude For': ['L']}));
  let s = await waitFor(s => s.filter(x => x.on).length === 5); c.ok('(L, Red) archived, five left', s.filter(x => x.on).length === 5 && s.find(x => x.n === 'L, Red' && !x.on), show(s));
  S.lred = s.find(x => x.n === 'L, Red').id;
  c.saved('take L out', await ems.edit(TAV, S.red, {'Exclude For': ''}));
  s = await waitFor(s => s.filter(x => x.on).length === 6); c.ok('the same (L, Red) again, six in all', s.filter(x => x.on).length === 6 && s.length === 6 && s.find(x => x.n === 'L, Red' && x.on && x.id === S.lred), show(s));
}, {limit: 240});
await T.step(6, async c => {
  const s = await state(); S.lb = s.find(x => x.n === 'L, Blue').id; S.others = s.filter(x => x.id !== S.lb).map(x => x.id); const full = `[${S.code}] ${N.shirt} (L, Blue)`;
  c.saved('reference, barcode, cost', await ems.edit('Product Variants', S.lb, {'Internal Reference': S.code, 'Barcode': S.bar, 'Cost': 13}));
  await c.until('Product Variants', S.lb, {'Display Name': full, 'Barcode': S.bar, 'Cost': 13}, 75);
  await sleep(5000); const o = []; for (const id of S.others) o.push(await api.get('Product Variants', id, ['Internal Reference', 'Cost'])); c.ok('others: no reference, cost 0', o.length === 5 && o.every(x => !x['Internal Reference'] && !Number(x.Cost)), JSON.stringify(o.map(x => [x['Internal Reference'], x.Cost])));
});

// ═══ part 3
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

// ═══ part 4
const N = S.names, full = `[${S.code}] ${N.shirt} (L, Blue)`;
const active = async () => (await api.find('Product Variants', '', ['Variant Values', 'Active'], {where: {'Product': S.shirt}})).filter(x => x['Variant Values'] && /1|true|on|yes/i.test(x.Active));
const locked = async f => { const it = await ems.item(f); return (await it.loc.locator('.controlDisabled, .hap-select-disabled, input:disabled').count()) > 0 || (await ems.state(f)).readonly; };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
await T.step(9, async c => {
  if (!S.fabric) { const r = await ems.create('Attributes', {'Attribute': N.fabric, 'Display Type': 'Radio'}, 'Attributes'); c.saved('fabric', r); S.fabric = r.rowId; await ems.open('Attributes', S.fabric); await ems.tab('Attribute Values'); c.saved('Cotton', await ems.addRow('Attribute Values', {'Value': 'Cotton'})); }
  const before = (await active()).map(x => x._rowid).sort().join();
  if (!S.third) { await ems.open('Products', S.shirt); await ems.tab('Attributes & Variants'); c.saved('third line', await ems.addRow('Attributes', {'Attribute': N.fabric, 'Values': ['Cotton']})); S.third = true; }
  await sleep(60000); const a = await active(); c.eq('still the same six', a.map(x => x._rowid).sort().join(), before); c.ok('no Cotton in the names', a.length === 6 && !/Cotton/.test(JSON.stringify(a)), a.map(x => x['Variant Values']).join(' / '));
  await c.until('Product Variants', S.lb, {'Display Name': full, 'Barcode': S.bar, 'On Hand': 2}, 30);
}, {limit: 240});
await T.step(10, async c => {
  await ems.open('Products', S.shirt); await ems.tab('Attributes & Variants'); const r = await ems.addRow('Attributes', {'Attribute': N.fabric}); c.refused('line without Values', r, /Values/i); await ems.discard().catch(() => {}); await ems.closeRow().catch(() => {});
  const lines = await api.related('Products', S.shirt, 'Attributes', ['Attribute']); c.eq('lines stored', lines.length, 3);
  await ems.open('Product Attribute Lines', lines.find(x => x.Attribute === N.size)._rowid); c.ok('attribute of the saved line grey', await locked('Attribute'), 'can be changed');
  await ems.open('Attributes', S.size); const b = await names(); c.ok('no Archive while in use', !b.includes('Archive'), b.join()); c.ok('Variant Creation grey', await locked('Variant Creation'), 'open');
  const s = (await api.related('Attributes', S.size, 'Attribute Values', ['Value'])).find(x => x.Value === 'S'); await ems.open('Attribute Values', s._rowid); c.ok('attribute of the value S grey', await locked('Attribute'), 'open');
}, {limit: 200});
