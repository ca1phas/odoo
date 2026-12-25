const O={ws:'Activities'};
const winOpen=async(ws,id,btn,f,wws)=>{ await ems.open(ws,id,ws==='Leads'?'All Opportunities':undefined); await ems.press(btn,{confirm:false}); for(let i=0;i<30;i++){ if(await ems.visible(f,{ws:wws}).catch(()=>0)) break; await page.waitForTimeout(400);} await page.waitForTimeout(800); };
const sched=async(id,t,vals)=>{ await winOpen('Leads',id,'Schedule Activity','Activity Types','Activities'); await ems.fill({'Activity Types':t},O); await page.waitForTimeout(1500); if(vals) await ems.fill(vals,O); return ems.submit(); };
const J=(x,n=500)=>JSON.stringify(x).slice(0,n); const F='1cfb19a9-a60d-49f9-9841-a8f2b9cd772e',S='b15df44d-1e71-40bc-9390-455be8ea42c1';
log(J(await api.find('Products','TEST UAT CRM',['Product Type']),400));
await winOpen('Orders',S,'Schedule Activity','Activity Types','Activities'); await ems.fill({'Activity Types':'TEST UAT CRM Site visit'},O); await page.waitForTimeout(1500); const a=await ems.submit(); log(J(a));
await ems.open('Activities',a.rowId); await ems.press('Mark Done');
await api.wait('Activities',a.rowId,'Status','Done',30); await page.waitForTimeout(4000);
log(J(await api.find('Activities','TEST UAT CRM send the offer',['Summary','Status','Due Date','Order']).catch(e=>e.message),900));
