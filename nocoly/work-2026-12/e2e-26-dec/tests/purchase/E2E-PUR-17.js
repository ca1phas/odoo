// ═══ part 1
const B = T.from('E2E-PUR-01');
S.names = S.names || {plan: T.name('Vendor follow-up')}; const N = {...B.names, ...S.names}; const PO = 'Purchase Orders', V = 'Requests for Quotation';
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 40000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const found = async (view, word) => { await ems.list(PO, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length; };
const acts = async () => await api.find('Activities', '', ['Summary', 'Due Date', 'Status', 'Activity Types'], {where: {'Purchase Order': S.po}});
// a window of a button that would send: read it, then Discard
const look = async (c, name, words) => { const p = await ems.press(name, {confirm: false}); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({timeout: 30000}); await ems.idle(500, 5000); const t = (await w.innerText()).replace(/\s+/g, ' '); c.has(`${name}: the question`, t, words); const d = w.locator('button, .Button').filter({hasText: /^\s*Discard\s*$/}); if (await d.count()) await d.last().click(); else { c.saw('no Discard button: ' + t.slice(-100)); await w.locator('.hap-modal-close, .icon-close').first().click(); } await ems.idle(700, 6000); };
await T.step(1, async c => {
  if (!S.plan) {
    await fresh('Activity Plans', 'Activity Plans'); await ems.fill({'Plan Name': N.plan, 'Model': 'Purchase Order'});
    await ems.addRow('Activities To Create', {'Summary': 'Confirm the date', 'Activity Type': 'Call', 'Assignment': 'Default User', 'Assigned To': 'Boon Hong Chai (Travis)', 'Interval': 1, 'Unit': 'Days', 'Trigger': 'After Plan Date'});
    await ems.addRow('Activities To Create', {'Summary': 'Check the delivery note', 'Activity Type': 'To-Do', 'Assignment': 'Default User', 'Assigned To': 'Boon Hong Chai (Travis)', 'Interval': 3, 'Unit': 'Days', 'Trigger': 'After Plan Date'});
    const r = await ems.submit(); c.saved('plan', r); S.plan = r.rowId;
  }
  await c.rec('Activity Plans', S.plan, {'Plan Name': N.plan});
  c.eq('activities to create', (await api.related('Activity Plans', S.plan, 'Activities To Create', [])).length, 2);
}, {limit: 500});
await T.step(2, async c => {
  if (!S.po) { await fresh(PO, V); await ems.fill({'Vendor': N.beta, 'Vendor Reference': T.name('Q-17a')}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 5, 'Unit Price': 80}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  await c.until(PO, T.need('po'), {'Total': 440, 'Status': 'RFQ'}, 90);
  await ems.open(PO, S.po); await look(c, 'Send RFQ', 'Email this request for quotation to the vendor, with the PDF attached?');
  await sleep(8000); await c.until(PO, S.po, {'Status': 'RFQ', 'Emailed to Vendor': ''}, 20);
  await ems.open(PO, S.po); c.eq('Emailed to Vendor shown', await ems.visible('Emailed to Vendor'), false);
}, {limit: 500});
await T.step(3, async c => {
  if (/^RFQ/.test((await api.get(PO, T.need('po'), ['Status'])).Status)) { await ems.open(PO, S.po); await press(c, 'Confirm Order'); }
  await c.until(PO, S.po, {'Status': 'Purchase Order', 'Acknowledged': /^(off|0|false)?$/i}, 90); S.no = (await api.get(PO, S.po, ['Order Reference']))['Order Reference'];
  c.eq('in Not Acknowledged before', await found('Not Acknowledged', S.no), 1);
  await ems.open(PO, S.po); await press(c, 'Acknowledge');
  await c.until(PO, S.po, {'Acknowledged': /^(on|1|true)$/i}, 90);
  await ems.open(PO, S.po); const b = await names(); c.ok('Acknowledge and Send Reminder gone', !b.includes('Acknowledge') && !b.includes('Send Reminder'), b.join(', '));
  c.eq('in Not Acknowledged after', await found('Not Acknowledged', S.no), 0);
}, {limit: 500});
await T.step(4, async c => {
  if (!(await acts()).some(x => x.Summary === 'Call about the delivery')) { await ems.open(PO, T.need('po')); await press(c, 'Schedule Activity', {fill: {'Activity Types': 'Call', 'Summary': 'Call about the delivery', 'Due Date': T.day(1) + ' 10:00'}}); }
  const a = await poll(async () => (await acts()).filter(x => x.Summary === 'Call about the delivery'));
  c.eq('one activity', (a || []).length, 1); if (a && a[0]) { S.act = a[0]._rowid; await c.rec('Activities', S.act, {'Status': 'Scheduled', 'Activity Types': 'Call', 'Purchase Order': new RegExp(S.no), 'Assigned To': /Travis/}); const d = String((await api.get('Activities', S.act, ['Due Date']))['Due Date']); c.ok('due tomorrow 10:00 as typed', d.startsWith(T.day(1) + ' 10:00'), d); }
}, {limit: 500});
await T.step(5, async c => {
  if ((await acts()).length < 3) { await ems.open(PO, T.need('po')); await press(c, 'Launch Plan', {fill: {'Activity Plan': N.plan, 'Plan Date': T.day(0)}}); }
  const a = await poll(acts, v => v && v.length >= 3, 120) || [];
  c.eq('activities in all', a.length, 3);
  for (const [s, ty, n] of [['Confirm the date', 'Call', 1], ['Check the delivery note', 'To-Do', 3]]) { const x = a.find(y => y.Summary === s); c.ok(`${s}: ${ty}, due in ${n} day(s)`, !!x && x['Activity Types'] === ty && String(x['Due Date']).startsWith(T.day(n)), JSON.stringify(x && [x['Activity Types'], x['Due Date']])); if (x) await c.rec('Activities', x._rowid, {'Assigned To': /Travis/}); }
}, {limit: 500});
await T.step(6, async c => {
  await ems.open(PO, T.need('po')); if (!/^(on|1|true)$/i.test((await api.get(PO, S.po, ['Receipt Reminder']))['Receipt Reminder'] || '')) c.saved('reminder', await ems.edit(PO, S.po, {'Receipt Reminder': 'on'}));
  await c.until(PO, S.po, {'Days Before Receipt': 1, 'Reminder Sent': ''}, 60);
  await ems.open(PO, S.po); c.eq('Days Before Receipt shown', await ems.visible('Days Before Receipt'), true); c.eq('Reminder Sent shown', await ems.visible('Reminder Sent'), false);
}, {limit: 500});

// ═══ part 2
const B = T.from('E2E-PUR-01');
S.names = S.names || {plan: T.name('Vendor follow-up')}; const N = {...B.names, ...S.names}; const PO = 'Purchase Orders', V = 'Requests for Quotation';
const fresh = async (ws, view) => { await ems.startNew(ws, view); await ems.page.locator('.workSheetNewRecord .customFormItem').first().waitFor({timeout: 40000}); await ems.idle(500, 5000); };
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const born = async (ws, id, table) => ((await poll(async () => await api.related(ws, id, table, []))) || [])[0]?._rowid;
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const names = async () => (await ems.buttons()).filter(x => x.enabled).map(x => x.name);
const found = async (view, word) => { await ems.list(PO, view); const r = await ems.listRows(word); return (Array.isArray(r) ? r : []).filter(x => Object.values(x).includes(word)).length; };
const acts = async () => await api.find('Activities', '', ['Summary', 'Due Date', 'Status', 'Activity Types'], {where: {'Purchase Order': S.po}});
// a window of a button that would send: read it, then Discard
const look = async (c, name, words) => { const p = await ems.press(name, {confirm: false}); const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); await w.waitFor({timeout: 30000}); await ems.idle(500, 5000); const t = (await w.innerText()).replace(/\s+/g, ' '); c.has(`${name}: the question`, t, words); const d = w.locator('button, .Button').filter({hasText: /^\s*Discard\s*$/}); if (await d.count()) await d.last().click(); else { c.saw('no Discard button: ' + t.slice(-100)); await w.locator('.hap-modal-close, .icon-close').first().click(); } await ems.idle(700, 6000); };
await T.step(1, async c => {
  if (!S.plan) {
    await fresh('Activity Plans', 'Activity Plans'); await ems.fill({'Plan Name': N.plan, 'Model': 'Purchase Order'});
    await ems.addRow('Activities To Create', {'Summary': 'Confirm the date', 'Activity Type': 'Call', 'Assignment': 'Default User', 'Assigned To': 'Boon Hong Chai (Travis)', 'Interval': 1, 'Unit': 'Days', 'Trigger': 'After Plan Date'});
    await ems.addRow('Activities To Create', {'Summary': 'Check the delivery note', 'Activity Type': 'To-Do', 'Assignment': 'Default User', 'Assigned To': 'Boon Hong Chai (Travis)', 'Interval': 3, 'Unit': 'Days', 'Trigger': 'After Plan Date'});
    const r = await ems.submit(); c.saved('plan', r); S.plan = r.rowId;
  }
  await c.rec('Activity Plans', S.plan, {'Plan Name': N.plan});
  c.eq('activities to create', (await api.related('Activity Plans', S.plan, 'Activities To Create', [])).length, 2);
}, {limit: 500});
await T.step(2, async c => {
  if (!S.po) { await fresh(PO, V); await ems.fill({'Vendor': N.beta, 'Vendor Reference': T.name('Q-17a')}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 5, 'Unit Price': 80}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  await c.until(PO, T.need('po'), {'Total': 440, 'Status': 'RFQ'}, 90);
  await ems.open(PO, S.po); await look(c, 'Send RFQ', 'Email this request for quotation to the vendor, with the PDF attached?');
  await sleep(8000); await c.until(PO, S.po, {'Status': 'RFQ', 'Emailed to Vendor': ''}, 20);
  await ems.open(PO, S.po); c.eq('Emailed to Vendor shown', await ems.visible('Emailed to Vendor'), false);
}, {limit: 500});
await T.step(3, async c => {
  if (/^RFQ/.test((await api.get(PO, T.need('po'), ['Status'])).Status)) { await ems.open(PO, S.po); await press(c, 'Confirm Order'); }
  await c.until(PO, S.po, {'Status': 'Purchase Order', 'Acknowledged': /^(off|0|false)?$/i}, 90); S.no = (await api.get(PO, S.po, ['Order Reference']))['Order Reference'];
  c.eq('in Not Acknowledged before', await found('Not Acknowledged', S.no), 1);
  await ems.open(PO, S.po); await press(c, 'Acknowledge');
  await c.until(PO, S.po, {'Acknowledged': /^(on|1|true)$/i}, 90);
  await ems.open(PO, S.po); const b = await names(); c.ok('Acknowledge and Send Reminder gone', !b.includes('Acknowledge') && !b.includes('Send Reminder'), b.join(', '));
  c.eq('in Not Acknowledged after', await found('Not Acknowledged', S.no), 0);
}, {limit: 500});
await T.step(4, async c => {
  if (!(await acts()).some(x => x.Summary === 'Call about the delivery')) { await ems.open(PO, T.need('po')); await press(c, 'Schedule Activity', {fill: {'Activity Types': 'Call', 'Summary': 'Call about the delivery', 'Due Date': T.day(1) + ' 10:00'}}); }
  const a = await poll(async () => (await acts()).filter(x => x.Summary === 'Call about the delivery'));
  c.eq('one activity', (a || []).length, 1); if (a && a[0]) { S.act = a[0]._rowid; await c.rec('Activities', S.act, {'Status': 'Scheduled', 'Activity Types': 'Call', 'Purchase Order': new RegExp(S.no), 'Assigned To': /Travis/}); const d = String((await api.get('Activities', S.act, ['Due Date']))['Due Date']); c.ok('due tomorrow 10:00 as typed', d.startsWith(T.day(1) + ' 10:00'), d); }
}, {limit: 500});
await T.step(5, async c => {
  if ((await acts()).length < 3) { await ems.open(PO, T.need('po')); await press(c, 'Launch Plan', {fill: {'Plan': N.plan, 'Plan Date': T.day(0)}}); }
  const a = await poll(acts, v => v && v.length >= 3, 120) || [];
  c.eq('activities in all', a.length, 3);
  for (const [s, ty, n] of [['Confirm the date', 'Call', 1], ['Check the delivery note', 'To-Do', 3]]) { const x = a.find(y => y.Summary === s); c.ok(`${s}: ${ty}, due in ${n} day(s)`, !!x && x['Activity Types'] === ty && String(x['Due Date']).startsWith(T.day(n)), JSON.stringify(x && [x['Activity Types'], x['Due Date']])); if (x) await c.rec('Activities', x._rowid, {'Assigned To': /Travis/}); }
}, {limit: 500});
await T.step(6, async c => {
  await ems.open(PO, T.need('po')); if (!/^(on|1|true)$/i.test((await api.get(PO, S.po, ['Receipt Reminder']))['Receipt Reminder'] || '')) c.saved('reminder', await ems.edit(PO, S.po, {'Receipt Reminder': 'on'}));
  await c.until(PO, S.po, {'Days Before Receipt': 1, 'Reminder Sent': ''}, 60);
  await ems.open(PO, S.po); c.eq('Days Before Receipt shown', await ems.visible('Days Before Receipt'), true); c.eq('Reminder Sent shown', await ems.visible('Reminder Sent'), false);
}, {limit: 500});
