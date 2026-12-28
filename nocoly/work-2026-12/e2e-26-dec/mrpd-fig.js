// the Production Dashboard as the page itself gets it: {cards:{name:number}, months:{'12/2026':n}, tables:{name:{'row | row':{field or field@column:number}}}}
const figures = async (start, shot) => {
  const got = {}, h = async r => { if (/report\/getData/i.test(r.url())) { const j = await r.json().catch(() => null); if (j && j.data && j.data.name) got[j.data.name] = j.data; } }; ems.page.on('response', h);
  const load = async () => { await ems.go('/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b2e399012653931378f9c83/6b2b88fd0463b3f6b07ef846', true); for (let i = 0; i < 60 && Object.keys(got).length < 6; i++) await sleep(500); };
  const all = async () => { await ems.page.mouse.move(800, 600); for (let i = 0; i < 14; i++) { await ems.page.mouse.wheel(0, 700); await sleep(700); } for (let i = 0; i < 30 && Object.keys(got).length < 13; i++) await sleep(500); await sleep(2000); await ems.page.mouse.wheel(0, -20000); await sleep(800); };
  await load(); if (start) { for (const k of Object.keys(got)) delete got[k]; await start(); } await all(); ems.page.off('response', h); if (shot) await ems.shot(shot);
  const out = {cards: {}, tables: {}, months: null, charts: Object.keys(got)};
  for (const [n, d] of Object.entries(got)) {
    if (d.map) { const names = Object.assign({}, ...Object.values(d.valueMap || {})), o = {}; for (const g of d.map) for (const v of g.value || []) o[names[v.x] || v.x || 'all'] = (o[names[v.x] || v.x || 'all'] || 0) + Number(v.v || 0); if (n === 'Orders by month') out.months = o; else out.cards[n] = o.all || 0; continue; }
    if (!d.data || !d.data.data) continue; const vm = {}; for (const m of Object.values(d.valueMap || {})) Object.assign(vm, m); const field = Object.fromEntries((d.yaxisList || []).map(y => [y.controlId, y.rename || y.controlName]));
    const dims = d.data.x || [], len = dims.length ? Object.values(dims[0])[0].length : 0, t = out.tables[n] = {};
    for (let i = 0; i < len; i++) { const row = dims.map(dm => { const k = Object.values(dm)[0][i]; return vm[k] || k; }).join(' | '), o = t[row] = t[row] || {}; for (const s of d.data.data) { if (s.summary_col) continue; const col = (s.y || []).filter(Boolean).join('+'); const key = (field[s.t_id] || s.t_id) + (col ? '@' + col : ''); o[key] = Number(s.data[i] || 0); } }
  }
  return out;
};
