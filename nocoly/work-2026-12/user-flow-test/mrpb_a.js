await ems.reload(); await ems.press('Block',{confirm:true,fill:{'Blocking Reason':'TEST UAT MRP Blade change','Blocking Description':'TEST UAT blade worn'}}).then(r=>log(JSON.stringify(r.errors||''),r.messages));
const c=await woid(A,'Cut');
const s=await until(async()=>{const t=await WO(c); return !/In Progress/.test(t)&&t},50); log(now(),s);
log((await api.get('Work Centers',CUT,['Status'])).Status, '| lines', await tl(c));
await ems.open('Work Orders',c); log((await ems.buttons()).map(x=>x.name).join(','));
await ems.press('Start').then(r=>log(r.messages,r.window||'')); await slp(12000); log('after Start', await WO(c)); await ems.reload();
