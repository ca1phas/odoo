// ═══ part 1
const me = 'Boon Hong Chai (Travis)';
// the cards of a board of Leads after a search: column, title, text
const cards = async (view, word) => { await ems.list('Leads', view); const p = ems.page; let i = p.locator('.inputCon input:visible').first(); if (!(await i.count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); i = p.locator('.inputCon input:visible').first(); } await i.fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(600);
  return p.evaluate(() => [...document.querySelectorAll('.boardDataRecordListWrap')].flatMap(w => { const t = ((w.querySelector('.boardTitleWrap') || {}).innerText || '').replace(/\s+/g, ' ').trim().replace(/ \d+$/, ''); return [...w.querySelectorAll('.boardDataRecordItemWrap')].map(e => ({ col: t, title: (e.querySelector('.titleText') || e).getAttribute('title') || '', text: e.innerText.replace(/\s+/g, ' ').trim() })); })); };
// the card stands in this column and shows these parts (waits: a board can be a moment late)
const inColumn = async (c, view, title, col, parts = [], secs = 40) => { let k = []; for (let t0 = Date.now(); ;) { k = (await cards(view, title)).filter(x => x.title === title); if (k.length === 1 && k[0].col === col && parts.every(x => k[0].text.includes(x))) break; if (Date.now() - t0 > secs * 1000) break; await sleep(2500); }
  c.ok(`${view}: one card in column ${col}`, k.length === 1 && k[0].col === col, k.map(x => x.col + ': ' + x.text).join(' ; ') || 'no card'); for (const x of parts) c.has(`${view}: card shows ${x}`, k.map(q => q.text).join(' '), x); };
// a list of related records that stands in its own tab of the record: its rows, and one opened by its title
const tabRows = async (tab, secs = 15) => { await ems.tab(tab); const read = () => ems.page.evaluate(() => { const b = [...document.querySelectorAll('.relateRecordBlock')].find(e => e.offsetWidth > 0); if (!b) return []; const t = e => (e.innerText || '').replace(/\s+/g, ' ').trim(), cols = {}; b.querySelectorAll('.columnHead').forEach(h => { const id = (h.className.match(/control-head-([0-9a-z]+)/) || [])[1]; if (id) cols[id] = (h.querySelector('.text') || h).getAttribute('title') || t(h); }); const out = {}; b.querySelectorAll('[class*="control-val-"]').forEach(x => { const id = (x.className.match(/control-val-([0-9a-z]+)/) || [])[1], r = (x.className.match(/\brow-(\d+)\b/) || [])[1]; if (!cols[id] || r === undefined || /row-id-(undefined|empty)/.test(x.className)) return; (out[r] = out[r] || {})[cols[id]] = t(x); }); return Object.values(out).filter(o => Object.values(o).some(Boolean)); }); for (let k = 0; ; k++) { const r = await read(); if (r.length || k > secs * 2) return r; await sleep(500); } };
await T.step(1, async c => {
  const code = T.code('c', 6, '0123456789'); S.names = { customer: T.name('Seri Ampang Sdn. Bhd.'), service: T.name('fitting service'), opp: T.name('office chairs for Seri Ampang') };
  if (!S.customer) { await ems.startNew('Contacts', 'Contacts'); await ems.fill({ 'Name': S.names.customer, 'Email': `info@seriampang${code}.example.com`, 'Phone': `+60355${code}`, 'Street': '12 Jalan Ampang', 'City': 'Kuala Lumpur', 'ZIP': '50450', 'Country': 'Malaysia', 'State': 'Kuala Lumpur' }); const r = await ems.submit(); c.saved('customer', r); S.customer = r.rowId; }
  const g = await c.rec('Contacts', S.customer, { 'Name': S.names.customer, 'Email': `info@seriampang${code}.example.com`, 'Street': '12 Jalan Ampang', 'City': 'Kuala Lumpur', 'ZIP': '50450', 'Country': 'Malaysia', 'State': /^Kuala Lumpur/ });
  c.eq('Phone', String((await api.get('Contacts', S.customer, ['Phone']))['Phone']).replace(/\D/g, ''), `60355${code}`);
  if (!S.service) { await ems.startNew('Products', 'Products'); await ems.fill({ 'Name': S.names.service, 'Product Type': 'Service', 'Sales Price': 1000, 'Sales Taxes': '8% S' }); const r = await ems.submit(); c.saved('product', r); S.service = r.rowId; }
  await c.rec('Products', S.service, { 'Name': S.names.service, 'Product Type': 'Service', 'Sales Price': 1000, 'Sales Taxes': '8% S', 'Sales': 'on' });
});
await T.step(2, async c => {
  const code = S.code_c, N = S.names; T.need('customer');
  if (!S.opp) {
    await ems.startNew('Leads', 'My Pipeline');
    c.eq('Company Name before a contact is chosen', await ems.visible('Company Name'), true); c.eq('Contact Name before a contact is chosen', await ems.visible('Contact Name'), true);
    await ems.fill({ 'Opportunity': N.opp, 'Contact': N.customer }); await ems.idle(900, 8000); await sleep(1500);
    c.eq('Email filled in', await ems.value('Email'), `info@seriampang${code}.example.com`); c.eq('Phone filled in', String(await ems.value('Phone')).replace(/\D/g, '').replace(/^0/, '60'), `60355${code}`);
    c.eq('Company Name shown with a contact', await ems.visible('Company Name'), false); c.eq('Contact Name shown with a contact', await ems.visible('Contact Name'), false);
    await ems.fill({ 'Expected Revenue': 5000, 'Expected Closing': T.day(30), 'Priority': 2 });
    c.eq('Stage', await ems.value('Stage'), /(^| )New$/); c.eq('Salesperson', await ems.value('Salesperson'), me);
    await ems.tab('Extra Info'); await sleep(500);
    for (const [f, w] of Object.entries({ 'Street': '12 Jalan Ampang', 'City': 'Kuala Lumpur', 'ZIP': '50450', 'Country': 'Malaysia', 'State': /^Kuala Lumpur/ })) c.eq(`${f} filled in`, await ems.value(f), w);
    const r = await ems.submit(); c.saved('opportunity', r); S.opp = r.rowId; await c.rec('Leads', S.opp, { 'Stage': 'New' });
  }
  await c.rec('Leads', T.need('opp'), { 'Opportunity': N.opp, 'Contact': N.customer, 'Email': `info@seriampang${code}.example.com`, 'Street': '12 Jalan Ampang', 'City': 'Kuala Lumpur', 'ZIP': '50450', 'Country': 'Malaysia', 'State': /^Kuala Lumpur/, 'Expected Revenue': 5000, 'Expected Closing': T.day(30), 'Priority': 2, 'Salesperson': me });
}, { limit: 180 });
await T.step(3, async c => {
  const N = S.names;
  await inColumn(c, 'My Pipeline', N.opp, 'New');
  await inColumn(c, 'Pipeline', N.opp, 'New', ['5,000.00', N.customer, 'Priority 2']);
  const g = await api.wait('Leads', T.need('opp'), 'Sales Team', v => !!v, 90); c.ok('Sales Team by itself', g.ok, g.value + ' after ' + g.after); S.team = g.value;
  await ems.open('Leads', S.opp); await ems.tab('Extra Info'); c.eq('Sales Team on Extra Info', await ems.value('Sales Team'), g.value || /./);
}, { limit: 240 });
await T.step(4, async c => {
  await ems.open('Leads', T.need('opp')); const p = await ems.press('Qualified'); c.ok('no error', !(p.errors || []).length, [p.messages, p.errors]);
  await c.until('Leads', S.opp, { 'Stage': 'Qualified', 'Probability': 40, 'Prorated Revenue': 2000 }, 60);
  await inColumn(c, 'Pipeline', S.names.opp, 'Qualified');
}, { limit: 240 });
await T.step(5, async c => {
  if ((await api.get('Leads', T.need('opp'), ['Stage']))['Stage'] !== 'Proposition') { await ems.open('Leads', S.opp); const p = await ems.press('Proposition'); c.ok('no error', !(p.errors || []).length, [p.messages, p.errors]); } else await ems.open('Leads', S.opp);
  await c.until('Leads', S.opp, { 'Stage': 'Proposition', 'Probability': 70, 'Prorated Revenue': 3500 }, 60);
  await ems.reload(); await c.form({ 'Stage': /(^| )Proposition$/, 'Probability': 70 });
});

// ═══ part 2
const me = 'Boon Hong Chai (Travis)';
// the cards of a board of Leads after a search: column, title, text
const cards = async (view, word) => { await ems.list('Leads', view); const p = ems.page; let i = p.locator('.inputCon input:visible').first(); if (!(await i.count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); i = p.locator('.inputCon input:visible').first(); } await i.fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(600);
  return p.evaluate(() => [...document.querySelectorAll('.boardDataRecordListWrap')].flatMap(w => { const t = ((w.querySelector('.boardTitleWrap') || {}).innerText || '').replace(/\s+/g, ' ').trim().replace(/ \d+$/, ''); return [...w.querySelectorAll('.boardDataRecordItemWrap')].map(e => ({ col: t, title: (e.querySelector('.titleText') || e).getAttribute('title') || '', text: e.innerText.replace(/\s+/g, ' ').trim() })); })); };
// the card stands in this column and shows these parts (waits: a board can be a moment late)
const inColumn = async (c, view, title, col, parts = [], secs = 40) => { let k = []; for (let t0 = Date.now(); ;) { k = (await cards(view, title)).filter(x => x.title === title); if (k.length === 1 && k[0].col === col && parts.every(x => k[0].text.includes(x))) break; if (Date.now() - t0 > secs * 1000) break; await sleep(2500); }
  c.ok(`${view}: one card in column ${col}`, k.length === 1 && k[0].col === col, k.map(x => x.col + ': ' + x.text).join(' ; ') || 'no card'); for (const x of parts) c.has(`${view}: card shows ${x}`, k.map(q => q.text).join(' '), x); };
// a list of related records that stands in its own tab of the record: its rows, and one opened by its title
const tabRows = async (tab, secs = 15) => { await ems.tab(tab); const read = () => ems.page.evaluate(() => { const b = [...document.querySelectorAll('.relateRecordBlock')].find(e => e.offsetWidth > 0); if (!b) return []; const t = e => (e.innerText || '').replace(/\s+/g, ' ').trim(), cols = {}; b.querySelectorAll('.columnHead').forEach(h => { const id = (h.className.match(/control-head-([0-9a-z]+)/) || [])[1]; if (id) cols[id] = (h.querySelector('.text') || h).getAttribute('title') || t(h); }); const out = {}; b.querySelectorAll('[class*="control-val-"]').forEach(x => { const id = (x.className.match(/control-val-([0-9a-z]+)/) || [])[1], r = (x.className.match(/\brow-(\d+)\b/) || [])[1]; if (!cols[id] || r === undefined || /row-id-(undefined|empty)/.test(x.className)) return; (out[r] = out[r] || {})[cols[id]] = t(x); }); return Object.values(out).filter(o => Object.values(o).some(Boolean)); }); for (let k = 0; ; k++) { const r = await read(); if (r.length || k > secs * 2) return r; await sleep(500); } };
// add a line to a sub-table and fill its own window (waits until the handle of the new line is drawn)
const handles = async table => (await ems.rowHeads(table)).filter({ has: ems.page.locator('.open') }).count();
const addLine = async (table, v) => { const { loc, c } = await ems.item(table); await loc.scrollIntoViewIfNeeded().catch(() => {}); await ems.idle(500, 5000); const n0 = await handles(table); await loc.locator('.addRowByLine').first().click(); for (let t = 0; t < 40 && await handles(table) <= n0; t++) await sleep(300); await ems.openRow(table, 'last'); const back = await ems.fill(v, { ws: c.dataSource }); await ems.closeRow(); return back; };
await T.step(6, async c => {
  const N = S.names; T.need('opp');
  if (!S.order) { await ems.open('Leads', S.opp); const p = await ems.press('New Quotation'); c.ok('no error', !(p.errors || []).length, [p.window, p.messages, p.errors]); }
  let rows = []; for (let t = 0; t < 45 && !rows.length; t++) { rows = await api.related('Leads', S.opp, 'Orders', ['Number']); if (!rows.length) await sleep(2000); }
  c.eq('quotations made', rows.length, 1); S.order = rows[0] && rows[0]._rowid; T.need('order');
  await c.until('Orders', S.order, { 'Customer': N.customer, 'Opportunity': N.opp, 'Salesperson': me, 'Sales Teams': S.team, 'Expiration': T.day(30), 'Status': 'Quotation' }, 60);
  await c.until('Leads', S.opp, { 'Quotations': 1 }, 60); await ems.open('Leads', S.opp); c.eq('Quotations on the form', await ems.value('Quotations'), 1);
  const o = await tabRows('Orders'); c.eq('orders listed on the opportunity', o.length, 1); c.has('listed order', o, N.customer);
}, { limit: 240 });
await T.step(7, async c => {
  await ems.open('Orders', T.need('order'));
  if (!(await api.related('Orders', S.order, 'Order Lines', ['Product'])).length) { await addLine('Order Lines', { 'Product': S.names.service, 'Quantity': 6 }); const r = await ems.save(); c.saved('line', r); }
  await c.lines('Orders', S.order, 'Order Lines', [{ 'Product': new RegExp(S.names.service.replace(/[.]/g, '\\.')), 'Quantity': 6, 'Unit Price': 1000, 'Taxes': '8% S' }], { secs: 30 });
  await c.until('Orders', S.order, { 'Untaxed Amount': 6000, 'Tax': 480, 'Total': 6480 }, 60);
  await ems.reload(); await c.form({ 'Untaxed Amount': 6000, 'Tax': 480, 'Total': 6480 });
}, { limit: 180 });
await T.step(8, async c => {
  await ems.open('Orders', T.need('order'));
  if ((await api.get('Orders', S.order, ['Status']))['Status'] === 'Quotation') { const p = await ems.press('Confirm'); c.ok('no error', !(p.errors || []).length, [p.window, p.messages, p.errors]); }
  await c.until('Orders', S.order, { 'Status': 'Sales Order' }, 60);
  await c.until('Leads', S.opp, { 'Sales Orders': 1, 'Quotations': x => Number(x || 0) === 0, 'Sum of Orders': 6000, 'Expected Revenue': 6000, 'Stage': 'Proposition' }, 90);
  await ems.open('Leads', S.opp); await c.form({ 'Sales Orders': 1, 'Sum of Orders': 6000, 'Expected Revenue': 6000, 'Stage': /(^| )Proposition$/ }); c.eq('Quotations shown on the form', await ems.visible('Quotations'), false);
}, { limit: 240 });
await T.step(9, async c => {
  await ems.open('Leads', T.need('opp'));
  if ((await api.get('Leads', S.opp, ['Stage']))['Stage'] !== 'Won') { const p = await ems.press('Won'); c.ok('no error', !(p.errors || []).length, [p.window, p.messages, p.errors]); }
  await c.until('Leads', S.opp, { 'Stage': 'Won', 'Probability': 100, 'Prorated Revenue': 6000, 'Closed On': T.day(0) }, 60);
  await ems.reload(); await c.form({ 'Stage': /(^| )Won$/, 'Probability': 100, 'Prorated Revenue': 6000 }); c.ok('Probability greyed', (await ems.state('Probability')).readonly, JSON.stringify(await ems.state('Probability')));
  const b = (await ems.buttons()).map(x => x.name); c.ok('Won and Lost gone', !b.includes('Won') && !b.includes('Lost'), b.join(', '));
  await inColumn(c, 'Pipeline', S.names.opp, 'Won');
}, { limit: 240 });
await T.step(10, async c => {
  await ems.open('Contacts', T.need('customer')); await c.until('Contacts', S.customer, { 'Opportunity Count': 1 }, 60);
  await ems.reload(); c.eq('Opportunity Count on the form', await ems.value('Opportunity Count'), 1);
  const rs = await tabRows('Opportunities'); c.has('listed under Opportunities', rs, S.names.opp);
  await ems.page.locator('.relateRecordBlock:visible [class*="control-val-"]').filter({ hasText: S.names.opp }).first().click(); const w = ems.page.locator('.hap-modal:visible, .recordInfoModal:visible').last(); await w.waitFor({ timeout: 10000 }).catch(() => {}); await ems.idle(700, 8000);
  c.has('opens from the customer', (await w.innerText().catch(() => '')).replace(/\s+/g, ' '), S.names.opp); await w.locator('.icon-close').first().click().catch(() => {});
}, { limit: 150 });
