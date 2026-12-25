const J=(x,n=500)=>JSON.stringify(x).slice(0,n); const W={ws:'Activity Plan Launches'};
log('no contact',J(await ems.submit(),400)); await ems.shot('rcv-b13c');
if(await page.locator('.workSheetNewRecord:visible').count()){ log(J(await ems.fill({'Contact':'TEST QA Customer'},W).catch(e=>e.message),300)); await page.waitForTimeout(1200); const r=await ems.submit(); log('with contact',J(r,400)); 
 if(r.rowId) log(J(await api.get('Activity Plan Launches',r.rowId,['Contact','Lead','Activity Plan','About','Status']))); }
