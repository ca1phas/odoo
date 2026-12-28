const out = {}, name = 'TEST 26DEC MASTERR combo probe', id = '7af447e9-c770-44b2-8e1f-b66bcfec7226', vid = 'a246cff0-6b86-4321-a58e-ab1ce0e9b5eb';
const cp = process.getBuiltinModule('child_process'); const since = () => new Date(Date.now() + 8 * 3600e3 - 2000).toISOString().slice(0, 19).replace('T', ' ');
const poll = async (read, good, secs = 60) => { let v; for (const t0 = Date.now(); ; await sleep(1500)) { v = await read().catch(e => String(e)); if (good(v) || Date.now() - t0 > secs * 1000) return v; } };
if ((await api.get('Products', id, ['Active'])).Active === 'off') { await ems.open('Products', id, 'Archived').catch(() => ems.open('Products', id)); const p = await ems.press('Unarchive'); out.un = [p.messages, p.errors]; await poll(async () => (await api.get('Product Variants', vid, ['Active'])).Active, x => x === 'on', 45); }
out.variantActive = (await api.get('Product Variants', vid, ['Active'])).Active;
let ch = (await api.find('Product Combos', 'TEST 26DEC MASTERR real choice', ['Combo Choice Name']))[0]?._rowid;
if (!ch) { await ems.startNew('Product Combos', 'All'); await ems.fill({'Combo Choice Name': 'TEST 26DEC MASTERR real choice'}); await ems.addRow('Combo Items', {'Product Variant': name}); const r = await ems.submit(); ch = r.rowId; out.made = r.errors; await sleep(3000); }
out.items = (await api.find('Combo Items', name, ['Product Variant', 'Combo Choice Slot'])).map(x => [x._rowid.slice(0, 8), x['Combo Choice Slot']]);
for (const [ws, rid, wf] of [['Products', id, '6aa8eb452fe3e8d6b31a6da2'], ['Product Variants', vid, '6aa90fc08475f61d4ccd0f8b']]) {
  await ems.open(ws, rid); const t0 = since(); const p = await ems.press('Archive'); let msg = JSON.stringify([p.messages, p.errors, p.window]);
  for (let i = 0; i < 8 && !/cannot archive/i.test(msg); i++) { await sleep(4000); msg = cp.execFileSync('python3', [path.join(L.ROOT, 'said.py'), '--wf', wf, '--since', t0], {cwd: L.ROOT}).toString().replace(/\s+/g, ' '); }
  out[ws] = [msg.match(/You cannot archive[^]{0,420}/)?.[0] || msg.slice(-300), (await api.get(ws, rid, ['Active'])).Active]; }
return out;
