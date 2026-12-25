const J=(x,n=500)=>JSON.stringify(x).slice(0,n); const A='9e11993b-cda4-4a42-bd5f-a97e7a856e2e'; const W={ws:'Activity Plan Launches'};
await H.lnOpen('Leads',A,'Apply Activity Plan','All Opportunities');
log(J(await ems.fill({'Activity Plan':'TEST UAT CRM verify plan'},W).catch(e=>e.message))); await page.waitForTimeout(2500);
log(J(await ems.fill({'Plan Date':'2027-03-31'},W).catch(e=>e.message)));
await ems.shot('rcv-ln'); const r=await ems.submit(); log(J(r));
await api.wait('Activity Plan Launches',r.rowId,'Created Count','3',60); log(J(await H.made(r.rowId),1200));
