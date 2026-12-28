// ═══ part 1
S.names = {dealerPrices: T.name('Dealer prices'), vipPrices: T.name('VIP prices'), loopA: T.name('Loop A'), loopB: T.name('Loop B')};
const B = T.from('E2E-SALES-01'), N = B.names, P = S.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, none = x => figure(x) === 0;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const R = {ws: 'Price Rules'}, shows = async list => { const o = {}; for (const f of list) o[f] = await ems.visible(f, R); return o; };
await T.step(1, async c => {
  if (!S.dealerPrices) {
    await fresh('Pricelists', 'Pricelists'); await ems.fill({'Pricelist Name': P.dealerPrices}); c.saw('Currency MYR: the form says "Leave it empty for ringgit", so it stays empty');
    // Fixed Price is chosen already in a new rule (choosing it again would empty the round button)
    await ems.addRow('Rules', {'Apply': 'Discount', 'Discount': 5, 'Category': N.furniture});
    await ems.addRow('Rules', {'Product': N.chair, 'Min. Quantity': 10, 'Fixed Price': 100});
    await ems.addRow('Rules', {'Product': N.desk, 'Fixed Price': 450, 'Start Date': T.day(-1) + ' 00:00', 'End Date': T.day(10) + ' 23:59'});
    await ems.openRow('Rules', 1); const a = await shows(['Discount', 'Other Pricelist', 'Fixed Price', 'Surcharge', 'Based on', 'Round off to', 'Extra Fee']), p = await ems.state('Product', R); await ems.closeRow();
    c.ok('a discount shows Discount and not Fixed Price, Surcharge or Based on', a.Discount && !a['Fixed Price'] && !a.Surcharge && !a['Based on'], JSON.stringify(a)); c.ok('Category closes Product', !p.shown || p.readonly, JSON.stringify(p).slice(0, 140));
    await ems.openRow('Rules', 2); const b = await shows(['Fixed Price', 'Discount', 'Other Pricelist', 'Surcharge', 'Based on', 'Round off to', 'Extra Fee', 'Min. Margin']); await ems.closeRow();
    c.ok('a fixed price shows Fixed Price only', b['Fixed Price'] && Object.entries(b).every(([k, v]) => k === 'Fixed Price' || !v), JSON.stringify(b));
    const r = await ems.submit(); c.saved('price list', r); S.dealerPrices = r.rowId;
  }
  await c.until('Pricelists', T.need('dealerPrices'), {'Pricelist Name': P.dealerPrices, 'Status': 'OK', 'Currency': ''}, 30);
  await c.lines('Pricelists', S.dealerPrices, 'Rules', [
    {'Applied On': new RegExp(N.furniture), 'Apply': 'Discount', 'Discount': 5, 'Fixed Price': none},
    {'Applied On': new RegExp(N.chair), 'Apply': 'Fixed Price', 'Fixed Price': 100, 'Min. Quantity': 10},
    {'Applied On': new RegExp(N.desk), 'Apply': 'Fixed Price', 'Fixed Price': 450, 'Start Date': T.day(-1), 'End Date': T.day(10)}], {secs: 30});
}, {limit: 200});
await T.step(3, async c => {
  if (!S.vipPrices) {
    await fresh('Pricelists', 'Pricelists'); await ems.fill({'Pricelist Name': P.vipPrices});
    await ems.addRow('Rules', {'Apply': 'Discount', 'Discount': 10, 'Other Pricelist': P.dealerPrices});
    await ems.addRow('Rules', {'Product': N.chair, 'Apply': 'Surcharge', 'Surcharge': 30, 'Based on': 'Cost', 'Round off to': 5, 'Extra Fee': 1.5});
    const r = await ems.submit(); c.saved('price list', r); S.vipPrices = r.rowId;
  }
  await c.until('Pricelists', T.need('vipPrices'), {'Pricelist Name': P.vipPrices, 'Status': 'OK', 'Currency': ''}, 30);
  await c.lines('Pricelists', S.vipPrices, 'Rules', [{'Applied On': /all/i, 'Apply': 'Discount', 'Discount': 10, 'Other Pricelist': P.dealerPrices}, {'Applied On': new RegExp(N.chair), 'Apply': 'Surcharge', 'Surcharge': 30, 'Based on': 'Cost', 'Round off to': 5, 'Extra Fee': 1.5}], {secs: 30});
}, {limit: 200});

// ═══ part 2
const B = T.from('E2E-SALES-01'), N = B.names, P = S.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0;
// what the red mark on a cell of a table asks for: go to the right until the mark is seen, then point at it
const marked = async (table, rx) => {
  const { loc } = await ems.item(table), row = loc.locator('[class*="control-val-"].row-0').first(), mark = loc.locator('.cellControlErrorStatus').first(); await row.waitFor({timeout: 8000}); await row.hover();
  const right = async () => { const t = await loc.boundingBox(); return t.x + t.width; }, seen = async () => { const b = await mark.boundingBox().catch(() => null); return !!b && b.x + 60 < await right(); };
  for (let i = 0; i < 20 && !(await mark.count() && await seen()); i++) { await ems.page.mouse.wheel(200, 0); await sleep(400); }
  if (!(await mark.count())) return 'no mark'; let s = [], all = [];
  for (let i = 0; i < 8 && !s.length; i++) { const b = await mark.boundingBox(); if (b) await ems.page.mouse.move(b.x + 30 + i, b.y + b.height / 2); await sleep(400); s = (await ems.page.getByText(rx).allInnerTexts()).map(x => x.trim()).filter(x => x && x.length < 120); if (!s.length) all = await ems.page.locator('[class*=ooltip]:visible, [class*=rrorTip]:visible').allInnerTexts(); }
  return s.join(' ') || 'other words: ' + all.join(' ');
};
await T.step(2, async c => {
  const id = T.need('dealerPrices');
  const wrong = async (label, v, rx) => {
    await ems.open('Pricelists', id); await ems.addRow('Rules', v); const r = await ems.save();
    try { c.refused(label, r, /fill in the record correctly/); c.eq(`${label}: the mark says`, await marked('Rules', rx), rx); } finally { await ems.discard(); }
  };
  await wrong('Fixed Price without a price', {'Min. Quantity': 5}, /Please fill in Fixed Price/);
  await wrong('Surcharge without Based on', {'Apply': 'Surcharge', 'Surcharge': 10, 'Based on': ''}, /Please fill in Based on/);
  await wrong('Discount 120', {'Apply': 'Discount', 'Discount': 120}, /\b100\b/);
  await wrong('End Date before Start Date', {'Fixed Price': 10, 'Start Date': T.day(5) + ' 00:00', 'End Date': T.day(1) + ' 00:00'}, /The end date should be after the start date\./);
  await wrong('Min. Margin above Max. Margin', {'Apply': 'Surcharge', 'Surcharge': 10, 'Based on': 'Cost', 'Min. Margin': 20, 'Max. Margin': 10}, /The minimum margin should be lower than the maximum margin\./);
  await wrong('Round off to -5', {'Apply': 'Discount', 'Discount': 5, 'Round off to': -5}, /The rounding method must be strictly positive\./);
  c.eq('rules of the list', (await api.related('Pricelists', id, 'Rules', ['Apply'])).length, 3);
}, {limit: 300});

// ═══ part 3
const B = T.from('E2E-SALES-01'), N = B.names, P = S.names, figure = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) || 0, none = x => figure(x) === 0;
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 25000}); await ems.idle(500, 5000); };
const fine = (c, label, p) => c.ok(`${label}: no error`, !(p.errors || []).length, (p.errors || []).join(' '));
// change the line of one product on an order and save it
const line = async (c, id, product, v) => {
  await ems.open('Orders', id); let n = 0; for (const t0 = Date.now(); Date.now() - t0 < 20000 && !n; await sleep(1000)) n = (await ems.rows('Order Lines')).findIndex(r => r.Product === product) + 1;
  if (!n) throw new Error(`no line with ${product} on the screen`); await ems.editRow('Order Lines', n, v); c.saved('the changed line', await ems.save());
};
await T.step(4, async c => {
  if ((await api.get('Contacts', B.dealer, ['Pricelist'])).Pricelist !== P.dealerPrices) c.saved('customer with his price list', await ems.edit('Contacts', B.dealer, {'Pricelist': P.dealerPrices}));
  await c.until('Contacts', B.dealer, {'Pricelist': P.dealerPrices}, 30);
  if (!S.first) {
    await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.dealer, 'Customer Reference': T.name('dealer 1')});
    await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 9}); const r = await ems.submit(); c.saved('quotation', r); S.first = r.rowId;
  }
  await c.until('Orders', T.need('first'), {'Status': 'Quotation', 'Pricelist': P.dealerPrices, 'Untaxed Amount': 1476, 'Tax': 147.6, 'Total': 1623.6}, 90);
  await c.lines('Orders', S.first, 'Order Lines', [{'Product': N.desk, 'Quantity': 1, 'Unit Price': 450, 'Discount': none, 'Subtotal': 450}, {'Product': N.chair, 'Quantity': 9, 'Unit Price': 120, 'Discount': 5, 'Subtotal': 1026}], {secs: 30});
  await ems.open('Orders', S.first); await c.form({'Pricelist': P.dealerPrices, 'Untaxed Amount': 1476, 'Tax': 147.6, 'Total': 1623.6});
}, {limit: 240});
await T.step(5, async c => {
  const id = T.need('first'); await line(c, id, N.chair, {'Quantity': 10}); await c.until('Orders', id, {'Untaxed Amount': 1450, 'Tax': 145, 'Total': 1595}, 90);
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.desk, 'Unit Price': 450, 'Discount': none}, {'Product': N.chair, 'Quantity': 10, 'Unit Price': 100, 'Discount': none, 'Subtotal': 1000}], {secs: 30});
  await line(c, id, N.chair, {'Quantity': 2, 'Unit': 'Pack of 6'}); await c.until('Orders', id, {'Untaxed Amount': 1650, 'Tax': 165, 'Total': 1815}, 90);
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.desk, 'Unit Price': 450, 'Discount': none}, {'Product': N.chair, 'Quantity': 2, 'Unit': 'Pack of 6', 'Unit Price': 600, 'Discount': none, 'Subtotal': 1200}], {secs: 30});
}, {limit: 260});
await T.step(6, async c => {
  if (!S.second) {
    await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.dealer, 'Customer Reference': T.name('dealer 2'), 'Quotation/Order Date': T.day(20) + ' 10:00'});
    await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); const r = await ems.submit(); c.saved('quotation', r); S.second = r.rowId;
  }
  await c.until('Orders', T.need('second'), {'Pricelist': P.dealerPrices, 'Quotation/Order Date': T.day(20), 'Untaxed Amount': 475, 'Tax': 47.5, 'Total': 522.5}, 90);
  await c.lines('Orders', S.second, 'Order Lines', [{'Product': N.desk, 'Quantity': 1, 'Unit Price': 500, 'Discount': 5, 'Subtotal': 475}], {secs: 30});
}, {limit: 200});
await T.step(7, async c => {
  if (!S.third) {
    await fresh('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.dealer, 'Customer Reference': T.name('dealer 3')});
    await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 2, 'Unit': 'Pack of 6'}); const r = await ems.submit(); c.saved('quotation', r); S.third = r.rowId;
  }
  const id = T.need('third'); await c.until('Orders', id, {'Pricelist': P.dealerPrices, 'Untaxed Amount': 1200, 'Tax': 120, 'Total': 1320}, 90);
  if ((await api.get('Orders', id, ['Status'])).Status === 'Quotation') { S.chairs0 = figure((await api.get('Products', B.chair, ['On Hand']))['On Hand']); await ems.open('Orders', id); fine(c, 'Confirm', await ems.press('Confirm')); }
  await c.until('Orders', id, {'Status': 'Sales Order'}, 60); let r = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !r.length; await sleep(1500)) r = await api.related('Orders', id, 'Deliveries', ['Status']); c.eq('deliveries', r.length, 1); S.delivery = r[0] && r[0]._rowid;
  await api.wait('Transfers', T.need('delivery'), 'Status', x => /Ready|Done/.test(x), 90); if ((await api.get('Transfers', S.delivery, ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.delivery); fine(c, 'Validate', await ems.press('Validate')); }
  await c.until('Transfers', S.delivery, {'Status': 'Done'}, 90); await c.until('Products', B.chair, {'On Hand': S.chairs0 - 12}, 60);
  await c.lines('Orders', id, 'Order Lines', [{'Product': N.chair, 'Quantity': 2, 'Unit': 'Pack of 6', 'Quantity Delivered': 2}], {secs: 90}); await c.until('Orders', id, {'Delivery Status': 'Fully Delivered', 'Invoice Status': 'To Invoice'}, 90);
  if (!S.invoice) { await ems.open('Orders', id); fine(c, 'Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); r = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !r.length; await sleep(1500)) r = await api.related('Orders', id, 'Invoices', ['Status']); c.eq('invoices', r.length, 1); S.invoice = r[0] && r[0]._rowid; }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 1200, 'Tax': 120, 'Total': 1320}, 90); await c.lines('Invoices', S.invoice, 'Lines', [{'Product': N.chair, 'Quantity': 2, 'Unit': 'Pack of 6', 'Unit Price': 600}], {secs: 30});
}, {limit: 420});

// ═══ part 4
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
  // the app keeps the loop from being made, as Odoo does (product_pricelist_item.py, _check_pricelist_recursion): once Loop A takes its prices from Loop B, Loop B is not offered Loop A
  const make = async (key, rule) => { if (S[key]) return; await fresh('Pricelists', 'Pricelists'); await ems.fill({'Pricelist Name': P[key]}); if (rule) await ems.addRow('Rules', rule); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; };
  await make('loopB'); await make('loopA', {'Apply': 'Discount', 'Discount': 5, 'Other Pricelist': P.loopB});
  if (S.looped !== 2) {
    const chain = async () => String((await api.get('Pricelists', T.need('loopA'), ['Pricelist chain']))['Pricelist chain'] || '');
    let ch = ''; for (const t0 = Date.now(); Date.now() - t0 < 90000 && !(ch.includes(P.loopB) || ch.includes(S.loopB)); await sleep(2000)) ch = await chain(); c.ok('Loop A is known to take its prices from Loop B', ch.includes(P.loopB) || ch.includes(S.loopB), ch);
    await ems.open('Pricelists', T.need('loopB')); const keep = ems.pickWait; ems.pickWait = 6000; let offeredA = true;
    try { await ems.addRow('Rules', {'Apply': 'Discount', 'Discount': 5, 'Other Pricelist': P.loopA}); } catch (e) { if (!/does not offer/.test(e.message)) throw e; offeredA = false; } finally { ems.pickWait = keep; await ems.discard().catch(() => {}); }
    c.eq('the rule that would close the loop is offered', offeredA, false);
    c.eq('rules of Loop B', (await api.related('Pricelists', S.loopB, 'Rules', [])).length, 0);
    for (const k of ['loopA', 'loopB']) await c.until('Pricelists', T.need(k), {'Status': 'OK', 'Reason': ''}, 90);
    await fresh('Orders', 'Quotations & Orders'); for (const k of ['loopA', 'loopB']) c.eq(`${k} offered on a quotation`, await offered(P[k], true), true); c.eq('Dealer prices offered', await offered(P.dealerPrices, true), true); await ems.cancelNew();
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
