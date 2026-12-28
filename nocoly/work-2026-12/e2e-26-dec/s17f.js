await T.step(3, async c => {
  const r = await press(25, 49), out = (S.o0 || []).concat(r.out); c.eq('buttons looked at', out.length, 49);
  c.ok('each opens a list without error', out.every(x => x.fine), out.filter(x => !x.fine).map(x => x.n + ' -> ' + x.t).join('; ') || '49 buttons');
  const other = out.filter(x => x.t !== x.n); c.ok('each opens the list it names', !other.filter(x => !String(x.t).includes(String(x.n).replace(/s$/, '')) && !(x.n === 'MyInvois Setup' && /MyInvois/.test(x.t))).length, other.map(x => x.n + ' -> ' + x.t).join('; ') || 'all same names');
  c.saw('the page Settings has no tabs any more: one page with ' + r.all.length + ' buttons grouped by module');
}, {limit: 235});
