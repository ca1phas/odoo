// ═══ part 1
S.names = S.names || {office: T.name('Local Office'), hosting: T.name('cloud hosting'), vendor: T.name('Cloud Merlion'), ref: T.name('hosting december'), month: T.name('wrong month')}; const N = S.names;
S.began = S.began || new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const offered = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const said = (wf, title) => process.getBuiltinModule('child_process').execFileSync(path.join(L.ROOT, 'said.py'), ['--wf', wf, '--since', S.began, '--title', title], {encoding: 'utf8', timeout: 60000});
await T.step(1, async c => {
  await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e3803234ba14d93baa895/6ad9c65c896daf6969eec759'); let t = ''; const rx = /NOCOLY SDN\. BHD\. NOCOLY SDN\. BHD\. (Pre-Production|Production)/; for (let i = 0; i < 40; i++) { t = (await ems.page.locator('body').innerText()).replace(/\s+/g, ' '); if (rx.test(t)) break; await sleep(1000); }
  c.eq('the page MyInvois Setup says', (t.match(rx) || [])[1] || 'nothing', 'Pre-Production'); const r = await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5}); c.eq('MyInvois mode', r.map(x => x['MyInvois mode']).join(), 'Pre-Production'); S.trial = r.length === 1 && r[0]['MyInvois mode'] === 'Pre-Production';
});
if (!S.trial) throw new Error('The company does not stand on Pre-Production: the flow stops here');
await T.step(2, async c => {
  if (!S.office) { const r = await ems.create('Contacts', {'Name': N.office, 'Country': 'Malaysia', 'State': 'Selangor', 'ID Type': 'Business Registration Number', 'ID Number': '201999999999', 'Malaysian TIN': 'C00000000990'}, 'Contacts'); c.saved('customer', r); S.office = r.rowId; }
  await c.rec('Contacts', T.need('office'), {'Malaysian TIN': 'C00000000990', 'ID Number': '201999999999', 'ID Type': 'Business Registration Number'}); await sleep(6000);
  if (!(await api.get('Contacts', S.office, ['Tin Validation State']))['Tin Validation State']) { await ems.open('Contacts', S.office); await press(c, 'Validate'); }
  await c.until('Contacts', S.office, {'Tin Validation State': 'Invalid'}, 90); let w = ''; for (let i = 0; i < 10 && !/TIN/.test(w); i++) { await sleep(2000); w = said('6aec5eb78f86b2865687bfa7', N.office); } c.has('Travis is told', w, 'was not able to match the TIN with the provided identification number'); c.saw(w.replace(/\s+/g, ' ').slice(0, 300));
  await ems.open('Contacts', S.office); const b = await offered(); c.ok('Validate is no longer offered', !b.includes('Validate'), b.join(', ')); c.has('the form shows', String(await ems.value('Tin Validation State')), 'Invalid');
}, {limit: 220});
await T.step(3, async c => {
  const own = (await api.find('Companies', '', ['Tax ID', 'Malaysian TIN', 'ID Number'], {pageSize: 5}))[0], tin = own['Malaysian TIN'] || own['Tax ID'], brn = own['ID Number']; c.ok('the company has a TIN and a number', /^\w{8,}$/.test(tin || '') && /^\d{8,}$/.test(brn || ''), 'read, not written here');
  c.saved('the numbers of the company typed in', await ems.edit('Contacts', T.need('office'), {'Malaysian TIN': tin, 'ID Number': brn})); await c.until('Contacts', S.office, {'Tin Validation State': ''}, 60); await ems.open('Contacts', S.office); c.ok('Validate is back', (await offered()).includes('Validate'));
  await press(c, 'Validate'); await c.until('Contacts', S.office, {'Tin Validation State': 'Valid'}, 90);
  c.saved('the two fields emptied', await ems.edit('Contacts', S.office, {'Malaysian TIN': '', 'ID Number': ''})); await c.until('Contacts', S.office, {'Tin Validation State': '', 'Malaysian TIN': '', 'ID Number': ''}, 60);
}, {limit: 260});

// ═══ part 2
const N = S.names, today = T.day(0), num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')); const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; }; const stamp = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const born = async (ws, id, table, had = []) => { for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(1500)) { const r = (await api.related(ws, id, table, []).catch(() => [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; } };
const trial = async c => { const m = (await api.find('Companies', '', ['MyInvois mode'], {pageSize: 5})).map(x => x['MyInvois mode']).join(); c.eq('system before sending', m, 'Pre-Production'); if (m !== 'Pre-Production') throw new Error('Not the trial system: nothing was sent'); };
// wait for LHDN's answer; asks for it with the button when it is still being checked after two minutes
const answer = async (c, id, secs = 120) => { const st = async () => (await api.get('Invoices', id, ['MyInvois State']))['MyInvois State'] || ''; for (const t0 = Date.now(); Date.now() - t0 < secs * 1000 && !/Invalid|^Valid$|Cancelled|Rejected/.test(await st()); ) await sleep(3000); if (await st() === 'Validation In Progress') { await ems.open('Invoices', id, 'Bills'); await press(c, 'Update MyInvois Status'); c.saw('Update MyInvois Status was needed'); await sleep(8000); } return st(); };
// Foreign Trade takes 0% NA off a new line 15 to 20 seconds after it was saved (as the tenant's Odoo, TEST-RUN-2026-12.md: saas-19.4 map_tax): wait for that, choose it again, see that it stays
const taxed = async (c, id, tax, secs = 45) => { const now = async () => ((await api.related('Invoices', id, 'Lines', ['Taxes']))[0] || {}).Taxes || ''; const t0 = Date.now(); while (Date.now() - t0 < secs * 1000 && await now()) await sleep(2000); const l = await now(); c.saw(l ? `Taxes on the line after ${secs} s: ${l}` : `the tax was taken off the line after ${Math.round((Date.now() - t0) / 1000)} s`); if (l !== tax) { await ems.open('Invoices', id, 'Bills'); await ems.editRow('Lines', 1, {'Taxes': tax}); c.saved('tax chosen again', await ems.save()); await sleep(25000); } await c.lines('Invoices', id, 'Lines', [{'Taxes': tax}], {secs: 5}); };
await T.step(4, async c => {
  if (!S.hosting) { const r = await ems.create('Products', {'Name': N.hosting, 'Product Type': 'Service', 'Purchase': 'on', 'Unit': 'Units', 'Cost': 500, 'Purchase Taxes': '0% NA', 'Malaysian classification code': '(035) Self-billed - Importation of services'}, 'Products'); c.saved('product', r); S.hosting = r.rowId; } await c.lines('Products', T.need('hosting'), 'Variants', [{'Product': N.hosting}], {secs: 60});
  if (!S.vendor) { const r = await ems.create('Contacts', {'Name': N.vendor, 'Country': 'Singapore'}, 'Vendors'); c.saved('vendor', r); S.vendor = r.rowId; }
  if (!S.bill) { await ems.startNew('Invoices', 'Bills'); await ems.fill({'Type': 'Vendor Bill'}); await ems.idle(500, 4000); await ems.fill({'Customer / Vendor': N.vendor, 'Invoice Date': today, 'Accounting Date': today, 'Customer Reference': N.ref}); await ems.addRow('Lines', {'Product': N.hosting, 'Quantity': 1}); const r = await ems.submit(); c.saved('bill', r); S.bill = r.rowId; }
  if ((await api.get('Invoices', T.need('bill'), ['Status'])).Status === 'Draft') { await c.until('Invoices', S.bill, {'Type': 'Vendor Bill', 'Total': 500}, 60); await taxed(c, S.bill, '0% NA'); await ems.open('Invoices', S.bill, 'Bills'); await press(c, 'Confirm'); }
  const g = await c.until('Invoices', S.bill, {'Status': 'Posted', 'Untaxed Amount': 500, 'Tax': x => num(x) === 0, 'Total': 500, 'Number': /\d/}, 90); S.billNo = g.Number;
  await ems.open('Invoices', S.bill, 'Bills'); await press(c, 'Send To MyInvois'); const m = String((await c.until('Invoices', S.bill, {'MyInvois Messages': /Error when processing E-Invoice/}, 90))['MyInvois Messages']); c.saw(m.replace(/\s+/g, ' '));
  for (const [what, rx] of Object.entries({phone: /phone/i, identification: /identification/i, state: /state/i, city: /city/i, street: /street/i, TIN: /TIN/})) c.ok('names what is missing: ' + what, rx.test(m), rx.test(m) ? 'yes' : m); c.ok('no word about code or tax', !/classification|set a tax/i.test(m), 'none');
  await c.rec('Invoices', S.bill, {'MyInvois State': '', 'Status': 'Posted'}); c.eq('documents of this bill', (await api.related('Invoices', S.bill, 'MyInvois Documents', [])).length, 0);
}, {limit: 330});
