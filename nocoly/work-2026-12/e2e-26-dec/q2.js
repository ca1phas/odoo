const P = T.from('E2E-MASTER-05'), N = P.names, V = T.from('E2E-MASTER-02').names; S.shirt = P.shirt; S.size = P.size; S.colour = P.colour; S.ref = S.ref || T.name('range change');
const vars = async () => { const v = await api.find('Product Variants', '', ['Variant Values', 'Active'], {where: {'Product': S.shirt}}); const out = []; for (const x of v.filter(x => x['Variant Values'])) out.push({n: x['Variant Values'], id: x._rowid, on: /1|true|on|yes/i.test(x.Active), price: Number((await api.get('Product Variants', x._rowid, ['Sales Price']))['Sales Price'])}); return out; };
const waitFor = async good => { let s; for (const t0 = Date.now(); ; await sleep(3000)) { s = await vars(); if (good(s) || Date.now() - t0 > 100000) return s; } };
const on = s => s.filter(x => x.on), show = s => on(s).map(x => `${x.n}=${x.price}`).sort().join('; ') + ` | archived ${s.length - on(s).length}`, price = (s, n) => (s.find(x => x.n === n) || {}).price;
const line = async attr => (await api.related('Products', S.shirt, 'Attributes', ['Attribute'])).find(x => x.Attribute === attr)._rowid;
const value = async (attrId, v) => (await api.related('Attributes', attrId, 'Attribute Values', ['Value'])).find(x => x.Value === v)._rowid;
const message = async () => { await ems.open('Products', S.shirt); await ems.tab('Attributes & Variants'); await sleep(2000); const t = await page.locator('body').innerText(); const m = t.match(/Stock is left on[^\n]*(\n[^\n]*){0,2}/); return m ? m[0].replace(/\n/g, ' ') : ''; };
const press = async (c, name, opt) => { const p = await ems.press(name, opt); c.saved(name, p); return p; };
const born = async (ws, id, table) => { for (let i = 0; i < 60; i++) { const r = await api.related(ws, id, table, []).catch(() => []); if (r.length) return r[0]._rowid; await sleep(1500); } };
// a value is put into or taken out of Values by a click on it in the open list
const valueClick = async v => { const box = (await ems.item('Values')).loc; await box.locator('.hap-select').first().click(); await sleep(1200); await page.locator('.RelateRecordListItem, .hap-select-item-option').filter({visible: true, hasText: new RegExp('^\\s*' + v + '\\s*$')}).first().click(); await sleep(600); await page.mouse.click(700, 190); await sleep(600); };
await T.step(4, async c => {
  const l = await line(N.size); await ems.open('Product Attribute Lines', l); if (!(await api.related('Product Attribute Lines', l, 'Values', ['Value'])).some(x => x.Value === 'S')) { await valueClick('S'); c.saved('S put back', await ems.save()); }
  const s = await waitFor(s => on(s).length === 8); c.ok('the same two active again, no new ones', on(s).length === 8 && s.length === 8 && [S.sred, S.sblue].every(id => on(s).some(x => x.id === id)), show(s));
  await c.until('Product Variants', S.sred, {'On Hand': 5}, 30); await sleep(8000); const m = await message(); c.ok('message gone', !m, m);
}, {limit: 240});
await T.step(5, async c => {
  const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L); const s0 = await vars(); S.mred = s0.find(x => x.n === 'M, Red').id;
  if (!S.arch5) { await ems.open('Product Variants', S.mred); const p = await ems.press('Archive'); c.saved('Archive (M, Red)', p); c.ok('it asks first', /are you sure/i.test(String(p.window)), String(p.window)); S.arch5 = true; }
  await sleep(10000);
  await ems.startNew('Orders', 'Quotations & Orders'); const ws = (await ems.item('Order Lines')).c.dataSource; await ems.addRow('Order Lines', {}); await ems.openRow('Order Lines', 1); const o = await Till.offers('Product', N.shirt, {ws}); await ems.closeRow(); await ems.cancelNew();
  if (!S.back5) c.ok('archived variant not offered', o.length === 7 && !o.some(x => String(x).includes('(M, Red)')), JSON.stringify(o).slice(0, 300));
  if (!S.back5) { const s = await vars(); c.ok('the others stay active', on(s).length === 7, show(s)); c.ok('product stays active', !(await (async () => { await ems.open('Products', S.shirt); return (await ems.buttons()).some(b => b.name === 'Unarchive' && b.enabled); })()), 'archived'); await ems.open('Product Variants', S.mred, 'Archived'); await press(c, 'Unarchive'); S.back5 = true; }
  const s = await waitFor(s => on(s).length === 8); c.ok('eight active after Unarchive', on(s).length === 8, show(s));
}, {limit: 240});
