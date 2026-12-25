const A='9e11993b-cda4-4a42-bd5f-a97e7a856e2e', B='15530c4c-9f5d-4357-81ea-8d50127c8d3f';
const O={ws:'Activities'};
const J=(x,n=500)=>JSON.stringify(x).slice(0,n);
const winOpen=async(ws,id,btn,f,wws)=>{ await ems.open(ws,id,ws==='Leads'?'All Opportunities':undefined); await ems.press(btn,{confirm:false}); for(let i=0;i<30;i++){ if(await ems.visible(f,{ws:wws}).catch(()=>0)) break; await page.waitForTimeout(400);} await page.waitForTimeout(800); };
const sched=async(id,t,vals)=>{ await winOpen('Leads',id,'Schedule Activity','Activity Types','Activities'); await ems.fill({'Activity Types':t},O); await page.waitForTimeout(1500); if(vals) await ems.fill(vals,O); return ems.submit(); };
await ems.open('Leads',B,'All Opportunities'); await ems.idle();
const ds=page.locator('.icon-more_horiz:visible'); const n=await ds.count(); log('n',n);
for(let i=0;i<n;i++){const b=await ds.nth(i).boundingBox(); log(i,J(b));}
await page.mouse.click(1476,96); await page.waitForTimeout(900); await ems.shot('rcv-more');
log(J(await page.getByText(/^Delete$/).filter({visible:true}).allInnerTexts()));
