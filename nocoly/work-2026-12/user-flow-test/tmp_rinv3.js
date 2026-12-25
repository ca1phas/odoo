const id='a48ba35a-8862-4753-bb82-98c156b293e4'; const W4=['Number','Status','Journal','Total','Amount Due','Payment Status'];
await ems.open('Invoices',id); await sleep(2500); let g=await api.get('Invoices',id,W4); if(g.Number!=='RINV/2026/00012') return 'wrong record';
if(g.Status==='Posted'){ const p=await ems.press('Reset to Draft',{confirm:true}); log('reset',JSON.stringify(p.messages),(p.window||'').slice(0,160)); const u=await api.wait('Invoices',id,'Status','Draft',40); log('status',u.value,'after',u.after); }
await sleep(2500); await ems.open('Invoices',id); await sleep(2500); log((await ems.buttons()).map(b=>b.name).join(', '));
const q=await ems.press('Cancel',{confirm:true}); log('cancel',JSON.stringify(q.messages),(q.window||'').slice(0,160)); const v=await api.wait('Invoices',id,'Status','Cancelled',40); log('status',v.value,'after',v.after); log(JSON.stringify(await api.get('Invoices',id,W4)));
