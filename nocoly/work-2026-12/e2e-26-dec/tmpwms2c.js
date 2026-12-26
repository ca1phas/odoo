await T.step(6, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names, line = 'Stock Move Lines', st = `${B.MA}/Stock`; await ems.open('Transfers', T.need('receipt'));
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status !== 'Done') {
    await openLine('Detailed Operations', line, N.bracket); const all = await offered('To', '', {ws: line}), wh = await offered('To', 'WH/Stock', {ws: line}), br = await offered('To', `${B.BR}/Stock`, {ws: line}); S.offers = [all, wh, br];
    await ems.fill({'To': `${st}/${B.shelfA}`}, {ws: line}); c.saved('To of the bracket', await ems.save()); await shutLine();
    await editLine(c, 'Detailed Operations', line, N.hinge, {'To': `${st}/${B.bin1}`});
    await c.lines('Transfers', S.receipt, 'Detailed Operations', [{'Product': N.bracket, 'To': `${st}/${B.shelfA}`}, {'Product': N.hinge, 'To': `${st}/${B.bin1}`}], {secs: 30});
    await press(c, 'Validate');
  }
  const [all, wh, br] = S.offers; c.ok('To offers only places of this warehouse', all.length >= 6 && all.every(x => x === st || x.startsWith(st + '/')), all.join(', ')); c.eq('To, searched for WH/Stock', wh.join(', '), ''); c.eq('To, searched for the branch', br.join(', '), '');
  await c.until('Transfers', S.receipt, {'Status': 'Done', 'Effective Date': now}, 90);
  await stockIs(c, N.bracket, {[`${st}/${B.shelfA}`]: [100, 0, 100]}); await stockIs(c, N.hinge, {[`${st}/${B.bin1}`]: [24, 0, 24]});
  await c.until('Product Variants', S.bracketV, {'On Hand': 100, 'Forecasted': 100}, 60); await c.until('Product Variants', S.hingeV, {'On Hand': 24, 'Forecasted': 24}, 60);
}, {limit: 300});
await T.step(7, async c => {
  const N = S.names, ops = await api.related('Transfers', T.need('receipt'), 'Operations', ['Product']);
  for (const [k, v] of [['bracket', 800], ['hinge', 60]]) {
    const m = ops.find(x => x.Product === N[k]) || {}; await c.until('Stock Moves', m._rowid, {'Value': v}, 60); await c.until('Product Variants', S[k + 'V'], {'Total Value': v}, 60);
    await ems.list('Stock Moves', 'Valuation'); const a = (await search(N[k])).filter(x => x.Product === N[k]); c.ok(`Valuation shows ${v} for the ${k}`, a.length === 1 && num(a[0].Value) === v, JSON.stringify(a).slice(0, 200));
    await ems.list('Stock', 'On Hand'); const b = (await search(N[k])).filter(x => x.Product === N[k]); c.ok(`stock line shows ${v} for the ${k}`, b.length === 1 && num(b[0].Value) === v, JSON.stringify(b).slice(0, 200));
    await ems.open('Product Variants', S[k + 'V']); await ems.tab('Inventory'); await c.form({'Total Value': v});
  }
}, {limit: 240});
