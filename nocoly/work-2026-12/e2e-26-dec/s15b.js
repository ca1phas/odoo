await T.step(2, async c => {
  let f = await view('Purchase'); await Deck.go('Orders', 'Requests for Quotation');
  if (/^RFQ/.test((await api.get('Purchase Orders', T.need('po'), ['Status'])).Status)) { await Deck.search(S.poNo); await Deck.openRow(S.poNo); await Deck.press('Confirm Order'); await sleep(1500); const d = await Deck.dialog(); if (d) { c.saw('window: ' + d.slice(0, 100)); await f.locator('.dk-dialog button.primary, .dk-dialog button').filter({hasText: /Confirm|OK|Yes/}).last().click(); } }
  await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order'}, 90);
  await Deck.go('Orders', 'Purchase Orders'); const a = await Deck.search(S.poNo); c.ok('under Purchase Orders', a.some(r => Object.values(r).includes(S.poNo)), a.length + ' rows');
  f = await view('Purchase'); await Deck.go('Orders', 'Requests for Quotation'); await f.locator('button.dk-kpi[title="All New"]').click(); await sleep(2500); await Deck.search(S.poNo); const b = await Deck.rows(); c.ok('no longer behind New', !b.some(r => Object.values(r).includes(S.poNo)), b.length + ' rows');
  let rec = []; for (let i = 0; i < 30 && !rec.length; i++) { rec = await api.related('Purchase Orders', S.po, 'Receipts', []); if (!rec.length) await sleep(2000); } c.eq('one receipt', rec.length, 1); S.receipt = rec[0]._rowid;
  await c.lines('Transfers', S.receipt, 'Detailed Operations', [{'Product': B.glass, 'Quantity': 10}], {secs: 60});
}, {limit: 235});
