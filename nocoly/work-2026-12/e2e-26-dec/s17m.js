await T.step(6, async c => {
  const r = await visit(six.slice(S.i6 || 0), 200); const bad = (S.bad6 || []).concat(r.bad), n = (S.i6 || 0) + r.n;
  c.eq('entries opened', n, six.length); c.ok('each opens without an error', !bad.length, bad.join(' | ').slice(0, 600) || n + ' entries');
  const at = x => MENU.filter(e => e.name === x).map(e => e.section + ' > ' + e.child).join();
  c.eq('Maintenance Teams', at('Maintenance Teams'), 'Maintenance > Configuration'); c.eq('Equipment Categories', at('Equipment Categories'), 'Maintenance > Configuration');
  const trial = MENU.filter(x => /^(TEST|ZZ)|obsolete/i.test(x.name)).map(x => x.name); c.ok('no trial list is visible', !trial.length, trial.join() || MENU.length + ' visible entries');
}, {limit: 235});
