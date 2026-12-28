const rule = () => T.need('rule');
await T.step(6, async c => {
  const N = S.names; if (!S.D) S.D = await transfer(c, 'Delivery Orders', B.customer, [[N.filter, 20]], {'Source Document': T.name('delivery 08')}); await toDo(c, T.need('D')); await done(c, S.D); await inAll(c, 'filter', 21, 126);
  if (!S.po2) { await c.until(RR, rule(), {'On Hand': 21, 'Forecast': 21, 'To Order': zero}, 120); await onRule(c, rule(), 'Order To Max'); const x = await poll(async () => (await orders()).filter(y => y._rowid !== S.po1), undefined, 150); S.po2 = x && x[0] && x[0]._rowid; }
  await c.until(PO, T.need('po2'), {'Status': /RFQ/, 'Untaxed Amount': 144}, 90); await c.lines(PO, S.po2, 'Order Lines', [{'Product': N.filter, 'Quantity': 24, 'Unit Price': 6}], {secs: 60}); await c.until(RR, rule(), {'Forecast': 45, 'To Order': zero}, 120);
}, {limit: 540});
await T.step(7, async c => {
  c.saved('7 by hand', await ems.edit(RR, rule(), {'Quantity To Order Override': 7})); await c.until(RR, rule(), {'To Order': 7, 'Quantity To Order Override': 7}, 60); await sleep(4000); await onRule(c, rule(), 'Undo Manual Quantity', {'To Order': zero, 'Quantity To Order Override': zero}, 60); c.saw('0 in Quantity To Order Override means no quantity by hand, as in Odoo (qty_to_order_manual = 0); step 8 shows that To Order is reckoned again');
}, {limit: 240});
await T.step(8, async c => {
  const N = S.names; c.saved('Min 60, Max 80', await ems.edit(RR, rule(), {'Min': 60, 'Max': 80})); await c.until(RR, rule(), {'To Order': 36, 'Forecast': 45}, 90); await sleep(3000);
  await ems.open(RR, rule()); const p = await ems.press('Snooze', {fill: {'Snooze for': 'Custom'}}); c.refused('Custom without a date', p, /Snoozed Until|required|Please fill/i); await page1.locator('.hap-modal:visible .hap-modal-close').last().click().catch(() => {}); await sleep(800); await c.rec(RR, rule(), {'Snoozed Until': ''});
  await ems.open(RR, rule()); c.saved('1 Week', await ems.press('Snooze', {fill: {'Snooze for': '1 Week'}})); await c.until(RR, rule(), {'Snoozed Until': T.day(7)}, 60); c.eq('rules in To Replenish while it sleeps', (await listedRules('To Replenish', N.filter)).length, 0);
  const a = await ems.edit(RR, rule(), {'Trigger': 'Auto'}); c.refused('Auto while it sleeps', a, /only snooze manual rules/i); await ems.discard(); await c.rec(RR, rule(), {'Trigger': 'Manual'});
  c.saved('no date', await ems.edit(RR, rule(), {'Snoozed Until': ''})); await c.until(RR, rule(), {'Snoozed Until': '', 'To Order': 36}, 60); c.eq('rules in To Replenish again', (await listedRules('To Replenish', N.filter)).length, 1);
}, {limit: 420});
await T.step(9, async c => {
  const N = S.names; await onRule(c, rule(), 'Automate', {'Trigger': 'Auto'}); await c.until(PO, T.need('po2'), {'Untaxed Amount': 360}, 150); await c.lines(PO, S.po2, 'Order Lines', [{'Product': N.filter, 'Quantity': 60, 'Unit Price': 6}], {secs: 60}); c.eq('requests for the vendor', (await orders()).length, 2); await c.until(RR, rule(), {'Forecast': 81, 'To Order': zero}, 120);
  await sleep(3000); c.saved('back to Manual', await ems.edit(RR, rule(), {'Trigger': 'Manual'})); await c.until(RR, rule(), {'Trigger': 'Manual', 'To Order': zero}, 60);
}, {limit: 420});
