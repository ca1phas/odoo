const J=(x,n=500)=>JSON.stringify(x).slice(0,n); const T='Activities To Create', s='TEST UAT CRM verify follow-up';
await ems.cancelNew().catch(()=>{}); await H.new('Activity Plans'); await ems.fill({'Plan Name':'TEST UAT CRM verify plan'});
const { loc } = await ems.item(T);
const row=async(i,t,as,me,n,u,tr)=>{ await loc.locator('.addRowByLine').first().click(); await page.waitForTimeout(600); await H.text(T,i,'Summary',s); await H.cell(T,i,'Activity Type',t); if(as) await H.cell(T,i,'Assignment',as); if(me) await H.cell(T,i,'Assigned To'); await H.cell(T,i,'Interval',n); await H.cell(T,i,'Unit',u); await H.cell(T,i,'Trigger',tr); };
await row(0,'Call','Default User',false,2,'Weeks','After Plan Date');
await row(1,'Call','Default User',true,1,'Months','After Plan Date');
await row(2,'To-Do',null,false,1,'Months','Before Plan Date');
const r=await ems.submit(); log('no person',J(r)); await ems.shot('rcv-plan1');
log('cell',await H.cell(T,0,'Assigned To')); const r2=await ems.submit(); log('with person',J(r2)); await ems.shot('rcv-plan2');
