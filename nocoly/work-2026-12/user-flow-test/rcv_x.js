const J=(x,n=500)=>JSON.stringify(x).slice(0,n); const W={ws:'Activity Plan Launches'};
await H.lnOpen(null); log(J(await ems.fill({'About':'Lead'},W).catch(e=>e.message))); await page.waitForTimeout(1200); log(J(await ems.readForm(),500));
log(J(await ems.fill({'Lead':'TEST UAT CRM verify A'},W).catch(e=>e.message),200)); await page.waitForTimeout(1000);
log(J(await ems.fill({'Activity Plan':'TEST UAT CRM verify plan'},W).catch(e=>e.message),200)); await page.waitForTimeout(1500);
log(J(await ems.fill({'About':'Contact'},W).catch(e=>e.message),200)); await page.waitForTimeout(1500);
log(J(await ems.readForm(),600)); await ems.shot('rcv-b13b');
