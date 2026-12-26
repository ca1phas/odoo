// ═══ part 1
const B = T.from('E2E-SVC-01'), M = B.names;
S.names = S.names || {vendor: T.name('Klang Parts'), heat: T.name('Heating element'), board: T.name('Control board'), sn: T.name('CB-001')}; const N = S.names; S.names = {...N};
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const shown = async () => { let out = ''; for (const f of ems.page.frames()) if (/freefield/.test(f.url())) out += ' ' + await f.evaluate(() => document.body?.innerText || '').catch(() => ''); return out.replace(/\s+/g, ' ').trim(); };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const product = async (c, key, v) => { if (!S[key]) { const r = await ems.create('Products', v, 'Products'); c.saved(key, r); S[key] = r.rowId; } const l = await c.lines('Products', T.need(key), 'Variants', [{'Product': v.Name}], {secs: 60}); if (l[0]) S[key + 'V'] = l[0]._rowid; };
await T.step(1, async c => {
  if (!S.vendor) { const r = await ems.create('Contacts', {'Name': N.vendor, 'Country': 'Malaysia', 'State': 'Selangor', 'City': 'Klang', 'Buyer': 'Boon Hong Chai (Travis)'}, 'Vendors'); c.saved('vendor', r); S.vendor = r.rowId; }
  await product(c, 'heat', {'Name': N.heat, 'Sales Price': 90, 'Cost': 50, 'Unit': 'Units', 'Sales Taxes': '10% G', 'Purchase': 'on', 'Purchase Taxes': '10% G'});
  await product(c, 'board', {'Name': N.board, 'Sales Price': 300, 'Cost': 180, 'Unit': 'Units', 'Sales Taxes': '10% G', 'Tracking': 'By Unique Serial Number', 'Purchase': 'on'});
  if (!S.lot) { const r = await ems.create('Lots & Serial Numbers', {'Lot/Serial Number': N.sn, 'Product': N.board}, 'Lots & Serial Numbers'); c.saved('serial', r); S.lot = r.rowId; }
  if (!S.boardQ) { const r = await ems.create('Stock', {'Product': N.board, 'Location': 'WH/Stock', 'Lot/Serial Number': N.sn, 'Counted': 1}, 'Stock'); c.saved('stock line', r); S.boardQ = r.rowId; }
  if (!num((await api.get('Stock', S.boardQ, ['On Hand']))['On Hand'])) { await ems.open('Stock', S.boardQ); await press(c, 'Apply'); }
  await c.until('Stock', S.boardQ, {'On Hand': 1, 'Location': 'WH/Stock'}, 90);
  const h = await api.find('Stock', '', ['On Hand'], {where: {'Product': S.heatV}}); c.eq('stock lines of the heating element', h.length, 0);
}, {limit: 290});
await T.step(2, async c => {
  if (!S.repair) {
    await ems.startNew('Repair Orders', 'Repair Orders');
    await ems.fill({'Product to Repair': M.machine, 'Repair Description': T.name('demo machine is cold'), 'Scheduled Date': T.day(0) + ' 09:00'});
    await ems.addRow('Parts', {'Type': 'Add', 'Product': N.heat, 'Demand': 3}); await ems.addRow('Parts', {'Type': 'Add', 'Product': N.board, 'Demand': 1});
    const r = await ems.submit(); c.saved('repair', r); S.repair = r.rowId;
  }
  await c.rec('Repair Orders', T.need('repair'), {'Status': 'New', 'Customer': ''});
  S.ref = (await api.get('Repair Orders', S.repair, ['Repair Reference']))['Repair Reference'];
  await ems.open('Repair Orders', S.repair); const b = await names(); c.ok('Create Quotation not offered', !b.includes('Create Quotation'), b.join(','));
});
await T.step(3, async c => {
  const RO = 'Repair Orders'; await ems.open(RO, T.need('repair'));
  if ((await api.get(RO, S.repair, ['Status'])).Status === 'New') await press(c, 'Confirm Repair');
  await c.until(RO, S.repair, {'Status': /Confirmed|Under Repair/, 'Parts Transfer': /^WH\/REP/, 'Parts Availability': 'Not available'}, 90);
  await c.lines(RO, S.repair, 'Parts', [{'Product': N.heat, 'Availability': 'Not available'}, {'Product': N.board, 'Availability': 'Available'}], {secs: 60});
  const tr = await api.find('Transfers', '', ['Reference', 'Status'], {where: {'Source Document': S.ref}}); c.eq('parts transfers', tr.length, 1); S.rep = tr[0] && tr[0]._rowid;
  c.saw('the flow expected a transfer that is not Ready, but shipping "As soon as possible" makes a partly reserved transfer Ready, as in Odoo: ' + (tr[0] || {}).Status);
  await ems.open(RO, S.repair); await c.form({'Parts Availability': 'Not available'}); await sleep(3000);
  let m = ''; for (const t0 = Date.now(); Date.now() - t0 < 40000; await sleep(1500)) { m = await shown(); if (m.includes(N.heat)) break; }
  c.ok('Missing Parts names the heating element with 3', m.includes(N.heat) && /(^|\D)3(\D|$)/.test(m.split(N.heat).join(' ')) && !m.includes(N.board), m);
}, {limit: 240});
await T.step(4, async c => {
  const RO = 'Repair Orders'; await ems.open(RO, T.need('repair'));
  if ((await api.get(RO, S.repair, ['Status'])).Status === 'Confirmed') await press(c, 'Start Repair');
  await c.until(RO, S.repair, {'Status': 'Under Repair'}, 90);
  S.endAt = new Date(Date.now() + 8*3600e3).toISOString().slice(0, 19).replace('T', ' ');
  await ems.open(RO, S.repair); await sleep(5000); const p = await ems.press('End Repair'); c.saw(`press: ${p.ok} ${JSON.stringify([p.errors, p.messages]).slice(0, 300)}`);
  await sleep(30000);
  await c.rec(RO, S.repair, {'Status': 'Under Repair'});
  await c.rec('Stock', S.boardQ, {'On Hand': 1});
  c.ok('transfer not done', (await api.get('Transfers', S.rep, ['Status'])).Status !== 'Done');
}, {limit: 240});

// ═══ part 2
const B = T.from('E2E-SVC-01'), M = B.names, N = S.names, RO = 'Repair Orders';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const shown = async () => { let out = ''; for (const f of ems.page.frames()) if (/freefield/.test(f.url())) out += ' ' + await f.evaluate(() => document.body?.innerText || '').catch(() => ''); return out.replace(/\s+/g, ' ').trim(); };
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const dmy = d => d.split('-').reverse().join('/');
const missing = async (want) => { await ems.open(RO, S.repair); return await poll(() => shown(), want, 40); };
await T.step(5, async c => {
  if (!S.po) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.vendor, 'Vendor Reference': T.name('heat'), 'Expected Arrival': T.day(4) + ' 10:00'}); await ems.addRow('Order Lines', {'Product': N.heat, 'Quantity': 3, 'Unit Price': 50}); const r = await ems.submit(); c.saved('order', r); S.po = r.rowId; S.due = T.day(4); }
  if (/^RFQ/.test((await api.get('Purchase Orders', T.need('po'), ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); await press(c, 'Confirm Order'); }
  await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order'}, 90);
  S.receipt = S.receipt || ((await poll(() => api.related('Purchase Orders', S.po, 'Receipts', []))) || [])[0]?._rowid;
  await c.until('Transfers', T.need('receipt'), {'Status': 'Ready'}, 90);
  await c.lines('Transfers', S.receipt, 'Operations', [{'Product': N.heat, 'Demand': 3}], {secs: 60});
  const m = await missing(v => v && v.includes(dmy(S.due))); c.ok('expected day after the scheduled date, 3 heating elements', m.includes(N.heat) && m.includes(dmy(S.due)) && /after the scheduled date/i.test(m), m);
}, {limit: 290});
await T.step(6, async c => {
  await ems.open('Transfers', T.need('receipt'));
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status !== 'Done') {
    const n = await poll(async () => (await ems.rows('Detailed Operations')).findIndex(r => r.Product === N.heat) + 1); c.saved('one came', await ems.editRow('Detailed Operations', n, {'Quantity': 1}));
    await ems.open('Transfers', S.receipt); await press(c, 'Validate'); await poll(async () => { await ems.reload(); return (await names()).includes('Create Backorder'); }, undefined, 60); await press(c, 'Create Backorder');
  }
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 90);
  await c.lines('Transfers', S.receipt, 'Operations', [{'Product': N.heat, 'Quantity': 1}], {secs: 60});
  S.second = S.second || ((await poll(async () => (await api.related('Purchase Orders', S.po, 'Receipts', [])).filter(r => r._rowid !== S.receipt))) || [])[0]?._rowid;
  await c.until('Transfers', T.need('second'), {'Status': 'Ready'}, 90); await c.lines('Transfers', S.second, 'Operations', [{'Product': N.heat, 'Demand': 2}], {secs: 60});
  await c.lines(RO, S.repair, 'Parts', [{'Product': N.heat, 'Availability': 'Only 1 of 3 available'}, {'Product': N.board, 'Availability': 'Available'}], {secs: 60});
  await c.rec(RO, S.repair, {'Parts Availability': 'Not available'});
  await ems.open(RO, S.repair); c.saw('Missing: ' + await poll(() => shown(), v => v && v.includes(N.heat), 30));
}, {limit: 290});
await T.step(7, async c => {
  await ems.open('Transfers', T.need('second'));
  if ((await api.get('Transfers', S.second, ['Status'])).Status !== 'Done') await press(c, 'Validate');
  await c.until('Transfers', S.second, {'Status': 'Done'}, 90);
  await c.until(RO, S.repair, {'Parts Availability': 'Available'}, 90);
  await c.lines(RO, S.repair, 'Parts', [{'Product': N.heat, 'Availability': 'Available'}, {'Product': N.board, 'Availability': 'Available'}], {secs: 60});
  await c.until('Transfers', S.rep, {'Status': 'Ready'}, 60);
  await c.lines('Transfers', S.rep, 'Operations', [{'Product': N.heat, 'Demand': 3, 'Quantity': 3, 'Status': 'Ready'}, {'Product': N.board, 'Demand': 1, 'Quantity': 1, 'Status': 'Ready'}], {exact: true, secs: 60});
  await ems.open(RO, S.repair); await sleep(4000); c.eq('Missing Parts gone', await ems.visible('Missing Parts'), false);
}, {limit: 290});
await T.step(8, async c => {
  await ems.open(RO, T.need('repair'));
  if ((await api.get(RO, S.repair, ['Status'])).Status === 'Under Repair') await press(c, 'End Repair');
  await c.until(RO, S.repair, {'Status': 'Repaired'}, 90); await c.until('Transfers', S.rep, {'Status': 'Done'}, 60);
  const left = async v => (await api.find('Stock', '', ['Location', 'On Hand', 'Lot/Serial Number'], {where: {'Product': v}})).filter(x => x.Location === 'WH/Stock').reduce((a, x) => a + num(x['On Hand']), 0);
  const zero = await poll(async () => [await left(S.heatV), await left(S.boardV)], v => v && !v[0] && !v[1], 60); c.eq('heating elements in WH/Stock', zero[0], 0); c.eq('boards in WH/Stock', zero[1], 0);
  await c.lines('Transfers', S.rep, 'Detailed Operations', [{'Product': N.board, 'Lot/Serial Number': N.sn}], {secs: 60, exact: false});
}, {limit: 290});
await T.step(9, async c => {
  if (!S.look) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Product to Repair': M.machine, 'Repair Description': T.name('inspection only')}); await ems.addRow('Services', {'Service': M.labour, 'Quantity': 0.5}); const r = await ems.submit(); c.saved('inspection', r); S.look = r.rowId; }
  for (const [b, from, st] of [['Confirm Repair', 'New', 'Confirmed'], ['Start Repair', 'Confirmed', 'Under Repair'], ['End Repair', 'Under Repair', 'Repaired']]) { await ems.open(RO, T.need('look')); if ((await api.get(RO, S.look, ['Status'])).Status === from) await press(c, b); await c.until(RO, S.look, {'Status': st}, 90); c.saw(st); await c.rec(RO, S.look, {'Parts Transfer': '', 'Parts Availability': ''}); await sleep(3000); }
  const ref = (await api.get(RO, S.look, ['Repair Reference']))['Repair Reference']; c.eq('transfers of the inspection', (await api.find('Transfers', '', ['Reference'], {where: {'Source Document': ref}})).length, 0);
}, {limit: 290});

// ═══ part 3
const B = T.from('E2E-SVC-01'), M = B.names, N = S.names, RO = 'Repair Orders';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const shown = async f => ((await (await ems.item(f)).loc.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const dmy = d => d.split('-').reverse().join('/');
const missing = async (want) => { await ems.open(RO, S.repair); return await poll(() => shown('Missing Parts'), want, 40); };
await T.step(5, async c => {
  if (!S.po) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.vendor, 'Vendor Reference': T.name('heat'), 'Expected Arrival': T.day(4) + ' 10:00'}); await ems.addRow('Order Lines', {'Product': N.heat, 'Quantity': 3, 'Unit Price': 50}); const r = await ems.submit(); c.saved('order', r); S.po = r.rowId; S.due = T.day(4); }
  if (/^RFQ/.test((await api.get('Purchase Orders', T.need('po'), ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); await press(c, 'Confirm Order'); }
  await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order'}, 90);
  S.receipt = S.receipt || ((await poll(() => api.related('Purchase Orders', S.po, 'Receipts', []))) || [])[0]?._rowid;
  await c.until('Transfers', T.need('receipt'), {'Status': 'Ready'}, 90);
  await c.lines('Transfers', S.receipt, 'Operations', [{'Product': N.heat, 'Demand': 3}], {secs: 60});
  const m = await missing(v => v && v.includes(dmy(S.due))); c.ok('expected day after the scheduled date, 3 heating elements', m.includes(N.heat) && m.includes(dmy(S.due)) && /after the scheduled date/i.test(m), m);
}, {limit: 290});
await T.step(6, async c => {
  await ems.open('Transfers', T.need('receipt'));
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status !== 'Done') {
    const n = await poll(async () => (await ems.rows('Detailed Operations')).findIndex(r => r.Product === N.heat) + 1); c.saved('one came', await ems.editRow('Detailed Operations', n, {'Quantity': 1}));
    await ems.open('Transfers', S.receipt); await press(c, 'Validate'); await poll(async () => { await ems.reload(); return (await names()).includes('Create Backorder'); }, undefined, 60); await press(c, 'Create Backorder');
  }
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 90);
  await c.lines('Transfers', S.receipt, 'Operations', [{'Product': N.heat, 'Quantity': 1}], {secs: 60});
  S.second = S.second || ((await poll(async () => (await api.related('Purchase Orders', S.po, 'Receipts', [])).filter(r => r._rowid !== S.receipt))) || [])[0]?._rowid;
  await c.until('Transfers', T.need('second'), {'Status': 'Ready'}, 90); await c.lines('Transfers', S.second, 'Operations', [{'Product': N.heat, 'Demand': 2}], {secs: 60});
  await c.lines(RO, S.repair, 'Parts', [{'Product': N.heat, 'Availability': 'Only 1 of 3 available'}, {'Product': N.board, 'Availability': 'Available'}], {secs: 60});
  await c.rec(RO, S.repair, {'Parts Availability': 'Not available'});
  await ems.open(RO, S.repair); c.saw('Missing: ' + await poll(() => shown('Missing Parts'), v => v && v.includes(N.heat), 30));
}, {limit: 290});
await T.step(7, async c => {
  await ems.open('Transfers', T.need('second'));
  if ((await api.get('Transfers', S.second, ['Status'])).Status !== 'Done') await press(c, 'Validate');
  await c.until('Transfers', S.second, {'Status': 'Done'}, 90);
  await c.until(RO, S.repair, {'Parts Availability': 'Available'}, 90);
  await c.lines(RO, S.repair, 'Parts', [{'Product': N.heat, 'Availability': 'Available'}, {'Product': N.board, 'Availability': 'Available'}], {secs: 60});
  await c.until('Transfers', S.rep, {'Status': 'Ready'}, 60);
  await c.lines('Transfers', S.rep, 'Operations', [{'Product': N.heat, 'Demand': 3, 'Quantity': 3, 'Status': 'Ready'}, {'Product': N.board, 'Demand': 1, 'Quantity': 1, 'Status': 'Ready'}], {exact: true, secs: 60});
  await ems.open(RO, S.repair); await sleep(4000); c.eq('Missing Parts gone', await ems.visible('Missing Parts'), false);
}, {limit: 290});
await T.step(8, async c => {
  await ems.open(RO, T.need('repair'));
  if ((await api.get(RO, S.repair, ['Status'])).Status === 'Under Repair') await press(c, 'End Repair');
  await c.until(RO, S.repair, {'Status': 'Repaired'}, 90); await c.until('Transfers', S.rep, {'Status': 'Done'}, 60);
  const left = async v => (await api.find('Stock', '', ['Location', 'On Hand', 'Lot/Serial Number'], {where: {'Product': v}})).filter(x => x.Location === 'WH/Stock').reduce((a, x) => a + num(x['On Hand']), 0);
  const zero = await poll(async () => [await left(S.heatV), await left(S.boardV)], v => v && !v[0] && !v[1], 60); c.eq('heating elements in WH/Stock', zero[0], 0); c.eq('boards in WH/Stock', zero[1], 0);
  await c.lines('Transfers', S.rep, 'Detailed Operations', [{'Product': N.board, 'Lot/Serial Number': N.sn}], {secs: 60, exact: false});
}, {limit: 290});
await T.step(9, async c => {
  if (!S.look) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Product to Repair': M.machine, 'Repair Description': T.name('inspection only')}); await ems.addRow('Services', {'Service': M.labour, 'Quantity': 0.5}); const r = await ems.submit(); c.saved('inspection', r); S.look = r.rowId; }
  for (const [b, from, st] of [['Confirm Repair', 'New', 'Confirmed'], ['Start Repair', 'Confirmed', 'Under Repair'], ['End Repair', 'Under Repair', 'Repaired']]) { await ems.open(RO, T.need('look')); if ((await api.get(RO, S.look, ['Status'])).Status === from) await press(c, b); await c.until(RO, S.look, {'Status': st}, 90); c.saw(st); await c.rec(RO, S.look, {'Parts Transfer': '', 'Parts Availability': ''}); await sleep(3000); }
  const ref = (await api.get(RO, S.look, ['Repair Reference']))['Repair Reference']; c.eq('transfers of the inspection', (await api.find('Transfers', '', ['Reference'], {where: {'Source Document': ref}})).length, 0);
}, {limit: 290});

// ═══ part 4
const B = T.from('E2E-SVC-01'), M = B.names, N = S.names, RO = 'Repair Orders';
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const shown = async f => ((await (await ems.item(f)).loc.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const dmy = d => d.split('-').reverse().join('/');
const missing = async (want) => { await ems.open(RO, S.repair); return await poll(() => shown('Missing Parts'), want, 40); };
await T.step(5, async c => {
  if (!S.po) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': N.vendor, 'Vendor Reference': T.name('heat'), 'Expected Arrival': T.day(4) + ' 10:00'}); await ems.addRow('Order Lines', {'Product': N.heat, 'Quantity': 3, 'Unit Price': 50}); const r = await ems.submit(); c.saved('order', r); S.po = r.rowId; S.due = T.day(4); }
  if (/^RFQ/.test((await api.get('Purchase Orders', T.need('po'), ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); await press(c, 'Confirm Order'); }
  await c.until('Purchase Orders', S.po, {'Status': 'Purchase Order'}, 90);
  S.receipt = S.receipt || ((await poll(() => api.related('Purchase Orders', S.po, 'Receipts', []))) || [])[0]?._rowid;
  await c.until('Transfers', T.need('receipt'), {'Status': 'Ready'}, 90);
  await c.lines('Transfers', S.receipt, 'Operations', [{'Product': N.heat, 'Demand': 3}], {secs: 60});
  const m = await missing(v => v && v.includes(dmy(S.due))); c.ok('expected day after the scheduled date, 3 heating elements', m.includes(N.heat) && m.includes(dmy(S.due)) && /after the scheduled date/i.test(m), m);
}, {limit: 290});
await T.step(6, async c => {
  await ems.open('Transfers', T.need('receipt'));
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status !== 'Done') {
    const n = await poll(async () => (await ems.rows('Detailed Operations')).findIndex(r => r.Product === N.heat) + 1); c.saved('one came', await ems.editRow('Detailed Operations', n, {'Quantity': 1}));
    await ems.open('Transfers', S.receipt); await press(c, 'Validate'); await poll(async () => { await ems.reload(); return (await names()).includes('Create Backorder'); }, undefined, 60); await press(c, 'Create Backorder');
  }
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 90);
  await c.lines('Transfers', S.receipt, 'Operations', [{'Product': N.heat, 'Quantity': 1}], {secs: 60});
  S.second = S.second || ((await poll(async () => (await api.related('Purchase Orders', S.po, 'Receipts', [])).filter(r => r._rowid !== S.receipt))) || [])[0]?._rowid;
  await c.until('Transfers', T.need('second'), {'Status': 'Ready'}, 90); await c.lines('Transfers', S.second, 'Operations', [{'Product': N.heat, 'Demand': 2}], {secs: 60});
  await c.lines(RO, S.repair, 'Parts', [{'Product': N.heat, 'Availability': 'Only 1 of 3 available'}, {'Product': N.board, 'Availability': 'Available'}], {secs: 60});
  await c.rec(RO, S.repair, {'Parts Availability': 'Not available'});
  await ems.open(RO, S.repair); c.saw('Missing: ' + await poll(() => shown('Missing Parts'), v => v && v.includes(N.heat), 30));
}, {limit: 290});
await T.step(7, async c => {
  await ems.open('Transfers', T.need('second'));
  if ((await api.get('Transfers', S.second, ['Status'])).Status !== 'Done') await press(c, 'Validate');
  await c.until('Transfers', S.second, {'Status': 'Done'}, 90);
  await c.until(RO, S.repair, {'Parts Availability': 'Available'}, 90);
  await c.lines(RO, S.repair, 'Parts', [{'Product': N.heat, 'Availability': 'Available'}, {'Product': N.board, 'Availability': 'Available'}], {secs: 60});
  await c.until('Transfers', S.rep, {'Status': 'Ready'}, 60);
  await c.lines('Transfers', S.rep, 'Operations', [{'Product': N.heat, 'Demand': 3, 'Quantity': 3, 'Status': 'Ready'}, {'Product': N.board, 'Demand': 1, 'Quantity': 1, 'Status': 'Ready'}], {exact: true, secs: 60});
  await ems.open(RO, S.repair); await sleep(4000); c.eq('Missing Parts gone', await ems.visible('Missing Parts'), false);
}, {limit: 290});
await T.step(8, async c => {
  await ems.open(RO, T.need('repair'));
  if ((await api.get(RO, S.repair, ['Status'])).Status === 'Under Repair') await press(c, 'End Repair');
  await c.until(RO, S.repair, {'Status': 'Repaired'}, 90); await c.until('Transfers', S.rep, {'Status': 'Done'}, 60);
  const left = async v => (await api.find('Stock', '', ['Location', 'On Hand', 'Lot/Serial Number'], {where: {'Product': v}})).filter(x => x.Location === 'WH/Stock').reduce((a, x) => a + num(x['On Hand']), 0);
  const zero = await poll(async () => [await left(S.heatV), await left(S.boardV)], v => v && !v[0] && !v[1], 60); c.eq('heating elements in WH/Stock', zero[0], 0); c.eq('boards in WH/Stock', zero[1], 0);
  await c.lines('Transfers', S.rep, 'Detailed Operations', [{'Product': N.board, 'Lot/Serial Number': N.sn}], {secs: 60, exact: false});
}, {limit: 290});
await T.step(9, async c => {
  if (!S.look) { await ems.startNew(RO, 'Repair Orders'); await ems.fill({'Product to Repair': M.machine, 'Repair Description': T.name('inspection only')}); await ems.addRow('Services', {'Service': M.labour, 'Quantity': 0.5}); const r = await ems.submit(); c.saved('inspection', r); S.look = r.rowId; }
  for (const [b, from, st] of [['Confirm Repair', 'New', 'Confirmed'], ['Start Repair', 'Confirmed', 'Under Repair'], ['End Repair', 'Under Repair', 'Repaired']]) { await ems.open(RO, T.need('look')); if ((await api.get(RO, S.look, ['Status'])).Status === from) await press(c, b); await c.until(RO, S.look, {'Status': st}, 90); c.saw(st); await c.rec(RO, S.look, {'Parts Transfer': '', 'Parts Availability': ''}); await sleep(3000); }
  const ref = (await api.get(RO, S.look, ['Repair Reference']))['Repair Reference']; c.eq('transfers of the inspection', (await api.find('Transfers', '', ['Reference'], {where: {'Source Document': ref}})).length, 0);
}, {limit: 290});
