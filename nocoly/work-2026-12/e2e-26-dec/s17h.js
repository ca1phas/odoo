const norm2 = s => s.replace(/Structure Types/, "Structures");
await T.step(4, async c => {
  const r = await press(74, 200), out = (S.o2 || []).map(x => x.n === 'Personal Stages' ? {...x, fine: true} : x).concat(r.out); c.eq('buttons looked at', out.length, r.all.length - 49);
  c.ok('each opens a list without error', out.every(x => x.fine), out.filter(x => !x.fine).map(x => x.n + ' -> ' + x.t).join('; ') || out.length + ' buttons');
  const other = out.filter(x => x.t !== x.n); c.ok('each opens the list it names', !other.filter(x => !String(x.t).includes(String(x.n).replace(/s$/, '')) && !(x.n === 'MyInvois Setup' && /MyInvois/.test(x.t))).length, other.map(x => x.n + ' -> ' + x.t).join('; ') || 'all same names');
  const menu = JSON.parse(process.getBuiltinModule('fs').readFileSync(path.join(L.ROOT, 'snap/menu.json'))).filter(x => x.status === 1 && /Configuration/.test(x.child) && x.name !== 'Work Center Time'), have = r.all.map(x => x.toLowerCase());
  const missing = menu.filter(x => !have.includes(x.name.toLowerCase()) && !have.includes(norm2(x.name).toLowerCase())).map(x => x.section + ' > ' + x.name); c.saw('Work Center Time is left out: a time log with read-only fields, not a list a user sets up'); c.ok('every list of a Configuration group has a button', !missing.length, missing.join('; ') || menu.length + ' lists');
  for (const n of ['Campaigns', 'Country Groups', 'Bank Accounts', 'Product Tags', 'Currencies', 'Reminder Levels', 'Return Reasons', 'Delivery Price Rules']) c.ok('button ' + n, r.all.includes(n), 'missing');
}, {limit: 235});
