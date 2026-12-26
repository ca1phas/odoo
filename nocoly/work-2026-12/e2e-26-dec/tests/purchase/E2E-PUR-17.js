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
await T.step(7, async c => {
  await ems.open(PO, T.need('po')); if (!/^(on|1|true)$/i.test((await api.get(PO, S.po, ['Locked']))['Locked'] || '')) await press(c, 'Lock');
  await c.until(PO, S.po, {'Locked': /^(on|1|true)$/i}, 90); await ems.open(PO, S.po);
  c.eq('Locked shown', await ems.visible('Locked'), true); const b = await names(); c.ok('Cancel not offered, Unlock is', !b.includes('Cancel') && b.includes('Unlock'), b.join(', '));
  for (const f of ['Payment Terms', 'Fiscal Position', 'Incoterm', 'Order Lines']) { const s = await ems.state(f); c.ok(`${f} closed`, s.shown && s.readonly, JSON.stringify(s).slice(0, 120)); }
}, {limit: 500});
await T.step(8, async c => {
  await ems.open(PO, T.need('po')); const t = await ems.item('Order Lines'); const add = await t.loc.getByText(/^\s*(\+\s*)?(Add a line|Add Line|Add Row|Row|Add)\s*$/i).filter({visible: true}).count(); const icons = await t.loc.locator('.icon-plus:visible, .icon-add:visible').count(); c.ok('no way to add a line', add + icons === 0, `${add} texts, ${icons} icons`);
  await ems.openRow('Order Lines', 1); const q = await ems.state('Quantity', {ws: 'Purchase Order Lines'}); c.ok('Quantity closed', q.shown && q.readonly, JSON.stringify(q).slice(0, 150)); await ems.shot('PUR-17-locked-line'); await ems.reload();
  await c.until(PO, S.po, {'Total': 440}, 30); S.receipt = S.receipt || await born(PO, S.po, 'Receipts');
  await c.lines('Transfers', T.need('receipt'), 'Detailed Operations', [{'Product': N.chair, 'Quantity': 5}], {secs: 30});
}, {limit: 500});
await T.step(9, async c => {
  const line = (await api.related(PO, T.need('po'), 'Order Lines', ['Product']))[0]._rowid;
  if (Number((await api.get('Purchase Order Lines', line, ['Quantity'])).Quantity) !== 6) { await ems.open(PO, S.po); if ((await names()).includes('Unlock')) await press(c, 'Unlock'); await c.until(PO, S.po, {'Locked': /^(off|0|false)?$/i}, 90); await ems.open(PO, S.po); c.saved('quantity 6', await ems.editRow('Order Lines', 1, {'Quantity': 6})); const r = await ems.save().catch(e => null); if (r) c.saw('save: ' + r.ok); await sleep(30000); }
  await c.until(PO, S.po, {'Total': 528}, 90);
  if (!/^(on|1|true)$/i.test((await api.get(PO, S.po, ['Locked']))['Locked'] || '')) { await ems.open(PO, S.po); await press(c, 'Lock'); }
  await c.until(PO, S.po, {'Locked': /^(on|1|true)$/i}, 90);
  S.receipt = S.receipt || await born(PO, S.po, 'Receipts'); await c.lines('Transfers', T.need('receipt'), 'Detailed Operations', [{'Product': N.chair, 'Quantity': 6}], {secs: 90});
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.receipt); await press(c, 'Validate'); }
  await c.until('Transfers', S.receipt, {'Status': 'Done'}, 120);
  await c.until(PO, S.po, {'Receipt Status': 'Fully Received', 'Billing Status': 'Waiting Bills'}, 120);
  await c.lines(PO, S.po, 'Order Lines', [{'Product': N.chair, 'Received Qty': 6}], {secs: 60});
}, {limit: 600});
// ═══ part 3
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
// the Purchase Dashboard: the figure of Late receipts and whether Orders that are late names the order
const dash = async shot => { const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; ems.page.on('response', h);
  await ems.page.goto('https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e398f6f4d484d6cd652ba/6b2acb88880b6e1f7f906176', {waitUntil: 'domcontentloaded'}); for (let i = 0; i < 120 && !(got['Late receipts'] && got['Orders that are late']); i++) await sleep(500); await ems.page.mouse.move(700, 500); for (let i = 0; i < 30 && !got['Orders that are late']; i++) { await ems.page.mouse.wheel(0, 900); await sleep(1000); } await ems.page.locator('text=Orders that are late').last().scrollIntoViewIfNeeded().catch(() => {}); await sleep(5000); ems.page.off('response', h); if (shot) await ems.shot(shot);
  const late = got['Late receipts'], table = got['Orders that are late']; if (!late) log('charts got: ' + Object.keys(got).join(', '));
  const all = late ? (late.map || []).flatMap(g => g.value || []).reduce((t, v) => t + Number(v.v || 0), 0) : null;
  return {late: all, table: JSON.stringify(table || null), text: (await ems.page.locator('body').innerText()).replace(/\s+/g, ' ')}; };
await T.step(10, async c => {
  if (!S.po2) { S.before = (await dash('PUR-17-dash0')).late; c.saw('Late receipts before: ' + S.before); await fresh(PO, V); await ems.fill({'Vendor': N.beta, 'Vendor Reference': T.name('Q-17b'), 'Order Deadline': T.day(-5) + ' 09:00'}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 5, 'Unit Price': 80}); const r = await ems.submit(); c.saved('order by phone', r); S.po2 = r.rowId; }
  if (/^RFQ/.test((await api.get(PO, S.po2, ['Status'])).Status)) { await ems.open(PO, S.po2); await press(c, 'Confirm Order'); }
  await c.until(PO, S.po2, {'Status': 'Purchase Order', 'Total': 440}, 90); await sleep(15000);
  const g = await api.get(PO, S.po2, ['Order Reference', 'Expected Arrival']); S.no2 = g['Order Reference']; c.ok('Expected Arrival is today - 5', String(g['Expected Arrival']).startsWith(T.day(-5)), g['Expected Arrival']);
  for (const v of ['Late', 'To Receive', 'Not Acknowledged']) c.eq(`in ${v}`, await found(v, S.no2), 1);
  const d = await dash('PUR-17-dash1'); c.ok('Late receipts 1 higher', d.late === S.before + 1, `${S.before} -> ${d.late}`); const i = d.text.indexOf('Orders that are late'); c.ok('Orders that are late names the order under Beta with 440', d.table.includes(S.no2) || d.text.includes(S.no2), d.text.slice(i, i + 300));
}, {limit: 600});
await T.step(11, async c => {
  await ems.open(PO, T.need('po2')); await look(c, 'Send PO', 'Email this purchase order to the vendor, with the PDF attached?');
  await ems.open(PO, S.po2); await look(c, 'Send Reminder', 'Email the vendor a reminder of this order?');
  await sleep(8000); await c.until(PO, S.po2, {'Emailed to Vendor': '', 'Reminder Sent': '', 'Acknowledged': /^(off|0|false)?$/i}, 20);
  c.eq('still in Not Acknowledged', await found('Not Acknowledged', S.no2), 1);
}, {limit: 600});
await T.step(12, async c => {
  S.receipt2 = S.receipt2 || await born(PO, T.need('po2'), 'Receipts');
  if ((await api.get('Transfers', T.need('receipt2'), ['Status'])).Status !== 'Done') { await ems.open('Transfers', S.receipt2); await press(c, 'Validate'); }
  await c.until('Transfers', S.receipt2, {'Status': 'Done'}, 120); await c.until(PO, S.po2, {'Receipt Status': 'Fully Received'}, 120);
  for (const v of ['Late', 'To Receive', 'Not Acknowledged']) c.eq(`no longer in ${v}`, await found(v, S.no2), 0);
  const d = await dash('PUR-17-dash2'); c.eq('Late receipts back', d.late, S.before); c.ok('order not named any more', !d.table.includes(S.no2) && !d.text.includes(S.no2), S.no2);
}, {limit: 600});
