const t = Date.now(), two = await ems.twin();
try {
  await ems.open(I, M.a); await two.open(I, M.b); const at = {};
  await Promise.all([(async () => { at.a = clock(); await ems.press('Confirm'); })(), (async () => { await sleep(900); at.b = clock(); await two.press('Confirm'); })()]);
  log('pressed a', at.a, 'b', at.b);
  const g = await poll(async () => [await inv(M.a), await inv(M.b)], x => x.every(y => y.Status === 'Posted'), 60); log('both', g.map(x => x.Status + ' ' + x.Number).join(' | '), 'after', Math.round((Date.now() - t) / 1000) + ' s');
  await ems.open(I, M.c); await two.open(I, M.c); const t2 = Date.now();
  await Promise.all([ems.press('Confirm'), (async () => { await sleep(700); at.c2 = clock(); await two.press('Confirm'); })()]); log('c twice, the second at', at.c2);
  await poll(() => inv(M.c), x => x.Status === 'Posted', 60); await sleep(12000);
  await tell('a', M.a); await tell('b', M.b); await tell('c', M.c); log('notes', (await notes('press/confirm', t)).join(' | '));
} finally { await two.page.close(); }
