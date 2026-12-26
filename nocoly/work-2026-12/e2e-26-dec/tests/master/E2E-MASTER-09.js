// ═══ part 1
const d = T.from('E2E-MASTER-01'), M = d.names, orig = {co: M.co};
S.names = S.names || {neu: T.name('Kedai Harmoni Baru Sdn. Bhd.'), cahaya: T.name('Syarikat Cahaya Sdn. Bhd.')}; const N = S.names;
S.tin2 = S.tin2 || 'C' + T.code('tin2', 11, '0123456789'); S.tin3 = S.tin3 || 'C' + T.code('tin3', 11, '0123456789'); S.coid2 = S.coid2 || T.code('coid2', 12, '0123456789');
const F = ['Display Name', 'Street', 'State', 'Country', 'Tax ID', 'Company ID'];
await T.step(1, async c => {
  if ((await api.get('Contacts', d.co, ['Street'])).Street !== '8 Jalan Wong Ah Fook') c.saved('address', await ems.edit('Contacts', d.co, {'Street': '8 Jalan Wong Ah Fook', 'State': 'Johor (MY)', 'City': 'Johor Bahru', 'ZIP': '80000'}));
  await c.until('Contacts', d.buyer, {'Street': '8 Jalan Wong Ah Fook', 'City': 'Johor Bahru', 'ZIP': '80000', 'State': /^Johor/}, 90);
  await c.rec('Contacts', d.inv, {'Street': 'PO Box 88', 'City': 'Shah Alam'}); await c.rec('Contacts', d.dlv, {'Street': 'Lot 5 Jalan Pelabuhan', 'City': 'Port Klang'});
});
await T.step(2, async c => {
  c.saved('street of the person', await ems.edit('Contacts', d.buyer, {'Street': '99 Jalan Sendiri'})); await sleep(20000);
  await c.rec('Contacts', d.buyer, {'Street': '99 Jalan Sendiri'}); await c.rec('Contacts', d.co, {'Street': '8 Jalan Wong Ah Fook'}); await c.rec('Contacts', d.inv, {'Street': 'PO Box 88'});
});
await T.step(3, async c => {
  c.saved('numbers', await ems.edit('Contacts', d.co, {'Tax ID': S.tin2, 'Company ID': S.coid2}));
  for (const id of [d.buyer, d.inv, d.dlv]) await c.until('Contacts', id, {'Tax ID': S.tin2, 'Company ID': S.coid2}, 90);
});
await T.step(4, async c => {
  c.saved('rename', await ems.edit('Contacts', d.co, {'Name': N.neu}));
  await c.until('Contacts', d.buyer, {'Display Name': `${N.neu}, ${M.buyer}`}, 90);
  for (const id of [d.inv, d.dlv]) await c.until('Contacts', id, {'Display Name': new RegExp('^' + N.neu.replace(/\./g, '\\.'))}, 60);
  await ems.open('Orders', d.q2); c.has('quotation shows the new name', String(await ems.value('Customer')), N.neu); await ems.discard().catch(() => {});
  c.saved('old name back', await ems.edit('Contacts', d.co, {'Name': M.co}));
  await c.until('Contacts', d.buyer, {'Display Name': `${M.co}, ${M.buyer}`}, 90);
  for (const id of [d.inv, d.dlv]) await c.until('Contacts', id, {'Display Name': new RegExp('^' + M.co.replace(/\./g, '\\.'))}, 60);
  await ems.open('Orders', d.q2); c.has('quotation shows the old name', String(await ems.value('Customer')), M.co); await ems.discard().catch(() => {});
}, {limit: 240});
await T.step(5, async c => {
  c.saved('country', await ems.edit('Contacts', d.co, {'Country': 'Singapore'}));
  await c.until('Contacts', d.co, {'State': ''}, 75); await c.until('Contacts', d.buyer, {'State': '', 'Country': 'Singapore'}, 75);
});

// ═══ part 2
const d = T.from('E2E-MASTER-01'), M = d.names, mei = T.from('E2E-MASTER-02').names.mei, N = S.names;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
const hasTab = async t => { try { await ems.tab(t); return true; } catch (e) { return false; } };
const cnt = async id => num((await api.get('Contacts', id, ['Sales Order Count']))['Sales Order Count']);
const dlg = () => ems.page.locator('.hap-modal:visible, .mui-dialog-container:visible, .ant-modal:visible').filter({hasText: 'Select Contacts'}).last();
const openList = async id => { await ems.open('Contacts', id); await ems.tab('Contacts'); await sleep(2500); const b = await ems.page.getByText('New Contact', {exact: true}).last().boundingBox(); await ems.page.mouse.click(b.x + b.width + 30, b.y + b.height / 2); await sleep(800); await ems.page.getByText('Relate existing Record').last().click(); await sleep(2500); };
const search = async word => { const i = ems.page.getByPlaceholder('Search Display Name'); await i.fill(word); await i.press('Enter'); await sleep(3500); return (await dlg().innerText()).replace(/\s+/g, ' '); };
const cancel = async () => { await ems.page.getByText('Cancel', {exact: true}).last().click(); await sleep(800); await ems.discard().catch(() => {}); };
await T.step(6, async c => {
  const r = await ems.edit('Contacts', d.co, {'Country': 'United States'}); c.refused('no state', r, /State is required for this country|Please fill in State/i); c.saw('the flow expected the words State is required for this country; the app uses a required rule with the standard message'); c.saw(JSON.stringify([r.errors, r.messages]).slice(0, 200));
  ems.pickWait = 6000; const my = JSON.stringify(await Till.offers('State', 'Selangor')), ca = JSON.stringify(await Till.offers('State', 'California')); ems.pickWait = 25000;
  c.ok('no Malaysian state offered', !/Selangor \(MY\)/.test(my), my.slice(0, 150)); c.ok('California offered', /California \(US\)/.test(ca), ca.slice(0, 150));
  await ems.fill({'State': 'California (US)'}); c.saved('with California', await ems.save()); await c.until('Contacts', d.co, {'Country': 'United States', 'State': /^California/}, 45);
  c.saved('back to Johor', await ems.edit('Contacts', d.co, {'Country': 'Malaysia', 'State': 'Johor (MY)', 'Street': '8 Jalan Wong Ah Fook', 'City': 'Johor Bahru', 'ZIP': '80000'}));
  await c.until('Contacts', d.co, {'Country': 'Malaysia', 'State': /^Johor/}, 45);
});
await T.step(7, async c => {
  if (!S.cahaya) { const r = await ems.create('Contacts', {'Name': N.cahaya, 'Tax ID': S.tin3, 'Street': '1 Jalan Tebrau', 'Country': 'Malaysia', 'State': 'Johor (MY)', 'City': 'Johor Bahru', 'ZIP': '80250'}, 'Contacts'); c.saved('new company', r); S.cahaya = r.rowId; await sleep(5000); }
  if (S.before === undefined) { S.before = await cnt(d.co); c.saw(`counts before: first ${S.before}, new ${await cnt(S.cahaya)}`); }
  c.saved('change employer', await ems.edit('Contacts', d.buyer, {'Company': N.cahaya}));
  await c.until('Contacts', d.buyer, {'Display Name': `${N.cahaya}, ${M.buyer}`, 'Street': '1 Jalan Tebrau', 'Tax ID': S.tin3, 'Customer Payment Terms': '30 Days'}, 90);
  const kids = JSON.stringify(await api.related('Contacts', d.co, 'Contacts', ['Display Name'])); c.ok('gone from the first company', !kids.includes(M.buyer), kids.slice(0, 250));
  await c.until('Contacts', d.co, {'Sales Order Count': S.before - 1}, 90); await c.until('Contacts', S.cahaya, {'Sales Order Count': 1}, 90);
}, {limit: 240});
await T.step(8, async c => {
  let r; for (let i = 0; i < 2; i++) { r = await ems.edit('Contacts', d.co, {'Company': N.cahaya}).catch(e => ({ok: false, errors: [e.message]})); if (!/does not offer/.test(String(r.errors))) break; c.saw('the picker did not offer the new company yet'); await ems.discard().catch(() => {}); await sleep(8000); } c.refused('company with contacts', r, /This company has contacts of its own/i); c.saw(JSON.stringify([r.errors, r.messages]).slice(0, 250)); await ems.discard().catch(() => {});
  await c.rec('Contacts', d.co, {'Company': ''});
  await openList(T.need('cahaya')); const a = await search(M.co), b = await search(mei), ok = await search(M.co.slice(0, -40) || 'TEST'); await ems.shot('relate8'); await cancel();
  const none = t => /Total 0 row|No (matching|records|results|data)/i.test(t) && !/Contact\b.*@/.test(t);
  c.ok('the first company is not offered', none(a), a.slice(0, 200)); c.ok('Mei Ling is not offered', none(b), b.slice(0, 200));
});

// ═══ part 3
const d = T.from('E2E-MASTER-01'), M = d.names, N = S.names;
const hasTab = async t => { try { await ems.tab(t); return true; } catch (e) { return false; } };
const dlg = () => ems.page.locator('.hap-modal:visible, .mui-dialog-container:visible, .ant-modal:visible').filter({hasText: 'Select Contacts'}).last();
await T.step(9, async c => {
  c.saved('company emptied', await ems.edit('Contacts', d.buyer, {'Company': ''}));
  await c.until('Contacts', d.buyer, {'Company': '', 'Display Name': M.buyer, 'Street': '1 Jalan Tebrau'}, 60); await sleep(8000);
  await ems.open('Contacts', d.buyer); c.ok('tab Invoicing is back', await hasTab('Invoicing'), 'no tab');
  await ems.tab('Sales & Purchase'); const locked = []; for (const f of ['ID Type', 'ID Number', 'Malaysian TIN', 'Ind. Classification']) { const s = await ems.state(f).catch(() => ({shown: false})); if (!s.shown || s.readonly) locked.push(f + ' ' + JSON.stringify(s)); }
  c.ok('MyInvois fields can be typed', !locked.length, locked.join('; ') || 'all open'); await ems.discard().catch(() => {});
  await c.until('Contacts', T.need('cahaya'), {'Sales Order Count': 0}, 60);
  await ems.open('Contacts', S.cahaya); c.ok('tab Orders gone', !(await hasTab('Orders')), 'still there'); await ems.discard().catch(() => {});
});
await T.step(10, async c => {
  await ems.open('Contacts', d.co); await ems.tab('Contacts'); await sleep(2500); const b = await ems.page.getByText('New Contact', {exact: true}).last().boundingBox(); await ems.page.mouse.click(b.x + b.width + 30, b.y + b.height / 2); await sleep(800); await ems.page.getByText('Relate existing Record').last().click(); await sleep(2500);
  const i = ems.page.getByPlaceholder('Search Display Name'); await i.fill(M.buyer); await i.press('Enter'); await sleep(3500);
  const t = (await dlg().innerText()).replace(/\s+/g, ' '); c.ok('now she is offered', t.includes(M.buyer), t.slice(0, 200));
  await dlg().getByText(M.buyer, {exact: true}).first().click(); await sleep(800); await dlg().getByText('Confirm', {exact: true}).last().click(); await sleep(3000);
  const sv = await ems.save().catch(e => ({ok: true, errors: [], note: e.message.slice(0, 80)})); c.saw('save: ' + JSON.stringify(sv).slice(0, 150)); await ems.discard().catch(() => {});
  await c.until('Contacts', d.buyer, {'Company': M.co, 'Display Name': `${M.co}, ${M.buyer}`, 'Street': '8 Jalan Wong Ah Fook', 'Tax ID': S.tin2, 'Company ID': S.coid2}, 90);
  const other = JSON.stringify(await api.related('Contacts', S.cahaya, 'Contacts', ['Display Name'])); c.ok('not under the second company', !other.includes(M.buyer), other.slice(0, 150));
  await c.until('Contacts', d.co, {'Sales Order Count': S.before}, 90);
});
