// ═══ part 1
const rq = process.mainModule.require, Till = rq(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); rq(path.join(L.ROOT, 'lib/tillmore.js'))(Till, L);
const B = T.from('E2E-POS-01'), P = T.from('E2E-POS-02'), N = {...P.names, ...B.names}, num = v => Number(String(v || 0).replace(/[^\d.-]/g, '')), ready = () => Till.empty(T.need('session')); Till.id = B.till;
const invoiceBox = async () => L.norm(await Till.frame().locator('button', {hasText: /^\s*[☐☑] Invoice/}).first().innerText()), note = () => Till.frame().evaluate(() => [...document.querySelectorAll('.w-60 .bg-rose-100, .w-60 .bg-emerald-100, .w-60 .bg-slate-200')].map(e => e.innerText.trim()).join(' | '));
if (!S.session) { const x = await (Till.free || Till.shut)(B.shop); if (x) log('at the start:', x); }
await T.step(1, async c => {
  if (!S.session) {
    S.left = num((await api.get('POS Configs', B.shop, ['Last Closing Cash Balance']))['Last Closing Cash Balance']); await Till.open(B.till); const r = await Till.openSession({cash: 'as left'}); c.has('the till says', r.said, 'The session is open.'); c.eq('opened with what the last closing left', r.counted, S.left); S.session = r.head.session;
    S.sessionId = ((await api.find('Sessions', '', ['Session ID'], {where: {'POS Configuration': B.shop}})).find(x => x['Session ID'] === S.session) || {})._rowid; }
  await ready(); await Till.tap(N.mug); const d = await Till.toPayment(); c.eq('to pay', d.total, 27.5); c.eq('the box before', await invoiceBox(), '☐ Invoice'); await Till.press('Invoice'); const w = await Till.window(); c.has('the window', w, 'An invoice needs a customer. Choose one, then press Invoice again.'); c.has('it is the choice of a customer', w, 'Customer');
  await Till.closeWindow(); c.eq('the box afterwards', await invoiceBox(), '☐ Invoice'); c.eq('customer of the order', await Till.who(), ''); await Till.back();
}, {limit: 600});
await T.step(2, async c => {
  if (!S.order) {
    await ready(); await Till.tap(N.mug); c.eq('customer', await Till.customer(N.regular), N.regular); await Till.toPayment(); const d = await Till.method(N.card); c.eq('to pay by card', (d.pays[0] || {}).amount, 27.5); c.eq('Invoice is not ticked', await invoiceBox(), `☐ Invoice for ${N.regular}`);
    const r = await Till.validate(); c.ok('sale saved', r.ok, r.error || r.said); S.slip = r.receipt; S.order = r.order; c.ok('Make the invoice is offered (not pressed)', await Till.can('Make the invoice'), 'on the screen of the receipt'); }
  S.orderId = S.orderId || await Till.order(S.order); await c.until('POS Orders', S.orderId, {'Status': 'Paid', 'Total': 27.5, 'Amount Paid': 27.5, 'Balance Due': 0, 'Customer': N.regular, 'Ticket Code': /^\w{5}$/, 'Invoice Status': 'To Invoice', 'Invoice': ''}, 60); for (const [k, w] of [['total', 'Total · RM 27.50'], ['number', S.order], ['customer', N.regular], ['payment', `${N.card} · 27.50`]]) c.has(`receipt: ${k}`, S.slip, w);
  // the code and the address stand on the receipt when the company offers the page (Companies › Self-service invoicing), as in Odoo; a tester may not switch that on
  const co = (await api.find('Companies', '', ['Company Name', 'Self-service invoicing', 'E-invoice request page']))[0], code = (await api.get('POS Orders', S.orderId, ['Ticket Code']))['Ticket Code']; S.page = co['Self-service invoicing'] === 'on' && !!co['E-invoice request page'];
  if (S.page) { c.has('receipt: the offer', S.slip, 'Need an e-invoice?'); c.has('receipt: the address', S.slip.replace(/\s/g, ''), co['E-invoice request page'].replace(/\s/g, '')); c.has('receipt: the code of the order', S.slip, 'Code: ' + code); }
  else { c.saw(`the company has Self-service invoicing ${co['Self-service invoicing']} and ${co['E-invoice request page'] ? 'a' : 'no'} request page: the receipt then carries no code, the order has ${code}`); c.not('receipt: no offer of a page that is not there', S.slip, 'Need an e-invoice?'); }
}, {limit: 240});
await T.step(3, async c => {
  if ((await Till.screen()) !== 'receipt' || !(await Till.say()).includes(T.need('order'))) { await ready(); await Till.reprint(S.order); }
  const i = Till.frame().locator('input[placeholder="Email address"]'); await i.fill('no address'); await Till.press('Send'); await sleep(600); c.eq('the till says', await note(), 'Give an email address first.'); await sleep(5000); c.eq('nothing is on its way', await note(), 'Give an email address first.'); await i.fill(''); await Till.press('Send'); await sleep(400); c.eq('with the field empty', await note(), 'Give an email address first.');
  await c.rec('POS Orders', S.orderId, {'Receipt Sent': 'off', 'Email': ''}); if (await Till.can('New Order')) await Till.next(); else await Till.press('Back to selling');
}, {limit: 150});
await T.step(4, async c => {
  await ems.open('POS Orders', T.need('orderId')); const p = await ems.press('Send Receipt', {confirm: false}); c.eq('errors', (p.errors || []).join(' · '), ''); c.has('the window', p.window || '', 'Email'); c.eq('the address in it', await ems.value('Email'), ''); await ems.shot('send-receipt');
  const w = ems.page.locator('.hap-modal:visible, .mdModal:visible').last(); c.ok('it can be sent or cancelled', /Send/.test(await w.innerText()) && /Cancel/.test(await w.innerText()), L.norm(await w.innerText()).slice(0, 200)); await w.locator('button, .Button').filter({hasText: /^\s*Cancel\s*$/}).last().click(); await sleep(1200); c.eq('windows left open', await ems.page.locator('.hap-modal:visible .customFormItem').count(), 0); await sleep(6000); await c.rec('POS Orders', S.orderId, {'Receipt Sent': 'off', 'Email': ''});
}, {limit: 150});
