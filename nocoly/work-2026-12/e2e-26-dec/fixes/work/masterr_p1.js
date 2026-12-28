const out = {}, name = 'TEST 26DEC MASTERR combo probe';
const poll = async (read, good, secs = 60) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(e => String(e)); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
const have = (await api.find('Products', name, ['Name', 'Active'])).filter(x => x.Name === name); let id = have[0]?._rowid;
if (!id) { const r = await ems.create('Products', {'Name': name, 'Sales Price': 10}, 'Products'); id = r.rowId; out.made = r.errors; }
out.id = id; const v = await poll(() => api.related('Products', id, 'Variants', ['Product']), x => Array.isArray(x) && x.length); out.variant = v[0]?._rowid;
// the abandoned form
await ems.startNew('Product Combos', 'All'); await ems.fill({'Combo Choice Name': 'TEST 26DEC MASTERR never saved'});
out.row = await ems.addRow('Combo Items', {'Product Variant': name}).catch(e => String(e).slice(0, 200)); await sleep(1500); await ems.cancelNew(); await sleep(2500);
out.orphans = (await api.find('Combo Items', name, ['Product Variant', 'Combo Choice Slot'])).map(x => [x._rowid, x['Product Variant'], x['Combo Choice Slot']]);
await ems.open('Products', id); const p = await ems.press('Archive'); out.press = [p.messages, p.errors, p.window];
out.active = await poll(async () => (await api.get('Products', id, ['Active'])).Active, x => x === 'off', 45);
return out;
