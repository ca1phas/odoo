const id=P.ids.so12; await ems.open('Orders',id,'Quotations & Orders'); await new Promise(r=>setTimeout(r,2500));
log(await ems.editRow('Order Lines',1,{'Quantity':2})); log((await ems.save()).ok);
log(await P.until(async()=>{const l=await api.related('Purchase Orders','aa130251-0b7d-47cd-a7f3-4f54f27d65e7','Order Lines',['Product','Quantity']);return +l[0].Quantity===2?l[0]:null;},50));
await ems.open('Orders',id,'Quotations & Orders'); log((await ems.press('Cancel',{confirm:true})).calls); await new Promise(r=>setTimeout(r,14000)); log(await P.notices('S00874',3));
