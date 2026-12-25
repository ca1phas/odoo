const A='9e11993b-cda4-4a42-bd5f-a97e7a856e2e', B='15530c4c-9f5d-4357-81ea-8d50127c8d3f';
const O={ws:'Activities'};
const J=(x,n=500)=>JSON.stringify(x).slice(0,n);
const winOpen=async(ws,id,btn,f,wws)=>{ await ems.open(ws,id,ws==='Leads'?'All Opportunities':undefined); await ems.press(btn,{confirm:false}); for(let i=0;i<30;i++){ if(await ems.visible(f,{ws:wws}).catch(()=>0)) break; await page.waitForTimeout(400);} await page.waitForTimeout(800); };
const sched=async(id,t,vals)=>{ await winOpen('Leads',id,'Schedule Activity','Activity Types','Activities'); await ems.fill({'Activity Types':t},O); await page.waitForTimeout(1500); if(vals) await ems.fill(vals,O); return ems.submit(); };
