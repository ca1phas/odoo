// ═══ part 1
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
await T.step(1, async c => {
  if (!S.first6) S.first6 = (await vars()).filter(x => x.on).map(x => `${x.id}:${x.price}`).sort();
  if (!S.xl) { await ems.open('Attributes', S.size); await ems.tab('Attribute Values'); const r = await ems.addRow('Attribute Values', {'Value': 'XL', 'Default Extra Price': 8}); c.saved('XL', r); S.xl = r.rowId; }
  if (!S.added) { c.saved('XL on the line', await ems.edit('Product Attribute Lines', await line(N.size), {'Values': ['S', 'M', 'L', 'XL']})); S.added = true; }
  const s = await waitFor(s => on(s).length === 8 && price(s, 'XL, Blue') === 40);
  c.ok('eight active, XL 38 and 40', on(s).length === 8 && price(s, 'XL, Red') === 38 && price(s, 'XL, Blue') === 40, show(s));
  c.ok('first six unchanged', S.first6.every(k => on(s).some(x => `${x.id}:${x.price}` === k)), show(s));
}, {limit: 240});
await T.step(2, async c => {
  const L = await value(S.size, 'L'); S.L = L;
  if (!S.six) { c.saved('L extra 6', await ems.edit('Attribute Values', L, {'Default Extra Price': 6})); await sleep(20000); const s = await vars(); c.ok('L keeps 35 and 37 before the button', price(s, 'L, Red') === 35 && price(s, 'L, Blue') === 37, show(s));
    await ems.open('Attribute Values', L); const p = await ems.press('Update extra prices'); c.saved('Update extra prices', p); c.ok('the button warns that every product with this value changes', /(every|all)[^"]{0,60}product|product[^"]{0,60}(this value|change)/i.test(JSON.stringify(p.window || p)), JSON.stringify(p.window || p).slice(0, 220)); S.six = true; }
  const s = await waitFor(s => price(s, 'L, Red') === 36 && price(s, 'L, Blue') === 38); c.ok('36 and 38 after the button', price(s, 'L, Red') === 36 && price(s, 'L, Blue') === 38, show(s));
}, {limit: 200});
await T.step(3, async c => {
  const s0 = await vars(); S.sred = s0.find(x => x.n === 'S, Red').id; S.sblue = s0.find(x => x.n === 'S, Blue').id;
  if (!S.po) { await ems.startNew('Purchase Orders', 'Requests for Quotation'); await ems.fill({'Vendor': V.ven, 'Vendor Reference': S.ref}); await sleep(2500); await ems.addRow('Order Lines', {'Product': N.shirt + ' (S, Red)', 'Quantity': 5, 'Unit Price': 12}); const r = await ems.submit(); c.saved('request', r); S.po = r.rowId; }
  await c.until('Purchase Orders', T.need('po'), {'Total': 60}, 90);
  if (/^RFQ/.test((await api.get('Purchase Orders', S.po, ['Status'])).Status)) { await ems.open('Purchase Orders', S.po); await press(c, 'Confirm Order'); }
  S.receipt = S.receipt || await born('Purchase Orders', S.po, 'Receipts'); await c.until('Transfers', T.need('receipt'), {'Status': /Ready|Done/}, 90);
  if ((await api.get('Transfers', S.receipt, ['Status'])).Status === 'Ready') { await ems.open('Transfers', S.receipt); await press(c, 'Validate'); }
  await c.until('Product Variants', S.sred, {'On Hand': 5}, 90);
  await ems.open('Product Attribute Lines', await line(N.size)); await valueClick('S'); c.saved('S taken out', await ems.save());
  const s = await waitFor(s => on(s).length === 6); c.ok('the two S variants archived, six left', on(s).length === 6 && !on(s).some(x => /^S,/.test(x.n)), show(s)); await sleep(8000);
  const m = await message(); c.ok('message on the product', /Stock is left on a variant that is now archived.*t-shirt \(S, Red\) \(5(\.0+)?\).*inventory adjustment/i.test(m), m || 'no message');
}, {limit: 240});

// ═══ part 2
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

// ═══ part 3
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

// ═══ part 4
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

// ═══ part 5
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
