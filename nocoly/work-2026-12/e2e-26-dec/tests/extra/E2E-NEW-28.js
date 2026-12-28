// ═══ part 1
S.names = S.names || {vendor: T.name('Lock Vendor'), part: T.name('lock part')}; const N = S.names, PO = 'Purchase Orders';
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }, names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const request = async (c, key) => { if (!S[key]) { await ems.startNew(PO, 'Requests for Quotation'); await ems.fill({'Vendor': N.vendor, 'Vendor Reference': T.name(key + ' parts')}); await ems.addRow('Order Lines', {'Product': N.part, 'Quantity': 5, 'Unit Price': 20}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } await c.until(PO, S[key], {'Total': 100}, 90); };
await T.step(1, async c => {
  c.eq('Lock Confirmed Purchases of the company', (await api.get('Companies', (await api.find('Companies', '', ['Company Name']))[0]._rowid, ['Lock Confirmed Purchases']))['Lock Confirmed Purchases'], 'off');
  if (!S.vendor) { const r = await ems.create('Contacts', {'Name': N.vendor, 'Country': 'Malaysia'}, 'Vendors'); c.saved('vendor', r); S.vendor = r.rowId; }
  if (!S.part) { await ems.startNew('Products', 'Products'); await ems.fill({'Name': N.part, 'Purchase': 'on'}); await ems.idle(500, 5000); const t = await ems.value('Purchase Taxes').catch(() => ''); if (t) { c.saw(`a new product starts with the purchase tax ${t}`); await ems.fill({'Purchase Taxes': ''}); } const r = await ems.submit(); c.saved('product', r); S.part = r.rowId; }
  await c.rec('Products', T.need('part'), {'Product Type': 'Goods', 'Track Inventory': 'on', 'Purchase': 'on', 'Purchase Taxes': ''}); await c.lines('Products', S.part, 'Variants', [{'Product': N.part}], {secs: 60});
  for (const k of ['early', 'locked', 'late']) await request(c, k);
  if (/^RFQ/.test((await api.get(PO, S.early, ['Status'])).Status)) { await ems.open(PO, S.early); await press(c, 'Confirm Order'); } await c.until(PO, S.early, {'Status': 'Purchase Order'}, 60); S.earlyIn = S.earlyIn || await born(PO, S.early, 'Receipts');
  await c.until('Transfers', T.need('earlyIn'), {'Status': 'Ready'}, 60); await ems.open(PO, S.early); c.eq('Locked on the screen', await ems.visible('Locked'), false); const b = await names(); c.ok('Lock and Cancel are offered, Unlock is not', b.includes('Lock') && b.includes('Cancel') && !b.includes('Unlock'), b.join(', '));
  await c.rec(PO, S.early, {'Locked': 'off'});
}, {limit: 420});

// ═══ part 2
const N = S.names, Co = process.mainModule.require(path.join(L.ROOT, 'lib/company.js'))(ems, api, L, log), F = 'Lock Confirmed Purchases', PO = 'Purchase Orders', clock = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }, names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name), status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const qty = async id => (await api.related(PO, id, 'Order Lines', ['Quantity'])).map(x => Number(x.Quantity)).join(), lockedOnes = async () => (await api.find(PO, '', ['Order Reference', 'Vendor'], {where: {'Locked': true}, pageSize: 200}));
// what a person can still do on the open order: the table, a line, a new line
const closed = async (c, says) => { const t = await ems.state('Order Lines'); c.ok(`${says}: the table of lines is closed`, t.shown && t.readonly, JSON.stringify([t.shown, t.readonly])); const it = await ems.item('Order Lines'); const add = await it.loc.getByText(/^\s*(\+\s*)?(Add a line|Add Line|Add Row|Row|Add)\s*$/i).filter({visible: true}).count() + await it.loc.locator('.icon-plus:visible, .icon-add:visible').count(); c.eq(`${says}: ways to add a line`, add, 0);
  await ems.openRow('Order Lines', 1); const q = await ems.state('Quantity', {ws: 'Purchase Order Lines'}), u = await ems.state('Unit Price', {ws: 'Purchase Order Lines'}); c.ok(`${says}: Quantity and Unit Price of the line are closed`, q.shown && q.readonly && u.shown && u.readonly, JSON.stringify([q.readonly, u.readonly])); await ems.closeRow(); await ems.reload(); };
log('at the start:', await Co.four()); S.before = S.before || (await lockedOnes()).map(x => x._rowid);
try {
  await T.step(2, async c => {
    const old = await Co.stored(F); c.eq('old value', old, 'off'); c.eq('the same as kept in the file', old, Co.before(F)); S.old = old; S.since = S.since || clock();
    const r = await Co.on(F); c.ok('saved: on the form only this field differed from the record', r.ok, `${r.compared} fields compared, ${r.secs} s`); c.eq('other fields of the record that changed', r.changed.filter(x => x !== Co.HOURLY).join(', '), ''); S.onAt = r.at; c.eq('on the reloaded page', (await Co.screen(F)).value, 'on');
  }, {again: true, limit: 200});
  if (T.done[2] === 'pass') {
    await T.step(3, async c => {
      if (/^RFQ/.test(await status(PO, T.need('locked')))) { await ems.open(PO, S.locked); await press(c, 'Confirm Order'); } await c.until(PO, S.locked, {'Status': 'Purchase Order', 'Locked': 'on'}, 60); S.lockedIn = S.lockedIn || await born(PO, S.locked, 'Receipts');
      await ems.open(PO, S.locked); await c.form({'Status': 'Purchase Order', 'Locked': 'on'}); const b = await names(); c.ok('Unlock is offered, Lock is not', b.includes('Unlock') && !b.includes('Lock'), b.join(', ')); await c.rec(PO, T.need('early'), {'Status': 'Purchase Order', 'Locked': 'off'});
    }, {limit: 200});
    await T.step(4, async c => {
      await ems.open(PO, T.need('locked')); const b = await names(); c.ok('Cancel is not offered', !b.includes('Cancel'), b.join(', ')); await closed(c, 'locked'); await c.rec(PO, S.locked, {'Status': 'Purchase Order', 'Total': 100}); c.eq('pieces', await qty(S.locked), 5);
    }, {limit: 150});
    await T.step(5, async c => {
      await c.until('Transfers', T.need('lockedIn'), {'Status': /Ready|Done/}, 60); if (await status('Transfers', S.lockedIn) !== 'Done') { await ems.open('Transfers', S.lockedIn); await press(c, 'Validate'); } await c.until('Transfers', S.lockedIn, {'Status': 'Done'}, 90); await c.lines('Transfers', S.lockedIn, 'Operations', [{'Product': N.part, 'Demand': 5, 'Quantity': 5}], {secs: 30});
      if (!S.bill) { await c.until(PO, S.locked, {'Receipt Status': 'Fully Received', 'Billing Status': 'Waiting Bills'}, 90); await ems.open(PO, S.locked); await press(c, 'Create Bill'); S.bill = await born(PO, S.locked, 'Bills'); } await c.until('Invoices', T.need('bill'), {'Type': 'Vendor Bill', 'Status': 'Draft', 'Total': 100}, 60); await c.rec(PO, S.locked, {'Locked': 'on'});
    }, {limit: 330});
    await T.step(6, async c => {
      if (await qty(T.need('locked')) !== '6') { if ((await api.get(PO, S.locked, ['Locked'])).Locked === 'on') { await ems.open(PO, S.locked); await press(c, 'Unlock'); } await c.until(PO, S.locked, {'Locked': 'off'}, 60); await ems.open(PO, S.locked); await ems.editRow('Order Lines', 1, {'Quantity': 6}); c.saved('6 pieces', await ems.save()); }
      await c.until(PO, S.locked, {'Total': 120}, 60); S.sixthIn = S.sixthIn || await born(PO, S.locked, 'Receipts', [T.need('lockedIn')]); await c.until('Transfers', T.need('sixthIn'), {'Status': 'Ready'}, 60); await c.lines('Transfers', S.sixthIn, 'Operations', [{'Product': N.part, 'Demand': 1}], {secs: 30});
      await c.rec(PO, S.locked, {'Locked': 'off'}); await ems.open(PO, S.locked); await press(c, 'Lock'); await c.until(PO, S.locked, {'Locked': 'on'}, 60); await ems.open(PO, S.locked); const b = await names(); c.ok('Cancel is not offered', !b.includes('Cancel') && b.includes('Unlock'), b.join(', ')); await closed(c, 'locked again'); await c.rec(PO, S.locked, {'Total': 120});
    }, {limit: 330});
  }
} finally {
  try {
    await T.step(7, async c => {
      const r = await Co.off(F); c.ok('put back', r.ok, r.ok ? `at ${r.at}` : r.why); S.offAt = r.at; c.eq('on the reloaded page', (await Co.screen(F)).value, 'off'); c.eq('stored', await Co.stored(F), Co.before(F));
      c.eq('fields that differ from before the test', r.differs.filter(x => x !== Co.HOURLY).join(', '), ''); c.eq('fields in the log of the company', [...new Set((await Co.history(S.since)).map(x => x.field))].filter(x => x !== Co.HOURLY).join(', '), F); c.saw(`it was on from ${S.onAt} to ${S.offAt}`);
    }, {again: true, limit: 300});
  } finally { const z = await Co.off(F); log('at the end: put back', z.ok, '| differs from before:', z.differs.join(', ') || 'nothing', '|', await Co.four()); }
}
const more = (await lockedOnes()).filter(x => !S.before.includes(x._rowid) && x._rowid !== S.locked); log('orders of others locked in these minutes:', more.map(x => `${x['Order Reference']} (${x.Vendor})`).join(' ; ') || 'none');

// ═══ part 3
const N = S.names, Co = process.mainModule.require(path.join(L.ROOT, 'lib/company.js'))(ems, api, L, log), F = 'Lock Confirmed Purchases', PO = 'Purchase Orders';
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }, status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status, names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
await T.step(8, async c => {
  c.eq('the setting of the company', await Co.stored(F), Co.before(F)); const t = Date.now(); if (/^RFQ/.test(await status(PO, T.need('late')))) { await ems.open(PO, S.late); await press(c, 'Confirm Order'); } await c.until(PO, S.late, {'Status': 'Purchase Order'}, 60); S.lateIn = S.lateIn || await born(PO, S.late, 'Receipts');
  await sleep(Math.max(0, 40000 - (Date.now() - t))); await c.rec(PO, S.late, {'Status': /^(Purchase Order|Cancelled)$/, 'Locked': 'off'}); await ems.open(PO, S.late); if (await status(PO, S.late) !== 'Cancelled') { const b = await names(); c.ok('Lock and Cancel are offered, Unlock is not', b.includes('Lock') && b.includes('Cancel') && !b.includes('Unlock'), b.join(', ')); }
  for (const k of ['early', 'late']) { if (await status(PO, T.need(k)) !== 'Cancelled') { await ems.open(PO, S[k]); await press(c, 'Cancel'); } await c.until(PO, S[k], {'Status': 'Cancelled'}, 60); await sleep(5000); }
  if (await status('Invoices', T.need('bill')) !== 'Cancelled') { await ems.open('Invoices', S.bill, 'Bills'); await press(c, 'Cancel'); } await c.until('Invoices', S.bill, {'Status': 'Cancelled'}, 60);
  for (const k of ['earlyIn', 'lateIn']) await c.until('Transfers', T.need(k), {'Status': 'Cancelled'}, 60);
  c.eq('fields of the company that differ from before the test', (await Co.diff()).filter(x => x !== Co.HOURLY).join(', '), '');
}, {limit: 330});
