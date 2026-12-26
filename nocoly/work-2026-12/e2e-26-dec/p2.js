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
