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
const archived = async (ws, id) => { await ems.open(ws, id); const p = await ems.press('Archive'); return p; };
const tab = async () => { await ems.open('Products', S.shirt); };
await T.step(6, async c => {
  if (!S.del) { await ems.open('Product Attribute Lines', await line(N.colour)); c.saw('delete: the colour line of the product opened as its record, menu … > Delete'); await page.locator('.recordHeader [class*=more_horiz]').filter({visible: true}).last().click(); await sleep(1200);
    await page.locator('.hap-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible').getByText('Delete', {exact: true}).last().click(); await sleep(1500); await page.locator('.hap-modal:visible, .hap-modal-confirm:visible').last().getByRole('button', {name: /OK|Delete|Confirm/}).last().click(); await sleep(3000); S.del = true; }
  const want = {S: 30, M: 30, L: 36, XL: 38}; const s = await waitFor(s => on(s).length === 4 && on(s).every(x => want[x.n] === x.price));
  c.ok('active: S 30, M 30, L 36, XL 38', on(s).length === 4 && on(s).every(x => want[x.n] === x.price), show(s)); c.ok('eight coloured archived, none deleted', s.filter(x => !x.on && /,/.test(x.n)).length === 8, show(s) + ' total ' + s.length);
  await sleep(10000); const m = await message(); c.ok('message names (S, Red) 5 and (L, Blue) 2', /\(S, Red\) \(5(\.0+)?\)/.test(m) && /\(L, Blue\) \(2(\.0+)?\)/.test(m), m || 'no message');
  await c.lines('Orders', P.so, 'Order Lines', [{'Product': /\(L, Blue\)$/, 'Unit Price': 37}], {secs: 20});
}, {limit: 240});
await T.step(7, async c => {
  const A = 'Attributes', red = await value(S.colour, 'Red'); const AV = 'Attribute Values';
  const offered = async () => { await ems.startNew('Products', 'Products'); await ems.tab('Attributes & Variants'); ems.pickWait = 6000; let ok = true; try { await ems.addRow('Attributes', {'Attribute': N.colour}); } catch (e) { ok = !/does not offer/.test(e.message); if (ok) throw e; } finally { ems.pickWait = undefined; } await ems.discard().catch(() => {}); await ems.closeRow().catch(() => {}); await ems.cancelNew().catch(() => {}); return ok; };
  const inArchived = async () => { await ems.list(A, 'Archived'); return JSON.stringify(await ems.listRows(N.colour)).includes(N.colour); };
  if (!S.a7) { await ems.open(AV, red); let p = await ems.press('Archive'); c.saved('Archive Red', p); c.ok('asks first (value)', /are you sure/i.test(String(p.window)), String(p.window)); await sleep(6000);
    await ems.open(A, S.colour); p = await ems.press('Archive'); c.saved('Archive colour', p); c.ok('asks first (attribute)', /are you sure/i.test(String(p.window)), String(p.window)); S.a7 = true; await sleep(6000); }
  if (!S.u7) { c.ok('under Archived', await inArchived(), 'not there'); c.ok('not offered while archived', !(await offered()), 'offered');
    await ems.open(A, S.colour, 'Archived'); await press(c, 'Unarchive'); await sleep(6000); await ems.open(AV, red); if ((await ems.buttons()).some(b => b.name === 'Unarchive' && b.enabled)) await press(c, 'Unarchive'); S.u7 = true; await sleep(6000); }
  c.ok('attribute offered again', await offered(), 'not offered');
}, {limit: 240});
