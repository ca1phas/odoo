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
const pv = async n => (await vars()).find(x => x.n === n).id;
await T.step(8, async c => {
  S.s = await pv('S'); S.sref = S.sref || T.name('shirt S');
  if (!S.r8) { c.saved('reference and cost of S', await ems.edit('Product Variants', S.s, {'Internal Reference': S.sref, 'Cost': 12.5})); S.r8 = true; await sleep(8000); }
  for (const n of ['M', 'L', 'XL']) { const x = (await vars()).find(v => v.n === n); if (x.on) { await ems.open('Product Variants', x.id); c.saved('Archive ' + n, await ems.press('Archive')); await sleep(7000); } }
  const s = await waitFor(s => on(s).length === 1); c.ok('one active left: S', on(s).length === 1 && on(s)[0].n === 'S', show(s));
  await c.until('Products', S.shirt, {'Cost': 12.5, 'Internal Reference': S.sref}, 75);
  await ems.open('Products', S.shirt); c.ok('Cost shown on the product', await ems.visible('Cost'), 'hidden'); c.eq('Cost', num(await ems.value('Cost')), 12.5); c.eq('Internal Reference', await ems.value('Internal Reference'), S.sref);
}, {limit: 240});
await T.step(9, async c => {
  const gone = async () => (await ems.buttons()).some(b => b.name === 'Unarchive' && b.enabled);
  if (!S.r9) { await ems.open('Product Variants', S.s); c.saved('Archive S', await ems.press('Archive')); S.r9 = true; }
  if (!S.u9) { await sleep(20000); await ems.list('Products', 'Archived'); const l = JSON.stringify(await ems.listRows(N.shirt)) + (await page.locator('body').innerText()); c.ok('product archived with its last variant', l.includes(N.shirt) && !/No result on/.test(l), 'not in Archived');
    await ems.open('Products', S.shirt, 'Archived'); c.saved('Unarchive product', await ems.press('Unarchive')); S.u9 = true; }
  const s = await waitFor(s => on(s).length === 4); c.ok('four sizes active', on(s).map(x => x.n).sort().join() === 'L,M,S,XL', show(s)); await sleep(6000);
  await ems.open('Products', S.shirt); c.ok('product active', !(await gone()), 'still archived');
  await c.until('Product Variants', S.s, {'Internal Reference': S.sref, 'Cost': 12.5}, 30);
}, {limit: 240});
