const all = {x41:'549cc589-7149-4d34-9123-98be99bf3d2b', x41b:'d75bea08-b7dc-482b-b58f-65a245016d36', x41d:'f7f8fc2f-298d-410c-ba93-75b0f4c46673'};
const R = (await api.rows ? [] : []); const out = [];
for (const [k, id] of Object.entries(all)) { await ems.open('Bills of Materials', id); const p = await ems.press('Overview'); out.push(k + ' pressed ' + p.ok); }
await sleep(15000);
for (const [k, id] of Object.entries(all)) { const r = await api.get('Bills of Materials', id, ['Reference','Cost by the Bill']); const l = await api.related('Bills of Materials', id, 'Overview', ['Name','Kind','Cost']); out.push(k + ' ' + r['Cost by the Bill'] + ' | ' + l.map(x => x.Kind + ':' + x.Cost).join(' ; ')); }
return out.join('\n');
