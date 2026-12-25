const A='9e11993b-cda4-4a42-bd5f-a97e7a856e2e', B='15530c4c-9f5d-4357-81ea-8d50127c8d3f';
const O={ws:'Activities'};
const J=(x,n=500)=>JSON.stringify(x).slice(0,n);
const winOpen=async(ws,id,btn,f,wws)=>{ await ems.open(ws,id,ws==='Leads'?'All Opportunities':undefined); await ems.press(btn,{confirm:false}); for(let i=0;i<30;i++){ if(await ems.visible(f,{ws:wws}).catch(()=>0)) break; await page.waitForTimeout(400);} await page.waitForTimeout(800); };
const sched=async(id,t,vals)=>{ await winOpen('Leads',id,'Schedule Activity','Activity Types','Activities'); await ems.fill({'Activity Types':t},O); await page.waitForTimeout(1500); if(vals) await ems.fill(vals,O); return ems.submit(); };
const r=await ems.create('Leads',{'Opportunity':'TEST UAT CRM verify C','Contact':'TEST QA Customer'},'All Opportunities'); log('C',r.rowId);
const s=await sched(r.rowId,'TEST UAT CRM Site visit',{'Due Date':'2027-01-05 10:00'}); log(J(s));
await ems.list('Leads','All Opportunities'); log(J(await ems.listRows('TEST UAT CRM verify C'),500)); 
await page.locator('.icon-moreop:visible, .rowHeadCheckbox:visible, .checkbox-con:visible').first().hover().catch(()=>{}); await ems.shot('rcv-list');
