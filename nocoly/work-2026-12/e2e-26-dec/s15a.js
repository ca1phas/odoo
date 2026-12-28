S.names = S.names || {ref: T.name('deck request'), team: T.name('deck team'), tap: T.name('leaking tap')};
const N = S.names;
await T.step(1, async c => {
  let f = await view('Purchase');
  if (!(await one('Purchase Orders', 'Vendor Reference', N.ref)).length) c.saved('request', await newOn(f, 'Purchase Orders', {'Vendor': B.ven, 'Vendor Reference': N.ref}, 'Order Lines', {'Product': B.glass, 'Quantity': 10}));
  const o = await one('Purchase Orders', 'Vendor Reference', N.ref); c.eq('one request', o.length, 1); S.po = o[0]._rowid;
  await c.until('Purchase Orders', S.po, {'Total': 90, 'Untaxed Amount': 90}, 60); S.poNo = (await api.get('Purchase Orders', S.po, ['Order Reference']))['Order Reference'];
  await c.lines('Purchase Orders', S.po, 'Order Lines', [{'Unit Price': 9}], {secs: 30});
  for (const [title, label] of [['All New', 'all'], ['My New', 'my']]) { f = await view('Purchase'); await Deck.go('Orders', 'Requests for Quotation').catch(() => {}); const k = f.locator(`button.dk-kpi[title="${title}"]`); await k.waitFor({timeout: 30000}); await sleep(2000); const said = num((await k.innerText()).replace(/★.*/s, '').match(/\d[\d,]*/)?.[0]); await k.click(); await sleep(2500); const l = await listCount(f); c.eq(`counter New ${label} = the list`, l.n, said);
    await Deck.search(S.poNo); c.ok(`own request in the list of ${label}`, (await Deck.rows()).some(r => Object.values(r).includes(S.poNo)), 'not listed'); }
}, {limit: 235});
