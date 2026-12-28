// ═══ part 1
S.names = S.names || {tpl: T.name('Office starter'), room: T.name('Meeting room')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0);
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal', "Customer's Copy", 'Optional Line'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r['Display Type'], r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const printText = async id => { const p = await printed('Quotation'); return p; };
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(4000); await n.screenshot({path: `${ems.dir}/${T.id}-print.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await (await w).saveAs(f);
    return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
await T.step(1, async c => {
  if (!S.tpl) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Create': 'Create Template'}); await ems.idle(500, 4000);
    c.ok('no Customer field', !(await ems.visible('Customer')), 'Customer shown');
    await ems.fill({'Quotation Duration': 10, 'Terms and conditions': 'Balance on delivery'});
    for (const l of [{'Display Type': 'Section', 'Description': 'Furniture'}, {'Product': N.desk, 'Quantity': 1}, {'Product': N.chair, 'Quantity': 2}, {'Display Type': 'Section', 'Description': 'Services', "Customer's Copy": 'Hide Prices'}, {'Product': N.assembly, 'Quantity': 1}, {'Display Type': 'Note', 'Description': 'Delivery within two weeks'}]) await ems.addRow('Order Lines', l);
    const no = await ems.submit(); c.refused('no template name', no, /Template Name|fill in|required/i);
    await ems.fill({'Template Name': P.tpl}); const r = await ems.submit(); c.saved('template', r); S.tpl = r.rowId; }
  await c.rec('Orders', T.need('tpl'), {'Template Name': P.tpl, 'Customer': ''}); await calm('Orders', S.tpl); const l = await lines(S.tpl); c.eq('lines', l.length, 6); c.saw(brief(l));
}, {limit: 240});
await T.step(2, async c => {
  const number = (await api.get('Orders', T.need('tpl'), ['Number'])).Number; c.saw('template number ' + number);
  const has = async view => { await ems.list('Orders', view); const r = await ems.listRows(number || P.tpl); return (Array.isArray(r) ? r : []).filter(x => JSON.stringify(x).includes(number)).length; };
  c.eq('in Templates', await has('Templates'), 1); c.eq('not in Quotations & Orders', await has('Quotations & Orders'), 0);
  await ems.open('Orders', S.tpl, 'Templates'); await sleep(2000); const b = await names(); c.ok('no order buttons on a template', !b.some(x => ['Confirm', 'Send', 'Cancel', 'Create Invoice'].includes(x)), b.join(', '));
}, {limit: 200});

// ═══ part 2
S.names = S.names || {tpl: T.name('Office starter'), room: T.name('Meeting room')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0);
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal', "Customer's Copy", 'Optional Line'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r['Display Type'], r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const printText = async id => { const p = await printed('Quotation'); return p; };
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(4000); await n.screenshot({path: `${ems.dir}/${T.id}-print.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await (await w).saveAs(f);
    return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
await T.step(3, async c => {
  if (!S.order) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Create from Template': 'on'}); await ems.idle(500, 3000); await ems.fill({'Quotation Template': P.tpl}); await ems.idle(1500, 8000); await sleep(2500);
    let rows = []; for (let i = 0; i < 15 && rows.length < 6; i++) { rows = await ems.rows('Order Lines'); await sleep(700); } c.eq('lines filled in', rows.length, 6);
    c.eq('terms', String(await ems.value('Terms and conditions')), /Balance on delivery/); c.eq('expiration', await ems.value('Expiration'), T.day(10));
    await ems.fill({'Customer': D.names?.dealer || N.dealer, 'Customer Reference': T.name('starter')}); await sleep(2000); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
}, {limit: 240});
await T.step(4, async c => {
  await totals(c, T.need('order'), 758, 74.2, 832.2); await calm('Orders', S.order); await totals(c, S.order, 758, 74.2, 832.2); const l = await lines(S.order); c.saw(brief(l)); c.eq('lines', l.length, 6);
  const p = n => l.find(r => r.Product === n) || {}; c.eq('desk price', p(N.desk)['Unit Price'], 450); c.eq('chair price', p(N.chair)['Unit Price'], 120); c.eq('chair discount', p(N.chair).Discount, 5); c.eq('chairs', p(N.chair).Subtotal, 228); c.eq('assembly', p(N.assembly)['Unit Price'], 80);
  c.eq('Services copy', (l.find(r => r.Description === 'Services') || {})["Customer's Copy"], 'Hide Prices');
}, {limit: 240});
await T.step(5, async c => {
  await ems.open('Orders', T.need('order')); const p = await printed('Quotation'); const at = w => p.indexOf(w), seq = ['Furniture', N.desk, N.chair, 'Services', N.assembly, 'Delivery within two weeks'].map(at);
  c.ok('order of the lines', seq.every((x, i) => x >= 0 && (!i || x > seq[i - 1])), JSON.stringify(seq)); const seg = p.slice(at(N.assembly), at('Delivery within two weeks')); c.ok('assembly without price or amount', !/80\.00/.test(seg), seg.slice(0, 160)); c.has('total', p, '832.20'); c.saw('print: ' + p.slice(at('Furniture'), at('Furniture') + 420));
}, {limit: 220});
await T.step(6, async c => {
  const set = async v => { await ems.open('Orders', S.order); const n = await rowAt(r => r.Description === 'Furniture'); c.saved('copy ' + v, await ems.editRow('Order Lines', n, {"Customer's Copy": v})); c.saved('save ' + v, await ems.save()); await calm('Orders', S.order); };
  T.need('order'); await set('Hide Composition'); await ems.open('Orders', S.order); const p = await printed('Quotation'); const a = p.indexOf('Furniture'), seg = p.slice(a, p.indexOf('Services'));
  c.ok('one line 678.00', /678\.00/.test(seg), seg.slice(0, 200)); c.ok('desk and chairs not listed', !p.includes(N.desk) && !p.includes(N.chair), seg.slice(0, 200)); c.has('total', p, '832.20');
  await set('Show Everything'); await totals(c, S.order, 758, 74.2, 832.2);
}, {limit: 240});

// ═══ part 3
S.names = S.names || {tpl: T.name('Office starter'), room: T.name('Meeting room')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0);
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal', "Customer's Copy", 'Optional Line'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r['Display Type'], r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const printText = async id => { const p = await printed('Quotation'); return p; };
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(4000); await n.screenshot({path: `${ems.dir}/${T.id}-print.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await (await w).saveAs(f);
    return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
const chairQty = async () => { const l = await lines(S.order); return l.filter(r => r.Product === N.chair).map(r => num(r.Quantity)).join(' '); };
const sectionSet = async (c, v) => { await calm('Orders', S.order); await ems.open('Orders', S.order); const n = await rowAt(r => r.Description === 'Extras'); c.saved('optional ' + v, await ems.editRow('Order Lines', n, {'Optional Line': v})); c.saved('save', await ems.save()); };
const check = async (c, total, q) => { await c.until('Orders', S.order, {'Total': total}, 90); await calm('Orders', S.order); await c.rec('Orders', S.order, {'Total': total}); c.eq('chair quantities ' + total, await chairQty(), q); };
await T.step(7, async c => {
  T.need('order'); if ((await lines(S.order)).length < 8) { await ems.open('Orders', S.order); await ems.addRow('Order Lines', {'Display Type': 'Section', 'Description': 'Extras'}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 1}); c.saved('save', await ems.save()); }
  await check(c, 957.6, '2 1'); c.saw(brief(await lines(S.order))); await sectionSet(c, 'on'); await check(c, 832.2, '2 0');
}, {limit: 300});
await T.step(8, async c => {
  await sectionSet(c, 'off'); await check(c, 957.6, '2 1'); await sectionSet(c, 'on'); await check(c, 832.2, '2 0');
  await ems.open('Orders', S.order); const n = await rowAt(r => r.Product === N.chair && num(r.Quantity) === 0); c.saved('take the extra', await ems.editRow('Order Lines', n, {'Quantity': 1})); c.saved('save', await ems.save()); await sleep(8000); await check(c, 957.6, '2 1');
}, {limit: 300});
await T.step(9, async c => {
  await calm('Orders', T.need('order')); if ((await api.get('Orders', S.order, ['Status'])).Status !== 'Sales Order') { await ems.open('Orders', S.order); c.saved('Confirm', await ems.press('Confirm')); }
  await c.until('Orders', S.order, {'Status': 'Sales Order'}, 90); S.delivery = S.delivery || await born(S.order, 'Deliveries'); await c.until('Transfers', T.need('delivery'), {'Status': /Ready|Waiting/}, 90);
  const ops = await api.related('Transfers', S.delivery, 'Operations', ['Product', 'Demand']), sum = n => ops.filter(o => o.Product === n).reduce((a, o) => a + num(o.Demand), 0); c.eq('desk to deliver', sum(N.desk), 1); c.eq('chairs to deliver', sum(N.chair), 3); c.ok('nothing else', ops.every(o => [N.desk, N.chair].includes(o.Product)), ops.map(o => o.Product).join(' | '));
  if (!S.invoice) { await calm('Orders', S.order); await ems.open('Orders', S.order); c.saved('Create Invoice', await ems.press('Create Invoice', {fill: {'One Invoice For': 'Each order'}})); S.invoice = await born(S.order, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Status': 'Draft', 'Untaxed Amount': 530, 'Tax': 51.4, 'Total': 581.4}, 90); await calm('Invoices', S.invoice);
  const il = (await api.related('Invoices', S.invoice, 'Lines', ['Sequence', 'Display Type', 'Product', 'Label', 'Quantity'])).sort((a, b) => num(a.Sequence) - num(b.Sequence)), got = il.map(r => String(r.Product || r.Label).replace('TEST 26DEC SALES ', '')).join(' / '); c.eq('invoice lines', got, /^Furniture \/ .*oak desk.* \/ Services \/ .*assembly.* \/ Delivery within two weeks$/);
  c.eq('terms on the invoice', JSON.stringify(await api.get('Invoices', S.invoice, ['Terms and Conditions'])), /Balance on delivery/);
}, {limit: 300});

// ═══ part 4
S.names = S.names || {tpl: T.name('Office starter'), room: T.name('Meeting room')}; const P = S.names, B = T.from('E2E-SALES-01'), N = B.names, D = T.from('E2E-SALES-05'), num = x => Number(String(x || 0).replace(/[^\d.-]/g, '')), today = T.day(0);
const names = async () => (await ems.buttons()).filter(b => b.enabled).map(b => b.name);
const calm = async (ws, id) => { let last = '', since = Date.now(); for (const t0 = Date.now(); Date.now() - t0 < 60000; await sleep(1500)) { const u = (await api.get(ws, id, ['Last Modified Time']))['Last Modified Time']; if (u !== last) { last = u; since = Date.now(); } else if (Date.now() - since >= 6000) return; } };
const born = async (id, table, had = []) => { for (let i = 0; i < 60; i++) { const r = (await api.related('Orders', id, table, [])).filter(x => !had.includes(x._rowid)); if (r.length) return r[0]._rowid; await sleep(1500); } };
const lines = async id => (await api.related('Orders', id, 'Order Lines', ['Sequence', 'Display Type', 'Product', 'Description', 'Quantity', 'Unit Price', 'Discount', 'Subtotal', "Customer's Copy", 'Optional Line'])).sort((a, b) => num(a.Sequence) - num(b.Sequence));
const brief = l => l.map(r => [r['Display Type'], r.Product || r.Description, r.Quantity, r['Unit Price'], r.Discount, r.Subtotal].map(x => String(x ?? '').replace('TEST 26DEC SALES ', '')).join(',')).join(' ; ');
const rowAt = async (pred) => { for (let i = 0; i < 25; i++) { const n = (await ems.rows('Order Lines')).findIndex(pred) + 1; if (n) return n; await sleep(700); } return 0; };
const totals = (c, id, u, t, g) => c.until('Orders', id, {'Untaxed Amount': u, 'Tax': t, 'Total': g}, 90);
const printText = async id => { const p = await printed('Quotation'); return p; };
const printed = async label => {
  await ems.page.locator('.recordHeader .icon-print, .recordHeader [class*=print]').first().click(); await sleep(900); const tab = ems.page.context().waitForEvent('page', {timeout: 20000});
  await ems.page.locator('.hap-dropdown:visible li, .ming.Menu:visible .MenuItem').filter({hasText: new RegExp('^\\s*' + label + '\\s*$')}).first().click(); const n = await tab;
  try { await n.waitForLoadState('domcontentloaded'); const b = n.locator('.icon-download, .icon-file_download, [class*=download]').first(); await b.waitFor({timeout: 45000}); await sleep(4000); await n.screenshot({path: `${ems.dir}/${T.id}-print.jpg`, type: 'jpeg', quality: 60}).catch(() => {}); const w = n.waitForEvent('download', {timeout: 45000}); await b.click(); const f = `${ems.dir}/${T.id}-${label.replace(/\W+/g, '-')}.docx`; await (await w).saveAs(f);
    return process.getBuiltinModule('child_process').execFileSync('unzip', ['-p', f, 'word/document.xml'], {maxBuffer: 2e7}).toString().replace(/<\/w:p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); } finally { await n.close().catch(() => {}); } };
const fromTpl = async (c, tpl, ref, then) => { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Create from Template': 'on'}); await ems.idle(500, 3000); await ems.fill({'Quotation Template': tpl}); await ems.idle(1500, 8000); await sleep(3000); if (then) { await ems.fill({'Quotation Template': then}); await ems.idle(1500, 8000); await sleep(4000); } await ems.fill({'Customer': N.dealer, 'Customer Reference': T.name(ref)}); await sleep(2000); const r = await ems.submit(); c.saved(ref, r); return r.rowId; };
await T.step(10, async c => {
  if (!S.second) { await ems.open('Orders', T.need('tpl'), 'Templates'); const n = await rowAt(r => r.Product === N.desk); c.saved('template line', await ems.editRow('Order Lines', n, {'Quantity': 2})); c.saved('save', await ems.save()); await calm('Orders', S.tpl); S.second = await fromTpl(c, P.tpl, 'starter two'); }
  await totals(c, T.need('second'), 1208, 119.2, 1327.2); await calm('Orders', S.second); await totals(c, S.second, 1208, 119.2, 1327.2); c.saw(brief(await lines(S.second)));
  c.eq('the confirmed order keeps one desk', (await lines(T.need('order'))).find(r => r.Product === N.desk).Quantity, 1);
}, {limit: 300});
await T.step(11, async c => {
  if (!S.roomTpl) { await ems.startNew('Orders', 'Quotations & Orders'); await ems.fill({'Create': 'Create Template'}); await ems.idle(500, 4000); await ems.fill({'Template Name': P.room, 'Quotation Duration': 10}); await ems.addRow('Order Lines', {'Product': N.desk, 'Quantity': 1}); await ems.addRow('Order Lines', {'Product': N.chair, 'Quantity': 6}); const r = await ems.submit(); c.saved('second template', r); S.roomTpl = r.rowId; await calm('Orders', S.roomTpl); }
  if (!S.third) S.third = await fromTpl(c, P.tpl, 'room', P.room);
  await calm('Orders', S.third); const l = await lines(S.third); c.saw(brief(l)); c.eq('only the lines of Meeting room', l.length, 2); await totals(c, S.third, 1134, 113.4, 1247.4);
}, {limit: 300});
await T.step(12, async c => {
  const o = await api.get('Orders', T.need('order'), ['Number']);
  if (!S.again) { const had = (await api.find('Orders', '', ['Number'], {where: {'Customer': (await T.from('E2E-SALES-01')).dealer}, pageSize: 100})).map(r => r._rowid);
    await ems.list('Orders', 'Quotations & Orders'); await ems.listRows(o.Number); const cell = ems.page.getByText(o.Number, {exact: true}).last(); const b = await cell.boundingBox(); await ems.page.mouse.move(b.x + 10, b.y + b.height / 2); await sleep(400); await ems.page.mouse.click(b.x - 72, b.y + b.height / 2); await sleep(1200);
    const item = ems.page.locator('li:visible, .MenuItem:visible, [role=menuitem]:visible').filter({hasText: /^\s*Recreate\s*$/}).first(); if (!(await item.count())) { await ems.shot('rowmenu'); c.ok('Recreate in the menu of the row', false, (await ems.page.locator('li:visible, .MenuItem:visible').allInnerTexts()).join(', ').slice(0, 200)); return; }
    await item.click(); await ems.idle(1500, 8000); await sleep(3000); const r = await ems.submit(); c.saved('recreated', r); S.again = r.rowId; if (!S.again) { await sleep(4000); S.again = (await api.find('Orders', '', ['Number'], {where: {'Customer': B.dealer}, pageSize: 100})).map(r => r._rowid).find(x => !had.includes(x)); } }
  await sleep(30000); await calm('Orders', T.need('again')); const g = await api.get('Orders', S.again, ['Number', 'Status', 'Quotation/Order Date', 'Expiration', 'Customer Reference', 'Total', 'Invoice Status']); c.saw(JSON.stringify(g));
  c.eq('status', g.Status, 'Quotation'); c.ok('new number', g.Number && g.Number !== o.Number, g.Number); c.eq('order date today', String(g['Quotation/Order Date']).slice(0, 10), today); c.ok('new expiration', String(g.Expiration).slice(0, 10) > today, g.Expiration); c.eq('reference empty', g['Customer Reference'] || '', '');
  c.eq('total', g.Total, 957.6); const l = await lines(S.again); c.saw(brief(l)); const q = n => l.filter(r => r.Product === n).map(r => num(r.Quantity)).join(' '); c.eq('desk', q(N.desk), '1'); c.eq('chairs', q(N.chair), '2 1'); c.eq('assembly', q(N.assembly), '1');
  c.eq('no delivery', (await api.related('Orders', S.again, 'Deliveries', [])).length, 0); c.eq('no invoice', (await api.related('Orders', S.again, 'Invoices', [])).length, 0);
}, {limit: 300});
