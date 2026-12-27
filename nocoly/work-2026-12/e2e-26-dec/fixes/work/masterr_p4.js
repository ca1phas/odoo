const out = {}, id = '37159246-71d7-444a-ae1b-e2e5e1620e5b';
await ems.open('Orders', id); const p = await ems.press('Cancel'); out.cancel = [p.messages, p.errors]; await sleep(6000); out.order = (await api.get('Orders', id, ['Status'])).Status;
for (const no of ['WH/MO/00346', 'WH/MO/00347']) { const m = (await api.find('Manufacturing Orders', no, ['Reference', 'State']))[0]; await ems.open('Manufacturing Orders', m._rowid); const q = await ems.press('Cancel'); await sleep(5000); out[no] = [q.errors, (await api.get('Manufacturing Orders', m._rowid, ['State'])).State]; }
await sleep(8000); out.said = process.getBuiltinModule('child_process').execFileSync('python3', [L.ROOT + '/said.py', '--wf', '6b2cc694ffa867db9105f652', '--since', '2026-12-26 23:19'], {cwd: L.ROOT}).toString().replace(/\s+/g, ' ').slice(0, 1500);
return out;
