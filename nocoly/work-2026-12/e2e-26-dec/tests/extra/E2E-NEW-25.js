// ═══ part 1
S.names = S.names || {vendor: T.name('Approval Vendor'), big: T.name('big machine'), taxed: T.name('taxed machine')}; const N = S.names;
const product = async (c, key, v) => { if (!S[key]) { await ems.startNew('Products', 'Products'); await ems.fill({...v, 'Purchase': 'on'}); await ems.idle(500, 5000); if (!v['Purchase Taxes']) { const t = await ems.value('Purchase Taxes').catch(() => ''); if (t) { c.saw(`a new product starts with the purchase tax ${t}`); await ems.fill({'Purchase Taxes': ''}); } } const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } await c.rec('Products', T.need(key), {'Name': v.Name, 'Product Type': 'Goods', 'Purchase': 'on', 'Track Inventory': 'on', 'Purchase Taxes': v['Purchase Taxes'] || ''}); await c.lines('Products', S[key], 'Variants', [{'Product': v.Name}], {secs: 60}); };
const request = async (c, key, product, qty, net, tax) => { if (!S[key]) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.vendor, 'Vendor Reference': T.name(key)}); await ems.addRow('Order Lines', {'Product': product, 'Quantity': qty, 'Unit Price': 10000}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } await c.until('Purchase Orders', S[key], {'Status': 'RFQ', 'Untaxed Amount': net, 'Taxes': tax, 'Total': net + tax}, 90); };
await T.step(1, async c => {
  if (!S.vendor) { const r = await ems.create('Contacts', {'Name': N.vendor, 'Country': 'Malaysia'}, 'Vendors'); c.saved('vendor', r); S.vendor = r.rowId; }
  await product(c, 'big', {'Name': N.big}); await product(c, 'taxed', {'Name': N.taxed, 'Purchase Taxes': '10% G'});
  await request(c, 'below', N.big, 99, 990000, 0); await request(c, 'limit', N.big, 100, 1000000, 0); await request(c, 'with tax', N.taxed, 92, 920000, 92000);
  await ems.open('Purchase Orders', S.limit); await c.form({'Status': 'RFQ', 'Total': 1000000});
}, {limit: 300});

// ═══ part 2
const N = S.names, Co = process.mainModule.require(path.join(L.ROOT, 'lib/company.js'))(ems, api, L, log), F = 'Purchase Approval Minimum Amount', PO = 'Purchase Orders', clock = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }, names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const status = async id => (await api.get(PO, id, ['Status'])).Status, receipts = async id => (await api.related(PO, id, 'Receipts', [])).length;
const confirm = async (c, id) => { if (/^RFQ/.test(await status(id))) { await ems.open(PO, id); await press(c, 'Confirm Order'); } return Date.now(); };
const waits = async (c, id) => {      // the order waits: seen on the record and on the screen, and no receipt comes for 25 s
  const t = await confirm(c, id); await c.until(PO, id, {'Status': 'To Approve', 'Confirmation Date': ''}, 60); await ems.reload(); await c.form({'Status': 'To Approve'});
  const b = await names(); c.ok('Approve Order is offered; Confirm Order and Create Bill are not', b.includes('Approve Order') && !b.includes('Confirm Order') && !b.includes('Create Bill'), b.join(', ')); await sleep(Math.max(0, 25000 - (Date.now() - t))); c.eq('receipts', await receipts(id), 0);
};
log('at the start:', await Co.four());
try {
  await T.step(2, async c => {
    const old = await Co.stored(F); c.eq('old value', old, ''); c.eq('the same as kept in the file', old, Co.before(F)); S.old = old === '' ? 'empty' : old; S.since = S.since || clock();
    const r = await Co.on(F, 1000000); c.ok('saved: on the form only this field differed from the record', r.ok, `${r.compared} fields compared, ${r.secs} s`); c.eq('other fields of the record that changed', r.changed.join(', '), ''); S.onAt = r.at;
    c.eq('stored now', await Co.stored(F), 1000000); c.eq('on the reloaded page', (await Co.screen(F)).value, 1000000);
  }, {again: true, limit: 200});
  if (T.done[2] === 'pass') {
    await T.step(3, async c => {
      await confirm(c, T.need('below')); await c.until(PO, S.below, {'Status': 'Purchase Order', 'Confirmation Date': /\d/}, 60); S.belowIn = S.belowIn || await born(PO, S.below, 'Receipts');
      await c.lines('Transfers', T.need('belowIn'), 'Operations', [{'Product': N.big, 'Demand': 99}], {secs: 60}); c.eq('receipts', await receipts(S.below), 1);
    }, {limit: 220});
    await T.step(4, async c => { await waits(c, T.need('limit')); }, {limit: 160});
    await T.step(5, async c => { await waits(c, T.need('with tax')); await c.rec(PO, S['with tax'], {'Untaxed Amount': 920000, 'Total': 1012000}); }, {limit: 160});
    await T.step(6, async c => {
      if (await status(T.need('limit')) === 'To Approve') { await ems.open(PO, S.limit); await press(c, 'Approve Order'); } const g = await c.until(PO, S.limit, {'Status': 'Purchase Order', 'Confirmation Date': /\d/}, 60);
      const at = Date.parse(String(g['Confirmation Date']).slice(0, 19).replace(' ', 'T') + '+08:00'); c.ok('Confirmation Date is now', Math.abs(Date.now() - at) < 180000, `${g['Confirmation Date']}, now ${clock()}`);
      S.limitIn = S.limitIn || await born(PO, S.limit, 'Receipts'); await c.lines('Transfers', T.need('limitIn'), 'Operations', [{'Product': N.big, 'Demand': 100}], {secs: 60}); c.eq('receipts', await receipts(S.limit), 1);
    }, {limit: 220});
    await T.step(7, async c => {
      if (await status(T.need('with tax')) !== 'Cancelled') { await ems.open(PO, S['with tax']); await press(c, 'Cancel'); } await c.until(PO, S['with tax'], {'Status': 'Cancelled', 'Confirmation Date': ''}, 60); await sleep(12000); c.eq('receipts', await receipts(S['with tax']), 0);
    }, {limit: 120});
  }
} finally {
  try {
    await T.step(8, async c => {
      const r = await Co.off(F); c.ok('put back', r.ok, r.ok ? `at ${r.at}` : r.why); S.offAt = r.at; const s = await Co.screen(F); c.eq('on the reloaded page', s.value, ''); c.eq('stored', await Co.stored(F), Co.before(F));
      c.eq('fields that differ from before the test', r.differs.filter(x => x !== Co.HOURLY).join(', '), ''); c.eq('fields in the log of the company', [...new Set((await Co.history(S.since)).map(x => x.field))].filter(x => x !== Co.HOURLY).join(', '), F); c.saw(`it stood at 1,000,000 from ${S.onAt} to ${S.offAt}`);
    }, {again: true, limit: 300});
  } finally { const z = await Co.off(F); log('at the end: put back', z.ok, '| differs from before:', z.differs.join(', ') || 'nothing', '|', await Co.four()); }
}

// ═══ part 3
const N = S.names, Co = process.mainModule.require(path.join(L.ROOT, 'lib/company.js'))(ems, api, L, log), F = 'Purchase Approval Minimum Amount', PO = 'Purchase Orders';
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }, status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
await T.step(9, async c => {
  c.eq('the limit of the company', await Co.stored(F), Co.before(F));
  if (!S.after) { await ems.startNew(PO, 'Requests for Quotation'); await ems.fill({'Vendor': N.vendor, 'Vendor Reference': T.name('after')}); await ems.addRow('Order Lines', {'Product': N.big, 'Quantity': 100, 'Unit Price': 10000}); const r = await ems.submit(); c.saved('after', r); S.after = r.rowId; }
  await c.until(PO, S.after, {'Total': 1000000}, 90); if (/^RFQ/.test(await status(PO, S.after))) { await ems.open(PO, S.after); await press(c, 'Confirm Order'); }
  await c.until(PO, S.after, {'Status': 'Purchase Order', 'Confirmation Date': /\d/}, 60); S.afterIn = S.afterIn || await born(PO, S.after, 'Receipts'); await c.lines('Transfers', T.need('afterIn'), 'Operations', [{'Product': N.big, 'Demand': 100}], {secs: 60});
  for (const k of ['below', 'limit', 'after']) { if (await status(PO, T.need(k)) !== 'Cancelled') { await ems.open(PO, S[k]); await press(c, 'Cancel'); } await c.until(PO, S[k], {'Status': 'Cancelled'}, 60); await sleep(5000); }
  for (const k of ['belowIn', 'limitIn', 'afterIn']) await c.until('Transfers', T.need(k), {'Status': 'Cancelled'}, 60);
  c.eq('fields of the company that differ from before the test', (await Co.diff()).filter(x => x !== Co.HOURLY).join(', '), '');
}, {limit: 300});
