// ═══ part 1
S.names = S.names || {buyer: T.name('Limit Buyer'), free: T.name('No Limit Buyer'), item: T.name('limit item')}; const N = S.names, num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }, status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
const quote = async (c, key, who, qty) => { if (!S[key]) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': who, 'Customer Reference': T.name(key + ' quotation')}); await ems.addRow('Order Lines', {'Product': N.item, 'Quantity': qty}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } await c.until('Orders', S[key], {'Total': qty * 110}, 60); };
await T.step(1, async c => {
  const co = (await api.find('Companies', '', ['Company Name', 'Sales Credit Limit']))[0]; c.eq('Sales Credit Limit of the company', co['Sales Credit Limit'], 'off');
  if (!S.buyer) { await ems.startNew('Contacts', 'Customers'); await ems.fill({'Name': N.buyer, 'Country': 'Malaysia', 'Partner Limit': 'on'}); await ems.idle(500, 5000); await ems.fill({'Credit Limit': 1000}); const r = await ems.submit(); c.saved('customer with a limit', r); S.buyer = r.rowId; }
  if (!S.free) { const r = await ems.create('Contacts', {'Name': N.free, 'Country': 'Malaysia'}, 'Customers'); c.saved('customer without a limit', r); S.free = r.rowId; }
  if (!S.item) { const r = await ems.create('Products', {'Name': N.item, 'Sales Price': 100, 'Sales Taxes': '10% G', 'Invoicing Policy': 'Ordered quantities', 'Track Inventory': 'off'}, 'Products'); c.saved('product', r); S.item = r.rowId; }
  await c.rec('Contacts', T.need('buyer'), {'Partner Limit': 'on', 'Credit Limit': 1000}); await c.rec('Contacts', T.need('free'), {'Partner Limit': 'off'}); await c.rec('Products', T.need('item'), {'Product Type': 'Goods', 'Track Inventory': 'off', 'Sales Price': 100, 'Sales Taxes': '10% G', 'Invoicing Policy': 'Ordered quantities'}); await c.lines('Products', S.item, 'Variants', [{'Product': N.item}], {secs: 60});
  await quote(c, 'first', N.buyer, 8); if (await status('Orders', S.first) !== 'Sales Order') { await ems.open('Orders', S.first); await press(c, 'Confirm'); } await c.until('Orders', S.first, {'Status': 'Sales Order', 'Invoice Status': S.invoice ? /./ : 'To Invoice'}, 90);
  if (!S.invoice) { await ems.open('Orders', S.first); await press(c, 'Create Invoice', {fill: {'One Invoice For': 'Each order'}}); S.invoice = await born('Orders', S.first, 'Invoices'); } await c.until('Invoices', T.need('invoice'), {'Total': 880}, 90);
  if (await status('Invoices', S.invoice) !== 'Posted') { await sleep(5000); await ems.open('Invoices', S.invoice); await press(c, 'Confirm'); } await c.until('Invoices', S.invoice, {'Status': 'Posted', 'Payment Status': 'Not Paid', 'Amount Due': 880}, 90);
  await quote(c, 'small', N.buyer, 1); await quote(c, 'large', N.buyer, 2); await quote(c, 'open', N.free, 50);
  for (const k of ['small', 'large', 'open']) await c.rec('Orders', S[k], {'Status': 'Quotation', 'Credit Warning': ''});
  await ems.open('Orders', S.large); c.eq('a warning on the screen', await ems.visible('Credit Warning'), false);
}, {limit: 420});

// ═══ part 2
const N = S.names, Co = process.mainModule.require(path.join(L.ROOT, 'lib/company.js'))(ems, api, L, log), F = 'Sales Credit Limit', clock = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' '), zero = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }, status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
// the warning as it is stored and as a person sees it; what = '' : none at all, neither the text nor the field
const warning = async (c, ws, id, what, says, secs = 60) => { const g = await c.until(ws, id, {'Credit Warning': what}, secs); await ems.open(ws, id); const seen = await ems.visible('Credit Warning'); if (what === '') c.eq(says + ': a warning on the screen', seen, false); else { c.eq(says + ': a warning on the screen', seen, true); c.eq(says + ': its text', await ems.value('Credit Warning'), what); } return g['Credit Warning']; };
const text = (due) => new RegExp('Limit Buyer has reached its credit limit of RM 1,000\\.00.*RM ' + due.replace('.', '\\.') + '(\\D|$)');
log('at the start:', await Co.four());
if (T.done[1] !== 'pass') log('step 1 did not pass: the switch stays off'); else try {
  await T.step(2, async c => {
    // the setting says that it warns on draft invoices too: one of 220.00, typed by hand before the switch
    if (!S.draft) { await ems.startNew('Invoices', 'Invoices'); await ems.fill({'Type': 'Customer Invoice'}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': N.buyer, 'Customer Reference': T.name('draft invoice')}); await sleep(2000); await ems.addRow('Lines', {'Product': N.item, 'Quantity': 2, 'Unit Price': 100, 'Taxes': '10% G'}); const r = await ems.submit(); c.saved('draft invoice', r); S.draft = r.rowId; }
    await c.until('Invoices', T.need('draft'), {'Status': 'Draft', 'Total': 220, 'Credit Warning': ''}, 60);
    // The app works through all contacts one by one after the switch, the oldest first: 720 contacts took 8 minutes (first try, 27 Dec, 03:02 to 03:10; then the draft invoice showed its warning).
    // So that the switch is on for a few minutes only, the credit controller types this customer's limit while it is on; the app then works out this one customer at once (Contacts - A customer's credit limit).
    if (Number((await api.get('Contacts', S.buyer, ['Credit Limit']))['Credit Limit']) !== 900) { await ems.open('Contacts', S.buyer); await ems.fill({'Credit Limit': 900}); c.saved('limit of 900.00 before the switch', await ems.save()); } await c.until('Contacts', S.buyer, {'Credit Limit': 900, 'Limit that holds': zero}, 60);
    const old = await Co.stored(F), lim = await Co.stored('Default Credit Limit'); c.eq('old value', old, 'off'); c.eq('old Default Credit Limit', lim, ''); c.eq('the same as kept in the file', old, Co.before(F)); S.old = {on: old, limit: lim}; S.since = clock();
    const r = await Co.on(F); c.ok('saved: on the form only this field differed from the record', r.ok, `${r.compared} fields compared, ${r.secs} s`); c.eq('other fields of the record that changed', r.changed.filter(x => x !== Co.HOURLY).join(', '), ''); S.onAt = r.at;
    const s = await Co.screen(F); c.eq('on the reloaded page', s.value, 'on'); c.eq('Default Credit Limit on the page', s.limit, '');
  }, {again: true, limit: 300});
  if (T.done[2] === 'pass') {
    await T.step(3, async c => {
      const t = Date.now(); await ems.open('Contacts', T.need('buyer')); await ems.fill({'Credit Limit': 1000}); c.saved('the limit of 1,000.00', await ems.save()); await c.until('Contacts', S.buyer, {'Credit Limit': 1000, 'Limit that holds': 1000, 'Total Receivable': 880, 'Still to Invoice': zero}, 120); c.saw(`the limit held for this customer ${Math.round((Date.now() - t) / 1000)} s after it was typed`);
      c.saw('the text: ' + await warning(c, 'Orders', T.need('large'), text('1,100.00'), 'large')); await warning(c, 'Orders', T.need('small'), '', 'small'); await warning(c, 'Invoices', S.draft, text('1,100.00'), 'draft invoice of 220.00');
    }, {limit: 330});
    if (T.done[3] === 'pass') {
      await T.step(4, async c => { await ems.open('Contacts', T.need('buyer')); await c.form({'Total Receivable': 880, 'Still to Invoice': zero}); await warning(c, 'Orders', T.need('open'), '', 'quotation of 5,500.00 without a limit'); await c.rec('Orders', S.open, {'Total': 5500}); }, {limit: 150});
      await T.step(5, async c => {
        if (await status('Orders', T.need('large')) !== 'Sales Order') { await ems.open('Orders', S.large); const p = await press(c, 'Confirm'); c.saw('window of Confirm: ' + (p.window || 'none')); } await c.until('Orders', S.large, {'Status': 'Sales Order', 'Credit Warning': ''}, 60);
        await c.until('Contacts', S.buyer, {'Still to Invoice': 220, 'Total Receivable': 880}, 120); await warning(c, 'Orders', T.need('small'), text('1,210.00'), 'small');
      }, {limit: 260});
      await T.step(6, async c => {
        if ((await api.get('Invoices', T.need('invoice'), ['Payment Status']))['Payment Status'] !== 'Paid') { await ems.open('Invoices', S.invoice); await press(c, 'Pay', {fill: {'Payment Method': 'Manual Payment (Bank)', 'Payment Date': T.day(0)}}); } await c.until('Invoices', S.invoice, {'Payment Status': 'Paid', 'Amount Due': zero}, 90);
        await c.until('Contacts', S.buyer, {'Total Receivable': zero, 'Still to Invoice': 220}, 120); await warning(c, 'Orders', T.need('small'), '', 'small', 15);
      }, {limit: 300});
      await T.step(7, async c => {
        // As long as a payment does not reach the customer's figures (step 6), the next quotation for that customer does it: the app works the customer out again when one is made. So this step is judged on its own.
        if (!zero((await api.get('Contacts', S.buyer, ['Total Receivable']))['Total Receivable'])) {
          if (!S.third) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Customer': N.buyer, 'Customer Reference': T.name('third quotation')}); await ems.addRow('Order Lines', {'Product': N.item, 'Quantity': 1}); const r = await ems.submit(); c.saved('another quotation', r); S.third = r.rowId; }
          await c.until('Contacts', S.buyer, {'Total Receivable': zero, 'Still to Invoice': 220}, 90); c.saw('the paid 880.00 went off the customer only when another quotation was made for him');
        }
        if (Number((await api.get('Orders', T.need('small'), ['Total'])).Total) !== 880) { await ems.open('Orders', S.small); await ems.editRow('Order Lines', 1, {'Quantity': 8}); c.saved('8 pieces', await ems.save()); } await c.until('Orders', S.small, {'Total': 880, 'Status': 'Quotation'}, 60); await warning(c, 'Orders', S.small, text('1,100.00'), 'small');
      }, {limit: 260});
    }
  }
} finally {
  try {
    await T.step(8, async c => {
      const r = await Co.off(F); c.ok('put back', r.ok, r.ok ? `at ${r.at}` : r.why); S.offAt = r.at; const s = await Co.screen(F); c.eq('on the reloaded page', s.value, 'off'); c.eq('stored', await Co.stored(F), Co.before(F)); c.eq('Default Credit Limit stored', await Co.stored('Default Credit Limit'), Co.before('Default Credit Limit'));
      c.eq('fields that differ from before the test', r.differs.filter(x => x !== Co.HOURLY).join(', '), ''); c.eq('fields in the log of the company', [...new Set((await Co.history(S.since)).map(x => x.field))].filter(x => x !== Co.HOURLY).join(', '), F); c.saw(`it was on from ${S.onAt} to ${S.offAt}`);
    }, {again: true, limit: 300});
  } finally { const z = await Co.off(F); log('at the end: put back', z.ok, '| differs from before:', z.differs.join(', ') || 'nothing', '|', await Co.four()); }
}

// ═══ part 3
const N = S.names, Co = process.mainModule.require(path.join(L.ROOT, 'lib/company.js'))(ems, api, L, log), F = 'Sales Credit Limit', zero = x => Number(String(x || 0).replace(/[^\d.-]/g, '')) === 0;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }, status = async (ws, id) => (await api.get(ws, id, ['Status'])).Status;
// the customers and addresses for whom the app still holds a limit (names only)
const inForce = async () => { const m = L.wsMeta('Contacts'), f = L.fieldOf(m, 'Limit that holds'), n = L.fieldOf(m, 'Name').controlId, d = await api.call('Worksheet/GetFilterRows', {worksheetId: m.id, viewId: m.id, appId: L.APP, searchType: 1, status: 1, pageSize: 100, pageIndex: 1, keyWords: '', filterControls: [{controlId: f.controlId, dataType: f.type, spliceType: 1, dynamicSource: [], filterType: 13, value: '0', values: ['0']}], sortControls: [], isGetWorksheet: false}); return (d.data || []).map(r => r[n] || 'an address'); };
await T.step(9, async c => {
  c.eq('the setting of the company', await Co.stored(F), Co.before(F)); const t = Date.now(); await c.until('Contacts', T.need('buyer'), {'Limit that holds': zero, 'Partner Limit': 'on', 'Credit Limit': 1000}, 720); c.saw(`the app had worked through all contacts up to this one ${Math.round((Date.now() - t) / 1000)} s after this step began; switched off at ${S.offAt}`);
  // Switched off means off for everybody. The app goes through all contacts after each change of the switch, but while it is still busy with the switch-on (8 minutes) the switch-off starts no run of its own: the customers handled before keep their limit (seen 27 Dec, 03:46)
  const left = await inForce(); c.eq('customers and addresses with a limit still in force', left.join(', '), '');
  for (const k of ['small', 'large', 'open']) { await c.until('Orders', T.need(k), {'Credit Warning': ''}, 30); } await c.until('Invoices', T.need('draft'), {'Credit Warning': ''}, 30); await ems.open('Orders', S.small); c.eq('a warning on the screen', await ems.visible('Credit Warning'), false);
  await ems.open('Contacts', S.buyer); await ems.tab('Sales & Purchase').catch(() => {}); c.eq('the tab is open: Partner Limit is seen', await ems.visible('Partner Limit'), true); for (const f of ['Total Receivable', 'Still to Invoice']) c.eq(f + ' is seen', await ems.visible(f), false);
  for (const k of ['small', 'open', 'large', ...(S.third ? ['third'] : [])]) { if (await status('Orders', S[k]) !== 'Cancelled') { await ems.open('Orders', S[k]); await press(c, 'Cancel'); } await c.until('Orders', S[k], {'Status': 'Cancelled'}, 60); await sleep(5000); }
  if (await status('Invoices', S.draft) !== 'Cancelled') { await ems.open('Invoices', S.draft); await press(c, 'Cancel'); } await c.until('Invoices', S.draft, {'Status': 'Cancelled'}, 60);
  c.eq('fields of the company that differ from before the test', (await Co.diff()).filter(x => x !== Co.HOURLY).join(', '), '');
}, {limit: 1100, again: true});
// leave nobody behind with a limit: on and straight off again, so that the run which this starts finds the switch off at every contact with a limit of its own
if ((await inForce()).length) {
  try { await Co.on(F); } finally { const z = await Co.off(F); log('clean-up: off again', z.ok, z.at, '| differs from before:', z.differs.join(', ') || 'nothing'); }
  let n = 1; for (const t0 = Date.now(); n && Date.now() - t0 < 800000; ) { await sleep(20000); n = (await inForce()).length; } log(n ? `STILL ${n} CONTACTS WITH A LIMIT IN FORCE` : 'clean-up: no contact has a limit in force any more');
}
