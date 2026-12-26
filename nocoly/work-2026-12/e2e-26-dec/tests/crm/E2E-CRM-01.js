// ═══ part 1
const me = 'Boon Hong Chai (Travis)';
// the cards of a board of Leads after a search: column, title, text
const cards = async (view, word) => { await ems.list('Leads', view); const p = ems.page; let i = p.locator('.inputCon input:visible').first(); if (!(await i.count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); i = p.locator('.inputCon input:visible').first(); } await i.fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(600);
  return p.evaluate(() => [...document.querySelectorAll('.boardDataRecordListWrap')].flatMap(w => { const t = ((w.querySelector('.boardTitleWrap') || {}).innerText || '').replace(/\s+/g, ' ').trim().replace(/ \d+$/, ''); return [...w.querySelectorAll('.boardDataRecordItemWrap')].map(e => ({ col: t, title: (e.querySelector('.titleText') || e).getAttribute('title') || '', text: e.innerText.replace(/\s+/g, ' ').trim() })); })); };
// the card stands in this column and shows these parts (waits, a board can be a moment late)
const inColumn = async (c, view, title, col, parts = []) => { let k = []; for (let t = 0; t < 12; t++) { k = (await cards(view, title)).filter(x => x.title === title); if (k.length === 1 && k[0].col === col) break; await sleep(3000); }
  c.ok(`${view}: one card in column ${col}`, k.length === 1 && k[0].col === col, k.map(x => x.col + ': ' + x.text).join(' ; ') || 'no card'); for (const x of parts) c.has(`${view}: card shows ${x}`, k.map(q => q.text).join(' '), x); };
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
    c.eq('Stage', await ems.value('Stage'), 'New'); c.eq('Salesperson', await ems.value('Salesperson'), me);
    await ems.tab('Extra Info'); await sleep(500);
    for (const [f, w] of Object.entries({ 'Street': '12 Jalan Ampang', 'City': 'Kuala Lumpur', 'ZIP': '50450', 'Country': 'Malaysia', 'State': /^Kuala Lumpur/ })) c.eq(`${f} filled in`, await ems.value(f), w);
    const r = await ems.submit(); c.saved('opportunity', r); S.opp = r.rowId;
  }
  await c.rec('Leads', T.need('opp'), { 'Opportunity': N.opp, 'Contact': N.customer, 'Email': `info@seriampang${code}.example.com`, 'Street': '12 Jalan Ampang', 'City': 'Kuala Lumpur', 'ZIP': '50450', 'Country': 'Malaysia', 'State': /^Kuala Lumpur/, 'Expected Revenue': 5000, 'Expected Closing': T.day(30), 'Priority': 2, 'Stage': 'New', 'Salesperson': me });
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
  await ems.open('Leads', T.need('opp')); const p = await ems.press('Proposition'); c.ok('no error', !(p.errors || []).length, [p.messages, p.errors]);
  await c.until('Leads', S.opp, { 'Stage': 'Proposition', 'Probability': 70, 'Prorated Revenue': 3500 }, 60);
  await ems.reload(); await c.form({ 'Stage': 'Proposition', 'Probability': 70 });
});
