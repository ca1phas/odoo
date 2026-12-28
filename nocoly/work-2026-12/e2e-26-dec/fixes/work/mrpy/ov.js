const ids = ['549cc589-7149-4d34-9123-98be99bf3d2b','f7f8fc2f-298d-410c-ba93-75b0f4c46673'];
const out = [];
for (const id of ids) { await ems.open('Bills of Materials', id); const p = await ems.press('Overview'); out.push(id.slice(0,8), JSON.stringify(p).slice(0,160)); }
await sleep(12000);
for (const id of ids) { const r = await api.get('Bills of Materials', id, ['Reference','Cost by the Bill','Result']); out.push(JSON.stringify(r).slice(0,260)); }
return out.join('\n');
