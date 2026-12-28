const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
// what a workflow pushes to the screen cannot be seen in this browser: the run history shows which steps ran
const ran = async (wf, from, title, step) => { let r = {}; for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(3000)) { r = JSON.parse(process.getBuiltinModule('child_process').execFileSync(L.ROOT + '/wms_ran.py', [wf, from, title]).toString()); if ((r.steps || []).includes(step)) break; } return (r.steps || []).join(' > '); };
await T.step(10, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names;
  // when the step is done a second time, step 11 has cancelled the backorder already: a delivery of the same 10 pins takes its place
  if ((await status(T.need('back'))) === 'Cancelled') { S.back = await transfer(c, 'Delivery Orders', B.customer, [[N.pin, 10]], {'Source Document': T.name('pins again')}); await ems.open('Transfers', T.need('back')); await press(c, 'Mark as To Do'); await c.until('Transfers', S.back, {'Status': 'Ready'}, 90); }
  const op = await opOf(S.back, N.pin); c.saved('Source Location Shelf A', await ems.edit('Transfers', S.back, {'Source Location': shelf('shelfA')}));
  await linesAre(c, S.back, N.pin, {}, 90); await c.until('Transfers', S.back, {'Status': 'Waiting'}, 60); await c.until('Stock Moves', op._rowid, {'Source Location': shelf('shelfA')}, 60); const l = await reserved(S.back, N.pin); c.ok('From of the detailed line follows', l.every(x => x.From === shelf('shelfA')), l.map(x => `${x.From} ${x.Quantity}`).join(', ') || 'no line'); await stockIs(c, N.pin, {[st()]: [30, 0, 30]});
  c.saved('Source Location MA/Stock', await ems.edit('Transfers', S.back, {'Source Location': st()})); await c.until('Stock Moves', op._rowid, {'Source Location': st()}, 60); await sleep(8000);
  if (!(await reserved(S.back, N.pin)).some(x => num(x.Quantity))) {
    c.saw('the flow expected the 10 to be reserved again by themselves. Odoo looks again only for lines that lie outside the new place (addons/stock/models/stock_move.py, write), and workflow 6b2d9789becccd95cf7c017d says so in its code: the worker presses Check Availability'); await c.rec('Transfers', S.back, {'Status': 'Waiting'}); await ems.reload(); await press(c, 'Check Availability');
  }
  await linesAre(c, S.back, N.pin, {[st()]: 10}, 90); await c.until('Transfers', S.back, {'Status': 'Ready'}, 60); await stockIs(c, N.pin, {[st()]: [30, 10, 20]});
}, {limit: 400});
await T.step(11, async c => {
  const N = S.names, op = await opOf(T.need('back'), N.pin); await cancel(c, S.back); await c.until('Stock Moves', op._rowid, {'Status': 'Cancelled'}, 60); const l = await reserved(S.back, N.pin); c.ok('its line is cancelled', l.every(x => x.Status === 'Cancelled' || !num(x.Quantity)), l.map(x => `${x.Quantity} ${x.Status}`).join(', ') || 'no line');
  await stockIs(c, N.pin, {[st()]: [30, 0, 30]}); await ems.reload(); const b = await names(); c.ok('Validate is not offered any more', !b.includes('Validate'), b.join(', '));
}, {limit: 200, again: true});
await T.step(12, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if (S.big && (await status(S.big)) === 'Cancelled') { delete S.big; delete S.rest; S.tries = (S.tries || 1) + 1; }      // done a second time: a new delivery
  const have = S.counter ? 70 : 72, doc = T.name('delivery of 100' + (S.tries ? ' ' + S.tries : '')); await freeIs(c, N.brace, have);      // the counter sale of step 13 takes 2; it stands before this step only when the step is done again
  if (!S.big) S.big = await transfer(c, 'Delivery Orders', B.customer, [[N.brace, 100]], {'Source Document': doc}); await ems.open('Transfers', T.need('big'));
  const mates = async () => (await api.find('Transfers', doc, ['Source Document'])).filter(x => x['Source Document'] === doc);
  if ((await status(S.big)) === 'Draft') { await press(c, 'Mark as To Do'); await reservedIs(c, S.big, N.brace, have); await ems.reload(); }
  if (!S.rest) { await press(c, 'Split'); let m = []; for (const t0 = Date.now(); Date.now() - t0 < 90000 && m.length < 2; await sleep(2000)) m = await mates(); const r = m.find(x => x._rowid !== S.big); S.rest = r && r._rowid; }
  await c.lines('Transfers', S.big, 'Operations', [{'Product': N.brace, 'Demand': have}], {secs: 60}); await c.until('Transfers', S.big, {'Status': 'Ready'}, 60); await c.lines('Transfers', T.need('rest'), 'Operations', [{'Product': N.brace, 'Demand': 100 - have}], {secs: 60}); await c.until('Transfers', S.rest, {'Status': 'Waiting', 'Contact': B.customer}, 60);
  const no = (await api.get('Transfers', S.big, ['Reference'])).Reference; await sleep(4000); const t = since(); await ems.open('Transfers', S.big); await press(c, 'Split'); c.has('it says there is nothing to split', await ran('6b2bc838ffa867db914fdcc3', t, no, 'Not split: on the screen'), 'Not split: on the screen'); await sleep(5000); c.eq('transfers after the second Split', (await mates()).length, 2);
  await cancel(c, S.big); await cancel(c, S.rest); await freeIs(c, N.brace, have);
}, {limit: 400});
await T.step(13, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; if (!S.counter) S.counter = await transfer(c, 'Delivery Orders', B.customer, [[N.brace, 2]], {'Source Document': T.name('counter sale')}); if ((await status(T.need('counter'))) === 'Draft') { await ems.open('Transfers', S.counter); await press(c, 'Validate'); }
  await c.until('Transfers', S.counter, {'Status': 'Done'}, 90); await c.until('Product Variants', S.braceV, {'On Hand': 70}, 60); const s = await stock(N.brace), out = await reserved(S.counter, N.brace);
  c.ok('no stock line is below zero', Object.values(s).every(x => x[0] >= 0), JSON.stringify(s)); c.eq('on hand in all', Object.values(s).reduce((a, x) => a + x[0], 0), 70); c.ok('taken from a shelf where they lie', out.filter(x => num(x.Quantity)).every(x => [shelf('shelfA'), shelf('shelfB')].includes(x.From)), out.map(x => `${x.From} ${x.Quantity}`).join(', '));
}, {limit: 200});
