const B = T.from('E2E-SALES-01'), N = B.names, P = S.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, none = x => figure(x) === 0;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const fine = (c, label, p) => c.ok(`${label}: no error`, !(p.errors || []).length, (p.errors || []).join(' '));
const line = async (c, id, product, v) => {
  await ems.open('Orders', id); let n = 0; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !n; await sleep(1000)) n = (await ems.rows('Order Lines')).findIndex(r => r.Product === product) + 1;
  if (!n) throw new Error(`no line with ${product} on the screen`); await ems.editRow('Order Lines', n, v); c.saved('the changed line', await ems.save());
};
// another value for a relation that has one: open its list at the arrow (a click on the value itself opens the linked record)
const change = async (field, name) => {
  const { loc } = await ems.item(field), sel = loc.locator('.hap-select').first(); await sel.scrollIntoViewIfNeeded(); const b = await sel.boundingBox(); await ems.page.mouse.click(b.x + b.width - 12, b.y + b.height / 2); await sleep(400);
  const opts = ems.menuPop().locator('.RelateRecordListItem, .hap-select-item-option'); await sel.locator('input').first().fill(name); let k = -1;
  for (const t0 = Date.now(); Date.now() - t0 < 25000 && k < 0; await sleep(700)) k = (await opts.evaluateAll(es => es.map(e => ((e.querySelector('.title') || e).getAttribute('title') || (e.querySelector('.title') || e).innerText || '').replace(/\s+/g, ' ').trim()))).indexOf(name);
  if (k < 0) throw new Error(`"${field}" does not offer "${name}"`); await opts.nth(k).click(); await sleep(500); await ems.idle(500, 4000); return ems.value(field);
};
// is this price list offered under Pricelist on a new quotation?  what must not be there is looked for during 6 s only
const offered = async (name, expect) => { const keep = ems.pickWait; if (!expect) ems.pickWait = 6000; try { await ems.fill({'Pricelist': name}); return true; } catch (e) { if (/does not offer/.test(e.message)) return false; throw e; } finally { ems.pickWait = keep; } };
await T.step(8, async c => {
  const id = T.need('first'), now = (await api.get('Orders', id, ['Pricelist'])).Pricelist;
  if (now !== P.vipPrices) {
    await line(c, id, N.chair, {'Quantity': 10, 'Unit': 'Units'}); await c.until('Orders', id, {'Untaxed Amount': 1450, 'Total': 1595}, 90);
    await ems.open('Orders', id); c.eq('chosen', await change('Pricelist', P.vipPrices), P.vipPrices); c.saved('the other price list', await ems.save());
  }
  await c.until('Orders', id, {'Pricelist': P.vipPrices, 'Untaxed Amount': 1320, 'Tax': 132, 'Total': 1452}, 90);
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.desk, 'Quantity': 1, 'Unit Price': 450, 'Discount': 10, 'Subtotal': 405}, {'Product': N.chair, 'Quantity': 10, 'Unit': 'Units', 'Unit Price': 91.5, 'Discount': none, 'Subtotal': 915}], {secs: 30});
  await ems.open('Orders', id); await c.form({'Pricelist': P.vipPrices, 'Total': 1452});
}, {limit: 260});
await T.step(9, async c => {
  await ems.open('Pricelists', T.need('vipPrices')); let s = {}; for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(3000)) { s = await ems.state('Currency'); if (s.readonly) break; await ems.reload(); }
  c.ok('Currency of a price list in use is closed', s.shown && s.readonly, JSON.stringify(s).slice(0, 160));
});
await T.step(10, async c => {
  const make = async (key, rule) => { if (S[key]) return; await fresh('Pricelists', 'Pricelists'); await ems.fill({'Pricelist Name': P[key]}); if (rule) await ems.addRow('Rules', rule); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
  await make('loopB'); await make('loopA', {'Apply': 'Discount', 'Discount': 5, 'Other Pricelist': P.loopB});
  if (!S.looped) { await ems.open('Pricelists', T.need('loopB')); await ems.addRow('Rules', {'Apply': 'Discount', 'Discount': 5, 'Other Pricelist': P.loopA}); c.saved('the rule that closes the loop', await ems.save()); S.looped = 1; }
  if (S.looped === 1) {
    for (const k of ['loopA', 'loopB']) await c.until('Pricelists', T.need(k), {'Status': 'Loop', 'Reason': /\w{3}/}, 90);
    await fresh('Orders', 'Quotations & Orders'); for (const k of ['loopA', 'loopB']) c.eq(`${k} offered on a quotation`, await offered(P[k], false), false); c.eq('Dealer prices offered', await offered(P.dealerPrices, true), true); await ems.cancelNew();
    await ems.open('Pricelists', S.loopA); await ems.editRow('Rules', 1, {'Apply': 'Fixed Price', 'Fixed Price': 90}); c.saved('the rule changed to a fixed price', await ems.save()); S.looped = 2;
  }
  await c.lines('Pricelists', S.loopA, 'Rules', [{'Apply': 'Fixed Price', 'Fixed Price': 90, 'Other Pricelist': ''}], {secs: 60});
  for (const k of ['loopA', 'loopB']) await c.until('Pricelists', S[k], {'Status': 'OK', 'Reason': ''}, 90);
}, {limit: 420});
await T.step(11, async c => {
  const id = T.need('vipPrices'), there = async view => { await ems.list('Pricelists', view); let r = []; for (const t0 = Date.now(); Date.now() - t0 < 12000 && !r.length; await sleep(1500)) r = await ems.listRows(P.vipPrices).catch(() => []); return JSON.stringify(r).includes(P.vipPrices); };
  try {
    await ems.open('Pricelists', id); fine(c, 'Archive', await ems.press('Archive')); await sleep(3000);
    c.eq('in the view Archived', await there('Archived'), true); c.eq('in the view Pricelists', await there('Pricelists'), false);
    await fresh('Orders', 'Quotations & Orders'); c.eq('offered while archived', await offered(P.vipPrices, false), false); await ems.cancelNew();
    await c.rec('Orders', T.need('first'), {'Pricelist': P.vipPrices, 'Total': 1452}); await ems.open('Orders', S.first); await c.form({'Total': 1452});
  } finally { await ems.open('Pricelists', id, 'Archived'); if ((await ems.buttons()).some(b => b.name === 'Unarchive')) fine(c, 'Unarchive', await ems.press('Unarchive')); }
  c.eq('in the view Pricelists again', await there('Pricelists'), true);
  await fresh('Orders', 'Quotations & Orders'); c.eq('offered again', await offered(P.vipPrices, true), true); await ems.cancelNew();
  for (const k of ['loopA', 'loopB']) if (S[k] && !S[k + 'Archived']) { await ems.open('Pricelists', S[k]); fine(c, `Archive ${k}`, await ems.press('Archive')); S[k + 'Archived'] = 1; }
}, {limit: 420});
