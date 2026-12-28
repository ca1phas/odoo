await T.step(5, async c => {
  const r = await visit(five.slice(S.i5 || 0), 200); const bad = (S.bad5 || []).concat(r.bad), n = (S.i5 || 0) + r.n;
  c.eq('entries opened', n, five.length); c.ok('each opens without an error', !bad.length, bad.join(' | ').slice(0, 600) || n + ' entries');
  c.ok('English names', five.every(x => /^[\x20-\x7e]+$/.test(x.name)), 'other letters');
}, {limit: 235});
