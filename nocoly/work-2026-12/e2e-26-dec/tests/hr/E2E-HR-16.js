// ═══ part 1
S.names = S.names || {fuel: T.name('fuel, company card'), tc: T.name('Training Centre'), safety: T.name('safety course'), course: T.name('course fee'), parking: T.name('parking')}; const N = S.names;
const B = T.from('E2E-HR-03').names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0);
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const st = async id => (await api.get('Expenses', id, ['Status'])).Status;
const claim = async (c, key, vals) => { if (!S[key]) { await ems.startNew('Expenses', 'All'); await ems.fill(vals); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } };
// Submit, Approve, Post Journal Entries, each only while the claim waits for it
const book = async (c, key) => { const id = T.need(key); for (const [at, btn, next] of [['Draft', 'Submit', /Submitted|Approved/], ['Submitted', 'Approve', /Approved/], ['Approved', 'Post Journal Entries', /Posted|In Payment|Paid/]]) { if (await st(id) !== at) continue; await sleep(6000); await ems.open('Expenses', id, 'All'); await press(c, btn, btn === 'Post Journal Entries' ? {fill: {'Posting Date': today}} : undefined); await c.until('Expenses', id, {'Status': next}, 120); } };
await T.step(1, async c => {
  if (!S.fuel) { await ems.startNew('Expenses', 'All'); await ems.fill({'Description': N.fuel, 'Category': B.travel, 'Employee': B.farid, 'Paid By': 'Company', 'Quantity': 1, 'Unit Price': 108});
    let pm = ''; for (let i = 0; i < 20 && !pm; i++) { pm = String(await ems.value('Payment Method') || ''); if (!pm) await sleep(1000); }
    c.ok('Payment Method appears, filled', /Manual Payment/.test(pm), pm); c.ok('Vendor appears', await ems.visible('Vendor'), 'Vendor'); const r = await ems.submit(); c.saved('card claim', r); S.fuel = r.rowId; }
  await c.until('Expenses', T.need('fuel'), {'Payment Method': /Manual Payment \(Bank\)/, 'Total': 108, 'Tax': 8}, 60);
  if (!S.pay1) { await book(c, 'fuel'); await c.until('Expenses', S.fuel, {'Status': 'Paid'}, 120); S.pay1 = await born('Expenses', S.fuel, 'Payment'); S.je1 = await born('Expenses', S.fuel, 'Journal Entry'); }
  await c.until('Payments', T.need('pay1'), {'Amount': 108}, 60);
  await c.lines('Invoices', T.need('je1'), 'Items', [{'Account': /^660600/, 'Debit': 100}, {'Account': /^660600/, 'Debit': 8}, {'Account': /^210100/, 'Credit': 108}], {secs: 60});
  await ems.open('Expenses', S.fuel, 'All'); await sleep(1500); c.ok('no Amount Due shown', !(await ems.visible('Amount Due')), await ems.visible('Amount Due'));
}, {limit: 290});
await T.step(2, async c => {
  if (!S.cancelled) { await sleep(6000); await ems.open('Payments', T.need('pay1'), 'Payments'); if ((await names()).includes('Reset to Draft')) { await press(c, 'Reset to Draft'); await c.until('Payments', S.pay1, {'Status': 'Draft'}, 90); await sleep(6000); await ems.open('Payments', S.pay1, 'Payments'); }
    await press(c, 'Cancel'); await c.until('Payments', S.pay1, {'Status': /Cancel/}, 90); S.cancelled = true; }
  if (!S.pay2) { await c.until('Expenses', T.need('fuel'), {'Status': 'Approved', 'Journal Entry': '', 'Message': /Its payment was cancelled\. Post Journal Entries makes a new one\./}, 120);
    await ems.open('Expenses', S.fuel, 'All'); await c.form({'Status': 'Approved', 'Message': /Its payment was cancelled/});
    await book(c, 'fuel'); await c.until('Expenses', S.fuel, {'Status': 'Paid'}, 120); S.pay2 = (await poll(async () => (await api.related('Expenses', S.fuel, 'Payment', [])).map(r => r._rowid).filter(i => i !== S.pay1)) || [])[0]; }
  await c.until('Payments', T.need('pay2'), {'Amount': 108, 'Status': v => !/Cancel|Draft/.test(String(v))}, 90);
}, {limit: 290});

// ═══ part 2
S.names = S.names || {fuel: T.name('fuel, company card'), tc: T.name('Training Centre'), safety: T.name('safety course'), course: T.name('course fee'), parking: T.name('parking')}; const N = S.names;
const B = T.from('E2E-HR-03').names; const num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0);
const poll = async (read, good = v => v && (!Array.isArray(v) || v.length), secs = 90) => { let v; for (const t0 = Date.now(); ; await sleep(2000)) { v = await read().catch(() => null); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const born = async (ws, id, table, had = []) => ((await poll(async () => (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)))) || [])[0]?._rowid;
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const st = async id => (await api.get('Expenses', id, ['Status'])).Status;
const claim = async (c, key, vals) => { if (!S[key]) { await ems.startNew('Expenses', 'All'); await ems.fill(vals); const r = await ems.submit(); c.saved(key, r); S[key] = r.rowId; } };
// Submit, Approve, Post Journal Entries, each only while the claim waits for it
const book = async (c, key) => { const id = T.need(key); for (const [at, btn, next] of [['Draft', 'Submit', /Submitted|Approved/], ['Submitted', 'Approve', /Approved/], ['Approved', 'Post Journal Entries', /Posted|In Payment|Paid/]]) { if (await st(id) !== at) continue; await sleep(6000); await ems.open('Expenses', id, 'All'); await press(c, btn, btn === 'Post Journal Entries' ? {fill: {'Posting Date': today}} : undefined); await c.until('Expenses', id, {'Status': next}, 120); } };
await T.step(3, async c => {
  if (!S.tc) { const r = await ems.create('Contacts', {'Name': N.tc, 'Country': 'Malaysia'}, 'Contacts'); c.saved('contact', r); S.tc = r.rowId; }
  if (!S.vbill) { await ems.startNew('Invoices', 'Bills'); await ems.fill({'Type': 'Vendor Bill'}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': N.tc, 'Invoice Date': today}); await ems.addRow('Lines', {'Label': N.safety, 'Quantity': 1, 'Unit Price': 500, 'Account': '660600 Travel & Transportation Costs'}); const r = await ems.submit(); c.saved('bill', r); S.vbill = r.rowId; }
  await c.until('Invoices', T.need('vbill'), {'Type': 'Vendor Bill', 'Total': 500, 'Tax': 0}, 90);
  if ((await api.get('Invoices', S.vbill, ['Status'])).Status === 'Draft') { await sleep(6000); await ems.open('Invoices', S.vbill, 'Bills'); await press(c, 'Confirm'); }
  await c.until('Invoices', S.vbill, {'Status': 'Posted', 'Payment Status': 'Not Paid', 'Amount Due': 500}, 120); S.billNo = (await api.get('Invoices', S.vbill, ['Number'])).Number;
}, {limit: 290});
await T.step(4, async c => {
  if (!S.course) { await ems.startNew('Expenses', 'All'); await ems.fill({'Description': N.course, 'Category': B.travel, 'Employee': B.farid, 'Paid By': 'Employee (to reimburse)', 'Quantity': 1, 'Unit Price': 500, 'A bill is sent separately': 'on'}); await ems.fill({'Existing Bill': S.billNo});
    let v = ''; for (let i = 0; i < 20 && !v; i++) { v = String(await ems.value('Vendor') || ''); if (!v) await sleep(1000); } c.saw('Vendor on the open form: ' + v); const r = await ems.submit(); c.saved('course claim', r); S.course = r.rowId; }
  await c.until('Expenses', T.need('course'), {'Vendor': new RegExp(N.tc)}, 60);
  await book(c, 'course'); await c.until('Invoices', S.vbill, {'Payment Status': 'Paid'}, 120);
  S.je4 = S.je4 || await born('Expenses', S.course, 'Journal Entry');
  await c.lines('Invoices', T.need('je4'), 'Items', [{'Account': /^440100/, 'Partner': new RegExp(N.tc), 'Debit': 500}, {'Account': /^440100/, 'Partner': new RegExp(B.farid), 'Credit': 500}], {secs: 60});
  await c.until('Expenses', S.course, {'To Reimburse': 500}, 90);
  S.pay4 = S.pay4 || (await poll(async () => (await api.related('Expenses', S.course, 'Payment', []))) || [])[0]?._rowid;
  if (!S.done5) await c.until('Payments', T.need('pay4'), {'Amount': 500, 'Status': 'Draft', 'Customer/Vendor': new RegExp(B.farid)}, 60);
}, {limit: 290});
