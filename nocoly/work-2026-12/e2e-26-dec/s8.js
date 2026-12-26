const stamp = () => new Date(Date.now() + 8 * 3600e3 - 5000).toISOString().slice(0, 19).replace('T', ' ');
const WF = '6b2be94ee4b29d3f7dbe712b', AV = 'Attribute Values';
await T.step(8, async c => {
  if (!(await one(N.matt, AV, 'Value')).length) { S.t8 = stamp(); await imp(AV, AV, csv('values-only.csv', [['Value'], [N.matt], [N.shiny]]), 'imp-v1'); }
  if (!(await one(N.glossy, AV, 'Value')).length) await imp(AV, AV, csv('values-attr.csv', [['Value', 'Attribute'], [N.glossy, N.finish]]), 'imp-v2', false, byName('Attribute', 'Attribute'));
  const ids = {}; for (const k of ['matt', 'shiny', 'glossy']) { const r = await wait(N[k], AV, 'Value'); c.eq('one value ' + k, r.length, 1); ids[k] = r[0]._rowid; }
  for (const k of ['matt', 'shiny']) await c.until(AV, ids[k], {'Active': 'off'}, 120);
  await sleep(20000); await c.rec(AV, ids.glossy, {'Active': 'on', 'Attribute': N.finish});
  const l = await api.related('Attributes', T.need('rAttributes'), 'Attribute Values', ['Value']); c.eq('listed on the attribute', l.map(x => x.Value).join(), N.glossy);
}, {limit: 235});
