// ═══ part 1
try {      // whatever happens, the browser is English again afterwards (the Chinese pack is only laid over this page)
const Z = process.mainModule.require(path.join(L.ROOT,'tmp/extrae/zh.js'))(ems, L); await ems.list('Orders','Quotations & Orders'); await Z.on();
S.names = S.names || {lead: T.name('中文线索'), lamp: T.name('中文台灯'), buyer: T.name('中文客户')}; const N = S.names;
await T.step(1, async c => {
  await ems.list('Orders','Quotations & Orders'); const m = (await ems.page.locator('body').innerText()).replace(/\s+/g,' ');
  for (const w of ['线索','订单','发票','调拨','费用','休假']) c.ok('menu has ' + w, m.includes(w));
  log('menu english', (await Z.scan('menu and order list')).slice(0,60));
  const two = await ems.twin(); try { await two.list('Orders','Quotations & Orders'); const e = (await two.page.locator('body').innerText()).replace(/\s+/g,' '); c.ok('second window English', /Orders/.test(e) && /Leads/.test(e) && !/调拨/.test(e), e.slice(0,120)); } finally { await two.page.close(); }
});
await T.step(2, async c => {
  if (!S.lead) { await ems.startNew('Leads','My Pipeline'); log('new lead english', await Z.scan('Leads new form')); await ems.fill({'Opportunity': N.lead, 'Expected Revenue': 1000, 'Expected Closing': T.day(10)}); c.eq('date on the form', await ems.value('Expected Closing'), /^\d\d\/\d\d\/\d{4}$/); const r = await ems.submit(); c.saved('lead', r); S.lead = r.rowId; }
  await c.rec('Leads', S.lead, {'Opportunity': N.lead, 'Expected Revenue': 1000});
  await ems.open('Leads', S.lead); log('lead record english', await Z.scan('Leads record'));
  const p = await ems.press(Z.btn('Leads','Schedule Activity'), {confirm:false}); log('window', p.window); log(await Z.scan('Schedule Activity window')); await ems.shot('zh-activity');
  const got = f => ems.value(f, {ws:'Activities'}).catch(() => ''); for (const t0 = Date.now(); Date.now() - t0 < 25000 && !((await got('Summary')) && (await got('Due Date'))); await sleep(700)); await ems.idle(800, 8000);      // the window fills Summary and Due Date by itself a moment after it is drawn
  await ems.fill({'Summary': T.name('电话')}, {ws:'Activities'}); c.eq('summary typed', await got('Summary'), T.name('电话'));
  const r = await ems.submit(); log('after activity', JSON.stringify({ok:r.ok, errors:r.errors, m:r.messages})); c.saved('activity', r);
  await c.lines('Leads', S.lead, 'Activities', [{'Summary': T.name('电话')}], {secs: 60});
}, {limit: 240});
await T.step(3, async c => {
  if (!S.lamp) { await ems.startNew('Products','Products'); await ems.fill({'Name': N.lamp, 'Sales Price': 100, 'Sales Taxes': '10% G'}); await ems.tab('库存'); await ems.fill({'Track Inventory':'off'}); await ems.tab('基本信息').catch(()=>{}); await ems.fill({'Invoicing Policy': '订购数量'}); const prod = await ems.submit(); c.saved('lamp', prod); S.lamp = prod.rowId; }
  await c.lines('Products', S.lamp, 'Variants', [{'Product': N.lamp}], {secs:60});
  if (!S.buyer) { const r = await ems.create('Contacts', {'Name': N.buyer, 'Country': 'Malaysia'}, 'Contacts'); c.saved('buyer', r); S.buyer = r.rowId; }
  if (!S.order) { await ems.startNew('Orders','Quotations & Orders'); await ems.fill({'Customer': N.buyer}); await ems.addRow('Order Lines', {'Product': N.lamp, 'Quantity': 2}); log('order form english', await Z.scan('Orders new form'));
    const form = (await (await ems.scope()).innerText()).replace(/\s+/g,' '); for (const w of ['客户','订单行']) c.ok('label ' + w, form.includes(w), form.slice(0,200)); await ems.openRow('Order Lines', 1); const ln = (await (await ems.scope()).innerText()).replace(/\s+/g,' '); c.ok('label 单价', ln.includes('单价'), ln.slice(0,300)); log('line window english', await Z.scan('Order line window')); await ems.closeRow(); const r = await ems.submit(); c.saved('quotation', r); S.order = r.rowId; }
  if ((await api.get('Orders', S.order, ['Status'])).Status === 'Quotation') {
    await c.until('Orders', S.order, {'Total': 220, 'Status':'Quotation'}, 60); await ems.open('Orders', S.order); let q = await (await ems.scope()).innerText(); c.ok('status 报价单', q.includes('报价单')); log('order record english', await Z.scan('Orders record'));
    const p = await ems.press(Z.btn('Orders','Confirm')); c.ok('confirm', p.ok, p.errors); log('confirm window', p.window||'(none)'); }
  await c.until('Orders', S.order, {'Status':'Sales Order', 'Total':220}, 90); await ems.open('Orders', S.order); const t = await ems.page.locator('.recordInfoCon').first().innerText(); c.ok('status 销售订单', t.includes('销售订单')); log('order confirmed english', await Z.scan('Orders confirmed'));
}, {limit:240});
} finally { await ems.newPage(); ems.hops = 0; }

// ═══ part 2
try {      // whatever happens, the browser is English again afterwards (the Chinese pack is only laid over this page)
const Z = process.mainModule.require(path.join(L.ROOT,'tmp/extrae/zh.js'))(ems, L); await ems.list('Orders','Quotations & Orders'); await Z.on();
const D = JSON.parse(process.getBuiltinModule('fs').readFileSync('/home/user/odoo/nocoly/build/applang_zh_hans.json')).strings;
S.names = {...S.names, worker: T.name('中文员工'), taxi: T.name('中文打车')}; const N = S.names;
const born = async (ws, id, table) => { for (let i=0;i<60;i++){ const r = await api.related(ws,id,table,[]).catch(()=>[]); if (r.length) return r[0]._rowid; await sleep(2000);} };
const win = async () => (await (await ems.scope()).innerText()).replace(/\s+/g,' ').slice(0,300);
await T.step(4, async c => {
  S.delivery = S.delivery || await born('Orders', T.need('order'), 'Deliveries'); await c.until('Transfers', T.need('delivery'), {'Status':'Ready'}, 90);
  await ems.open('Transfers', S.delivery); log('delivery english', await Z.scan('Delivery record'));
  const p = await ems.press(Z.btn('Transfers','Validate')); log('validate window', p.window || '(no question)'); c.ok('validated', p.ok, p.errors); await c.until('Transfers', S.delivery, {'Status':'Done'}, 90);
  await ems.reload(); log('delivery done english', await Z.scan('Delivery done'));
}, {limit:240});
await T.step(5, async c => {
  if (!S.invoice) { await ems.open('Orders', S.order); const p = await ems.press(Z.btn('Orders','Create Invoice'), {fill:{'One Invoice For': '每张订单'}}); c.ok('create invoice', p.ok, p.errors); log('invoice window', p.window); log(await Z.scan('Create Invoice window')); S.invoice = await born('Orders', S.order, 'Invoices'); }
  await c.until('Invoices', T.need('invoice'), {'Total':220}, 90); await ems.open('Invoices', S.invoice); log('invoice english', await Z.scan('Invoice record'));
  if ((await api.get('Invoices', S.invoice, ['Status'])).Status === 'Draft') { const p = await ems.press(Z.btn('Invoices','Confirm')); log('confirm question', p.window||''); c.ok('confirm', p.ok, p.errors); }
  await c.until('Invoices', S.invoice, {'Status':'Posted', 'Untaxed Amount':200, 'Tax':20, 'Total':220, 'Payment Status':'Not Paid'}, 90);
  await ems.open('Invoices', S.invoice); let t = await ems.page.locator('.recordInfoCon').first().innerText(); c.ok('已过账 and 未付款', t.includes('已过账') && t.includes('未付款'));
  await ems.press(Z.btn('Invoices','Pay'), {confirm:false}); log('pay window english', await Z.scan('Pay window')); for (const t0 = Date.now(); Date.now() - t0 < 30000 && !/[1-9]/.test(String(await ems.value('Payment Amount').catch(() => ''))); await sleep(700)); c.eq('amount proposed', await ems.value('Payment Amount'), 220); log(await win()); const r = await ems.submit(); c.saved('paid window', r);
  await c.until('Invoices', S.invoice, {'Payment Status':'Paid', 'Amount Due':0}, 120); await ems.reload(); t = await ems.page.locator('.recordInfoCon').first().innerText(); c.ok('已付款', t.includes('已付款')); log('paid english', await Z.scan('Invoice paid'));
}, {limit:240});
await T.step(6, async c => {
  if (!S.worker) { await ems.startNew('Employees','Employees'); await ems.fill({'Employee Name': N.worker, 'Expense Approver':'Boon Hong Chai (Travis)'}); log('employee english', await Z.scan('Employee new form')); const r = await ems.submit(); c.saved('employee', r); S.worker = r.rowId; }
  if (!S.taxi) { await ems.startNew('Products','Expense Categories'); await ems.fill({'Name': N.taxi, 'Product Type': D['Service'], 'Expenses':'on'}); await ems.tab('会计'); await ems.fill({'Expense Account':'660600'}); log('category english', await Z.scan('Expense category new form')); const r = await ems.submit(); c.saved('category', r); S.taxi = r.rowId; await sleep(15000); }
  if (!S.exp) { await ems.startNew('Expenses','All'); await ems.fill({'Description': T.name('打车费'), 'Category': N.taxi, 'Employee': N.worker, 'Quantity':1, 'Unit Price':50}); log('expense english', await Z.scan('Expense new form')); const r = await ems.submit(); c.saved('expense', r); S.exp = r.rowId; }
  await c.until('Expenses', S.exp, {'Total':50}, 60);
  if ((await api.get('Expenses', S.exp, ['Status'])).Status === 'Draft') { await ems.open('Expenses', S.exp); const p = await ems.press(Z.btn('Expenses','Submit')); log('submit question', p.window||''); c.ok('submit', p.ok, p.errors); }
  await c.until('Expenses', S.exp, {'Status':'Submitted'}, 90); await sleep(7000);
  await ems.open('Expenses', S.exp, 'To Approve'); log('expense record english', await Z.scan('Expense record')); const p = await ems.press(Z.btn('Expenses','Approve')); log('approve question', p.window||''); c.ok('approve', p.ok, p.errors);
  await c.until('Expenses', S.exp, {'Status':'Approved'}, 90); await ems.reload(); const t = await ems.page.locator('.recordInfoCon').first().innerText(); c.ok('已批准', t.includes('已批准'), t.slice(0,200));
}, {limit:240});
} finally { await ems.newPage(); ems.hops = 0; }

// ═══ part 3
try {      // whatever happens, the browser is English again afterwards (the Chinese pack is only laid over this page)
const Z = process.mainModule.require(path.join(L.ROOT,'tmp/extrae/zh.js'))(ems, L); await ems.list('Orders','Quotations & Orders'); await Z.on();
S.names = {...S.names, terms: T.name('中文条款'), chair: T.name('中文椅子')}; const N = S.names;
const text = async () => (await (await ems.scope()).innerText()).replace(/\s+/g,' ');
await T.step(7, async c => {
  await ems.startNew('Payment Terms','Payment Terms'); await ems.fill({'Payment Terms': N.terms, 'Early Discount':'on'}); await ems.fill({'Discount %': 0, 'Discount Days': 10}); log('terms form english', await Z.scan('Payment Terms new form'));
  let r = await ems.submit(); const said = JSON.stringify([r.errors, r.messages]); c.ok('0 % refused in Chinese', !r.rowId && said.includes('提前付款折扣必须大于零'), said); log('terms refusal english', await Z.scan('Payment Terms refusal')); await ems.cancelNew();
  if (!S.chair) { const p = await ems.create('Products', {'Name': N.chair}, 'Products'); c.saved('product', p); S.chair = p.rowId; } await c.lines('Products', S.chair, 'Variants', [{'Product': N.chair}], {secs:60});
  await ems.startNew('Reordering Rules','Reordering Rules'); await ems.fill({'Product': N.chair, 'Warehouse':'Shah Alam', 'Location':'WH/Stock', 'Min':5, 'Max':2}); log('rule form english', await Z.scan('Reordering rule new form'));
  r = await ems.submit(); const s2 = JSON.stringify([r.errors, r.messages]); c.ok('Min above Max refused in Chinese', !r.rowId && s2.includes('必须小于或等于'), s2); if (r.rowId) S.rule = r.rowId; log('rule refusal english', await Z.scan('Reordering rule refusal')); await ems.cancelNew();
}, {limit:240});
await T.step(8, async c => {
  await ems.list('Leads','My Pipeline'); const items = await ems.page.evaluate(() => Object.entries(window).filter(([k]) => k.startsWith('langData-')).flatMap(([, v]) => (v || []).map(i => [i.correlationId + '|' + (i.parentId || ''), i.correlationId, (i.data || {}).name || ''])));
  c.ok('pack loaded in the page', items.length > 1000, items.length);
  const zh = /[\u4e00-\u9fff]/, field = (ws, en) => { const m = L.wsMeta(ws), k = L.fieldOf(m, en).controlId + '|' + m.id; return (items.find(i => i[0] === k) || [])[2] || ''; }, button = (ws, en) => { const b = (L.wsMeta(ws).btns || []).find(x => x.name === en); return (b && (items.find(i => i[1] === b.btnId) || [])[2]) || ''; };
  const missing = [];
  for (const [ws, f] of [['Leads','Activity State'],['Leads','Next Activity Deadline'],['Sales Teams','Invoiced This Month'],['Projects','Still to Invoice'],['Contacts','Credit Limit'],['Orders','Credit Warning']]) { try { if (!zh.test(field(ws,f))) missing.push(ws+' › '+f); } catch (e) { log(ws, e.message.slice(0,150)); } }
  for (const [ws, b] of [['Invoices','Debit Note'],['Invoices','Register Payments'],['Orders','Down Payment'],['Leads','Apply Activity Plan'],['Orders','Launch Plan'],['Reordering Rules','Order To Max']]) if (!zh.test(button(ws,b))) missing.push(ws+' › button '+b);
  c.ok('every new field and button has a Chinese name', !missing.length, 'still English: ' + missing.join('; '));
  if (S.lead) { await ems.open('Leads', S.lead); const t = await text(); c.saw('on the lead form: ' + ['Activity State','Next Activity Deadline'].filter(x => t.includes(x)).join(', ') + ' stand in English'); }
  await ems.open('Contacts', T.need('buyer')); log('contact english', await Z.scan('Contact record'));
}, {limit:240});
await T.step(9, async c => {
  const two = await ems.twin(); try {
    for (const [ws, key, want] of [['Leads','lead','New'],['Orders','order','Sales Order'],['Transfers','delivery','Done'],['Invoices','invoice','Posted'],['Invoices','invoice','Paid'],['Expenses','exp','Approved']]) { await two.open(ws, T.need(key)); const t = await two.page.locator('.recordInfoCon').first().innerText(); c.ok(`${ws} reads ${want}`, t.includes(want) && !/已完成|已过账|销售订单|已批准/.test(t), t.replace(/\s+/g,' ').slice(0,150)); }
  } finally { await two.page.close(); }
}, {limit:240});
} finally { await ems.newPage(); ems.hops = 0; }
