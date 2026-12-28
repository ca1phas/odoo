// ═══ part 1
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders', I = 'Invoices';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const go = async (c, id, from, button, st) => { await ems.open(RO, id); if ((await api.get(RO, id, ['Status'])).Status === from) await press(c, button); await c.until(RO, id, {'Status': st}, 90); };
const end = async (c, id) => { await go(c, id, 'New', 'Confirm Repair', /Confirmed|Under Repair|Repaired/); await go(c, id, 'Confirmed', 'Start Repair', /Under Repair|Repaired/); await go(c, id, 'Under Repair', 'End Repair', 'Repaired'); };
const make = async (c, key, desc, parts, lab) => { if (!S[key]) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Customer': M.customer, 'Product to Repair': M.machine, 'Repair Description': T.name(desc)}); if (parts) await ems.addRow('Parts', {'Type': 'Add', 'Product': M.gasket, 'Demand': 1}); if (lab) await ems.addRow('Services', {'Service': M.labour, 'Quantity': 1}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } return T.need(key); };
const closed = async (c, id) => { const v = await poll(async () => (await api.get(RO, id, ['Closed'])).Closed, v => /^(1|on|true)$/i.test(v), 420); c.ok('the repair is closed', /^(1|on|true)$/i.test(v), v); };
const invs = async () => (await api.related(RO, S.repair, 'Invoices', [])).map(r => r._rowid);
const lines = async (c, id, lab = 80) => { await c.lines(I, id, 'Lines', [{'Product': M.gasket, 'Quantity': 1, 'Unit Price': 15}, {'Product': M.labour, 'Quantity': 1, 'Unit Price': lab}], {exact: true, secs: 60}); };
const newInvoice = async (c, key) => { if (!S[key]) { const had = await invs(); await ems.open(RO, S.repair); await press(c, 'Create Invoice'); S[key] = (await poll(async () => (await invs()).filter(x => !had.includes(x))))?.[0]; } await c.until(I, T.need(key), {'Status': /Draft|Posted|Cancelled/, 'Untaxed Amount': 95, 'Tax': 7.9, 'Total': 102.9}, 90); await lines(c, S[key]); };
const refusedInvoice = async (c, want) => { const had = await invs(); await ems.open(RO, S.repair); const p = await ems.press('Create Invoice'); c.saw(`press answered ${JSON.stringify([p.ok, p.errors, p.messages]).slice(0, 160)}; the notice should say: ${want}`); await sleep(25000); c.eq('no new invoice', (await invs()).length, had.length); };
await T.step(1, async c => {
  await make(c, 'repair', 'dripping', true, true);
  for (const [from, b, st] of [['New', 'Confirm Repair', 'Confirmed'], ['Confirmed', 'Start Repair', 'Under Repair']]) { await go(c, S.repair, from, b, new RegExp(st + '|Under Repair|Repaired')); if ((await api.get(RO, S.repair, ['Status'])).Status === st) { await ems.open(RO, S.repair); const n = await names(); c.ok(`Create Invoice not offered while ${st}`, !n.includes('Create Invoice'), n.join(',')); } }
  await go(c, S.repair, 'Under Repair', 'End Repair', 'Repaired'); await ems.open(RO, S.repair); const n = await names(); c.ok('offered once Repaired', n.includes('Create Invoice'), n.join(','));
  await make(c, 'late', 'quoted late', true, false); await end(c, S.late);
}, {limit: 290});
// ═══ part 2
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders', I = 'Invoices';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const go = async (c, id, from, button, st) => { await ems.open(RO, id); if ((await api.get(RO, id, ['Status'])).Status === from) await press(c, button); await c.until(RO, id, {'Status': st}, 90); };
const end = async (c, id) => { await go(c, id, 'New', 'Confirm Repair', /Confirmed|Under Repair|Repaired/); await go(c, id, 'Confirmed', 'Start Repair', /Under Repair|Repaired/); await go(c, id, 'Under Repair', 'End Repair', 'Repaired'); };
const make = async (c, key, desc, parts, lab) => { if (!S[key]) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Customer': M.customer, 'Product to Repair': M.machine, 'Repair Description': T.name(desc)}); if (parts) await ems.addRow('Parts', {'Type': 'Add', 'Product': M.gasket, 'Demand': 1}); if (lab) await ems.addRow('Services', {'Service': M.labour, 'Quantity': 1}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } return T.need(key); };
const closed = async (c, id) => { const v = await poll(async () => (await api.get(RO, id, ['Closed'])).Closed, v => /^(1|on|true)$/i.test(v), 420); c.ok('the repair is closed', /^(1|on|true)$/i.test(v), v); };
const invs = async () => (await api.related(RO, S.repair, 'Invoices', [])).map(r => r._rowid);
const lines = async (c, id, lab = 80) => { await c.lines(I, id, 'Lines', [{'Product': M.gasket, 'Quantity': 1, 'Unit Price': 15}, {'Product': M.labour, 'Quantity': 1, 'Unit Price': lab}], {exact: true, secs: 60}); };
const newInvoice = async (c, key) => { if (!S[key]) { const had = await invs(); await ems.open(RO, S.repair); await press(c, 'Create Invoice'); S[key] = (await poll(async () => (await invs()).filter(x => !had.includes(x))))?.[0]; } await c.until(I, T.need(key), {'Status': /Draft|Posted|Cancelled/, 'Untaxed Amount': 95, 'Tax': 7.9, 'Total': 102.9}, 90); await lines(c, S[key]); };
const refusedInvoice = async (c, want) => { const had = await invs(); await ems.open(RO, S.repair); const p = await ems.press('Create Invoice'); c.saw(`press answered ${JSON.stringify([p.ok, p.errors, p.messages]).slice(0, 160)}; the notice should say: ${want}`); await sleep(25000); c.eq('no new invoice', (await invs()).length, had.length); };
await T.step(2, async c => {
  await closed(c, T.need('repair')); await newInvoice(c, 'inv1'); c.eq('invoices on the repair', (await invs()).length, 1);
}, {limit: 560});
// ═══ part 3
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders', I = 'Invoices';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const go = async (c, id, from, button, st) => { await ems.open(RO, id); if ((await api.get(RO, id, ['Status'])).Status === from) await press(c, button); await c.until(RO, id, {'Status': st}, 90); };
const end = async (c, id) => { await go(c, id, 'New', 'Confirm Repair', /Confirmed|Under Repair|Repaired/); await go(c, id, 'Confirmed', 'Start Repair', /Under Repair|Repaired/); await go(c, id, 'Under Repair', 'End Repair', 'Repaired'); };
const make = async (c, key, desc, parts, lab) => { if (!S[key]) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Customer': M.customer, 'Product to Repair': M.machine, 'Repair Description': T.name(desc)}); if (parts) await ems.addRow('Parts', {'Type': 'Add', 'Product': M.gasket, 'Demand': 1}); if (lab) await ems.addRow('Services', {'Service': M.labour, 'Quantity': 1}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } return T.need(key); };
const closed = async (c, id) => { const v = await poll(async () => (await api.get(RO, id, ['Closed'])).Closed, v => /^(1|on|true)$/i.test(v), 420); c.ok('the repair is closed', /^(1|on|true)$/i.test(v), v); };
const invs = async () => (await api.related(RO, S.repair, 'Invoices', [])).map(r => r._rowid);
const lines = async (c, id, lab = 80) => { await c.lines(I, id, 'Lines', [{'Product': M.gasket, 'Quantity': 1, 'Unit Price': 15}, {'Product': M.labour, 'Quantity': 1, 'Unit Price': lab}], {exact: true, secs: 60}); };
const newInvoice = async (c, key) => { if (!S[key]) { const had = await invs(); await ems.open(RO, S.repair); await press(c, 'Create Invoice'); S[key] = (await poll(async () => (await invs()).filter(x => !had.includes(x))))?.[0]; } await c.until(I, T.need(key), {'Status': /Draft|Posted|Cancelled/, 'Untaxed Amount': 95, 'Tax': 7.9, 'Total': 102.9}, 90); await lines(c, S[key]); };
const refusedInvoice = async (c, want) => { const had = await invs(); await ems.open(RO, S.repair); const p = await ems.press('Create Invoice'); c.saw(`press answered ${JSON.stringify([p.ok, p.errors, p.messages]).slice(0, 160)}; the notice should say: ${want}`); await sleep(25000); c.eq('no new invoice', (await invs()).length, had.length); };
await T.step(3, async c => { T.need('inv1'); await refusedInvoice(c, 'it has a draft invoice already'); c.eq('invoices', (await invs()).length, 1); }, {limit: 150});
await T.step(4, async c => {
  await ems.open(I, T.need('inv1')); if ((await api.get(I, S.inv1, ['Status'])).Status === 'Draft') await press(c, 'Cancel'); await c.until(I, S.inv1, {'Status': 'Cancelled'}, 60);
  await newInvoice(c, 'inv2'); c.ok('a new draft', S.inv2 !== S.inv1, ''); await c.rec(I, S.inv2, {'Status': 'Draft'});
}, {limit: 240});
// ═══ part 4
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders', I = 'Invoices';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const go = async (c, id, from, button, st) => { await ems.open(RO, id); if ((await api.get(RO, id, ['Status'])).Status === from) await press(c, button); await c.until(RO, id, {'Status': st}, 90); };
const end = async (c, id) => { await go(c, id, 'New', 'Confirm Repair', /Confirmed|Under Repair|Repaired/); await go(c, id, 'Confirmed', 'Start Repair', /Under Repair|Repaired/); await go(c, id, 'Under Repair', 'End Repair', 'Repaired'); };
const make = async (c, key, desc, parts, lab) => { if (!S[key]) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Customer': M.customer, 'Product to Repair': M.machine, 'Repair Description': T.name(desc)}); if (parts) await ems.addRow('Parts', {'Type': 'Add', 'Product': M.gasket, 'Demand': 1}); if (lab) await ems.addRow('Services', {'Service': M.labour, 'Quantity': 1}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } return T.need(key); };
const closed = async (c, id) => { const v = await poll(async () => (await api.get(RO, id, ['Closed'])).Closed, v => /^(1|on|true)$/i.test(v), 420); c.ok('the repair is closed', /^(1|on|true)$/i.test(v), v); };
const invs = async () => (await api.related(RO, S.repair, 'Invoices', [])).map(r => r._rowid);
const lines = async (c, id, lab = 80) => { await c.lines(I, id, 'Lines', [{'Product': M.gasket, 'Quantity': 1, 'Unit Price': 15}, {'Product': M.labour, 'Quantity': 1, 'Unit Price': lab}], {exact: true, secs: 60}); };
const newInvoice = async (c, key) => { if (!S[key]) { const had = await invs(); await ems.open(RO, S.repair); await press(c, 'Create Invoice'); S[key] = (await poll(async () => (await invs()).filter(x => !had.includes(x))))?.[0]; } await c.until(I, T.need(key), {'Status': /Draft|Posted|Cancelled/, 'Untaxed Amount': 95, 'Tax': 7.9, 'Total': 102.9}, 90); await lines(c, S[key]); };
const refusedInvoice = async (c, want) => { const had = await invs(); await ems.open(RO, S.repair); const p = await ems.press('Create Invoice'); c.saw(`press answered ${JSON.stringify([p.ok, p.errors, p.messages]).slice(0, 160)}; the notice should say: ${want}`); await sleep(25000); c.eq('no new invoice', (await invs()).length, had.length); };
await T.step(5, async c => {
  await ems.open(RO, T.need('repair')); const n = await names(); if (n.includes('Create Quotation')) { const p = await ems.press('Create Quotation'); c.saw(JSON.stringify([p.ok, p.errors, p.messages]).slice(0, 160) + '; the notice should say: invoiced already, see Invoices'); await sleep(25000); } else c.saw('Create Quotation is not offered');
  await c.rec(RO, S.repair, {'Sales Order': ''});
}, {limit: 150});
await T.step(6, async c => {
  await ems.open(I, T.need('inv2')); if ((await api.get(I, S.inv2, ['Status'])).Status === 'Draft') await press(c, 'Confirm'); await c.until(I, S.inv2, {'Status': 'Posted', 'Total': 102.9}, 90);
  await refusedInvoice(c, 'everything on this repair is invoiced already');
}, {limit: 200});
// ═══ part 5
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders', I = 'Invoices';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const go = async (c, id, from, button, st) => { await ems.open(RO, id); if ((await api.get(RO, id, ['Status'])).Status === from) await press(c, button); await c.until(RO, id, {'Status': st}, 90); };
const end = async (c, id) => { await go(c, id, 'New', 'Confirm Repair', /Confirmed|Under Repair|Repaired/); await go(c, id, 'Confirmed', 'Start Repair', /Under Repair|Repaired/); await go(c, id, 'Under Repair', 'End Repair', 'Repaired'); };
const make = async (c, key, desc, parts, lab) => { if (!S[key]) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Customer': M.customer, 'Product to Repair': M.machine, 'Repair Description': T.name(desc)}); if (parts) await ems.addRow('Parts', {'Type': 'Add', 'Product': M.gasket, 'Demand': 1}); if (lab) await ems.addRow('Services', {'Service': M.labour, 'Quantity': 1}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } return T.need(key); };
const closed = async (c, id) => { const v = await poll(async () => (await api.get(RO, id, ['Closed'])).Closed, v => /^(1|on|true)$/i.test(v), 420); c.ok('the repair is closed', /^(1|on|true)$/i.test(v), v); };
const invs = async () => (await api.related(RO, S.repair, 'Invoices', [])).map(r => r._rowid);
const lines = async (c, id, lab = 80) => { await c.lines(I, id, 'Lines', [{'Product': M.gasket, 'Quantity': 1, 'Unit Price': 15}, {'Product': M.labour, 'Quantity': 1, 'Unit Price': lab}], {exact: true, secs: 60}); };
const newInvoice = async (c, key) => { if (!S[key]) { const had = await invs(); await ems.open(RO, S.repair); await press(c, 'Create Invoice'); S[key] = (await poll(async () => (await invs()).filter(x => !had.includes(x))))?.[0]; } await c.until(I, T.need(key), {'Status': /Draft|Posted|Cancelled/, 'Untaxed Amount': 95, 'Tax': 7.9, 'Total': 102.9}, 90); await lines(c, S[key]); };
const refusedInvoice = async (c, want) => { const had = await invs(); await ems.open(RO, S.repair); const p = await ems.press('Create Invoice'); c.saw(`press answered ${JSON.stringify([p.ok, p.errors, p.messages]).slice(0, 160)}; the notice should say: ${want}`); await sleep(25000); c.eq('no new invoice', (await invs()).length, had.length); };
await T.step(7, async c => {
  const today = T.day(0);
  if (!S.cn) { await ems.open(I, T.need('inv2')); await press(c, 'Credit Note', {fill: {'Reason displayed on Credit Note': 'wrong price', 'Reversal date': today, 'Make a new draft to correct': 'on'}}); S.cn = (await poll(() => api.related(I, S.inv2, 'Credit Notes', [])))?.[0]?._rowid; }
  await c.until(I, T.need('cn'), {'Type': 'Customer Credit Note', 'Status': 'Posted', 'Total': 102.9}, 90);
  await c.until(I, S.inv2, {'Payment Status': 'Reversed', 'Amount Due': 0}, 90);
  const ref = (await api.get(RO, S.repair, ['Repair Reference']))['Repair Reference'];
  const d = await poll(async () => { const out = []; for (const x of await api.find(I, '', ['Status'], {where: {'Customer / Vendor': B.customer, 'Status': 'Draft'}, pageSize: 100})) { const v = await api.get(I, x._rowid, ['Source Document', 'Number', 'Type', 'Creation Time']); if (v['Source Document'] === ref && v.Type === 'Customer Invoice' && ![S.inv1, S.inv2].includes(x._rowid)) out.push({...v, _rowid: x._rowid}); } return out; });
  c.eq('new drafts of this repair', (d || []).length, 1); c.ok('it has no number', /^(Draft)?$/.test(d?.[0]?.Number || ''), d?.[0]?.Number); S.draft = d?.[0]?._rowid; await lines(c, T.need('draft'));
  const linked = await invs(); c.saw(`the new draft ${linked.includes(S.draft) ? 'stands' : 'does not stand'} under Invoices of the repair`);
}, {limit: 290});
await T.step(8, async c => {
  await ems.open(I, T.need('draft')); if ((await api.get(I, S.draft, ['Status'])).Status === 'Draft') {
    const n = await poll(async () => (await ems.rows('Lines')).findIndex(r => r.Product === M.labour) + 1); c.saved('price 60', await ems.editRow('Lines', n, {'Unit Price': 60})); c.saved('save', await ems.save());
    await c.until(I, S.draft, {'Total': 81.3}, 60); await ems.open(I, S.draft); await press(c, 'Confirm'); }
  await c.until(I, S.draft, {'Status': 'Posted', 'Untaxed Amount': 75, 'Tax': 6.3, 'Total': 81.3, 'Amount Due': 81.3}, 90);
  await refusedInvoice(c, 'everything on this repair is invoiced already');
  const under = await invs(); c.ok('the corrected invoice stands under Invoices of the repair', under.includes(S.draft), under.length + ' invoices there');
}, {limit: 290});
// ═══ part 6
const B = T.from('E2E-SVC-01'), M = B.names, RO = 'Repair Orders', O = 'Orders', I = 'Invoices';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const go = async (c, id, from, button, st) => { await ems.open(RO, id); if ((await api.get(RO, id, ['Status'])).Status === from) await press(c, button); await c.until(RO, id, {'Status': st}, 90); };
const end = async (c, id) => { await go(c, id, 'New', 'Confirm Repair', /Confirmed|Under Repair|Repaired/); await go(c, id, 'Confirmed', 'Start Repair', /Under Repair|Repaired/); await go(c, id, 'Under Repair', 'End Repair', 'Repaired'); };
const make = async (c, key, desc, parts, lab) => { if (!S[key]) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Customer': M.customer, 'Product to Repair': M.machine, 'Repair Description': T.name(desc)}); if (parts) await ems.addRow('Parts', {'Type': 'Add', 'Product': M.gasket, 'Demand': 1}); if (lab) await ems.addRow('Services', {'Service': M.labour, 'Quantity': 1}); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } return T.need(key); };
const closed = async (c, id) => { const v = await poll(async () => (await api.get(RO, id, ['Closed'])).Closed, v => /^(1|on|true)$/i.test(v), 420); c.ok('the repair is closed', /^(1|on|true)$/i.test(v), v); };
const invs = async () => (await api.related(RO, S.repair, 'Invoices', [])).map(r => r._rowid);
const lines = async (c, id, lab = 80) => { await c.lines(I, id, 'Lines', [{'Product': M.gasket, 'Quantity': 1, 'Unit Price': 15}, {'Product': M.labour, 'Quantity': 1, 'Unit Price': lab}], {exact: true, secs: 60}); };
const newInvoice = async (c, key) => { if (!S[key]) { const had = await invs(); await ems.open(RO, S.repair); await press(c, 'Create Invoice'); S[key] = (await poll(async () => (await invs()).filter(x => !had.includes(x))))?.[0]; } await c.until(I, T.need(key), {'Status': /Draft|Posted|Cancelled/, 'Untaxed Amount': 95, 'Tax': 7.9, 'Total': 102.9}, 90); await lines(c, S[key]); };
const refusedInvoice = async (c, want) => { const had = await invs(); await ems.open(RO, S.repair); const p = await ems.press('Create Invoice'); c.saw(`press answered ${JSON.stringify([p.ok, p.errors, p.messages]).slice(0, 160)}; the notice should say: ${want}`); await sleep(25000); c.eq('no new invoice', (await invs()).length, had.length); };
await T.step(9, async c => {
  await make(c, 'empty', 'nothing found', false, false); await end(c, S.empty);
  await ems.open(RO, S.empty); const p = await ems.press('Create Invoice'); c.saw(JSON.stringify([p.ok, p.errors, p.messages]).slice(0, 160) + '; the notice should say: there is nothing to invoice'); await sleep(25000);
  c.eq('invoices of the empty repair', (await api.related(RO, S.empty, 'Invoices', [])).length, 0);
}, {limit: 290});
await T.step(10, async c => {
  await closed(c, T.need('late'));
  if (!S.quote) { await ems.open(RO, S.late); await press(c, 'Create Quotation'); const no = await poll(async () => (await api.get(RO, S.late, ['Sales Order']))['Sales Order']); const o = await poll(() => api.find(O, no, ['Number'])); S.quote = (o || []).find(x => x.Number === no)?._rowid; }
  await c.until(O, T.need('quote'), {'Total': 16.5, 'Status': 'Quotation'}, 90);
  await c.lines(O, S.quote, 'Order Lines', [{'Product': M.gasket, 'Quantity': 1, 'Unit Price': 15, 'Quantity Delivered': 1}], {exact: true, secs: 60});
  await c.until(RO, S.late, {'Sales Order': /^S\d+/}, 30);
}, {limit: 560});
