const N = S.names, BOM = 'Bills of Materials', num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), zero = x => num(x) === 0;
await T.step(10, async c => {
  await ems.open(BOM, T.need('bom')); const p = await ems.press('Overview'); c.saved('Overview', p);
  await c.until(BOM, S.bom, {'Cost by the Bill': 158.94, 'Result': /158\.94/}, 120);
  const l = [['top', 1, 50], ['leg', 4, 32], ['screw', 16, 1.6], ['varnish', 250, 5]].map(([k, q, m]) => ({'Name': new RegExp(N[k] + '$'), 'Quantity': q, 'Cost': m})), ops = [[N.cutOp, N.cutting, 30, 45], [N.asmOp, N.assembly, 40, 40]].map(([o, w, q, m]) => ({'Name': new RegExp(o + '.*' + w), 'Quantity': q, 'Unit': 'minutes', 'Cost': m}));
  await c.lines(BOM, S.bom, 'Overview', [...l, ...ops, {'Kind': 'Extra Cost', 'Cost': 3}, {'Kind': 'By-product', 'Name': new RegExp(N.offcut + '$'), 'Cost': x => Math.abs(Math.abs(num(x)) - 17.66) < 0.005}], {exact: false, secs: 60});
  c.saw(JSON.stringify((await api.related(BOM, S.bom, 'Overview', ['Name', 'Kind', 'Quantity', 'Unit', 'Cost'])).map(r => [r.Name.replace(/^.*MRP /, ''), r.Kind, r.Quantity, r.Unit, r.Cost].join('/'))).slice(0, 700)); await ems.reload(); await c.form({'Cost by the Bill': 158.94, 'Result': /RM 158\.94/});
}, {limit: 240});
await T.step(11, async c => {
  await ems.open(BOM, T.need('bom')); const w = await ems.press('Compute Cost from Bill', {confirm: false}); c.saw('the question: ' + (w.window || '').slice(0, 260)); c.ok('it says that the cost of the product is replaced', /cost/i.test(w.window || '') && /replace|overwrit/i.test(w.window || ''), (w.window || '').slice(0, 200));
  await ems.open(BOM, S.bom); c.saved('Compute Cost from Bill', await ems.press('Compute Cost from Bill')); await c.until('Products', T.need('table'), {'Cost': 158.94}, 120); await c.until('Product Variants', T.need('tableV'), {'Cost': 158.94}, 60); await ems.open('Products', S.table); await c.form({'Cost': 158.94});
}, {limit: 240});
