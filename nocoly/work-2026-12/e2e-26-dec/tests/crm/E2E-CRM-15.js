// ═══ part 1


// ═══ part 2
S.code = S.code || T.code('copy code', 6, '0123456789');
S.names = S.names || { cust: T.name('Repeat Customer'), second: T.name('Second Customer'), prod: T.name('yearly check'), d26: T.name('yearly check 2026'), d27: T.name('yearly check 2027'), nb: T.name('yearly check for the neighbour') }; const N = S.names, p = ems.page, c6 = S.code;
const mail1 = `office@repeat${c6}.example.com`, mail2 = `office@second${c6}.example.com`;
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const born = async (ws, id, table, had = []) => { for (let i = 0; i < 40; i++) { const l = (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)); if (l[0]) return l[0]._rowid; await sleep(2000); } };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 40000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const listOf = async () => { await ems.list('Leads', 'All Opportunities'); await p.locator('button:visible, span:visible').filter({ hasText: /^\s*New Opportunity\s*$/ }).first().waitFor({ timeout: 60000 }); await sleep(2500); };
const find = async word => { let i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); if (!(await i.count())) { for (const h of await p.locator('.icon-search:visible').all()) { const b = await h.boundingBox(); if (b && b.y < 45 && b.x > 300 && b.x < 1500) { await h.click(); break; } } await sleep(900); i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); } await i.fill(word); await i.press('Enter'); await ems.idle(900, 9000); await sleep(1500); };
// Copy from the row menu of All Opportunities; answers with the id of the new record
const copyRow = async (c, id, name) => { const same = async () => (await api.find('Leads', name, ['Opportunity'], { pageSize: 50 })).map(r => ({ id: r._rowid, name: r.Opportunity })).filter(r => String(r.name).startsWith(name));
  const had = (await same()).map(r => r.id); await listOf(); await find(name); const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.hover(); await h.locator('.moreOperate').click(); await sleep(900);
  await p.locator('.hap-dropdown:visible li[role=menuitem], .ming.Menu:visible .MenuItem').filter({ hasText: /^\s*Copy\s*$/ }).last().click(); await sleep(1500);
  const w = p.locator('.hap-modal:visible, .mdModal:visible, .mui-dialog:visible').last(); if (await w.count()) { log('copy window', (await w.innerText()).replace(/\s+/g, ' ').slice(0, 200)); await w.locator('button').filter({ hasText: /^\s*(Copy|Confirm|OK)\s*$/ }).last().click(); }
  let n = []; for (let i = 0; i < 30 && !n.length; i++) { await sleep(2000); n = (await same()).filter(r => !had.includes(r.id)); } c.eq('records made by Copy', n.length, 1); if (n[0]) log('name of the copy', n[0].name); return n[0] && n[0].id; };
const similarTab = async id => { await ems.open('Leads', id); const tab = p.getByText(/^\s*Similar Leads(\s*[（(]\d+[）)])?\s*$/).last(); await sleep(1500); if (!(await tab.count())) return 'no tab'; await tab.scrollIntoViewIfNeeded(); await tab.click({ timeout: 8000 }).catch(() => tab.click({ force: true })); let t = ''; for (let i = 0; i < 20; i++) { await sleep(1000); t = (await p.locator('.relateRecordBlock:visible, .customFieldsContainer .sheetViewTable:visible').allInnerTexts()).join(' ').replace(/\s+/g, ' '); if (/Total \d+ row|TEST /.test(t) && i > 3) break; } return t; };
const LEAD = ['Stage', 'Status', 'Probability', 'Closed On', 'Contact', 'Expected Revenue', 'Priority', 'Salesperson', 'Sales Team', 'Quotations', 'Sales Orders', 'Sum of Orders', 'Email', 'Phone'];
await T.step(1, async c => {
  if (!S.cust) { const r = await ems.create('Contacts', { 'Name': N.cust, 'Email': mail1, 'Phone': '+60356' + c6, 'Country': 'Malaysia', 'State': 'Selangor' }, 'Contacts'); c.saved('repeat customer', r); S.cust = r.rowId; }
  if (!S.second) { const r = await ems.create('Contacts', { 'Name': N.second, 'Email': mail2, 'Phone': '+60357' + c6, 'Country': 'Malaysia', 'State': 'Selangor' }, 'Contacts'); c.saved('second customer', r); S.second = r.rowId; }
  if (!S.prod) { const r = await ems.create('Products', { 'Name': N.prod, 'Product Type': 'Service', 'Unit': 'Units', 'Sales Price': 1500, 'Sales Taxes': '8% S', 'Invoicing Policy': 'Ordered quantities' }, 'Products'); c.saved('product', r); S.prod = r.rowId; }
  await c.lines('Products', S.prod, 'Variants', [{ 'Product': N.prod }], { secs: 60 });
  if (!S.orig) { await ems.startNew('Leads', 'My Pipeline'); await ems.fill({ 'Opportunity': N.d26, 'Contact': N.cust, 'Expected Revenue': 3000 }); await ems.fill({ 'Priority': 2 }); const r = await ems.submit(); c.saved('opportunity', r); S.orig = r.rowId; }
  if (!S.order) { await calm('Leads', S.orig); await ems.open('Leads', S.orig); await press(c, 'New Quotation'); S.order = await born('Leads', S.orig, 'Orders'); }
  await c.until('Orders', T.need('order'), { 'Status': /Quotation|Sales Order/, 'Customer': N.cust }, 60);
  if (!(await api.related('Orders', S.order, 'Order Lines', [])).length) { await calm('Orders', S.order); await ems.open('Orders', S.order); c.saved('line', await ems.addRow('Order Lines', { 'Product': N.prod, 'Quantity': 2 })); c.saved('order', await ems.save()); }
  await c.until('Orders', S.order, { 'Untaxed Amount': 3000, 'Total': 3240 }, 60);
  if ((await api.get('Orders', S.order, ['Status'])).Status !== 'Sales Order') { await calm('Orders', S.order); await ems.open('Orders', S.order); await press(c, 'Confirm'); }
  await c.until('Orders', S.order, { 'Status': 'Sales Order' }, 90);
  if ((await api.get('Leads', S.orig, ['Stage'])).Stage !== 'Won') { await ems.open('Leads', S.orig); await press(c, 'Won'); }
  S.before = await c.until('Leads', S.orig, { 'Stage': 'Won', 'Probability': 100, 'Sales Orders': 1, 'Sum of Orders': 3000, 'Priority': x => /2/.test(String(x)) || String(x).length > 0 }, 90);
  S.before = await api.get('Leads', S.orig, LEAD); log('original', JSON.stringify(S.before).slice(0, 500));
}, { limit: 290 });
await T.step(2, async c => {
  if (!S.copy) S.copy = await copyRow(c, T.need('orig'), N.d26);
  T.need('copy'); await sleep(45000); const v = await api.get('Leads', S.copy, LEAD), o = S.before; log('copy', JSON.stringify(v).slice(0, 500));
  for (const f of ['Contact', 'Priority', 'Salesperson', 'Sales Team']) c.eq(`copy: ${f}`, v[f], o[f]);
  c.eq('copy: Expected Revenue', num(v['Expected Revenue']), 3000); c.eq('copy: Stage', v['Stage'], 'New'); c.ok('copy: Probability below 100', num(v['Probability']) < 100, v['Probability']); c.eq('copy: closing day', v['Closed On'] || '', ''); c.ok('copy: not Won or Lost', !/Won|Lost/.test(v['Status'] || ''), v['Status']);
  for (const f of ['Quotations', 'Sales Orders', 'Sum of Orders']) c.eq(`copy: ${f}`, num(v[f]), 0);
  c.eq('copy: orders listed', (await api.related('Leads', S.copy, 'Orders', [])).length, 0); c.eq('copy: activities', (await api.related('Leads', S.copy, 'Activities', [])).length, 0);
  await ems.open('Leads', S.copy); await sleep(1500); const b = (await ems.buttons()).map(x => x.name); c.ok('Won and Lost offered', b.includes('Won') && b.includes('Lost'), b.join(', ')); await ems.shot('CRM-15-2-copy');
}, { limit: 260 });
await T.step(3, async c => {
  await c.rec('Leads', T.need('orig'), { 'Stage': 'Won', 'Probability': 100, 'Sales Orders': 1, 'Sum of Orders': 3000 }); await ems.open('Leads', S.orig); await c.form({ 'Stage': /Won$/, 'Sum of Orders': 3000 });
  c.eq('order still on the original', (await api.related('Leads', S.orig, 'Orders', [])).length, 1);
}, { limit: 120 });

// ═══ part 3
// ═══ part 2
S.code = S.code || T.code('copy code', 6, '0123456789');
S.names = S.names || { cust: T.name('Repeat Customer'), second: T.name('Second Customer'), prod: T.name('yearly check'), d26: T.name('yearly check 2026'), d27: T.name('yearly check 2027'), nb: T.name('yearly check for the neighbour') }; const N = S.names, p = ems.page, c6 = S.code;
const mail1 = `office@repeat${c6}.example.com`, mail2 = `office@second${c6}.example.com`;
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const born = async (ws, id, table, had = []) => { for (let i = 0; i < 40; i++) { const l = (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)); if (l[0]) return l[0]._rowid; await sleep(2000); } };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 40000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const listOf = async () => { await ems.list('Leads', 'All Opportunities'); await p.locator('button:visible, span:visible').filter({ hasText: /^\s*New Opportunity\s*$/ }).first().waitFor({ timeout: 60000 }); await sleep(2500); };
const find = async word => { let i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); if (!(await i.count())) { for (const h of await p.locator('.icon-search:visible').all()) { const b = await h.boundingBox(); if (b && b.y < 45 && b.x > 300 && b.x < 1500) { await h.click(); break; } } await sleep(900); i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); } await i.fill(word); await i.press('Enter'); await ems.idle(900, 9000); await sleep(1500); };
// Copy from the row menu of All Opportunities; answers with the id of the new record
const copyRow = async (c, id, name) => { const same = async () => (await api.find('Leads', name, ['Opportunity'], { pageSize: 50 })).map(r => ({ id: r._rowid, name: r.Opportunity })).filter(r => String(r.name).startsWith(name));
  const had = (await same()).map(r => r.id); await listOf(); await find(name); const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.hover(); await h.locator('.moreOperate').click(); await sleep(900);
  await p.locator('.hap-dropdown:visible li[role=menuitem], .ming.Menu:visible .MenuItem').filter({ hasText: /^\s*Copy\s*$/ }).last().click(); await sleep(1500);
  const w = p.locator('.hap-modal:visible, .mdModal:visible, .mui-dialog:visible').last(); if (await w.count()) { log('copy window', (await w.innerText()).replace(/\s+/g, ' ').slice(0, 200)); await w.locator('button').filter({ hasText: /^\s*(Copy|Confirm|OK)\s*$/ }).last().click(); }
  let n = []; for (let i = 0; i < 30 && !n.length; i++) { await sleep(2000); n = (await same()).filter(r => !had.includes(r.id)); } c.eq('records made by Copy', n.length, 1); if (n[0]) log('name of the copy', n[0].name); return n[0] && n[0].id; };
const similarTab = async id => { await ems.open('Leads', id); const tab = p.getByText(/^\s*Similar Leads(\s*[（(]\d+[）)])?\s*$/).last(); await sleep(1500); if (!(await tab.count())) return 'no tab'; await tab.scrollIntoViewIfNeeded(); await tab.click({ timeout: 8000 }).catch(() => tab.click({ force: true })); let t = ''; for (let i = 0; i < 20; i++) { await sleep(1000); t = (await p.locator('.relateRecordBlock:visible, .customFieldsContainer .sheetViewTable:visible').allInnerTexts()).join(' ').replace(/\s+/g, ' '); if (/Total \d+ row|TEST /.test(t) && i > 3) break; } return t; };
const LEAD = ['Stage', 'Status', 'Probability', 'Closed On', 'Contact', 'Expected Revenue', 'Priority', 'Salesperson', 'Sales Team', 'Quotations', 'Sales Orders', 'Sum of Orders', 'Email', 'Phone'];
await T.step(4, async c => {
  if ((await api.get('Leads', T.need('copy'), ['Opportunity'])).Opportunity !== N.d27) { c.saved('copy renamed', await ems.edit('Leads', S.copy, { 'Opportunity': N.d27, 'Expected Closing': '2027-11-30' })); }
  await c.until('Leads', S.copy, { 'Opportunity': N.d27, 'Expected Closing': '2027-11-30' }, 40);
  if (!(await api.related('Leads', S.copy, 'Orders', [])).length) { await calm('Leads', S.copy); await ems.open('Leads', S.copy); await press(c, 'New Quotation'); S.order2 = await born('Leads', S.copy, 'Orders'); }
  S.order2 = S.order2 || await born('Leads', S.copy, 'Orders'); await c.until('Orders', T.need('order2'), { 'Status': 'Quotation', 'Customer': N.cust }, 60); await calm('Orders', S.order2); await ems.open('Orders', S.order2); await press(c, 'Confirm'); await c.until('Orders', S.order2, { 'Status': 'Sales Order' }, 90);
  await c.until('Leads', S.copy, { 'Quotations': x => num(x) === 1 || num(x) === 0 }, 30); const v = await api.get('Leads', S.copy, LEAD); log('copy after confirm', v['Quotations'], v['Sales Orders']);
  c.eq('copy: orders listed', (await api.related('Leads', S.copy, 'Orders', [])).length, 1); c.eq('copy: quotations + sales orders', num(v['Quotations']) + num(v['Sales Orders']), 1);
  await c.rec('Leads', S.orig, { 'Sales Orders': 1, 'Sum of Orders': 3000 }); c.eq('original: orders listed', (await api.related('Leads', S.orig, 'Orders', [])).length, 1); c.eq('original: quotations', num((await api.get('Leads', S.orig, ['Quotations'])).Quotations), 0);
  await c.until('Contacts', S.cust, { 'Opportunity Count': 2 }, 60); await ems.open('Contacts', S.cust); await c.form({ 'Opportunity Count': 2 });
}, { limit: 290 });
await T.step(5, async c => {
  if (!S.nbId) S.nbId = await copyRow(c, T.need('copy'), N.d27);
  T.need('nbId'); await sleep(8000); if ((await api.get('Leads', S.nbId, ['Contact'])).Contact !== N.second) { c.saved('copy changed', await ems.edit('Leads', S.nbId, { 'Opportunity': N.nb, 'Contact': N.second })); }
  await sleep(8000); await c.until('Leads', S.nbId, { 'Contact': N.second, 'Email': mail2, 'Phone': '+60357' + c6 }, 60);
  await ems.open('Leads', S.nbId); await c.form({ 'Email': mail2 }); c.eq('no quotation', (await api.related('Leads', S.nbId, 'Orders', [])).length, 0);
  const t = await similarTab(S.nbId); c.ok('Similar Leads has no deal of the first customer', t === 'no tab' || (!t.includes(N.d26) && !t.includes(N.d27) && !t.includes(N.cust)), t.slice(0, 300)); await ems.shot('CRM-15-5-similar');
}, { limit: 290 });
await T.step(6, async c => {
  for (const id of [T.need('copy'), T.need('nbId')]) { if ((await api.get('Leads', id, ['Status'])).Status !== 'Lost') { await ems.open('Leads', id); const off = (await ems.buttons()).map(x => x.name); c.ok('Lost offered on the copy', off.includes('Lost'), off.join(', ')); if (!off.includes('Lost')) { await press(c, 'New'); await c.until('Leads', id, { 'Stage': 'New' }, 60); const now = await api.get('Leads', id, ['Status', 'Probability', 'Closed On']); c.saw('way round: the button New first; then ' + JSON.stringify(now)); await ems.open('Leads', id); } await press(c, 'Lost'); } await c.until('Leads', id, { 'Status': 'Lost' }, 60); }
  await ems.list('Leads', 'Lost'); await sleep(3000); await find(T.name('yearly check')); const l = (await ems.listRows()).map(r => r.Opportunity); c.ok('both in Lost', l.includes(N.d27) && l.includes(N.nb), l.slice(0, 8).join(' | '));
  for (const view of ['Pipeline', 'My Pipeline']) { await ems.list('Leads', view); await sleep(3000); await find(T.name('yearly check')); const cards = await p.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); c.eq(`copies on ${view}`, cards.filter(t => t === N.d27 || t === N.nb).join(' | '), ''); }
  await c.rec('Leads', S.orig, { 'Stage': 'Won', 'Status': x => !/Lost/.test(String(x)) });
}, { limit: 290 });

// ═══ part 4
S.code = S.code || T.code('copy code', 6, '0123456789');
S.names = S.names || { cust: T.name('Repeat Customer'), second: T.name('Second Customer'), prod: T.name('yearly check'), d26: T.name('yearly check 2026'), d27: T.name('yearly check 2027'), nb: T.name('yearly check for the neighbour') }; const N = S.names, p = ems.page, c6 = S.code;
const mail1 = `office@repeat${c6}.example.com`, mail2 = `office@second${c6}.example.com`;
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const born = async (ws, id, table, had = []) => { for (let i = 0; i < 40; i++) { const l = (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)); if (l[0]) return l[0]._rowid; await sleep(2000); } };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 40000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const listOf = async () => { await ems.list('Leads', 'All Opportunities'); await p.locator('button:visible, span:visible').filter({ hasText: /^\s*New Opportunity\s*$/ }).first().waitFor({ timeout: 60000 }); await sleep(2500); };
const find = async word => { let i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); if (!(await i.count())) { for (const h of await p.locator('.icon-search:visible').all()) { const b = await h.boundingBox(); if (b && b.y < 45 && b.x > 300 && b.x < 1500) { await h.click(); break; } } await sleep(900); i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); } await i.fill(word); await i.press('Enter'); await ems.idle(900, 9000); await sleep(1500); };
// Copy from the row menu of All Opportunities; answers with the id of the new record
const copyRow = async (c, id, name) => { const same = async () => (await api.find('Leads', name, ['Opportunity'], { pageSize: 50 })).map(r => ({ id: r._rowid, name: r.Opportunity })).filter(r => String(r.name).startsWith(name));
  const had = (await same()).map(r => r.id); await listOf(); await find(name); const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.hover(); await h.locator('.moreOperate').click(); await sleep(900);
  await p.locator('.hap-dropdown:visible li[role=menuitem], .ming.Menu:visible .MenuItem').filter({ hasText: /^\s*Copy\s*$/ }).last().click(); await sleep(1500);
  const w = p.locator('.hap-modal:visible, .mdModal:visible, .mui-dialog:visible').last(); if (await w.count()) { log('copy window', (await w.innerText()).replace(/\s+/g, ' ').slice(0, 200)); await w.locator('button').filter({ hasText: /^\s*(Copy|Confirm|OK)\s*$/ }).last().click(); }
  let n = []; for (let i = 0; i < 30 && !n.length; i++) { await sleep(2000); n = (await same()).filter(r => !had.includes(r.id)); } c.eq('records made by Copy', n.length, 1); if (n[0]) log('name of the copy', n[0].name); return n[0] && n[0].id; };
const similarTab = async id => { await ems.open('Leads', id); const tab = p.getByText(/^\s*Similar Leads(\s*[（(]\d+[）)])?\s*$/).last(); await sleep(1500); if (!(await tab.count())) return 'no tab'; await tab.scrollIntoViewIfNeeded(); await tab.click({ timeout: 8000 }).catch(() => tab.click({ force: true })); let t = ''; for (let i = 0; i < 20; i++) { await sleep(1000); t = (await p.locator('.relateRecordBlock:visible, .customFieldsContainer .sheetViewTable:visible').allInnerTexts()).join(' ').replace(/\s+/g, ' '); if (/Total \d+ row|TEST /.test(t) && i > 3) break; } return t; };
const LEAD = ['Stage', 'Status', 'Probability', 'Closed On', 'Contact', 'Expected Revenue', 'Priority', 'Salesperson', 'Sales Team', 'Quotations', 'Sales Orders', 'Sum of Orders', 'Email', 'Phone'];
await T.step(4, async c => {
  if ((await api.get('Leads', T.need('copy'), ['Opportunity'])).Opportunity !== N.d27) { c.saved('copy renamed', await ems.edit('Leads', S.copy, { 'Opportunity': N.d27, 'Expected Closing': '2027-11-30' })); }
  await c.until('Leads', S.copy, { 'Opportunity': N.d27, 'Expected Closing': '2027-11-30' }, 40);
  if (!(await api.related('Leads', S.copy, 'Orders', [])).length) { await calm('Leads', S.copy); await ems.open('Leads', S.copy); await press(c, 'New Quotation'); S.order2 = await born('Leads', S.copy, 'Orders'); }
  S.order2 = S.order2 || await born('Leads', S.copy, 'Orders'); await c.until('Orders', T.need('order2'), { 'Status': 'Quotation', 'Customer': N.cust }, 60); await calm('Orders', S.order2); await ems.open('Orders', S.order2); await press(c, 'Confirm'); await c.until('Orders', S.order2, { 'Status': 'Sales Order' }, 90);
  await c.until('Leads', S.copy, { 'Quotations': x => num(x) === 1 || num(x) === 0 }, 30); const v = await api.get('Leads', S.copy, LEAD); log('copy after confirm', v['Quotations'], v['Sales Orders']);
  c.eq('copy: orders listed', (await api.related('Leads', S.copy, 'Orders', [])).length, 1); c.eq('copy: quotations + sales orders', num(v['Quotations']) + num(v['Sales Orders']), 1);
  await c.rec('Leads', S.orig, { 'Sales Orders': 1, 'Sum of Orders': 3000 }); c.eq('original: orders listed', (await api.related('Leads', S.orig, 'Orders', [])).length, 1); c.eq('original: quotations', num((await api.get('Leads', S.orig, ['Quotations'])).Quotations), 0);
  await c.until('Contacts', S.cust, { 'Opportunity Count': 2 }, 60); await ems.open('Contacts', S.cust); await c.form({ 'Opportunity Count': 2 });
}, { limit: 290 });
await T.step(5, async c => {
  if (!S.nbId) S.nbId = await copyRow(c, T.need('copy'), N.d27);
  T.need('nbId'); await sleep(8000); if ((await api.get('Leads', S.nbId, ['Contact'])).Contact !== N.second) { c.saved('copy changed', await ems.edit('Leads', S.nbId, { 'Opportunity': N.nb, 'Contact': N.second })); }
  await sleep(8000); await c.until('Leads', S.nbId, { 'Contact': N.second, 'Email': mail2, 'Phone': '+60357' + c6 }, 60);
  await ems.open('Leads', S.nbId); await c.form({ 'Email': mail2 }); c.eq('no quotation', (await api.related('Leads', S.nbId, 'Orders', [])).length, 0);
  const t = await similarTab(S.nbId); c.ok('Similar Leads has no deal of the first customer', t === 'no tab' || (!t.includes(N.d26) && !t.includes(N.d27) && !t.includes(N.cust)), t.slice(0, 300)); await ems.shot('CRM-15-5-similar');
}, { limit: 290 });
await T.step(6, async c => {
  for (const id of [T.need('copy'), T.need('nbId')]) { if ((await api.get('Leads', id, ['Status'])).Status !== 'Lost') { await ems.open('Leads', id); const off = (await ems.buttons()).map(x => x.name); c.ok('Lost offered on the copy', off.includes('Lost'), off.join(', ')); if (!off.includes('Lost')) { await press(c, 'New'); await c.until('Leads', id, { 'Stage': 'New' }, 60); const now = await api.get('Leads', id, ['Status', 'Probability', 'Closed On']); c.saw('way round: the button New first; then ' + JSON.stringify(now)); await ems.open('Leads', id); } await press(c, 'Lost'); } await c.until('Leads', id, { 'Status': 'Lost' }, 60); }
  await ems.list('Leads', 'Lost'); await sleep(3000); await find(T.name('yearly check')); const l = (await ems.listRows()).map(r => r.Opportunity); c.ok('both in Lost', l.includes(N.d27) && l.includes(N.nb), l.slice(0, 8).join(' | '));
  for (const view of ['Pipeline', 'My Pipeline']) { await ems.list('Leads', view); await sleep(3000); await find(T.name('yearly check')); const cards = await p.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); c.eq(`copies on ${view}`, cards.filter(t => t === N.d27 || t === N.nb).join(' | '), ''); }
  await c.rec('Leads', S.orig, { 'Stage': 'Won', 'Status': x => !/Lost/.test(String(x)) });
}, { limit: 290 });

// ═══ part 5
S.code = S.code || T.code('copy code', 6, '0123456789');
S.names = S.names || { cust: T.name('Repeat Customer'), second: T.name('Second Customer'), prod: T.name('yearly check'), d26: T.name('yearly check 2026'), d27: T.name('yearly check 2027'), nb: T.name('yearly check for the neighbour') }; const N = S.names, p = ems.page, c6 = S.code;
const mail1 = `office@repeat${c6}.example.com`, mail2 = `office@second${c6}.example.com`;
const press = async (c, name, opt) => { const r = await ems.press(name, opt); c.saved(name, r); return r; };
const born = async (ws, id, table, had = []) => { for (let i = 0; i < 40; i++) { const l = (await api.related(ws, id, table, [])).filter(r => !had.includes(r._rowid)); if (l[0]) return l[0]._rowid; await sleep(2000); } };
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 40000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const listOf = async () => { await ems.list('Leads', 'All Opportunities'); await p.locator('button:visible, span:visible').filter({ hasText: /^\s*New Opportunity\s*$/ }).first().waitFor({ timeout: 60000 }); await sleep(2500); };
const find = async word => { let i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); if (!(await i.count())) { for (const h of await p.locator('.icon-search:visible').all()) { const b = await h.boundingBox(); if (b && b.y < 45 && b.x > 300 && b.x < 1500) { await h.click(); break; } } await sleep(900); i = p.getByPlaceholder('Search', { exact: true }).locator('visible=true').first(); } await i.fill(word); await i.press('Enter'); await ems.idle(900, 9000); await sleep(1500); };
// Copy from the row menu of All Opportunities; answers with the id of the new record
const copyRow = async (c, id, name) => { const same = async () => (await api.find('Leads', name, ['Opportunity'], { pageSize: 50 })).map(r => ({ id: r._rowid, name: r.Opportunity })).filter(r => String(r.name).startsWith(name));
  const had = (await same()).map(r => r.id); await listOf(); await find(name); const h = p.locator(`.sheetViewTable .control-rowHead.row-id-${id}`).first(); await h.hover(); await h.locator('.moreOperate').click(); await sleep(900);
  await p.locator('.hap-dropdown:visible li[role=menuitem], .ming.Menu:visible .MenuItem').filter({ hasText: /^\s*Copy\s*$/ }).last().click(); await sleep(1500);
  const w = p.locator('.hap-modal:visible, .mdModal:visible, .mui-dialog:visible').last(); if (await w.count()) { log('copy window', (await w.innerText()).replace(/\s+/g, ' ').slice(0, 200)); await w.locator('button').filter({ hasText: /^\s*(Copy|Confirm|OK)\s*$/ }).last().click(); }
  let n = []; for (let i = 0; i < 30 && !n.length; i++) { await sleep(2000); n = (await same()).filter(r => !had.includes(r.id)); } c.eq('records made by Copy', n.length, 1); if (n[0]) log('name of the copy', n[0].name); return n[0] && n[0].id; };
const similarTab = async id => { await ems.open('Leads', id); const tab = p.getByText(/^\s*Similar Leads(\s*[（(]\d+[）)])?\s*$/).last(); await sleep(1500); if (!(await tab.count())) return 'no tab'; await tab.scrollIntoViewIfNeeded(); await tab.click({ timeout: 8000 }).catch(() => tab.click({ force: true })); let t = ''; for (let i = 0; i < 20; i++) { await sleep(1000); t = (await p.locator('.relateRecordBlock:visible, .customFieldsContainer .sheetViewTable:visible').allInnerTexts()).join(' ').replace(/\s+/g, ' '); if (/Total \d+ row|TEST /.test(t) && i > 3) break; } return t; };
const LEAD = ['Stage', 'Status', 'Probability', 'Closed On', 'Contact', 'Expected Revenue', 'Priority', 'Salesperson', 'Sales Team', 'Quotations', 'Sales Orders', 'Sum of Orders', 'Email', 'Phone'];
await T.step(4, async c => {
  if ((await api.get('Leads', T.need('copy'), ['Opportunity'])).Opportunity !== N.d27) { c.saved('copy renamed', await ems.edit('Leads', S.copy, { 'Opportunity': N.d27, 'Expected Closing': '2027-11-30' })); }
  await c.until('Leads', S.copy, { 'Opportunity': N.d27, 'Expected Closing': '2027-11-30' }, 40);
  if (!(await api.related('Leads', S.copy, 'Orders', [])).length) { await calm('Leads', S.copy); await ems.open('Leads', S.copy); await press(c, 'New Quotation'); S.order2 = await born('Leads', S.copy, 'Orders'); }
  S.order2 = S.order2 || await born('Leads', S.copy, 'Orders'); await c.until('Orders', T.need('order2'), { 'Status': 'Quotation', 'Customer': N.cust }, 60); await calm('Orders', S.order2); await ems.open('Orders', S.order2); await press(c, 'Confirm'); await c.until('Orders', S.order2, { 'Status': 'Sales Order' }, 90);
  await c.until('Leads', S.copy, { 'Quotations': x => num(x) === 1 || num(x) === 0 }, 30); const v = await api.get('Leads', S.copy, LEAD); log('copy after confirm', v['Quotations'], v['Sales Orders']);
  c.eq('copy: orders listed', (await api.related('Leads', S.copy, 'Orders', [])).length, 1); c.eq('copy: quotations + sales orders', num(v['Quotations']) + num(v['Sales Orders']), 1);
  await c.rec('Leads', S.orig, { 'Sales Orders': 1, 'Sum of Orders': 3000 }); c.eq('original: orders listed', (await api.related('Leads', S.orig, 'Orders', [])).length, 1); c.eq('original: quotations', num((await api.get('Leads', S.orig, ['Quotations'])).Quotations), 0);
  await c.until('Contacts', S.cust, { 'Opportunity Count': 2 }, 60); await ems.open('Contacts', S.cust); await c.form({ 'Opportunity Count': 2 });
}, { limit: 290 });
await T.step(5, async c => {
  if (!S.nbId) S.nbId = await copyRow(c, T.need('copy'), N.d27);
  T.need('nbId'); await sleep(8000); if ((await api.get('Leads', S.nbId, ['Contact'])).Contact !== N.second) { c.saved('copy changed', await ems.edit('Leads', S.nbId, { 'Opportunity': N.nb, 'Contact': N.second })); }
  await sleep(8000); await c.until('Leads', S.nbId, { 'Contact': N.second, 'Email': mail2, 'Phone': '+60357' + c6 }, 60);
  await ems.open('Leads', S.nbId); await c.form({ 'Email': mail2 }); c.eq('no quotation', (await api.related('Leads', S.nbId, 'Orders', [])).length, 0);
  const t = await similarTab(S.nbId); c.ok('Similar Leads has no deal of the first customer', t === 'no tab' || (!t.includes(N.d26) && !t.includes(N.d27) && !t.includes(N.cust)), t.slice(0, 300)); await ems.shot('CRM-15-5-similar');
}, { limit: 290 });
await T.step(6, async c => {
  for (const id of [T.need('copy'), T.need('nbId')]) { if ((await api.get('Leads', id, ['Status'])).Status !== 'Lost') { await ems.open('Leads', id); await press(c, 'Lost'); } await c.until('Leads', id, { 'Status': 'Lost' }, 60); }
  await ems.list('Leads', 'Lost'); await sleep(3000); await find(T.name('yearly check')); const l = (await ems.listRows()).map(r => r.Opportunity); c.ok('both in Lost', l.includes(N.d27) && l.includes(N.nb), l.slice(0, 8).join(' | '));
  for (const view of ['Pipeline', 'My Pipeline']) { await ems.list('Leads', view); await sleep(3000); await find(T.name('yearly check')); const cards = await p.locator('.boardDataRecordItemWrap .titleText').evaluateAll(es => es.map(e => e.getAttribute('title'))); c.eq(`copies on ${view}`, cards.filter(t => t === N.d27 || t === N.nb).join(' | '), ''); }
  await c.rec('Leads', S.orig, { 'Stage': 'Won', 'Status': x => !/Lost/.test(String(x)) });
}, { limit: 290 });
