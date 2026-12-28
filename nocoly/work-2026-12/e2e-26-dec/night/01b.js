// MORNING half: steps 5 to 9, on the day after the evening half, after 09:00. Nothing here makes a record; only the sales team is archived at the end.
const N = S.names, dmy = d => String(d).slice(0, 10).split('-').reverse().join('/');
const cards = async (view, word) => { await ems.list('Leads', view); const p = ems.page; let i = p.locator('.inputCon input:visible').first(); if (!(await i.count())) { await p.locator('.inputCon:visible').first().click(); await sleep(500); i = p.locator('.inputCon input:visible').first(); } await i.fill(word); await p.keyboard.press('Enter'); await ems.idle(900, 9000); await sleep(600);
  return p.evaluate(() => [...document.querySelectorAll('.boardDataRecordListWrap')].flatMap(w => { const t = ((w.querySelector('.boardTitleWrap') || {}).innerText || '').replace(/\s+/g, ' ').trim().replace(/ \d+$/, ''); return [...w.querySelectorAll('.boardDataRecordItemWrap')].map(e => ({ col: t, title: (e.querySelector('.titleText') || e).getAttribute('title') || '', text: e.innerText.replace(/\s+/g, ' ').trim() })); })); };
// the card stands in this column and shows these parts (waits: a board can be a moment late)
const inColumn = async (c, view, title, col, parts = [], secs = 40) => { let k = []; for (let t0 = Date.now(); ;) { k = (await cards(view, title)).filter(x => x.title === title); if (k.length === 1 && k[0].col === col && parts.every(x => k[0].text.includes(x))) break; if (Date.now() - t0 > secs * 1000) break; await sleep(2500); }
  c.ok(`${view}: one card in column ${col}`, k.length === 1 && k[0].col === col, k.map(x => x.col + ': ' + x.text).join(' ; ') || 'no card'); for (const x of parts) c.has(`${view}: card shows ${x}`, k.map(q => q.text).join(' '), x); };
await T.step(5, async c => {
  night();
  await job(c, '6b2e2aeaf628c04aa300bb43', 'The state of planned activities', '00:05'); await job(c, '6b2e306bfde3866cd8df6e2c', 'What the sales teams invoiced', '00:10');
  await job(c, '6b2ad3f7ffa867db91ab4278', 'What customers with a credit limit owe', '01:40'); await job(c, '6b2ba7ecbecccd95cf4c44ef', 'Count what was sold', '02:20');
  failed(c, 'Leads,Activities,Sales Teams,Contacts,Orders,Invoices,Products,Product Variants');
}, {limit: 240});
await T.step(6, async c => {
  night(); const want = {visit: 'Today', call: 'Overdue', letter: 'Planned'};
  // stored first, before a form or a board is opened. The job looks at what is not Overdue yet and due before this time tomorrow: the letter of next week is left alone
  for (const k of Object.keys(want)) { await c.rec('Leads', T.need(k), {'Activity State': want[k], 'Next Activity Deadline': S.eve.leads[k].deadline, 'Activity State Checked (Service)': k === 'letter' ? '' : today}); await c.rec('Activities', T.need(k + 'Act'), {'Status': 'Scheduled'}); }
  for (const k of Object.keys(want)) await inColumn(c, 'Pipeline', N[k], 'New', ['Activity State ' + want[k], 'Next Activity Deadline ' + dmy(S.eve.leads[k].deadline)], 40);
}, {limit: 240});
await T.step(7, async c => {
  night(); await c.rec('Sales Teams', T.need('team'), {'Invoiced This Month': 500, 'Invoicing Target': 5000}); await ems.open('Sales Teams', S.team); await c.form({'Invoiced This Month': 500, 'Invoicing Target': 5000});
  // the figure was 500.00 in the evening already (paying the invoice writes it), so the run of the night for this team is looked at too
  const l = hist('--since', `${today} 00:10`, '--until', `${today} 00:25`, '--wf', '6b2e308de4b29d3f7deeb984', '--status', 'all', '--grep', N.team); c.eq('the team was added up in the night', l.length, 1); c.ok('ended well', / \| done \| /.test(l[0] || ''), l[0] || 'no run'); c.saw(`in the evening: ${S.eve.team}`);
}, {limit: 150});
await T.step(8, async c => {
  // The flow expected Total Receivable 270.00. That cannot come true while the company's Sales Credit Limit is off: the code of "Contacts Sub - A customer's limit and total due" (6b2ad396ffa867db91aa9996) then sets
  // "Limit that holds" to 0 for everybody, and the job of 01:40 takes only contacts whose limit is above 0; "Invoicing - What the customer of an invoice owes" has the same condition. The two fields are out of sight on the
  // form then, so nobody reads them. Right is: the job leaves the customer alone. What the customer really owes is read from the invoices.
  night(); const co = await api.find('Companies', '', ['Company Name', 'Sales Credit Limit']), on = co.some(x => x['Sales Credit Limit'] === 'on'), r = await api.get('Contacts', T.need('buyer'), ['Total Receivable', 'Still to Invoice', 'Limit that holds']);
  const l = hist('--since', `${today} 01:40`, '--until', `${today} 01:58`, '--wf', '6b2ad396ffa867db91aa9996', '--status', 'all', '--grep', N.buyer);
  c.saw(`Sales Credit Limit is ${on ? 'on' : 'off'}; evening: receivable ${S.eve.receivable}, limit ${S.eve.limit}`); c.eq('Still to Invoice', r['Still to Invoice'], zero);
  if (on) { c.eq('Limit that holds', r['Limit that holds'], 100); c.eq('Total Receivable', r['Total Receivable'], 270); c.eq('worked out in the night', l.length, 1); }
  else { c.eq('Limit that holds', r['Limit that holds'], zero); c.eq('Total Receivable is as in the evening (or 270.00 when the switch was on for a while)', r['Total Receivable'], x => num(x) === num(S.eve.receivable) || num(x) === 270); c.eq('worked out in the night', l.length, 0); }
  const inv = await api.find('Invoices', '', ['Number', 'Status', 'Amount Due'], {where: {'Customer / Vendor': S.buyer}, pageSize: 50}); c.eq('open on the posted invoices of the customer', inv.filter(x => x.Status === 'Posted').reduce((a, x) => a + num(x['Amount Due']), 0), 270);
}, {limit: 150});
await T.step(9, async c => {
  night(); await c.rec('Products', T.need('service'), {'Sold': 3}); await ems.open('Products', S.service); await c.form({'Sold': 3});
  if ((await api.get('Sales Teams', T.need('team'), ['Active'])).Active !== 'off') { await ems.open('Sales Teams', S.team); await press(c, 'Archive'); } await c.until('Sales Teams', S.team, {'Active': 'off'}, 60);
  c.eq('in the list Sales Teams', (await found('Sales Teams', 'Sales Teams', N.team)).length, 0); c.eq('in the view Archived', (await found('Sales Teams', 'Archived', N.team)).length, 1);
}, {limit: 200});
