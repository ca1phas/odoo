await ems.cancelNew().catch(()=>{});
let r; for (let i=0;i<3;i++){ try { await ems.list('Manufacturing Orders','Manufacturing Orders'); await page.waitForTimeout(3000);
 r = await ems.create('Manufacturing Orders', {'Product':'TEST UAT MRP Dining Table','Quantity To Produce':5,'Source':'TEST UAT MRP recheck A'},'Manufacturing Orders'); break; } catch(e){ log(String(e.message).slice(0,200)); await ems.cancelNew().catch(()=>{}); } }
log(JSON.stringify(r||null).slice(0,400));
