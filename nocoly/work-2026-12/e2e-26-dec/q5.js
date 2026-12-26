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
const num = x => Number(String(x || 0).replace(/[^\d.-]/g, ''));
await T.step(10, async c => {
  const Till = process.mainModule.require(path.join(L.ROOT, 'lib/till.js'))(ems, api, L);
  S.s = S.s || (await vars()).find(x => x.n === 'S').id;
  const others = async () => { const o = []; for (const x of (await vars()).filter(v => ![S.s, S.sred].includes(v.id))) o.push(x.id.slice(0, 4) + ':' + num((await api.get('Product Variants', x.id, ['On Hand']))['On Hand'])); return o.sort().join(); };
  S.before = S.before || await others();
  S.redLine = S.redLine || (await api.find('Stock', '', ['Location'], {where: {'Product': S.sred}})).find(x => x.Location === 'WH/Stock')._rowid;
  if (num((await api.get('Stock', S.redLine, ['On Hand']))['On Hand'])) { await ems.open('Stock', S.redLine); await press(c, 'Set to 0'); await sleep(6000); await ems.open('Stock', S.redLine); await press(c, 'Apply'); }
  await c.until('Stock', S.redLine, {'On Hand': 0}, 90);
  if (!S.sLine) { const r = await ems.create('Stock', {'Product': `[${S.sref}] ${N.shirt} (S)`, 'Location': 'WH/Stock'}, 'Stock'); c.saved('stock line for S', r); S.sLine = r.rowId; await sleep(6000); }
  if (!num((await api.get('Stock', S.sLine, ['On Hand']))['On Hand'])) c.eq('Count 5 and Apply', await Till.count(S.sLine, 5), '');
  await c.until('Stock', S.sLine, {'On Hand': 5}, 90); await c.until('Product Variants', S.sred, {'On Hand': x => !num(x)}, 75); await c.until('Product Variants', S.s, {'On Hand': 5}, 75);
  c.eq('the other variants unchanged', await others(), S.before);
}, {limit: 240});
