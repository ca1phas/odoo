const since = () => new Date(Date.now() + 8 * 3600e3 - 3000).toISOString().slice(0, 19).replace('T', ' ');
await T.step(11, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names, A = shelf('shelfA'); if (!S.more) S.more = await transfer(c, 'Receipts', B.supplier, [[N.panel, 60]], {'Source Document': T.name('delivery note 03b'), 'Scheduled Date': `${T.day(1)} 09:00`});
  if ((await api.get('Transfers', T.need('more'), ['Status'])).Status === 'Draft') { await ems.open('Transfers', S.more); await press(c, 'Mark as To Do'); }
  if ((await api.get('Transfers', S.more, ['Status'])).Status !== 'Done') {
    await c.until('Transfers', S.more, {'Status': 'Ready', 'Scheduled Date': T.day(1)}, 60); await ems.open('Transfers', T.need('A2')); const a = await availability(/Expected/); S.expected = a;
    await ems.open('Transfers', S.more); await press(c, 'Validate');
  }
  c.ok('Product Availability of A2 before', /Expected/.test(S.expected) && S.expected.includes(T.day(1).split('-').reverse().join('/')) && /after the scheduled date/i.test(S.expected), S.expected);
  await c.until('Transfers', S.more, {'Status': 'Done'}, 90); await c.until('Transfers', S.A2, {'Status': 'Ready'}, 120); await c.until('Transfers', T.need('C'), {'Status': 'Ready'}, 60);
  await linesAre(c, S.A2, N.panel, {[st()]: 40}); await linesAre(c, S.C, N.panel, {[st()]: 10}); await stockIs(c, N.panel, {[st()]: [60, 50, 10]});
}, {limit: 300});
await T.step(12, async c => {
  const N = S.names; for (const k of ['A2', 'C']) if ((await api.get('Transfers', T.need(k), ['Status'])).Status !== 'Done') { await ems.open('Transfers', S[k]); await press(c, 'Validate'); await c.until('Transfers', S[k], {'Status': 'Done'}, 90); }
  for (const k of ['A2', 'C']) await c.rec('Transfers', S[k], {'Status': 'Done', 'Backorders': x => zero(x)}); await stockIs(c, N.panel, {[st()]: [10, 0, 10]}); await c.until('Product Variants', S.panelV, {'On Hand': 10}, 60);
}, {limit: 200});
await T.step(13, async c => {
  const B = T.from('E2E-WMS-01').names, N = S.names; for (const k of ['D', 'E']) if (!S[k]) S[k] = await transfer(c, 'Delivery Orders', B.customer, [[N.panel, 10]], {'Source Document': T.name('delivery ' + k)});
  if ((await api.get('Transfers', T.need('D'), ['Status'])).Status === 'Draft') {
    const two = await ems.twin(); try { await Promise.all([ems.open('Transfers', S.D), two.open('Transfers', T.need('E'))]); await Promise.all([ems.press('Mark as To Do'), two.press('Mark as To Do')]); } finally { await two.page.close(); }
  }
  const read = async () => { const o = {}; for (const k of ['D', 'E']) o[k] = {s: (await api.get('Transfers', S[k], ['Status'])).Status, q: (await reserved(S[k], N.panel)).reduce((a, x) => a + num(x.Quantity), 0)}; return o; };
  let o; for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(3000)) { o = await read(); if (o.D.q + o.E.q === 10 && ![o.D.s, o.E.s].includes('Draft')) break; } await sleep(15000); o = await read();
  c.eq('reserved in all', o.D.q + o.E.q, 10); c.eq('statuses and quantities', [o.D, o.E].map(x => `${x.s} ${x.q}`).sort().join(', '), 'Ready 10, Waiting 0'); await stockIs(c, N.panel, {[st()]: [10, 10, 0]}); S.empty = o.D.q ? 'E' : 'D';
}, {limit: 300});
await T.step(14, async c => {
  const N = S.names, id = S[T.need('empty')], no = (await api.get('Transfers', id, ['Reference'])).Reference, t = since(); await ems.open('Transfers', id); const p = await ems.press('Validate'); await sleep(12000);
  const g = await api.get('Transfers', id, ['Status', 'Stock Validation Message']); S.refusal = g['Stock Validation Message']; c.eq('it stays open', g.Status, 'Waiting'); c.ok('it says there is nothing to validate', /nothing|quantity/i.test(g['Stock Validation Message']), g['Stock Validation Message']); c.saw(`${no} since ${t}`);
  await stockIs(c, N.panel, {[st()]: [10, 10, 0]}); for (const k of ['D', 'E']) { await ems.open('Transfers', S[k]); await press(c, 'Cancel Transfer'); await c.until('Transfers', S[k], {'Status': 'Cancelled'}, 90); } await stockIs(c, N.panel, {[st()]: [10, 0, 10]});
}, {limit: 260});
