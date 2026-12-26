// ═══ part 1
const Deck = process.mainModule.require(path.join(L.ROOT, 'lib/posdeck.js'))(ems, api, L);
const view = async name => { const m = L.wsMeta('Operation Deck'), v = m.views.find(x => x.name === name), url = `${L.BASE}/worksheet/${m.id}/view/${v.viewId}`;
  for (let t = 0; t < 3; t++) { if (t) await ems.page.goto('about:blank'); await ems.page.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}).catch(() => {});
    for (let i = 0; i < 40; i++) { await sleep(600); const f = ems.page.frames().find(x => /widgetview/.test(x.url())); if (f && await f.locator('button.dk-nav-b').count().catch(() => 0)) { await sleep(1200); await Deck.quiet().catch(() => {}); return Deck.frame(); } } }
  throw new Error('The page ' + name + ' of the Operation Deck did not come'); };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const B = T.from('E2E-MASTER-02').names, G = T.from('E2E-MASTER-08').names, H = T.from('E2E-MASTER-01').names.co;
const btn = (f, re) => f.locator('button:visible', {hasText: re}).first();
const newOn = async (f, ws, fields, table, line, label = /^\s*New\s*$/) => { await btn(f, label).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta(ws); await ems.fill(fields, {ws}); if (table) await ems.addRow(table, line); await sleep(1500); const r = await ems.submit(); await sleep(3000); return r; };
const listCount = async f => { await Deck.quiet(); const rows = await Deck.rows(); const t = (await f.locator('.dk').first().innerText()).replace(/\s+/g, ' '); const m = t.match(/\d+-\d+ \/ (\d+)/); return {n: m ? Number(m[1]) : rows.length, rows}; };
const one = async (ws, col, value, show = []) => api.find(ws, '', [col, ...show], {where: {[col]: value}});
S.names = S.names || {svc: T.name('deck service'), park: T.name('deck parking'), job: T.name('glass blower'), app: T.name('deck applicant'), prj: T.name('deck project'), task: T.name('deck task')};
const N = S.names; const P = T.from('E2E-MASTER-08').names.parking;
const saleCard = f => f.locator('.dk-bcard').filter({has: f.locator('button', {hasText: /^\s*New Invoice\s*$/})}).first();
const kpi = async (f, label) => { const b = saleCard(f).locator('button').filter({hasText: label}).first(); await b.waitFor({timeout: 30000}); for (let i = 0; i < 40 && !/\d/.test(await b.innerText()); i++) await sleep(700); return {b, text: (await b.innerText()).replace(/\s+/g, ' ')}; };
const dash = async () => { const f = await view('Invoicing'); await Deck.go('Dashboard'); await saleCard(f).waitFor({timeout: 30000}); await sleep(3000); return f; };
const invoices = () => api.find('Invoices', '', ['Customer / Vendor', 'Status', 'Amount Due'], {where: {'Customer / Vendor': T.need('co')}, pageSize: 100});
await T.step(1, async c => {
  S.co = (await api.find('Contacts', '', ['Name'], {where: {'Name': H}}))[0]._rowid;
  let f = await dash();
  if (!S.inv) { const had = (await invoices()).map(x => x._rowid); await saleCard(f).locator('button', {hasText: /^\s*New Invoice\s*$/}).click(); await ems.page.locator('.hap-modal:visible .customFormItemControl, .mdModal:visible .customFormItemControl').first().waitFor({timeout: 90000}); await sleep(5000); ems.cur = L.wsMeta('Invoices'); await ems.fill({'Customer / Vendor': H}, {ws: 'Invoices'}); await sleep(3000); await ems.addRow('Lines', {'Label': N.svc, 'Quantity': 1, 'Unit Price': 100}); await sleep(1500); c.saved('draft', await ems.submit()); await sleep(3000);
    let m = []; for (let i = 0; i < 20 && !m.length; i++) { m = (await invoices()).filter(x => !had.includes(x._rowid)); if (!m.length) await sleep(2000); } c.eq('one new invoice', m.length, 1); S.inv = m[0]._rowid; }
  await c.until('Invoices', T.need('inv'), {'Type': 'Customer Invoice', 'Status': 'Draft', 'Total': 100, 'Tax': x => num(x) === 0}, 90);
  f = await dash(); const k = await kpi(f, 'To Validate'); const said = num(k.text.match(/\d[\d,]*/)[0]); await k.b.click(); await sleep(3000); const l = await listCount(f); c.eq('To Validate = the list', l.n, said);
  await Deck.search(H); const r = await Deck.rows(); c.ok('own draft of 100.00 in it', r.some(x => Object.values(x).some(v => /RM 100\.00/.test(v))), JSON.stringify(r[0]).slice(0, 220));
}, {limit: 235});
await T.step(2, async c => {
  let f = await dash();
  if ((await api.get('Invoices', T.need('inv'), ['Status'])).Status === 'Draft') { await (await kpi(f, 'To Validate')).b.click(); await sleep(2500); await Deck.search(H); await f.locator('.dk-row', {hasText: 'RM 100.00'}).first().locator('td').nth(2).click(); await f.locator('.dk-form').first().waitFor({timeout: 30000}); await Deck.quiet(); await Deck.press('Confirm'); await sleep(2000); const d = await Deck.dialog(); if (d) c.saw('window: ' + d.slice(0, 120)); }
  await c.until('Invoices', S.inv, {'Status': 'Posted', 'Amount Due': 100}, 90); S.no = (await api.get('Invoices', S.inv, ['Number'])).Number;
  await sleep(8000); c.eq('posted on the page', (await Deck.form().catch(() => ({on: ''}))).on || 'no form', /Posted|no form/);
  f = await dash(); await (await kpi(f, 'To Validate')).b.click(); await sleep(3000); await Deck.search(H); let r = await Deck.rows(); c.ok('left To Validate', !r.some(x => Object.values(x).includes(S.no) || Object.values(x).some(v => /RM 100\.00/.test(v))), r.length + ' rows');
  f = await dash(); const k = await kpi(f, 'Unpaid'); c.saw('button: ' + k.text); const said = num(k.text.match(/\d[\d,]*/)[0]), sum = k.text.match(/RM\s*(-?[\d,.]+)\s*([kM]?)/); const sv = sum ? num(sum[1]) * (sum[2] === 'k' ? 1000 : sum[2] === 'M' ? 1e6 : 1) : NaN;
  await k.b.click(); await sleep(4000); const l = await listCount(f); c.eq('Unpaid number = the list', l.n, said);
  let due = 0, other = []; for (let page = 0; page < 6; page++) { const x = await f.locator('.dk').first().evaluate(e => { const tb = [...e.querySelectorAll('table')].find(t => t.offsetWidth), h = [...tb.querySelectorAll('thead th')].map(t => t.innerText), i = h.indexOf('Amount Due'); return {foot: [...tb.querySelectorAll('tfoot tr')].map(r => r.children[i].innerText)[0] || '', cur: [...tb.querySelectorAll('tbody tr')].map(r => r.children[i] && r.children[i].innerText).filter(v => v && !/^RM/.test(v))}; });
    due += num(x.foot); other.push(...x.cur); const next = f.locator('button[title="Next"], button[aria-label="Next"]').first(); if (!(await next.count()) || await next.isDisabled()) break; await next.click(); await sleep(3500); await Deck.quiet(); }
  c.ok('Unpaid sum = sum of the list (ringgit)', Math.abs(due - sv) <= (sum[2] === 'k' ? 60 : sum[2] === 'M' ? 60000 : 1), `button ${k.text}; Amount Due of all pages ${due.toFixed(2)}; rows in another currency ${other.length}`);
  await Deck.search(S.no); r = await Deck.rows(); c.ok('own invoice with Amount Due 100.00', r.some(x => Object.values(x).includes(S.no) && x['Amount Due'] === 'RM 100.00'), JSON.stringify(r[0]).slice(0, 250));
  await c.rec('Invoices', S.inv, {'Status': 'Posted', 'Amount Due': 100});
}, {limit: 235});
