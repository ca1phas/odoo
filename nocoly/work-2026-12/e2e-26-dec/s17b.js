S.names = S.names || {nowhere: T.name('Nowhere'), nostate: T.name('Nostate'), area: T.name('export area'), eu: T.name('second EU'), old: T.name('old label')}; S.code = S.code || T.code('group code', 6, 'ABCDEFGHJK');
const N = S.names, M1 = T.from('E2E-MASTER-01').names; const count = async ws => (await api.find(ws, '', [], {pageSize: 3000})).length;
const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
await T.step(7, async c => {
  const k0 = await count('Countries'), s0 = await count('States');
  for (const [label, code, words] of [['code MYS', 'MYS', /two letters|2|code/i], ['code MY', 'MY', /code|unique|already|exist/i]]) { await ems.startNew('Countries', 'Countries'); await ems.fill({'Country Name': N.nowhere, 'Country Code': code}); const r = await ems.submit(); c.refused(label, r, words); c.saw(label + ': ' + JSON.stringify([r.errors, r.messages]).slice(0, 150)); await ems.cancelNew(); }
  await ems.startNew('States', 'States'); await ems.fill({'State Name': N.nostate, 'State Code': 'MY-10', 'Country': 'Malaysia'}); const r = await ems.submit(); c.refused('state code MY-10', r, /code|unique|already|exist|duplicate/i); c.saw('state: ' + JSON.stringify([r.errors, r.messages]).slice(0, 150)); await ems.cancelNew();
  await sleep(3000); c.eq('number of countries', await count('Countries'), k0); c.eq('number of states', await count('States'), s0);
}, {limit: 220});
