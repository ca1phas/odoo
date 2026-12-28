// ═══ part 1
S.names = S.names || {buyer: T.name('Lock Buyer'), item: T.name('lock item')}; const N = S.names, zero = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) === 0;
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }, names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const quote = async (c, key) => { if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name(key + ' order')}); await ems.addRow('Order Lines', {'Product': N.item, 'Quantity': 2}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } await c.until('Orders', S[key], {'Untaxed Amount': 200, 'Tax': 20, 'Total': 220}, 60); };
await T.step(1, async c => {
  c.eq('Lock Confirmed Sales of the company', (await api.find('Companies', '', ['Lock Confirmed Sales']))[0]['Lock Confirmed Sales'], 'off');
  if (!S.buyer) { const r = await ems.create('Contacts', {'Name': N.buyer, 'Country': 'Malaysia'}, 'Customers'); c.saved('customer', r); S.buyer = r.rowId; }
  if (!S.item) { const r = await ems.create('Products', {'Name': N.item, 'Sales Price': 100, 'Cost': 60, 'Sales Taxes': '10% G', 'Track Inventory': 'on', 'Invoicing Policy': 'Ordered quantities'}, 'Products'); c.saved('product', r); S.item = r.rowId; } await c.lines('Products', T.need('item'), 'Variants', [{'Product': N.item}], {secs: 60});
  if (!S.stock) { const r = await ems.create('Stock', {'Product': N.item, 'Location': 'WH/Stock', 'Counted': 20}, 'Stock'); c.saved('stock line', r); S.stock = r.rowId; } if (zero((await api.get('Stock', T.need('stock'), ['On Hand']))['On Hand'])) { await ems.open('Stock', S.stock); await press(c, 'Apply'); } await c.until('Stock', S.stock, {'On Hand': 20}, 90);
  for (const k of ['early', 'locked', 'late']) await quote(c, k);
  if ((await api.get('Orders', S.early, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.early); await press(c, 'Confirm'); } await c.until('Orders', S.early, {'Status': 'Sales Order'}, 60); S.earlyOut = S.earlyOut || await born('Orders', S.early, 'Deliveries'); await c.until('Transfers', T.need('earlyOut'), {'Status': 'Ready'}, 90);
  await c.rec('Orders', S.early, {'Locked': 'off'}); await ems.open('Orders', S.early); const b = await names(); c.ok('Cancel is offered', b.includes('Cancel'), b.join(', ')); c.eq('Locked on the form', await ems.value('Locked'), 'off');
}, {limit: 420});

// ═══ part 2
const N = S.names, Co = process.mainModule.require(path.join(L.ROOT, 'lib/company.js'))(ems, api, L, log), F = 'Lock Confirmed Sales', O = 'Orders', clock = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }, names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name), status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const qty = async id => (await api.related(O, id, 'Order Lines', ['Quantity'])).map(x => Number(x.Quantity)).join(), lockedOnes = async () => (await api.find(O, '', ['Number', 'Customer'], {where: {'Locked': true}, pageSize: 200}));
const shut = async f => { const {loc} = await ems.item(f); if (!(await loc.count())) return 'not on the form'; await loc.scrollIntoViewIfNeeded().catch(() => {}); return !(await loc.locator('.hap-select:not(.hap-select-disabled)').count()) && (await ems.state(f)).readonly; };   // a relation drawn as a dropdown with its card under it reads "readonly" from ems.state even when it is open
log('at the start:', await Co.four()); S.before = S.before || (await lockedOnes()).map(x => x._rowid);
if (T.done[1] !== 'pass') log('step 1 did not pass: the switch stays off'); else try {
  await T.step(2, async c => {
    const old = await Co.stored(F); c.eq('old value', old, 'off'); c.eq('the same as kept in the file', old, Co.before(F)); S.old = old; S.since = clock();
    const r = await Co.on(F); c.ok('saved: on the form only this field differed from the record', r.ok, `${r.compared} fields compared, ${r.secs} s`); c.eq('other fields of the record that changed', r.changed.filter(x => x !== Co.HOURLY && x !== 'Lock confirmed sales text').join(', '), ''); S.onAt = r.at; c.eq('on the reloaded page', (await Co.screen(F)).value, 'on');
  }, {again: true, limit: 200});
  if (T.done[2] === 'pass') {
    await T.step(3, async c => {
      if (await status(O, T.need('locked')) !== 'Sales Order') { await ems.open(O, S.locked); await press(c, 'Confirm'); } await c.until(O, S.locked, {'Status': 'Sales Order', 'Locked': 'on'}, 60); S.lockedOut = S.lockedOut || await born(O, S.locked, 'Deliveries');
      await ems.open(O, S.locked); await c.form({'Status': 'Sales Order', 'Locked': 'on'}); await c.rec(O, T.need('early'), {'Status': 'Sales Order', 'Locked': 'off'}); await ems.open(O, S.early); c.eq('Delivery Date of the order confirmed before is closed', await shut('Delivery Date'), false);
    }, {limit: 200});
    await T.step(4, async c => {
      await ems.open(O, T.need('locked')); const b = await names(); c.ok('Cancel is not offered', !b.includes('Cancel'), b.join(', ')); for (const f of ['Customer', 'Invoice Address', 'Delivery Address', 'Delivery Date', 'Order Lines']) c.eq(`${f} is closed`, await shut(f), true);
      const it = await ems.item('Order Lines'); const add = await it.loc.getByText(/^\s*(\+\s*)?(Add a line|Add Line|Add Row|Row|Add)\s*$/i).filter({visible: true}).count() + await it.loc.locator('.icon-plus:visible, .icon-add:visible').count(); c.eq('ways to add a line', add, 0);
      await ems.openRow('Order Lines', 1); const q = await ems.state('Quantity', {ws: 'Order Lines'}), u = await ems.state('Unit Price', {ws: 'Order Lines'}); c.ok('Quantity and Unit Price of the line are closed', q.shown && q.readonly && u.shown && u.readonly, JSON.stringify([q.readonly, u.readonly])); await ems.closeRow(); await ems.reload();
      await c.rec(O, S.locked, {'Status': 'Sales Order', 'Total': 220}); c.eq('pieces', await qty(S.locked), 2);
    }, {limit: 150});
    await T.step(5, async c => {
      await c.until('Transfers', T.need('lockedOut'), {'Status': /Ready|Done/}, 60); if (await status('Transfers', S.lockedOut) !== 'Done') { await ems.open('Transfers', S.lockedOut); await press(c, 'Validate'); } await c.until('Transfers', S.lockedOut, {'Status': 'Done'}, 90); await c.lines('Transfers', S.lockedOut, 'Operations', [{'Product': N.item, 'Demand': 2, 'Quantity': 2}], {secs: 30});
      if (!S.invoice) { await c.until(O, S.locked, {'Delivery Status': 'Fully Delivered', 'Invoice Status': 'To Invoice'}, 90); await ems.open(O, S.locked); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.invoice = await born(O, S.locked, 'Invoices'); } await c.until('Invoices', T.need('invoice'), {'Type': 'Customer Invoice', 'Total': 220}, 60);
      if (await status('Invoices', S.invoice) !== 'Posted') { await sleep(4000); await ems.open('Invoices', S.invoice); await press(c, 'Confirm'); } await c.until('Invoices', S.invoice, {'Status': 'Posted', 'Total': 220}, 90); await c.rec(O, S.locked, {'Locked': 'on', 'Status': 'Sales Order'});
    }, {limit: 420});
    await T.step(6, async c => {
      if (await qty(T.need('locked')) !== '3') { await ems.open(O, S.locked); await ems.fill({'Locked': 'off'}); await sleep(1000); await ems.editRow('Order Lines', 1, {'Quantity': 3}); c.saved('Locked unticked and 3 pieces typed, saved once', await ems.save()); }
      await c.until(O, S.locked, {'Total': 330}, 60); S.thirdOut = S.thirdOut || await born(O, S.locked, 'Deliveries', [T.need('lockedOut')]); await c.until('Transfers', T.need('thirdOut'), {'Status': 'Ready'}, 60); await c.lines('Transfers', S.thirdOut, 'Operations', [{'Product': N.item, 'Demand': 1}], {secs: 30}); await c.rec(O, S.locked, {'Locked': 'off'});
    }, {limit: 330});
  }
} finally {
  try {
    await T.step(7, async c => {
      const r = await Co.off(F); c.ok('put back', r.ok, r.ok ? `at ${r.at}` : r.why); S.offAt = r.at; c.eq('on the reloaded page', (await Co.screen(F)).value, 'off'); c.eq('stored', await Co.stored(F), Co.before(F));
      c.eq('fields that differ from before the test', r.differs.filter(x => x !== Co.HOURLY).join(', '), ''); c.eq('fields in the log of the company', [...new Set((await Co.history(S.since)).map(x => x.field))].filter(x => x !== Co.HOURLY && x !== 'Lock confirmed sales text').join(', '), F); c.saw(`it was on from ${S.onAt} to ${S.offAt}`);
    }, {again: true, limit: 300});
  } finally { const z = await Co.off(F); log('at the end: put back', z.ok, '| differs from before:', z.differs.join(', ') || 'nothing', '|', await Co.four()); }
}
const more = (await lockedOnes()).filter(x => !S.before.includes(x._rowid) && x._rowid !== S.locked); log('orders of others locked in these minutes:', more.map(x => `${x.Number} (${x.Customer})`).join(' ; ') || 'none');

// ═══ part 3
const N = S.names, Co = process.mainModule.require(path.join(L.ROOT, 'lib/company.js'))(ems, api, L, log), F = 'Lock Confirmed Sales', O = 'Orders';
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }, names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name), status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
await T.step(8, async c => {
  c.eq('the setting of the company', await Co.stored(F), Co.before(F)); const t = Date.now(); if (/^Quotation/.test(await status(O, T.need('late')))) { await ems.open(O, S.late); await press(c, 'Confirm'); } await c.until(O, S.late, {'Status': /^(Sales Order|Cancelled)$/}, 60); S.lateOut = S.lateOut || await born(O, S.late, 'Deliveries');
  await sleep(Math.max(0, 40000 - (Date.now() - t))); await c.rec(O, S.late, {'Locked': 'off'});
  if (Number((await api.get(O, S.late, ['Total'])).Total) !== 440) { await ems.open(O, S.late); c.eq('Locked on the form', await ems.value('Locked'), 'off'); await ems.editRow('Order Lines', 1, {'Quantity': 4}); c.saved('4 pieces', await ems.save()); } await c.until(O, S.late, {'Total': 440}, 60);
  if (await status(O, S.late) !== 'Cancelled') { const d = await poll(async () => { let n = 0; for (const x of await api.related(O, S.late, 'Deliveries', [])) for (const l of await api.related('Transfers', x._rowid, 'Operations', ['Demand'])) n += Number(l.Demand); return n; }, n => n === 4, 60); c.eq('pieces on its deliveries', d, 4); }
  for (const k of ['early', 'late']) { if (await status(O, T.need(k)) !== 'Cancelled') { await ems.open(O, S[k]); await press(c, 'Cancel'); } await c.until(O, S[k], {'Status': 'Cancelled'}, 60); await sleep(5000); }
  for (const k of ['early', 'late']) for (const d of await api.related(O, S[k], 'Deliveries', [])) await c.until('Transfers', d._rowid, {'Status': 'Cancelled'}, 60);
  c.eq('fields of the company that differ from before the test', (await Co.diff()).filter(x => x !== Co.HOURLY).join(', '), '');
}, {limit: 330});
